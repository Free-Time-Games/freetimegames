/* Splatypus blasters: the eight blasters (numbers and models), and everything that flies through the air.
   dmg = strength of each blob, rate = shots a second, cost = paint used (the tank holds 100), n = blobs per shot,
   speed in metres a second, grav = how much it drops, splat = size of the paint it leaves. */
"use strict";
const BL = {
  squirt: { name: "Squirter", tip: "Quick and accurate", pal: ["pink", "violet"], col: "#ff2f92", dmg: 15, rate: 6.6, cost: 2.6, speed: 52, grav: 7, spread: 0.5, size: 0.13, splat: 0.85, knock: 2, range: 60, kick: 0.5, snd: "squirt" },
  scatter: { name: "Splatterbox", tip: "Huge splash up close", pal: ["orange", "gold"], col: "#ff7a1a", dmg: 9.5, rate: 1.5, cost: 11, n: 10, speed: 42, grav: 12, spread: 5.2, size: 0.12, splat: 0.85, knock: 6, range: 17, kick: 1.7, snd: "scatter" },
  soak: { name: "Croc Soaker", tip: "Never stops spraying", pal: ["aqua", "lime"], col: "#12d8d0", dmg: 7.2, rate: 16, cost: 1.55, speed: 34, grav: 13, spread: 2.4, size: 0.12, splat: 0.8, knock: 1, range: 26, kick: 0.22, snd: "soak", spin: true },
  bubble: { name: "Bubble Mortar", tip: "Bouncing bubbles that burst", pal: ["violet", "pink", "aqua"], col: "#9a4dff", dmg: 52, rate: 1.35, cost: 13, speed: 23, grav: 15, spread: 0.6, size: 0.34, splat: 1.9, boom: 3.5, knock: 8, range: 40, kick: 1.4, snd: "bubble", bounce: 1 },
  boomer: { name: "Paint Boomerang", tip: "Hits them going out and coming back", pal: ["gold", "red"], col: "#ffc814", dmg: 36, rate: 2.1, cost: 8, speed: 27, grav: 0, spread: 0, size: 0.5, splat: 0.8, knock: 4, range: 20, kick: 1.1, snd: "boomer", throw: true },
  ray: { name: "Rainbow Ray", tip: "One long rainbow beam", pal: RAINBOW, col: "#ff2f92", dmg: 9.4, rate: 12, cost: 1.9, spread: 0, size: 0.35, splat: 0.8, knock: 1, range: 27, kick: 0.1, snd: "ray", beam: true },
  long: { name: "Long Neck", tip: "Hold to charge, then let go", pal: ["blue", "aqua"], col: "#2f86ff", dmg: 115, rate: 1.7, cost: 15, spread: 0, size: 0.3, splat: 0.9, knock: 9, range: 90, kick: 2.2, snd: "long", charge: 0.62 },
  bees: { name: "Bee Bottler", tip: "Bees find their own way", pal: ["gold", "orange"], col: "#ffc814", dmg: 12, rate: 2, cost: 8.5, n: 4, speed: 21, grav: 0, spread: 11, size: 0.12, splat: 0.7, knock: 1, range: 40, kick: 0.7, snd: "bees", home: 9 },
};
const BL_IDS = Object.keys(BL);

/* ---------- models: the nose points along -z, the handle is near 0,0,0 ---------- */
const GUNS = (() => {
  const plast = { gloss: 0.55 }, soft = { gloss: 0.25 }, C = (g, m, c, o = plast) => (b) => b.add(g, c, m, o);
  const grip = (b, c, z = 0.02) => { b.add(P.rbox(0.07, 0.2, 0.1, 0.03), c, T(0, -0.13, z, 0.25), soft); b.add(P.arc(0.16, Math.PI, 10), c, T(0, -0.055, z - 0.085, 0, Math.PI / 2, Math.PI, 0.05), soft); };
  const pipe = (b, r, z0, z1, c, y = 0, x = 0, s = 14, o = plast) => b.add(P.cyl(1, 1, s), c, T(x, y, (z0 + z1) / 2, Math.PI / 2, 0, 0, r, Math.abs(z1 - z0), r), o);
  const ringZ = (b, r, t, z, c, y = 0, x = 0, o = plast) => b.add(P.ring(t / r, 18, 8), c, T(x, y, z, 0, 0, 0, r), o);
  const M = {
    squirt(b) { b.add(P.rbox(0.13, 0.15, 0.44, 0.05), "#ff2f92", T(0, 0.02, -0.12), plast); b.add(P.rbox(0.135, 0.05, 0.4, 0.02), "#ffffff", T(0, 0.02, -0.12), plast); pipe(b, 0.05, -0.33, -0.56, "#12d8d0", 0.03); ringZ(b, 0.062, 0.018, -0.36, "#ffc814", 0.03); ringZ(b, 0.066, 0.024, -0.56, "#ffc814", 0.03); b.add(P.rbox(0.05, 0.05, 0.12, 0.02), "#9a4dff", T(0, 0.11, -0.3), plast); b.add(P.rbox(0.1, 0.09, 0.1, 0.03), "#9a4dff", T(0, 0.02, 0.13), plast); grip(b, "#3b2a6a"); return { muz: [0, 0.03, -0.6], tank: ["s", 0, 0.16, -0.05, 0.09, 0.12], left: [0, -0.04, -0.3] }; },
    scatter(b) { b.add(P.rbox(0.2, 0.17, 0.42, 0.06), "#ff7a1a", T(0, 0.01, -0.1), plast); for (const [x, y] of [[-0.058, 0.035], [0.058, 0.035], [0, -0.05]]) { pipe(b, 0.05, -0.28, -0.58, "#5a3bd6", y, x); b.add(P.lathe([[0.05, 0], [0.074, 0.1], [0.085, 0.1], [0.06, 0]], 14), "#ffc814", T(x, y, -0.55, -Math.PI / 2), plast); } b.add(P.rbox(0.22, 0.05, 0.16, 0.025), "#ffc814", T(0, 0.1, -0.16), plast); b.add(P.rbox(0.09, 0.13, 0.28, 0.04), "#ff7a1a", T(0, -0.03, 0.2, 0.18), plast); b.add(P.rbox(0.1, 0.15, 0.04, 0.02), "#5a3bd6", T(0, -0.055, 0.34, 0.18), soft); grip(b, "#5a3bd6", 0.03); return { muz: [0, 0.01, -0.66], tank: ["c", 0.16, 0.02, -0.08, 0.075, 0.24, "z"], left: [0, -0.08, -0.36] }; },
    soak(b) { const g = "#2ec27e"; b.add(P.rbox(0.17, 0.13, 0.5, 0.05), g, T(0, 0, -0.1), plast); b.add(P.rbox(0.15, 0.06, 0.34, 0.025), g, T(0, 0.055, -0.46), plast); b.add(P.rbox(0.15, 0.045, 0.32, 0.02), "#1f9a62", T(0, -0.035, -0.45, 0.1), plast); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { b.add(P.cone(5), "#fff8e4", T(s * 0.066, 0.02, -0.34 - i * 0.058, Math.PI, 0, 0, 0.014, 0.038, 0.014), plast); b.add(P.cone(5), "#fff8e4", T(s * 0.06, -0.006, -0.37 - i * 0.05, 0, 0, 0, 0.012, 0.03, 0.012), plast); } for (const s of [-1, 1]) { b.add(P.ball(0.7), "#ffc814", T(s * 0.055, 0.1, -0.3, 0, 0, 0, 0.042), plast); b.add(P.ball(0.5), "#14102a", T(s * 0.068, 0.108, -0.33, 0, 0, 0, 0.018, 0.026, 0.018), plast); } for (let i = 0; i < 4; i++) b.add(P.cone(4), "#1f9a62", T(0, 0.075, 0.12 - i * 0.0, 0, 0, 0, 0.02, 0.05, 0.02), plast); pipe(b, 0.03, -0.55, -0.68, "#12d8d0", 0.01); grip(b, "#14583c"); return { muz: [0, 0.01, -0.7], tank: ["c", 0, 0.145, 0.02, 0.085, 0.3, "z"], left: [0, -0.06, -0.3] }; },
    bubble(b) { pipe(b, 0.085, 0.14, -0.3, "#9a4dff"); b.add(P.lathe([[0.08, 0], [0.1, 0.1], [0.17, 0.24], [0.2, 0.27], [0.2, 0.29], [0.16, 0.28], [0.085, 0.12], [0.06, 0]], 20), "#ff6fb5", T(0, 0, -0.27, -Math.PI / 2), plast); ringZ(b, 0.092, 0.02, -0.02, "#ffffff"); ringZ(b, 0.092, 0.02, -0.2, "#ffffff"); b.add(P.ball(), "#ffc814", T(0, 0, 0.17, 0, 0, 0, 0.09, 0.09, 0.06), plast); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; b.add(P.ball(0.5), "#12d8d0", T(Math.cos(a) * 0.19, Math.sin(a) * 0.19, -0.55, 0, 0, 0, 0.022), plast); } b.add(P.rbox(0.05, 0.09, 0.09, 0.02), "#4a2a9a", T(0, -0.09, -0.02), soft); grip(b, "#4a2a9a", 0.03); return { muz: [0, 0, -0.6], tank: ["s", 0, 0.16, -0.05, 0.1, 0.1], left: [0, -0.08, -0.24] }; },
    boomer(b) { const o = P.slab([[-0.36, -0.2], [-0.27, -0.24], [-0.04, 0.0], [0, 0.03], [0.04, 0.0], [0.27, -0.24], [0.36, -0.2], [0.3, -0.08], [0.09, 0.15], [0, 0.18], [-0.09, 0.15], [-0.3, -0.08]], 0.045, 0.015); b.add(o, "#c8642a", T(0, 0.06, -0.14, 0.35, 0, 0.5), plast); for (const s of [-1, 1]) for (const [k, c] of [[0.42, "#ffc814"], [0.62, "#ffffff"], [0.8, "#12d8d0"]]) b.add(P.rbox(0.045, 0.135, 0.056, 0.012), c, T(0, 0.06, -0.14, 0.35, 0, 0.5).multiply(T(s * lerp(0.02, 0.31, k), lerp(0.09, -0.15, k), 0, 0, 0, s * -0.72)), plast); b.add(P.ball(), "#ff2f92", T(0, 0.06, -0.14, 0.35, 0, 0.5).multiply(T(0, 0.1, 0, 0, 0, 0, 0.05, 0.05, 0.034)), plast); return { muz: [0, 0.1, -0.3], tank: null, left: null, hold: true }; },
    ray(b) { b.add(P.rbox(0.14, 0.16, 0.34, 0.06), "#f4f1ff", T(0, 0.01, -0.02), plast); pipe(b, 0.035, -0.18, -0.6, "#cfd4ff", 0.02); RAINBOW.slice(0, 6).forEach((c, i) => ringZ(b, 0.085 - i * 0.007, 0.018, -0.24 - i * 0.055, PAINT[c], 0.02, 0, { gloss: 0.5, emit: 1.7 })); b.add(P.ico(0), "#ffffff", T(0, 0.02, -0.62, 0, 0, 0, 0.05, 0.05, 0.07), { gloss: 1, emit: 2 }); for (const s of [-1, 1]) b.add(P.slab([[0, 0], [0.16, 0.1], [0.2, 0.02], [0.05, -0.06]], 0.02, 0.006), "#ff2f92", T(s * 0.07, 0.03, 0.08, 0, s > 0 ? Math.PI / 2 - 0.5 : Math.PI / 2 + 0.5), plast); grip(b, "#6a5bd0", 0.02); return { muz: [0, 0.02, -0.68], tank: ["s", 0, 0.13, 0.03, 0.075, 0.09], left: [0, -0.06, -0.24] }; },
    long(b) { b.add(P.rbox(0.1, 0.13, 0.46, 0.04), "#2f86ff", T(0, 0, -0.06), plast); pipe(b, 0.034, -0.28, -0.98, "#ffffff", 0.02); for (let i = 0; i < 4; i++) ringZ(b, 0.042, 0.014, -0.42 - i * 0.14, i % 2 ? "#12d8d0" : "#2f86ff", 0.02); b.add(P.ball(), "#12d8d0", T(0, 0.02, -0.98, 0, 0, 0, 0.055, 0.05, 0.05), plast); b.add(P.cone(8), "#1a2a5a", T(0, 0.045, -1.03, -Math.PI / 2 + 0.3, 0, 0, 0.02, 0.09, 0.02), plast); for (const s of [-1, 1]) b.add(P.ball(0.6), "#14102a", T(s * 0.036, 0.045, -0.99, 0, 0, 0, 0.013), { gloss: 1 }); pipe(b, 0.04, 0.06, -0.22, "#1a2a5a", 0.12); ringZ(b, 0.044, 0.012, -0.22, "#ffc814", 0.12); ringZ(b, 0.04, 0.012, 0.06, "#ffc814", 0.12); b.add(P.rbox(0.07, 0.12, 0.26, 0.035), "#2f86ff", T(0, -0.02, 0.24, 0.12), plast); grip(b, "#1a2a5a", 0.04); return { muz: [0, 0.02, -1.08], tank: ["c", 0, -0.1, -0.2, 0.045, 0.16, "z"], left: [0, -0.05, -0.36] }; },
    bees(b) { const y = "#ffc814", k = "#2a1c10"; b.add(P.rbox(0.13, 0.14, 0.34, 0.05), y, T(0, 0, -0.02), plast); for (let i = 0; i < 3; i++) b.add(P.rbox(0.136, 0.146, 0.05, 0.02), k, T(0, 0, 0.06 - i * 0.1), plast); b.add(P.lathe([[0.05, 0], [0.11, 0.06], [0.12, 0.13], [0.1, 0.2], [0.06, 0.24], [0.04, 0.2], [0.05, 0.05]], 6), "#ffa51a", T(0, 0.01, -0.18, -Math.PI / 2), plast); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; b.add(P.cyl(1, 1, 6), "#7a4a10", T(Math.cos(a) * 0.075, 0.01 + Math.sin(a) * 0.075, -0.36, Math.PI / 2, 0, 0, 0.026, 0.08, 0.026), soft); } for (const s of [-1, 1]) b.add(P.ball(0.8), "#dff4ff", T(s * 0.13, 0.1, 0.03, 0.3, s * 0.4, s * -0.5, 0.12, 0.016, 0.07), { gloss: 0.9 }); grip(b, k, 0.03); return { muz: [0, 0.01, -0.44], tank: ["s", 0, 0.15, -0.04, 0.095, 0.11], left: [0, -0.05, -0.26] }; },
  };
  const out = {}; const make = (id) => { if (out[id]) return out[id]; const b = new Geo(), i = M[id](b); return (out[id] = Object.assign({ geo: b.done() }, i)); };
  /* see-through tank with paint sloshing inside */
  const liqMat = () => new THREE.ShaderMaterial({ transparent: true, uniforms: { fill: { value: 1 }, c1: { value: PC.pink.clone() }, c2: { value: PC.violet.clone() }, slosh: { value: new THREE.Vector2() }, uT: U.uT, uSun: U.uSun, uSky: U.uSky, uSunC: U.uSunC, y0: { value: 0 }, y1: { value: 1 } }, vertexShader: "varying vec3 p,n,w; void main(){ p=(modelMatrix*vec4(position,1.)).xyz-(modelMatrix*vec4(0.,0.,0.,1.)).xyz; n=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }",
    fragmentShader: "varying vec3 p,n,w; uniform float fill,uT,y1; uniform vec3 c1,c2,uSun,uSky,uSunC; uniform vec2 slosh; void main(){ vec3 N=normalize(n),V=normalize(cameraPosition-w); float f=1.-max(dot(N,V),0.); float lv=(fill*2.-1.)*y1+p.x*slosh.x+p.z*slosh.y+sin(p.x*70.+uT*5.)*.0025; float in_=step(p.y,lv); vec3 c=mix(c1,c2,.5+.5*sin(p.x*26.+p.y*30.+uT*2.+sin(p.z*20.-uT)))*(.55+.45*max(dot(N,uSun),0.))*(uSky*.6+uSunC*.5)+c1*.16; float top=smoothstep(.012,.0,abs(p.y-lv))*in_; c+=top*.7; float sp=pow(max(dot(N,normalize(vec3(-.35,.75,.55))),0.),40.); vec3 g=vec3(.85,.95,1.)*(pow(f,2.)*.7+sp*1.6); gl_FragColor=vec4(mix(g,c+g,in_),max(in_*.97,clamp(.13+pow(f,2.)*.6+sp,0.,1.))); }" });
  const tankMesh = (t) => { const [k, x, y, z, r, h, ax] = t, m = new THREE.Mesh(k === "s" ? P.ball(1.3) : P.cyl(1, 1, 18), liqMat()); if (k === "s") m.scale.set(r, h, r * 1.05); else { m.scale.set(r, h, r); if (ax === "z") m.rotation.x = Math.PI / 2; } m.position.set(x, y, z); m.material.uniforms.y1.value = k === "s" ? h : ax === "z" ? r : h / 2; m.renderOrder = 3; return m; };
  return { make, tankMesh, ids: BL_IDS };
})();

/* ---------- things that can be hit, and things that fly ---------- */
const TG = [];           // everything that can be splatted: { p (feet), r, h, team, hit(damage, info) }
const SHOTS = [], BANGS = [];
const boomGeo = (() => { let m; return () => { if (!m) { m = new THREE.InstancedMesh(new THREE.BufferGeometry().copy(GUNS.make("boomer").geo), MAT.plain, 8); m.frustumCulled = false; m.castShadow = true; m.count = 0; scene.add(m); } return m; }; })();
const _a = V(), _b = V(), _c = V(), _d = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V();

/* does the path a->b pass through target t (an upright capsule)? returns 0-1 along it, or 2 */
function hitsTarget(a, b, t, rad) {
  const R0 = t.r + rad, dx = b.x - a.x, dz = b.z - a.z, ox = a.x - t.p.x, oz = a.z - t.p.z, A = dx * dx + dz * dz; let s = A > 1e-9 ? clamp(-(ox * dx + oz * dz) / A) : 0; const cx = ox + dx * s, cz = oz + dz * s, d2 = cx * cx + cz * cz; if (d2 > R0 * R0) return 2;
  if (A > 1e-9) s = Math.max(0, s - Math.sqrt((R0 * R0 - d2) / A)); const y = a.y + (b.y - a.y) * s; if (y > t.p.y - rad && y < t.p.y + t.h + rad) return s;
  const s2 = Math.min(1, s + Math.sqrt((R0 * R0 - d2) / Math.max(A, 1e-6)) * 2), y2 = a.y + (b.y - a.y) * s2; const lo = t.p.y - rad, hi = t.p.y + t.h + rad; if ((y > hi && y2 < hi) || (y < lo && y2 > lo)) return s; return 2;
}
function shoot(o) { const s = Object.assign({ p: V(), v: V(), g: 0, r: 0.15, dmg: 10, col: PC.pink, splat: 0.8, life: 3, bounce: 0, pierce: 0, home: 0, boom: 0, team: 1, kind: 0, knock: 2, seen: null, t: 0, mul: 1 }, o); if (SHOTS.length < 260) SHOTS.push(s); return s; }

/* a splash that hits everything nearby */
function boom(p, r, dmg, col, o = {}) {
  const team = o.team || 1; FX.ring(_a.set(p.x, Math.max(p.y, W.ground(p.x, p.z, p.y + 1) + 0.05), p.z), 0.3, r * 1.25, 0.4, col); FX.spark(p, 14, [col, PC.gold], { v: r * 3, s: 0.3, T: 0.35 }); FX.burst(p, 10 + r * 6, o.pal || col, { v: 3 + r * 1.5, s: 0.13 }); FX.glow(p, r * 1.5, col, 1);
  const gy = W.ground(p.x, p.z, p.y + 1); if (p.y - gy < r + 1) { PNT.add(p.x, p.z, r * 0.78, col, o.pt || team); for (let i = 0; i < 4; i++) { const a = Math.random() * TAU; PNT.add(p.x + Math.cos(a) * r * 0.62, p.z + Math.sin(a) * r * 0.62, r * 0.42, o.pal ? pick(o.pal) : col, o.pt || team); } }
  SFX.at("boom", p, o.quiet ? 0.5 : 1); if (o.shake !== 0 && PL.p) { const d = PL.p.distanceTo(p); if (d < 16) PL.shake(0.35 * (1 - d / 16) * (o.shake || 1)); }
  for (const t of TG.slice()) { if (t.team === team || t.dead || t === o.skip || t.noBoom) continue; const d = Math.hypot(t.p.x - p.x, t.p.y + t.h * 0.5 - p.y, t.p.z - p.z) - t.r; if (d > r) continue; const k = 1 - 0.5 * clamp(d / r); _d.set(t.p.x - p.x, 0.35, t.p.z - p.z).normalize(); t.hit(dmg * k, { dir: _d, knock: (o.knock ?? 7) * k, col, src: o.src || "boom", at: _c.set(t.p.x, t.p.y + t.h * 0.6, t.p.z), by: o.by, deep: (o.deep || 0) + 1 }); }
}

function updateShots(dt) {
  let bn = 0; const bg = boomGeo();
  for (let i = SHOTS.length - 1; i >= 0; i--) {
    const s = SHOTS[i]; s.t += dt; let dead = s.t > s.life; _a.copy(s.p);
    if (s.kind === "boomer") { // out, round and back to your paw
      const back = s.t > s.out; if (back) { _d.copy(s.own.p).setY(s.own.p.y + 1.1).sub(s.p); const d = _d.length(); if (d < 1.1) dead = true; _d.multiplyScalar(1 / d); s.v.lerp(_d.multiplyScalar(30), 1 - Math.exp(-7 * dt)); if (!s.back) { s.back = true; s.seen.clear(); } } else s.v.addScaledVector(s.side, dt * 16 * s.curve);
      s.paint = (s.paint || 0) - dt; if (s.paint < 0) { s.paint = 0.05; const y = W.ground(s.p.x, s.p.z, s.p.y); if (s.p.y - y < 3) PNT.add(s.p.x, s.p.z, s.splat, s.col); }
      if (bn < 8) { _q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, s.t * 22)); _m.compose(s.p, _q, _s.set(2.1, 2.1, 2.1)); bg.setMatrixAt(bn++, _m); } FX.glow(s.p, 0.7, s.col, 0.35);
    }
    if (s.home) { // look for someone to follow
      if (!s.tgt || s.tgt.dead) { let bd = 26; s.tgt = null; for (const t of TG) { if (t.team === s.team || t.dead || t.quiz || t.shy) continue; const d = Math.hypot(t.p.x - s.p.x, t.p.z - s.p.z), dot = ((t.p.x - s.p.x) * s.v.x + (t.p.z - s.p.z) * s.v.z) / (d * s.v.length() + 0.01); if (d - dot * 6 < bd && (dot > 0 || d < 6)) { bd = d - dot * 6; s.tgt = t; } } }
      if (s.tgt) { const sp = s.v.length(); _d.set(s.tgt.p.x - s.p.x, s.tgt.p.y + s.tgt.h * 0.55 - s.p.y, s.tgt.p.z - s.p.z).normalize().multiplyScalar(sp); s.v.lerp(_d, 1 - Math.exp(-s.home * dt)).setLength(sp); }
    }
    s.v.y -= s.g * dt; _b.copy(s.p).addScaledVector(s.v, dt); if (s.kind === "bee") { _b.x += Math.sin(s.t * 23 + s.ph) * dt * 2.4; _b.y += Math.cos(s.t * 19 + s.ph) * dt * 2.4; }
    // did it splat anyone?
    let bt = 2, hit = null; for (const t of TG) { if (t.dead || t.team === s.team || (t.quiz && s.team !== 1) || (t.mine && s.by !== PL) || (s.seen && s.seen.has(t))) continue; if (Math.abs(t.p.x - s.p.x) > 6 || Math.abs(t.p.z - s.p.z) > 6) continue; const k = hitsTarget(_a, _b, t, s.r); if (k < bt) { bt = k; hit = t; } }
    if (s.team === 2 && !hit && PL.alive && !PL.ghost) { const k = hitsTarget(_a, _b, PL, s.r + 0.05); if (k < 2) { bt = k; hit = PL; } }
    const wall = W.trace(_a, _b, Math.min(s.r, 0.2)) && HIT.t < bt;
    if (wall) { s.p.copy(HIT.p); const n = _c.copy(HIT.n);
      if (s.kind === "boomer") { if (!s.back) { s.t = s.out; s.v.multiplyScalar(-0.4); s.p.addScaledVector(n, 0.4); FX.splatAt(HIT.p, n, s.splat, s.col); } else s.p.copy(_b); }
      else if (s.bounce > 0) { s.bounce--; s.p.addScaledVector(n, s.r + 0.03); s.v.addScaledVector(n, -1.75 * s.v.dot(n)).multiplyScalar(s.boom ? 0.72 : 0.95); FX.splatAt(HIT.p, n, s.splat * 0.6, s.col, s.team); SFX.at("bounce", s.p, 0.5); if (s.dmg) s.dmg *= s.boom ? 1 : 0.9; s.rico = true; }
      else { dead = true; this_splash(s, HIT.p, n); } }
    else if (hit) {
      s.p.copy(_a).lerp(_b, bt); (s.seen = s.seen || new Set()).add(hit);
      if (s.boom) { this_splash(s, s.p, _c.set(0, 1, 0), hit); dead = true; }
      else { _d.copy(s.v).normalize(); hit.hit(s.dmg * s.mul, { dir: _d, knock: s.knock, col: s.col, src: s.src || "shot", at: _c.copy(s.p), by: s.by, crit: s.crit, shot: s, deep: s.deep || 0 }); if (s.team === 1 && s.kind !== "boomer") FX.burst(s.p, 3, s.col, { v: 4, s: 0.08 }); if (s.kind !== "boomer") { if (s.pierce > 0) { s.pierce--; s.p.copy(_b); } else { dead = true; if (s.splat && s.p.y - W.ground(s.p.x, s.p.z, s.p.y) < 2.6) PNT.add(s.p.x, s.p.z, s.splat * 0.8, s.team === 2 && !s.paint2 ? null : s.col, s.pt || s.team); } } }
    } else s.p.copy(_b);
    if (s.p.y < W.floor) dead = true;
    if (dead) { if (s.t > s.life && s.boom && !wall && !hit) this_splash(s, s.p, _c.set(0, 1, 0)); SHOTS.splice(i, 1); if (s.done) s.done(); continue; }
    if (s.kind === "bee") { FX.ball(s.p, 0.13, s.v, PC.gold); const w = Math.sin(s.t * 90) * 0.1; FX.sprite(s.p.x, s.p.y + 0.13 + w, s.p.z, 0.11, 0, 0, 0, 3, 1, 1, 1, 1); FX.sprite(s.p.x, s.p.y, s.p.z, 0.075, s.v.x * 0.01, s.v.y * 0.01, s.v.z * 0.01, 0, 0.03, 0.02, 0.01, 1); }
    else if (s.kind === "bubble") { FX.sprite(s.p.x, s.p.y, s.p.z, s.r * 1.25, 0, 0, 0, 3, 1, 1, 1, 1); FX.ball(s.p, s.r * 0.62, null, s.col); }
    else if (s.kind !== "boomer" && s.kind !== "none") { FX.ball(s.p, s.r * (s.team === 2 ? 1.1 : 1), s.v, s.col); if (s.team === 2 && !s.paint2) FX.glow(s.p, s.r * 3.2, GLOOP_GLOW, 0.5); if (s.crit || s.big) FX.glow(s.p, s.r * 3, s.col, 0.6); }
  }
  bg.count = bn; bg.instanceMatrix.needsUpdate = true;
  for (let i = BANGS.length - 1; i >= 0; i--) { const b = BANGS[i]; b.t -= dt; if (b.t <= 0) { BANGS.splice(i, 1); b.f(); } }
}
const GLOOP = new THREE.Color(0.16, 0.05, 0.36), GLOOP_GLOW = new THREE.Color(0.5, 0.12, 1);
const later = (t, f) => BANGS.push({ t, f });
function this_splash(s, p, n, hit) {
  if (s.boom) { boom(p, s.boom, s.dmg * s.mul, s.col, { team: s.team, knock: s.knock, src: s.src || "boom", by: s.by, pal: s.pal, pt: s.pt, deep: s.deep }); if (s.kids) for (let i = 0; i < s.kids; i++) { const a = Math.random() * TAU; shoot({ p: p.clone().addScaledVector(n, 0.4), v: V(Math.cos(a) * 6, 7 + Math.random() * 3, Math.sin(a) * 6), g: 17, r: 0.2, dmg: s.dmg * 0.4, boom: s.boom * 0.55, col: PC[pick(RAINBOW)], team: s.team, by: s.by, life: 2, src: "kid", deep: (s.deep || 0) + 1 }); } return; }
  if (s.team === 2 && !s.paint2) { PNT.add(p.x, p.z, s.splat, null); FX.burst(p, 5, GLOOP, { v: 3, s: 0.09, land: false }); SFX.at("gloop", p, 0.5); return; }
  const won = FX.splatAt(p, n, s.splat, s.col, s.pt || s.team, _d.copy(s.v).normalize()); if (s.by && s.by.painted) s.by.painted(won); FX.burst(p, 2, s.col, { v: 3, s: 0.07 }); if (Math.random() < 0.6) SFX.at("splat", p, 0.35);
}
