/* Splatypus world: what is solid, how high the ground is, how critters find their way to you,
   and the sky, ground, grass and water that every arena shares. The arenas themselves are in maps.js. */
"use strict";
const W = {
  group: null, solids: [], cells: new Map(), movers: [], anims: [], pads: [], spawns: [], eskies: [], a: 44, b: 40, h: () => 0, water: -99, theme: null, floor: -60,
  /* ---------- solid things: boxes (which can turn, and can be ramps) and cylinders ---------- */
  box(x, z, y0, y1, w, d, yaw = 0, o = {}) { const s = Object.assign({ t: 0, x, z, y0, y1, hw: w / 2, hd: d / 2, c: Math.cos(yaw), s: Math.sin(yaw), rise: 0 }, o); s.top = y1 + Math.max(0, s.rise); this.put(s, Math.hypot(w, d) / 2); return s; },
  cyl(x, z, y0, y1, r, o = {}) { const s = Object.assign({ t: 1, x, z, y0, y1, r, rise: 0, top: y1 }, o); this.put(s, r); return s; },
  put(s, R0) { s.R = R0; if (s.mover) { this.movers.push(s); return; } this.solids.push(s); const g = 6; for (let i = Math.floor((s.x - R0 - 1) / g); i <= Math.floor((s.x + R0 + 1) / g); i++) for (let j = Math.floor((s.z - R0 - 1) / g); j <= Math.floor((s.z + R0 + 1) / g); j++) { const k = i * 100003 + j; let c = this.cells.get(k); if (!c) this.cells.set(k, (c = [])); c.push(s); } },
  drop(s) { s.gone = true; let i = this.solids.indexOf(s); if (i >= 0) this.solids.splice(i, 1); i = this.movers.indexOf(s); if (i >= 0) this.movers.splice(i, 1); for (const [k, c] of this.cells) { const j = c.indexOf(s); if (j >= 0) { c.splice(j, 1); if (!c.length) this.cells.delete(k); } } },
  near(x, z) { const c = this.cells.get(Math.floor(x / 6) * 100003 + Math.floor(z / 6)) || NONE; return this.movers.length ? c.concat(this.movers) : c; },
  /* where a point is in a box's own space */
  loc(s, x, z) { const dx = x - s.x, dz = z - s.z; LX = dx * s.c - dz * s.s; LZ = dx * s.s + dz * s.c; },
  topAt(s, x, z) { if (!s.rise) return s.y1; this.loc(s, x, z); return s.y1 + s.rise * clamp((LZ + s.hd) / (2 * s.hd)); },
  over(s, x, z, pad) { if (s.t) { const dx = x - s.x, dz = z - s.z, r = s.r + pad; return dx * dx + dz * dz < r * r; } this.loc(s, x, z); return Math.abs(LX) < s.hw + pad && Math.abs(LZ) < s.hd + pad; },
  /* highest place to stand at x,z that is not above y */
  ground(x, z, y, pad = 0.22) { let h = this.h(x, z); GS = null; for (const s of this.near(x, z)) { if (s.ghost || !this.over(s, x, z, pad)) continue; const t = this.topAt(s, x, z); if (t <= y && t > h) { h = t; GS = s; } } return h; },
  /* push a standing body out of walls */
  push(p, r, H, step) {
    let hit = null;
    for (let it = 0; it < 2; it++) for (const s of this.near(p.x, p.z)) {
      if (s.ghost || p.y + H <= s.y0 || p.y >= s.top) continue; const t = this.topAt(s, p.x, p.z);
      if (s.t) { const dx = p.x - s.x, dz = p.z - s.z, R0 = s.r + r, d2 = dx * dx + dz * dz; if (d2 >= R0 * R0 || p.y + step >= t) continue; const d = Math.sqrt(d2) || 0.001; p.x = s.x + (dx / d) * R0; p.z = s.z + (dz / d) * R0; HN.set(dx / d, 0, dz / d); hit = s; continue; }
      this.loc(s, p.x, p.z); if (Math.abs(LX) >= s.hw + r || Math.abs(LZ) >= s.hd + r) continue;
      if (s.rise) { const near = s.y1 + s.rise * clamp((clamp(LZ, -s.hd, s.hd) + s.hd) / (2 * s.hd)); if (p.y + step >= near) continue; } else if (p.y + step >= t) continue;
      const qx = clamp(LX, -s.hw, s.hw), qz = clamp(LZ, -s.hd, s.hd); let nx = LX - qx, nz = LZ - qz; const d = Math.hypot(nx, nz); let m;
      if (d > 0.0001) { if (d >= r) continue; nx /= d; nz /= d; m = r - d; } else { const ex = s.hw - Math.abs(LX), ez = s.hd - Math.abs(LZ); if (ex < ez) { nx = Math.sign(LX) || 1; nz = 0; m = ex + r; } else { nx = 0; nz = Math.sign(LZ) || 1; m = ez + r; } }
      const wx = nx * s.c + nz * s.s, wz = -nx * s.s + nz * s.c; p.x += wx * m; p.z += wz * m; HN.set(wx, 0, wz); hit = s;
    }
    return hit;
  },
  ceil(p, H) { for (const s of this.near(p.x, p.z)) if (!s.ghost && s.y0 > p.y + 0.6 && s.y0 < p.y + H && this.over(s, p.x, p.z, 0.15)) return s.y0; return 1e9; },
  /* stay inside the arena */
  keepIn(p, m = 0) { if (this.free) return false; const a = this.a - m, b = this.b - m, x = p.x / a, z = p.z / b, v = Math.pow(x * x * x * x + z * z * z * z, 0.25); if (v <= 1) return false; p.x /= v; p.z /= v; return true; },
  inside(x, z, m = 0) { const X = x / (this.a - m), Z = z / (this.b - m); return X * X * X * X + Z * Z * Z * Z < 1; },
  /* did the short path a->b hit anything? fills HIT */
  trace(a, b, rad = 0) {
    let best = 2; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, seen = this.near(a.x, a.z), sb = this.near(b.x, b.z), both = seen === sb || (Math.floor(a.x / 6) === Math.floor(b.x / 6) && Math.floor(a.z / 6) === Math.floor(b.z / 6));
    for (let k = 0; k < (both ? 1 : 2); k++) for (const s of k ? sb : seen) {
      if (s.ghost) continue;
      if (s.t) {
        const ox = a.x - s.x, oz = a.z - s.z, R0 = s.r + rad, A = dx * dx + dz * dz, B = ox * dx + oz * dz, C = ox * ox + oz * oz - R0 * R0; let t0 = 2, nx = 0, ny = 0, nz = 0;
        if (A > 1e-9) { const D = B * B - A * C; if (D > 0) { const t = (-B - Math.sqrt(D)) / A; if (t >= 0 && t <= 1) { const y = a.y + dy * t; if (y > s.y0 - rad && y < s.y1 + rad) { t0 = t; nx = (ox + dx * t) / R0; nz = (oz + dz * t) / R0; } } } }
        if (dy < 0) { const t = (s.y1 + rad - a.y) / dy; if (t >= 0 && t < t0) { const x = ox + dx * t, z = oz + dz * t; if (x * x + z * z < R0 * R0) { t0 = t; nx = 0; ny = 1; nz = 0; } } }
        if (t0 < best) { best = t0; HIT.s = s; HIT.n.set(nx, ny, nz); } continue;
      }
      this.loc(s, a.x, a.z); const ox = LX, oz = LZ, ex = dx * s.c - dz * s.s, ez = dx * s.s + dz * s.c;
      if (s.rise) { // ramps: test the sloping top, then the sides
        const k0 = s.rise / (2 * s.hd), f = (x, y, z) => y - rad - (s.y1 + k0 * (z + s.hd)), f0 = f(ox, a.y, oz), f1 = f(ox + ex, b.y, oz + ez); if (f0 >= 0 && f1 < 0) { const t = f0 / (f0 - f1), X = ox + ex * t, Z = oz + ez * t; if (Math.abs(X) < s.hw + rad && Math.abs(Z) < s.hd + rad && t < best) { best = t; HIT.s = s; const l = Math.hypot(1, k0); HIT.n.set((-k0 * s.s) / l, 1 / l, (-k0 * s.c) / l); continue; } } if (f0 >= 0 && f1 >= 0) continue; }
      let t0 = 0, t1 = 1, ax = -1, sg = 0; const O = [ox, a.y, oz], E = [ex, dy, ez], lo = [-s.hw - rad, s.y0 - rad, -s.hd - rad], hi = [s.hw + rad, s.top + rad, s.hd + rad]; let ok = true;
      for (let i = 0; i < 3 && ok; i++) { if (Math.abs(E[i]) < 1e-9) { if (O[i] < lo[i] || O[i] > hi[i]) ok = false; continue; } let u = (lo[i] - O[i]) / E[i], v = (hi[i] - O[i]) / E[i], g = -1; if (u > v) { const q = u; u = v; v = q; g = 1; } if (u > t0) { t0 = u; ax = i; sg = g; } if (v < t1) t1 = v; if (t0 > t1) ok = false; }
      if (ok && ax >= 0 && t0 < best) { best = t0; HIT.s = s; if (ax === 1) HIT.n.set(0, sg, 0); else { const nx = ax === 0 ? sg : 0, nz = ax === 2 ? sg : 0; HIT.n.set(nx * s.c + nz * s.s, 0, -nx * s.s + nz * s.c); } }
    }
    if (b.y - rad < this.h(b.x, b.z)) { let lo = 0, hi = 1; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (a.y + dy * m - rad < this.h(a.x + dx * m, a.z + dz * m)) hi = m; else lo = m; } if (hi < best) { best = hi; HIT.s = null; this.normal(a.x + dx * hi, a.z + dz * hi, HIT.n); } }
    if (best > 1) return false; HIT.t = best; HIT.p.set(a.x + dx * best, a.y + dy * best, a.z + dz * best); return true;
  },
  ray(o, d, far) { const a = RA.copy(o), b = RB; for (let t = 0; t < far; t += 3) { b.copy(o).addScaledVector(d, Math.min(far, t + 3)); if (this.trace(a, b)) return t + HIT.t * Math.min(3, far - t); a.copy(b); } return far; },
  sees(a, b) { const d = RD.copy(b).sub(a), l = d.length(); return this.ray(a, d.multiplyScalar(1 / l), l) >= l - 0.05; },
  normal(x, z, o) { const e = 0.35; return o.set(this.h(x - e, z) - this.h(x + e, z), 2 * e, this.h(x, z - e) - this.h(x, z + e)).normalize(); },

  /* ---------- finding the way: every metre square knows how far it is from you ---------- */
  nav: null,
  buildNav() {
    const a = Math.ceil(this.a) + 1, b = Math.ceil(this.b) + 1, w = a * 2, d = b * 2, hs = new Float32Array(w * d), ok = new Uint8Array(w * d);
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) {
      const x = i - a + 0.5, z = j - b + 0.5, k = j * w + i; let h = this.h(x, z), blocked = !this.inside(x, z, 1);
      for (const s of this.near(x, z)) { if (s.ghost || !this.over(s, x, z, s.nav ? 0 : 0.35)) continue; if (s.y0 - h > 2.3) continue; if (s.nav) h = Math.max(h, this.topAt(s, x, z)); else if (this.topAt(s, x, z) > h + 0.6) blocked = true; }
      hs[k] = h; ok[k] = blocked || h < this.water - 0.8 ? 0 : 1;
    }
    this.nav = { a, b, w, d, hs, ok, dist: new Float32Array(w * d).fill(1e9), t: 0 };
  },
  cell(x, z) { const n = this.nav, i = Math.floor(x + n.a), j = Math.floor(z + n.b); return i < 0 || j < 0 || i >= n.w || j >= n.d ? -1 : j * n.w + i; },
  /* fills a distance map outwards from x,z */
  flood(x, z, dist = this.nav.dist) {
    const n = this.nav, { w, d, hs, ok } = n; let k = this.cell(x, z); if (k < 0) return; if (!ok[k]) { let bd = 9e9, bk = -1; const ci = k % w, cj = (k / w) | 0; for (let j = Math.max(0, cj - 3); j <= Math.min(d - 1, cj + 3); j++) for (let i = Math.max(0, ci - 3); i <= Math.min(w - 1, ci + 3); i++) { const q = j * w + i, e = (i - ci) ** 2 + (j - cj) ** 2; if (ok[q] && e < bd) { bd = e; bk = q; } } if (bk < 0) return; k = bk; }
    dist.fill(1e9); dist[k] = 0; const B = (this._bk = this._bk || Array.from({ length: 48 }, () => [])); let cur = 0, left = 1; B.forEach((b) => (b.length = 0)); B[0].push(k);
    while (left > 0) { const b = B[cur % 48]; while (b.length) { const q = b.pop(); left--; const dq = dist[q]; if (Math.floor(dq * 4) < cur) { /* already done from a shorter way */ } const i = q % w, j = (q / w) | 0;
      for (let e = 0; e < 8; e++) { const ii = i + NX[e], jj = j + NZ[e]; if (ii < 0 || jj < 0 || ii >= w || jj >= d) continue; const p = jj * w + ii; if (!ok[p]) continue; const up = hs[q] - hs[p]; if (up > 2.2 || up < -7) continue; if (e > 3 && (!ok[j * w + ii] || !ok[jj * w + i])) continue; const nd = dq + (e > 3 ? 1.41 : 1) + (up > 0.8 ? 2.5 : 0); if (nd < dist[p] - 0.01) { dist[p] = nd; B[Math.floor(nd * 4) % 48].push(p); left++; } } } cur++; if (cur > 4000) break; }
  },
  /* which way to walk from here to get closer. Returns distance left. */
  way(x, z, out, dist = this.nav.dist) {
    const n = this.nav, k = this.cell(x, z); if (k < 0) { out.set(-x, 0, -z).normalize(); return 99; } const i = k % n.w, j = (k / n.w) | 0; let bd = dist[k], bi = -1, vx = 0, vz = 0;
    for (let e = 0; e < 8; e++) { const ii = i + NX[e], jj = j + NZ[e]; if (ii < 0 || jj < 0 || ii >= n.w || jj >= n.d) continue; const p = jj * n.w + ii, q = dist[p]; if (q < bd && !(e > 3 && (dist[j * n.w + ii] > 1e8 || dist[jj * n.w + i] > 1e8))) { bd = q; bi = e; } }
    if (bi >= 0) { const tx = i + NX[bi] - n.a + 0.5, tz = j + NZ[bi] - n.b + 0.5; vx = tx - x; vz = tz - z; const l = Math.hypot(vx, vz) || 1; out.set(vx / l, 0, vz / l); out.y = n.hs[(j + NZ[bi]) * n.w + i + NX[bi]]; } else out.set(0, n.hs[k], 0);
    return dist[k];
  },
  openSpot(cx, cz, r0, r1, r = Math.random) { const n = this.nav; for (let t = 0; t < 40; t++) { const a = r() * TAU, q = lerp(r0, r1, r()), x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q, k = this.cell(x, z); if (k >= 0 && n.ok[k] && n.dist[k] < 1e8) return V(x, n.hs[k], z); } return null; },

  clear() {
    if (this.group) { scene.remove(this.group); this.group.traverse((o) => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.isMesh && o.material) { if (o.material.map && !o.userData.keep) o.material.map.dispose(); const lt = o.material.uniforms && o.material.uniforms.t && o.material.uniforms.t.value; if (lt && lt.isCanvasTexture) { lt.dispose(); o.material.dispose(); } if (o.userData.own) o.material.dispose(); } }); }
    this.group = new THREE.Group(); scene.add(this.group); this.solids = []; this.cells = new Map(); this.movers = []; this.anims = []; this.pads = []; this.spawns = []; this.eskies = []; this.nav = null; this.water = -99; this.free = false; this.floor = -60; this.h = () => 0; this.grass = null; this.extra = null; U.uWrap.value = 0;
  },
  update(dt, t) { for (const f of this.anims) f(dt, t); },
};
const NONE = [], HN = V(), HIT = { t: 0, p: V(), n: V(), s: null }, RA = V(), RB = V(), RD = V(), NX = [1, -1, 0, 0, 1, 1, -1, -1], NZ = [0, 0, 1, -1, 1, -1, 1, -1];
let LX = 0, LZ = 0, GS = null;

/* ---------- sky: soft colours, puffy clouds, a sun or moon, and stars at night ---------- */
const SKY = (() => {
  const u = { uT: U.uT, tN: U.tN, uSun: U.uSun, uSkyLife: U.uSkyLife, uDrabC: U.uDrabC, cT: { value: LC("#3f7fe0") }, cM: { value: LC("#9fd0ff") }, cB: { value: LC("#ffe2c0") }, cC: { value: LC("#ffffff", 1.2) }, cS: { value: LC("#ffd9a0", 3) }, uStar: { value: 0 }, uCl: { value: 0.5 }, uDisc: { value: 0.9994 }, uAur: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: "varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",
    fragmentShader: `varying vec3 d; uniform float uT,uStar,uCl,uDisc,uAur; uniform sampler2D tN; uniform vec3 uSun,cT,cM,cB,cC,cS,uDrabC; uniform float uSkyLife;
    void main(){ vec3 r=normalize(d); float y=r.y; vec3 c=mix(cM,cT,smoothstep(.05,.62,y)); c=mix(cB,c,smoothstep(-.06,.2,y)); float s=max(dot(r,uSun),0.);
      if(uStar>0.){ vec2 q=r.xz/(1.+abs(y))*22.; vec2 i=floor(q); float h=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5); vec2 f=fract(q)-.5-(vec2(fract(h*91.),fract(h*37.))-.5)*.6; float st=smoothstep(.09*h,.0,length(f))*step(.62,h); c+=st*uStar*(1.2+sin(uT*2.+h*90.))*smoothstep(0.,.25,y)*2.; }
      if(uAur>0.&&y>0.){ vec2 q=r.xz/(y+.25); float n=texture2D(tN,vec2(q.x*.1+uT*.004,q.y*.035)).x; float b=pow(smoothstep(.45,.8,n),1.5)*smoothstep(.02,.3,y)*smoothstep(1.,.4,y); c+=b*mix(vec3(.05,.9,.5),vec3(.6,.15,.9),smoothstep(.1,.6,y))*uAur; }
      c+=cS*(pow(s,7.)*.13+pow(s,60.)*.25);
      if(y>0.){ vec2 q=r.xz/(y+.16)*.085; float n=texture2D(tN,q+uT*.0011).x*.62+texture2D(tN,q*2.7-uT*.002).y*.26+texture2D(tN,q*7.).z*.12; float n2=texture2D(tN,q+uSun.xz*.02+uT*.0011).x*.62+texture2D(tN,(q+uSun.xz*.02)*2.7-uT*.002).y*.26; float a=smoothstep(1.-uCl*.62,1.12-uCl*.55,n+.12); vec3 cc=mix(cC,mix(cM,cT,.5)*.9,clamp((n2-n+.16)*2.6,0.,.75)); c=mix(c,cc+cS*pow(s,8.)*.2,a*smoothstep(.02,.16,y)*.92); }
      c+=cS*smoothstep(uDisc,uDisc+.0003,s)*3.; vec3 dr=vec3(dot(c,vec3(.3,.55,.15)))*mix(vec3(.8),uDrabC,.75); c=mix(mix(dr,c,.18),c,uSkyLife); gl_FragColor=vec4(c,1.); }` }));
  m.frustumCulled = false; m.renderOrder = 5; m.castShadow = false; scene.add(m); return { mesh: m, u };
})();

/* ---------- the look of an arena: light, fog and sky ---------- */
function setTheme(t) {
  W.theme = t; U.uSun.value.set(...t.sun).normalize(); U.uSunC.value.copy(LC(t.sunC[0], t.sunC[1])); U.uSky.value.copy(LC(t.amb[0], t.amb[1])); U.uGnd.value.copy(LC(t.gnd[0], t.gnd[1])); U.uFogC.value.copy(LC(t.fog[0], t.fog[2] || 1)); U.uFogS.value.copy(LC(t.fogS || t.fog[0], t.fogSk || 1.2)); U.uFog.value.set(t.fog[1], t.fogY ?? -50);
  U.uDrabC.value.copy(LC(t.drab || "#9a94c4", 1.5)); U.uClouds.value = t.clouds ?? 0.35; const u = SKY.u; u.cT.value.copy(LC(t.sky[0])); u.cM.value.copy(LC(t.sky[1])); u.cB.value.copy(LC(t.sky[2])); u.cC.value.copy(LC(t.cloud || "#ffffff", t.cloudK ?? 1.1)); u.cS.value.copy(LC(t.sunDisc || t.sunC[0], t.sunDiscK ?? 3)); u.uStar.value = t.stars || 0; u.uCl.value = t.cover ?? 0.5; u.uAur.value = t.aurora || 0; u.uDisc.value = t.disc || 0.9994;
  POST.u.exposure.value = t.exposure || 0.82; POST.u.glow.value = t.glow ?? 0.75;
}

/* ---------- ground ---------- */
function groundMesh(size, n, colour) {
  const p = new Float32Array((n + 1) * (n + 1) * 3), nn = new Float32Array(p.length), c = new Float32Array(p.length), m = new Float32Array((n + 1) * (n + 1) * 4), v = V(); let k = 0;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++, k++) { const x = (i / n - 0.5) * size, z = (j / n - 0.5) * size, y = W.h(x, z); p[k * 3] = x; p[k * 3 + 1] = y; p[k * 3 + 2] = z; W.normal(x, z, v); nn[k * 3] = v.x; nn[k * 3 + 1] = v.y; nn[k * 3 + 2] = v.z; const q = colour(x, y, z, v.y); c[k * 3] = q.r; c[k * 3 + 1] = q.g; c[k * 3 + 2] = q.b; m[k * 4 + 3] = 0; m[k * 4 + 2] = 0.04; }
  const ix = new Uint32Array(n * n * 6); k = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, d = a + n + 1, e = d + 1; if ((i + j) & 1) { ix[k++] = a; ix[k++] = d; ix[k++] = b; ix[k++] = b; ix[k++] = d; ix[k++] = e; } else { ix[k++] = a; ix[k++] = d; ix[k++] = e; ix[k++] = a; ix[k++] = e; ix[k++] = b; } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("mat", new THREE.BufferAttribute(m, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const me = new THREE.Mesh(g, MAT.world); me.receiveShadow = true; me.castShadow = false; W.group.add(me); return me;
}

/* ---------- grass and flowers that pop up where there is colour ---------- */
const TUFTS = {
  grass(lo, hi, n = 9, r = seeded(3)) { const b = new Geo(), L = LC(lo), H = LC(hi), C = new THREE.Color(); for (let i = 0; i < n; i++) { const a = r() * TAU, d = 0.05 + r() * 0.34, h = 0.4 + r() * 0.6, w = 0.022 + r() * 0.018, lean = (r() - 0.3) * 0.42, ca = Math.cos(a), sa = Math.sin(a), x = Math.cos(a * 3.7) * d, z = Math.sin(a * 3.7) * d; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w * 0.8, h * 0.5, lean * 0.3, w * 0.8, h * 0.5, lean * 0.3, 0, h, lean], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0.3, 1, 0, 0.3, 1, 0, 0.5, 1, 0, 0.5, 1, 0, 1, 1], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]); b.add(g, (X, Y) => C.copy(L).lerp(H, clamp(Y)), T(x, 0, z, 0, a, 0)); } return b.done(); },
  flower(col, mid = "#ffd23c", stem = "#4e9a3a", kind = 0) { const b = new Geo(); b.add(P.cyl(0.022, 0.018, 4, true), stem, T(0, 0.25, 0, 0, 0, 0.05, 1, 0.5, 1)); const y = 0.52; if (kind === 0) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; b.add(P.ball(0.45), col, T(Math.cos(a) * 0.1, y, Math.sin(a) * 0.1, 0, -a, 0.25, 0.1, 0.035, 0.065), { gloss: 0.2 }); } b.add(P.ball(0.45), mid, T(0, y + 0.02, 0, 0, 0, 0, 0.06, 0.045, 0.06), { emit: 0 }); } else if (kind === 1) { for (let i = 0; i < 9; i++) { const a = i * 2.4, h = y - 0.16 + i * 0.035; b.add(P.ball(0.4), i > 6 ? mid : col, T(Math.cos(a) * 0.05, h, Math.sin(a) * 0.05, 0, 0, 0, 0.055), { gloss: 0.2 }); } } else { b.add(P.ball(0.6), col, T(0, y, 0, 0, 0, 0, 0.12, 0.15, 0.12), { gloss: 0.2 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; b.add(P.cone(5), mid, T(Math.cos(a) * 0.12, y - 0.06, Math.sin(a) * 0.12, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9, 0.05, 0.18, 0.05)); } } return b.done(); },
};
/* spots(i) -> [x, y, z, size] or null */
function growField(geo, n, seed, spots, o = {}) {
  const r = seeded(seed), P0 = [], G0 = []; for (let i = 0; i < n * 3 && P0.length < n * 4; i++) { const s = spots(r); if (!s) continue; P0.push(s[0], s[1] - 0.03, s[2], s[3]); G0.push(o.dry ?? 0.42, r() * TAU, lerp(o.lo ?? 0.1, o.hi ?? 0.4, r())); }
  const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k of ["position", "normal", "color", "mat"]) g.setAttribute(k, geo.attributes[k]); g.setAttribute("iP", new THREE.InstancedBufferAttribute(new Float32Array(P0), 4)); g.setAttribute("iG", new THREE.InstancedBufferAttribute(new Float32Array(G0), 3)); const max = P0.length / 4; g.instanceCount = Math.floor(max * GFX.grass);
  const m = new THREE.Mesh(g, MAT.grass); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.userData.max = max; W.group.add(m); (W.grass = W.grass || []).push(m); return m;
}
GFX.onGrass = () => { if (W.grass) W.grass.forEach((m) => (m.geometry.instanceCount = Math.floor(m.userData.max * GFX.grass))); };

/* ---------- water ---------- */
function waterMesh(x, z, w, d, y, o = {}) {
  const u = Object.assign({ cD: { value: LC(o.deep || "#0f6f86") }, cS: { value: LC(o.shallow || "#4fd6cf") }, cF: { value: LC(o.foam || "#f4ffff", 1.1) }, uA: { value: o.alpha ?? 0.86 }, uK: { value: o.waves ?? 1 }, uGlow: { value: o.glow || 0 } }, U);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW; attribute float dep; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vW; uniform vec3 cD,cS,cF; uniform float uA,uK,uGlow; ${GL_COMMON}${GL_LIT}
    void main(){ vec2 p=vW.xz; vec2 a=texture2D(tN,p*.035+uT*vec2(.009,.006)).xy, b=texture2D(tN,p*.09-uT*vec2(.011,-.008)).zw; vec2 n2=(a+b-1.)*uK; vec3 N=normalize(vec3(n2.x*.55,1.,n2.y*.55)), Vd=normalize(cameraPosition-vW);
      float f=pow(1.-max(dot(N,Vd),0.),3.), l=smoothstep(.0,.25,texture2D(tLife,areaUV(p)).r*inArea(areaUV(p)))*uDrabK+1.-uDrabK; float c0=texture2D(tN,p*.13+a*.25+uT*.01).x; float caus=pow(1.-abs(c0*2.-1.),7.);
      vec3 c=mix(cS,cD,clamp(.35+a.x*.7,0.,1.)); vec3 g=vec3(dot(c,vec3(.3,.55,.15)))*uDrabC; c=mix(g,c,.35+.65*l); c=c*(uSky*.7+uSunC*.32)+cF*caus*.3+c*uGlow; c=mix(c,uSky*1.15,f*.6); vec3 H=normalize(uSun+Vd); c+=uSunC*pow(max(dot(N,H),0.),260.)*2.2;
      gl_FragColor=vec4(fogit(c,vW),mix(uA,1.,f)); }` }));
  m.position.set(x, y, z); m.userData.own = true; m.renderOrder = 6; W.group.add(m); return m;
}
