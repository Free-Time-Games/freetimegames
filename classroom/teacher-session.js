/* The teacher side, part 3: choosing what students can do, then watching and controlling the live session. */
(function () {
  const { esc, call, SUBJECTS } = CK, { $, app, go, mins, YEARS, yearName, yearsText, listed, pages, onLeave, toast, attempt, done, dialog, sure } = CKT, drawer = $("drawer");

  /* ---------- the settings form (used to start a session and to change one) ---------- */
  const LIMITS = [[10, "10 min"], [15, "15 min"], [20, "20 min"], [30, "30 min"], [45, "45 min"], [0, "No limit"]];

  // the choices from the last session set up by hand. A quick start keeps them in .last, so it doesn't replace them
  const lastOf = (c) => { const l = c.last_settings; return l && l.quick ? l.last : l; };
  // Quick start: everything on, with each student carrying on from their own level, until the teacher ends it
  // one class, or several together in a combined session: their names and year levels joined up
  const together = async (ids) => {
    const l = await Promise.all(ids.map((id) => call("t_class", { p_id: id }))), years = [...new Set(l.flatMap((c) => c.years))].sort();
    return l.length < 2 ? l[0] : { name: listed(l.map((c) => c.name)), years, year: years[0], many: true };
  };
  const who = (ids) => (ids.length > 1 ? { p_class: ids[0], p_classes: ids } : { p_class: ids[0] });
  CKT.quickStart = async (ids) => {
    ids = [].concat(ids); const c = await together(ids), split = c.years.length > 1;
    return call("t_start", { ...who(ids), p_mins: 0, p_settings: { ...(split ? { span: c.years } : {}), subjects: Object.keys(SUBJECTS), focus: {}, mode: "adaptive", year: c.years[0], games: CK.GAMES.map((g) => g.id), quick: true, last: lastOf(c) || null } });
  };
  const defaults = (c) => {
    const st = Object.assign({ subjects: c.many ? Object.keys(SUBJECTS) : CK.CORE.slice(), focus: {}, mode: "adaptive", year: c.year, mins: 20 }, lastOf(c) || {});
    if (!st.games || "breaks" in st) st.games = CK.suggest(st); // a first session, or choices saved while strategy games were still on by default
    return st;
  };
  const KINDS = [["learn", "Learning games", "Made for learning. Answering well is how you do well."], ["action", "Action games with questions", "Fast games that stop at set points to ask a question."], ["fun", "Strategy and problem solving games", "No questions in these, so they're off unless you turn them on."]];
  // years: the class's year levels. start is only given when starting a session: { templates }
  // st.year is the starting year level. In a class with more than one year, st.span means each student starts at their own (st.year is then for anyone without one)
  function settingsForm(el, st, years, start) {
    const withTime = !!start, split = years.length > 1;
    st.focus = Object.assign({}, st.focus);
    const setYear = (y) => { if (y != null) { st.year = y; delete st.span; } else { st.year = years[0]; split ? (st.span = years) : delete st.span; } }; // null is the class's own
    const own = () => (split ? !!st.span : st.year === years[0]), ys = () => st.span || [st.year], level = () => yearsText(ys());
    const opt = (k, val, label, on, cls = "") => `<button type="button" class="opt ${cls}" data-k="${k}" data-v="${val}" aria-pressed="${on}">${label}</button>`;
    const tile = (g) => {
      const why = CK.fits(g, st), subs = CK.gameSubjects(g, st);
      return `<button type="button" data-k="game" data-v="${g.id}" aria-pressed="${!why && st.games.includes(g.id)}" ${why ? "disabled" : ""}><img src="../games/thumbs/${g.id}.jpg" alt="" loading="lazy"><b>${esc(g.name)}</b><small>${why || (!g.questions ? "" : subs.length > 2 ? "All your subjects" : subs.map((s) => SUBJECTS[s]).join(", "))}</small></button>`;
    };
    const areas = (s) => `<div class="focusrow"><b>${SUBJECTS[s]}</b><div class="chips">${st.focus[s] && st.focus[s].length ? CKT.chips(s, st.focus[s]) : `<span class="every">Everything in ${SUBJECTS[s]}</span>`}</div><button type="button" class="btn ghost sm" data-k="pick" data-v="${s}">${st.focus[s] && st.focus[s].length ? "Change areas" : "Choose areas"}</button></div>`;
    // school planning: choosing a term fills in the areas below, which can then be changed. Nothing extra is saved; a term shows as chosen while the areas match it
    const same = (a, b) => a.length === b.length && a.every((k) => b.includes(k)), planned = (s, t) => [...new Set(ys().flatMap((y) => CKPlan.areas(s, y, [t])))];
    const termOn = () => CKPlan.TERMS.find((t) => st.subjects.some((s) => planned(s, t).length) && st.subjects.every((s) => same(st.focus[s] || [], planned(s, t))));
    const useTerm = (t) => st.subjects.forEach((s) => (st.focus[s] = t ? planned(s, t) : []));
    let wait = 0; // the chosen term, remembered while no subject is on
    const planning = () => { const on = termOn(), any = st.subjects.some((s) => (st.focus[s] || []).length); return `<h3 style="margin:22px 0 4px">Use our school planning</h3><p class="hint" style="margin:0 0 12px">Tap a term to practise what's taught in it for ${listed([...new Set(ys().map((y) => CKPlan.band(y).name))])}. You can still change any area below.</p><div class="opts">${CKPlan.TERMS.map((t) => opt("term", t, `Term ${t}${t === CKPlan.now() ? " (now)" : ""}<small>${esc(st.subjects.map((s) => CKPlan.about(s, st.year, t)).filter(Boolean).slice(0, 3).join(". "))}</small>`, on === t, "wide")).join("")}${opt("term", 0, "Everything<small>Not tied to a term</small>", !any, "wide")}</div>`; };
    // a template (ready-made, saved, or last time's choices) puts its choices in place. A ready-made one has no time, so the time stays as it is
    function template(s) {
      Object.assign(st, { subjects: s.subjects.slice(), focus: Object.assign({}, s.focus), mode: s.mode || "adaptive", games: (s.games || CK.suggest({ ...s, year: st.year })).slice(), mins: s.mins === undefined ? st.mins : s.mins }); setYear(s.year);
      if (s.term) useTerm(s.term); // the term's areas for this class's year level
    }
    async function saveTemplate() {
      const d = dialog(`<h2>Save as a template</h2><form><div class="field"><label for="tn">Name</label><input type="text" id="tn" maxlength="40" required placeholder="Maths session"><small>Saves the subjects, areas, games and time. A template uses each class's own year level${own() ? "" : `, but this one stays on ${yearName(st.year)} because you changed it`}.</small></div><div class="btns"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="submit">Save template</button></div></form>`), f = d.querySelector("#tn");
      f.value = st.subjects.length < 3 ? listed(st.subjects.map((s) => SUBJECTS[s])) + " session" : ""; f.select();
      d.querySelector("form").onsubmit = async (e) => {
        e.preventDefault(); const name = f.value.trim(); if (!name) return;
        const old = start.templates.find((t) => t.name.toLowerCase() === name.toLowerCase()); if (old && !(await sure(`Replace ${old.name}?`, "You already have a template with this name. This puts your new choices in its place.", "Replace"))) return;
        const s = Object.assign(clean(st), { mins: st.mins, term: termOn() || 0, year: own() ? null : st.year }); delete s.span;
        if (!(await done(() => call("t_template_save", { p_name: name, p_settings: s })))) return;
        start.templates = (await attempt(() => call("t_templates"))) || start.templates; start.using = (start.templates.find((t) => t.name.toLowerCase() === name.toLowerCase()) || {}).id; d.close(); toast("Template saved"); draw(); start.changed();
      };
    }
    const draw = () => {
      const any = st.subjects.length;
      el.innerHTML = `<section class="step"><h2>Starting year level</h2><div class="opts" style="margin-bottom:14px">${split ? opt("year", "own", `${yearsText(years)}<small>Each student's own year</small>`, !!st.span) : ""}${YEARS.map((y) => opt("year", y, `${yearName(y)}${!split && y === years[0] ? "<small>This class</small>" : ""}`, !st.span && st.year === y)).join("")}</div>
          <div class="opts">${opt("mode", "adaptive", `Adjust to each student<small>New students start at ${st.span ? "their own year level" : level()}, and the rest carry on from where they're up to. Questions get harder or easier until each student is getting about 4 in 5 right.</small>`, st.mode === "adaptive", "wide")}${opt("mode", "locked", `Stay on ${level()}<small>${st.span ? "Every question is at the student's own year level" : `Every question is ${level()} level`}, no matter how they go.</small>`, st.mode === "locked", "wide")}</div><p class="hint">Students with their own year level or areas keep them. ${withTime ? "Set those on the class's Edit page." : "Tap a student's name in the list to change theirs."}</p></section>
        <section class="step"><div class="rowhead"><h2>Subject areas</h2><span class="btns"><button class="link" type="button" data-k="subjects" data-v="1">Choose all</button><button class="link" type="button" data-k="subjects" data-v="">Clear</button></span></div><p class="hint" style="margin:-6px 0 12px">Choose as many as you like. The right games turn on by themselves.</p><div class="opts">${Object.entries(SUBJECTS).map(([k, n]) => opt("subject", k, n, st.subjects.includes(k))).join("")}</div>${any ? `${planning()}
          <p class="hint" style="margin:16px 0 4px">Leave a subject on everything, or choose exact areas such as the 7 times table or silent letters.</p>${Object.keys(SUBJECTS).filter((s) => st.subjects.includes(s)).map(areas).join("")}` : `<p class="err" style="margin-top:14px">Choose at least one subject area.</p>`}</section>
        <section class="step"><div class="rowhead"><h2>Which games?</h2><span class="btns"><button class="link" type="button" data-k="all" data-v="1">Turn all on</button><button class="link" type="button" data-k="all" data-v="">Turn all off</button></span></div>
          ${KINDS.map(([kind, name, text]) => { const l = CK.GAMES.filter((g) => g.kind === kind), on = l.filter((g) => CK.playable(g, st)).length; return `<div class="kind"><div class="rowhead"><h3>${name} <small>${on} of ${l.length} on</small></h3><button class="link" type="button" data-k="kind" data-v="${kind}">${on ? "Turn these off" : "Turn these on"}</button></div><p class="hint">${text}</p><div class="pickgames">${l.map(tile).join("")}</div></div>`; }).join("")}</section>
        ${withTime ? `<section class="step"><div class="rowhead"><div><h2>Save as a template</h2><p class="hint" style="margin:4px 0 0">Keep these choices under a name, so next time they're one tap, with any class.</p></div><button type="button" class="btn ghost" data-k="tsave">Save these choices</button></div></section>` : ""}`;
    };
    el.onclick = async (e) => {
      const r = e.target.closest("[data-rm]"); if (r) { st.focus[r.dataset.sub] = st.focus[r.dataset.sub].filter((k) => k !== r.dataset.rm); draw(); if (start) { start.using = null; start.changed(); } return; }
      const b = e.target.closest("[data-k]"); if (!b || b.disabled) return;
      const k = b.dataset.k, x = b.dataset.v, flip = (a) => (a.includes(x) ? a.filter((y) => y !== x) : a.concat(x));
      const term = termOn(), was = { subjects: st.subjects, games: st.games }; // a chosen term stays chosen when the subjects or the year change
      if (k === "tsave") return saveTemplate();
      const using = start && start.using; if (start) start.using = null; // changed by hand: no longer exactly a template
      const subjects = (n) => { if (!n.length) wait = term || wait; st.subjects = n; if (n.length && (term || (!was.subjects.length && wait))) useTerm(term || wait); st.games = CK.suggest(st, was); };
      if (k === "subject") subjects(flip(st.subjects));
      else if (k === "subjects") subjects(x ? Object.keys(SUBJECTS) : []);
      else if (k === "term") useTerm(+x);
      else if (k === "pick") { const l = await CKT.pickAreas(x, st.focus[x], st.year); if (!l) { start && (start.using = using); return; } st.focus[x] = l; }
      else if (k === "game") st.games = flip(st.games);
      else if (k === "all") st.games = x ? CK.GAMES.map((g) => g.id) : [];
      else if (k === "kind") { const ids = CK.GAMES.filter((g) => g.kind === x).map((g) => g.id), any = CK.GAMES.some((g) => g.kind === x && CK.playable(g, st)); st.games = st.games.filter((g) => !ids.includes(g)).concat(any ? [] : ids); }
      else if (k === "year") { setYear(x === "own" ? null : +x); if (term) useTerm(term); }
      else st[k] = k === "mode" ? x : +x;
      draw(); if (start) start.changed(); const again = el.querySelector(`[data-k="${k}"][data-v="${x}"]`); if (again) again.focus({ preventScroll: true });
    };
    if (start) { const t = termOn(); setYear(null); if (t) useTerm(t); start.apply = (s) => { template(s); draw(); }; } // every session starts out on the class's own year level
    draw();
  }
  const clean = (st) => ({ ...(st.span ? { span: st.span } : {}), subjects: st.subjects, focus: Object.fromEntries(st.subjects.filter((s) => st.focus[s] && st.focus[s].length).map((s) => [s, st.focus[s]])), mode: st.mode, year: st.year, games: st.games });
  const anyGame = (st) => !st.subjects.length ? (toast("Choose at least one subject area"), false) : CK.GAMES.some((g) => CK.playable(g, st)) || (toast("Turn on at least one game"), false);

  /* ---------- ready-made templates: the quick way to set up a session ----------
     areas: subject -> whole topics, or a RegExp for exact skills ("Topic: skill" keys from bank.js). [] is the whole subject.
     Only the areas with questions for the class's year levels are used, and a template with none is left out.
     term: a template that uses the school planning for that term. top: shown straight away; the rest are under "More ready-made templates". */
  const EVERY = Object.fromEntries(Object.keys(SUBJECTS).map((s) => [s, []]));
  const READY = [
    { id: "term", icon: "📅", name: "This term", top: 1, term: () => CKPlan.now() },
    { id: "core", icon: "🎒", name: "Maths and English", about: "Everything in both, at each student's level", top: 1, areas: { maths: [], english: [] } },
    { id: "facts", icon: "➕", name: "Number facts", about: "Adding, taking away, times tables and sharing", top: 1, areas: { maths: ["Counting", "Addition", "Subtraction", "Doubles and halves", "Multiplication", "Division"] } },
    { id: "spell", icon: "✏️", name: "Spelling and sounds", about: "Letter sounds, spelling patterns and word endings", top: 1, areas: { english: ["Letter sounds", "Spelling", "Plurals and word endings", "Compound words", "Prefixes, suffixes and roots", "Words that sound the same"] } },
    { id: "all", icon: "🌈", name: "A bit of everything", about: "Every learning area, at each student's level", top: 1, areas: EVERY },
    { id: "choice", icon: "🎉", name: "Choice time", about: "Every learning area, plus strategy games like chess", top: 1, areas: EVERY, fun: true },
    { id: "maths", group: "Maths", icon: "🔢", name: "All of Maths", about: "Every maths topic", areas: { maths: [] } },
    { id: "tables", group: "Maths", icon: "✖️", name: "Times tables", about: "Times tables and division facts", areas: { maths: [/^Multiplication: (\d+ times table|Mixed tables|Equal groups)/, /^Division: (Dividing by|Mixed division|Sharing)/] } },
    { id: "place", group: "Maths", icon: "💯", name: "Place value", about: "Reading, ordering and rounding numbers", areas: { maths: ["Place value and rounding", "Negative numbers", "Powers and order of operations"] } },
    { id: "fractions", group: "Maths", icon: "🍕", name: "Fractions and decimals", about: "Fractions, decimals and percentages", areas: { maths: ["Fractions", "Decimals", "Percentages"] } },
    { id: "measure", group: "Maths", icon: "📏", name: "Measurement, time and money", about: "Length, mass, time, clocks and money", areas: { maths: ["Measurement", "Time", "Money"] } },
    { id: "shapes", group: "Maths", icon: "🔷", name: "Shapes, position and data", about: "Shapes, angles, maps, chance and graphs", areas: { maths: ["Shapes and angles", "Location", "Chance and data", "Averages"] } },
    { id: "problems", group: "Maths", icon: "🧩", name: "Problem solving", about: "Word problems, patterns and missing numbers", areas: { maths: ["Word problems", "Number patterns", "Equations and unknowns"] } },
    { id: "english", group: "English", icon: "📚", name: "All of English", about: "Every English topic", areas: { english: [] } },
    { id: "phonics", group: "English", icon: "🔤", name: "Phonics", about: "Letter sounds, blends, rhymes and syllables", areas: { english: ["Letter sounds"] } },
    { id: "grammar", group: "English", icon: "📝", name: "Grammar and punctuation", about: "Word types, sentences, capitals, apostrophes and tenses", areas: { english: ["Word types", "Sentences and grammar", "Capitals and punctuation", "Apostrophes", "Verb tenses"] } },
    { id: "words", group: "English", icon: "📖", name: "Vocabulary and reading", about: "Word meanings, figurative language and kinds of texts", areas: { english: ["Vocabulary", "Figurative language", "Reading and text types", "Writing different texts", "Alphabetical order"] } },
    { id: "revise", group: "Other learning areas", icon: "🔁", name: "Revise last term", term: () => CKPlan.now() - 1 },
    ...[["hass", "🌏"], ["science", "🔬"], ["tech", "💻"], ["health", "🍎"], ["arts", "🎨"], ["languages", "🗣️"]].map(([s, icon]) => ({ id: s, group: "Other learning areas", icon, name: SUBJECTS[s], about: `Every ${SUBJECTS[s]} topic`, areas: { [s]: [] } })),
  ];
  const FUN = CK.GAMES.filter((g) => g.kind === "fun").map((g) => g.id);
  // the ready-made templates that have questions for these year levels, each with the settings it puts in place
  function readyFor(years) {
    const lo = Math.min(...years), hi = Math.max(...years), fits = (sk) => CK.yearOf(sk.lo) <= hi && CK.yearOf(sk.hi) >= lo;
    const bands = listed([...new Set(years.map((y) => CKPlan.band(y).name))]);
    return READY.map((r) => {
      let subjects, focus = {}, about = r.about, term = 0;
      if (r.term) {
        term = r.term(); if (term < 1) return null;
        subjects = Object.keys(SUBJECTS).filter((s) => years.some((y) => CKPlan.areas(s, y, [term]).length)); if (!subjects.length) return null;
        about = `Term ${term} planning for ${bands}: ` + subjects.slice(0, 2).map((s) => CKPlan.about(s, years[0], term)).filter(Boolean).map((a) => (/^[A-Z][a-z]/.test(a) && !/^(Italian|Noongar|First Nations|Australia)/.test(a) ? a[0].toLowerCase() + a.slice(1) : a)).join(", ");
      } else {
        subjects = [];
        for (const [s, l] of Object.entries(r.areas)) {
          const tree = CKBank.TREE[s] || [], ok = (t) => !t.skills.length || t.skills.some(fits);
          if (!l.length) { if (tree.some(ok)) subjects.push(s); continue; }
          const keys = l.flatMap((a) => (a instanceof RegExp ? tree.flatMap((t) => t.skills.filter((sk) => fits(sk) && a.test(`${t.name}: ${sk.name}`)).map((sk) => `${t.name}: ${sk.name}`)) : tree.filter((t) => t.name === a && ok(t)).map((t) => t.name)));
          if (keys.length) { subjects.push(s); focus[s] = keys; }
        }
        if (!subjects.length) return null;
      }
      const st = { subjects, focus, mode: "adaptive", year: null };
      return { ...r, about, settings: { ...st, term, games: CK.suggest({ ...st, year: years[0] }).concat(r.fun ? FUN : []) } };
    }).filter(Boolean);
  }
  // a few words about a saved template, or last time's choices. A year level is only mentioned when it isn't the class's own
  const aboutOf = (s, years = []) => { const n = s.subjects.length, time = s.mins ? `${s.mins} min` : s.mins === 0 ? "no time limit" : ""; if (s.tpl) return [s.tpl, time].filter(Boolean).join(", ");
    return [n > 2 ? `${n} learning areas` : s.subjects.map((x) => SUBJECTS[x]).join(" and "), s.term ? `Term ${s.term} planning` : Object.values(s.focus || {}).some((f) => f.length) ? "chosen areas" : "", s.year != null && !s.span && !years.includes(s.year) ? yearName(s.year) : "", time].filter(Boolean).join(", "); };

  pages.start = async (still, id) => { // id is one class, or several joined with + for a combined session
    const ids = id.split("+"), [c, templates] = await Promise.all([together(ids), call("t_templates")]), st = defaults(c), next = CKT.next; CKT.next = null; if (!still()) return;
    const ready = readyFor(c.years), last = !c.many && lastOf(c), aim = next && next.cls === id;
    if (aim) { Object.assign(st, { subjects: [next.subject], focus: { [next.subject]: next.areas } }); st.games = CK.suggest(st); } // sent here from a report, to practise one topic
    const start = { templates, using: null, changed: () => draw() };
    const nameOf = (k) => (k === "last" ? "Same as last time" : (ready.find((r) => r.id === k) || start.templates.find((t) => t.id === k) || {}).name);
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><div class="titlebar"><div><h1>Start a session with ${esc(c.name)}</h1><p class="lead">${aim ? `Set up to practise ${esc(CKT.areaText(next.areas))}. Press start, or pick something else.` : "Tap what you'd like to practise, then press start. Questions match each student's own level."}</p></div></div>
      <section class="step"><h2>What would you like to practise?</h2><div id="tp"></div></section>
      <section class="step"><h2>How long?</h2><div class="opts" id="tm"></div><p class="hint">Games close by themselves when the time is up. You can add time or finish early.</p></section>
      <div class="gobar"><p id="sum" aria-live="polite"></p><button class="btn leaf" type="button" data-go>Start session</button></div>
      <details class="more" id="more"><summary><h2>Change the details</h2><span>Year level, exact areas such as the 7 times table, which games, and saving your own template</span></summary><div id="sf"></div></details>`;
    settingsForm($("sf"), st, c.years, start);
    const pick = (k) => { const s = k === "last" ? last : (ready.find((r) => r.id === k) || start.templates.find((t) => t.id === k) || {}).settings; if (!s) return; start.apply(s); start.using = k; };
    if (!aim) pick(last ? "last" : c.many ? "all" : ready.some((r) => r.id === "term") ? "term" : "core");
    const card = (k, icon, name, about) => `<button type="button" class="tcard" data-t="${esc(k)}" aria-pressed="${start.using === k}"><span class="ic" aria-hidden="true">${icon}</span><b>${esc(name)}</b><small>${esc(about)}</small></button>`;
    const groups = [...new Set(ready.filter((r) => !r.top).map((r) => r.group))];
    function draw() {
      const moreOpen = ready.some((r) => !r.top && r.id === start.using) || ($("tmore") && $("tmore").open);
      $("tp").innerHTML = `<div class="tcards">${last ? card("last", "🕘", "Same as last time", aboutOf(last, c.years)) : ""}${ready.filter((r) => r.top).map((r) => card(r.id, r.icon, r.name, r.about)).join("")}</div>
        <details class="tmore" id="tmore" ${moreOpen ? "open" : ""}><summary>More ready-made templates</summary>${groups.map((g) => `<h3>${g}</h3><div class="tcards">${ready.filter((r) => r.group === g && !r.top).map((r) => card(r.id, r.icon, r.name, r.about)).join("")}</div>`).join("")}</details>
        ${start.templates.length ? `<h3 class="mine">My templates</h3><div class="tcards">${start.templates.map((t) => `<div class="tmine">${card(t.id, "⭐", t.name, aboutOf(t.settings))}<button type="button" class="link" data-del="${esc(t.id)}" aria-label="Delete ${esc(t.name)}">Delete</button></div>`).join("")}</div>` : ""}`;
      $("tm").innerHTML = LIMITS.map(([m, l]) => `<button type="button" class="opt" data-m="${m}" aria-pressed="${st.mins === m}">${l}</button>`).join("");
      const areas = st.subjects.map((s) => { const f = st.focus[s] || []; return f.length ? `${SUBJECTS[s]} (${esc(CKT.areaText(f.length > 3 ? f.slice(0, 2) : f))}${f.length > 3 ? ` and ${f.length - 2} more` : ""})` : SUBJECTS[s]; });
      const games = CK.GAMES.filter((g) => CK.playable(g, st)).length, n = start.using && nameOf(start.using), r = ready.find((x) => x.id === start.using);
      $("sum").innerHTML = !st.subjects.length ? `<b>Choose what to practise first.</b>` : `<b>${n ? esc(n) : "Your own choices"}</b><span>${r && r.areas ? esc(r.about.replace(/, at each student's level$/, "")) : st.subjects.length > 3 ? `${st.subjects.length} learning areas` : listed(areas)} · ${st.mode === "adaptive" ? "each student's own level" : `everyone on ${esc(yearsText(st.span || [st.year]))}`} · ${st.mins ? st.mins + " min" : "no time limit"} · ${games} ${games === 1 ? "game" : "games"}</span>`;
    }
    $("tp").onclick = async (e) => {
      const del = e.target.closest("[data-del]"), b = e.target.closest("[data-t]");
      if (del) { const t = start.templates.find((y) => y.id === del.dataset.del); if ((await sure(`Delete ${t.name}?`, "This only removes the template. Classes and results stay as they are.", "Delete template", true)) && (await done(() => call("t_template_delete", { p_id: t.id })))) { start.templates = start.templates.filter((y) => y !== t); if (start.using === t.id) start.using = null; draw(); } return; }
      if (!b) return; pick(b.dataset.t); draw(); const again = $("tp").querySelector(`[data-t="${CSS.escape(b.dataset.t)}"]`); if (again) again.focus({ preventScroll: true });
    };
    $("tm").onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; st.mins = +b.dataset.m; draw(); $("tm").querySelector(`[data-m="${b.dataset.m}"]`).focus({ preventScroll: true }); };
    draw();
    app.querySelector("[data-go]").onclick = async (e) => {
      const b = e.currentTarget; if (!anyGame(st)) return; b.disabled = true;
      const n = start.using && nameOf(start.using), s = { ...clean(st), ...(n ? { tpl: start.using === "last" ? last.tpl : n } : {}) }; if (!s.tpl) delete s.tpl;
      const sid = await attempt(() => call("t_start", { ...who(ids), p_settings: s, p_mins: st.mins })); b.disabled = false; if (sid) go("#/live/" + sid);
    };
  };

  /* ---------- the live session ---------- */
  const studentURL = (code) => new URL("./" + (CK.demo ? "?demo&" : "?") + "c=" + code, location.href.split("#")[0].split("?")[0]).href;
  const placeName = () => (location.host + location.pathname.replace(/[^/]*$/, "")).replace(/\/$/, "");
  const codeText = (c) => c.slice(0, 3) + " " + c.slice(3);
  const quiet = (t) => `<span style="color:var(--muted)">${t}</span>`;
  function doing(s) { // [what to show, whether to dim the row]
    if (s.kicked) return [`<span class="pill bad">Removed</span>`, 1];
    if (!s.joined) return [quiet("Not here yet"), 1];
    if (s.free) return [quiet("Left"), 1];
    if (s.ago > 20) return [`<span class="pill warn">Disconnected</span>`, 1];
    if (L.paused || s.paused) return [`<span class="pill">Paused</span> ${s.game ? esc(CK.gameName(s.game)) : ""}`];
    if (s.away) return [`<span class="pill warn">On another tab</span>`];
    return [s.game ? esc(CK.gameName(s.game)) : quiet("Choosing a game")];
  }
  const levelText = (lv) => Object.keys(SUBJECTS).filter((s) => lv[s] != null).map((s) => `${SUBJECTS[s]} ${CK.yearOf(lv[s]) ? "Y" + CK.yearOf(lv[s]) : "PP"}`).join(", ");
  const tick = (a) => `<i class="${a.ok ? "tick" : "cross"}" title="${a.ok ? "Right" : "Wrong"}">${a.ok ? "✓" : "✗"}</i>`;
  let L = null, openId = null;
  const many = () => L.classes && L.classes.length > 1, yearsOf = (s) => (many() ? L.classes.find((c) => c.id === s.class_id) : L).years; // a combined session has more than one class
  const here = (s) => s.joined && !s.kicked && s.ago <= 20;
  // a combined session has finished: each class has its own report
  function finished(id) {
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><div class="titlebar"><div><h1>Session finished</h1><p class="lead">Each class keeps its own results.</p></div></div><div class="cards">${L.classes.map((c) => { const l = L.students.filter((s) => s.class_id === c.id), n = l.reduce((t, s) => t + s.n, 0); return `<section class="card"><h2>${esc(c.name)}</h2><p>${l.filter((s) => s.joined).length} of ${l.length} students joined</p><p>${n} question${n === 1 ? "" : "s"} answered</p><div class="btns"><a class="btn" href="#/report/${c.id}/session/${id}">See results</a></div></section>`; }).join("")}</div>`;
  }

  pages.live = async (still, id) => {
    L = await call("t_live", { p_id: id }); if (!still()) return; L.at = Date.now(); // when the time left was read, so the board can count down between checks
    const over = () => (many() ? finished(id) : go(`#/report/${L.class_id}/session/${id}`)), close = () => (many() ? CKT.route() : over()); if (!L.live) return over();
    const url = studentURL(L.code);
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><h1 style="margin-bottom:16px">${esc(L.class)}</h1>
      <section class="livebar"><button class="qr" type="button" data-a="board" aria-label="Show the code on the board">${CKQR(url)}</button>
        <div><div class="at">${esc(placeName())}</div><div class="code">${codeText(L.code)}</div><div class="timeleft" id="tl"></div></div>
        <div class="btns"><button class="btn" type="button" id="pa"></button><button class="btn ghost sm" type="button" data-a="board">Show code on board</button><button class="btn ghost sm" type="button" data-a="copy">Copy link</button><button class="btn ghost sm" type="button" data-a="settings">Change games and questions</button><button class="btn ghost sm" type="button" data-a="time" id="t5">Add 5 minutes</button><button class="btn danger sm" type="button" data-a="end">End session</button></div></section>
      ${CK.demo ? `<p class="note">Try it as a student: <a class="link" href="${esc(url)}" target="_blank">open the student page in a new tab</a> and pick a name that isn't taken. The other students are pretend.</p>` : ""}
      <div class="counts" id="ct"></div>
      <div class="tablewrap"><table><thead><tr><th>Student</th><th>Doing now</th><th>Question level</th><th class="num">Answered</th><th class="num">Right</th><th>Latest answers</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>
      <p class="hint">Tap a student to see their questions and answers as they happen. A name stays locked to one device. If a student has to swap devices, press <b>Unlock name</b>.</p>`;
    let busy = false, misses = 0, was = "";
    const act = async (f) => { await attempt(f); await refresh(); }, set = (p) => act(() => call("t_session_set", { p_id: id, p }));

    app.querySelector(".livebar").onclick = async (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.id === "pa") return set({ paused: !L.paused });
      const a = b.dataset.a;
      if (a === "board") board(url);
      if (a === "copy") copyLink(url);
      if (a === "time") { await set({ add_mins: 5 }); toast("5 minutes added"); }
      if (a === "end" && (await sure("End the session?", "Every student's game will close and the code will stop working. Their results are already saved.", "End session", true)) && (await done(() => call("t_session_set", { p_id: id, p: { end: true } })))) close();
      if (a === "settings") {
        const st = Object.assign({ focus: {} }, L.settings), d = dialog(`<h2>Change games and questions</h2><p class="lead">Changes reach students within a few seconds.</p><div id="lf"></div><div class="btns"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="button" id="ls">Save changes</button></div>`);
        d.style.width = "min(980px,96vw)"; settingsForm(d.querySelector("#lf"), st, L.years);
        d.querySelector("#ls").onclick = async () => { if (!anyGame(st)) return; d.close(); await set({ settings: clean(st) }); toast("Changes sent to students"); };
      }
    };
    $("tb").onclick = (e) => {
      const b = e.target.closest("[data-p]"), r = e.target.closest("[data-id]"); if (!r) return;
      if (b) return act(() => call("t_player_set", { p_session: id, p_student: r.dataset.id, p_action: b.dataset.p }));
      openId = r.dataset.id; drawDrawer(); loadSkills(); drawer.querySelector("button").focus();
    };
    async function refresh() {
      if (busy || !still()) return; busy = true;
      try {
        const n = await call("t_live", { p_id: id }); if (!still()) return;
        misses = 0; L = n; L.at = Date.now(); L.refresh = refresh; if (!n.live) { toast("The session has finished"); return close(); } draw();
      } catch (e) { if (++misses === 3) toast("Connection trouble. Still trying."); } finally { busy = false; }
    }
    function row(s) {
      const [d, dim] = doing(s), hard = s.recent.slice(0, 4).filter((a) => !a.ok).length >= 3;
      const acts = !s.joined || (s.free && !s.kicked) ? "" : !s.kicked && s.ago > 20 ? `<button class="btn ghost sm" type="button" data-p="unlock" title="Lets this student pick their name again on another device">Unlock name</button>` : s.kicked ? `<button class="btn ghost sm" type="button" data-p="allow">Let back in</button>` : `<button class="btn ghost sm" type="button" data-p="${s.paused ? "resume" : "pause"}">${s.paused ? "Let play" : "Pause"}</button><button class="btn ghost sm" type="button" data-p="remove">Remove</button>`;
      return `<tr class="click ${dim ? "dim" : ""}" data-id="${s.id}"><td><button class="name" type="button">${esc(s.name)}</button></td><td>${d}</td><td>${esc(levelText(s.lv))}${CKT.planText(s, yearsOf(s)).length ? ` <span class="pill" title="${esc(CKT.planText(s, yearsOf(s)).join("; "))}">Own plan</span>` : ""}</td>
        <td class="num">${s.n || ""}</td><td class="num">${s.n ? Math.round((s.ok / s.n) * 100) + "%" : ""}</td><td><span class="ticks">${s.recent.slice(0, 5).map(tick).join("")}</span>${hard ? ` <span class="pill warn">Finding it hard</span>` : ""}</td>
        <td class="num"><span class="btns" role="group" aria-label="${esc(s.name)}" style="flex-wrap:nowrap;justify-content:flex-end">${acts}</span></td></tr>`;
    }
    function draw() {
      const on = L.students.filter(here), n = L.students.reduce((t, s) => t + s.n, 0), ok = L.students.reduce((t, s) => t + s.ok, 0);
      $("pa").textContent = L.paused ? "Let everyone play" : "Pause everyone"; $("pa").className = "btn" + (L.paused ? " leaf" : "");
      $("t5").hidden = L.left == null; // nothing to add to without a time limit
      $("tl").textContent = L.left == null ? "No time limit" : L.left >= 60 ? `${Math.ceil(L.left / 60)} min left` : `${L.left} seconds left`; $("tl").classList.toggle("soon", L.left != null && L.left < 120);
      $("ct").innerHTML = `<span><b>${on.length}</b>of ${L.students.length} here</span><span><b>${n}</b>questions answered</span><span><b>${n ? Math.round((ok / n) * 100) + "%" : "-"}</b>right</span>`;
      const html = !many() ? L.students.map(row).join("") : L.classes.map((c) => { const l = L.students.filter((s) => s.class_id === c.id); return `<tr class="classrow"><th colspan="7" scope="rowgroup">${esc(c.name)} <small>${l.filter(here).length} of ${l.length} here</small></th></tr>${l.map(row).join("")}`; }).join("");
      if (html !== was) { // only redraw when something changed, and keep the keyboard where it was
        const f = document.activeElement, r0 = f && f.closest("#tb [data-id]"), k = r0 ? [...r0.querySelectorAll("button")].indexOf(f) : -1;
        was = html; $("tb").innerHTML = html;
        const r1 = r0 && [...$("tb").children].find((r) => r.dataset.id === r0.dataset.id), b = r1 && r1.querySelectorAll("button")[k]; if (b) b.focus({ preventScroll: true });
      }
      if (openId) { drawDrawer(); loadSkills(); }
      const bn = document.querySelector(".board .here"); if (bn) bn.textContent = `${on.length} of ${L.students.length} here`;
    }
    L.refresh = refresh; draw(); const poll = setInterval(refresh, 2500);
    const sec = setInterval(() => { const t = leftNow(); if (t != null && $("tl")) $("tl").textContent = t >= 60 ? `${Math.ceil(t / 60)} min left` : `${t} seconds left`; }, 1000); // counts down between checks
    onLeave.push(() => { clearInterval(poll); clearInterval(sec); closeDrawer(); document.querySelectorAll(".board").forEach((b) => b.shut()); });
  };

  // the link students can open to join, for sending in Teams or an email
  async function copyLink(url) {
    try { await navigator.clipboard.writeText(url); toast("Link copied. Paste it into Teams, an email or the class page."); }
    catch (e) { dialog(`<h2>Link to join</h2><p class="lead">Copy this link and send it to the class.</p><input type="text" readonly value="${esc(url)}" onfocus="this.select()"><div class="btns"><button class="btn" type="button" data-close>Done</button></div>`).querySelector("input").focus(); }
  }
  // the time left, counted down every second between checks with the database
  const leftNow = () => (L.left == null ? null : Math.max(0, L.left - Math.floor((Date.now() - (L.at || Date.now())) / 1000)));
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  function board(url) {
    const b = document.createElement("div"); b.className = "board"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Join code for the board");
    b.innerHTML = `<div><h1>Join Camp Kanga</h1><p>Scan the square, or go to <b class="ro">${esc(placeName())}</b> and type</p><div class="big">${codeText(L.code)}</div><p class="here"></p><p class="bleft" hidden></p>
      <div class="blink"><span>Or send this link:</span><input type="text" readonly value="${esc(url)}" aria-label="Link to join" onfocus="this.select()"><button class="btn ghost sm" type="button" data-copy>Copy link</button></div></div>
      <div class="qr">${CKQR(url)}</div><button class="btn ghost close" type="button">Close</button>`;
    const tick = () => { const t = leftNow(), e = b.querySelector(".bleft"); e.hidden = t == null; if (t != null) { e.innerHTML = `<b>${clock(t)}</b> left${L.paused ? " · Paused" : ""}`; e.classList.toggle("soon", t < 120); } };
    const key = (e) => e.key === "Escape" && b.shut(), fs = () => !document.fullscreenElement && b.shut(), timer = setInterval(tick, 1000);
    b.shut = () => { clearInterval(timer); b.remove(); removeEventListener("keydown", key); document.removeEventListener("fullscreenchange", fs); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    b.querySelector(".close").onclick = b.shut; b.querySelector("[data-copy]").onclick = () => copyLink(url); addEventListener("keydown", key); document.body.appendChild(b); tick(); b.querySelector(".close").focus();
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(() => document.addEventListener("fullscreenchange", fs)).catch(() => {});
  }

  /* ---------- one student, beside the live list: a quick overview, with their full results one tap away ---------- */
  const SK = {}; // student id -> what they've answered this session, skill by skill
  async function loadSkills() {
    const sid = openId; if (!sid || !L) return;
    try { SK[sid] = await call("t_live_student", { p_session: L.id, p_student: sid }); } catch (e) { return; }
    if (openId === sid) drawDrawer();
  }
  function closeDrawer() { openId = null; drawer.hidden = true; drawer.innerHTML = ""; drawer.dataset.h = ""; }
  function drawDrawer() {
    const s = L.students.find((x) => x.id === openId); if (!s) return closeDrawer();
    const l = SK[s.id] || [], name = (x) => esc(x.skill ? x.skill.split(": ").pop() : SUBJECTS[x.subject]), pct = (x) => x.ok / x.n;
    const good = l.filter((x) => x.n >= 2 && pct(x) >= 0.8).sort((a, b) => b.n - a.n).slice(0, 4), hard = l.filter((x) => x.n >= 2 && pct(x) < 0.6).sort((a, b) => pct(a) - pct(b)).slice(0, 4);
    const list = (xs) => xs.map((x) => `<span class="chip">${name(x)} <small>${x.ok} of ${x.n}</small></span>`).join("");
    const plan = CKT.planText(s, yearsOf(s)), lv = Object.entries(s.lv), open = !!drawer.querySelector("details[open]");
    const tile = (big, small) => `<div><b>${big}</b><span>${small}</span></div>`;
    const html = `<div class="rowhead"><h2>${esc(s.name)}</h2><button class="btn ghost sm" type="button" id="dx">Close</button></div>
      <p class="dnow">${doing(s)[0]}</p>
      <div class="dstats">${tile(s.n, s.n === 1 ? "question" : "questions")}${tile(s.n ? Math.round((s.ok / s.n) * 100) + "%" : "-", "right")}${s.secs >= 60 ? tile(Math.floor(s.secs / 60), "min playing") : tile("&lt;1", "min playing")}</div>
      ${s.recent.length ? `<p class="dticks"><span>Latest answers</span> ${s.recent.slice(0, 8).reverse().map(tick).join("")}</p>` : ""}
      <h3>Question level now</h3><p>${lv.length ? lv.map(([k, v]) => `${SUBJECTS[k]}: <b>${esc(CK.yearText(v))}</b>`).join("<br>") : `<span class="muted">Shows once they answer a question.</span>`}</p>
      ${good.length ? `<h3>Going well</h3><div class="chips good">${list(good)}</div>` : ""}${hard.length ? `<h3>Finding it tricky</h3><div class="chips hard">${list(hard)}</div>` : ""}
      ${!good.length && !hard.length && s.n ? `<p class="muted">After a few more answers, this shows what's going well and what's tricky.</p>` : ""}
      <p class="dplan">${plan.length ? `<b>Own plan:</b> ${esc(plan.join("; "))}` : yearsOf(s).length > 1 && s.year != null ? `${yearName(s.year)}, same areas as the class` : "Same level and areas as the class"}</p>
      <div class="btns"><a class="btn sm" href="#/report/${s.class_id || L.class_id}/student/${s.id}" target="_blank" rel="noopener">See all their results</a><button class="btn ghost sm" type="button" id="dp">Change level or areas</button></div>
      <p class="hint">All their results opens in a new tab, so this session stays open here.</p>
      ${s.recent.length ? `<details class="dq"${open ? " open" : ""}><summary>Their latest questions</summary>${s.recent.map(CKT.qcard).join("")}</details>` : `<p class="note">Their answers will show up here as they play.</p>`}`;
    if (drawer.dataset.h === html) return;
    const top = drawer.scrollTop, had = drawer.contains(document.activeElement);
    drawer.dataset.h = html; drawer.innerHTML = html; drawer.hidden = false; drawer.scrollTop = top; $("dx").onclick = closeDrawer; $("dp").onclick = () => CKT.editStudents([L.students.find((x) => x.id === openId)], { live: true, year: many() && L.settings.span ? yearsOf(s)[0] : L.settings.year, years: yearsOf(s), after: () => L.refresh && L.refresh() }); if (had) $("dx").focus({ preventScroll: true });
    const d = drawer.querySelector("details"); if (d) d.ontoggle = () => (drawer.dataset.h = ""); // so its open or closed state is kept on the next redraw
  }
  addEventListener("keydown", (e) => e.key === "Escape" && openId && !document.querySelector("dialog,.board") && closeDrawer());
})();
