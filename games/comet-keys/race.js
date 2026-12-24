/* Comet Keys: a race. Typing moves you, bots type at their own speed, and friends arrive over the network. */
"use strict";
const cam = new THREE.PerspectiveCamera(60, 1, 0.3, 2400);
const SLOTS = [[-1, 0], [1, 0], [-2, 0], [2, 0], [-1.5, 4.3], [1.5, 4.3], [0, 5.6]]; // where the other ships fly
const INTRO = 3.1, COUNT = 0.85, GO_AT = INTRO + COUNT * 3;
let race = null, worldNow = null;

/* a bot's whole race, worked out in advance: the moment it types each letter */
function botTimes(rng, wpm, text) {
  const n = text.length, cps = (wpm * 5) / 60, ph = rng() * 6, amp = 0.1 + rng() * 0.16, ts = [0]; let t = 0;
  const words = []; for (let i = 0; i < n; i++) if (i === 0 || text[i - 1] === " ") words.push(i); const warps = new Set([words[(rng() * words.length * 0.5) | 0], words[(words.length * (0.5 + rng() * 0.45)) | 0]]); let skip = 0;
  for (let i = 0; i < n; i++) { if (warps.has(i)) { skip = (text.slice(i) + " ").indexOf(" "); } let d = (1 + amp * Math.sin(i * 0.085 + ph) + (rng() - 0.5) * 0.55) * (/[A-Z"',.?!0-9]/.test(text[i]) ? 1.5 : 1); if (rng() < 0.028) d += 2 + rng() * 3.5; if (skip > 0) { d *= 0.12; skip--; } t += d; ts.push(t); }
  const total = (n / cps) * (0.98 + rng() * 0.05), k = total / t, lag = 0.25 + rng() * 0.5; return ts.map((x) => x * k + lag);
}
const botName = (rng) => BOT_FIRST[(rng() * BOT_FIRST.length) | 0] + " " + BOT_LAST[(rng() * BOT_LAST.length) | 0];
function botLook(rng, lv) { const any = (L, p) => (rng() < p ? L[(rng() * L.length) | 0].id : L[0].id), pool = SHIPS.filter((s) => s.price != null && s.lv <= Math.max(8, lv + 9)), s = pool[(rng() * pool.length) | 0], c = () => PAINTS[(rng() * PAINTS.length) | 0], crew = PILOTS.filter((p) => p.price || p.id === "roo" || S.pilots.includes(p.id)); return { ship: s.id, paint: rng() < 0.55 ? { a: c(), b: c(), c: c(), fin: any(FINISHES, 0.5), pat: any(PATTERNS, 0.45), pc: c() } : null, trail: any(TRAILS, 0.9), pilot: crew[(rng() * crew.length) | 0].id, hat: any(HATS, 0.35), top: any(TOPPERS, 0.25), glow: any(GLOWS, 0.4) }; }

function quickField(rng) { const lg = leagueOf(S.league), b = S.pace + lg * 0.006, my = myAvg(), names = new Set(), out = []; [-0.2, -0.09, 0.04, 0.15].forEach((o) => { let n; do n = botName(rng); while (names.has(n)); names.add(n); out.push({ name: n, bot: true, wpm: Math.max(4, my * (b + o + (rng() - 0.5) * 0.08)), look: botLook(rng, S.lv) }); }); return out.sort(() => rng() - 0.5); }
function tourField(rng, pi, i) { const f = quickField(rng), P = PLACES[pi], my = myAvg(), pk = 0.5 + (0.5 * S.pace) / 0.86, help = 1 - Math.min(0.12, (S.tries[P.id + i] || 0) * 0.03), b = (0.74 + pi * 0.011 + i * 0.03) * pk * help; f.forEach((x, k) => (x.wpm = Math.max(4, my * (b + [-0.16, -0.05, 0.06, 0.1][k] + (rng() - 0.5) * 0.05)))); if (i === 4) f[1] = { name: pilotOf(P.boss).name, bot: true, boss: true, wpm: Math.max(4, my * (0.93 + pi * 0.009) * pk * help), look: { ship: P.ship, paint: null, trail: P.trail, pilot: P.boss } }; return f; } // each lost try makes the next go a little easier

/* o: { mode, place, text, field, seed, race, players } */
function startRace(o) {
  endRace(); if (!worldNow || worldNow.place.id !== o.place) { if (worldNow) worldNow.free(); worldNow = buildWorld(o.place); }
  const lv = o.lv == null ? S.text : o.lv, n = o.text.length, my = myAvg(lv), rl = clamp((n * 47 * 60) / (my * 5), 900, 7000), r = (race = { o, lv, mode: o.mode, text: o.text, n, len: rl, t: -GO_AT, phase: "intro", idx: 0, typed: 0, errs: 0, streak: 0, best: 0, charge: 0, warps: 1, used: 0, warpT: 0, vel: 0, dist: 0, pulse: 0, fly: 0, seat: 0, racers: [], group: new THREE.Group(), bad: false, sent: 0, sentIdx: -1, lights: 0, keysLog: {} });
  const add = (x) => { const sl = x.me ? [0, 0] : SLOTS[r.seat++], m = sl && makeShip(Object.assign({ seed: r.racers.length, hero: x.me }, x.look)); Object.assign(x, { model: m, slot: sl, p: 0, pd: 0, vel: 0, coast: 0, done: 0, i: 0, z: 0, ph: r.racers.length * 1.7 }); if (sl) { m.position.set(sl[0] * LANE, sl[1], 0); r.group.add(m); } r.racers.push(x); return x; };
  r.me = add({ me: true, id: o.meId || "me", name: o.myName || "You", look: myLook() });
  for (const f of o.field || []) { if (f.bot) f.times = botTimes(seeded((o.seed || 1) + r.racers.length * 97), f.wpm, o.text); add(f); }
  r.setLook = (x, look) => { x.look = look; UI.dress(x); if (!x.model) return; const m = makeShip(Object.assign({ seed: x.ph }, look)); m.position.copy(x.model.position); r.group.remove(x.model); x.model.userData.free(); r.group.add(m); x.model = m; };
  // start and finish, with a crowd at each
  const mk = (main, zs) => { const g = new THREE.Group(); g.add(main); const ms = []; const st = new Kit(); void st; for (const s of [-1, 1]) for (const z of zs) ms.push(new THREE.Matrix4().compose(V3(s * 26, 1.5, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s < 0 ? 1.15 : -1.15, 0)), V3(1.1, 1.1, 1.1))); const im = new THREE.InstancedMesh(THINGS.stand(), bendy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }), { emi: "totalEmissiveRadiance += max(vec3(0.), diffuseColor.rgb - 1.);" }), ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; g.add(im, crowd(ms)); r.group.add(g); return g; };
  r.startG = mk(startLine(), [-10, 12]); r.finG = mk(finishGate(), [-14, 10]);
  const lampG = new THREE.Group(); r.lamps = [0, 1, 2].map((i) => { const m = new THREE.Mesh(sph(0.78, 20, 14), new THREE.MeshBasicMaterial({ color: 0x220606 })); m.position.set((i - 1) * 2.6, 11.2, 0.75); lampG.add(m); return m; }); r.startG.add(lampG);
  r.sparks = makeSparks(eq("party")); r.wfx = warpMesh(eq("warp")); r.group.add(r.sparks, r.wfx); worldNow.scene.add(r.group); SCROLL.value = 0; r.base = (hashOf(o.place + n) % 5) * 40; SND.mood(0.85); UI.raceStart(r); return r;
}
function endRace() { if (!race) return; const r = race; race = null; r.racers.forEach((x) => x.model && x.model.userData.free()); worldNow.scene.remove(r.group); [r.startG, r.finG, r.sparks, r.wfx].forEach((g) => g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); })); POST.u.warp.value = 0; POST.u.fade.value = 1; UI.raceEnd(); }

/* ---------- typing ---------- */
const FIX = { "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2013": "-", "\u2014": "-", "\u00a0": " " };
function typeKey(ch) {
  const r = race; if (!r || r.phase !== "go" || r.paused) return; ch = FIX[ch] || ch; const want = r.text[r.idx], easy = r.lv === 0, ok = ch === want || (easy && ch.toLowerCase() === want), k = want.toLowerCase(), log = (r.keysLog[k] = r.keysLog[k] || [0, 0, 0, 0]), now = performance.now();
  if (ok) { if (!r.bad) { log[0]++; const ms = now - r.keyAt; if (r.keyAt && ms < 4000) { log[2] += ms; log[3]++; } } r.keyAt = now; r.bad = false; r.idx++; r.typed++; r.streak++; r.best = Math.max(r.best, r.streak); r.pulse = 1; SND.key(r.streak, ch === " "); if (r.warps < 3) { r.charge++; if (r.charge >= 25) { r.charge = 0; r.warps++; SND.charge(); UI.flash("Warp ready"); } } if (r.streak === 25 || r.streak === 50 || r.streak % 100 === 0) UI.flash(r.streak + " in a row"); UI.typed(r); if (r.idx >= r.n) finishMe(); }
  else { r.errs++; if (!r.bad) { log[1]++; if (/[A-Z]/.test(want) && ch.toUpperCase() === want) (r.keysLog.caps = r.keysLog.caps || [0, 0, 0, 0])[1]++; } r.bad = true; r.streak = 0; r.charge = Math.max(0, r.charge - 5); r.shake = 0.25; SND.bad(); UI.typed(r, true); }
}
function useWarp() { // jump to the start of the next word
  const r = race; if (!r || r.phase !== "go" || r.paused || r.warps < 1) return; let e = r.text.indexOf(" ", r.idx); e = e < 0 ? r.n : e + 1; r.warps--; r.used++; r.idx = e; r.keyAt = 0; r.bad = false; r.warpT = 1; SND.warp(); UI.typed(r); UI.flash("Warp"); if (r.idx >= r.n) finishMe();
}
const wpmOf = (r) => { const t = r.me.done || r.t; return t > 0.8 ? r.typed / 5 / (t / 60) : 0; }, accOf = (r) => (r.typed + r.errs ? r.typed / (r.typed + r.errs) : 1);
function order(r) { return [...r.racers].sort((a, b) => (a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : a.gone !== b.gone ? (a.gone ? 1 : -1) : b.p - a.p)); }
function finishMe() {
  const r = race, m = r.me; m.p = 1; m.done = r.t; r.phase = "done"; r.doneAt = r.t; r.place = order(r).indexOf(m) + 1; m.wpm = wpmOf(r); r.sparkT = 0;
  for (const k in r.keysLog) { if (k === "caps") continue; const a = (S.keys[k] = S.keys[k] || [0, 0, 0]), q = r.keysLog[k]; if (q[3]) a[2] = Math.round(a[2] ? lerp(a[2], q[2] / q[3], 0.3) : q[2] / q[3]); a[0] += r.keysLog[k][0]; a[1] += r.keysLog[k][1]; if (a[0] + a[1] > 400) { a[0] *= 0.6; a[1] *= 0.6; } }
  const next = Math.min(...r.racers.filter((x) => x.bot).map((x) => x.times[r.n]), 1e9); if (r.mode === "friends") NET.send(true); r.tip = coach(r);
  r.got = reward({ mode: r.mode, lv: r.lv, place: r.place, field: r.racers.length, wpm: m.wpm, acc: accOf(r), letters: r.typed, combo: r.best, warps: r.used, race: r.o.race, photo: r.place === 1 && next - m.done < 1, gap: next < 1e8 ? (next - m.done) / m.done : 0, len: r.n }); r.place === 1 && r.mode !== "practice" ? SND.win() : SND.done(); UI.typed(r); UI.flash(r.mode === "practice" ? "Nice flying" : ["1st", "2nd", "3rd"][r.place - 1] || r.place + "th", true);
}

/* ---------- every frame ---------- */
const _v = V3();
function project(x, y, z) { _v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const d = Math.max(0, -_v.z - 14); _v.x += BEND.value.x * d * d; _v.y += BEND.value.y * d * d; const front = _v.z < -1; _v.applyMatrix4(cam.projectionMatrix); return front ? [(_v.x * 0.5 + 0.5) * innerWidth, (-_v.y * 0.5 + 0.5) * innerHeight] : null; }
const LOOK = V3(), POS = V3(), LK = V3();
function raceFrame(dt, now) {
  const r = race, me = r.me, t0 = r.t; if (!r.paused) r.t += r.mode === "friends" && r.nowT ? Math.max(dt, (now - r.nowT) / 1000) : dt; r.nowT = now; const t = r.t; // with friends the clock keeps real time, even if this tab was hidden
  if (t0 < 0) { const c = Math.floor((t + COUNT * 3) / COUNT); if (t >= -COUNT * 3 && c + 1 !== r.lights && c < 3) { r.lights = c + 1; UI.count(3 - c); SND.beep(); r.lamps.forEach((l, i) => l.material.color.setRGB(...(i <= c ? [4, 0.4, 0.2] : [0.13, 0.02, 0.02]))); if (r.phase === "intro") { r.phase = "count"; UI.phase(r); } } if (t >= 0) { r.phase = "go"; UI.count("Go"); SND.beep(true); r.lamps.forEach((l) => l.material.color.setRGB(0.3, 4, 0.8)); UI.phase(r); r.pulse = 1; } }
  me.p = r.idx / r.n;
  for (const x of r.racers) {
    if (x.bot) { while (x.i < r.n && x.times[x.i + 1] <= t) x.i++; if (!x.done && x.i >= r.n) { x.done = x.times[r.n]; x.p = 1; } else if (!x.done) x.p = x.i / r.n; }
    else if (!x.me && !x.done && x.net) x.p = Math.min(0.995, x.net.p + (x.net.w > 0 && t > 0 ? ((x.net.w * 5) / 60 / r.n) * Math.min(x.net.gap || 1.5, (now - x.net.at) / 1000) : 0));
    const old = x.dist || 0; if (x.done && x.pd > 0.96) { x.vel = Math.max(x.vel, 46); x.coast += (x.vel = lerp(x.vel, 74, dt * 0.8)) * dt; } else { x.pd += (x.p - x.pd) * (1 - Math.exp(-dt * (x.me && r.warpT > 0 ? 4.5 : 2.7))); }
    x.dist = x.pd * r.len + x.coast; if (dt > 0 && !r.paused) x.vel = lerp(x.vel, (x.dist - old) / dt, 1 - Math.exp(-dt * 7));
  }
  r.warpT = Math.max(0, r.warpT - dt * 1.05); r.pulse = Math.max(0, r.pulse - dt * 3.2); r.shake = Math.max(0, (r.shake || 0) - dt);
  const sp = clamp(me.vel / 90, 0, 1.4), wk = CALM ? 0 : Math.sin(Math.min(1, r.warpT) * PI) ** 0.8, D = me.dist; SCROLL.value = D + r.base; TIME.value = now / 1000;
  const bx = (Math.sin(D * 0.0021 + r.base) * 0.8 + Math.sin(D * 0.0009) * 0.6) * (r.phase === "intro" ? 0 : clamp(D / 260)), by = Math.sin(D * 0.0016 + 1) * clamp(D / 260); const A = CALM ? 0.4 : 1; BEND.value.set((bx * Math.sign(worldNow.bend[0]) + worldNow.bend[0] * 0.15 * clamp(D / 200)) * 0.00026 * A, (by * 0.5 + worldNow.bend[1] * 0.4 * clamp(D / 200)) * 0.00024 * A);
  worldNow.tick(SCROLL.value, clamp(sp * 0.5 + wk, 0, 1.2)); worldNow.track.userData.u.go.value = r.pulse; r.startG.position.z = D - 7.5; r.startG.visible = D < 90; r.finG.position.z = D - r.len - 7; r.finG.visible = r.finG.position.z > -560 && r.finG.position.z < 70;
  let pass = 0; for (const x of r.racers) {
    if (!x.model) continue; const d = x.dist - D; let z = d > 0 ? -44 * (1 - Math.exp(-d / 74)) - Math.max(0, d - 300) * (x.done ? 0.2 : 0) : 7 * (1 - Math.exp(d / 34)); if (t < 0) z = 0; if (x.z > 0.8 && z < -0.8 && x.zOld !== undefined && !x.me) pass++; x.zOld = x.z; x.z = x.me ? 0 : z; const m = x.model, sw = now / 1000 + x.ph, b = m.userData.body, warpZ = x.me ? -wk * 5.5 : 0;
    const enter = t < -COUNT * 3 ? ease(clamp((t + GO_AT) / 1.6 - x.ph * 0.05)) : 1; m.position.set(x.slot[0] * LANE + Math.sin(sw * 0.8) * 0.16, x.slot[1] + Math.sin(sw * 1.7) * 0.11 + (1 - enter) * 9, x.z + warpZ); const bank = -BEND.value.x * 1100 * clamp(x.vel / 40); b.rotation.set(Math.sin(sw * 1.3) * 0.014 + (x.me ? r.pulse * 0.012 : 0), 0, bank + Math.sin(sw * 0.9) * 0.035);
    m.userData.tick(now / 1000, x.gone ? 0.03 : t < 0 ? 0.12 + (t > -COUNT * 3 ? 0.14 + 0.08 * Math.sin(now * 0.03) : 0) : clamp(0.2 + x.vel / 95 + (x.me ? wk * 0.8 + r.pulse * 0.08 : 0), 0.15, 1.45));
  } if (pass) SND.pass();
  SND.engine(clamp(sp + wk * 0.7, 0, 1.6), false);
  // camera: sweep past the grid, then chase, then circle the ship after the finish
  const q = clamp((t + GO_AT) / INTRO), e = ease(q), wide = clamp((1.5 - innerWidth / innerHeight) * 1.1, 0, 0.8); POS.set(2.7 - bx * 0.7, 5.3 + sp * 0.3, 13.6 + sp * 1.3 - wk * 1.5 + wide * 7); LOOK.set(0.5 + bx * 2.4, 1.3, -15);
  if (q < 1) { const a = lerp(-2.5, 0, e), R0 = lerp(17, 14, e); _v.set(Math.sin(a) * R0 + 1, lerp(1.4, 5.3, e), Math.cos(a) * R0 - 2 * (1 - e)); POS.lerp(_v, 1 - e * e); LOOK.lerp(LK.set(0, 0.8, 0), 1 - e * e); }
  if (r.phase === "done") { const u = t - r.doneAt, k = ease(clamp((u - 0.5) / 1.8)), a = 0.35 + u * 0.32; _v.set(Math.sin(a) * 10.5, 3 + Math.sin(u * 0.4) * 1.3, Math.cos(a) * 10.5); POS.lerp(_v, k); LOOK.lerp(LK.set(0, 0.35, 0), k); r.sparkT += dt; r.sparks.material.uniforms.k.value = r.sparkT; r.sparks.position.set(0, 2.5, -9 + Math.min(6, u * 3)); }
  const sh = CALM ? 0 : (r.shake || 0) * 0.35 + wk * 0.12; cam.position.copy(POS).add(LK.set((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh, 0)); cam.up.set(CALM ? 0 : BEND.value.x * 260, 1, 0).normalize(); cam.lookAt(LOOK); cam.fov = 58 + sp * 5 + wk * 17 + wide * 6; const w = innerWidth, h = innerHeight; cam.aspect = w / h; const pan = UI.panelPx(); cam.setViewOffset(w, h, 0, pan * 0.5, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  POST.u.warp.value = wk * 0.6; r.wfx.position.set(cam.position.x * 0.5, 0, 0); r.wfx.userData.set(wk, dt); POST.u.ctr.value.set(0.5, 0.5 + (pan * 0.5) / h + 0.08); POST.u.time.value = (now / 1000) % 60; POST.render(worldNow.scene, cam); UI.raceTick(r, now);
  if (r.mode === "friends") NET.tick(now); if (r.phase === "done" && !r.shown && t - r.doneAt > 2.3) { r.shown = true; UI.results(r); }
}
