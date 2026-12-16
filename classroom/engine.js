/* Runs on the student page, around the game. The games' shared question engine (games/lib/ftg-maths.js) looks for
   window.parent.CKClass when it loads, and games with their own questions call CKClass.game(window). Either way the teacher's
   subjects, areas and levels are used (through CKBank) and every answer is reported here.
   It can also freeze a running game, so a paused student doesn't lose their run. */
window.CKClass = (function () {
  const S = { settings: { subjects: CK.CORE, mode: "adaptive", year: 3, years: {}, focus: {} }, levels: {}, game: null, onAnswer: null, saves: null };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const locked = () => S.settings.mode === "locked";
  const yearTop = (sid) => ((S.settings.years && S.settings.years[sid]) ?? S.settings.year) * 2;
  const rateOf = (sid) => { const l = S.levels[sid]; return l && l.rate != null ? +l.rate : yearTop(sid) - 1; }; // new students start at the beginning of their year level
  const level = (sid) => (locked() ? yearTop(sid) : clamp(Math.floor(rateOf(sid)), -1, 12)); // -1 and 0 are Pre-primary, so a Year 1 student can drop down to it
  const current = () => CK.gameById[S.game];
  const streaks = {}, words = {};

  // take turns through the subjects that are on (and that this game can use), so each gets a fair share
  let bag = [];
  function turn(only) {
    const g = current(), st = S.settings; let can = g && g.questions ? CK.gameSubjects(g, st) : st.subjects;
    if (only) { const c = can.filter((s) => only.includes(s)); if (c.length) can = c; }
    const fit = g ? can.filter((s) => { const f = (st.focus && st.focus[s]) || []; return !f.length || f.some((k) => CKBank.can(s, k, g.need)); }) : can; if (fit.length) can = fit;
    if (!can.length) can = (only || (g && g.subjects.length ? g.subjects : CK.CORE)).slice(0, 1);
    bag = bag.filter((s) => can.includes(s));
    if (!bag.length) bag = can.slice().sort(() => Math.random() - 0.5);
    return bag.pop();
  }
  function ask(sid, n, need) {
    const g = current(), focus = S.settings.focus && S.settings.focus[sid]; need = need || (g && g.need) || {};
    let L = level(sid); if (L > -1 && Math.random() < (locked() ? 0.5 : 0.2)) L--; // locked covers both halves of the year; adaptive mixes in a little review
    return CKBank.ask(sid, focus, L, n, need) || CKBank.ask(sid, null, L, n, need) || CKBank.ask(sid, null, L, n, need.num ? { num: true } : {});
  }
  function answer(q, ok, ms, picked) {
    const id = q.sid, before = level(id), fast = ms != null && ms < q.expect * 0.6, slow = ms != null && ms > q.expect * 1.5;
    // a question well below their level can't push it up, and one well above can't pull it down
    let rate = null, counts = ok ? q.L >= before - 1 : q.L <= before + 1;
    if (!locked() && counts) { // the same rules as ftg-maths.js: settle where the student gets about 4 out of 5 right
      const cur = S.levels[id] || {}, n = cur.n || 0, place = Math.max(0, 1 - n / 25), k = 0.6 + place;
      streaks[id] = ok ? (streaks[id] || 0) + 1 : 0;
      rate = clamp(rateOf(id) + (ok ? 0.25 * k * (fast ? 1.3 : slow ? 0.75 : 1) * (1 + Math.min(streaks[id], 5) * 0.3 * place) : -k), -1, 12.99);
      S.levels[id] = { rate, n: n + 1 };
    }
    const after = level(id);
    if (S.onAnswer) S.onAnswer({
      cid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), game: S.game, subject: id, skill: String(q.skill || "Mixed questions").slice(0, 80), level: clamp(Math.round(q.L), -1, 12),
      q: String(q.q).slice(0, 300), opts: (q.opts || []).map((o) => String(o).slice(0, 80)).slice(0, 6), a: String(q.a).slice(0, 80), picked: picked == null ? (ok ? String(q.a).slice(0, 80) : null) : String(picked).slice(0, 80), ok: !!ok, ms: ms == null ? null : Math.round(clamp(ms, 0, 600000)), rate,
    });
    return { before, after, up: false, down: false, fast }; // students aren't told when their level moves, so games never announce it
  }

  // stands in for FTGMaths.create() inside the games that use it. mixed: questions can come from any subject, so games do not name just one
  function engine(subject) {
    const g = current(); let cur = g && g.questions ? turn() : CK.CORE.includes(subject) ? subject : "maths";
    return {
      get subject() { return CK.SUBJECTS[cur]; }, get icon() { return { maths: "🧠", english: "📖", hass: "🌏", science: "🔬", tech: "💻", health: "🏃", arts: "🎨", languages: "💬" }[cur]; },
      mixed: true, level: () => level(cur), stats: () => ({ n: 0, ok: 0, start: level(cur) }), setStart() {},
      ask(n = 3) { cur = turn(); return ask(cur, n); },
      answer,
    };
  }
  // A game's saved progress belongs to the student, not the device: the game's localStorage is swapped for this student's saves
  // (see "game progress" in student.js) before the game looks at it. Nothing is read from or left behind on the device.
  function shelf(w) {
    const s = S.saves; if (!s || w.ckShelf) return;
    const keys = () => [...s.map.keys()];
    const box = { getItem: (k) => (s.map.has(String(k)) ? s.map.get(String(k)) : null), setItem: (k, v) => s.put(String(k), String(v)), removeItem: (k) => s.put(String(k), null), clear: () => keys().forEach((k) => s.put(k, null)), key: (i) => keys()[i] ?? null, get length() { return s.map.size; } };
    Object.defineProperty(w, "localStorage", { value: box, configurable: true }); w.ckShelf = true;
  }
  // called by ftg-maths.js inside each game
  function attach(F, win) {
    F.create = (subject) => engine(subject || "maths");
    F.panel = (m, done) => { done && done(); }; // the teacher picks the level, not the player
    if (win) chill(win);
  }
  // for games with their own questions: const CKG = window.parent.CKClass && window.parent.CKClass.game(window)
  function game(win) {
    if (!current()) return null;
    shelf(win);
    if (win && win.parent === window) chill(win);
    return {
      get name() { return S.name || ""; }, // the student's name in the class, for games that show one
      on: (sid) => S.settings.subjects.includes(sid), level, year: (sid) => Math.max(1, CK.yearOf(level(sid))), focus: (sid) => (S.settings.focus && S.settings.focus[sid]) || [],
      ask: (o = {}) => ask(turn(o.only), o.n || 4, o.need), // { sid, q, a, opts, w, why, L, skill }
      answer,
      word() { // for Word Scramble Café: { w, clue, L, skill, t }, no repeats until the list runs out
        const L = level("english"), y = CK.yearOf(L), left = (words[y] = words[y] && words[y].length ? words[y] : (y ? CKMore.WORDS[y - 1] : CKB.ppWords).slice().sort(() => Math.random() - 0.5)), [w, clue] = left.pop();
        return { w, clue, L, skill: "Spelling", t: win.performance.now() };
      },
      log: (a) => answer(Object.assign({ expect: 8000 }, a), a.ok, a.ms, a.picked), // a question of the game's own: { sid, skill, L, q, opts, a, ok, ms, picked }
    };
  }

  /* ---------- freezing a game: its clock, animation, timers, keys and sound all stop, then carry on ---------- */
  let frozen = false;
  const wins = new Map();
  function chill(w) {
    if (wins.has(w) && wins.get(w).doc === w.document) return;
    const st = { doc: w.document, lost: 0, at: 0, queue: [], audio: [] }, now = w.performance.now.bind(w.performance), raf = w.requestAnimationFrame.bind(w), sto = w.setTimeout.bind(w), siv = w.setInterval.bind(w), date = w.Date.now.bind(w.Date);
    wins.clear(); wins.set(w, st);
    st.now = now; st.raf = raf;
    w.performance.now = () => (frozen ? st.at : now()) - st.lost;
    w.Date.now = () => date() - st.lost - (frozen ? now() - st.at : 0);
    w.requestAnimationFrame = (cb) => raf((t) => (frozen ? st.queue.push(() => w.requestAnimationFrame(cb)) : cb(t - st.lost)));
    w.setTimeout = (cb, ms, ...a) => sto(() => { const go = () => (typeof cb === "function" ? cb(...a) : w.eval(cb)); frozen ? st.queue.push(go) : go(); }, ms);
    w.setInterval = (cb, ms, ...a) => siv(() => { if (!frozen) cb(...a); }, ms);
    for (const k of ["AudioContext", "webkitAudioContext"]) if (w[k]) { const AC = w[k]; w[k] = class extends AC { constructor(...a) { super(...a); st.audio.push(this); } }; }
    for (const ev of ["keydown", "keypress", "pointerdown", "mousedown", "touchstart", "click"]) w.addEventListener(ev, (e) => { if (frozen) { e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true, passive: false });
    if (frozen) st.at = now();
  }
  function freeze(on) {
    if (on === frozen) return;
    frozen = on;
    for (const [w, st] of wins) {
      try {
        if (on) { st.at = st.now(); st.audio.forEach((a) => a.state === "running" && ((a.ckPaused = true), a.suspend())); }
        else { st.lost += st.now() - st.at; const q = st.queue; st.queue = []; q.forEach((f) => f()); st.audio.forEach((a) => a.ckPaused && ((a.ckPaused = false), a.resume())); }
      } catch (e) {}
    }
  }
  return { S, attach, game, ask, answer, turn, chill, freeze, forget: () => wins.clear(), get frozen() { return frozen; } };
})();
