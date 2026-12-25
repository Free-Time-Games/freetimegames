/* Splatypus core: small maths helpers, saved settings and best scores, and all the ways to control the game
   (mouse and keyboard, keyboard only, touch, and game controllers). */
"use strict";
const $ = (id) => document.getElementById(id);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); // moves a towards b, the same at any frame rate
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const shuffled = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wrapA = (a) => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
const backOut = (t) => { const c = 1.9; t = clamp(t) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = (n) => Math.round(n).toLocaleString("en-AU");

/* ---------- saved on this device ---------- */
const KEY = "ftg.splatypus";
const SAVE0 = { set: { sens: 1, invert: false, sound: 0.8, music: 0.55, auto: null, assist: true, quality: "auto", calm: matchMedia("(prefers-reduced-motion:reduce)").matches, subs: {}, fov: 78 }, best: {}, seen: {}, stats: { runs: 0, cleaned: 0, right: 0, asked: 0, turfW: 0, turfL: 0 }, skill: 0, rules: {}, map: 0 };
const S = (() => {
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* first visit, or storage is off */ }
  const o = Object.assign({}, SAVE0, s); for (const k of ["set", "best", "seen", "stats", "rules"]) o[k] = Object.assign({}, SAVE0[k], s[k]);
  return o;
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage is off */ } };
const track = (ev, data) => { try { window.FTGKit && FTGKit.track && FTGKit.track(ev, data, "splatypus"); } catch (e) { /* stats are optional */ } };

/* ---------- controls ---------- */
const TOUCH = matchMedia("(pointer:coarse)").matches && !matchMedia("(pointer:fine)").matches || /[?&]touch\b/.test(location.search);
const IN = {
  mx: 0, my: 0,          // move: right, forward (-1 to 1)
  lx: 0, ly: 0,          // look: radians to turn this frame
  fire: false, jump: false, slide: false,   // held
  hit: {},               // pressed since the last frame: jump slide bomb super use swap fire
  locked: false, keys: {}, drag: null, last: "mouse", active: false,
};
const press = (k) => { IN.hit[k] = true; };
const took = (k) => { const v = IN.hit[k]; IN.hit[k] = false; return !!v; };
const KEYS = {
  Space: "jump", ShiftLeft: "slide", ShiftRight: "slide", KeyC: "slide", KeyF: "bomb", KeyG: "bomb", KeyQ: "super", KeyE: "use", KeyX: "swap", KeyR: "swap", Enter: "fire",
};
addEventListener("keydown", (e) => {
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (IN.active && (KEYS[e.code] || /^(Arrow|Key[WASD]|Tab)/.test(e.code)) && !e.ctrlKey && !e.metaKey) e.preventDefault();
  if (e.repeat) return;
  IN.keys[e.code] = true;
  if (!IN.active) return;
  if (/^Arrow/.test(e.code)) IN.last = "keys";
  const k = KEYS[e.code]; if (k) press(k);
  if (e.code === "Digit1") press("w0"); if (e.code === "Digit2") press("w1");
});
addEventListener("keyup", (e) => { IN.keys[e.code] = false; });
const dropKeys = () => { IN.keys = {}; IN.fire = false; IN.mouseFire = false; IN.hit = {}; IN.drag = null; TCH.reset(); };
addEventListener("blur", () => dropKeys());

/* Mouse: locks the pointer while playing. If the browser won't lock it, dragging looks around instead. */
const canLock = () => !TOUCH && document.body.requestPointerLock && !IN.noLock;
function grabMouse() {
  if (!canLock() || document.pointerLockElement) return;
  try {
    const p = document.body.requestPointerLock({ unadjustedMovement: false });
    if (p && p.catch) p.catch(() => { IN.lockFails = (IN.lockFails || 0) + 1; if (IN.lockFails > 2) IN.noLock = true; });
  } catch (e) { IN.noLock = true; }
}
const freeMouse = () => { try { document.pointerLockElement && document.exitPointerLock(); } catch (e) { /* nothing locked */ } };
document.addEventListener("pointerlockchange", () => {
  const was = IN.locked; IN.locked = !!document.pointerLockElement; IN.skip = 2;
  if (was && !IN.locked && IN.active && IN.onUnlock) IN.onUnlock();
});
document.addEventListener("pointerlockerror", () => { IN.lockFails = (IN.lockFails || 0) + 1; if (IN.lockFails > 2) IN.noLock = true; });
addEventListener("mousemove", (e) => {
  if (!IN.active || TOUCH) return;
  if (IN.locked) {
    if (IN.skip > 0) { IN.skip--; return; }
    if (Math.abs(e.movementX) > 420 || Math.abs(e.movementY) > 420) return; // some browsers send one giant jump
    IN.last = "mouse"; IN.lx -= e.movementX * 0.0021 * S.set.sens; IN.ly -= e.movementY * 0.0021 * S.set.sens;
  } else if (IN.drag) { IN.lx -= (e.clientX - IN.drag.x) * 0.0045 * S.set.sens; IN.ly -= (e.clientY - IN.drag.y) * 0.0045 * S.set.sens; IN.drag = { x: e.clientX, y: e.clientY }; }
});
addEventListener("mousedown", (e) => {
  if (!IN.active || TOUCH || (e.target.closest && e.target.closest("button"))) return;
  if (!IN.locked) { grabMouse(); IN.drag = { x: e.clientX, y: e.clientY }; }
  if (e.button === 0) { IN.mouseFire = true; press("fire"); }
  if (e.button === 2) press("bomb");
});
addEventListener("mouseup", (e) => { if (e.button === 0) IN.mouseFire = false; IN.drag = null; });
addEventListener("contextmenu", (e) => { if (IN.active) e.preventDefault(); });
addEventListener("wheel", (e) => { if (IN.active && Math.abs(e.deltaY) > 8 && performance.now() - (IN.wheelT || 0) > 220) { IN.wheelT = performance.now(); press("swap"); } }, { passive: true });

/* Touch: left thumb moves, right thumb looks, buttons do the rest. */
const TCH = {
  move: null, look: null, tx: 0, ty: 0, fire: false, slide: false, jump: false,
  reset() { this.move = this.look = null; this.tx = this.ty = 0; this.fire = this.slide = this.jump = false; const s = $("stick"); if (s) s.classList.remove("on"); },
  init() {
    if (!TOUCH) return;
    document.body.classList.add("touch");
    const cv = $("cv"), st = $("stick"), nub = st.firstElementChild;
    cv.addEventListener("touchstart", (e) => {
      if (!IN.active) return; e.preventDefault(); IN.last = "touch";
      for (const t of e.changedTouches) {
        if (t.clientX < innerWidth * 0.42 && !this.move) { this.move = { id: t.identifier, x: t.clientX, y: t.clientY }; st.style.left = t.clientX + "px"; st.style.top = t.clientY + "px"; st.classList.add("on"); nub.style.transform = ""; }
        else if (!this.look) this.look = { id: t.identifier, x: t.clientX, y: t.clientY };
      }
    }, { passive: false });
    cv.addEventListener("touchmove", (e) => {
      if (!IN.active) return; e.preventDefault();
      for (const t of e.changedTouches) {
        if (this.move && t.identifier === this.move.id) {
          let dx = t.clientX - this.move.x, dy = t.clientY - this.move.y; const d = Math.hypot(dx, dy), m = 58; if (d > m) { dx *= m / d; dy *= m / d; }
          this.tx = dx / m; this.ty = -dy / m; nub.style.transform = `translate(${dx}px,${dy}px)`;
        } else if (this.look && t.identifier === this.look.id) {
          const dx = t.clientX - this.look.x, dy = t.clientY - this.look.y, k = 0.0052 * S.set.sens * (1 + Math.min(1, Math.hypot(dx, dy) / 40));
          IN.lx -= dx * k; IN.ly -= dy * k * 0.8; this.look.x = t.clientX; this.look.y = t.clientY;
        }
      }
    }, { passive: false });
    const end = (e) => { for (const t of e.changedTouches) { if (this.move && t.identifier === this.move.id) { this.move = null; this.tx = this.ty = 0; st.classList.remove("on"); } if (this.look && t.identifier === this.look.id) this.look = null; } };
    cv.addEventListener("touchend", end); cv.addEventListener("touchcancel", end);
    // the fire button also looks around while it is held
    const hold = (id, key, look) => {
      const b = $(id); let p = null;
      b.addEventListener("touchstart", (e) => { e.preventDefault(); if (!IN.active) return; const t = e.changedTouches[0]; p = { id: t.identifier, x: t.clientX, y: t.clientY }; this[key] = true; press(key); b.classList.add("dn"); }, { passive: false });
      b.addEventListener("touchmove", (e) => { e.preventDefault(); if (!look || !p) return; for (const t of e.changedTouches) if (t.identifier === p.id) { IN.lx -= (t.clientX - p.x) * 0.0056 * S.set.sens; IN.ly -= (t.clientY - p.y) * 0.0044 * S.set.sens; p.x = t.clientX; p.y = t.clientY; } }, { passive: false });
      const up = (e) => { e.preventDefault(); this[key] = false; p = null; b.classList.remove("dn"); };
      b.addEventListener("touchend", up); b.addEventListener("touchcancel", up);
    };
    hold("tFire", "fire", true); hold("tJump", "jump"); hold("tSlide", "slide"); hold("tBomb", "bomb"); hold("tSwap", "swap"); hold("tSuper", "super");
  },
};

/* Gathers every kind of control into IN once a frame. */
let padBtn = [];
function readInput(dt) {
  const k = IN.keys; let x = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0), y = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
  // arrow keys turn and tilt the view, for playing without a mouse
  const ax = (k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0), ay = (k.ArrowUp ? 1 : 0) - (k.ArrowDown ? 1 : 0);
  IN.kx = ax ? damp(IN.kx || 0, ax, 9, dt) : 0; IN.ky = ay ? damp(IN.ky || 0, ay, 9, dt) : 0;
  IN.lx += IN.kx * 2.7 * dt * S.set.sens; IN.ly += IN.ky * 1.7 * dt * S.set.sens;
  x += TCH.tx; y += TCH.ty;
  IN.fire = !!IN.mouseFire || !!k.Enter || TCH.fire; IN.jump = !!k.Space || TCH.jump; IN.slide = !!(k.ShiftLeft || k.ShiftRight || k.KeyC) || TCH.slide;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const g of pads) {
    if (!g || !g.connected || g.mapping !== "standard") continue;
    const dz = (v) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84), b = (i) => g.buttons[i] && g.buttons[i].value > 0.35;
    x += dz(g.axes[0]); y -= dz(g.axes[1]);
    const rx = dz(g.axes[2]), ry = dz(g.axes[3]); IN.lx -= rx * Math.abs(rx) * 3.6 * dt * S.set.sens; IN.ly -= ry * Math.abs(ry) * 2.3 * dt * S.set.sens;
    if (rx || ry || b(7)) IN.last = "pad";
    IN.fire = IN.fire || b(7); IN.jump = IN.jump || b(0); IN.slide = IN.slide || b(1) || b(10);
    const now = { jump: b(0), slide: b(1) || b(10), bomb: b(5) || b(6), super: b(4), use: b(2), swap: b(3), fire: b(7), pause: b(9) };
    for (const n in now) if (now[n] && !padBtn[n]) { if (n === "pause") IN.onPause && IN.onPause(); else if (IN.active) press(n); }
    padBtn = now; break;
  }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  IN.mx = x; IN.my = y; if (S.set.invert) IN.ly = -IN.ly;
}
