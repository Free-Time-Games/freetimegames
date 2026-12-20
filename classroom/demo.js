/* Demo mode (add ?demo to the address): the same actions as setup.sql, but kept in this browser with made-up students,
   so the whole thing can be shown without logins or internet. The teacher tab and student tabs share localStorage.
   Past sessions are generated fresh each time from a fixed seed, so they always look the same. */
(function () {
  const KEY = "ckc.demo", DAY = 864e5, now = () => Date.now(), iso = (t) => new Date(t).toISOString();
  const rngOf = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const fail = (m) => { throw new Error(m); };
  const ALLGAMES = CK.GAMES.map((g) => g.id), QG = CK.GAMES.filter((g) => g.questions), asks = (g, s) => !g.subjects.length || g.subjects.includes(s);
  const PLANS = { "Ben C": { maths: { year: 3, focus: ["Multiplication: 2 times table", "Multiplication: 5 times table"] } }, "Maya A": { maths: { year: 5 } }, "Finn O": { english: { focus: ["Spelling"] } } }; // a few students with their own plan, to show how it looks

  /* ---------- made-up classes ---------- */
  // name, starting level and growth over the term for each subject, skills they find hard, [works at year], [rushes]
  const R12 = [
    ["Amelia R", 7.5, 1.4, 8.2, 1, 7, 1], ["Arjun P", 9.2, 1.6, 7.1, .8, 7.4, 1], ["Ava T", 6.8, .9, 7.9, 1.2, 6.5, .7, ["Fractions"]], ["Ben C", 5.6, .5, 5.2, .6, 5.9, .6, ["Multiplication", "Division", "Spelling"]],
    ["Charlotte D", 8, 1.2, 9, 1.1, 8.3, .9], ["Dylan W", 6.9, .2, 6.1, .1, 6.4, .2, ["Apostrophes", "Word types"], 0, 1], ["Ella M", 7.2, 1, 7.4, .9, 7, .8, ["Fractions", "Decimals"]], ["Finn O", 6.2, 1.8, 5.8, 1.4, 6, 1.1, ["Spelling"]],
    ["Grace L", 8.4, .8, 8.8, .9, 7.7, 1], ["Harper S", 7.1, .7, 7.6, .8, 6.8, .9, ["Division"]], ["Hudson B", 4.1, .9, 3.6, 1, 4.6, .8, ["Subtraction", "Letter sounds"], 2], ["Isla N", 7.8, 1.1, 8.1, 1, 7.5, .6, ["Maps and directions"]],
    ["Jack F", 6.6, .6, 6, .7, 7.2, 1, ["Apostrophes", "Fractions"]], ["Jai K", 7, 1.3, 6.4, 1, 6.6, .8, ["Plurals and word endings"]], ["Leo V", 8.8, 1.2, 7.5, .7, 8, 1.2], ["Lily H", 7.3, .9, 8.4, 1.3, 7.1, .7, ["Fractions"]],
    ["Maya A", 9.6, 1, 9.4, 1, 8.6, 1.1], ["Noah G", 6.4, .4, 6.6, .5, 6.3, .5, ["Division", "Apostrophes"]], ["Oliver Z", 7.6, .8, 7, .6, 7.3, .9, ["Decimals"]], ["Ruby E", 6.9, 1.1, 7.7, 1, 6.9, .8, ["Fractions"]],
    ["Sienna J", 7.4, 1, 7.2, 1.1, 6.7, .9, ["Australian history"]], ["Tom H", 5.9, .8, 6.3, .9, 6.2, .7, ["Multiplication", "Apostrophes"]], ["Tom W", 8.1, 1.3, 7.8, .9, 7.9, 1], ["Zara Y", 7, .9, 7.3, .8, 7.6, 1.1, ["Place value and rounding"]],
  ];
  const ST5 = [["Aisha B", 9.1, .6, 9, .5, 8.5, .5], ["Cooper L", 8.2, .5, 7.9, .4, 8.1, .5, ["Fractions"]], ["Evie T", 10.2, .6, 10.5, .5, 9.6, .5], ["Kai M", 8.8, .4, 8, .5, 8.7, .4, ["Spelling"]], ["Mila P", 9.5, .5, 9.8, .6, 9, .4], ["Oscar D", 7.6, .6, 7.4, .5, 7.9, .5, ["Decimals", "Apostrophes"]], ["Priya S", 10.4, .5, 9.7, .5, 9.9, .4], ["Will N", 8.5, .4, 8.3, .4, 8.4, .5, ["Percentages"]]];
  const PP1 = [["Archie W", -.6, .9, -.7, .8, -.6, .7], ["Billie F", -.2, 1.2, -.4, 1, -.3, .9], ["Edie R", .1, 1, .3, 1.1, 0, .8], ["Hugo T", -.8, .5, -.9, .3, -.7, .5, ["Counting", "Letter sounds"]], ["Nina S", .4, 1.1, .2, .9, .3, .7], // Pre-primary, then Year 1
    ["Asha K", 1.3, .9, 1.1, .8, 1.2, .7], ["Dante M", .6, .9, .4, .7, .8, .6, ["Subtraction", "Letter sounds"]], ["Freya L", 1.8, 1, 2, .9, 1.6, .8], ["Jonah P", 1.1, .6, .7, .9, 1, .7, ["Spelling"]], ["Willow B", 1.5, .8, 1.4, 1, 1.3, .6]], PREP = ["Archie W", "Billie F", "Edie R", "Hugo T", "Nina S"];
  const OLDER = ["Amelia R", "Arjun P", "Ben C", "Charlotte D", "Dylan W", "Grace L", "Isla N", "Jai K", "Leo V", "Maya A", "Noah G", "Oliver Z", "Sienna J", "Tom W"]; // Year 4 in Room 12, the rest are Year 3
  const SAMPLE = { c1: { name: "Room 12 (sample)", year: 3, years: [3, 4], kids: R12, seed: 41, sessions: 22, every: 3.2 }, c2: { name: "Year 5 STEAM (sample)", year: 5, years: [5], kids: ST5, seed: 77, sessions: 6, every: 7 }, c3: { name: "Room 3 (sample)", year: 0, years: [0, 1], kids: PP1, seed: 19, sessions: 9, every: 5 } };
  for (const k of R12) if (!OLDER.includes(k[0])) for (const i of [1, 3, 5]) k[i] = +(k[i] - 1.6).toFixed(1);
  const profile = {};
  for (const [cid, c] of Object.entries(SAMPLE)) c.kids.forEach((k, i) => (profile[cid + "-" + i] = { cid, lv: { maths: [k[1], k[2]], english: [k[3], k[4]], hass: [k[5], k[6]] }, hard: k[7] || [], year: k[8] || (cid === "c1" ? (OLDER.includes(k[0]) ? 4 : 3) : cid === "c3" ? (PREP.includes(k[0]) ? 0 : 1) : null), rush: !!k[9] }));

  function fresh() {
    const D = { ver: 3, classes: [], students: [], sessions: [], players: [], answers: [], bots: {}, saves: {}, templates: [], next: 1 };
    // two made-up session templates, so there's something to tap
    D.templates.push({ id: "t1", name: "Monday times tables", settings: { subjects: ["maths"], focus: { maths: ["Multiplication"] }, mode: "adaptive", year: null, games: CK.suggest({ subjects: ["maths"] }), mins: 15, term: 0 } }, { id: "t2", name: "Literacy block", settings: { subjects: ["english"], focus: { english: ["Spelling", "Word types"] }, mode: "adaptive", year: null, games: CK.suggest({ subjects: ["english"] }), mins: 20, term: 0 } });
    for (const [cid, c] of Object.entries(SAMPLE)) {
      D.classes.push({ id: cid, name: c.name, year: c.year, years: c.years, shared: cid !== "c3", last_settings: null });
      c.kids.forEach((k, i) => { const p = profile[cid + "-" + i]; D.students.push({ id: cid + "-" + i, class_id: cid, name: k[0], year: p.year, plan: (cid === "c1" && PLANS[k[0]]) || {}, levels: Object.fromEntries(Object.entries(p.lv).map(([s, v]) => [s, { rate: v[0] + v[1], n: 90 }])) }); });
    }
    return D;
  }
  const load = () => { try { const D = JSON.parse(localStorage.getItem(KEY)); return D && D.ver === 3 ? D : fresh(); } /* a demo from an older version starts again */ catch (e) { return fresh(); } };
  const save = (D) => localStorage.setItem(KEY, JSON.stringify(D));
  const uid = (D, p) => p + D.next++ + Math.random().toString(36).slice(2, 6);

  /* ---------- one believable answer ---------- */
  const makers = {};
  async function bank() {
    if (window.FTGMaths) return;
    await CK.script("../games/lib/ftg-maths.js"); await CK.script("../games/lib/ftg-english.js"); await CK.script("../games/lib/ftg-hass.js");
  }
  function pretend(pf, subject, rate, settings, r, focus) { // focus is only given for the live session; past sessions covered everything
    const lvTop = (pf.year ?? settings.year) * 2, locked = settings.mode === "locked", lv = locked ? lvTop - (r() < 0.5 ? 1 : 0) : Math.max(-1, Math.min(12, Math.floor(rate + r() * 0.9 - 0.45)));
    const real = Math.random; Math.random = r;
    let q; try { if (focus || lv < 1) q = CKBank.ask(subject, focus, lv, 3); else { makers[subject] = makers[subject] || FTGMaths.create(subject); q = makers[subject].ask(3, lv); } } finally { Math.random = real; }
    const skill = focus || lv < 1 ? q.skill : CK.skillOf(subject, lv, q.gen, q.q), hard = pf.hard.includes(skill), rushing = pf.rush && r() < 0.45;
    const p = rushing ? 0.34 : Math.max(0.25, Math.min(0.97, (hard ? 0.46 : 0.84) - (lv - rate) * 0.09)), ok = r() < p, wrong = q.opts.filter((o) => o !== q.a);
    const games = QG.filter((g) => asks(g, subject) && settings.games.includes(g.id));
    return { game: games.length ? games[Math.floor(r() * games.length)].id : "chess", subject, skill, level: lv, q: q.q, opts: q.opts, a: q.a, picked: ok ? q.a : wrong[Math.floor(r() * wrong.length)], ok, ms: Math.round(rushing ? 500 + r() * 900 : 2200 + r() * 5200 + lv * 260 + (hard ? 2200 : 0)) };
  }

  /* ---------- a term of past sessions ---------- */
  let H = null;
  function history() {
    if (H) return H;
    H = { sessions: [], players: [], answers: [] };
    let id = -1e6;
    for (const [cid, c] of Object.entries(SAMPLE)) {
      const r = rngOf(c.seed), noon = new Date(); noon.setHours(0, 0, 0, 0);
      const days = []; for (let k = c.sessions; k >= 1; k--) { const d = new Date(+noon - Math.round(k * c.every) * DAY); if (d.getDay() === 0) d.setDate(d.getDate() - 2); if (d.getDay() === 6) d.setDate(d.getDate() - 1); if (!days.some((x) => +x === +d)) days.push(d); }
      days.forEach((d, si) => {
        const mins = [15, 20, 20, 25, 30][Math.floor(r() * 5)], at = +d + (cid === "c1" ? 13.4 : 10.5) * 36e5, sid = `h-${cid}-${si}`, prog = days.length > 1 ? si / (days.length - 1) : 1;
        const settings = { subjects: ["maths", "english", "hass"], mode: "adaptive", year: c.year, ...(c.years.length > 1 ? { span: c.years } : {}), games: ALLGAMES };
        H.sessions.push({ id: sid, class_id: cid, started: at, ended: at + mins * 6e4, settings, teacher: cid === "c1" && si % 5 === 3 ? "Ms Nguyen (sample)" : "You" });
        c.kids.forEach((k, i) => {
          if (r() < 0.07) return; // away that day
          const stid = cid + "-" + i, pf = profile[stid], n = Math.round(mins * (0.7 + r() * 0.5));
          H.players.push({ session_id: sid, student_id: stid, secs: Math.round(mins * 60 * (0.75 + r() * 0.2)) });
          for (let j = 0; j < n; j++) { const s = ["maths", "english", "hass"][Math.floor(r() * 3)], v = pf.lv[s]; H.answers.push(Object.assign({ id: id++, session_id: sid, student_id: stid, class_id: cid, t: at + ((j + r()) / n) * mins * 6e4 }, pretend(pf, s, v[0] + v[1] * prog, settings, r))); }
        });
      });
    }
    H.answers.sort((a, b) => a.t - b.t).forEach((a) => (a.id = id++));
    return H;
  }

  /* ---------- pretend classmates who join the live session (sample classes only, run by the teacher's tab) ---------- */
  function runBots(D, s) {
    if (!live(s)) return;
    const t = now(), kids = D.students.filter((x) => inSes(s, x.class_id) && profile[x.id]);
    kids.forEach((st, i) => {
      const mine = CK.personal(s.settings, { year: ownYear(D, s, st), plan: st.plan }), games = ALLGAMES.filter((g) => CK.playable(CK.gameById[g], mine));
      if (i % 4 === 3) return; // leave some names free to try on a real device
      const pl = D.players.find((p) => p.session_id === s.id && p.student_id === st.id), b = (D.bots[s.id + st.id] = D.bots[s.id + st.id] || { join: t + 1500 + Math.random() * 14000, next: 0 });
      if (pl && !pl.bot) return; // a real tab has taken this name
      if (!pl) { if (t >= b.join) { D.players.push({ session_id: s.id, student_id: st.id, token: "bot", bot: true, paused: false, kicked: false, away: false, game: null, secs: 0, seen: t, joined: t }); b.next = t + 3000; b.last = t; } return; }
      if (pl.kicked) return;
      pl.seen = t; if (!pl.game || !games.includes(pl.game)) pl.game = games.length ? games[Math.floor(Math.random() * games.length)] : null;
      pl.away = i === 5 && Math.floor(t / 20000) % 4 === 1;
      if (s.paused || pl.paused || pl.away) { b.last = t; return; }
      pl.secs += Math.min(10, (t - (b.last || t)) / 1000); b.last = t;
      if (t < b.next || !pl.game) return;
      b.next = t + 7000 + Math.random() * 16000;
      const g = CK.gameById[pl.game], can = g.questions ? CK.gameSubjects(g, mine) : mine.subjects; if (!can.length) return;
      const sub = can[Math.floor(Math.random() * can.length)], lv = st.levels[sub] || { rate: mine.years[sub] * 2 - 1, n: 0 };
      const a = pretend(Object.assign({}, profile[st.id], { year: mine.years[sub] }), sub, lv.rate, s.settings, Math.random, mine.focus[sub] || []);
      if (!lv.n) st.levels[sub] = { rate: lv.rate, n: 1 };
      D.answers.push(Object.assign({ id: D.next++, session_id: s.id, student_id: st.id, class_id: st.class_id, t }, a, { game: pl.game }));
    });
  }

  // with a span everyone starts at their own year. Otherwise a session set to a single year starts both year groups of a class there
  const ownYear = (D, s, st) => { const c = D.classes.find((x) => x.id === st.class_id); return s.settings.span ? st.year ?? c.years[0] : c.years.length > 1 && c.years.includes(st.year) ? null : st.year; };
  // the classes in a session: usually one, more in a combined session
  const ids = (s) => s.class_ids || [s.class_id], inSes = (s, cid) => ids(s).includes(cid);
  const classesIn = (D, s) => D.classes.filter((c) => inSes(s, c.id)).sort(byName), names = (l) => l.map((c) => c.name).join(", ").replace(/, (?=[^,]*$)/, " and ");
  const live = (s) => !s.ended && (!s.ends || s.ends > now()) && s.started > now() - 10 * 36e5;
  const byName = (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  const pub = (a) => ({ id: a.id, at: iso(a.t), game: a.game, subject: a.subject, skill: a.skill, level: a.level, q: a.q, opts: a.opts, a: a.a, picked: a.picked, ok: a.ok, ms: a.ms, student: a.student_id });

  const F = {
    t_me: () => ({ staff: true, name: "Demo teacher" }),
    t_classes: (D) => D.classes.map((c) => ({ id: c.id, name: c.name, year: c.year, years: c.years, shared: c.shared, mine: c.id !== "c2", teacher: c.id === "c2" ? "Alex M (sample)" : "", students: D.students.filter((s) => s.class_id === c.id).length,
      last: [...history().sessions, ...D.sessions].filter((s) => inSes(s, c.id)).map((s) => s.started).sort((a, b) => b - a).map(iso)[0] || null, open: true, ...((s) => ({ live: s ? s.id : null, with: s && s.class_ids ? names(classesIn(D, s).filter((x) => x !== c)) : null }))(D.sessions.find((s) => inSes(s, c.id) && live(s))) })).sort(byName),
    t_class: (D, { p_id }) => { const c = D.classes.find((x) => x.id === p_id) || fail("That class was not found"); return Object.assign({ mine: c.id !== "c2" }, c, { students: D.students.filter((s) => s.class_id === p_id).map(({ id, name, year, plan }) => ({ id, name, year, plan: plan || {} })).sort(byName) }); },
    t_class_save: (D, a) => { let c = D.classes.find((x) => x.id === a.p_id); if (!c) D.classes.push((c = { id: uid(D, "c"), last_settings: null })); const was = c.years || [], years = (a.p_years || [a.p_year]).slice().sort(); if (was.length === 1 && years.length > 1) D.students.forEach((s) => s.class_id === c.id && s.year == null && years.includes(was[0]) && (s.year = was[0])); if (was.length > 1 && years.length === 1) D.students.forEach((s) => s.class_id === c.id && s.year === years[0] && (s.year = null)); Object.assign(c, { name: a.p_name.trim(), year: years[0], years, shared: a.p_shared }); return c.id; },
    t_class_delete: (D, { p_id }) => { D.sessions.forEach((s) => { if (s.class_ids && s.class_ids.length > 1 && inSes(s, p_id)) { s.class_ids = s.class_ids.filter((x) => x !== p_id); s.class_id = s.class_ids[0]; } }); for (const k of ["students", "sessions", "answers"]) D[k] = D[k].filter((x) => x.class_id !== p_id); D.classes = D.classes.filter((c) => c.id !== p_id); },
    t_students_add: (D, { p_class, p_names, p_year }) => { for (let n of p_names) { n = n.trim().slice(0, 40); if (n && !D.students.some((s) => s.class_id === p_class && s.name.toLowerCase() === n.toLowerCase())) D.students.push({ id: uid(D, "s"), class_id: p_class, name: n, year: p_year ?? null, plan: {}, levels: {} }); } },
    t_student_save: (D, a) => { const s = D.students.find((x) => x.id === a.p_id); if (D.students.some((x) => x.class_id === s.class_id && x.id !== s.id && x.name.toLowerCase() === a.p_name.trim().toLowerCase())) fail("Another student in this class already has that name"); const old = s.plan || {}, np = a.p_plan || old, yr = (p, k) => (p[k] || {}).year; if (s.year !== a.p_year) s.levels = {}; else for (const k of Object.keys(s.levels)) if (yr(old, k) !== yr(np, k)) delete s.levels[k]; if (s.year !== a.p_year || JSON.stringify(old) !== JSON.stringify(np)) D.sessions.forEach((x) => inSes(x, s.class_id) && x.v++); s.name = a.p_name.trim(); s.year = a.p_year; s.plan = np; },
    t_student_delete: (D, { p_id }) => { D.students = D.students.filter((s) => s.id !== p_id); D.answers = D.answers.filter((a) => a.student_id !== p_id); D.players = D.players.filter((p) => p.student_id !== p_id); delete D.saves[p_id]; },
    t_templates: (D) => D.templates.slice().sort(byName),
    t_template_save: (D, { p_name, p_settings }) => { const n = p_name.trim(), t = D.templates.find((x) => x.name.toLowerCase() === n.toLowerCase()); if (t) return void (t.settings = p_settings); if (D.templates.length >= 30) fail("You can keep up to 30 templates. Delete one first."); D.templates.push({ id: uid(D, "t"), name: n, settings: p_settings }); },
    t_template_delete: (D, { p_id }) => { D.templates = D.templates.filter((t) => t.id !== p_id); },
    t_start: (D, a) => { const all = [...new Set([a.p_class, ...(a.p_classes || [])])], on = D.sessions.find((s) => live(s) && all.some((c) => inSes(s, c))); if (on) { if (all.length === 1 || (ids(on).length === all.length && all.every((c) => inSes(on, c)))) return on.id; fail(`A session is already running for ${names(classesIn(D, on).filter((c) => all.includes(c.id)))}. End it first.`); } if (all.length === 1) D.classes.find((c) => c.id === a.p_class).last_settings = Object.assign({ mins: a.p_mins }, a.p_settings); const s = { id: uid(D, "x"), class_id: a.p_class, class_ids: all.length > 1 ? all : null, teacher: "You", code: String(100000 + Math.floor(Math.random() * 900000)), settings: a.p_settings, v: 1, paused: false, started: now(), ends: a.p_mins > 0 ? now() + a.p_mins * 6e4 : null, ended: null }; D.sessions.push(s); return s.id; },
    t_session_set: (D, { p_id, p }) => { const s = D.sessions.find((x) => x.id === p_id); if (s.ended) fail("That session has ended"); if ("end" in p) { s.ended = Math.min(now(), s.ends || now()); return; } if ("paused" in p) s.paused = p.paused; if (p.settings) { s.settings = p.settings; s.v++; } if ("add_mins" in p) s.ends = p.add_mins === 0 ? null : Math.max(s.ends || now(), now()) + p.add_mins * 6e4; },
    t_player_set: (D, a) => { const p = D.players.find((x) => x.session_id === a.p_session && x.student_id === a.p_student); if (!p) return; if (a.p_action === "pause") p.paused = true; if (a.p_action === "resume") p.paused = false; if (a.p_action === "remove") { p.kicked = true; if (!p.bot) p.token = uid(D, "k"); } if (a.p_action === "allow") { p.kicked = false; if (!p.bot) p.seen = 0; } if (a.p_action === "unlock" || a.p_action === "allow") { p.free = !p.bot; if (!p.bot) p.token = uid(D, "k"); } },
    t_live_student: (D, { p_session, p_student }) => { // what one student has answered this session, skill by skill
      const m = new Map(); for (const a of D.answers) { if (a.session_id !== p_session || a.student_id !== p_student) continue; const k = a.subject + "|" + (a.skill || ""), o = m.get(k) || { subject: a.subject, skill: a.skill || null, n: 0, ok: 0, ms: 0 }; o.n++; o.ok += a.ok ? 1 : 0; o.ms += a.ms || 0; m.set(k, o); }
      return [...m.values()].map((o) => ({ ...o, ms: Math.round(o.ms / o.n) })).sort((a, b) => b.n - a.n);
    },
    t_live: (D, { p_id }) => {
      const s = D.sessions.find((x) => x.id === p_id) || fail("That session was not found"), cs = classesIn(D, s), years = [...new Set(cs.flatMap((c) => c.years))].sort();
      runBots(D, s);
      const an = D.answers.filter((a) => a.session_id === s.id);
      return { id: s.id, class_id: s.class_id, code: s.code, settings: s.settings, paused: s.paused, live: live(s), started: iso(s.started), left: s.ends ? Math.max(0, Math.floor((s.ends - now()) / 1000)) : null, class: names(cs), year: years[0], years, classes: cs.map((c) => ({ id: c.id, name: c.name, years: c.years })),
        students: D.students.filter((x) => inSes(s, x.class_id)).sort(byName).map((st) => { const p = D.players.find((x) => x.session_id === s.id && x.student_id === st.id), mine = an.filter((a) => a.student_id === st.id), lv = {}; mine.forEach((a) => (lv[a.subject] = a.level));
          return { id: st.id, name: st.name, class_id: st.class_id, year: st.year, plan: st.plan || {}, joined: !!p, ago: p ? Math.floor((now() - p.seen) / 1000) : null, game: p ? p.game : null, paused: !!(p && p.paused), kicked: !!(p && p.kicked), free: !!(p && p.free), away: !!(p && p.away), secs: p ? Math.round(p.secs) : 0, n: mine.length, ok: mine.filter((a) => a.ok).length, lv, recent: mine.slice(-8).reverse().map(pub) }; }) };
    },
    t_report: (D, a) => {
      const from = +new Date(a.p_from), to = +new Date(a.p_to), kids = new Set(D.students.filter((s) => s.class_id === a.p_class).map((s) => s.id)); // from a combined session, only this class's students
      const ses = [...history().sessions, ...D.sessions].filter((s) => inSes(s, a.p_class) && s.started >= from && s.started < to && (!a.p_session || s.id === a.p_session)), ids = new Set(ses.map((s) => s.id));
      const group = (key) => { const m = new Map(); for (const x of [...history().answers, ...D.answers]) { if (!ids.has(x.session_id) || !kids.has(x.student_id)) continue; const k = key(x).join("|"); let g = m.get(k); if (!g) m.set(k, (g = { session: x.session_id, student: x.student_id, subject: x.subject, skill: x.skill, n: 0, ok: 0, ms: 0, lv: 0, rush: 0 })); g.n++; g.ok += x.ok; g.ms += Math.min(x.ms || 0, 60000); g.lv += x.level; g.rush += !x.ok && x.ms != null && x.ms < 1500 ? 1 : 0; } return [...m.values()].map((g) => Object.assign(g, { ms: Math.round(g.ms / g.n), lv: g.lv / g.n })); };
      return { by: group((x) => [x.student_id, x.subject, x.skill]), trend: group((x) => [x.session_id, x.student_id, x.subject]),
        time: [...history().players, ...D.players].filter((p) => ids.has(p.session_id) && kids.has(p.student_id)).map((p) => ({ session: p.session_id, student: p.student_id, secs: Math.round(p.secs) })),
        sessions: ses.sort((x, y) => y.started - x.started).map((s) => ({ id: s.id, at: iso(s.started), settings: s.settings, mins: Math.round(((s.ended || Math.min(s.ends || now(), now())) - s.started) / 6e4), teacher: s.teacher })) };
    },
    t_answers: (D, a) => { const from = +new Date(a.p_from), to = +new Date(a.p_to), kids = new Set(D.students.map((s) => s.id)); return [...history().answers, ...D.answers].filter((x) => x.class_id === a.p_class && kids.has(x.student_id) && x.t >= from && x.t < to && (!a.p_student || x.student_id === a.p_student) && (!a.p_session || x.session_id === a.p_session) && (!a.p_wrong || !x.ok)).sort((x, y) => y.id - x.id).slice(a.p_offset, a.p_offset + 50).map(pub); },

    s_find: (D, { p_code, p_device }) => { const s = D.sessions.find((x) => x.code === p_code && live(x)); if (!s) return { error: "That code isn't open. Check the board and try again." }; const cs = classesIn(D, s); return { class: names(cs), classes: cs.map(({ id, name }) => ({ id, name })), students: D.students.filter((x) => inSes(s, x.class_id)).sort(byName).map((st) => { const p = D.players.find((x) => x.session_id === s.id && x.student_id === st.id); return { id: st.id, name: st.name, class_id: st.class_id, taken: !!p && (p.kicked || (!p.free && (p.device || "") !== p_device)) }; }) }; },
    s_join: (D, a) => { const s = D.sessions.find((x) => x.code === a.p_code && live(x)), st = s && D.students.find((x) => x.id === a.p_student && inSes(s, x.class_id)); if (!st) return { error: "That session isn't open any more." }; let p = D.players.find((x) => x.session_id === s.id && x.student_id === st.id); if (p && p.kicked) return { error: "Your teacher has closed this name for now. Please talk to your teacher." }; if (p && !p.free && p.device !== a.p_device) return { error: `Someone is already playing as ${st.name}. If that's your name, tell your teacher.` }; if (!p) D.players.push((p = { session_id: s.id, student_id: st.id, paused: false, kicked: false, secs: 0, joined: now() })); D.players.forEach((x) => { if (x !== p && x.session_id === s.id && x.device === a.p_device) Object.assign(x, { free: true, token: uid(D, "k") }); }); Object.assign(p, { token: uid(D, "k"), seen: now(), game: null, away: false, bot: false, free: false, device: a.p_device }); return { token: p.token, name: st.name }; },
    s_beat: (D, a) => { const p = D.players.find((x) => x.token === a.p_token && !x.kicked && !x.bot); if (!p) return { state: "out" }; Object.assign(p, { seen: now(), game: a.p_game, away: !!a.p_away, secs: p.secs + Math.max(0, Math.min(a.p_secs || 0, 30)) }); const s = D.sessions.find((x) => x.id === p.session_id); if (!s || !live(s)) return { state: "ended" }; const st = D.students.find((x) => x.id === p.student_id), v = String(s.v); return Object.assign({ state: s.paused || p.paused ? "paused" : "play", all: s.paused, v, left: s.ends ? Math.floor((s.ends - now()) / 1000) : null }, v !== a.p_v ? { name: st.name, levels: st.levels, plan: st.plan || {}, settings: Object.assign({}, s.settings, { year: ownYear(D, s, st) ?? s.settings.year }) } : {}); },
    s_answer: (D, { p_token, p }) => { const pl = D.players.find((x) => x.token === p_token && !x.kicked); if (!pl) return false; const s = D.sessions.find((x) => x.id === pl.session_id); if (D.answers.some((x) => x.cid === p.cid)) return true; D.answers.push(Object.assign({ id: D.next++, session_id: s.id, student_id: pl.student_id, class_id: D.students.find((x) => x.id === pl.student_id).class_id, t: now() }, p)); if (p.rate != null) { const st = D.students.find((x) => x.id === pl.student_id); st.levels[p.subject] = { rate: p.rate, n: ((st.levels[p.subject] || {}).n || 0) + 1 }; } return true; },
    s_leave: (D, { p_token }) => { const p = D.players.find((x) => x.token === p_token); if (p) Object.assign(p, { seen: 0, game: null, free: true, token: uid(D, "k") }); },
    s_saves: (D, { p_token }) => { const p = D.players.find((x) => x.token === p_token && !x.kicked); return (p && D.saves[p.student_id]) || {}; },
    s_save: (D, { p_token, p }) => { const pl = D.players.find((x) => x.token === p_token && !x.kicked); if (!pl) return false; const m = (D.saves[pl.student_id] = D.saves[pl.student_id] || {}); for (const k in p) p[k] === null ? delete m[k] : (m[k] = p[k]); return true; },
  };

  window.CKDemo = async (fn, args) => { if (fn.startsWith("t_")) await bank(); const D = load(), out = F[fn](D, args); save(D); return out === undefined ? null : JSON.parse(JSON.stringify(out)); };
  window.CKDemo.reset = () => localStorage.removeItem(KEY);
})();
