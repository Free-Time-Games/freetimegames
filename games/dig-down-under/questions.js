/* Dig Down Under: picks each question and keeps the level right. Uses the shared adaptive engine, so a player's
   level follows them between Camp Kanga games. In Camp Kanga Classroom (window.CKG) the teacher's questions are used. */
"use strict";
const CLASS = window.CKG || null;
const SUBS = {
  maths: { name: "Maths", w: 0.38, col: "#3d5afe" }, english: { name: "English", w: 0.27, col: "#e8444f" },
  science: { name: "Science", w: 0.22, col: "#17a866" }, hass: { name: "HASS", w: 0.13, col: "#d9651a" },
};
const CLASS_COL = { maths: "#3d5afe", english: "#e8444f", science: "#17a866", hass: "#d9651a", tech: "#0f9fb0", health: "#e0508f", arts: "#8b5cf6", languages: "#a87b10" };
const ENG = {}; for (const k in SUBS) ENG[k] = FTGMaths.create(k);
let lastSub = null;
function nextQ() {
  if (CLASS) {
    const q = CLASS.ask({ n: 4 });
    return { q: q.q, a: String(q.a), opts: q.opts.map(String), why: q.why || "", expect: q.expect || 7000, raw: q, sub: q.sid, name: window.parent.CK && window.parent.CK.SUBJECTS ? window.parent.CK.SUBJECTS[q.sid] : "Question", col: CLASS_COL[q.sid] || "#3d5afe" };
  }
  const on = Object.keys(SUBS).filter((k) => S.set.subs[k] !== false); let list = on.length ? on : ["maths"];
  if (list.length > 1) list = list.filter((k) => k !== lastSub);
  let r = Math.random() * list.reduce((s, k) => s + SUBS[k].w, 0), sub = list[0];
  for (const k of list) { r -= SUBS[k].w; if (r <= 0) { sub = k; break; } }
  lastSub = sub;
  const M = ENG[sub], q = M.ask(M.level() <= 3 ? 3 : 4);
  let text = q.q; if (sub === "maths" && !/[?]|more than|less than/.test(text)) text += " = ?";
  return { q: text, a: q.a, opts: q.opts, why: q.why || "", expect: Math.max(q.expect, 3200 + (q.q.length + q.opts.join("").length) * 45), raw: q, sub, name: SUBS[sub].name, col: SUBS[sub].col };
}
function markQ(q, ok, ms, picked) {
  if (CLASS) CLASS.answer(q.raw, ok, ms, picked); else ENG[q.sub].answer(q.raw, ok, ms);
}
function say(text) {
  try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text).replace(/___/g, "blank").replace(/−/g, " minus ").replace(/×/g, " times ").replace(/÷/g, " divided by ")); u.lang = "en-AU"; u.rate = 0.92; speechSynthesis.speak(u); } catch (e) { /* no speech */ }
}
const hush = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* nothing */ } };
