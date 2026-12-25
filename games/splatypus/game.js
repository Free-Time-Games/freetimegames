/* Splatypus game loop: runs each frame, starts and stops games, pausing, and the things every kind of game shares
   (goodies to pick up, answer bubbles, eskies, sprinklers and the cockatoo). */
"use strict";
const GAME = { state: "menu", t: 0, hit: 0, slow: 1, foe: 1, last: 0, cam: null, raf: 0 };
const ctl = (on) => { IN.active = on; dropKeys(); if (on) grabMouse(); else freeMouse(); };

function frame(now) {
  requestAnimationFrame(frame); const ms = Math.min(400, now - GAME.last); GAME.last = now; if (ms <= 0) return; step(ms / 1000, now, ms);
}
function step(real, now, ms) {
  let dt = Math.min(real, 0.05); GAME.t += dt; const st = GAME.state; U.uT.value += dt;
  if (st === "play") {
    readInput(dt); if (GAME.hit > 0) { GAME.hit -= dt; dt *= 0.08; } dt *= GAME.slow; const n = dt > 0.026 ? 2 : 1; for (let i = 0; i < n; i++) world(dt / n, i === 0); GFX.watch(ms, now);
  } else if (st === "panel" || st === "over") { idle(dt * 0.12); }
  if (st === "menu") { if (window.MENU) MENU.update(dt); } else { VM.update(dt); HUD.update(dt); }
  FX.update(st === "play" ? dt : dt * (st === "menu" ? 1 : 0.3)); if (MODE && MODE.draw) MODE.draw(dt); PNT.flush();
  const life = MODE && MODE.life ? MODE.life() : MODE || !window.MENU ? clamp(PNT.share(1) * 2.1 + PNT.share(2) * 2.1) : MENU.life; U.uSkyLife.value = damp(U.uSkyLife.value, life, 1.2, dt || 0.016); POST.u.slow.value = damp(POST.u.slow.value, st === "panel" ? 0.8 : GAME.foe < 0.9 ? 0.55 : 0, 6, real); POST.u.time.value = GAME.t % 100;
  aimSun(camera.position, 34); W.update(st === "play" ? dt : dt * 0.6, U.uT.value); viewCam.quaternion.copy(camera.quaternion); VM.root.quaternion.copy(camera.quaternion); FX.flush();
  POST.render(scene, camera, st === "menu" || (MODE && MODE.noGun) || !PL.alive ? null : viewScene, viewCam);
}
/* one slice of the world moving */
function world(dt) {
  if (MODE && MODE.update) MODE.update(dt); PL.update(dt); const f = dt * GAME.foe; updateCritters(f, U.uT.value); updateShots(dt); EXTRA.update(dt); W.floodT = (W.floodT || 0) - dt; if (W.nav && W.floodT < 0) { W.floodT = 0.28; W.flood(PL.p.x, PL.p.z); }
}
function idle(dt) { if (GAME.state === "panel") updateCritters(0, U.uT.value); else updateCritters(dt * 6, U.uT.value); EXTRA.draw(0); }

/* ---------- stopping and starting ---------- */
function toPanel() { GAME.state = "panel"; ctl(false); }
function toPlay() { GAME.state = "play"; GAME.last = performance.now(); ctl(true); GFX.calm = 0; }
function pauseGame() {
  if (GAME.state !== "play") return; toPanel(); GAME.paused = true; MUS.dream(true); const e = show("pause", `<div class="panel small"><h2>Paused</h2><div class="stack"><button class="btn go" data-a="go">Keep playing</button><button class="btn" data-a="set">Settings</button><button class="btn" data-a="how">How to play</button><button class="btn" data-a="end">${MODE && MODE.id === "splat" ? "End this game" : "Back to the menu"}</button></div>${DECK.list ? DECK.list() : ""}</div>`);
  e.onclick = (ev) => { const b = ev.target.closest("[data-a]"); if (!b) return; SFX.play("click"); const a = b.dataset.a; if (a === "go") resumeGame(); if (a === "set") UI.settings(); if (a === "how") UI.how(); if (a === "end") { hide("pause"); GAME.paused = false; MUS.dream(false); if (MODE && MODE.quit) MODE.quit(); else quitGame(); } };
}
function resumeGame() { hide("pause"); hide("set"); hide("how"); GAME.paused = false; MUS.dream(false); toPlay(); }
IN.onUnlock = () => { if (GAME.state === "play") pauseGame(); }; IN.onPause = () => (GAME.state === "play" ? pauseGame() : GAME.paused && resumeGame());
document.addEventListener("visibilitychange", () => { if (document.hidden && GAME.state === "play" && !(MODE && MODE.net)) pauseGame(); });
addEventListener("keydown", (e) => {
  if (QP.key(e)) { e.preventDefault(); return; } if (e.repeat) return;
  if (e.key === "Escape" || e.key === "p" || e.key === "P") { if (GAME.state === "play" && !document.pointerLockElement) pauseGame(); else if (GAME.state === "play" && e.key !== "Escape") pauseGame(); else if (GAME.paused && performance.now() - (GAME.pz || 0) > 200) { if (OPEN.set || OPEN.how) { hide("set"); hide("how"); } else resumeGame(); } else if (window.UI && UI.esc) UI.esc(); }
  if (OPEN.cards) { const n = +e.key; if (n >= 1 && n <= 6) { const b = OPEN.cards.querySelector(`.card[data-i="${n - 1}"]`); if (b) b.click(); } }
});

/* a fresh game: resets everything, loads the arena and shows the overlay */
function newGame(map, o = {}) {
  clearCritters(); EXTRA.clear(); M = Object.assign({}, MOD0); DECK.reset(); QLOG.reset(); FX.clearWalls(); if (map && (!W.map || W.map.id !== map || o.fresh || W.dirty)) loadArena(map); else if (W.map) { const s = Math.max(W.a, W.b) + 10; PNT.reset(-s, -s, s * 2, (x, z) => { const k = W.cell(x, z); return k >= 0 && W.nav.ok[k] && W.h(x, z) > W.water; }); } W.dirty = false;
  const st = W.start; PL.guns = ["squirt", null]; PL.gi = 0; PL.hp = M.hp; PL.tank = M.tank; PL.bombN = M.bombs; PL.bombT = 0; PL.sup = 0; PL.shieldOn = false; PL.pcol = null; PL.pt = 1; PL.team = 1; PL.takeK = 1; PL.dmgK = 1; PL.onDown = PL.onFall = PL.onFlop = null; PL.painted = () => {}; PL.reset(st[0], st[1], st[2] || 0); Object.assign(DF, { hp: 1, sp: 1, dmg: 1, tokens: 3, wind: 1 }); GAME.foe = GAME.slow = 1; GAME.hit = 0; HUD.scoreS = 0; HUD.on(true); GAME.paused = false;
}
function quitGame() { MODE = null; clearCritters(); EXTRA.clear(); HUD.on(false); ctl(false); GAME.state = "menu"; if (window.UI) UI.home(); }

/* ---------- goodies, answer bubbles and helpers ---------- */
const labelTex = (text, o = {}) => { // words on a bubble
  const c = document.createElement("canvas"), g = c.getContext("2d"), w = (c.width = 512), h = (c.height = 512); let fs = 170; const f = () => (g.font = `${fs}px "Bagel Fat One","Nunito",sans-serif`); f(); const words = String(text).split(" "); let lines;
  const wrap = () => { lines = []; let l = ""; for (const q of words) { const t = l ? l + " " + q : q; if (l && g.measureText(t).width > 400) { lines.push(l); l = q; } else l = t; } lines.push(l); }; for (;;) { f(); wrap(); if ((Math.max(...lines.map((l) => g.measureText(l).width)) <= 420 && lines.length * fs * 1.02 < 340) || fs < 42) break; fs -= 6; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; lines.forEach((l, i) => { const y = h / 2 + (i - (lines.length - 1) / 2) * fs * 1.02 + fs * 0.04; g.lineWidth = fs * 0.26; g.strokeStyle = o.ink || "#231046"; g.strokeText(l, w / 2, y); g.fillStyle = o.fill || "#fff"; g.fillText(l, w / 2, y); }); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
};
const EXTRA = {
  goodies: [], ab: null, brain: null, esky: null, sprinks: [], birdT: 0, stormT: 0, t: 0,
  clear() { this.goodies.length = 0; this.endBubbles(); if (this.brain) { const k = TG.indexOf(this.brain); if (k >= 0) TG.splice(k, 1); this.brain = null; } this.closeEsky(); this.sprinks.forEach((s) => scene.remove(s.m)); this.sprinks = []; if (this.bird) this.bird.visible = false; },

  /* goodies drop from critters: hearts, paint, stars and gold */
  drop(p, k) { this.goodies.push({ p: V(p.x, p.y + 0.6, p.z), v: V(rnd(-2, 2), 5, rnd(-2, 2)), k, t: 0 }); },
  goody(k) { const n = { heart: ["+30 health", PC.pink], paint: ["Full tank", PC.aqua], star: ["Super charge", PC.gold], bomb: ["+1 bomb", PC.lime] }[k]; if (k === "heart") PL.heal(30); if (k === "paint") { PL.tank = M.tank; PL.bombN = Math.min(M.bombs, PL.bombN + 1); } if (k === "star" && PL.supT <= 0) PL.sup = Math.min(1, PL.sup + 0.18); if (k === "bomb") PL.bombN = Math.min(M.bombs + 1, PL.bombN + 1); HUD.feed(n[0], "#" + n[1].clone().convertLinearToGamma(2.2).getHexString()); SFX.play("coin", 1, 4); FX.spark(PL.eyeP(_a).clone().addScaledVector(PL.dir(_b), 1), 8, n[1], { v: 2, s: 0.12, k: 5 }); },

  /* answer bubbles: shoot the right one */
  bubbles(q, o) { // o: { at (centre), done(ok), T, r, row }
    this.endBubbles(); const n = q.opts.length, list = [], c = o.at, yaw = o.yaw ?? Math.atan2(PL.p.x - c.x, PL.p.z - c.z), R0 = o.r || 1.15, gap = R0 * 2.5; q.opts.forEach((t, i) => { const k = i - (n - 1) / 2, two = n > 3 && !o.row, x = two ? ((i % 2) - 0.5) * gap * 1.12 : k * gap, y = two ? (i < 2 ? gap * 0.92 : 0) : -Math.abs(k) * 0.12; const tex = labelTex(t), m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 40; scene.add(m); const b = { p: V(c.x + Math.cos(yaw) * x, 0, c.z - Math.sin(yaw) * x), cy: c.y + y, r: R0 * 0.95, h: R0 * 1.9, team: 2, quiz: true, noBoom: true, dead: false, i, t, m, R: R0, s: 0, ph: rnd(9), col: PC[RAINBOW[(i * 2 + 1) % 7]], hit: (d, inf) => { if (inf.by === PL && this.ab && this.ab.arm <= 0 && !this.ab.over) this.answer(b); } }; list.push(b); TG.push(b); }); this.ab = { q, list, o, t: 0, arm: o.arm ?? 0.7, T: o.T || 16, t0: performance.now(), over: 0 }; HUD.q(q); SFX.play("ask"); },
  answer(b) { const a = this.ab, ok = b.t === a.q.a; a.over = 0.001; a.ok = ok; markQ(a.q, ok, performance.now() - a.t0, b.t); const c = V(b.p.x, b.cy, b.p.z); FX.burst(c, 26, [b.col, PC.gold, PC.pink], { v: 7 }); b.gone = true; if (ok) { SFX.play("right", 1, Math.min(5, QLOG.streak)); FX.confetti(c, 40, 8); } else { SFX.play("wrong"); HUD.q(Object.assign({}, a.q, { q: a.q.q + "  " + a.q.a })); } for (const q of a.list) q.good = q.t === a.q.a; a.o.done(ok, b); },
  endBubbles() { if (!this.ab) return; for (const b of this.ab.list) { const k = TG.indexOf(b); if (k >= 0) TG.splice(k, 1); scene.remove(b.m); b.m.material.map.dispose(); b.m.material.dispose(); b.m.geometry.dispose(); } this.ab = null; HUD.q(null); },

  /* the floating brain bubble you can choose to pop */
  addBrain(p) { const b = { p: p.clone(), base: p.y, r: 0.75, h: 1.5, team: 2, noBoom: true, dead: false, t: 0, hit: (d, i) => { if (i.by !== PL || b.dead) return; b.dead = true; const k = TG.indexOf(b); if (k >= 0) TG.splice(k, 1); this.brain = null; FX.burst(V(b.p.x, b.p.y + 0.75, b.p.z), 24, [PC.pink, PC.gold, PC.aqua], { v: 6 }); MODE.brain(b); } }; TG.push(b); this.brain = b; SFX.at("ready", p, 1.4); },

  /* the esky: answer a question to see which blaster is inside */
  openEsky(s) {
    this.closeEsky(); if (!this.eskyG) { const b = new Geo(), o = { gloss: 0.45 }; b.add(P.rbox(1.5, 0.75, 0.95, 0.1), "#ff3b45", T(0, 0.42, 0), o); b.add(P.rbox(1.54, 0.12, 0.99, 0.05), "#ffffff", T(0, 0.72, 0), o); b.add(P.rbox(0.5, 0.3, 0.06, 0.03), "#ffffff", T(0, 0.42, 0.48), o); for (const x of [-1, 1]) b.add(P.arc(0.14, Math.PI, 12), "#ffffff", T(x * 0.77, 0.5, 0, 0, Math.PI / 2, Math.PI, 0.18), o); const l = new Geo(); l.add(P.rbox(1.58, 0.24, 1.02, 0.1), "#ffffff", T(0, 0.1, 0.5), o); l.add(P.rbox(0.7, 0.08, 0.5, 0.04), "#12d8d0", T(0, 0.24, 0.5), o); this.eskyG = [b.done(), l.done()]; }
    const y = s.y ?? W.h(s.x, s.z), g = new THREE.Group(), box = new THREE.Mesh(this.eskyG[0], MAT.plain), lid = new THREE.Mesh(this.eskyG[1], MAT.plain); box.castShadow = lid.castShadow = true; lid.position.set(0, 0.78, -0.5); g.add(box, lid); g.position.set(s.x, y, s.z); g.rotation.y = s.yaw || 0; scene.add(g); this.esky = { g, lid, p: V(s.x, y, s.z), yaw: s.yaw || 0, st: "shut", t: 0, wall: W.box(s.x, s.z, y - 0.5, y + 0.95, 1.5, 0.95, s.yaw || 0) };
  },
  closeEsky() { const e = this.esky; if (!e) return; scene.remove(e.g); W.drop(e.wall); if (e.gun) scene.remove(e.gun); this.esky = null; },
  roll() { const e = this.esky; e.st = "roll"; e.t = 0; e.ids = BL_IDS.filter((i) => !PL.guns.includes(i)); e.pick = pick(e.ids.filter((i) => i !== e.last && i !== "squirt")); SFX.play("esky"); },
  eskyUp(dt) {
    const e = this.esky; if (!e) return; e.t += dt; const near = Math.hypot(PL.p.x - e.p.x, PL.p.z - e.p.z) < 2.6 && Math.abs(PL.p.y - e.p.y) < 1.8 && PL.alive; let msg = ""; const c = _a.set(e.p.x, e.p.y + 1.5, e.p.z);
    e.lid.rotation.x = damp(e.lid.rotation.x, e.st === "shut" ? Math.sin(U.uT.value * 3) * 0.03 - 0.03 : -1.9, 8, dt);
    if (e.st === "shut") { FX.beam(c, _b.set(e.p.x, e.p.y + 15, e.p.z), 0.5 + Math.sin(U.uT.value * 2) * 0.1, PC.gold, 0.35); if (near) { msg = "Open the cool box"; if (took("use")) MODE.eskyAsk(e); } }
    else if (e.st === "roll") { const i = Math.floor(e.t * (e.t < 0.8 ? 14 : 7)) % e.ids.length, id = e.t > 1.35 ? e.pick : e.ids[i]; if (e.sh !== id) { e.sh = id; if (e.gun) scene.remove(e.gun); e.gun = new THREE.Mesh(GUNS.make(id).geo, MAT.plain); e.gun.scale.setScalar(1.7); scene.add(e.gun); } if (e.t > 1.4) { e.st = "wait"; e.t = 0; SFX.play("pickc", 1, 2); FX.confetti(c.clone(), 24, 6); } }
    else if (e.st === "wait") { if (near) { const free = PL.guns.includes(null); msg = free ? "Take the " + BL[e.pick].name : `Swap your ${BL[PL.gun].name} for the ${BL[e.pick].name}`; if (free || took("use")) { PL.guns1(e.pick); SFX.play("swap"); HUD.feed(BL[e.pick].name + ": " + BL[e.pick].tip.toLowerCase(), BL[e.pick].col); e.st = "gone"; e.t = 0; scene.remove(e.gun); e.gun = null; msg = ""; } } if (e.t > 22) { e.st = "gone"; e.t = 0; if (e.gun) scene.remove(e.gun); e.gun = null; } }
    else if (e.t > 1.6) { FX.puff(c, 8, PC.aqua, 0.8, 3); this.closeEsky(); }
    if (e.gun) { e.gun.position.set(e.p.x, e.p.y + 1.55 + Math.sin(U.uT.value * 2.4) * 0.08, e.p.z); e.gun.rotation.set(0.15, U.uT.value * (e.st === "roll" ? 9 : 1.6), 0); FX.glow(e.gun.position, 1.6, PC.gold, 0.35); }
    HUD.use(msg);
  },

  /* sprinklers and the cockatoo */
  addSprink(s) { if (!this.sprG) { const b = new Geo(), o = { gloss: 0.5 }; b.add(P.cyl(1, 1, 14), "#12d8d0", T(0, 0.12, 0, 0, 0, 0, 0.42, 0.24, 0.42), o); b.add(P.cyl(1, 1, 10), "#ffffff", T(0, 0.45, 0, 0, 0, 0, 0.1, 0.5, 0.1), o); b.add(P.rbox(1.1, 0.12, 0.14, 0.05), "#ff2f92", T(0, 0.74, 0), o); for (const x of [-1, 1]) b.add(P.cone(8), "#ffc814", T(x * 0.6, 0.76, 0, 0, 0, x * -1.1, 0.09, 0.22, 0.09), o); this.sprG = b.done(); } const m = new THREE.Mesh(this.sprG, MAT.plain); m.castShadow = true; m.position.copy(s); scene.add(m); this.sprinks.push({ m, p: s.clone(), t: 0, a: 0 }); },
  birdUp(dt) {
    if (!M.buddy) return; if (!this.bird) { const b = new Geo(), w = "#ffffff", o = { gloss: 0.2 }; b.add(P.ball(1), w, T(0, 0, 0, 0.3, 0, 0, 0.17, 0.17, 0.28), o); b.add(P.ball(0.9), w, T(0, 0.17, 0.2, 0, 0, 0, 0.14, 0.14, 0.15), o); for (let i = 0; i < 4; i++) b.add(P.cone(5), "#ffd23c", T(0, 0.33 - i * 0.02, 0.16 - i * 0.05, -0.5 - i * 0.3, 0, 0, 0.03, 0.2, 0.04), o); b.add(P.cone(7), "#3a3340", T(0, 0.14, 0.36, 2.1, 0, 0, 0.06, 0.15, 0.06), o); for (const s of [-1, 1]) b.add(P.ball(0.6), "#1a1026", T(s * 0.1, 0.2, 0.28, 0, 0, 0, 0.03), { gloss: 1 }); const wg = new Geo(); wg.add(P.ball(0.9), w, T(-0.3, 0, -0.03, 0, 0.2, 0, 0.33, 0.035, 0.17), o); const G = (this.bird = new THREE.Group()), wm = wg.done(); G.add(new THREE.Mesh(b.done(), MAT.plain)); this.bw = [-1, 1].map((s) => { const q = new THREE.Mesh(wm, MAT.plain); q.position.set(s * 0.1, 0.05, 0); q.rotation.y = s > 0 ? Math.PI : 0; G.add(q); return q; }); G.children.forEach((c) => (c.castShadow = true)); scene.add(G); }
    const G = this.bird, t = U.uT.value; if (!G.visible) { G.visible = true; G.position.copy(PL.p).y += 4; } const tx = PL.p.x + Math.sin(PL.yaw + 1.1) * -2.4, tz = PL.p.z + Math.cos(PL.yaw + 1.1) * -2.4; G.position.x = damp(G.position.x, tx + Math.sin(t) * 0.6, 3, dt); G.position.z = damp(G.position.z, tz, 3, dt); G.position.y = damp(G.position.y, PL.p.y + 2.7 + Math.sin(t * 2) * 0.2, 4, dt); const f = Math.sin(t * 15) * 0.7; this.bw[0].rotation.z = -f; this.bw[1].rotation.z = -f;
    this.birdT -= dt; let b = null, bd = 24; for (const c of CR) if (!c.dead && !c.shield) { const d = c.p.distanceTo(G.position); if (d < bd) { bd = d; b = c; } } G.rotation.y = b ? Math.atan2(b.p.x - G.position.x, b.p.z - G.position.z) : PL.yaw + Math.PI; if (b && this.birdT <= 0) { this.birdT = 1.15 / M.buddy; const v = V(b.p.x - G.position.x, b.p.y + b.h * 0.6 - G.position.y, b.p.z - G.position.z).normalize().multiplyScalar(30); shoot({ p: G.position.clone(), v, r: 0.14, dmg: 13 * M.dmg, col: PC.gold, splat: 0.9, team: 1, by: PL, life: 1.6, home: 4, tgt: b, src: "bird", knock: 2 }); SFX.at("squirt", G.position, 0.35); }
  },
  update(dt) {
    this.t += dt; if (this.esky) this.eskyUp(dt); this.birdUp(dt);
    for (const s of this.sprinks) { s.a += dt * 4.4; s.m.rotation.y = s.a; s.t -= dt; if (s.t < 0) { s.t = 0.13; for (const k of [0, Math.PI]) { const a = s.a + k, v = 6 + Math.random() * 4; shoot({ p: V(s.p.x + Math.cos(a) * 0.65, s.p.y + 0.8, s.p.z - Math.sin(a) * 0.65), v: V(Math.cos(a) * v, 6.5, -Math.sin(a) * v), g: 15, r: 0.13, dmg: 7 * M.dmg, col: PC[RAINBOW[Math.floor(s.a * 2) % 7]], splat: 1, team: 1, by: PL, life: 2, src: "sprink", knock: 1 }); } } }
    if (M.storm) { this.stormT -= dt; if (this.stormT < 0) { const l = CR.filter((c) => !c.dead); this.stormT = l.length ? 5 / M.storm : 0.5; for (const c of shuffled(l).slice(0, 3 + M.storm)) shoot({ p: V(c.p.x + rnd(-1, 1), c.p.y + 17, c.p.z + rnd(-1, 1)), v: V(0, -21, 0), g: 6, r: 0.3, dmg: 30 * M.dmg, boom: 2.2, col: PC[pick(RAINBOW)], team: 1, by: PL, life: 2, src: "storm", knock: 5 }); } }
    this.draw(dt);
  },
  draw(dt) {
    const t = U.uT.value;
    for (let i = this.goodies.length - 1; i >= 0; i--) { const g = this.goodies[i]; g.t += dt; const h = W.ground(g.p.x, g.p.z, g.p.y + 0.5) + 0.55; g.v.y -= 16 * dt; g.p.addScaledVector(g.v, dt); if (g.p.y < h) { g.p.y = h; g.v.set(0, 0, 0); } const d = g.p.distanceTo(_a.copy(PL.p).setY(PL.p.y + 0.7)); if (PL.alive && g.t > 0.35 && dt > 0) { if (d < 3.4 * M.magnet) { _b.copy(_a).sub(g.p).normalize(); g.p.addScaledVector(_b, dt * (15 - d)); } if (d < 0.9) { this.goody(g.k); this.goodies.splice(i, 1); continue; } } if (g.t > 16) { this.goodies.splice(i, 1); continue; } const c = { heart: PC.pink, paint: PC.aqua, star: PC.gold, bomb: PC.lime }[g.k], k = { heart: 6, paint: 0, star: 5, bomb: 0 }[g.k], y = g.p.y + Math.sin(t * 4 + i) * 0.1, bl = g.t > 12 && Math.sin(g.t * 14) > 0.3 ? 0.4 : 1; FX.sprite(g.p.x, y, g.p.z, 0.36, 0, 0, 0, 3, c.r, c.g, c.b, bl); FX.sprite(g.p.x, y, g.p.z, k ? 0.24 : 0.19, 0, 0, 0, k, c.r, c.g, c.b, bl); FX.glow(g.p, 0.7, c, 0.28); }
    const b = this.brain; if (b) { b.t += dt; b.p.x += Math.sin(t * 0.7) * dt * 0.8; b.p.z += Math.cos(t * 0.5) * dt * 0.8; W.keepIn(b.p, 4); b.p.y = b.base + Math.sin(t * 1.6) * 0.3; const y = b.p.y + 0.75, s = 0.95 + Math.sin(t * 5) * 0.05; FX.sprite(b.p.x, y, b.p.z, s, 0, 0, 0, 3, 1, 0.7, 1, 1); FX.glow(_a.set(b.p.x, y, b.p.z), 1.7, PC.pink, 0.4); for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.4; FX.sprite(b.p.x + Math.cos(a) * 0.27, y + 0.03 + Math.sin(i * 2.1) * 0.17, b.p.z + Math.sin(a) * 0.27, 0.27, 0, 0, 0, 0, 1, 0.28, 0.5, 1); } if (Math.random() < dt * 6) FX.spark(_a, 1, PC.gold, { v: 2, s: 0.14, k: 5 }); FX.beam(_a.set(b.p.x, y + 1, b.p.z), _b.set(b.p.x, y + 14, b.p.z), 0.25, PC.pink, 0.3); }
    const A = this.ab; if (!A) return; A.t += dt; if (A.arm > 0) A.arm -= dt; if (!A.over && A.t > A.T) { A.over = 0.001; HUD.q(null); A.o.done(null); } if (A.over) A.over += dt;
    for (const q of A.list) { const want = q.gone ? 0 : A.over ? (q.good ? 1.25 : 0) : 1; q.s = damp(q.s, want, q.gone ? 30 : 8, dt || 0.016); q.p.y = q.cy - q.R * 0.95 + Math.sin(t * 1.8 + q.ph) * 0.09; const y = q.cy + Math.sin(t * 1.8 + q.ph) * 0.09, R0 = q.R * q.s; if (q.s < 0.03) { q.m.visible = false; if (!q.dead && A.over) q.dead = true; continue; } const aim = PL.aimT === q && !A.over; FX.sprite(q.p.x, y, q.p.z, R0 * (aim ? 1.1 : 1), 0, 0, 0, 3, q.col.r, q.col.g, q.col.b, 1); FX.glow(_a.set(q.p.x, y, q.p.z), R0 * 1.5, q.col, A.over && q.good ? 0.7 : aim ? 0.35 : 0.14); q.m.visible = true; q.m.position.set(q.p.x, y, q.p.z); q.m.quaternion.copy(camera.quaternion); q.m.scale.setScalar(R0); }
    if (A.over > (A.o.hold ?? (A.ok ? 0.7 : 2.4))) { this.endBubbles(); if (MODE && MODE.bubblesGone) MODE.bubblesGone(); }
  },
};
