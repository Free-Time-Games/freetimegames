/* Splatypus player: running, jumping, belly sliding and flopping, aiming help, firing, and the paws and blaster you see. */
"use strict";
/* everything the splat cards can change. Reset at the start of each game. */
const MOD0 = { dmg: 1, rate: 1, tank: 100, regen: 1, size: 1, splat: 1, bounce: 0, pierce: 0, extra: 0, chain: 0, zap: 0, frost: 0, home: 0, crit: 0.04, critX: 2, pop: 0, speed: 1, jumps: 2, slideDmg: 0, flop: 1, trail: 0, hp: 100, heal: 1, shield: 0, thorns: 0, lives: 0, bombs: 2, bombRate: 1, kids: 0, magnet: 1, garden: 0, combo: 1, brain: 0, helpers: 0, dual: 0, storm: 0, buddy: 0, sprinkler: 0, wobble: 0, superT: 6, superK: 1, dropK: 1, grav: 1, fuse: 0, freeze: 0 };
let M = Object.assign({}, MOD0);

const PL = {
  p: V(), v: V(), r: 0.42, h: 1.6, eye: 1.5, yaw: 0, pit: 0, hp: 100, tank: 100, alive: true, team: 1, ghost: false,
  ground: true, coyote: 0, buf: 0, jumps: 0, slideT: 0, slideCd: 0, flop: false, flopY: 0, step: 0, bob: 0, land: 0, lean: 0, fov: 0, kick: 0, kickR: 0, shk: 0, hurtT: 9, hurtK: 0, inv: 0,
  guns: ["squirt", null], gi: 0, fireT: 0, chg: 0, swapT: 1, shotN: 0, combo: 0, swayX: 0, swayY: 0, bobA: 0, beamT: 0, bombN: 2, bombT: 0, sup: 0, supT: 0, shieldT: 0, shieldOn: false, spin: 0, boomOut: 0, painted() {}, pt: 1, pcol: null,
  get gun() { return this.guns[this.gi]; },
  reset(x, z, yaw = 0) { this.p.set(x, W.ground(x, z, 99), z); this.v.set(0, 0, 0); this.yaw = yaw; this.pit = 0; this.ground = true; this.jumps = 0; this.slideT = this.slideCd = this.fireT = this.chg = this.shk = this.hurtK = this.inv = this.supT = this.boomOut = 0; this.flop = false; this.alive = true; this.ghost = false; this.hurtT = 9; this.swapT = 0; VM.cur = null; camera.up.set(0, 1, 0); },
  shake(k) { if (!S.set.calm) this.shk = Math.min(1, this.shk + k); },
  heal(n) { this.hp = Math.min(M.hp, this.hp + n); },
  onPaint() { return this.ground && PNT.at(this.p.x, this.p.z) === this.pt; },

  move(dt) {
    const w = W.water > -90 && this.p.y < W.water - 0.15 && W.h(this.p.x, this.p.z) < W.water, paint = this.onPaint(); this.wet = w; this.paintK = damp(this.paintK || 0, paint || w ? 1 : 0, 10, dt);
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), wx = IN.mx * cy - IN.my * sy, wz = -IN.mx * sy - IN.my * cy, mv = Math.hypot(wx, wz);
    let top = 8.4 * M.speed * (paint ? 1.22 : 1) * (this.supT > 0 ? 1.2 : 1) * (IN.my < -0.3 && !this.slideT ? 0.85 : 1); if (this.chg > 0.1) top *= 0.75; if (this.slow > 0) { this.slow -= dt; top *= 0.6; }
    const v = this.v, sp = Math.hypot(v.x, v.z);
    // slide and belly flop
    this.slideCd -= dt; const wantSlide = took("slide");
    if (wantSlide) { if (this.ground) { if (this.slideCd <= 0) this.startSlide(wx, wz, mv); } else if (!this.flop && this.p.y - W.ground(this.p.x, this.p.z, this.p.y) > 0.7) { this.flop = true; this.flopY = this.p.y; const k = Math.max(sp, 9); v.x = (mv > 0.1 ? wx / mv : -sy) * k; v.z = (mv > 0.1 ? wz / mv : -cy) * k; v.y = Math.min(v.y, 0) - 17; SFX.play("dive"); } }
    if (this.slideT > 0) {
      this.slideT -= dt; const slick = paint || w; if (slick && IN.slide) this.slideT = Math.max(this.slideT, 0.16);
      const want = slick ? 14.5 * M.speed : 9; const s = damp(sp, Math.max(want, sp > want ? sp : 0), slick ? 1.2 : 1.6, dt), dx = v.x / (sp || 1), dz = v.z / (sp || 1), tx = mv > 0.1 ? lerp(dx, wx / mv, 1 - Math.exp(-3.4 * dt)) : dx, tz = mv > 0.1 ? lerp(dz, wz / mv, 1 - Math.exp(-3.4 * dt)) : dz, l = Math.hypot(tx, tz) || 1; v.x = (tx / l) * s; v.z = (tz / l) * s; if (!slick) { v.x *= Math.exp(-0.9 * dt); v.z *= Math.exp(-0.9 * dt); }
      this.slideFx = (this.slideFx || 0) - dt; if (this.slideFx < 0) { this.slideFx = 0.045; const c = this.trailCol(); if (paint || M.trail || M.slideDmg) { PNT.add(this.p.x - v.x * 0.03, this.p.z - v.z * 0.03, 0.75 * M.splat, c, this.pt); FX.burst(_a.set(this.p.x, this.p.y + 0.15, this.p.z), 3, c, { v: 4, s: 0.1, up: 2.5 }); } else FX.puff(_a.copy(this.p), 1, DUST, 0.4); }
      if (M.slideDmg || M.slideKnock) for (const t of TG) if (t.team !== this.team && !t.dead && !t.quiz && !(t.slid > U.uT.value) && Math.hypot(t.p.x - this.p.x, t.p.z - this.p.z) < t.r + 1.3 && Math.abs(t.p.y - this.p.y) < 1.8) { t.slid = U.uT.value + 0.5; t.hit(M.slideDmg || 5, { dir: _d.set(v.x, 5, v.z).normalize(), knock: 13, col: this.trailCol(), src: "slide", at: _c.copy(t.p).setY(t.p.y + 0.6), by: this }); }
      if (this.slideT <= 0 || sp < 2) { this.slideT = 0; this.slideCd = 0.3; }
    } else if (!this.flop) {
      const acc = this.ground ? 13 : 4.2; if (mv > 0.05 || this.ground) { const over = sp > top + 0.5 && !this.ground; if (!(over && wx * v.x + wz * v.z > 0 && mv > 0.05)) { v.x = damp(v.x, wx * top, acc, dt); v.z = damp(v.z, wz * top, acc, dt); } else { v.x += wx * dt * 6; v.z += wz * dt * 6; const n = Math.hypot(v.x, v.z), c = Math.min(n, sp); v.x *= c / n; v.z *= c / n; } }
    }
    // jumping: a moment of grace before and after leaving the ground
    this.coyote = this.ground ? 0.12 : this.coyote - dt; this.buf = took("jump") ? 0.13 : this.buf - dt;
    if (this.buf > 0 && !this.flop) {
      if (this.coyote > 0) { v.y = 8.6; this.jumps = 1; this.buf = 0; this.coyote = 0; this.ground = false; SFX.play("jump"); if (this.slideT > 0) { v.x *= 1.06; v.z *= 1.06; this.slideT = 0; v.y = 9; } }
      else if (this.jumps < M.jumps) { this.jumps = Math.max(1, this.jumps) + 1; v.y = 8.8; this.buf = 0; const n = Math.hypot(v.x, v.z); if (mv > 0.1 && n < top) { v.x = lerp(v.x, wx * top, 0.6); v.z = lerp(v.z, wz * top, 0.6); } SFX.play("djump"); FX.burst(_a.copy(this.p), 12, this.trailCol(), { v: 4, up: -1, s: 0.1 }); PNT.add(this.p.x, this.p.z, 0.9, this.trailCol(), this.pt); }
    }
    const g = (v.y > 0 && !IN.jump ? 32 : 21) * M.grav; v.y -= g * dt; if (w) { v.y = Math.max(v.y, -3); if (this.p.y < W.water - 0.95) v.y += 34 * dt; } if (v.y < -34) v.y = -34;
    // carried along by moving platforms
    if (this.ground && this.on && this.on.vx !== undefined) { this.p.x += this.on.vx * dt; this.p.z += this.on.vz * dt; }
    const steps = Math.max(1, Math.ceil(Math.hypot(v.x, v.z) * dt / 0.25)); for (let i = 0; i < steps; i++) { this.p.x += (v.x * dt) / steps; this.p.z += (v.z * dt) / steps; const wasY = this.p.y; if (W.push(this.p, this.r, this.h, 0.55)) { const d = v.x * HN.x + v.z * HN.z; if (d < 0) { v.x -= HN.x * d; v.z -= HN.z * d; } } this.p.y = wasY; } if (W.keepIn(this.p, 0.8)) { /* edge of the arena */ }
    const was = this.p.y; this.p.y += v.y * dt; if (v.y > 0) { const c = W.ceil(this.p, this.h + 0.1); if (c < 1e8) { this.p.y = Math.min(this.p.y, c - this.h - 0.1); v.y = Math.min(v.y, 0); } }
    const gh = W.ground(this.p.x, this.p.z, Math.max(was, this.p.y) + 0.56), on = GS;
    if (this.p.y <= gh + (this.ground && v.y <= 0 ? 0.42 : 0.001) && v.y <= 0.01) { if (!this.ground) this.landed(-v.y, was); this.p.y = this.ground && gh > this.p.y ? damp(this.p.y, gh, 26, dt) : gh; if (gh - this.p.y > 0.3) this.p.y = gh - 0.3; v.y = 0; this.ground = true; this.jumps = 0; this.on = on; } else { this.ground = false; this.on = null; }
    if (this.ground || v.y < 0) for (const q of W.pads) if (Math.hypot(this.p.x - q.x, this.p.z - q.z) < q.r + 0.2 && this.p.y > q.y - 0.8 && this.p.y < q.y + 0.5) { v.y = q.pow; this.ground = false; this.jumps = 1; this.flop = false; this.slideT = 0; q.k = 1; this.coyote = 0; SFX.play("pad"); FX.ring(_a.set(q.x, q.y, q.z), 0.5, 2.6, 0.4, PC.aqua); FX.burst(_a, 14, [PC.aqua, PC.gold], { v: 6 }); this.kickR -= 0.03; if (q.on) q.on(); }
    if (this.p.y < W.floor && this.onFall) this.onFall();
    if (M.trail && this.ground && sp > 3) { this.trT = (this.trT || 0) - dt; if (this.trT < 0) { this.trT = 0.12; PNT.add(this.p.x, this.p.z, 0.45 + 0.25 * M.trail, this.trailCol(), this.pt); } }
    if (this.ground && !this.slideT && sp > 1.5) { this.step += sp * dt; if (this.step > 2.7) { this.step = 0; SFX.play(w ? "wade" : paint ? "squelch" : "step"); } }
  },
  trailCol() { return this.pcol || PC[pick(BL[this.gun].pal)]; },
  startSlide(wx, wz, mv) { const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), dx = mv > 0.1 ? wx / mv : -sy, dz = mv > 0.1 ? wz / mv : -cy, s = Math.max(14.5 * M.speed, Math.hypot(this.v.x, this.v.z)); this.v.x = dx * s; this.v.z = dz * s; this.slideT = 0.5; SFX.play("slide"); },
  landed(sp, y) {
    this.land = Math.min(1, sp / 16);
    if (this.flop) { this.flop = false; const drop = this.flopY - this.p.y, k = clamp((drop + 1.5) / 5, 0.35, 1.6) * M.flop, r = 1.9 + 1.9 * k; boom(_b.copy(this.p).setY(this.p.y + 0.3).clone(), r, 26 * k + 8, this.trailCol(), { knock: 11, src: "flop", by: this, shake: 0.7, pt: this.pt, team: this.team, pal: this.pcol ? null : [PC.pink, PC.aqua, PC.gold] }); this.slideT = 0.42; const s = Math.hypot(this.v.x, this.v.z), q = Math.max(s, 13); if (s > 0.1) { this.v.x *= q / s; this.v.z *= q / s; } this.shake(0.35); SFX.play("flop"); if (this.onFlop) this.onFlop(k); }
    else { SFX.play("land", clamp(sp / 14, 0.2, 1)); if (IN.slide && sp > 5) this.startSlide(0, 0, 0); }
  },

  /* ---------- looking, and a little help with aiming ---------- */
  look(dt) {
    let k = 1; const t = this.aimT; const soft = IN.last !== "mouse"; if (t && S.set.assist) k = soft ? 0.55 : 0.82;
    this.yaw += IN.lx * k; this.pit = clamp(this.pit + IN.ly * k, -1.48, 1.48); this.swayX = damp(this.swayX || 0, clamp(IN.lx / Math.max(dt, 0.004), -9, 9), 12, dt); this.swayY = damp(this.swayY || 0, clamp(IN.ly / Math.max(dt, 0.004), -9, 9), 12, dt); IN.lx = IN.ly = 0;
    if (t && S.set.assist && (soft || IN.fire)) { const s = soft ? (IN.fire || this.autoF ? 3.6 : 1.6) : 0.9; const c = this.eyeP(_a), ty = Math.atan2(-(t.p.x - c.x), -(t.p.z - c.z)), d = Math.hypot(t.p.x - c.x, t.p.z - c.z), tp = Math.atan2(t.p.y + t.h * 0.55 - c.y, d); this.yaw += wrapA(ty - this.yaw) * Math.min(1, s * dt); this.pit += (tp - this.pit) * Math.min(1, s * dt * 0.7); }
    if (this.kickR > 0.0001) { const q = this.kickR * Math.min(1, 14 * dt); this.pit = Math.min(1.48, this.pit + q); this.kickR -= q; }
  },
  eyeP(o) { return o.set(this.p.x, this.p.y + (this.eyeY || this.eye), this.p.z); },
  dir(o) { const c = Math.cos(this.pit); return o.set(-Math.sin(this.yaw) * c, Math.sin(this.pit), -Math.cos(this.yaw) * c); },
  /* who is near the middle of the view? */
  findAim() {
    const o = this.eyeP(_a).clone(), d = this.dir(_b).clone(), rng = BL[this.gun].range; let best = null, bs = IN.last === "mouse" ? 0.075 : 0.15;
    for (const t of TG) { if (t.dead || t.team === this.team || t.shy) continue; _c.set(t.p.x - o.x, t.p.y + t.h * 0.55 - o.y, t.p.z - o.z); const l = _c.length(); if (l > rng + 3) continue; const a = Math.acos(clamp(_c.dot(d) / l, -1, 1)) - Math.atan(t.r * 0.8 / l); if (a < bs && (l < 3 || W.sees(o, _d.set(t.p.x, t.p.y + t.h * 0.7, t.p.z)))) { bs = a; best = t; } }
    this.aimT = best; this.aimA = bs;
  },

  /* ---------- firing ---------- */
  guns1(id) { const free = this.guns.indexOf(null); if (this.guns.includes(id)) { this.gi = this.guns.indexOf(id); } else if (free >= 0) { this.guns[free] = id; this.gi = free; } else this.guns[this.gi] = id; this.swapT = 0; this.chg = 0; },
  swap(i) { const n = i === undefined ? 1 - this.gi : i; if (n === this.gi || !this.guns[n]) return; this.gi = n; this.swapT = 0; this.chg = 0; SFX.play("swap"); },
  fire(dt) {
    const g = BL[this.gun]; this.fireT -= dt; this.swapT += dt; const sup = this.supT > 0; if (this.supT > 0) { this.supT -= dt; if (this.supT <= 0) { SFX.play("supEnd"); } }
    if (took("swap")) this.swap(); if (took("w0")) this.swap(0); if (took("w1")) this.swap(1);
    const auto = S.set.auto === null ? TOUCH || IN.last === "keys" : S.set.auto; this.autoF = auto && this.aimT && !this.aimT.quiz && this.aimA < 0.02; let f = IN.fire || this.autoF || took("fire") && !g.charge;
    const slick = this.onPaint() || this.wet, reg = (this.firing ? 4 : 13) * M.regen * (slick ? (this.slideT > 0 ? 6 : 2.6) : 1); this.tank = Math.min(M.tank, this.tank + reg * dt); this.dryT = (this.dryT || 0) - dt;
    if (sup) this.tank = M.tank; this.firing = f; if (this.swapT < 0.22) return;
    if (g.charge) { if (f && this.tank >= g.cost * 0.5) { const was = this.chg; this.chg = Math.min(1, this.chg + (dt / g.charge) * M.rate * (sup ? 2 : 1)); if (was < 1 && this.chg >= 1) SFX.play("charged"); if ((this.autoF && !IN.fire || sup) && this.chg >= 1 && this.fireT <= 0) this.shot(g, 1); } else if (this.chg > 0) { if (this.chg > 0.25 && this.fireT <= 0) this.shot(g, this.chg); else this.chg = 0; } return; }
    if (!f || this.fireT > 0) return;
    if (this.tank < Math.min(g.cost, 3)) { if (this.dryT <= 0) { this.dryT = 0.35; SFX.play("dry"); HUD.dry && HUD.dry(); } return; }
    this.shot(g, 1);
  },
  shot(g, chg) {
    const sup = this.supT > 0; this.fireT = 1 / (g.rate * M.rate * (sup ? 1.7 : 1)); this.tank = Math.max(0, this.tank - g.cost); this.chg = 0; this.shotN++; SFX.play(g.snd, 1, this.shotN);
    if (g.kick > 0) { this.kick = Math.min(1.6, this.kick + g.kick * 0.55); if (g.kick > 0.4) this.kickR += g.kick * 0.006; } if (g.kick > 1) this.shake(0.08);
    const n = 1 + M.dual; for (let i = 0; i < n; i++) this.launch(g, chg, i);
  },
  launch(g, chg, hand) {
    const o = this.eyeP(V()), d = this.dir(V()), sup = this.supT > 0, id = this.gun; const right = V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), muz = o.clone().addScaledVector(d, 0.7).addScaledVector(right, hand ? -0.26 : 0.26).add(_c.set(0, -0.2, 0));
    // where is the middle of the view pointing?
    let far = W.ray(o, d, 70), t = this.aimT; const assist = t && S.set.assist && this.aimA < (IN.last === "mouse" ? 0.045 : 0.1);
    const aim = o.clone().addScaledVector(d, Math.max(far, 3)); if (assist) { const l = o.distanceTo(_c.set(t.p.x, t.p.y + t.h * 0.55, t.p.z)); aim.copy(_c); if (g.speed && t.v) aim.addScaledVector(t.v, Math.min(1, l / g.speed) * 0.85).setY(aim.y); }
    const col = () => this.pcol || (sup ? PC[pick(RAINBOW)] : PC[pick(g.pal)]), onP = M.garden && this.onPaint(), base = g.dmg * M.dmg * (onP ? 1 + 0.25 * M.garden : 1) * (this.dmgK || 1), crit = () => Math.random() < M.crit, r0 = g.size * M.size, sp0 = g.splat * M.splat;
    if (id === "ray") return this.beam(o, d, muz, g, base, crit(), sp0);
    if (id === "long") return this.pierceShot(o, d, muz, g, base * (0.35 + 0.65 * chg * chg), crit() || chg >= 1 && M.crit > 0.5, sp0, aim);
    const cnt = (g.n || 1) + (g.n ? Math.round(M.extra * g.n * 0.5) : M.extra), dist = muz.distanceTo(aim), tf = g.speed ? dist / g.speed : 0, dir = aim.clone().sub(muz).normalize(), pop = M.pop && this.shotN % 6 === 0;
    for (let i = 0; i < cnt; i++) {
      const sprd = (g.spread + (g.n ? 0 : i * 1.8)) * 0.01745 * (this.slideT > 0 ? 1.2 : 1), v = dir.clone(); const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * sprd; v.add(_c.set(Math.cos(a) * Math.cos(this.yaw), Math.sin(a), -Math.cos(a) * Math.sin(this.yaw)).multiplyScalar(Math.tan(q))); if (!g.n && i > 0) { const s = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.055; v.addScaledVector(right, s); } v.normalize();
      const c = crit(), s = { p: muz.clone(), v: v.multiplyScalar(g.speed * (g.n ? 0.85 + Math.random() * 0.3 : 1)), g: g.grav, r: r0, dmg: base, crit: c, mul: c ? M.critX : 1, col: col(), splat: sp0 * (0.8 + Math.random() * 0.4), bounce: M.bounce + (g.bounce || 0), pierce: M.pierce, knock: g.knock, by: this, team: this.team, pt: this.pt, life: 3 };
      if (g.grav) s.v.y += Math.min(6, g.grav * Math.min(tf, 1.2) * 0.5); if (M.home && !g.home) s.home = M.home * 2.2;
      if (g.boom) { s.boom = g.boom * Math.sqrt(M.size); s.kind = "bubble"; s.pal = this.pcol ? null : g.pal.map((k) => PC[k]); s.bounce = 1 + M.bounce; s.kids = M.kids; s.life = 2.6; }
      if (id === "bees") { s.kind = "bee"; s.home = g.home + M.home * 2; s.ph = Math.random() * 9; s.life = 2.6; }
      if (id === "boomer") { s.kind = "boomer"; s.g = 0; s.out = 0.72; s.life = 3; s.own = this; s.curve = i % 2 ? -1 : 1; s.side = right.clone().multiplyScalar(1); s.v.addScaledVector(right, -s.curve * 5); s.seen = new Set(); s.p.copy(o).addScaledVector(d, 0.6); if (!hand && !i) { this.boomOut++; s.done = () => { this.boomOut--; SFX.play("catch"); this.fireT = Math.min(this.fireT, 0.05); }; } }
      if (pop && i === 0 && !g.boom) { s.boom = 2.4; s.dmg *= 1.6; s.big = true; s.r *= 1.6; s.kids = 0; }
      if (hand) s.dmg *= 0.75; shoot(s);
    }
    FX.burst(muz, g.n ? 5 : 1, col(), { v: 3, s: 0.05, dx: d.x * 8, dy: d.y * 8, dz: d.z * 8 }); VM.flash = 1; VM.fc = col();
  },
  beam(o, d, muz, g, dmg, crit, sp) {
    const L = Math.min(W.ray(o, d, g.range), g.range), end = o.clone().addScaledVector(d, L); let stop = L; const hits = [];
    for (const t of TG) { if (t.dead || t.team === this.team) continue; const k = hitsTarget(o, end, t, g.size * M.size + 0.12); if (k < 2) hits.push([k, t]); } hits.sort((a, b) => a[0] - b[0]); const max = 1 + M.pierce + M.extra;
    hits.slice(0, max).forEach(([k, t], i) => { t.hit(dmg * (crit ? M.critX : 1), { dir: d, knock: g.knock, col: PC[pick(RAINBOW)], src: "shot", at: o.clone().addScaledVector(d, L * k), by: this, crit }); if (i === max - 1) stop = L * k; }); if (hits.length && hits.length >= max) end.copy(o).addScaledVector(d, stop);
    this.beamEnd = end; this.beamT = 0.1; const c = this.pcol || PC[pick(RAINBOW)]; if (stop >= L - 0.1 && L < g.range) { HIT.n.set(0, 1, 0); W.trace(_a.copy(o).addScaledVector(d, Math.max(0, L - 0.6)), _b.copy(o).addScaledVector(d, L + 0.3)); const won = FX.splatAt(end, HIT.n.clone(), sp, c, this.pt); this.painted(won); FX.burst(end, 2, c, { v: 4, s: 0.08 }); } else PNT.add(end.x, end.z, sp * 0.6, c, this.pt); if (M.pop && this.shotN % 12 === 0) boom(end, 2, dmg * 2, c, { by: this, pt: this.pt, team: this.team });
  },
  pierceShot(o, d, muz, g, dmg, crit, sp, aim) {
    const dd = aim.clone().sub(o).normalize(), L = Math.min(W.ray(o, dd, g.range), g.range), end = o.clone().addScaledVector(dd, L), c = this.pcol || PC[pick(g.pal)]; for (const t of TG.slice()) { if (t.dead || t.team === this.team) continue; const k = hitsTarget(o, end, t, g.size * M.size); if (k < 2) t.hit(dmg * (crit ? M.critX : 1), { dir: dd, knock: g.knock, col: c, src: "shot", at: o.clone().addScaledVector(dd, L * k), by: this, crit }); }
    for (let q = -M.extra; q <= M.extra; q++) FX.zaps.push({ a: muz.clone(), b: end.clone().add(_c.set(q * 0.2, 0, 0)), c, w: 0.16, t: 0, T: 0.28, s: 0 }); let won = 0; for (let s = 2; s < L; s += 1.1) { const x = o.x + dd.x * s, y = o.y + dd.y * s, z = o.z + dd.z * s; if (y - W.ground(x, z, y) < 3) won += PNT.add(x, z, sp * 0.75, c, this.pt); if (s % 3 < 1.1) FX.spark(_c.set(x, y, z), 1, c, { v: 1, s: 0.18, T: 0.5 }); } this.painted(won);
    W.trace(_a.copy(end).addScaledVector(dd, -0.5), _b.copy(end).addScaledVector(dd, 0.4)); FX.splatAt(end, HIT.n.clone(), sp * 1.4, c, this.pt); if (M.pop && this.shotN % 6 === 0) boom(end, 2.6, dmg * 0.5, c, { by: this, pt: this.pt, team: this.team }); VM.flash = 1; VM.fc = c;
  },
  bomb(dt) {
    if (this.bombN < M.bombs) { this.bombT += dt * M.bombRate; if (this.bombT > 9) { this.bombT = 0; this.bombN++; SFX.play("ready"); } }
    if (took("bomb") && this.bombN > 0 && this.swapT > 0.15) { this.bombN--; const o = this.eyeP(V()), d = this.dir(V()); shoot({ p: o.clone().addScaledVector(d, 0.6), v: d.multiplyScalar(17).add(_c.set(this.v.x * 0.4, 4.6, this.v.z * 0.4)), g: 19, r: 0.26, dmg: 62 * M.dmg, boom: 4.4 * Math.sqrt(M.size), bounce: 0, col: this.pcol || PC.lime, pal: this.pcol ? null : [PC.lime, PC.gold, PC.pink], team: this.team, pt: this.pt, by: this, life: 2.5, knock: 12, kids: M.kids * 1 + (M.kids ? 2 : 0), src: "bomb", big: true }); VM.toss = 1; SFX.play("throw"); }
  },

  /* ---------- getting gloop on you ---------- */
  hurt(n, from) {
    if (!this.alive || this.inv > 0 || this.supT > 0 && n < 60 || this.ghost) return false;
    if (this.shieldOn) { this.shieldOn = false; this.shieldT = 0; this.inv = 0.6; SFX.play("shield"); FX.ring(_a.copy(this.p).setY(this.p.y + 0.8), 0.5, 3, 0.4, PC.aqua); HUD.toast && HUD.toast("Bubble shield"); return false; }
    n *= this.takeK || 1; this.hp -= n; this.hurtT = 0; this.hurtK = Math.min(1, this.hurtK + 0.25 + n / 90); this.inv = 0.22; this.shake(0.25 + n / 120); SFX.play("hurt"); if (from) HUD.from && HUD.from(from);
    if (M.thorns) boom(_b.copy(this.p).setY(this.p.y + 0.6).clone(), 3 + M.thorns, 22 * M.thorns, PC.red, { by: this, shake: 0, pt: this.pt, team: this.team });
    if (this.hp <= 0) { this.hp = 0; this.alive = false; this.chg = 0; if (this.onDown) this.onDown(from); } return true;
  },
  hit(d, info) { this.hurt(d * (info.pk || 1), info.fromP || (info.dir && _q3.copy(this.p).addScaledVector(info.dir, -5))); if (info.knock && info.dir) { this.v.x += info.dir.x * info.knock * 0.6; this.v.z += info.dir.z * info.knock * 0.6; } },

  update(dt) {
    this.inv -= dt; this.hurtT += dt; if (this.alive && this.hurtT > 4.2 / M.heal && this.hp < M.hp) this.hp = Math.min(M.hp, this.hp + 17 * M.heal * dt); const low = 1 - this.hp / M.hp; this.hurtK = damp(this.hurtK, this.alive ? Math.max(0, low - 0.35) * 0.85 : 1, 3, dt);
    if (M.shield) { this.shieldT += dt * M.shield; if (!this.shieldOn && this.shieldT > 14) { this.shieldOn = true; SFX.play("ready"); } }
    this.look(dt); if (this.alive) { this.move(dt); this.findAim(); this.fire(dt); this.bomb(dt); if (took("super") && this.sup >= 1 && this.supT <= 0) { this.sup = 0; this.supT = M.superT; this.tank = M.tank; SFX.play("super"); FX.confetti(this.eyeP(_a).clone(), 50, 9); boom(_b.copy(this.p).setY(this.p.y + 0.5).clone(), 6, 40 * M.superK, PC.pink, { by: this, knock: 14, pt: this.pt, team: this.team, pal: this.pcol ? null : RAINBOW.map((k) => PC[k]) }); HUD.superOn && HUD.superOn(); } } else { this.v.set(0, Math.min(0, this.v.y - 20 * dt), 0); this.p.y = Math.max(W.ground(this.p.x, this.p.z, this.p.y + 0.5), this.p.y + this.v.y * dt); }
    this.cam(dt);
  },
  cam(dt) {
    const v = this.v, sp = Math.hypot(v.x, v.z), sl = this.slideT > 0 || this.flop; this.eyeY = damp(this.eyeY || this.eye, !this.alive ? 0.45 : sl ? 0.62 : this.eye, 13, dt); this.land = damp(this.land, 0, 9, dt); this.bobA = damp(this.bobA || 0, this.ground && !sl ? clamp(sp / 9) : 0, 9, dt); this.bob += dt * (6.5 + sp * 0.62);
    const side = (v.x * Math.cos(this.yaw) - v.z * Math.sin(this.yaw)); this.lean = damp(this.lean, clamp(-side * 0.0032, -0.04, 0.04) + (this.slideT > 0 ? -0.075 : 0), 9, dt); this.kick = damp(this.kick, 0, 11, dt); this.shk = damp(this.shk, 0, 4.5, dt); const calm = S.set.calm ? 0.25 : 1, s = this.shk * this.shk * calm, t = U.uT.value * 31;
    camera.position.set(this.p.x, this.p.y + this.eyeY - this.land * 0.24 * calm + Math.sin(this.bob * 2) * 0.035 * this.bobA * calm, this.p.z); camera.position.x += (nz2(t, 1) - 0.5) * s * 0.7; camera.position.y += (nz2(t, 7) - 0.5) * s * 0.7;
    camera.rotation.set(this.pit + (nz2(t, 3) - 0.5) * s * 0.12, this.yaw + (nz2(t, 5) - 0.5) * s * 0.12, this.lean * calm + (nz2(t, 11) - 0.5) * s * 0.12 + (this.alive ? 0 : 0.35), "YXZ");
    const f = S.set.fov + (sl ? 9 : 0) * calm + clamp((sp - 9) * 0.7, 0, 6) * calm + (this.supT > 0 ? 6 * calm : 0) - (this.chg > 0 ? this.chg * 16 : 0); this.fov = damp(this.fov || f, f, 9, dt); if (Math.abs(camera.fov - this.fov) > 0.02) { camera.fov = this.fov; camera.updateProjectionMatrix(); }
    POST.u.warp.value = damp(POST.u.warp.value, S.set.calm ? 0 : sl ? 0.5 : this.supT > 0 ? 0.35 : 0, 8, dt); POST.u.hurt.value = this.hurtK; camera.updateMatrixWorld(); U.uPl.value.copy(this.p);
  },
};
const _q3 = V(), DUST = LC("#c9a58a", 0.7);

/* ---------- what you see in your paws ---------- */
const VM = {
  root: new THREE.Group(), cur: null, flash: 0, fc: PC.pink, toss: 0, arms: null, bobP: V(),
  init() {
    viewScene.add(this.root); this.root.scale.setScalar(0.8); this.light = new THREE.DirectionalLight(0xffffff, 1); viewScene.add(this.light); this.hand = new THREE.Group(); this.root.add(this.hand); this.hand2 = new THREE.Group(); this.hand2.scale.x = -1; this.root.add(this.hand2); this.offR = V();
    this.pawR = this.paw(1).mesh(MAT.view, false); this.pawL = this.paw(-1).mesh(MAT.view, false); this.pawT = this.paw(-1).mesh(MAT.view, false); this.root.add(this.pawT); this.pawT.visible = false;
    this.bomb = new THREE.Mesh(P.ball(), MAT.view); const g = new Geo(); g.add(P.ball(), "#76e11e", T(0, 0, 0, 0, 0, 0, 0.085), { gloss: 0.8 }); g.add(P.cyl(1, 1, 8), "#ffc814", T(0, 0.085, 0, 0, 0, 0, 0.03, 0.04, 0.03), { gloss: 0.5 }); this.bomb = g.mesh(MAT.view, false); this.pawT.add(this.bomb); this.bomb.position.set(0, 0.07, -0.05);
  },
  /* one furry arm with a webbed paw. The paw sits at 0,0,0 and the arm goes back and down. */
  paw(s) {
    const b = new Geo(), fur = shade("#5b3a22", "#9a6a3e", -0.2, 0.08, 0.25), web = "#3c2a22", o = { gloss: 0.1 }, w = { gloss: 0.45 };
    b.add(P.tube([[0, 0, 0.02, 0.052], [s * 0.05, -0.05, 0.16, 0.062], [s * 0.13, -0.15, 0.4, 0.08], [s * 0.22, -0.3, 0.75, 0.1]], 12, 10), fur, null, o); b.add(P.ring(0.2, 18, 8), "#ffc814", T(s * 0.072, -0.078, 0.225, 0.35, s * 0.28, 0, 0.078), { gloss: 0.5 }); b.add(P.tube([[s * 0.075, -0.082, 0.235, 0.078], [s * 0.13, -0.15, 0.4, 0.092], [s * 0.24, -0.32, 0.8, 0.12]], 14, 8), "#1f6fd6", null, { gloss: 0.35 }); b.add(P.tube([[s * 0.1, -0.11, 0.31, 0.087], [s * 0.112, -0.125, 0.345, 0.091]], 14, 2, false), "#ffffff", null, { gloss: 0.35 });
    b.add(P.ball(), fur, T(0, -0.005, 0, 0, 0, 0, 0.062, 0.05, 0.075), o);
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.36; b.add(P.tube([[Math.sin(a) * 0.035, 0, -0.03, 0.024], [Math.sin(a) * 0.08, 0.012, -0.03 - Math.cos(a) * 0.07, 0.022], [Math.sin(a) * 0.1, -0.012, -0.03 - Math.cos(a) * 0.115, 0.017]], 7, 5), web, null, w); b.add(P.cone(6), "#e8dcc8", T(Math.sin(a) * 0.106, -0.02, -0.03 - Math.cos(a) * 0.128, -Math.PI / 2 - 0.3, 0, 0, 0.01, 0.03, 0.01), w); if (i < 3) b.add(P.slab([[0, 0], [Math.sin(a) * 0.085, Math.cos(a) * 0.09], [Math.sin(a + 0.36) * 0.085, Math.cos(a + 0.36) * 0.09]], 0.012, 0), web, T(0, 0.004, -0.028, -Math.PI / 2), w); }
    return b;
  },
  build(h, id, main) {
    const g = GUNS.make(id); h.clear(); const m = new THREE.Mesh(g.geo, MAT.view); h.add(m); const parts = { m, g }; if (g.tank) { const t = GUNS.tankMesh(g.tank); const p = BL[id].pal; t.material.uniforms.c1.value.copy(PL.pcol || PC[p[0]]); t.material.uniforms.c2.value.copy(PL.pcol || PC[p[1] || p[0]]); h.add(t); parts.tank = t; }
    const pr = new THREE.Mesh(this.pawR.geometry, MAT.view); pr.position.set(0.0, -0.13, 0.04); pr.rotation.set(0.5, 0, 0.15); if (g.hold) { pr.position.set(0.02, 0.0, 0.0); pr.rotation.set(0.2, 0, 0.5); } h.add(pr); if (g.left && main) { const pl = new THREE.Mesh(this.pawL.geometry, MAT.view); pl.position.set(g.left[0] - 0.02, g.left[1] - 0.045, g.left[2]); pl.rotation.set(0.25, 0.25, -0.55); h.add(pl); parts.left = pl; }
    return parts;
  },
  update(dt) {
    const id = PL.gun; if (this.cur !== id || this.dual !== M.dual) { this.cur = id; this.dual = M.dual; this.P1 = this.build(this.hand, id, !M.dual); this.hand2.visible = !!M.dual; if (M.dual) this.P2 = this.build(this.hand2, id, false); }
    const calm = S.set.calm ? 0.35 : 1, b = PL.bob, A = PL.bobA * calm, up = 1 - backOut(clamp(PL.swapT / 0.26)), k = PL.kick, sl = damp(this.sl || 0, PL.slideT > 0 || PL.flop ? 1 : 0, 10, dt); this.sl = sl; this.toss = Math.max(0, this.toss - dt * 2.6); const g = this.P1.g;
    const small = innerWidth / innerHeight < 1.35 ? 0.72 : 1, bx = Math.sin(b) * 0.014 * A - PL.swayX * 0.0065 * calm, by = -Math.abs(Math.cos(b)) * 0.016 * A + PL.swayY * 0.005 * calm - PL.land * 0.05 - up * 0.42 + clamp(PL.v.y * 0.004, -0.05, 0.03) * calm; const t = U.uT.value, chg = PL.chg, jx = chg > 0.3 ? (Math.random() - 0.5) * 0.004 * chg : 0;
    const pose = (h, s) => { h.position.set(s * ((M.dual ? 0.3 : 0.25) * small - sl * 0.05) + bx + jx, -0.262 + by + sl * 0.05 + Math.sin(t * 1.6) * 0.003, -0.72 + k * 0.105 + chg * 0.05); h.rotation.set(k * 0.2 + PL.swayY * 0.012 - up * 1.1 - this.toss * 0.15, s * (0.045 + PL.swayX * 0.008) - PL.swayX * 0.01, s * (sl * 0.42 - 0.02) + PL.swayX * 0.01); };
    pose(this.hand, 1); if (M.dual) pose(this.hand2, -1); if (BL[id].throw) { const out = PL.boomOut > 0; this.P1.m.visible = !out; if (out) { this.hand.position.y -= 0.04; } }
    if (BL[id].spin) { this.spinV = damp(this.spinV || 0, PL.firing && PL.tank > 2 ? 34 : 0, 4, dt); }
    for (const q of [this.P1, M.dual ? this.P2 : null]) if (q && q.tank) { const u = q.tank.material.uniforms; u.fill.value = damp(u.fill.value, 0.05 + 0.9 * (PL.tank / M.tank), 12, dt); const jig = Math.sin(t * 13) * PL.kick * 0.2; u.slosh.value.set(clamp(-PL.swayX * 0.12 + jig + Math.sin(b) * 0.12 * A, -0.7, 0.7), clamp(PL.swayY * 0.08 + jig, -0.5, 0.5)); if (PL.supT > 0) { u.c1.value.copy(PC[RAINBOW[Math.floor(t * 8) % 7]]); } else u.c1.value.copy(PL.pcol || PC[BL[id].pal[0]]); }
    this.pawT.visible = this.toss > 0; if (this.toss > 0) { const f = 1 - this.toss; this.pawT.position.set(-0.26 + f * 0.05, -0.3 + Math.sin(f * Math.PI) * 0.26, -0.45 - Math.sin(f * 2.6) * 0.22); this.pawT.rotation.set(0.9 - f * 1.5, 0.2, 0); this.bomb.visible = f < 0.35; if (this.P1.left) this.P1.left.visible = false; } else if (this.P1.left) this.P1.left.visible = true;
    this.flash = Math.max(0, this.flash - dt * 9); if (PL.beamT > 0) { PL.beamT -= dt; const f = PL.beamFrom(_a); FX.beam(f, PL.beamEnd, 0.2 * M.size, PC.pink, 1, true); FX.glow(PL.beamEnd, 0.9, PC[pick(RAINBOW)], 0.7); }
    this.light.position.copy(U.uSun.value).applyQuaternion(_q.copy(camera.quaternion).invert());
  },
};
PL.beamFrom = (o) => o.copy(PL.eyeP(_b)).addScaledVector(PL.dir(_c), 0.75).add(_d.set(Math.cos(PL.yaw) * 0.2, -0.17, -Math.sin(PL.yaw) * 0.2));
/* pictures of the blasters are lit by the same sun, turned to match the way you are facing */
