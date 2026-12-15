/* Camp Kanga freeze: lets the admin page pause a game wherever it is up to, then carry on.
   Load it first in a game's <head> so it can see every sound the game makes. assets/refresh.js
   (on play.html, or on a game opened on its own) calls FTG_PAUSE.pause() and FTG_PAUSE.resume().
   While paused: animation frames and timers wait, the game's clock stands still (so nothing jumps
   forward on resume), sounds and videos stop, and keys, taps and clicks don't reach the game. */
/* Camp Kanga Classroom: when a game is opened from the classroom's student page, CKG is how it gets the teacher's
   questions and reports the answers (see classroom/engine.js). Everywhere else it is null and nothing changes. */
(function (w) {
  const up = (p) => { try { return p && p !== w && p.CKClass; } catch (e) { return null; } };
  try { const C = up(w.parent) || up(w.parent.parent); w.CKG = C ? C.game(w) : null; } catch (e) { w.CKG = null; }
})(window);
(function (w) {
  "use strict";
  if (w.FTG_PAUSE) return;
  const N = {
    raf: w.requestAnimationFrame && w.requestAnimationFrame.bind(w),
    setTimeout: w.setTimeout.bind(w), clearTimeout: w.clearTimeout.bind(w),
    setInterval: w.setInterval.bind(w), clearInterval: w.clearInterval.bind(w),
    perfNow: w.performance && w.performance.now ? w.performance.now.bind(w.performance) : null,
    dateNow: Date.now
  };
  let paused = false, since = 0, lost = 0;        // lost = ms spent paused, taken off the game's clock
  const held = [];                                 // animation frames asked for while paused
  const waiting = new Map();                       // timeouts that came due while paused
  const sounds = new Set(), stopped = [];
  const realNow = () => (N.perfNow ? N.perfNow() : N.dateNow());
  const gone = () => lost + (paused ? realNow() - since : 0);

  // the game's clock stops while paused
  if (N.perfNow) try { w.performance.now = () => N.perfNow() - gone(); } catch (e) {}
  try { Date.now = () => N.dateNow() - gone(); } catch (e) {}

  if (N.raf) w.requestAnimationFrame = function (cb) {
    if (paused) { held.push(cb); return -held.length; }
    return N.raf((t) => cb(t - lost));
  };
  const caf = w.cancelAnimationFrame && w.cancelAnimationFrame.bind(w);
  if (caf) w.cancelAnimationFrame = function (id) { if (id < 0) held[-id - 1] = null; else caf(id); };

  w.setTimeout = function (fn, ms, ...args) {
    if (typeof fn !== "function") return N.setTimeout(fn, ms, ...args);
    const id = N.setTimeout(() => { if (paused) waiting.set(id, () => fn(...args)); else fn(...args); }, ms);
    return id;
  };
  w.clearTimeout = function (id) { waiting.delete(id); N.clearTimeout(id); };
  w.setInterval = function (fn, ms, ...args) {
    if (typeof fn !== "function") return N.setInterval(fn, ms, ...args);
    return N.setInterval(() => { if (!paused) fn(...args); }, ms);
  };
  w.clearInterval = N.clearInterval;

  // keep a list of the game's sound engines so they can be hushed
  ["AudioContext", "webkitAudioContext"].forEach((k) => {
    const A = w[k]; if (!A) return;
    try {
      const P = class extends A { constructor(...a) { super(...a); sounds.add(this); if (paused) this.suspend().catch(() => {}); } };
      w[k] = P;
    } catch (e) {}
  });

  // swallow input while paused (capture phase on the window runs before the game's own listeners)
  const block = (e) => { if (!paused) return; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
  ["keydown", "keyup", "keypress", "pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "click", "touchstart", "touchend", "touchmove", "wheel", "contextmenu"]
    .forEach((t) => w.addEventListener(t, block, { capture: true, passive: false }));

  function pause() {
    if (paused) return;
    paused = true; since = realNow();
    sounds.forEach((c) => { if (c.state === "running") c.suspend().catch(() => {}); });
    try { w.document.querySelectorAll("audio,video").forEach((m) => { if (!m.paused) { m.pause(); stopped.push(m); } }); } catch (e) {}
    // let games drop any keys being held down, and run their own pause if they have one
    try { w.dispatchEvent(new Event("blur")); } catch (e) {}
    try { w.dispatchEvent(new CustomEvent("ftg:pause")); } catch (e) {}
  }
  function resume() {
    if (!paused) return;
    lost += realNow() - since; paused = false;
    sounds.forEach((c) => { if (c.state === "suspended") c.resume().catch(() => {}); });
    stopped.splice(0).forEach((m) => { try { m.play().catch(() => {}); } catch (e) {} });
    const due = [...waiting.values()]; waiting.clear(); due.forEach((f) => { try { f(); } catch (e) { setTimeout(() => { throw e; }); } });
    const frames = held.splice(0).filter(Boolean);
    if (frames.length && N.raf) N.raf((t) => frames.forEach((cb) => { try { cb(t - lost); } catch (e) { setTimeout(() => { throw e; }); } }));
    try { w.dispatchEvent(new CustomEvent("ftg:resume")); } catch (e) {}
  }
  w.FTG_PAUSE = { pause, resume, get paused() { return paused; }, native: N };
})(window);
