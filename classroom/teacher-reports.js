/* The teacher side, part 4: reports. They go from a quick look to the detail: the class (Overview), then one subject or everyone side by side,
   then one skill or one student, then single questions. The words and numbers come from insights.js and the charts from teacher-charts.js. */
(function () {
  const { esc, call, SUBJECTS, yearText } = CK, { $, app, go, plural, day, time, mins, listed, yearName, yearsText, pages, attempt, dialog, route } = CKT, { BANDS, SHORT, key, bandBar, wall, place, trend, moved, tipAttr, soft } = CKCharts;
  const secs = (ms) => (ms / 1000).toFixed(1) + " sec";

  CKT.qcard = (a) => `<article class="qcard ${a.ok ? "" : "no"}"><p class="q">${esc(a.q)}</p>${a.ok ? `<p>Answered <b>${esc(a.a)}</b>. Correct.</p>` : `<p>Answered <b>${esc(a.picked ?? "nothing")}</b>. The answer was <b>${esc(a.a)}</b>.</p>`}
    <p class="meta">${a.who ? esc(a.who) + ", " : ""}${esc(a.skill)}, ${soft(yearText(a.level))}${a.ms != null ? `, took ${secs(a.ms)}` : ""}<br>${esc(CK.gameName(a.game))}, ${day(a.at)} ${time(a.at)}</p></article>`;

  // the last four school terms, this one first, then other lengths of time
  const TERMS = CKPlan.recent(4), RANGES = Object.assign(Object.fromEntries(TERMS.map((t, i) => ["t" + t.id, `Term ${t.term}${t.year === new Date().getFullYear() ? "" : " " + t.year}${i ? "" : " (now)"}`])), { last7: "Last 7 days", year: "This year", pick: "Choose dates" });
  const R = { range: "t" + TERMS[0].id, sub: "", from: "", to: "", grp: "", session: "", tab: "summary", sort: "name", cls: "" }; // kept while moving between pages
  function span() {
    const now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate()), at = (s) => (s ? new Date(s + "T00:00") : mid);
    const term = TERMS.find((t) => "t" + t.id === R.range); if (term) return [term.from, term.to];
    if (R.range === "year") return [new Date(now.getFullYear(), 0, 1), new Date(+mid + 864e5)];
    if (R.range === "pick") return [at(R.from), new Date(+at(R.to) + 864e5)];
    return [new Date(+mid - 7 * 864e5), new Date(+mid + 864e5)];
  }

  pages.report = async (still, id, sub, sid) => {
    if (R.cls !== id) Object.assign(R, { cls: id, session: "", tab: "summary", sub: "", grp: "" }, R.chosen ? {} : { range: "t" + TERMS[0].id });
    if (sub === "session") { // arriving from a session that just finished: show it, then behave like the normal report page
      Object.assign(R, { session: sid, tab: "summary", grp: "" }); sub = ""; history.replaceState(null, "", location.pathname + location.search + "#/report/" + id);
    }
    const c = await call("t_class", { p_id: id }), kid = sub === "student" && c.students.find((s) => s.id === sid), split = c.years.length > 1; if (!still()) return;
    if (sub === "student" && !kid) return go("#/report/" + id);
    let range, whole; // everything in this time, so any session can be picked from the list
    const get = async () => { const [from, to] = span(); range = { p_from: from.toISOString(), p_to: to.toISOString() }; whole = await call("t_report", Object.assign({ p_class: id, p_session: null }, range)); };
    await get();
    if (!whole.sessions.length && !R.chosen && TERMS[1] && R.range === "t" + TERMS[0].id) { R.range = "t" + TERMS[1].id; await get(); if (!whole.sessions.length) { R.range = "t" + TERMS[0].id; await get(); } } // a brand new term with nothing in it yet opens on the one before
    if (R.session && !whole.sessions.some((s) => s.id === R.session)) R.session = "";
    if (!c.years.includes(R.grp)) R.grp = "";
    const ses = R.session || null, rep = ses ? await call("t_report", Object.assign({ p_class: id, p_session: ses }, range)) : whole;
    if (!still()) return;
    const all = CKInsights(rep, c.students, c.years), group = !kid && split && R.grp !== "", only = group ? new Set(all.kids.filter((k) => k.grade === R.grp).map((k) => k.id)) : null; // one year group of a class with two
    const I = only ? CKInsights({ ...rep, by: rep.by.filter((r) => only.has(r.student)), trend: rep.trend.filter((r) => only.has(r.student)), time: rep.time.filter((r) => only.has(r.student)) }, c.students.filter((s) => only.has(s.id)), [R.grp]) : all;
    const ctx = { c, I, id, ses, range, whole, split, years: only ? [R.grp] : c.years, only }, one = ses && whole.sessions.find((s) => s.id === ses);
    const filters = `<div class="filters">${split && !kid ? `<label>Students<select id="rgr"><option value="">Everyone</option>${c.years.map((y) => `<option value="${y}" ${R.grp === y ? "selected" : ""}>${yearName(y)} only</option>`).join("")}</select></label>` : ""}<label>Time<select id="rg">${Object.entries(RANGES).map(([k, l]) => `<option value="${k}" ${R.range === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      ${R.range === "pick" ? `<label>From<input type="date" id="rf" value="${R.from}"></label><label>To<input type="date" id="ru" value="${R.to}"></label>` : ""}
      <label>Session<select id="rs"><option value="">All ${plural(whole.sessions.length, "session")}</option>${whole.sessions.map((s) => `<option value="${esc(s.id)}" ${s.id === R.session ? "selected" : ""}>${day(s.at)}, ${time(s.at)}</option>`).join("")}</select></label>
      <button class="btn ghost sm" type="button" id="csv">Download spreadsheet</button><button class="btn ghost sm" type="button" id="prt">Print</button></div>${one ? `<p class="showing">Showing one session: <b>${day(one.at)}, ${time(one.at)}</b> <button class="link" type="button" id="rall">Show all sessions</button></p>` : `<p class="showing print">${esc(RANGES[R.range])}, ${plural(whole.sessions.length, "session")}</p>`}`;
    if (kid) studentPage(ctx, kid, filters); else classPage(ctx, filters);
    const pick = (el, k, also) => { if ($(el)) $(el).onchange = (e) => { R[k] = k === "grp" && e.target.value ? +e.target.value : e.target.value; Object.assign(R, also); route(); }; };
    pick("rgr", "grp"); pick("rg", "range", { session: "", chosen: true }); pick("rs", "session"); pick("rf", "from", { session: "" }); pick("ru", "to", { session: "" });
    if (one) $("rall").onclick = () => { R.session = ""; route(); };
    $("prt").onclick = () => print(); $("csv").onclick = () => csv(c, I);
  };

  /* ---------- the class ---------- */
  const TABS = { summary: "Overview", subjects: "Subjects", students: "Compare students", questions: "Questions", sessions: "Sessions" };
  const none = `<div class="empty"><h2>No results in this time</h2><p>Run a session, or choose a longer time above.</p></div>`;
  const rules = `<p class="note">These reports come from simple counting rules, not AI. The level is where a student's questions have settled: questions get harder or easier until they get about 4 in 5 right, so progress shows in the level more than the % right. It needs at least 8 questions in a subject. Skills count as strong at 85% or more right and needing work at 60% or less, also from at least 8 questions. This is practice in games, not NAPLAN or a formal assessment, so use it beside your own judgement. The WA Curriculum lines are our own match, so check them against the official document.</p>`;
  const FLAG = { "Needs support": "warn", "Slipping back": "warn", Rushing: "warn", "Big improvement": "good" }, flag = (f) => `<span class="pill ${FLAG[f]}">${f}</span>`;
  const WATCH = { "Needs support": ["has three or more skills that need work", "have three or more skills that need work"], "Slipping back": ["has dropped to easier questions", "have dropped to easier questions"], Rushing: ["answers some questions too fast to have read them", "answer some questions too fast to have read them"], "Big improvement": ["has moved up to harder questions", "have moved up to harder questions"] };
  const topicOf = (skill) => CKBank.topicOf(skill), skillBtn = (s, text) => `<button class="link" type="button" data-skill="${esc(s.subject + "|" + topicOf(s.skill))}">${esc(text || s.skill)}</button>`;

  function classPage(ctx, filters) {
    const { c, id, split, I } = ctx, unset = split ? c.students.filter((s) => s.year == null).length : 0;
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><div class="titlebar"><div><h1>${esc(c.name)} reports</h1><p class="lead">${yearsText(ctx.years)}, ${plural(I.kids.length, "student")}</p></div><a class="btn" href="#/start/${id}">Start session</a></div><div class="tabs" role="tablist">${Object.entries(TABS).map(([k, l]) => `<button type="button" role="tab" data-t="${k}">${l}</button>`).join("")}</div>${filters}${unset ? `<p class="showing"><b>${plural(unset, "student")}</b> ${unset === 1 ? "has" : "have"} no year level yet, so ${unset === 1 ? "they're" : "they're each"} compared with ${yearName(c.years[0])}. <a class="link" href="#/edit/${id}">Choose year levels</a></p>` : ""}<div id="rb"></div>`;
    const show = () => {
      const el = $("rb"); app.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-selected", x.dataset.t === R.tab));
      if (R.tab === "questions") return questions(el, ctx, null);
      if (R.tab === "sessions") return sessions(el, ctx);
      if (!I.cls.n) return (el.innerHTML = none);
      ({ subjects, students, summary })[R.tab](el, ctx);
    };
    app.querySelector(".tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { R.tab = b.dataset.t; show(); } };
    $("rb").onchange = (e) => { if (e.target.id === "so2") { R.sort = e.target.value; show(); } };
    $("rb").onclick = (e) => { // anything that opens more detail
      const b = e.target.closest("[data-skill],[data-opensub],[data-sub],[data-id],[data-ses]"), d = b && b.dataset; if (!b || e.target.closest("a")) return;
      if (d.skill) skillDialog(ctx, ...d.skill.split("|"));
      else if (d.opensub) { R.tab = "subjects"; R.sub = d.opensub; show(); app.querySelector(".tabs").scrollIntoView({ block: "start" }); }
      else if (d.sub) { R.sub = d.sub; show(); $("rb").querySelector(`[data-sub="${R.sub}"]`).focus({ preventScroll: true }); }
      else if (d.id) go(`#/report/${id}/student/${d.id}`);
      else { R.session = d.ses; R.tab = "summary"; route(); }
    };
    show();
  }

  // the quick look: where everyone is up to, what to teach, and who to notice
  function summary(el, { I, c, id, years }) {
    const C = I.cls, who = (k) => `<a class="link" href="#/report/${id}/student/${k.id}">${esc(k.name)}</a>`, rows = Object.entries(C.subjects).filter(([, o]) => o.count);
    const watch = Object.entries(WATCH).map(([f, t]) => [f, t, I.kids.filter((k) => k.flags.includes(f))]).filter((x) => x[2].length), away = I.kids.filter((k) => !k.n);
    const okay = (o) => (o.bands[2].length + o.bands[3].length) / o.count, most = rows.filter(([, o]) => okay(o) >= 0.5), low = rows.slice().sort((a, b) => okay(a[1]) - okay(b[1]))[0], lows = low ? low[1].bands[0].length + low[1].bands[1].length : 0;
    const say = !rows.length ? "" : `${most.length ? `At least half the students are at or above their year level in ${listed(most.map(([s]) => SUBJECTS[s]))}.` : "Fewer than half the students are at their year level in these subjects."} ${lows ? `${SUBJECTS[low[0]]} has the most below, with ${lows} of ${low[1].count}.` : "Nobody is below it."}`;
    el.innerHTML = `<div class="tiles"><span><b>${C.active}<small> of ${I.kids.length}</small></b>students played</span><span><b>${C.n.toLocaleString("en-AU")}</b>questions answered</span><span><b>${C.pct}%</b>right</span><span><b>${mins(C.active ? C.secs / C.active : 0)}</b>each, on average</span></div>
      <section class="step"><h2>Where the class is up to</h2>${rows.length ? `<p class="big">${say}</p>${key()}<div class="subrows">${rows.map(([s, o]) => `<div class="subrow"><div><h3>${SUBJECTS[s]}</h3><small>Average: ${esc(soft(yearText(o.avg)))}</small></div>${bandBar(o, `data-opensub="${s}"`)}<div class="mv">${moved(o.change)}</div><button class="btn ghost sm" type="button" data-opensub="${s}" aria-label="See ${SUBJECTS[s]}">See ${SUBJECTS[s]}</button></div>`).join("")}</div><p class="hint">Each number is how many students. ${rows.some(([, o]) => o.change != null) ? "The arrow shows how far the class has moved in this time. " : ""}${rows.some(([, o]) => o.waiting.length) ? "Students who haven't answered 8 questions in a subject aren't counted yet." : ""}</p>` : `<p>Levels show here once students have answered 8 questions in a session that adjusts to each student. For now, this is how many they got right.</p>${Object.entries(C.subjects).map(([s, o]) => `<div class="bar"><span>${SUBJECTS[s]}</span><span class="track"><i style="width:${o.pct}%"></i></span><span>${o.ok} of ${o.n}</span></div>`).join("")}`}</section>
      <div class="two"><section class="step"><h2>What to teach next</h2>${C.weak.map((s) => `<div class="tip"><h3>${skillBtn(s)}</h3><p><b>${SUBJECTS[s.subject]}, ${s.pct}% right${s.hard ? `, ${plural(s.hard, "student")} struggling` : ""}.</b> ${esc(CK.tip(s.skill))}</p>${CKT.waLine(s.subject, s.skill, years[years.length - 1])}</div>`).join("") || "<p>No skill stands out as weak across the class.</p>"}${C.strong.length ? `<div class="tip"><h3>Strongest skills</h3><p>${C.strong.map((s) => `${skillBtn(s)} ${s.pct}%`).join(", ")}</p></div>` : ""}</section>
      <div><section class="step"><h2>Students to notice</h2>${watch.map(([f, t, ks]) => `<div class="tip"><h3>${flag(f)}</h3><p>${ks.map(who).join(", ")} ${t[ks.length === 1 ? 0 : 1]}.</p></div>`).join("") || "<p>Nobody stands out in this time.</p>"}${away.length ? `<div class="tip"><h3><span class="pill">No answers yet</span></h3><p>${away.map(who).join(", ")}</p></div>` : ""}</section>
      <section class="step"><h2>Small groups to try</h2>${C.groups.map((g) => `<div class="tip"><h3>${skillBtn(g)}</h3><p>${g.kids.map(who).join(", ")}</p></div>`).join("") || "<p>No two students share a weak skill yet.</p>"}</section></div></div>${rules}`;
  }

  /* ---------- one subject: everyone on the year scale, the class over time, and every skill ---------- */
  const used = (I) => Object.entries(SUBJECTS).filter(([s], i) => i < 2 || I.kids.some((k) => k.subjects[s])); // Maths and English always, the others once there are answers
  function topics(I, s) { // a topic's own results and its exact skills together ("Multiplication: 7 times table" counts towards Multiplication)
    const T = {}; for (const k of I.kids) for (const x of k.skills) if (x.subject === s) { const n = topicOf(x.skill), t = (T[n] = T[n] || { subject: s, skill: n, n: 0, ok: 0, kids: {} }), m = (t.kids[k.id] = t.kids[k.id] || { k, n: 0, ok: 0 }); t.n += x.n; t.ok += x.ok; m.n += x.n; m.ok += x.ok; }
    return Object.values(T).map((t) => { for (const m of Object.values(t.kids)) m.pct = Math.round((m.ok / m.n) * 100); return Object.assign(t, { pct: Math.round((t.ok / t.n) * 100) }); }).sort((a, b) => a.pct - b.pct);
  }
  const grade = (p) => (p >= 85 ? 3 : p <= 60 ? 0 : 2), SKILLS = ["Needs work (60% or less)", "", "On track", "Strong (85% or more)"];
  function subjects(el, { I, years, split, c }) {
    const has = (s) => !!I.cls.subjects[s]; if (!R.sub || !has(R.sub)) R.sub = Object.keys(SUBJECTS).find(has);
    const s = R.sub, name = SUBJECTS[s], o = I.cls.subjects[s], T = topics(I, s), cols = T.filter((t) => t.n >= 20), both = split && years.length > 1;
    el.innerHTML = `<div class="tabs subs" role="tablist" aria-label="Subject">${Object.entries(SUBJECTS).map(([k, n]) => `<button type="button" role="tab" data-sub="${k}" aria-selected="${s === k}" ${has(k) ? "" : "disabled"}>${n}</button>`).join("")}</div>
      <div class="tiles">${o.count ? `<span><b>${yearText(o.avg)}</b>class average</span>${both ? o.byYear.map((y) => `<span><b>${yearText(y.avg)}</b>${yearName(y.year)} average</span>`).join("") : ""}<span><b>${o.bands[2].length + o.bands[3].length}<small> of ${o.count}</small></b>at or above year level</span>` : ""}${o.change != null ? `<span><b>${moved(o.change)}</b>in this time</span>` : ""}<span><b>${o.pct}%</b>right from ${o.n.toLocaleString("en-AU")}</span></div>
      ${o.count ? `<section class="step"><h2>Everyone in ${name}</h2><p class="hint" style="margin:-6px 0 12px">Each name sits at the level they're working at now. The shaded part is ${yearsText(years)}.${both ? " Colours compare students with their own year level." : ""} Tap a name to see that student.</p>${key()}${wall(I.kids, s, years, o.avg, both)}${o.waiting.length ? `<p class="hint">Not enough questions yet: ${o.waiting.map((k) => esc(k.name)).join(", ")}.</p>` : ""}</section>` : `<section class="step"><h2>Everyone in ${name}</h2><p>Names show on the year scale once students have answered 8 ${name} questions in a session that adjusts to each student.</p></section>`}
      ${o.growth.length > 1 ? `<section class="step"><h2>The class over time</h2><p class="hint" style="margin:-6px 0 12px">The average level in ${name} after each session. The shaded part is ${yearsText(years)}.</p>${trend(o.growth, years, `Class average in ${name}`, true)}</section>` : ""}
      <section class="step"><h2>Every skill in ${name}</h2>${cols.length ? `<p class="hint" style="margin:-6px 0 12px">The % each student got right, with the skills that need the most work first. Tap a skill to see who needs it and how to teach it.</p>${key(SKILLS, [0, 2, 3])}<div class="heat"><table><thead><tr><th>Student</th>${cols.map((t) => `<th>${skillBtn(t)}</th>`).join("")}</tr></thead><tbody><tr class="avg"><td>Whole ${years.length < c.years.length ? `of ${yearName(years[0])}` : "class"}</td>${cols.map((t) => `<td><span class="cell b${grade(t.pct)}">${t.pct}%</span></td>`).join("")}</tr>${I.kids.filter((k) => k.subjects[s]).sort((a, b) => a.name.localeCompare(b.name)).map((k) => `<tr><td><button class="name" type="button" data-id="${k.id}">${esc(k.name)}</button></td>${cols.map((t) => { const m = t.kids[k.id]; return `<td>${!m ? "" : m.n < 8 ? `<span class="cell few" ${tipAttr(`${k.name}: ${t.skill}`, `Only ${plural(m.n, "question")} so far`)}>${m.ok}/${m.n}</span>` : `<span class="cell b${grade(m.pct)}" ${tipAttr(`${k.name}: ${t.skill}`, `${m.ok} of ${m.n} right`)}>${m.pct}%</span>`}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div><p class="hint">Numbers like 3/5 mean fewer than 8 questions so far, which is too few to judge.</p>` : "<p>Skills show here once the class has answered about 20 questions on them.</p>"}</section>${rules}`;
  }
  // one skill: who needs it, how to teach it, and a session on it
  function skillDialog({ I, id, years }, s, topic) {
    const t = topics(I, s).find((x) => x.skill === topic); if (!t) return;
    const l = Object.values(t.kids).sort((a, b) => a.pct - b.pct), part = (title, b, m) => (m.length ? `<div class="tip"><h3><i class="dot b${b}"></i>${title}</h3><p>${m.map((x) => `<a class="link" href="#/report/${id}/student/${x.k.id}">${esc(x.k.name)}</a> ${x.n < 8 ? `${x.ok}/${x.n}` : x.pct + "%"}`).join(", ")}</p></div>` : "");
    const known = l.filter((x) => x.n >= 8), can = CKBank.find(s, topic);
    const d = dialog(`<h2>${esc(topic)}</h2><p>${SUBJECTS[s]}. ${t.pct}% right from ${plural(t.n, "question")}, ${plural(l.length, "student")}.</p><div class="tip"><h3>How to teach it</h3><p>${esc(CK.tip(topic))}</p></div>${CKT.waBox(s, topic, years)}${part("Needs work", 0, known.filter((x) => grade(x.pct) === 0))}${part("On track", 2, known.filter((x) => grade(x.pct) === 2))}${part("Strong", 3, known.filter((x) => grade(x.pct) === 3).reverse())}${l.length > known.length ? `<div class="tip"><h3>Not enough questions yet</h3><p>${l.filter((x) => x.n < 8).map((x) => esc(x.k.name)).join(", ")}</p></div>` : ""}<div class="btns"><button class="btn ghost" type="button" data-close>Close</button>${can ? `<button class="btn" type="button" id="prac">Start a session on this</button>` : ""}</div>`);
    if (can) d.querySelector("#prac").onclick = () => { CKT.next = { cls: id, subject: s, areas: [topic] }; go("#/start/" + id); };
  }

  /* ---------- everyone side by side ---------- */
  const gap = (k) => { const l = Object.values(k.subjects).filter((o) => o.now != null).map((o) => o.now - (k.grade * 2 - 1)); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 99; };
  const SORTS = { name: ["Name", (a, b) => a.name.localeCompare(b.name)], help: ["Furthest below their year level", (a, b) => gap(a) - gap(b)], up: ["Most progress", (a, b) => (b.change ?? -99) - (a.change ?? -99)], weak: ["Most skills that need work", (a, b) => b.weak.length - a.weak.length], pct: ["Lowest % right", (a, b) => (a.n ? a.pct : 101) - (b.n ? b.pct : 101)], n: ["Most questions", (a, b) => b.n - a.n] };
  function students(el, { I, split, years }) {
    const subs = used(I), C = I.cls, both = split && years.length > 1, ups = I.kids.filter((k) => k.change != null), avgUp = ups.length ? ups.reduce((a, k) => a + k.change, 0) / ups.length : null;
    const cell = (o) => (!o ? "" : o.now == null ? `<span class="cell few" ${tipAttr("Not enough to place yet", `${o.ok} of ${o.n} right`)}>${o.pct}% right</span>` : `<span class="cell b${o.band}" ${tipAttr(BANDS[o.band], `${o.pct}% right from ${o.n}.${o.change != null ? " " + moved(o.change) + " in this time." : ""}`)}>${yearText(o.now)}</span>`);
    el.innerHTML = `<div class="rowhead" style="margin-bottom:14px">${key()}<div class="filters" style="margin:0"><label>Sort by<select id="so2">${Object.entries(SORTS).map(([k, s]) => `<option value="${k}" ${R.sort === k ? "selected" : ""}>${s[0]}</option>`).join("")}</select></label></div></div>
      <div class="tablewrap compare"><table><thead><tr><th>Student</th>${both ? "<th>Year</th>" : ""}${subs.map(([, s]) => `<th>${s}</th>`).join("")}<th>Progress</th><th class="num">Right</th><th class="num">Questions</th><th>Needs work</th></tr></thead><tbody>
        <tr class="avg"><td>Class average</td>${both ? "<td></td>" : ""}${subs.map(([s]) => `<td>${C.subjects[s] && C.subjects[s].avg != null ? yearText(C.subjects[s].avg) : ""}</td>`).join("")}<td>${moved(avgUp)}</td><td class="num">${C.pct}%</td><td class="num">${C.active ? Math.round(C.n / C.active) : 0}</td><td></td></tr>
        ${I.kids.slice().sort(SORTS.name[1]).sort(SORTS[R.sort][1]).map((k) => `<tr class="click ${k.n ? "" : "dim"}" data-id="${k.id}"><td><button class="name" type="button">${esc(k.name)}</button></td>${both ? `<td>${k.grade || "PP"}</td>` : ""}${subs.map(([s]) => `<td>${cell(k.subjects[s])}</td>`).join("")}<td class="nw">${moved(k.change)}</td><td class="num">${k.n ? k.pct + "%" : ""}</td><td class="num">${k.n}</td><td>${esc(k.weak.map((w) => w.skill).join(", "))} ${k.flags.map(flag).join(" ")}</td></tr>`).join("")}</tbody></table></div><p class="hint">Tap a student to see more. Progress is the change in level across their subjects, from the start of this time to now.</p>${rules}`;
  }
  function sessions(el, { whole, only }) {
    const mine = (r) => !only || only.has(r.student);
    el.innerHTML = !whole.sessions.length ? none : `<div class="tablewrap"><table><thead><tr><th>When</th><th>Run by</th><th class="num">Length</th><th class="num">Students</th><th class="num">Questions</th><th class="num">Right</th><th>Level</th></tr></thead><tbody>${whole.sessions.map((s) => {
      const t = whole.trend.filter((r) => r.session === s.id && mine(r)), n = t.reduce((a, r) => a + +r.n, 0), ok = t.reduce((a, r) => a + +r.ok, 0);
      return `<tr class="click" data-ses="${esc(s.id)}"><td><button class="name" type="button">${day(s.at)}, ${time(s.at)}</button></td><td>${esc(s.teacher)}</td><td class="num">${s.mins} min</td><td class="num">${whole.time.filter((x) => x.session === s.id && mine(x)).length}</td><td class="num">${n}</td><td class="num">${n ? Math.round((ok / n) * 100) + "%" : ""}</td><td>${s.settings.mode === "locked" ? (s.settings.span ? "Own year level only" : `${yearName(s.settings.year)} only`) : "Adjusts to each student"}</td></tr>`;
    }).join("")}</tbody></table></div><p class="hint">Tap a session to see the reports for just that one.</p>`;
  }

  /* ---------- one student ---------- */
  function studentPage(ctx, kid, filters) {
    const { c, I, id, split } = ctx, k = I.kids.find((x) => x.id === kid.id), first = esc(k.name.trim().split(/\s+/)[0]), order = I.kids.slice().sort(SORTS.name[1]), at = order.indexOf(k), plan = CKT.planText(kid, c.years);
    const same = I.kids.filter((x) => x.grade === k.grade && x.n), mates = split && same.length >= 5 ? same : I.kids, who = mates === same ? `${k.grade ? `Year ${k.grade}s` : "Pre-primary"} in this class` : "Class"; // beside their own year group when there are enough of them
    const workingYear = (s) => { const o = k.subjects[s]; return o && o.now != null ? CK.yearOf(o.now) : k.grade; }; // the curriculum year their questions come from
    const step = (n, text) => { const x = order[(at + n + order.length) % order.length]; return order.length > 1 ? `<a class="btn ghost sm" href="#/report/${id}/student/${x.id}" aria-label="${text} student: ${esc(x.name)}">${text}</a>` : ""; };
    const rows = Object.entries(k.subjects).map(([s, o]) => { const l = mates.map((m) => m.subjects[s] && m.subjects[s].now).filter((v) => v != null).sort((a, b) => a - b), q = (p) => { const i = (l.length - 1) * p, j = Math.floor(i); return l[j] + (l[Math.min(l.length - 1, j + 1)] - l[j]) * (i - j); }; return { name: SUBJECTS[s], now: o.now, band: o.band, who, avg: l.length > 1 ? l.reduce((a, b) => a + b, 0) / l.length : null, lo: l.length >= 5 ? q(0.2) : null, hi: l.length >= 5 ? q(0.8) : null }; });
    const bars = used(I).map(([s, n]) => [n, topics(I, s).filter((t) => t.kids[k.id] && t.kids[k.id].n >= 4).sort((a, b) => b.kids[k.id].pct - a.kids[k.id].pct)]).filter((x) => x[1].length), lines = Object.entries(k.subjects).filter(([, o]) => o.points.length > 1);
    app.innerHTML = `<a class="crumb" href="#/report/${id}">Back to ${esc(c.name)} reports</a><div class="titlebar"><div><h1>${esc(k.name)}</h1><p class="lead">${esc(c.name)}, ${yearName(k.grade)}${plan.length ? `. Own plan: ${esc(plan.join("; "))}` : ""} ${k.flags.map(flag).join(" ")}</p></div><div class="btns">${step(-1, "Previous")}${step(1, "Next")}<button class="btn ghost sm" type="button" id="es">Change name, level or areas</button></div></div>${filters}
      ${!k.n ? none : `<div class="tiles"><span><b>${k.sessions}</b>${k.sessions === 1 ? "session" : "sessions"}</span><span><b>${k.n}</b>questions answered</span><span><b>${k.pct}%</b>right</span><span><b>${secs(k.ms)}</b>per question</span><span><b>${mins(k.secs)}</b>playing</span></div>
      <section class="step"><h2>Where ${first} is up to</h2><div class="key"><span><i class="me"></i>${first}</span>${rows.some((r) => r.avg != null) ? `<span><i class="av"></i>${who} average</span>` : ""}${rows.some((r) => r.lo != null) ? `<span><i class="mid"></i>Middle 60% of ${who === "Class" ? "the class" : who}</span>` : ""}<span><i class="exp"></i>${yearName(k.grade)} level</span></div>${place(rows, k.grade)}</section>
      <section class="step"><h2>In short</h2><ul class="sum">${k.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></section>
      ${lines.length ? `<div class="trends">${lines.map(([s, o]) => `<section class="step" style="margin:0"><h3>${SUBJECTS[s]} over time</h3><p class="hint">${[yearText(o.now) + " now", moved(o.change)].filter(Boolean).join(". ")}</p>${trend(o.points, [k.grade], `${k.name} in ${SUBJECTS[s]}`)}</section>`).join("")}</div>` : ""}
      ${k.weak.length ? `<section class="step"><h2>How to help</h2>${k.weak.map((w) => `<div class="tip"><h3>${esc(w.skill)} <small style="color:var(--muted)">${w.ok} of ${w.n} right</small></h3><p>${esc(CK.tip(w.skill))}</p>${CKT.waLine(w.subject, w.skill, workingYear(w.subject))}</div>`).join("")}</section>` : ""}
      ${bars.length ? `<section class="step"><h2>Skills, strongest first</h2><div class="key"><span><i class="bl"></i>${first}</span><span><i class="av"></i>Class average</span></div><div class="skillcols">${bars.map(([n, l]) => `<div><h3>${n}</h3>${l.map((t) => { const m = t.kids[k.id]; return `<div class="bar" ${tipAttr(t.skill, `${m.ok} of ${m.n} right. Class average: ${t.pct}%`)}><span>${esc(t.skill)}</span><span class="track"><i style="width:${m.pct}%"></i><em style="left:${t.pct}%"></em></span><span>${m.pct}%</span></div>`; }).join("")}</div>`).join("")}</div></section>` : ""}
      <details class="step" id="qd"><summary><h2>Every question</h2></summary><div id="ql"></div></details>`}${rules}`;
    $("es").onclick = () => CKT.editStudents([kid], { year: c.year, years: c.years });
    if ($("qd")) $("qd").ontoggle = () => { if ($("qd").open && !$("ql").firstChild) questions($("ql"), ctx, kid.id); };
  }

  function questions(el, { c, id, ses, range, only }, student) {
    const names = Object.fromEntries(c.students.map((s) => [s.id, s.name])); let wrong = false, off = 0;
    el.innerHTML = `<div class="opts" style="margin-bottom:16px"><button type="button" class="opt" data-w="" aria-pressed="true">All answers</button><button type="button" class="opt" data-w="1" aria-pressed="false">Wrong answers only</button></div><div class="qlist"></div><button class="btn ghost" type="button" hidden>Show more</button>`;
    const box = el.querySelector(".qlist"), more = el.querySelector(".btn");
    const next = async () => {
      const want = wrong, at = off, l = await attempt(() => call("t_answers", Object.assign({ p_class: id, p_student: student, p_session: ses, p_wrong: wrong, p_offset: off }, range)));
      if (!l || want !== wrong || at !== off) return; // they've changed the filter since
      if (!off) box.innerHTML = l.length ? "" : `<p class="note">No answers to show.</p>`;
      off += l.length; box.insertAdjacentHTML("beforeend", l.filter((a) => !only || only.has(a.student)).map((a) => CKT.qcard(student ? a : Object.assign(a, { who: names[a.student] }))).join("")); more.hidden = l.length < 50;
    };
    el.querySelector(".opts").onclick = (e) => { const b = e.target.closest("[data-w]"); if (!b) return; wrong = !!b.dataset.w; off = 0; el.querySelectorAll("[data-w]").forEach((x) => x.setAttribute("aria-pressed", x === b)); next(); };
    more.onclick = next; next();
  }

  function csv(c, I) {
    const safe = (v) => { v = String(v ?? ""); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }, subs = used(I), yr = (ch) => (ch == null ? "" : (ch / 2).toFixed(1));
    const rows = [["Student", "Year level", "Sessions", "Minutes playing", "Questions", "Right", "% right", "Seconds per question", ...subs.flatMap(([, n]) => [n + " level", n + " compared with year level"]), "Progress (years)", "Strengths", "Needs work", "Notes"]]
      .concat(I.kids.map((k) => [k.name, k.grade || "PP", k.sessions, Math.round(k.secs / 60), k.n, k.ok, k.n ? k.pct : "", k.n ? (k.ms / 1000).toFixed(1) : "", ...subs.flatMap(([s]) => (k.subjects[s] && k.subjects[s].now != null ? [yearText(k.subjects[s].now), SHORT[k.subjects[s].band]] : ["", ""])), yr(k.change), k.strong.map((s) => s.skill).join("; "), k.weak.map((s) => s.skill).join("; "), k.flags.join("; ")]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(safe).join(",")).join("\r\n")], { type: "text/csv" }));
    a.download = `${c.name.replace(/[^\w -]/g, "")} results.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
})();
