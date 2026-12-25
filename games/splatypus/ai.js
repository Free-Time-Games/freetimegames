/* Splatypus critter brains: what each kind does, moment to moment. Every attack gives a clear warning first
   (a wind-up, a flash of the eyes, or a circle on the ground), and only a few critters may attack at once. */
"use strict";
const CR = [];                                             // every critter in the arena
const DF = { hp: 1, sp: 1, dmg: 1, tokens: 3, wind: 1 };   // how hard things are right now
const WAVES = [];                                          // shock waves to jump over
const _w = V(), _x = V(), _y = V();

class Critter {
  constructor(k, x, z, o = {}) {
    const K = KINDS[k]; this.k = k; this.K = K; this.p = V(x, o.y ?? W.ground(x, z, 99), z); this.v = V(); this.yaw = Math.atan2(PL.p.x - x, PL.p.z - z); this.size = (o.size || 1) * (o.elite ? 1.35 : 1); this.r = K.r * this.size; this.h = K.h * this.size; this.max = this.hp = K.hp * DF.hp * (o.elite ? 3 : 1) * (o.hpK || 1); this.team = 2; this.elite = !!o.elite; this.boss = !!K.boss;
    this.st = o.st || "spawn"; this.t = 0; this.cd = rnd(0.4, 1.6); this.grow = 0.01; this.ph = rnd(9); this.sd = rnd(9); this.sq = 0; this.sqv = 0; this.pc = PC.pink; this.paint = 0; this.flash = 0; this.clean = 0; this.hop = this.walk = this.wind = this.lunge = this.open = this.roll = this.stun = 0; this.lift = 0; this.slow = 0; this.dead = false; this.g = K.fly ? 0 : 22; this.side = Math.random() < 0.5 ? -1 : 1; this.path = 99; this.wayT = 0; this.dir = V(0, 0, 1); this.dmgK = o.elite ? 1.3 : 1; this.shield = false;
    if (this.st === "spawn") { FX.burst(_a.copy(this.p), 10, GLOOP, { v: 5, s: 0.12, land: false }); SFX.at("spawn", this.p, 0.6); }
    CR.push(this); TG.push(this);
  }
  go(st) { this.st = st; this.t = 0; }
  /* walk towards the player around obstacles */
  steer(sp, dt, dir) {
    this.wayT -= dt; if (dir) this.dir.copy(dir); else if (this.wayT <= 0) { this.wayT = 0.12 + Math.random() * 0.08; const d = Math.hypot(PL.p.x - this.p.x, PL.p.z - this.p.z); if (this.K.fly || this.boss && !W.nav || d < 2.2) { this.path = d; _w.set(PL.p.x - this.p.x, 0, PL.p.z - this.p.z).multiplyScalar(1 / (d || 1)); } else { this.path = W.way(this.p.x, this.p.z, _w); if (_w.y > this.p.y + 0.7 && this.g && this.p.y - W.ground(this.p.x, this.p.z, this.p.y + 0.3) < 0.1) { this.v.y = Math.sqrt(2 * this.g * (_w.y - this.p.y + 0.6)); } _w.y = 0; } this.dir.copy(_w); }
    // keep some space from each other
    let ax = 0, az = 0; for (const o of CR) { if (o === this || o.dead) continue; const dx = this.p.x - o.p.x, dz = this.p.z - o.p.z, r = (this.r + o.r) * 1.15, d2 = dx * dx + dz * dz; if (d2 < r * r && d2 > 0.0001) { const d = Math.sqrt(d2); ax += (dx / d) * (1 - d / r); az += (dz / d) * (1 - d / r); } }
    const s = sp * DF.sp * (this.slow > 0 ? 0.5 : 1), wx = this.dir.x + ax * 1.6, wz = this.dir.z + az * 1.6, l = Math.hypot(wx, wz) || 1; this.v.x = damp(this.v.x, (wx / l) * s, 7, dt); this.v.z = damp(this.v.z, (wz / l) * s, 7, dt); this.walk = damp(this.walk, clamp(Math.hypot(this.v.x, this.v.z) / (sp * 0.8 + 0.1)), 8, dt); this.ph += dt * (3 + Math.hypot(this.v.x, this.v.z) * 1.9 / Math.sqrt(this.size));
  }
  stop(dt, k = 9) { this.v.x = damp(this.v.x, 0, k, dt); this.v.z = damp(this.v.z, 0, k, dt); this.walk = damp(this.walk, 0, 9, dt); }
  face(x, z, dt, k = 8) { this.yaw += wrapA(Math.atan2(x - this.p.x, z - this.p.z) - this.yaw) * (1 - Math.exp(-k * dt)); }
  dist() { return Math.hypot(PL.p.x - this.p.x, PL.p.z - this.p.z); }
  sees() { return W.sees(_x.set(this.p.x, this.p.y + this.h * 0.7, this.p.z), _y.set(PL.p.x, PL.p.y + 1, PL.p.z)); }
  token() { let n = 0; for (const c of CR) if (c.busy && c !== this && !c.boss) n++; return n < DF.tokens && PL.alive; }
  bite(d, r) { if (!PL.alive || this.bit > 0) return false; const dy = PL.p.y - this.p.y; if (this.dist() < r + PL.r && dy < this.h + 0.3 && dy > -1.7) { if (PL.hurt(d * DF.dmg * this.dmgK, this.p)) { _w.set(PL.p.x - this.p.x, 0, PL.p.z - this.p.z).normalize(); PL.v.x += _w.x * d * 0.35; PL.v.z += _w.z * d * 0.35; } this.bit = 0.7; return true; } return false; }
  spit(o = {}) { // a lob of gloop that lands near you
    const from = V(this.p.x + Math.sin(this.yaw) * this.r, this.p.y + (o.y ?? this.h * 0.7), this.p.z + Math.cos(this.yaw) * this.r), to = o.to || _x.set(PL.p.x + PL.v.x * 0.35, PL.p.y + 0.8, PL.p.z + PL.v.z * 0.35), sp = o.sp || 13, g = o.g ?? 11, d = Math.hypot(to.x - from.x, to.z - from.z), t = Math.max(0.25, d / sp); return shoot({ p: from, v: V((to.x - from.x) / t + rnd(-1, 1) * (o.spr || 0), (to.y - from.y) / t + 0.5 * g * t, (to.z - from.z) / t + rnd(-1, 1) * (o.spr || 0)), g, r: o.r || 0.24, dmg: (o.dmg || this.K.dmg) * DF.dmg * this.dmgK, col: GLOOP, splat: o.splat || 1.1, team: 2, life: 5, knock: 5, home: o.home || 0, by: this, src: "gloop", boom: 0 });
  }

  hit(d, i) {
    if (this.dead || !(d >= 0)) return; if (this.st === "spawn" && this.t < 0.15) return; const boomy = i.src === "boom" || i.src === "flop" || i.src === "chain" || i.src === "bomb";
    if (this.shield) { this.sqv -= 2; SFX.at("tink", this.p, 0.7); FX.spark(i.at || this.p, 5, PC.violet, { v: 5, s: 0.2 }); if (i.by === PL && HUD.block) HUD.block(); return; }
    if (this.K.block && this.open > 0.6 && !boomy && i.dir) { const f = -(i.dir.x * Math.sin(this.yaw) + i.dir.z * Math.cos(this.yaw)); if (f > 0.35) { d *= 0.15; SFX.at("tink", this.p, 0.8); FX.spark(i.at || this.p, 6, PC.gold, { v: 6, s: 0.16 }); if (!S.seen.frill && HUD.tip) { S.seen.frill = 1; HUD.tip("Its frill blocks paint. Hit it from behind, or wait until it spits."); } } }
    if (this.stun > 0) d *= 1.7; if (i.by === PL && MODE && MODE.dmgK) d *= MODE.dmgK(this, i);
    this.hp -= d; this.flash = Math.min(1, this.flash + 0.55); this.pc = i.col || this.pc; this.paint = clamp(1 - this.hp / this.max) * 0.92 + 0.06; this.sqv += 3.2 * Math.min(1, d / 20) + 0.8; if (this.st === "sleep") this.go("walk");
    if (i.dir && i.knock) { const k = (i.knock * (this.K.heavy ?? 1)) / this.size; if (!this.boss) { this.v.x += i.dir.x * k; this.v.z += i.dir.z * k; if (i.knock > 6 && this.g) this.v.y = Math.max(this.v.y, k * 0.42); } }
    if (i.by === PL) { FX.num(_a.copy(i.at || this.p).setY((i.at ? i.at.y : this.p.y + this.h) + 0.35), d, i.crit ? PC.gold : NUMC, i.crit ? 1 : 0); HUD.mark && HUD.mark(this.hp <= 0, i.crit); if (i.src === "shot") SFX.play(i.crit ? "crit" : "hit", 1, this.paint); if (M.frost && Math.random() < 0.35 * M.frost) this.slow = 1.6; if (M.freeze && i.crit) { this.slow = 2.5; this.stun = Math.max(this.stun, this.boss ? 0 : 0.8); }
      if (M.zap && i.src === "shot" && !(this.zapT > U.uT.value)) { this.zapT = U.uT.value + 0.3; let n = M.zap + 1; for (const o of CR) { if (n <= 0) break; if (o === this || o.dead || o.p.distanceTo(this.p) > 7) continue; n--; const a = V(this.p.x, this.p.y + this.h * 0.6, this.p.z), b = V(o.p.x, o.p.y + o.h * 0.6, o.p.z); FX.zap(a, b, PC.aqua); o.hit(d * 0.4 + 4, { by: PL, col: PC.aqua, src: "zap", at: b, dir: null }); } SFX.at("zap", this.p, 0.4); } }
    if (this.hp <= 0) this.cheer(i); else if (this.boss && MODE && MODE.bossHit) MODE.bossHit(this);
  }
  /* the gloop is gone! */
  cheer(i = {}) {
    if (this.dead) return; this.dead = true; this.busy = false; const k = TG.indexOf(this); if (k >= 0) TG.splice(k, 1); this.clean = 1; this.diving = false; this.tx = 0; this.flash = 1; this.paint = 0; this.go("happy"); this.g = 22; this.roll = 0; this.wind = this.lunge = 0; this.stun = 0; const c = i.col || this.pc, m = _b.set(this.p.x, this.p.y + this.h * 0.5, this.p.z).clone(), z = this.size * (0.6 + this.r); if (this.warn) this.warn.off = true;
    FX.burst(m, 14 * z, [c, c, PC[pick(RAINBOW)]], { v: 7, s: 0.13 }); FX.burst(m, 8 * z, GLOOP, { v: 8, s: 0.1, land: false }); FX.confetti(m, 9 * z, 6); FX.ring(_a.copy(this.p), 0.3, 2.2 * z + 0.6, 0.35, c); const gy = W.ground(this.p.x, this.p.z, this.p.y + 0.5); if (this.p.y - gy < 4 && gy > W.water) { PNT.add(this.p.x, this.p.z, 1.1 + z, c); for (let q = 0; q < 3; q++) PNT.add(this.p.x + rnd(-2, 2) * z, this.p.z + rnd(-2, 2) * z, rnd(0.4, 0.9), PC[pick(RAINBOW)]); }
    SFX.at("clean", this.p, 1, this.k); SFX.at(this.k, this.p, 0.8); this.v.y = 6.5; this.v.x *= 0.3; this.v.z *= 0.3; this.ally = M.helpers && !this.boss && this.k !== "fly" ? 5 + 3 * M.helpers : 0; if (MODE && MODE.cleaned) MODE.cleaned(this, i);
    if (M.chain && (i.deep || 0) < 4 && i.by === PL) { const r = 2.4 + 0.8 * M.chain, d = (12 + 14 * M.chain) * M.dmg; later(0.09, () => boom(m, r, d, c, { by: PL, src: "chain", deep: i.deep || 0, quiet: 1, shake: 0.3, knock: 5 })); }
  }

  update(dt, t) {
    this.t += dt; this.cd -= dt; this.bit = (this.bit || 0) - dt; if (this.slow > 0) this.slow -= dt; this.flash = Math.max(0, this.flash - dt * 7); this.sqv += (-this.sq * 190 - this.sqv * 13) * dt; this.sq = clamp(this.sq + this.sqv * dt, -0.7, 1); if (!this.leave) this.grow = damp(this.grow, 1, 9, dt); const wasG = this.onG; this.busy = false;
    if (this.dead) this.happy(dt, t); else if (this.stun > 0 && this.st !== "fall") { this.stun -= dt; this.stop(dt); this.wind = damp(this.wind, 0, 8, dt); this.lunge = damp(this.lunge, 0, 8, dt); if (Math.random() < dt * 5) FX.spark(_a.set(this.p.x, this.p.y + this.h + 0.3, this.p.z), 1, PC.gold, { k: 5, v: 1.5, s: 0.14, T: 0.7, g: 0 }); }
    else if (this.st === "spawn") { this.stop(dt); if (this.t > 0.55) this.go("walk"); } else BRAIN[this.k](this, dt, t);
    // moving, falling and bumping into things
    const k = this.K; if (this.g) this.v.y -= this.g * dt; this.p.x += this.v.x * dt; this.p.y += this.v.y * dt; this.p.z += this.v.z * dt;
    if (!this.ghosty) { this.bumped = W.push(this.p, this.r * 0.8, this.h, this.boss ? 2.6 : 0.6); if (W.keepIn(this.p, 0.5 + this.r)) this.bumped = this.bumped || true; }
    const gh = W.ground(this.p.x, this.p.z, this.p.y + (this.boss ? 2.6 : 0.65)); if (this.g) { this.onG = this.p.y <= gh + 0.02; if (this.onG) { if (!wasG && this.v.y < -6) { this.sqv += 5; this.landed && this.landed(); } this.p.y = gh; if (this.v.y < 0) this.v.y = 0; } else if (wasG && this.v.y <= 0 && this.p.y - gh < 0.5) { this.p.y = gh; this.onG = true; } } else if (!this.diving) { const fly = gh + k.fly + Math.sin(t * 1.7 + this.sd) * 0.4; this.p.y = damp(this.p.y, Math.max(fly, this.flyY || -99), 2.2, dt); }
    if (this.p.y < W.water - 0.55 && this.g && !this.boss) { this.p.y = damp(this.p.y, W.water - 0.5, 8, dt); this.v.y = Math.max(0, this.v.y); this.onG = true; }
    if (this.p.y < W.floor) this.gone = true;
    // gloopy feet wash the colour away as they go
    if (!this.dead && !k.fly && MODE && MODE.drain && this.onG) { this.drip = (this.drip || rnd(0.6)) - dt * this.walk; if (this.drip < 0) { this.drip = 0.42 / this.size; PNT.add(this.p.x, this.p.z, 0.42 * this.r + 0.16, null); } }
  }
  happy(dt, t) {
    if (this.ally > 0 && this.t > 0.7) { // helper: runs at the nearest gloopy critter
      this.ally -= dt; let b = null, bd = 30; for (const c of CR) if (!c.dead && !c.K.fly) { const d = c.p.distanceTo(this.p); if (d < bd) { bd = d; b = c; } } if (b) { _w.set(b.p.x - this.p.x, 0, b.p.z - this.p.z).normalize(); this.steer(8, dt, _w); this.face(b.p.x, b.p.z, dt); this.hop = Math.abs(Math.sin(this.ph)); this.lift = this.hop * 0.3; if (bd < this.r + b.r + 0.5 && this.cd <= 0) { this.cd = 0.7; this.lunge = 1; b.hit(24 * M.helpers, { by: PL, col: PC.lime, src: "ally", dir: _w.clone(), knock: 6, at: b.p.clone().setY(b.p.y + b.h * 0.6) }); } this.lunge = damp(this.lunge, 0, 6, dt); if (Math.random() < dt * 4) FX.spark(_a.set(this.p.x, this.p.y + this.h, this.p.z), 1, PC.pink, { k: 6, v: 1, s: 0.13, T: 0.8, g: -1 }); return; } this.stop(dt); return; }
    const T0 = this.boss ? 4.5 : 1.9; if (this.K.fly) { this.g = 0; this.flyY = this.p.y + 6; this.stop(dt); this.yaw += dt * 9 * Math.max(0, 1 - this.t); } else { this.stop(dt, 4); if (this.onG && this.t < T0 - 0.3) { this.v.y = 5.2; this.sqv += 3; SFX.at("hop", this.p, 0.25); } this.face(PL.p.x, PL.p.z, dt); if (this.t < 0.5) this.yaw += dt * 14; }
    this.lunge = damp(this.lunge, 0, 5, dt); this.wind = damp(this.wind, 0, 5, dt); if (Math.random() < dt * 7) FX.spark(_a.set(this.p.x + rnd(-0.4, 0.4), this.p.y + this.h, this.p.z), 1, PC.pink, { k: 6, v: 0.8, s: 0.15 * Math.sqrt(this.size), T: 0.9, g: -2.4 });
    if (this.t > T0) { this.leave = true; this.grow = damp(this.grow, -0.25, 9, dt) - dt * 2; if (this.grow <= 0.05) { this.gone = true; FX.confetti(this.p, 6, 3); FX.spark(_a.set(this.p.x, this.p.y + 0.6, this.p.z), 6, PC.gold, { v: 3, s: 0.2 }); } }
  }
}
const NUMC = new THREE.Color(1, 1, 1);

/* ---------- one brain for each kind ---------- */
function melee(c, dt, o) {
  const d = c.dist();
  if (c.st === "walk") { c.steer(c.K.sp * (o.sp || 1), dt); c.face(c.p.x + c.v.x, c.p.z + c.v.z, dt); if (d < o.range && c.cd <= 0 && Math.abs(PL.p.y - c.p.y) < 2 && c.token()) { c.go("wind"); SFX.at("warn", c.p, 0.35); } }
  else if (c.st === "wind") { c.busy = true; c.stop(dt); c.face(PL.p.x, PL.p.z, dt, 12); c.wind = Math.min(1, c.t / (o.wind * DF.wind)); if (c.t > o.wind * DF.wind) { c.go("lunge"); c.v.x = Math.sin(c.yaw) * o.dash; c.v.z = Math.cos(c.yaw) * o.dash; if (o.jump) c.v.y = o.jump; } }
  else if (c.st === "lunge") { c.busy = true; c.wind = damp(c.wind, 0, 14, dt); c.lunge = Math.min(1, c.t / 0.1); c.bite(c.K.dmg, c.r + 0.75); if (c.t > 0.34) { c.go("rest"); c.cd = rnd(0.9, 1.7); } }
  else { c.lunge = damp(c.lunge, 0, 7, dt); c.stop(dt); if (c.t > 0.5) c.go("walk"); }
}
const BRAIN = {
  quokka(c, dt) { melee(c, dt, { range: 2.6, wind: 0.42, dash: 8.5, jump: 3.4 }); c.hop = Math.abs(Math.sin(c.ph * 0.85)) * c.walk; c.lift = c.hop * 0.34; },
  ibis(c, dt, t) { if (c.st === "walk") { const d = c.dist(); c.steer(c.K.sp, dt); if (d > 5) { const s = Math.sin(t * 2.4 + c.sd) * 5; c.v.x += c.dir.z * s * dt * 7; c.v.z -= c.dir.x * s * dt * 7; } c.face(c.p.x + c.v.x, c.p.z + c.v.z, dt); if (d < 2.5 && c.cd <= 0 && Math.abs(PL.p.y - c.p.y) < 2 && c.token()) { c.go("wind"); SFX.at("warn", c.p, 0.35); } } else melee(c, dt, { range: 2.5, wind: 0.36, dash: 7 }); },
  toad(c, dt) {
    const d = c.dist(); if (c.st === "walk") { if (c.onG) { c.stop(dt, 12); c.hop = damp(c.hop, 0, 10, dt); if (!c.nx) c.nx = rnd(0.35, 0.9); c.face(PL.p.x, PL.p.z, dt, 6); if (d < 19 && c.cd <= 0 && c.token() && c.sees()) { c.go("wind"); return; } if (c.t > c.nx) { c.t = 0; c.nx = 0; c.wayT = 0; if (d < 6.5 && Math.random() < 0.6) { _w.set(c.p.x - PL.p.x, 0, c.p.z - PL.p.z).normalize(); c.dir.copy(_w); } else { c.steer(0.01, 0.02); } const s = c.K.sp * 1.75 * DF.sp; c.v.x = c.dir.x * s; c.v.z = c.dir.z * s; c.v.y = 7.2; c.sqv -= 5; SFX.at("hop", c.p, 0.35); } } else c.hop = damp(c.hop, 1, 12, dt); }
    else if (c.st === "wind") { c.busy = true; c.stop(dt); c.face(PL.p.x, PL.p.z, dt, 10); c.wind = Math.min(1, c.t / (0.7 * DF.wind)); if (c.t > 0.7 * DF.wind) { c.go("lunge"); c.lunge = 1; c.spit({ sp: 13 }); if (c.elite) { c.spit({ sp: 12, spr: 3 }); c.spit({ sp: 14, spr: 3 }); } SFX.at("spit", c.p); c.sqv += 6; } }
    else { c.wind = damp(c.wind, 0, 16, dt); c.lunge = damp(c.lunge, 0, 6, dt); c.stop(dt); if (c.t > 0.6) { c.go("walk"); c.cd = rnd(1.8, 3.2); } }
  },
  magpie(c, dt, t) {
    const d = c.dist(); if (c.st === "walk") c.go("circle");
    if (c.st === "circle") { c.diving = false; c.wind = damp(c.wind, 0, 8, dt); c.lunge = damp(c.lunge, 0, 5, dt); const a = Math.atan2(c.p.x - PL.p.x, c.p.z - PL.p.z) + c.side * 0.7, R0 = 10; c.flyY = PL.p.y + 4.4; _w.set(PL.p.x + Math.sin(a) * R0 - c.p.x, 0, PL.p.z + Math.cos(a) * R0 - c.p.z).normalize(); c.steer(c.K.sp, dt, _w); c.face(c.p.x + c.v.x, c.p.z + c.v.z, dt, 6); if (c.cd <= 0 && c.t > 1.2 && d < 17 && c.token()) { c.go("wind"); SFX.at("magpie", c.p); } }
    else if (c.st === "wind") { c.busy = true; c.stop(dt, 5); c.face(PL.p.x, PL.p.z, dt, 12); c.wind = Math.min(1, c.t / 0.55); if (c.t > 0.6 * DF.wind) { c.go("dive"); c.diving = true; _w.set(PL.p.x + PL.v.x * 0.25 - c.p.x, PL.p.y + 0.7 - c.p.y, PL.p.z + PL.v.z * 0.25 - c.p.z).normalize().multiplyScalar(17 * Math.sqrt(DF.sp)); c.v.copy(_w); } }
    else if (c.st === "dive") { c.busy = true; c.lunge = damp(c.lunge, 1, 14, dt); c.wind = damp(c.wind, 0, 14, dt); c.face(c.p.x + c.v.x, c.p.z + c.v.z, dt, 14); c.bite(c.K.dmg, c.r + 0.65); const low = c.p.y < W.ground(c.p.x, c.p.z, c.p.y + 1) + 0.9; if (low && c.v.y < 0) c.v.y = 2.5; if (c.t > 1.05 || c.bumped) { c.v.y = 0; c.go("circle"); c.cd = rnd(2.4, 4.4); c.side *= -1; } }
  },
  wombat(c, dt) {
    const d = c.dist(); if (c.st === "walk") { c.steer(c.K.sp, dt); c.face(c.p.x + c.v.x, c.p.z + c.v.z, dt, 4); c.lunge = damp(c.lunge, 0, 5, dt); if (d < 1.9) c.bite(10, c.r + 0.3); if (c.cd <= 0 && d > 3.5 && d < 21 && c.token() && Math.abs(PL.p.y - c.p.y) < 1.6 && c.sees()) { c.go("wind"); SFX.at("wombat", c.p); } }
    else if (c.st === "wind") { c.busy = true; c.stop(dt); c.face(PL.p.x, PL.p.z, dt, 7); c.wind = Math.min(1, c.t / 0.5); if (Math.random() < dt * 14) FX.puff(_a.copy(c.p), 1, DUST, 0.5); if (c.t > 0.95 * DF.wind) { c.go("charge"); c.cx = Math.sin(c.yaw); c.cz = Math.cos(c.yaw); } }
    else if (c.st === "charge") { c.busy = true; c.wind = damp(c.wind, 0, 12, dt); c.lunge = damp(c.lunge, 1, 10, dt); const s = 15 * Math.sqrt(DF.sp); if (c.t < 0.5) { c.face(PL.p.x, PL.p.z, dt, 0.9); c.cx = Math.sin(c.yaw); c.cz = Math.cos(c.yaw); } const hitW = c.bumped && c.t > 0.1; c.v.x = c.cx * s; c.v.z = c.cz * s; c.walk = 1; c.ph += dt * 22; FX.puff(_a.copy(c.p), 1, DUST, 0.5); if (c.bite(c.K.dmg, c.r + 0.35)) { PL.v.y = 6; PL.ground = false; } if (hitW) { c.v.x *= -0.3; c.v.z *= -0.3; c.v.y = 5; c.go("walk"); c.stun = 2; c.cd = 2; c.sqv += 9; SFX.at("bonk", c.p); PL.shake(0.3); if (HUD.tip && !S.seen.bonk) { S.seen.bonk = 1; HUD.tip("Dizzy wombat. Splat it now for extra."); } } else if (c.t > 1.5) { c.go("walk"); c.cd = rnd(2, 3.4); } }
  },
  frilly(c, dt, t) {
    const d = c.dist(); c.face(PL.p.x, PL.p.z, dt, 3.2); if (c.st === "walk") { c.open = damp(c.open, 1, 6, dt); c.lunge = damp(c.lunge, 0, 6, dt); if (d > 12 || !c.los) c.steer(c.K.sp, dt); else { _w.set(PL.p.x - c.p.x, 0, PL.p.z - c.p.z).normalize(); const f = d < 7 ? -0.9 : 0.05; _x.set(_w.x * f + _w.z * c.side, 0, _w.z * f - _w.x * c.side).normalize(); c.steer(c.K.sp * 0.75, dt, _x); if (c.bumped || Math.random() < dt * 0.3) c.side *= -1; } c.lt = (c.lt || 0) - dt; if (c.lt < 0) { c.lt = 0.4; c.los = d < 24 && c.sees(); } if (c.cd <= 0 && c.los && d < 18 && c.token()) { c.go("wind"); SFX.at("frilly", c.p); } }
    else if (c.st === "wind") { c.busy = true; c.stop(dt); c.wind = Math.min(1, c.t / 0.5); c.open = damp(c.open, 0, 9, dt); if (c.t > 0.65 * DF.wind) { c.go("spit"); c.nsp = 0; } }
    else { c.busy = c.nsp < 3; c.wind = damp(c.wind, 0, 12, dt); c.open = damp(c.open, 0, 9, dt); c.stop(dt); if (c.nsp < (c.elite ? 6 : 3) && c.t > 0.22) { c.t = 0; c.nsp++; c.lunge = 1; c.spit({ sp: 17, g: 5, r: 0.18, y: c.h * 0.8, spr: 0.6 }); SFX.at("spit", c.p, 0.7); } c.lunge = damp(c.lunge, 0, 9, dt); if (c.t > 0.9) { c.go("walk"); c.cd = rnd(1.8, 3); } }
  },
  drop(c, dt) {
    if (c.st === "fall") { c.g = 0; c.diving = true; c.v.set(0, 0, 0); const T0 = 1.15; if (!c.warn) { c.gy = W.ground(c.p.x, c.p.z, 99); c.warn = FX.ring(_a.set(c.p.x, c.gy, c.p.z), 0, 2.2, T0, PC.red, { warn: true }); SFX.at("drop", c.p, 0.7); } const f = clamp(c.t / T0); c.p.y = c.gy + 19 * (1 - f * f); c.grow = 1; c.tx = 0.5; if (f >= 1) { c.tx = 0; c.p.y = c.gy; c.g = 22; c.diving = false; c.warn = null; c.go("rest"); c.sqv += 12; FX.ring(c.p, 0.5, 3.2, 0.35, PC.red); FX.puff(c.p, 8, DUST, 1.4, 3); SFX.at("flop", c.p, 0.8); PL.shake(0.15); if (c.dist() < 2.3 && PL.p.y < c.gy + 1.6) PL.hurt(c.K.dmg * 1.2 * DF.dmg, c.p); } return; }
    melee(c, dt, { range: 2.8, wind: 0.5, dash: 9 });
  },
  echidna(c, dt) {
    const d = c.dist(); if (c.st === "walk") { c.roll = 0; c.steer(c.K.sp, dt); c.face(c.p.x + c.v.x, c.p.z + c.v.z, dt); if (c.cd <= 0 && c.token()) { if (d < 11 && c.sees()) { c.go("wind"); SFX.at("warn", c.p, 0.6); c.warn = FX.ring(c.p, 0, 1.6, 0.75 * DF.wind, PC.red, { warn: true, at: c.p }); } else if (d < 26) { c.go("roll"); c.roll = 1; SFX.at("slide", c.p, 0.5); } } }
    else if (c.st === "roll") { c.busy = true; c.steer(9.5, dt); c.ph += dt * 8; c.face(c.p.x + c.v.x, c.p.z + c.v.z, dt, 9); if (c.bite(c.K.dmg, c.r + 0.35) || c.t > 2.2) { c.roll = 0; c.go("walk"); c.cd = 0.25; c.v.y = 4; } }
    else { c.stop(dt); c.roll = 0; if (c.st === "wind") { c.busy = true; c.wind = Math.min(1, c.t / 0.6); if (c.t > 0.75 * DF.wind) { c.go("rest"); const n = c.elite ? 16 : 10, o = rnd(TAU); for (let i = 0; i < n; i++) { const a = o + (i / n) * TAU; shoot({ p: V(c.p.x, c.p.y + 0.75, c.p.z), v: V(Math.sin(a) * 12, 1.8, Math.cos(a) * 12), g: 4, r: 0.17, dmg: 9 * DF.dmg, col: GLOOP, splat: 0.6, team: 2, life: 1.6, knock: 3, by: c, src: "gloop" }); } SFX.at("spikes", c.p); c.sqv += 9; } } else { c.wind = damp(c.wind, 0, 9, dt); if (c.t > 1) { c.go("walk"); c.cd = rnd(1.4, 2.6); } } }
  },
  jelly(c, dt) { const d = c.dist(); c.face(PL.p.x, PL.p.z, dt, 4); if (c.st === "walk") { c.flyY = PL.p.y + 1.7; if (d > 8) c.steer(c.K.sp, dt); else c.stop(dt, 3); if (c.cd <= 0 && d < 20 && c.token() && c.sees()) { c.go("wind"); SFX.at("warn", c.p, 0.4); } } else { c.busy = c.st === "wind"; c.stop(dt, 3); if (c.st === "wind") { c.wind = Math.min(1, c.t / 0.7); if (c.t > 0.8 * DF.wind) { c.go("rest"); const n = c.elite ? 3 : 1; for (let i = 0; i < n; i++) { const s = c.spit({ sp: 6.5, g: 0, r: 0.3, y: 0.2, spr: i ? 3 : 0, dmg: 11 }); s.home = 1.3; s.life = 4.5; s.tgt = PL; } SFX.at("bubble", c.p, 0.6); } } else { c.wind = damp(c.wind, 0, 7, dt); if (c.t > 0.5) { c.go("walk"); c.cd = rnd(2.4, 3.8); } } } },
  fly(c, dt, t) { const d = c.dist(); c.flyY = PL.p.y + 0.85; _w.set(PL.p.x - c.p.x, 0, PL.p.z - c.p.z).normalize(); const s = Math.sin(t * 5 + c.sd * 3); _x.set(_w.x + _w.z * s * 0.8, 0, _w.z - _w.x * s * 0.8).normalize(); if (c.cd > 0 && d < 3) _x.multiplyScalar(-1); c.steer(c.K.sp, dt, _x); c.face(PL.p.x, PL.p.z, dt, 9); c.lunge = damp(c.lunge, d < 2 && c.cd <= 0 ? 1 : 0, 9, dt); if (c.cd <= 0 && c.bite(c.K.dmg, c.r + 0.4)) c.cd = rnd(0.9, 1.6); },
};
KINDS.frilly.block = true;

/* shock waves: a ring that rushes outwards along the ground. Jump over it. */
const shock = (x, z, y, r1, dmg, sp = 11) => { WAVES.push({ x, y, z, r: 1, r1, sp, dmg, hit: false }); SFX.at("shock", _a.set(x, y, z)); };
function updateCritters(dt, t) {
  HERD.begin(); for (let i = CR.length - 1; i >= 0; i--) { const c = CR[i]; c.update(dt, t); if (c.gone) { const k = TG.indexOf(c); if (k >= 0) TG.splice(k, 1); CR.splice(i, 1); continue; } HERD.draw(c, t); if (c.shield) { const s = c.h * 0.75 + Math.sin(t * 4) * 0.08; FX.sprite(c.p.x, c.p.y + c.h * 0.5, c.p.z, s * 1.15, 0, 0, 0, 3, 0.75, 0.4, 1, 1); } } HERD.end();
  for (let i = WAVES.length - 1; i >= 0; i--) { const w = WAVES[i]; w.r += w.sp * dt; if (w.r > w.r1) { WAVES.splice(i, 1); continue; } const f = 1 - (w.r / w.r1) ** 3; FX.ring(_a.set(w.x, w.y + 0.1, w.z), w.r, w.r, 0.03, GLOOP_GLOW); const n = Math.min(26, Math.floor(w.r * 3.2)); for (let k = 0; k < n; k++) { const a = (k / n) * TAU + w.r * 0.2, x = w.x + Math.cos(a) * w.r, z = w.z + Math.sin(a) * w.r; FX.sprite(x, W.h(x, z) + 0.28, z, 0.42 * f + 0.1, 0, 0.6, 0, 0, 0.32, 0.1, 0.72, 1); } const d = Math.hypot(PL.p.x - w.x, PL.p.z - w.z); if (!w.hit && Math.abs(d - w.r) < 0.75 && PL.p.y - W.h(PL.p.x, PL.p.z) < 0.6 && Math.abs(PL.p.y - w.y) < 2.5) { w.hit = true; PL.hurt(w.dmg * DF.dmg, _q3.set(w.x, w.y, w.z)); PL.v.y = 5; PL.ground = false; } }
}
function clearCritters() { for (const c of CR) c.gone = true; CR.length = 0; TG.length = 0; SHOTS.length = 0; BANGS.length = 0; WAVES.length = 0; HERD.begin(); HERD.end(); }
let MODE = null;
