/* Splatypus questions: picks each one and keeps the level right. Uses the shared adaptive engine, so a player's level
   follows them between Camp Kanga games. In Camp Kanga Classroom (window.CKG) the teacher's questions are used. */
"use strict";
const CLASS = window.CKG || null;
const SUBS = { maths: { name: "Maths", w: 0.38, col: "#2f6bff" }, english: { name: "English", w: 0.27, col: "#f0386b" }, science: { name: "Science", w: 0.22, col: "#0fa968" }, hass: { name: "HASS", w: 0.13, col: "#e0661a" } };
const CLASS_COL = { maths: "#2f6bff", english: "#f0386b", science: "#0fa968", hass: "#e0661a", tech: "#0f9fb0", health: "#e0508f", arts: "#8b5cf6", languages: "#a87b10" };
const ENG = {}; for (const k in SUBS) ENG[k] = FTGMaths.create(k);
const QLOG = { right: 0, asked: 0, missed: [], streak: 0, reset() { this.right = this.asked = this.streak = 0; this.missed = []; } };
let lastSub = null, spare = [];
function rawQ() {
  if (CLASS) { const q = CLASS.ask({ n: 4 }); let nm = "Question"; try { nm = window.parent.CK.SUBJECTS[q.sid] || nm; } catch (e) { /* opened on its own */ } return { q: String(q.q), a: String(q.a), opts: q.opts.map(String), why: q.why || "", expect: q.expect || 7000, raw: q, sub: q.sid, name: nm, col: CLASS_COL[q.sid] || "#2f6bff" }; }
  const on = Object.keys(SUBS).filter((k) => S.set.subs[k] !== false); let list = on.length ? on : ["maths"]; if (list.length > 1) list = list.filter((k) => k !== lastSub);
  let r = Math.random() * list.reduce((s, k) => s + SUBS[k].w, 0), sub = list[0]; for (const k of list) { r -= SUBS[k].w; if (r <= 0) { sub = k; break; } } lastSub = sub;
  const E = ENG[sub], q = E.ask(E.level() <= 3 ? 3 : 4); let text = q.q; if (sub === "maths" && !/[?]|more than|less than/.test(text)) text += " = ?";
  return { q: text, a: String(q.a), opts: q.opts.map(String), why: q.why || "", expect: Math.max(q.expect, 3200 + (q.q.length + q.opts.join("").length) * 45), raw: q, sub, name: SUBS[sub].name, col: SUBS[sub].col };
}
const isShort = (q) => q.q.length <= 74 && q.opts.every((o) => o.length <= 16);
/* short = needs to fit on bubbles in the world. In class every question asked is kept, and used on a panel later if it is long. */
function nextQ(short = false) {
  const i = spare.findIndex((q) => !short || isShort(q)); if (i >= 0) return spare.splice(i, 1)[0];
  for (let t = 0; t < 12; t++) { const q = rawQ(); if (!short || isShort(q)) return q; if (CLASS) { spare.push(q); if (spare.length > 4) return null; } }
  return null;
}
function markQ(q, ok, ms, picked) {
  if (CLASS) CLASS.answer(q.raw, ok, ms, picked); else ENG[q.sub].answer(q.raw, ok, ms); QLOG.asked++; S.stats.asked++; if (ok) { QLOG.right++; QLOG.streak++; S.stats.right++; } else { QLOG.streak = 0; if (QLOG.missed.length < 12) QLOG.missed.push(q); }
}
function say(text) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text).replace(/___/g, "blank").replace(/−/g, " minus ").replace(/×/g, " times ").replace(/÷/g, " divided by ")); u.lang = "en-AU"; u.rate = 0.92; speechSynthesis.speak(u); } catch (e) { /* no speech here */ } }
const hush = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* nothing playing */ } };

/* ---------- the question panel ---------- */
const QP = {
  open: false,
  /* o: { kicker, title, n (how many), need (right answers to win), done(right, asked) } */
  ask(o) {
    this.o = Object.assign({ n: 1, need: 0 }, o); this.i = 0; this.right = 0; this.marks = []; this.open = true; this.el = show("qp", `<div class="panel qpan"><div class="qhead"><div><small>${esc(o.kicker || "")}</small><h2>${esc(o.title)}</h2></div><div class="qdots"></div></div><div class="qbody"></div></div>`); MUS.dream(true); this.next();
  },
  dots() { this.el.querySelector(".qdots").innerHTML = Array.from({ length: this.o.n }, (_, i) => `<i class="${this.marks[i] === undefined ? (i === this.i ? "now" : "") : this.marks[i] ? "ok" : "no"}"></i>`).join(""); },
  next() {
    if (this.i >= this.o.n || (this.o.need && this.right >= this.o.need)) return this.finish(); const q = (this.q = nextQ()); this.lock = false; this.t0 = performance.now(); this.dots(); SFX.play("ask");
    const long = q.opts.some((s) => s.length > 22), big = q.q.length < 26 ? "xl" : q.q.length > 110 ? "sm" : "";
    this.el.querySelector(".qbody").innerHTML = `<div class="qtext ${big}" style="--qc:${q.col}"><span class="tag">${esc(q.name)}</span><button class="ib say" aria-label="Read it to me"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16 8.500a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg></button><p>${esc(q.q)}</p></div><div class="qopts ${long ? "long" : q.opts.length === 3 ? "three" : ""}">${q.opts.map((t, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(t)}</span></button>`).join("")}</div><div class="qwhy"></div>`;
    this.el.querySelector(".say").onclick = () => say(q.q + ". " + q.opts.join(", ")); this.el.querySelectorAll(".opt").forEach((b) => (b.onclick = () => this.pick(+b.dataset.i)));
  },
  pick(i) {
    const q = this.q; if (this.lock || !q || q.opts[i] === undefined || performance.now() - this.t0 < 280) return; this.lock = true; hush(); const ok = q.opts[i] === q.a, bs = [...this.el.querySelectorAll(".opt")]; markQ(q, ok, performance.now() - this.t0, q.opts[i]); this.marks[this.i] = ok; if (ok) this.right++; this.dots();
    bs.forEach((b, k) => { b.classList.add(q.opts[k] === q.a ? "ok" : k === i ? "no" : "dim"); }); if (ok) { SFX.play("right", 1, this.right - 1); splatEl(bs[i]); } else SFX.play("wrong"); this.i++;
    if (ok) this.t = setTimeout(() => this.next(), 720); else { const w = this.el.querySelector(".qwhy"); w.innerHTML = `<p><b>${esc(q.a)}</b>${q.why ? " " + esc(q.why) : ""}</p><button class="btn go">Got it</button>`; w.classList.add("on"); w.querySelector(".go").onclick = () => { SFX.play("click"); this.next(); }; }
  },
  key(e) { if (!this.open) return false; const n = +e.key; if (n >= 1 && n <= 4) { this.pick(n - 1); return true; } if ((e.key === "Enter" || e.key === " ") && this.lock) { const g = this.el.querySelector(".go"); if (g) { g.click(); return true; } } return false; },
  finish() { clearTimeout(this.t); this.open = false; hush(); hide("qp"); const o = this.o; MUS.dream(false); save(); o.done(this.right, this.i); },
  cancel() { clearTimeout(this.t); if (!this.open) return; this.open = false; hush(); hide("qp"); MUS.dream(false); },
};
