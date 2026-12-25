/* Splat Attack: wave after wave of gloopy critters. Bring the colour back, and answer questions for the best upgrades. */
"use strict";
const INTRO = { quokka: 1, ibis: 2, toad: 2, magpie: 3, fly: 3, jelly: 4, frilly: 6, drop: 7, wombat: 7, echidna: 8 };
const EVENTS = [
  { id: "bins", name: "Bin night", tx: "The bin chickens smell chips", only: ["ibis"], k: 1.1 }, { id: "flies", name: "Fly season", tx: "Mind your sandwich", only: ["fly"], k: 1.25 }, { id: "moon", name: "Moon day", tx: "Everything feels lighter", grav: 0.5 },
  { id: "rush", name: "Rush hour", tx: "They are in a hurry", sp: 1.35, k: 0.8 }, { id: "gold", name: "Golden hour", tx: "Critters are worth double", gold: 2 }, { id: "toads", name: "Toad chorus", tx: "Listen for the croaks", only: ["toad", "toad", "fly"], k: 1 }, { id: "big", name: "Big ones", tx: "Fewer, but larger", elite: 1, k: 0.6 },
];
const BOSS_ORDER = ["salty", "binking", "bunyip", "frillzilla"];
const GRUMP = [{ hp: 0.72, dmg: 0.5, n: 0.8 }, { hp: 1, dmg: 0.85, n: 1 }, { hp: 1.25, dmg: 1.25, n: 1.25 }];

const SPLAT = {
  id: "splat", drain: true, minions: true,
  start(map) {
    MODE = null; newGame(map); Object.assign(this, { score: 0, wave: 0, st: "wait", t: 1.2, comboN: 0, comboT: 0, comboMax: 4, cleanedN: 0, downs: 0, queue: [], best: S.best["splat-" + map] || 0, map, bloomed: 0, ev: null, bossN: 0, pow: {}, brains: 0, eskyI: -1, T: 0, over: false, boss: null }); MODE = this; S.stats.runs++; const sk = S.skill || 0; this.g = GRUMP[S.set.grump ?? 1]; this.sk = 1 + sk * 0.12;
    PL.onDown = () => this.down(); PL.onFall = () => { PL.reset(W.start[0], W.start[1]); PL.hurt(15); }; track("start", { mode: "splat", map }); MUS.play(map === "gorge" ? "gorge" : W.map.song || "gorge", 0); toPlay(); HUD.big(W.map.name, "", W.map.col, 1700);
    if (!S.seen.start) { HUD.tip(TOUCH ? "Left thumb moves. Right thumb looks and fires." : IN.last === "pad" ? "Left stick moves, right stick looks, RT fires." : "Move with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> and look with the mouse. Click to fire.", 6500); HUD.tip(TOUCH ? "Tap the double arrow to slide. Slide on paint to go fast and fill your tank." : "Press <kbd>Shift</kbd> to slide. Slide on paint to go fast and fill your tank.", 6500); HUD.tip("Splat the critters until the gloop comes off. They cheer right up.", 5500); }
  },
  label() { const n = CR.reduce((s, c) => s + (c.dead ? 0 : 1), 0) + this.queue.length; return this.wave ? `<b>Wave ${this.wave}</b>${this.st === "fight" && !this.boss ? `<span>${n} to go</span>` : ""}` : ""; },
  bar() { return this.boss ? null : [PNT.share(1) / 0.6, "Colour " + Math.min(100, Math.round((PNT.share(1) / 0.6) * 100)) + "%"]; },
  mult() { return (1 + Math.min(4, Math.floor(this.comboN / 6))) * (this.pow.x2 > 0 ? 2 : 1) * (this.ev && this.ev.gold ? 2 : 1); },
  add(n, p) { const v = Math.round(n * this.mult()); this.score += v; if (p) FX.num(_a.copy(p), v, PC.gold, 1); return v; },
  life() { return clamp(PNT.share(1) / 0.55); },
  tune() { const w = this.wave, g = this.g, q = this.sk, late = Math.max(0, w - 10); DF.hp = (1 + (w - 1) * 0.085 + late * late * 0.012) * g.hp * q; DF.dmg = (0.8 + w * 0.028) * g.dmg * q; DF.sp = Math.min(1.4, 0.94 + w * 0.016) * (this.ev && this.ev.sp ? this.ev.sp : 1); DF.tokens = Math.min(6, 2 + Math.floor(w / 3)); DF.wind = Math.max(0.7, 1.25 - w * 0.03); },

  nextWave() {
    this.wave++; const w = this.wave, boss = w % 5 === 0; this.ev = !boss && w > 3 && w % 5 !== 1 && Math.random() < 0.42 ? pick(EVENTS.filter((e) => e !== this.lastEv && (!e.only || e.only.every((k) => INTRO[k] <= w)))) : null; if (this.ev) this.lastEv = this.ev; this.tune(); this.st = "fight"; this.queue = []; this.spT = 0.4; this.hurt0 = 0; PL.v.y = Math.max(PL.v.y, 0); this.grav0 = M.grav; if (this.ev && this.ev.grav) M.grav *= this.ev.grav;
    if (boss) { this.bossN++; const k = BOSS_ORDER[(this.bossN - 1 + (S.stats.runs % 4)) % 4], K = KINDS[k], s = W.openSpot(PL.p.x, PL.p.z, 16, 24) || V(0, 0, 0); DF.hp = (0.62 + this.bossN * 0.42) * this.g.hp * this.sk; const c = new Critter(k, s.x, s.z); c.cd = 2.4; this.boss = c; this.gate = 0.62; HUD.boss(c); HUD.big(K.name, K.title, "#ff3b45", 3000); SFX.play("roar"); PL.shake(0.5); MUS.play("boss", 2); FX.puff(c.p, 20, GLOOP_GLOW, 3, 6); }
    else {
      let b = (5.5 + w * 2.5) * this.g.n * (this.ev && this.ev.k ? this.ev.k : 1); const kinds = this.ev && this.ev.only ? this.ev.only : Object.keys(INTRO).filter((k) => INTRO[k] <= w), nw = Object.keys(INTRO).filter((k) => INTRO[k] === w); for (const k of nw) for (let i = 0; i < (KINDS[k].cost > 3 ? 1 : 2); i++) { this.queue.push({ k }); b -= KINDS[k].cost; }
      let g = 0; while (b > 0 && this.queue.length < 46 && g++ < 200) { const k = pick(kinds), c = KINDS[k].cost; if (c > b + 1.5) continue; if (c > 2.4 && this.queue.filter((q) => q.k === k).length > w / 4) continue; const elite = (this.ev && this.ev.elite) || (w > 6 && Math.random() < 0.05 + w * 0.004); if (k === "fly") for (let i = 0; i < 3; i++) this.queue.push({ k, elite: false }); else this.queue.push({ k, elite }); b -= c * (elite ? 2.2 : 1) * (k === "fly" ? 2.4 : 1); } this.queue = shuffled(this.queue);
      HUD.big(this.ev ? this.ev.name : "Wave " + w, this.ev ? this.ev.tx : nw.length ? "New: " + nw.map((k) => KINDS[k].name).join(" and ") : "", this.ev ? "#ffc814" : "#fff", 2300); SFX.play("wave"); MUS.play(W.map.song || "gorge", Math.min(3, 1 + w * 0.22));
    }
    this.total = this.queue.length; for (const s of EXTRA.sprinks) scene.remove(s.m); EXTRA.sprinks = []; for (let i = 0; i < M.sprinkler; i++) { const s = W.openSpot(PL.p.x, PL.p.z, 5, 14); if (s) EXTRA.addSprink(s); }
    this.brainT = rnd(9, 15); this.brainN = boss ? 0 : w > 2 ? 2 : 1; if (w >= 2 && W.eskies.length && !(EXTRA.esky && EXTRA.esky.st === "shut")) { this.eskyI = (this.eskyI + 1 + rint(0, Math.max(0, W.eskies.length - 2))) % W.eskies.length; EXTRA.openEsky(W.eskies[this.eskyI]); if (!S.seen.esky) { HUD.tip("There is a cool box under the beam of light. Open it for a new blaster.", 6500); S.seen.esky = 1; } }
  },
  spawn() {
    const alive = CR.reduce((s, c) => s + (c.dead ? 0 : 1), 0), cap = Math.min(18, 7 + this.wave) * (GFX.q < 1 ? 0.7 : 1); if (!this.queue.length || alive >= cap) return; const q = this.queue.pop(); let s = null;
    if (q.k === "drop") { s = W.openSpot(PL.p.x + PL.v.x * 0.5, PL.p.z + PL.v.z * 0.5, 1, 6); if (s) return new Critter("drop", s.x, s.z, { elite: q.elite, st: "fall", y: s.y + 19 }); }
    for (let i = 0; i < 6 && !s; i++) { if (Math.random() < 0.6) { const a = pick(W.spawns), d = Math.hypot(a[0] - PL.p.x, a[1] - PL.p.z); if (d > 12 && d < 46) s = W.openSpot(a[0], a[1], 0, 4); } else s = W.openSpot(PL.p.x, PL.p.z, 13, 24); } if (!s) s = W.openSpot(PL.p.x, PL.p.z, 10, 30) || V(0, 0, 0); new Critter(q.k, s.x, s.z, { elite: q.elite });
  },
  update(dt) {
    this.T += dt; if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.comboN = 0; } for (const k in this.pow) if (this.pow[k] > 0) this.pow[k] -= dt; PL.dmgK = this.pow.dmg > 0 ? 2 : 1;
    if (this.st === "wait") { this.t -= dt; if (this.t <= 0) this.nextWave(); return; }
    if (this.st === "clear") { this.t -= dt; if (this.t <= 0) this.reward(); return; } if (this.st !== "fight") return;
    this.spT -= dt; if (this.spT <= 0) { this.spT = Math.max(0.22, 1.15 - this.wave * 0.05) * rnd(0.6, 1.3); this.spawn(); }
    if (this.brainN > 0 && !EXTRA.brain && !EXTRA.ab) { this.brainT -= dt; if (this.brainT <= 0 && CR.length) { this.brainN--; this.brainT = rnd(16, 24); const s = W.openSpot(PL.p.x - Math.sin(PL.yaw) * 8, PL.p.z - Math.cos(PL.yaw) * 8, 2, 7); if (s) { EXTRA.addBrain(s.setY(s.y + 2.1)); if (!S.seen.brain) { S.seen.brain = 1; HUD.tip("A brain bubble. Pop it, then shoot the right answer for a power-up.", 6500); } } } }
    const sh = PNT.share(1) / 0.6; if (sh >= 1 && !this.bloomed) { this.bloomed = 1; HUD.big("Full colour", "+2,000 and a full super", "#76e11e", 2600); this.add(2000 / this.mult()); PL.sup = 1; PL.hp = M.hp; SFX.play("bloom"); for (let i = 0; i < 6; i++) later(i * 0.25, () => FX.confetti(_a.set(PL.p.x + rnd(-8, 8), PL.p.y + 5, PL.p.z + rnd(-8, 8)).clone(), 40, 9)); }
    if (!this.queue.length && !CR.some((c) => !c.dead)) { this.st = "clear"; this.t = this.boss ? 3.4 : 1.7; M.grav = this.grav0; this.ev = null; const bn = 150 + this.wave * 50; this.add(bn / this.mult()); if (!this.boss) HUD.big("Wave clear", "+" + nf(bn), "#76e11e", 1700); SFX.play("waveEnd"); MUS.level(0.8); this.boss = null; }
  },
  cleaned(c, i) {
    this.cleanedN++; S.stats.cleaned++; this.comboN++; this.comboMax = this.comboT = 4.2 * M.combo; if (this.comboN % 6 === 0 && this.comboN <= 24) SFX.play("ready"); this.add(c.K.score * (c.elite ? 3 : 1), _b.set(c.p.x, c.p.y + c.h + 0.5, c.p.z)); if (PL.supT <= 0) { const was = PL.sup; PL.sup = Math.min(1, PL.sup + 0.022 + c.K.cost * 0.008 || 0.3); if (was < 1 && PL.sup >= 1) { SFX.play("ready"); HUD.tip(TOUCH ? "Super splat is ready. Tap the star." : "Super splat is ready. Press <kbd>Q</kbd>.", 4000); } }
    const r = Math.random(), k = M.dropK * (c.elite ? 3 : 1), low = PL.hp < M.hp * 0.45 ? 1.8 : 1; if (c.k !== "fly") { if (r < 0.055 * k * low) EXTRA.drop(c.p, "heart"); else if (r < 0.1 * k) EXTRA.drop(c.p, "paint"); else if (r < 0.14 * k) EXTRA.drop(c.p, "star"); }
    if (c.boss) { GAME.hit = 0.25; HUD.boss(null); HUD.big(c.K.name + " cheers up", "", "#ffc814", 3000); SFX.play("happyboss"); PL.shake(0.8); this.queue = []; for (const q of CR.slice()) if (!q.dead) q.cheer({ by: null }); for (let q = 0; q < 5; q++) { EXTRA.drop(c.p, pick(["heart", "paint", "star"])); later(q * 0.3, () => { FX.confetti(_a.copy(c.p).setY(c.p.y + 4).clone(), 50, 11); PNT.add(c.p.x + rnd(-7, 7), c.p.z + rnd(-7, 7), 3, PC[pick(RAINBOW)]); }); } EXTRA.endBubbles(); GAME.foe = 1; } else if (i.crit || c.elite) GAME.hit = 0.03;
    if (!S.seen.start && this.cleanedN === 4) { S.seen.start = 1; HUD.tip(TOUCH ? "The round bomb button throws a paint bomb." : "Press <kbd>F</kbd> or right-click to throw a paint bomb.", 5000); HUD.tip("Jump, then slide in the air to do a belly flop.", 5000); save(); }
  },
  /* halfway through, a boss blows a bubble that only a right answer can pop */
  bossHit(c) { if (c.hp < c.max * this.gate && !c.shield) { const q = nextQ(true); if (!q) { this.gate = -1; return; } this.gate = this.gate > 0.5 ? 0.3 : -1; c.shield = true; SFX.play("shield"); HUD.big("Bubble shield", "Shoot the right answer to pop it", "#c07bff", 2400); this.bossQ(c, q); } },
  bossQ(c, q) { GAME.foe = 0.22; EXTRA.bubbles(q, { at: this.front(8), T: 18, arm: 1, done: (ok) => { GAME.foe = 1; if (ok) { c.shield = false; c.stun = 3.2; c.go("walk"); c.warn = null; c.lift = 0; c.ghosty = false; this.gift(0.25); HUD.big("Dizzy", "Splat it now", "#ffc814", 1500); FX.burst(_a.copy(c.p).setY(c.p.y + c.h * 0.5).clone(), 40, [PC.violet, PC.pink], { v: 10 }); } else c.reask = 4; } }); },
  bubblesGone() { const c = this.boss; if (c && c.shield && !c.dead) { later(1.6, () => { if (c.shield && !c.dead && MODE === this && !EXTRA.ab) { const q = nextQ(true); if (q) this.bossQ(c, q); else c.shield = false; } }); } },
  /* a clear spot in front of you */
  front(d) { const o = PL.eyeP(V()), f = V(-Math.sin(PL.yaw), 0, -Math.cos(PL.yaw)); let L = Math.min(W.ray(o, f, d + 1) - 1, d); let yaw = PL.yaw; if (L < 5) for (let i = 1; i < 12; i++) { const a = PL.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35, g = V(-Math.sin(a), 0, -Math.cos(a)), l = Math.min(W.ray(o, g, d + 1) - 1, d); if (l > L) { L = l; f.copy(g); yaw = a; } if (L > 5) break; } const p = o.addScaledVector(f, Math.max(3.4, L)); p.y = Math.max(PL.p.y + 1.35, W.ground(p.x, p.z, PL.p.y + 2.5) + 1.3); return p; },
  brain() { const q = nextQ(true); if (!q) return; GAME.foe = 0.1; SFX.play("ask"); EXTRA.bubbles(q, { at: this.front(8.5), T: 16, arm: 0.6, done: (ok) => { GAME.foe = 1; if (ok) this.power(); else if (ok === false) { for (let i = 0; i < 2 + Math.floor(this.wave / 4); i++) { const s = W.openSpot(PL.p.x, PL.p.z, 7, 12); if (s) new Critter("fly", s.x, s.z); } } } }); },
  gift(n) { if (PL.supT <= 0) PL.sup = Math.min(1, PL.sup + n * (1 + 0.5 * M.brain)); if (M.brain) PL.heal(20 * M.brain); this.score += 100 * QLOG.streak; },
  power() {
    this.gift(0.25); const list = [["Double splat", "#ff3b45", () => (this.pow.dmg = 12)], ["Double points", "#ffc814", () => (this.pow.x2 = 14)], ["Colour burst", "#76e11e", () => { for (let r = 2; r < 15; r += 2.6) for (let a = 0, n = Math.round(r * 2); a < n; a++) { const g = (a / n) * TAU, x = PL.p.x + Math.cos(g) * r, z = PL.p.z + Math.sin(g) * r; later(r * 0.035, () => W.inside(x, z) && PNT.add(x, z, 1.8, PC[RAINBOW[Math.floor(r / 2.6 + a / 3) % 7]])); } boom(_b.copy(PL.p).setY(PL.p.y + 0.5).clone(), 9, 45 * M.dmg, PC.lime, { by: PL, knock: 14 }); }], ["Bomb party", "#12d8d0", () => { PL.bombN = M.bombs + 2; }]]; if (PL.hp < M.hp * 0.7) list.push(["Good as new", "#ff2f92", () => (PL.hp = M.hp)], ["Good as new", "#ff2f92", () => (PL.hp = M.hp)]); const p = pick(list); p[2](); HUD.big(p[0], "", p[1], 1600); PL.tank = M.tank;
  },
  eskyAsk(e) { toPanel(); QP.ask({ kicker: "Cool box", title: "Get it right to open the lid", n: 1, done: (r) => { toPlay(); if (r) { this.gift(0.2); EXTRA.roll(); } else { e.st = "gone"; e.t = 0; HUD.feed("The cool box snapped shut", "#ff7a1a"); } } }); },

  clearText(w) { return `Wave ${w} clear`; },
  /* between waves: three questions, then choose a card */
  reward() {
    if (this.st === "cards") return; this.st = "cards"; EXTRA.endBubbles(); toPanel(); const w = this.wave, nxt = () => { hide("cards"); this.st = "wait"; this.t = 1.1; PL.hp = Math.min(M.hp, PL.hp + M.hp * 0.35); toPlay(); };
    QP.ask({ kicker: this.clearText(w), title: "Right answers bring better cards", n: 3, done: (r) => { this.score += r * 250; if (PL.supT <= 0) PL.sup = Math.min(1, PL.sup + r * 0.12); this.choose(2 + Math.min(2, r), r, nxt); } });
  },
  choose(n, luck, nxt) {
    const list = DECK.deal(n, luck); if (!list.length) return nxt(); const e = show("cards", `<div class="cwrap"><h2>Pick a splat card</h2><div class="cards">${list.map((c, i) => DECK.html(c, i)).join("")}</div></div>`); list.forEach((c, i) => setTimeout(() => SFX.play("card", 1, i), 120 + i * 70)); const t0 = performance.now(); let done = false;
    e.querySelectorAll(".card").forEach((b) => (b.onclick = () => { if (done || performance.now() - t0 < 350) return; done = true; const c = list[+b.dataset.i]; DECK.take(c); SFX.play("pickc", 1, c.r); splatEl(b, 22); b.classList.add("got"); setTimeout(nxt, S.set.calm ? 250 : 620); }));
  },
  down() {
    if (this.over) return; GAME.foe = 1; EXTRA.endBubbles(); SFX.play("down"); MUS.level(0.2); this.comboN = 0; const up = (full) => { PL.alive = true; PL.hp = M.hp * (full ? 1 : 0.7); PL.inv = 2.2; PL.tank = M.tank; PL.hurtK = 0; SFX.play("up"); boom(_b.copy(PL.p).setY(PL.p.y + 0.5).clone(), 9, 55 * M.dmg, PC.pink, { by: PL, knock: 16, pal: RAINBOW.map((k) => PC[k]) }); MUS.level(Math.min(3, 1 + this.wave * 0.2)); };
    if (M.lives > 0) { M.lives--; later(0.9, () => { up(true); HUD.big("Second wind", "", "#ff2f92", 1500); }); return; }
    this.downs++; const need = Math.min(3, this.downs); if (this.downs > 3) return later(1.2, () => this.end()); later(1.1, () => { if (MODE !== this) return; toPanel(); QP.ask({ kicker: "You got gloop on your goggles", title: need === 1 ? "Get one right to wipe it off" : `Get ${need} right to wipe it off`, n: need + 1, need, done: (r) => { toPlay(); if (r >= need) { up(); } else this.end(); } }); });
  },
  quit() { this.end(true); },
  end() {
    if (this.over) return; this.over = true; GAME.state = "over"; ctl(false); hide("qp"); HUD.on(false); MUS.play("menu", 0.6); const k = "splat-" + this.map, sc = Math.round(this.score), rec = sc > (S.best[k] || 0); if (rec) S.best[k] = sc; S.best["wave-" + this.map] = Math.max(S.best["wave-" + this.map] || 0, this.wave); const w = this.wave; S.skill = clamp((S.skill || 0) + (w <= 3 ? -0.4 : w >= 11 ? 0.35 : w >= 7 ? 0.15 : -0.05), -2.5, 2.5); save(); SFX.play(rec ? "best" : "over"); track("finish", { mode: "splat", wave: w, score: sc });
    UI.results({ title: rec ? "New best score" : w >= 10 ? "What a mess" : "Good splatting", score: sc, best: rec ? null : S.best[k], stats: [["Wave", w], ["Critters cleaned", this.cleanedN], ["Colour back", Math.min(100, Math.round((PNT.share(1) / 0.6) * 100)) + "%"], ["Questions right", QLOG.right + " of " + QLOG.asked]], again: () => SPLAT.start(this.map) });
  },
};
