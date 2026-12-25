/* Splatypus screen overlays: health, score, combo, messages, and the panels that open over the game. */
"use strict";
const SCR = $("scr"), OPEN = {};
function show(id, html, cls = "") { hide(id); const d = document.createElement("div"); d.className = "scr " + id + " " + cls; d.innerHTML = html; SCR.appendChild(d); OPEN[id] = d; return d; }
function hide(id) { const d = OPEN[id]; if (d) { d.remove(); delete OPEN[id]; } }
/* a little burst of paint over a button */
function splatEl(el, n = 12) { if (S.set.calm || !el) return; const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; for (let i = 0; i < n; i++) { const d = document.createElement("i"), a = Math.random() * TAU, v = 60 + Math.random() * 150, s = 8 + Math.random() * 20; d.className = "drop"; d.style.cssText = `left:${cx}px;top:${cy}px;width:${s}px;height:${s}px;background:${PAINT[pick(RAINBOW)]}`; document.body.appendChild(d); d.animate([{ transform: "translate(-50%,-50%) scale(.3)" }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 40}px) scale(1)`, offset: 0.45 }, { transform: `translate(${Math.cos(a) * v * 1.25}px,${Math.sin(a) * v + 170}px) scale(.2)` }], { duration: 650 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.5,1)" }).onfinish = () => d.remove(); } }

const HUD = {
  E: {}, scoreS: 0, tips: [], markT: 0, cur: {},
  init() { for (const k of ["hud", "cross", "dirs", "hScore", "hCombo", "hWave", "hBar", "hBoss", "hQ", "hMid", "hFeed", "hTip", "hUse", "hBL", "hHp", "hBombs", "hGun", "supArc", "hSup", "pads"]) this.E[k] = $(k); this.chev = [...this.E.cross.querySelectorAll("i")]; this.E.hp = this.E.hBL.querySelector("i"); this.E.hpG = this.E.hBL.querySelector("u"); },
  set(k, v, f) { if (this.cur[k] === v) return; this.cur[k] = v; f(v); },
  on(b) { this.E.hud.hidden = !b; this.E.pads.hidden = !b || !TOUCH; if (b) { this.cur = {}; this.E.hMid.innerHTML = this.E.hFeed.innerHTML = this.E.hTip.innerHTML = this.E.dirs.innerHTML = ""; this.q(null); this.boss(null); this.use(""); this.tips = []; this.tipT = 0; } },
  /* big message in the middle */
  big(t, sub = "", col = "#fff", ms = 2200) { const e = this.E.hMid; e.innerHTML = `<div style="--c:${col}"><b>${esc(t).split("").map((c, i) => `<i style="--i:${i}">${c === " " ? "&nbsp;" : c}</i>`).join("")}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>`; clearTimeout(this.bigT); this.bigT = setTimeout(() => (e.innerHTML = ""), ms); },
  toast(t, col = "#12d8d0") { this.feed(t, col); },
  feed(t, col = "#fff") { const d = document.createElement("div"); d.style.setProperty("--c", col); d.textContent = t; this.E.hFeed.prepend(d); while (this.E.hFeed.children.length > 4) this.E.hFeed.lastChild.remove(); setTimeout(() => d.remove(), 2600); },
  tip(t, ms = 5200) { if (this.tips.some((q) => q.t === t)) return; this.tips.push({ t, ms }); },
  tipNow(t, ms) { this.tips = []; this.tipT = 0; this.tip(t, ms); },
  use(t) { this.set("use", t, (v) => { this.E.hUse.innerHTML = v ? (TOUCH ? `<button>${v}</button>` : `<kbd>${IN.last === "pad" ? "X" : "E"}</kbd>${v}`) : ""; const b = this.E.hUse.querySelector("button"); if (b) b.ontouchstart = (e) => { e.preventDefault(); press("use"); }; }); },
  dry() { this.E.cross.classList.remove("dry"); void this.E.cross.offsetWidth; this.E.cross.classList.add("dry"); if (!S.seen.dry && PL.p) { S.seen.dry = 1; this.tip("Out of paint. Stand or slide on colour to fill up fast."); } },
  mark(kill, crit) { this.markT = kill ? 0.3 : 0.14; this.E.cross.className = "m " + (kill ? "k" : crit ? "c" : ""); },
  from(p) { const d = document.createElement("i"), a = Math.atan2(p.x - PL.p.x, p.z - PL.p.z); d._a = a; this.E.dirs.appendChild(d); setTimeout(() => d.remove(), 900); },
  superOn() { this.big("Super splat", "", "#ff2f92", 1300); },
  boss(c) { this.bossC = c; this.E.hBoss.classList.toggle("on", !!c); if (c) this.E.hBoss.querySelector("b").textContent = c.K.name; this.cur.bh = null; },
  q(q, left) { const e = this.E.hQ; if (!q) { e.classList.remove("on"); return; } e.classList.add("on"); e.style.setProperty("--qc", q.col); e.children[0].textContent = q.name; e.children[1].textContent = q.q; e.children[1].className = q.q.length > 44 ? "sm" : ""; },
  pop(el) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); },

  update(dt) {
    const E = this.E, m = MODE; if (!m) return; this.scoreS = damp(this.scoreS, m.score || 0, 10, dt); if (Math.abs(this.scoreS - (m.score || 0)) < 1) this.scoreS = m.score || 0;
    this.set("sc", m.scoreText ? m.scoreText() : nf(this.scoreS), (v) => (E.hScore.textContent = v));
    this.set("cb", m.mult && m.mult() > 1 ? "x" + m.mult() : "", (v) => { E.hCombo.classList.toggle("on", !!v); if (v) { E.hCombo.firstChild.textContent = v; this.pop(E.hCombo); } }); if (this.cur.cb) E.hCombo.lastChild.firstChild.style.width = clamp((m.comboT || 0) / (m.comboMax || 1)) * 100 + "%";
    this.set("wv", m.label ? m.label() : "", (v) => (E.hWave.innerHTML = v)); const b = m.bar ? m.bar() : null; this.set("bar", b ? Math.round(b[0] * 200) + b[1] : "", () => { E.hBar.hidden = !b; if (b) { E.hBar.firstChild.style.width = clamp(b[0]) * 100 + "%"; E.hBar.lastChild.textContent = b[1]; } });
    if (this.bossC) { const c = this.bossC, f = Math.round(clamp(c.hp / c.max) * 400) / 4; this.set("bh", f, (v) => { const s = E.hBoss.querySelector("span"); s.children[0].style.width = v + "%"; s.children[1].style.width = v + "%"; }); this.set("bs", !!c.shield, (v) => E.hBoss.classList.toggle("sh", v)); }
    const hp = Math.ceil((PL.hp / M.hp) * 100); this.set("hp", hp + "/" + M.hp, () => { E.hp.style.width = hp + "%"; E.hpG.style.width = hp + "%"; E.hHp.textContent = Math.ceil(PL.hp); E.hBL.classList.toggle("low", hp < 35); });
    this.set("bm", PL.bombN + "/" + M.bombs, () => (E.hBombs.innerHTML = Array.from({ length: Math.max(M.bombs, PL.bombN) }, (_, i) => `<i class="${i < PL.bombN ? "on" : ""}"></i>`).join("")));
    this.set("gn", PL.gun + "|" + (PL.guns[1 - PL.gi] || ""), () => { const g = BL[PL.gun], o = PL.guns[1 - PL.gi]; E.hGun.children[0].textContent = g.name; E.hGun.children[0].style.color = g.col; E.hGun.children[1].innerHTML = o ? (TOUCH ? "" : "<kbd>X</kbd>") + esc(BL[o].name) : ""; });
    const su = PL.supT > 0 ? PL.supT / M.superT : PL.sup; this.set("su", Math.round(su * 100), (v) => { E.supArc.style.strokeDashoffset = 170 * (1 - v / 100); E.hSup.classList.toggle("full", v >= 100 && PL.supT <= 0); if (TOUCH) $("tSuper").classList.toggle("full", v >= 100 && PL.supT <= 0); });
    // the crosshair opens up as you fire and shows how much paint is left
    const g = BL[PL.gun], sp = 7 + (g.spread || 0) * 2.6 + PL.kick * 9 + (PL.chg ? (1 - PL.chg) * 14 : 0); this.gap = damp(this.gap || sp, sp, 22, dt); this.chev.forEach((c, i) => (c.style.transform = `rotate(${i * 90}deg) translateY(${-this.gap}px)`)); this.set("ta", Math.round((PL.tank / M.tank) * 60), (v) => E.cross.style.setProperty("--t", v / 60)); this.set("ai", PL.aimT ? 1 : 0, (v) => E.cross.classList.toggle("on", !!v));
    if (this.markT > 0) { this.markT -= dt; if (this.markT <= 0) E.cross.className = PL.aimT ? "on" : ""; }
    for (const d of E.dirs.children) d.style.transform = `rotate(${(-(d._a - PL.yaw) + Math.PI)}rad)`;
    this.tipT = (this.tipT || 0) - dt; if (this.tipT <= 0) { const n = this.tips.shift(); this.set("tp", n ? n.t : "", (v) => { E.hTip.innerHTML = v ? `<div>${v}</div>` : ""; }); this.tipT = n ? n.ms / 1000 : 0.2; }
  },
};
