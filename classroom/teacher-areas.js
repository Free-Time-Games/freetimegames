/* The teacher side: choosing what to practise (a subject, a topic or one exact skill), and giving a student their own plan.
   An area is saved as a key from bank.js: "Multiplication" is the whole topic, "Multiplication: 7 times table" is one skill in it.
   A student's plan is { maths: { year: 2, focus: ["Addition"] } }. Anything missing means "same as the class". */
(function () {
  const { esc, call, SUBJECTS } = CK, { YEARS, yearName, dialog, done, toast, plural, sure, route } = CKT, SUBS = Object.keys(SUBJECTS);
  const short = (k) => k.split(": ").pop(), yearOf = CK.yearOf;
  const span = (s) => { const a = yearOf(s.lo), b = yearOf(s.hi); return a === b ? yearName(a) : a < 2 && b === 6 ? "All years" : !a ? `Pre-primary ${b > 1 ? "to" : "and"} Year ${b}` : `Years ${a} to ${b}`; };
  const areaText = (keys) => (keys && keys.length ? keys.map(short).join(", ") : "");

  /* ---------- the area chooser ---------- */
  // resolves to the new list of keys ([] means everything), or null if they cancel
  const pickAreas = (subject, start, year = 4, who = "") => new Promise((res) => {
    let keys = (start || []).filter((k) => CKBank.find(subject, k)), out = null, find = "", samples = false; const open = new Set(keys.filter((k) => k.includes(": ")).map((k) => k.split(": ")[0]));
    const name = SUBJECTS[subject], tree = CKBank.TREE[subject], terms = CKPlan.TERMS.filter((t) => CKPlan.areas(subject, year, [t]).length); let term = 0; // the school planning term being shown, 0 is all
    const inTerms = (k) => { const l = CKPlan.termsOf(subject, year, k); return l.length ? `<em>${l.length === 1 ? "Term" : "Terms"} ${l.join(", ").replace(/, (\d)$/, " and $1")}</em>` : ""; };
    const wa = (k) => { const y = CKCurr.years(subject, k); return y || CKCurr.extra(subject, k) ? `<em class="way">${y ? `WA ${y}` : "Extra practice"}</em>` : ""; };
    const d = dialog(`<h2>${who ? `${esc(who)}: ` : ""}Which parts of ${name}?</h2><p class="lead" style="margin-bottom:14px">Tap a whole topic, or open it and pick exact skills. Pick as many as you like.</p>
      <p class="hint" style="margin:-8px 0 14px">Under each skill, the first years are what our questions suit. "WA" is the year the WA Curriculum teaches it. ${CKT.waPage(subject, year, `See what's covered in ${yearName(year)}`)}</p>
      <input type="text" id="af" placeholder="Find a topic or skill, such as ${{ maths: "7 times table", english: "silent letters" }[subject] || tree[0].name.toLowerCase()}" aria-label="Find a topic or skill" autocomplete="off">
      ${terms.length ? `<div class="termrow"><span>School planning for ${yearName(year)}</span><div class="opts" id="at"></div></div>` : ""}<div id="as"></div><div class="areas" id="al"></div>
      <div class="pickbar"><p id="ap" role="status"></p><span class="btns"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="button" id="ok">Done</button></span></div>`);
    d.classList.add("wide"); const q = (s) => d.querySelector(s);
    const has = (t, s) => keys.includes(s ? `${t.name}: ${s.name}` : t.name);
    function draw() {
      const words = find.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w && !["the", "and", "of", "to"].includes(w)).map((w) => w.replace(/(tables|table|s)$/, (m) => (m === "s" ? "" : "table")));
      const hit = (t) => words.every((w) => t.toLowerCase().includes(w));
      const plan = term ? CKPlan.areas(subject, year, [term]) : null, left = plan ? plan.filter((k) => !keys.includes(k)) : [];
      if (q("#at")) q("#at").innerHTML = [0, ...terms].map((t) => `<button type="button" class="opt" data-f="${t}" aria-pressed="${t === term}">${t ? `Term ${t}${t === CKPlan.now() ? " (now)" : ""}` : "Show everything"}</button>`).join("") + (term ? `<p class="hint">${esc(CKPlan.about(subject, year, term))}. <button type="button" class="link" data-all>${left.length ? `Pick all of Term ${term}` : `Unpick Term ${term}`}</button></p>` : "");
      const rows = tree.map((t) => {
        const inPlan = (s) => !plan || plan.includes(t.name) || plan.includes(`${t.name}: ${s.name}`); if (plan && !plan.includes(t.name) && !t.skills.some(inPlan)) return "";
        const all = hit(t.name), sk = (words.length && !all ? t.skills.filter((s) => hit(t.name + " " + s.name)) : t.skills).filter(inPlan); if (words.length && !all && !sk.length) return "";
        const on = has(t), some = t.skills.filter((s) => has(t, s)).length, show = t.skills.length && (plan || open.has(t.name) || (words.length && !all));
        return `<div class="area ${on || some ? "on" : ""}"><div class="arow"><button type="button" class="opt" data-t="${esc(t.name)}" aria-pressed="${on}">${esc(t.name)}${on ? `<small>The whole topic</small>` : some ? `<small>${plural(some, "skill")} chosen</small>` : ""}</button>
          ${t.skills.length && !words.length && !plan ? `<button type="button" class="link" data-o="${esc(t.name)}" aria-expanded="${!!show}">${show ? "Hide skills" : `Pick from ${plural(t.skills.length, "skill")}`}</button>` : ""}</div>
          ${show ? `<div class="opts skills">${sk.map((s) => `<button type="button" class="opt" data-s="${esc(t.name + ": " + s.name)}" aria-pressed="${has(t, s)}">${esc(s.name)}<small>${span(s)}${wa(`${t.name}: ${s.name}`)}${plan ? "" : inTerms(`${t.name}: ${s.name}`)}</small></button>`).join("")}</div>` : ""}</div>`;
      }).join("");
      q("#al").innerHTML = rows || `<p class="note">Nothing matches "${esc(find)}". Try one word, such as "fractions".</p>`;
      q("#ap").innerHTML = keys.length ? `<b>${keys.length > 4 ? `${keys.length} areas:` : "Only:"}</b> ${esc(areaText(keys.length > 4 ? keys.slice(0, 3) : keys))}${keys.length > 4 ? ` and ${keys.length - 3} more.` : ""} <button type="button" class="link" id="ac">Clear</button> <button type="button" class="link" id="asb">${samples ? "Hide" : "See"} sample questions</button>` : `<b>Everything in ${name}</b>, until you pick something.`;
      if (q("#ac")) { q("#ac").onclick = () => { keys = []; samples = false; draw(); }; q("#asb").onclick = () => { samples = !samples; draw(); if (samples) q("#as").scrollIntoView({ block: "center" }); }; }
      q("#as").innerHTML = samples && keys.length ? samplesHTML(subject, keys, year) : "";
    }
    const keep = (sel, f) => { f(); draw(); const b = [...d.querySelectorAll("button")].find((x) => x.matches(sel)); if (b) b.focus({ preventScroll: true }); };
    q("#al").onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return; const { t, o, s } = b.dataset;
      if (o) keep(`[data-o="${CSS.escape(o)}"]`, () => (open.has(o) ? open.delete(o) : open.add(o)));
      if (t) keep(`[data-t="${CSS.escape(t)}"]`, () => { const on = keys.includes(t); keys = keys.filter((k) => k !== t && !k.startsWith(t + ": ")); if (!on) keys.push(t); });
      if (s) keep(`[data-s="${CSS.escape(s)}"]`, () => { const topic = s.split(": ")[0]; keys = keys.includes(s) ? keys.filter((k) => k !== s) : keys.filter((k) => k !== topic).concat(s); open.add(topic); });
    };
    if (q("#at")) q("#at").onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.f) return keep(`[data-f="${b.dataset.f}"]`, () => (term = +b.dataset.f));
      keep("[data-all]", () => { const l = CKPlan.areas(subject, year, [term]), all = l.every((k) => keys.includes(k)), topics = l.map((k) => k.split(": ")[0]); keys = keys.filter((k) => !l.includes(k) && !topics.includes(k)).concat(all ? [] : l); });
    };
    q("#af").oninput = (e) => { find = e.target.value; draw(); };
    q("#af").onkeydown = (e) => { if (e.key === "Enter") e.preventDefault(); };
    q("#ok").onclick = () => { res(keys); d.close(); }; // answered before closing, so a quick tap on Save can't miss it
    d.addEventListener("close", () => res(out)); draw();
  });
  function samplesHTML(subject, keys, year) {
    const l = []; for (let i = 0; i < 12 && l.length < 5; i++) { const s = CKBank.ask(subject, [keys[i % keys.length]], year * 2 - (i % 2), 4, {}); if (s && !l.some((x) => x.q === s.q)) l.push(s); }
    return `<div class="samples"><h3>Sample ${yearName(year)} questions</h3>${l.map((s) => `<p><b>${esc(s.q)}</b> <span>${esc(s.a)}</span></p>`).join("")}</div>`;
  }

  /* ---------- a row for each subject: its areas, with a button to choose them (used by the session form and the student dialog) ---------- */
  const FEW = 6; // a whole term can be a long list, so the rest are one tap away
  const chips = (subject, keys) => (keys && keys.length ? keys.slice(0, keys.length > FEW + 1 ? FEW : keys.length).map((k) => `<button type="button" class="chip" data-rm="${esc(k)}" data-sub="${subject}" aria-label="Remove ${esc(short(k))}">${esc(short(k))}${k.includes(": ") ? "" : ` <small>whole topic</small>`}<i aria-hidden="true">×</i></button>`).join("") + (keys.length > FEW + 1 ? `<button type="button" class="link" data-k="pick" data-v="${subject}" data-pick="${subject}">and ${keys.length - FEW} more</button>` : "") : "");

  /* ---------- what's different about a student, in a few words ---------- */
  const clean = (plan) => { const o = {}; for (const s of SUBS) { const p = (plan || {})[s] || {}, r = {}; if (p.year != null) r.year = p.year; if (p.focus && p.focus.length) r.focus = p.focus; if (Object.keys(r).length) o[s] = r; } return o; };
  // years: the class's year levels. In a class with more than one, being in one of them isn't a difference
  function planText(s, years = []) {
    const p = clean(s.plan), out = s.year != null && !(years.length > 1 && years.includes(s.year)) ? [yearName(s.year)] : [];
    for (const k of Object.keys(p)) out.push(`${SUBJECTS[k]}${p[k].year != null ? ` ${yearName(p[k].year)}` : ""}${p[k].focus ? `: ${p[k].focus.length > 2 ? plural(p[k].focus.length, "area") : areaText(p[k].focus)}` : ""}`);
    return out;
  }

  /* ---------- changing one student, or several at once ---------- */
  // list: the students. after: what to do once it's saved. With more than one, anything left on "Leave as it is" doesn't change.
  function editStudents(list, opts = {}) {
    const many = list.length > 1, s = list[0], first = s.name.split(" ")[0], after = opts.after || route;
    let year = many ? undefined : s.year ?? null, more = false; const split = (opts.years || []).length > 1; const plan = many ? {} : JSON.parse(JSON.stringify(clean(s.plan))); // undefined = leave as it is
    const d = dialog(`<h2>${many ? `Change ${list.length} students` : esc(s.name)}</h2>${many ? `<p class="lead" style="margin-bottom:16px">${esc(list.map((x) => x.name).join(", "))}. Anything set to "Leave as it is" won't change.</p>` : ""}<form>
      ${many || opts.live ? "" : `<div class="field"><label for="sn">Name</label><input type="text" id="sn" maxlength="40" required value="${esc(s.name)}"></div>`}
      <div class="field"><span class="lab">${split ? "Year level" : "Works at"}</span><div class="opts" id="sy"></div><small>Sets how hard the questions are in every subject. Students still move up or down from here, unless the session is set to stay on one level.</small></div>
      <div class="field"><span class="lab">Different in one subject?</span><div id="sp"></div><small>${many ? "Their" : `${esc(first)}'s`} own areas are used instead of the ones you choose for the class, in every session, until you change them here.</small></div>
      <p class="err" role="alert"></p><div class="btns" style="justify-content:space-between">${many || opts.live ? "<span></span>" : `<button class="btn danger sm" type="button" id="sd">Delete student</button>`}<span class="btns" style="margin:0"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="submit">Save</button></span></div></form>`);
    d.classList.add("wide"); const q = (x) => d.querySelector(x);
    const yb = (v, label) => `<button type="button" class="opt" data-y="${v}" aria-pressed="${String(year) === String(v)}">${label}</button>`;
    function draw() {
      q("#sy").innerHTML = (many ? yb("undefined", "Leave as it is") : "") + (split ? (!many && year == null ? yb("null", "Not chosen yet") : "") : yb("null", "Class level")) + YEARS.map((y) => yb(y, yearName(y))).join("");
      const rows = SUBS.filter((x) => more || CK.CORE.includes(x) || plan[x]);
      q("#sp").innerHTML = rows.map((x) => {
        const p = plan[x] || {}, o = (v, t, on) => `<option value="${v}" ${on ? "selected" : ""}>${t}</option>`;
        return `<div class="planrow"><label for="py-${x}">${SUBJECTS[x]}</label><select id="py-${x}" data-py="${x}">${many ? o("leave", "Leave as it is", p.year === undefined) : ""}${o("", "Same year as above", many ? p.year === null : p.year == null)}${YEARS.map((y) => o(y, yearName(y), p.year === y)).join("")}</select>
          <div class="chips">${chips(x, p.focus)}${p.focus && p.focus.length ? "" : `<span class="every">${many && p.focus === undefined ? "Leave areas as they are" : "Same areas as the class"}</span>`}<button type="button" class="link" data-pick="${x}">${p.focus && p.focus.length ? "Change areas" : "Choose areas"}</button>${many && p.focus === undefined ? `<button type="button" class="link" data-reset="${x}">Use the class's areas</button>` : ""}</div></div>`;
      }).join("") + (more || rows.length === SUBS.length ? "" : `<button type="button" class="link" id="mr">Show more subjects</button>`);
      if (q("#mr")) q("#mr").onclick = () => { more = true; draw(); };
    }
    q("#sy").onclick = (e) => { const b = e.target.closest("[data-y]"); if (b) { const v = b.dataset.y; year = v === "undefined" ? undefined : v === "null" ? null : +v; draw(); } };
    q("#sp").onchange = (e) => { const x = e.target.dataset.py; if (!x) return; const p = (plan[x] = plan[x] || {}), v = e.target.value; if (v === "leave") delete p.year; else p.year = v === "" ? null : +v; };
    q("#sp").onclick = async (e) => {
      const b = e.target.closest("button"); if (!b) return; const { pick, rm, sub, reset } = b.dataset;
      if (rm) { plan[sub].focus = plan[sub].focus.filter((k) => k !== rm); draw(); }
      if (reset) { (plan[reset] = plan[reset] || {}).focus = []; draw(); }
      if (pick) { const p = plan[pick] || {}, l = await pickAreas(pick, p.focus, p.year ?? year ?? s.year ?? opts.year ?? 4, many ? "" : first); if (l) { (plan[pick] = plan[pick] || {}).focus = l; draw(); } }
    };
    q("form").onsubmit = async (e) => {
      e.preventDefault(); const b = q("[type=submit]"); b.disabled = true;
      try {
        for (const x of list) {
          const np = JSON.parse(JSON.stringify(clean(x.plan))); // start from what they have, then lay the changes over it
          for (const k of SUBS) if (plan[k]) { np[k] = np[k] || {}; if (plan[k].year !== undefined) np[k].year = plan[k].year; if (plan[k].focus !== undefined) np[k].focus = plan[k].focus; } else if (!many) delete np[k];
          await call("t_student_save", { p_id: x.id, p_name: !many && q("#sn") ? q("#sn").value : x.name, p_year: year === undefined ? x.year ?? null : year, p_plan: clean(np) });
        }
        d.close(); toast(many ? `${list.length} students changed` : "Saved"); after();
      } catch (x) { q(".err").textContent = x.message; b.disabled = false; }
    };
    if (q("#sd")) q("#sd").onclick = async () => { if ((await sure(`Delete ${s.name}?`, "Their name and every answer they've given will be deleted. This can't be undone.", "Delete student", true)) && (await done(() => call("t_student_delete", { p_id: s.id })))) { d.close(); route(); } };
    draw();
  }

  Object.assign(CKT, { pickAreas, chips, areaText, planText, editStudents, samplesHTML });
})();
