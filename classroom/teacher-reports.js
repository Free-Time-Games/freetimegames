/* The teacher side, part 4: reports for a class, a student, or one session. The words come from insights.js. */
(function () {
  const { esc, call, SUBJECTS } = CK, { $, app, go, plural, day, time, mins, YEARS, pages, attempt, route } = CKT;
  const secs = (ms) => (ms / 1000).toFixed(1) + " sec", soft = (t) => t.replace(/^(Early|Late|End)/, (m) => m.toLowerCase());

  CKT.qcard = (a) => `<article class="qcard ${a.ok ? "" : "no"}"><p class="q">${esc(a.q)}</p>${a.ok ? `<p>Answered <b>${esc(a.a)}</b>. Correct.</p>` : `<p>Answered <b>${esc(a.picked ?? "nothing")}</b>. The answer was <b>${esc(a.a)}</b>.</p>`}
    <p class="meta">${a.who ? esc(a.who) + ", " : ""}${esc(a.skill)}, ${soft(CK.yearText(a.level))}${a.ms != null ? `, took ${secs(a.ms)}` : ""}<br>${esc(CK.gameName(a.game))}, ${day(a.at)} ${time(a.at)}</p></article>`;

  // the last four school terms, this one first, then other lengths of time
  const TERMS = CKPlan.recent(4), RANGES = Object.assign(Object.fromEntries(TERMS.map((t, i) => ["t" + t.id, `Term ${t.term}${t.year === new Date().getFullYear() ? "" : " " + t.year}${i ? "" : " (now)"}`])), { last7: "Last 7 days", year: "This year", pick: "Choose dates" });
  const R = { range: "t" + TERMS[0].id, sub: "", from: "", to: "", session: "", tab: "summary", sort: "name", cls: "" }; // kept while moving between pages
  function span() {
    const now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate()), at = (s) => (s ? new Date(s + "T00:00") : mid);
    const term = TERMS.find((t) => "t" + t.id === R.range); if (term) return [term.from, term.to];
    if (R.range === "year") return [new Date(now.getFullYear(), 0, 1), new Date(+mid + 864e5)];
    if (R.range === "pick") return [at(R.from), new Date(+at(R.to) + 864e5)];
    return [new Date(+mid - 7 * 864e5), new Date(+mid + 864e5)];
  }

  pages.report = async (still, id, sub, sid) => {
    if (R.cls !== id) Object.assign(R, { cls: id, session: "", tab: "summary", sub: "" }, R.chosen ? {} : { range: "t" + TERMS[0].id });
    if (sub === "session") { // arriving from a session that just finished: show it, then behave like the normal report page
      Object.assign(R, { session: sid, tab: "summary" }); sub = ""; history.replaceState(null, "", location.pathname + location.search + "#/report/" + id);
    }
    const c = await call("t_class", { p_id: id }), kid = sub === "student" && c.students.find((s) => s.id === sid); if (!still()) return;
    if (sub === "student" && !kid) return go("#/report/" + id);
    let range, whole; // everything in this time, so any session can be picked from the list
    const get = async () => { const [from, to] = span(); range = { p_from: from.toISOString(), p_to: to.toISOString() }; whole = await call("t_report", Object.assign({ p_class: id, p_session: null }, range)); };
    await get();
    if (!whole.sessions.length && !R.chosen && TERMS[1] && R.range === "t" + TERMS[0].id) { R.range = "t" + TERMS[1].id; await get(); if (!whole.sessions.length) { R.range = "t" + TERMS[0].id; await get(); } } // a brand new term with nothing in it yet opens on the one before
    if (R.session && !whole.sessions.some((s) => s.id === R.session)) R.session = "";
    const ses = R.session || null, rep = ses ? await call("t_report", Object.assign({ p_class: id, p_session: ses }, range)) : whole;
    if (!still()) return;
    const I = CKInsights(rep, c.students, c.year), ctx = { c, I, id, ses, range, whole };
    const filters = `<div class="filters"><label>Time<select id="rg">${Object.entries(RANGES).map(([k, l]) => `<option value="${k}" ${R.range === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      ${R.range === "pick" ? `<label>From<input type="date" id="rf" value="${R.from}"></label><label>To<input type="date" id="ru" value="${R.to}"></label>` : ""}
      <label>Session<select id="rs"><option value="">All ${plural(whole.sessions.length, "session")}</option>${whole.sessions.map((s) => `<option value="${esc(s.id)}" ${s.id === R.session ? "selected" : ""}>${day(s.at)}, ${time(s.at)}</option>`).join("")}</select></label>
      <button class="btn ghost sm" type="button" id="csv">Download spreadsheet</button><button class="btn ghost sm" type="button" id="prt">Print</button></div>`;
    if (kid) studentPage(ctx, kid, filters); else classPage(ctx, filters);
    const pick = (el, k, also) => { if ($(el)) $(el).onchange = (e) => { R[k] = e.target.value; Object.assign(R, also); route(); }; };
    pick("rg", "range", { session: "", chosen: true }); pick("rs", "session"); pick("rf", "from", { session: "" }); pick("ru", "to", { session: "" });
    $("prt").onclick = () => print(); $("csv").onclick = () => csv(c, I);
  };

  /* ---------- the class ---------- */
  const TABS = { summary: "Class summary", students: "Students", questions: "Questions", sessions: "Sessions" };
  function classPage(ctx, filters) {
    const { c, id } = ctx;
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><div class="titlebar"><h1>${esc(c.name)} reports</h1><a class="btn" href="#/start/${id}">Start session</a></div><div class="tabs" role="tablist">${Object.entries(TABS).map(([k, l]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${R.tab === k}">${l}</button>`).join("")}</div>${filters}<div id="rb"></div>`;
    const show = () => {
      const el = $("rb"); el.onclick = null;
      if (R.tab === "questions") return questions(el, ctx, null);
      if (R.tab === "sessions") return sessions(el, ctx);
      if (!ctx.I.cls.n) return (el.innerHTML = none);
      R.tab === "students" ? students(el, ctx) : summary(el, ctx);
    };
    app.querySelector(".tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; R.tab = b.dataset.t; app.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-selected", x === b)); show(); };
    show();
  }
  const none = `<div class="empty"><h2>No results in this time</h2><p>Run a session, or choose a longer time above.</p></div>`;
  const bar = (label, p, right, note) => `<div class="bar" title="${esc(label)}: ${esc(right)}"><span>${esc(label)}<br><small>${esc(note)}</small></span><span class="track"><i style="width:${p}%"></i></span><span>${esc(right)}</span></div>`;
  const tip = (s) => `<div class="tip"><h3>${esc(s.skill)} <small style="color:var(--muted)">${s.pct}% right from ${s.n}${s.hard ? `, ${plural(s.hard, "student")} struggling` : ""}</small></h3><p>${esc(CK.tip(s.skill))}</p></div>`;
  const rules = `<p class="note">These summaries come from simple counting rules, not AI. "Strong" means 85% or more right and "needs work" means 60% or less, from at least 8 questions. They show what happened in the games, so use them beside your own judgement, not as an assessment.</p>`;
  const flag = (f) => `<span class="pill ${f === "Big improvement" ? "good" : "warn"}">${f}</span>`;
  const WATCH = { "Needs support": ["has three or more skills that need work", "have three or more skills that need work"], "Slipping back": ["has dropped to easier questions", "have dropped to easier questions"], Rushing: ["answers some questions too fast to have read them", "answer some questions too fast to have read them"], "Big improvement": ["has moved up to harder questions", "have moved up to harder questions"] };

  function summary(el, { I, c, id }) {
    const C = I.cls, who = (k) => `<a class="link" href="#/report/${id}/student/${k.id}">${esc(k.name)}</a>`, skill = (s) => `${esc(s.skill)} (${s.pct}%)`;
    const watch = Object.entries(WATCH).map(([f, t]) => [f, t, I.kids.filter((k) => k.flags.includes(f))]).filter((x) => x[2].length);
    el.innerHTML = `<div class="counts"><span><b>${C.active}</b>of ${c.students.length} students played</span><span><b>${C.n.toLocaleString("en-AU")}</b>questions answered</span><span><b>${C.pct}%</b>right</span><span><b>${mins(C.active ? C.secs / C.active : 0)}</b>each, on average</span></div>
      <section class="step"><h2>In short</h2><ul class="sum">${Object.entries(C.subjects).map(([s, o]) => `<li><b>${SUBJECTS[s]}:</b> on average, working at about ${esc(soft(CK.yearText(o.avg)))}. ${o.below} below Year ${c.year}, ${o.at} at Year ${c.year}, ${o.above} above.</li>`).join("")}
        ${C.strong.length ? `<li><b>Strongest skills:</b> ${C.strong.map(skill).join(", ")}.</li>` : ""}<li>${C.weak.length ? `<b>Needs the most work:</b> ${C.weak.map(skill).join(", ")}.` : "No skill stands out as weak across the class."}</li></ul></section>
      <div class="two"><section class="step" style="margin:0"><h2>What to teach next</h2>${C.weak.map(tip).join("") || "<p>Nothing stands out yet.</p>"}</section>
      <section class="step" style="margin:0"><h2>Small groups to try</h2>${C.groups.map((g) => `<div class="tip"><h3>${esc(g.skill)}</h3><p>${g.kids.map(who).join(", ")}</p></div>`).join("") || "<p>No two students share a weak skill yet.</p>"}</section></div>
      ${watch.length ? `<section class="step"><h2>Students to notice</h2>${watch.map(([f, t, ks]) => `<div class="tip"><h3>${f}</h3><p>${ks.map(who).join(", ")} ${t[ks.length === 1 ? 0 : 1]}.</p></div>`).join("")}</section>` : ""}
      <section class="step"><h2>Every skill, weakest first</h2>${C.skills.map((s) => bar(s.skill, s.pct, `${s.pct}% of ${s.n}`, `${SUBJECTS[s.subject]}, ${plural(s.kids, "student")}`)).join("") || "<p>Skills show here once the class has answered about 20 questions on them.</p>"}</section>${rules}`;
  }
  const SORTS = { name: ["Name", (a, b) => a.name.localeCompare(b.name)], help: ["Needs most help", (a, b) => b.weak.length - a.weak.length], pct: ["Lowest % right", (a, b) => (a.n ? a.pct : 101) - (b.n ? b.pct : 101)], n: ["Most questions", (a, b) => b.n - a.n] };
  // Students, one subject at a time: the tabs under Students
  function subjectRows(I, s) {
    return I.kids.map((k) => { const o = k.subjects[s], known = k.skills.filter((x) => x.subject === s && x.n >= 8); return { id: k.id, name: k.name, o, n: o ? o.n : 0, pct: o ? o.pct : 0, now: o ? o.now : null, strong: known.filter((x) => x.pct >= 85).slice(0, 3), weak: known.filter((x) => x.pct <= 60).reverse().slice(0, 3) }; });
  }
  const used = (I) => Object.entries(SUBJECTS).filter(([s], i) => i < 2 || I.kids.some((k) => k.subjects[s])); // Maths and English always, the others once there are answers
  function students(el, ctx) {
    const { I, id, c } = ctx, subs = used(I), one = R.sub, cell = (o) => (!o ? "" : o.now == null ? `${o.pct}% right` : CK.yearText(o.now) + (o.change >= 0.5 ? " ▲" : o.change != null && o.change <= -0.5 ? " ▼" : ""));
    const subTabs = `<div class="tabs subs" role="tablist" aria-label="Subject">${[["", "All subjects"], ...Object.entries(SUBJECTS)].map(([k, n]) => `<button type="button" role="tab" data-sub="${k}" aria-selected="${one === k}" class="${!k || I.kids.some((x) => x.subjects[k]) ? "" : "none"}">${n}</button>`).join("")}</div>`;
    const sorter = `<div class="filters"><label>Sort by<select id="so2">${Object.entries(SORTS).map(([k, s]) => `<option value="${k}" ${R.sort === k ? "selected" : ""}>${s[0]}</option>`).join("")}</select></label></div>`;
    const list = (l) => l.map((w) => `${esc(w.skill)} (${w.pct}%)`).join("<br>");
    const single = () => {
      const C = I.cls.subjects[one], rows = subjectRows(I, one); if (!rows.some((r) => r.n)) return `<div class="empty"><h2>No ${SUBJECTS[one]} questions in this time</h2><p>Run a session with ${SUBJECTS[one]} turned on, or choose a longer time above.</p></div>`;
      return `${C ? `<p>On average, the class is working at about <b>${esc(soft(CK.yearText(C.avg)))}</b>: ${C.below} below Year ${c.year}, ${C.at} at Year ${c.year}, ${C.above} above.</p>` : ""}${sorter}<div class="tablewrap"><table><thead><tr><th>Student</th><th>Working at</th><th class="num">Questions</th><th class="num">Right</th><th>Strengths</th><th>Needs work</th></tr></thead><tbody>${rows.sort(SORTS[R.sort][1]).map((r) => `<tr class="click ${r.n ? "" : "dim"}" data-id="${r.id}"><td><button class="name" type="button">${esc(r.name)}</button></td><td>${!r.o ? "" : r.now == null ? `<span style="color:var(--muted)">Not enough yet</span>` : cell(r.o)}</td><td class="num">${r.n}</td><td class="num">${r.n ? r.pct + "%" : ""}</td><td>${list(r.strong)}</td><td>${list(r.weak)}</td></tr>`).join("")}</tbody></table></div><p class="hint">▲ moving up to harder questions, ▼ dropping to easier ones. Strengths and needs work show once a student has answered 8 questions on a skill.</p>`;
    };
    el.innerHTML = subTabs + (one ? single() : `${sorter}
      <div class="tablewrap"><table><thead><tr><th>Student</th><th class="num">Questions</th><th class="num">Right</th><th class="num">Time each</th>${subs.map(([, s]) => `<th>${s}</th>`).join("")}<th>Needs work</th><th></th></tr></thead><tbody>${I.kids.slice().sort(SORTS[R.sort][1]).map((k) => `<tr class="click ${k.n ? "" : "dim"}" data-id="${k.id}"><td><button class="name" type="button">${esc(k.name)}</button></td><td class="num">${k.n}</td><td class="num">${k.n ? k.pct + "%" : ""}</td><td class="num">${k.n ? secs(k.ms) : ""}</td>${subs.map(([s]) => `<td>${cell(k.subjects[s])}</td>`).join("")}<td>${esc(k.weak.map((w) => w.skill).join(", "))}</td><td>${k.flags.map(flag).join(" ")}</td></tr>`).join("")}</tbody></table></div><p class="hint">▲ moving up to harder questions, ▼ dropping to easier ones.</p>`);
    el.querySelector(".subs").onclick = (e) => { const b = e.target.closest("[data-sub]"); if (!b) return; R.sub = b.dataset.sub; students(el, ctx); el.querySelector(`[data-sub="${R.sub}"]`).focus({ preventScroll: true }); };
    if ($("so2")) $("so2").onchange = (e) => { R.sort = e.target.value; students(el, ctx); };
    if (el.querySelector("tbody")) el.querySelector("tbody").onclick = (e) => { const r = e.target.closest("[data-id]"); if (r) go(`#/report/${id}/student/${r.dataset.id}`); };
  }
  function sessions(el, { whole }) {
    el.innerHTML = !whole.sessions.length ? none : `<div class="tablewrap"><table><thead><tr><th>When</th><th>Run by</th><th class="num">Length</th><th class="num">Students</th><th class="num">Questions</th><th class="num">Right</th><th>Level</th></tr></thead><tbody>${whole.sessions.map((s) => {
      const t = whole.trend.filter((r) => r.session === s.id), n = t.reduce((a, r) => a + +r.n, 0), ok = t.reduce((a, r) => a + +r.ok, 0);
      return `<tr class="click" data-ses="${esc(s.id)}"><td><button class="name" type="button">${day(s.at)}, ${time(s.at)}</button></td><td>${esc(s.teacher)}</td><td class="num">${s.mins} min</td><td class="num">${whole.time.filter((x) => x.session === s.id).length}</td><td class="num">${n}</td><td class="num">${n ? Math.round((ok / n) * 100) + "%" : ""}</td><td>${s.settings.mode === "locked" ? `Year ${s.settings.year} only` : "Adjusts to each student"}</td></tr>`;
    }).join("")}</tbody></table></div>`;
    el.onclick = (e) => { const r = e.target.closest("[data-ses]"); if (r) { R.session = r.dataset.ses; R.tab = "summary"; route(); } };
  }

  /* ---------- one student ---------- */
  function studentPage(ctx, kid, filters) {
    const { c, I, id } = ctx, k = I.kids.find((x) => x.id === kid.id), tr = Object.entries(k.subjects).filter(([, o]) => o.points.length);
    app.innerHTML = `<a class="crumb" href="#/report/${id}">Back to ${esc(c.name)} reports</a><div class="titlebar"><div><h1>${esc(k.name)}</h1><p class="lead">${esc(c.name)}, ${CKT.planText(kid).length ? `own plan: ${esc(CKT.planText(kid).join("; "))}` : `Year ${c.year}`} ${k.flags.map(flag).join(" ")}</p></div><button class="btn ghost" type="button" id="es">Change name, level or areas</button></div>${filters}
      <div class="counts"><span><b>${k.sessions}</b>${k.sessions === 1 ? "session" : "sessions"}</span><span><b>${k.n}</b>questions answered</span><span><b>${k.n ? k.pct + "%" : "-"}</b>right</span><span><b>${k.n ? secs(k.ms) : "-"}</b>per question</span><span><b>${mins(k.secs)}</b>playing</span></div>
      <section class="step"><h2>Summary</h2><ul class="sum">${k.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></section>
      ${tr.length ? `<div class="trends">${tr.map(([s, o]) => trend(SUBJECTS[s], o, k.goal(s))).join("")}</div>` : ""}
      ${k.weak.length ? `<section class="step"><h2>How to help</h2>${k.weak.map(tip).join("")}</section>` : ""}
      ${k.skills.length ? `<section class="step"><h2>Skills, strongest first</h2>${k.skills.map((s) => bar(s.skill, s.pct, `${s.ok} of ${s.n}`, SUBJECTS[s.subject])).join("")}</section>` : ""}
      <section class="step"><h2>Every question</h2><div id="ql"></div></section>${rules}`;
    $("es").onclick = () => CKT.editStudents([kid], { year: c.year });
    questions($("ql"), ctx, kid.id);
  }
  // question level over time, one small chart per subject; the brighter line is the start of the year level they're working towards
  function trend(name, o, target) {
    const P = o.points, W = 320, H = 150, top = P.map((p) => p.lv), lo = Math.max(1, Math.min(...top, target * 2 - 1) - 1), hi = Math.min(13, Math.max(...top, target * 2) + 1);
    const x = (i) => 50 + (P.length === 1 ? 130 : (i * (W - 66)) / (P.length - 1)), y = (v) => 12 + ((hi - v) / (hi - lo)) * (H - 40);
    return `<section class="step trend" style="margin:0"><h3>${name}</h3><p class="hint">${CK.yearText(o.now)}, ${o.pct}% right from ${o.n}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name} question level over ${plural(P.length, "session")}, now ${CK.yearText(o.now)}">
      ${YEARS.filter((n) => n * 2 - 1 >= lo && n * 2 - 1 <= hi).map((n) => `<line x1="46" x2="${W - 8}" y1="${y(n * 2 - 1)}" y2="${y(n * 2 - 1)}" stroke="rgba(238,240,255,${n === target ? 0.45 : 0.12})"/><text x="0" y="${y(n * 2 - 1) + 4}">Year ${n}</text>`).join("")}
      <polyline fill="none" stroke="#338ced" stroke-width="2" stroke-linejoin="round" points="${P.map((p, i) => x(i) + "," + y(p.lv)).join(" ")}"/>
      ${P.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.lv)}" r="4" fill="#338ced" stroke="#18204a" stroke-width="2"/><circle cx="${x(i)}" cy="${y(p.lv)}" r="11" fill="transparent"><title>${day(p.at)}: ${CK.yearText(p.lv)}, ${p.ok} of ${p.n} right</title></circle>`).join("")}
      <text x="46" y="${H - 4}">${day(P[0].at)}</text>${P.length > 1 ? `<text x="${W - 8}" y="${H - 4}" text-anchor="end">${day(P[P.length - 1].at)}</text>` : ""}</svg></section>`;
  }

  function questions(el, { c, id, ses, range }, student) {
    const names = Object.fromEntries(c.students.map((s) => [s.id, s.name])); let wrong = false, off = 0;
    el.innerHTML = `<div class="opts" style="margin-bottom:16px"><button type="button" class="opt" data-w="" aria-pressed="true">All answers</button><button type="button" class="opt" data-w="1" aria-pressed="false">Wrong answers only</button></div><div class="qlist"></div><button class="btn ghost" type="button" hidden>Show more</button>`;
    const box = el.querySelector(".qlist"), more = el.querySelector(".btn");
    const next = async () => {
      const want = wrong, at = off, l = await attempt(() => call("t_answers", Object.assign({ p_class: id, p_student: student, p_session: ses, p_wrong: wrong, p_offset: off }, range)));
      if (!l || want !== wrong || at !== off) return; // they've changed the filter since
      if (!off) box.innerHTML = l.length ? "" : `<p class="note">No answers to show.</p>`;
      off += l.length; box.insertAdjacentHTML("beforeend", l.map((a) => CKT.qcard(student ? a : Object.assign(a, { who: names[a.student] }))).join("")); more.hidden = l.length < 50;
    };
    el.querySelector(".opts").onclick = (e) => { const b = e.target.closest("[data-w]"); if (!b) return; wrong = !!b.dataset.w; off = 0; el.querySelectorAll("[data-w]").forEach((x) => x.setAttribute("aria-pressed", x === b)); next(); };
    more.onclick = next; next();
  }

  function csv(c, I) {
    const safe = (v) => { v = String(v ?? ""); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }, subs = used(I);
    const rows = [["Student", "Sessions", "Minutes playing", "Questions", "Right", "% right", "Seconds per question", ...subs.map(([, n]) => n + " level"), "Strengths", "Needs work", "Notes"]]
      .concat(I.kids.map((k) => [k.name, k.sessions, Math.round(k.secs / 60), k.n, k.ok, k.n ? k.pct : "", k.n ? (k.ms / 1000).toFixed(1) : "", ...subs.map(([s]) => (k.subjects[s] && k.subjects[s].now != null ? CK.yearText(k.subjects[s].now) : "")), k.strong.map((s) => s.skill).join("; "), k.weak.map((s) => s.skill).join("; "), k.flags.join("; ")]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(safe).join(",")).join("\r\n")], { type: "text/csv" }));
    a.download = `${c.name.replace(/[^\w -]/g, "")} results.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
})();
