/* Runs on the student page, around the game. The games' shared question engine (games/lib/ftg-maths.js) looks for
   window.parent.CKClass when it loads, so the teacher's subjects and levels are used and every answer is reported here.
   It can also freeze a running game, so a paused student doesn't lose their run. */
window.CKClass = (function () {
  const ALL = ["maths", "english", "hass"];
  const S = { settings: { subjects: ALL, mode: "adaptive", year: 3 }, levels: {}, game: null, onAnswer: null };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const locked = () => S.settings.mode === "locked";
  const yearTop = () => S.settings.year * 2;
  const rateOf = (sid) => (S.levels[sid] && +S.levels[sid].rate) || yearTop() - 1; // new students start at the beginning of their year level
  const streaks = {};

  function engine(F, orig, subject, only) {
    const inner = {};
    // a subject the teacher has switched off is swapped for one that's on
    const sid = () => {
      const can = (only || ALL).filter((s) => S.settings.subjects.includes(s));
      return can.includes(subject) || !can.length ? subject : can[ALL.indexOf(subject) % can.length];
    };
    const eng = (id) => (inner[id] = inner[id] || orig(id));
    const level = (id) => (locked() ? yearTop() : clamp(Math.floor(rateOf(id)), 1, 12));
    return {
      get subject() { return eng(sid()).subject; }, get icon() { return eng(sid()).icon; },
      level: () => level(sid()), stats: () => ({ n: 0, ok: 0, start: level(sid()) }), setStart() {},
      ask(n = 3) {
        const id = sid();
        let L = level(id);
        if (L > 1 && Math.random() < (locked() ? 0.5 : 0.2)) L--; // locked covers both halves of the year; adaptive mixes in a little review
        const q = eng(id).ask(n, L);
        q.sid = id;
        return q;
      },
      answer(q, ok, ms, picked) {
        const id = q.sid || sid(), before = level(id), fast = ms != null && ms < q.expect * 0.6, slow = ms != null && ms > q.expect * 1.5;
        let rate = null;
        if (!locked()) { // the same rules as ftg-maths.js: settle where the student gets about 4 out of 5 right
          const cur = S.levels[id] || {}, n = cur.n || 0, place = Math.max(0, 1 - n / 25), k = 0.6 + place;
          streaks[id] = ok ? (streaks[id] || 0) + 1 : 0;
          rate = clamp(rateOf(id) + (ok ? 0.25 * k * (fast ? 1.3 : slow ? 0.75 : 1) * (1 + Math.min(streaks[id], 5) * 0.3 * place) : -k), 1, 12.99);
          S.levels[id] = { rate, n: n + 1 };
        }
        const after = level(id);
        if (S.onAnswer) S.onAnswer({
          cid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), game: S.game, subject: id, skill: CK.skillOf(id, q.L, q.gen, q.q), level: q.L,
          q: q.q, opts: q.opts, a: String(q.a), picked: picked == null ? (ok ? String(q.a) : null) : String(picked), ok: !!ok, ms: ms == null ? null : Math.round(ms), rate,
        });
        return { before, after, up: after > before, down: after < before, fast };
      },
    };
  }
  // called by ftg-maths.js inside each game, and once by the student page for its question breaks
  function attach(F, win) {
    const orig = F.create, g = CK.gameById[S.game];
    F.create = (subject) => engine(F, orig, subject || "maths", g && g.questions ? g.subjects : null);
    F.panel = (m, done) => { done && done(); }; // the teacher picks the level, not the player
    if (win) chill(win);
  }

  /* ---------- freezing a game: its clock, animation, timers, keys and sound all stop, then carry on ---------- */
  let frozen = false;
  const wins = new Map();
  function chill(w) {
    if (wins.has(w) && wins.get(w).doc === w.document) return;
    const st = { doc: w.document, lost: 0, at: 0, queue: [], audio: [] }, now = w.performance.now.bind(w.performance), raf = w.requestAnimationFrame.bind(w), sto = w.setTimeout.bind(w), siv = w.setInterval.bind(w);
    wins.clear(); wins.set(w, st);
    st.now = now; st.raf = raf;
    w.performance.now = () => (frozen ? st.at : now()) - st.lost;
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
  return { S, attach, chill, freeze, forget: () => wins.clear(), get frozen() { return frozen; } };
})();
