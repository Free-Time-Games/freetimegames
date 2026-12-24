/* Dig Down Under: the ground. A grid of numbers says how deep inside solid dirt each point is (0 = the edge, below 0 = open
   space). Digging lowers the numbers, and the chunks nearby are turned back into a smooth 3D mesh. */
"use strict";
const CH = 16, CN = 32, CS = CH / CN, PW = CN + 3, DEEP = 3.5; // chunk size in metres, cells, cell size, padded width, tunnel depth

/* ---------- smooth random noise ---------- */
function makeNoise(seed) {
  const hash = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  return { hash, n2, fbm: (x, y) => n2(x, y) * 0.6 + n2(x * 2.1 + 9, y * 2.1 + 4) * 0.28 + n2(x * 4.3 + 3, y * 4.3) * 0.12 };
}
// one small repeating picture: red = soft blotches, green = pebbles, blue = grain, alpha (kept high) = cracks
function noiseTexture() {
  const S = 256, d = new Uint8Array(S * S * 4), r = seeded(77), grid = (n) => { const a = new Float32Array(n * n).map(() => r()); return (x, y) => { const X = (x / S) * n, Y = (y / S) * n, i = Math.floor(X), j = Math.floor(Y); let f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const q = (u, v) => a[((v + n) % n) * n + ((u + n) % n)]; return q(i, j) * (1 - f) * (1 - g) + q(i + 1, j) * f * (1 - g) + q(i, j + 1) * (1 - f) * g + q(i + 1, j + 1) * f * g; }; };
  const a = grid(4), b = grid(8), c = grid(16), e = grid(64), G = 9, P = Array.from({ length: G * G }, (_, i) => [((i % G) + r()) / G * S, (Math.floor(i / G) + r()) / G * S, 0.35 + r() * 0.65]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let d1 = 1e9, d2 = 1e9, w = 1; const gx = Math.floor((x / S) * G), gy = Math.floor((y / S) * G);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = P[((gy + j + G) % G) * G + ((gx + i + G) % G)]; let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const q = Math.hypot(dx, dy); if (q < d1) { d2 = d1; d1 = q; w = p[2]; } else if (q < d2) d2 = q; }
    const k = (y * S + x) * 4; d[k] = (a(x, y) * 0.5 + b(x, y) * 0.3 + c(x, y) * 0.2) * 255; d[k + 1] = Math.max(0, 1 - d1 / (6 + 6 * w)) * 255; d[k + 2] = (e(x, y) * 0.6 + r() * 0.4) * 255; d[k + 3] = Math.min(1, (d2 - d1) / 5) * 255;
  }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const DIRT_U = { tN: { value: null }, uLamp: { value: V3(0, 0, 2) }, uLampC: { value: new THREE.Color("#fff0cc") }, uLampR: { value: 9 }, uDir: { value: new THREE.Vector2(0, -1) }, uAmb: { value: 0.5 }, uAmbC: { value: new THREE.Color("#ffffff") }, uVein: { value: new THREE.Color(0, 0, 0) }, uL: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uLC: { value: Array.from({ length: 6 }, () => new THREE.Color(0, 0, 0)) }, uT: { value: 0 } };
const LIGHT_GLSL = `
  uniform sampler2D tN; uniform vec3 uLamp, uLampC, uAmbC; uniform float uLampR, uAmb, uT; uniform vec2 uDir; uniform vec4 uL[6]; uniform vec3 uLC[6], uVein;
  vec3 lit(vec3 p, vec3 n){
    vec3 v = uLamp - p; float d = length(v); vec2 q = normalize(p.xy - uLamp.xy + 0.001); float beam = 0.72 + 0.55 * smoothstep(0.1, 0.95, dot(q, uDir));
    float day = smoothstep(-26.0, 1.0, p.y) * 0.5;
    vec3 c = uAmbC * (uAmb + day) * (0.74 + 0.3 * n.y + 0.12 * n.z);
    c += uLampC * (0.35 + 0.75 * max(dot(n, v / d), 0.0)) * beam / (1.0 + d * d / (uLampR * uLampR) * 2.4) * 1.05;
    for (int i = 0; i < 6; i++) { vec3 w = uL[i].xyz - p; float e = length(w), r = uL[i].w; if (r > 0.0) c += uLC[i] * (0.3 + 0.7 * max(dot(n, w / e), 0.0)) * pow(max(0.0, 1.0 - e / r), 1.6); }
    return c;
  }`;
function dirtMaterial() {
  return new THREE.ShaderMaterial({ uniforms: DIRT_U, side: THREE.DoubleSide, vertexShader: `attribute vec3 aCol; attribute vec2 aK; varying vec3 vP, vN, vC; varying vec2 vK; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = normal; vC = aCol; vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: LIGHT_GLSL + `varying vec3 vP, vN, vC; varying vec2 vK;
    void main(){ vec2 uv = vP.xy + vP.z * vec2(0.83, 0.61); vec4 a = texture2D(tN, uv * 0.031), b = texture2D(tN, uv * 0.085 + 0.37), b2 = texture2D(tN, uv * 0.085 + 0.37 + vec2(0.006, -0.006)), c = texture2D(tN, uv * 0.27);
      float rock = smoothstep(0.35, 0.65, vK.x), edge = 1.0 - clamp(vK.y / 0.75, 0.0, 1.0), front = smoothstep(-0.7, 0.0, vP.z);
      vec3 col = vC * (0.66 + 0.55 * a.r) * (0.86 + 0.26 * c.b); float peb = smoothstep(0.25, 0.6, b.g) * (1.0 - rock);
      col = mix(col, col * 1.2 + 0.015, peb * 0.6); float cr = texture2D(tN, uv * 0.06).a; col *= mix(1.0, 0.5 + 0.62 * smoothstep(0.0, 0.5, cr), rock); col = mix(col, col * 1.18, rock * c.g);
      col *= 1.0 + 0.42 * edge * front;
      vec3 n = normalize(vN + vec3((b.g - b2.g) * 1.35 * vec2(-1.0, 1.0) * (1.0 - rock * 0.5), 0.0) + vec3((cr - 0.7) * 0.5 * rock));
      float deep = clamp(-vP.z / ${DEEP.toFixed(1)}, 0.0, 1.0); vec3 o = col * lit(vP, n) * mix(1.0, 0.42, deep * deep); o += uVein * rock * (1.0 - smoothstep(0.0, 0.16, cr)) * (0.75 + 0.35 * sin(uT * 1.6 + vP.x * 0.4 + vP.y * 0.5));
      gl_FragColor = vec4(o, 1.0); }` });
}
function backMaterial() {
  const U = Object.assign({ uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uY: { value: -1e6 } }, DIRT_U);
  return new THREE.ShaderMaterial({ uniforms: U, vertexShader: `varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: LIGHT_GLSL + `uniform vec3 uA, uB; uniform float uY; varying vec3 vP;
    void main(){ if (vP.y > -0.6 + sin(vP.x * 0.6) * 0.3) discard; vec4 a = texture2D(tN, vP.xy * 0.04), b = texture2D(tN, vP.xy * 0.075), b2 = texture2D(tN, vP.xy * 0.075 + vec2(0.012, -0.012)), c = texture2D(tN, vP.xy * 0.22);
      vec3 col = mix(uA, uB, smoothstep(1.5, -1.5, vP.y - uY + (a.r - 0.5) * 6.0)); col *= (0.6 + 0.8 * a.r) * (0.85 + 0.3 * c.b) * (0.62 + 0.5 * smoothstep(0.0, 0.35, b.a));
      vec3 n = normalize(vec3((a.r - texture2D(tN, vP.xy * 0.04 + vec2(0.01, 0.0)).r) * 9.0, (b.a - b2.a) * 0.9, 1.0)); float vk = (1.0 - smoothstep(0.0, 0.13, b.a)) * smoothstep(0.42, 0.62, a.r); gl_FragColor = vec4(col * lit(vP, n) * 1.15 + uVein * vk * (0.8 + 0.4 * sin(uT * 1.3 + vP.x * 0.35 - vP.y * 0.3)), 1.0); }` });
}

/* ---------- the world for one dig ---------- */
class Ground {
  constructor(scene, seed, gate) {
    this.scene = scene; this.seed = seed; this.gate = gate; this.N = makeNoise(seed); this.M = makeNoise(seed ^ 0x5bd1e995); this.map = new Map(); this.feat = new Map(); this.live = new Set(); this.dirty = new Set(); this.pool = []; this.spawn = null; this.mat = Ground.mat ||= dirtMaterial(); this.clear = []; // clear: extra open shapes such as lift stations
  }
  dispose() { for (const c of this.live) this.scene.remove(c.mesh); for (const c of this.map.values()) if (c.mesh) c.mesh.geometry.dispose(); this.pool.forEach((m) => m.geometry.dispose()); this.map.clear(); this.live.clear(); }
  bed(y) { for (let i = 0; i < LAYERS.length - 1; i++) { const b = -LAYERS[i].bot; if (y > b - 1.6 && y < b + 1.6) return i; } return -1; } // which bedrock seam is here
  prim(p, x, y) { if (p.length === 5) { const vx = p[2] - p[0], vy = p[3] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - p[0] - vx * t, y - p[1] - vy * t) - p[4]; } const k = Math.hypot((x - p[0]) / p[2], (y - p[1]) / p[3]); return (k - 1) * Math.min(p[2], p[3]); }
  chunk(cx, cy) {
    const key = cx + "," + cy; let c = this.map.get(key); if (c) return c;
    c = { cx, cy, x: cx * CH, y: cy * CH, d: new Float32Array(PW * PW), k: new Float32Array(PW * PW), col: new Float32Array(PW * PW * 3), mesh: null }; this.map.set(key, c);
    // shapes from nearby features
    const F = FEAT, open = [], hard = [], fx0 = Math.floor((c.x - F * 0.8) / F), fx1 = Math.floor((c.x + CH + F * 0.8) / F), fy0 = Math.floor((-c.y - CH - F * 0.8) / F), fy1 = Math.floor((-c.y + F * 0.8) / F);
    for (let j = fy0; j <= fy1; j++) for (let i = fx0; i <= fx1; i++) { const f = this.feature(i, j); if (f) { open.push(...f.open); hard.push(...f.hard); } }
    const near = (p) => { const x0 = p.length === 5 ? Math.min(p[0], p[2]) - p[4] : p[0] - p[2], x1 = p.length === 5 ? Math.max(p[0], p[2]) + p[4] : p[0] + p[2], y0 = p.length === 5 ? Math.min(p[1], p[3]) - p[4] : p[1] - p[3], y1 = p.length === 5 ? Math.max(p[1], p[3]) + p[4] : p[1] + p[3]; return x1 > c.x - 3 && x0 < c.x + CH + 3 && y1 > c.y - 3 && y0 < c.y + CH + 3; };
    const O = open.concat(this.clear).filter(near), H = hard.filter(near), N = this.N, M = this.M, tmp = new THREE.Color();
    for (let j = 0; j < PW; j++) for (let i = 0; i < PW; i++) {
      const x = c.x + (i - 1) * CS, y = c.y + (j - 1) * CS, q = j * PW + i, dep = -y, li = layerAt(Math.max(0, dep)), L = LAYERS[li], wob = (N.n2(x * 0.5, y * 0.5) - 0.5) * 0.7;
      let d = Math.min(2, -y + Math.sin(x * 0.6) * 0.18), k = 0; const bed = this.bed(y);
      if (bed >= 0) k = bed >= this.gate ? 1 : 0.9;
      else if (dep > 12) {
        const n = N.fbm(x * 0.05, y * 0.075); d = Math.min(d, (0.79 - L.caves * 0.045 - n) * 16);
        for (const p of O) d = Math.min(d, this.prim(p, x, y) + wob);
        const r = M.fbm(x * 0.085 + 50, y * 0.095); if (r > 0.69) k = Math.min(1, (r - 0.69) * 26);
        for (const p of H) { const e = this.prim(p, x, y) + wob; if (e < 0.4) k = Math.max(k, Math.min(1, 0.6 - e)); }
      } else for (const p of this.clear) d = Math.min(d, this.prim(p, x, y));
      c.d[q] = Math.max(-2, d); c.k[q] = k;
      // colour: soil, bands of older soil, stone, and a blend where two layers meet
      const s = N.fbm(x * 0.03 + 7, y * 0.16), band = Math.sin(y * 0.55 + N.n2(x * 0.06, y * 0.06) * 5.5); tmp.copy(LC[li].a).lerp(LC[li].b, Math.max(0, Math.min(1, s * 1.7 - 0.35))); if (band > 0.72) tmp.lerp(LC[li].c, (band - 0.72) * 2.1);
      if (li + 1 < LAYERS.length && L.bot - dep < 14) tmp.lerp(LC[li + 1].a, 0.5 * (1 - (L.bot - dep) / 14)); if (dep < 1.4 && li === 0) tmp.lerp(LC.top, Math.max(0, 1 - dep / 1.4) * 0.75);
      if (k > 0.35) tmp.lerp(bed >= 0 ? LC.bed : LC[li].r, Math.min(1, (k - 0.35) * 3)); c.col[q * 3] = tmp.r; c.col[q * 3 + 1] = tmp.g; c.col[q * 3 + 2] = tmp.b;
    }
    return c;
  }
  at(x, y) { const c = this.chunk(Math.floor(x / CH), Math.floor(y / CH)), fx = (x - c.x) / CS + 1, fy = (y - c.y) / CS + 1, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, q = j * PW + i, d = c.d; return (d[q] * (1 - u) + d[q + 1] * u) * (1 - v) + (d[q + PW] * (1 - u) + d[q + PW + 1] * u) * v; }
  rock(x, y) { const c = this.chunk(Math.floor(x / CH), Math.floor(y / CH)); return c.k[Math.round((y - c.y) / CS + 1) * PW + Math.round((x - c.x) / CS + 1)]; }
  colorAt(x, y, out) { const c = this.chunk(Math.floor(x / CH), Math.floor(y / CH)), q = (Math.round((y - c.y) / CS + 1) * PW + Math.round((x - c.x) / CS + 1)) * 3; return out.setRGB(c.col[q], c.col[q + 1], c.col[q + 2]); }
  // which way is out of the ground here
  slope(x, y, out) { const e = 0.35; out.x = this.at(x - e, y) - this.at(x + e, y); out.y = this.at(x, y - e) - this.at(x, y + e); const l = Math.hypot(out.x, out.y); if (l > 1e-5) { out.x /= l; out.y /= l; } return l; }
  carve(x, y, r, force) {
    let cut = 0; const R = r + 1.2, a0 = Math.floor((x - R - CS) / CH), a1 = Math.floor((x + R + CS * 2) / CH), b0 = Math.floor((y - R - CS) / CH), b1 = Math.floor((y + R + CS * 2) / CH);
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) {
      const c = this.chunk(a, b); let hit = false; const i0 = Math.max(0, Math.floor((x - R - c.x) / CS) + 1), i1 = Math.min(PW - 1, Math.ceil((x + R - c.x) / CS) + 1), j0 = Math.max(0, Math.floor((y - R - c.y) / CS) + 1), j1 = Math.min(PW - 1, Math.ceil((y + R - c.y) / CS) + 1);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * PW + i, X = c.x + (i - 1) * CS, Y = c.y + (j - 1) * CS; if (!force && c.k[q] >= 1) { const g = this.bed(Y); if (g >= this.gate) continue; } const nd = Math.hypot(X - x, Y - y) - r * (0.95 + 0.1 * this.N.hash(Math.round(X * 2), Math.round(Y * 2))); if (nd < c.d[q]) { if (c.d[q] > 0 && nd <= 0) cut++; c.d[q] = Math.max(-2, nd); hit = true; } }
      if (hit) c.cutd = 1; if (hit && c.mesh) this.dirty.add(c);
    }
    return cut;
  }
  // build meshes near the camera, drop far ones. Only a few new chunks are built each frame so the game stays smooth
  update(x, y, hw, hh, all) {
    const a0 = Math.floor((x - hw) / CH), a1 = Math.floor((x + hw) / CH), b0 = Math.floor((y - hh) / CH), b1 = Math.floor((y + hh) / CH); let made = 0;
    for (const c of [...this.live]) if (c.cx < a0 - 1 || c.cx > a1 + 1 || c.cy < b0 - 1 || c.cy > b1 + 1) { this.scene.remove(c.mesh); this.pool.push(c.mesh); c.mesh = null; this.live.delete(c); this.dirty.delete(c); }
    const want = []; for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (b * CH < 1) { const c = this.map.get(a + "," + b); if (!c || !c.mesh) want.push([a, b, Math.hypot(a * CH + 8 - x, b * CH + 8 - y)]); }
    want.sort((p, q) => p[2] - q[2]); for (const [a, b] of want) { if (!all && made >= 2) break; const c = this.chunk(a, b); c.mesh = this.pool.pop() || this.newMesh(); c.mesh.position.set(0, 0, 0); this.scene.add(c.mesh); this.live.add(c); this.build(c); made++; }
    for (const c of this.dirty) this.build(c); this.dirty.clear();
  }
  newMesh() { const m = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); m.frustumCulled = false; return m; }
  build(c) {
    const S = SCR, d = c.d, w = PW; let nv = 0, ni = 0; S.g.fill(-1); S.h.fill(-1); S.v.fill(-1);
    const put = (x, y, z, nx, ny, nz, r, g, b, k, e) => { const o = nv * 3; S.p[o] = x; S.p[o + 1] = y; S.p[o + 2] = z; S.n[o] = nx; S.n[o + 1] = ny; S.n[o + 2] = nz; S.c[o] = r; S.c[o + 1] = g; S.c[o + 2] = b; S.k[nv * 2] = k; S.k[nv * 2 + 1] = e; return nv++; };
    const grid = (i, j) => { const q = (j + 1) * w + i + 1, id = j * (CN + 1) + i; if (S.g[id] >= 0) return S.g[id]; const e = 1 - Math.min(1, d[q] / 0.9), gx = (d[q - 1] - d[q + 1]) * e * 1.5, gy = (d[q - w] - d[q + w]) * e * 1.5, l = Math.hypot(gx, gy, 1), o = q * 3; return (S.g[id] = put(c.x + i * CS, c.y + j * CS, -0.6 * e * e, gx / l, gy / l, 1 / l, c.col[o], c.col[o + 1], c.col[o + 2], c.k[q], d[q])); };
    // a point where the edge of the ground crosses between two grid points: three vertices, for the lip, the wall and the back
    const cross = (i, j, di, dj) => {
      const T = di ? S.h : S.v, id = j * (CN + 1) + i; if (T[id] >= 0) return T[id]; const q = (j + 1) * w + i + 1, q2 = q + di + dj * w, t = Math.max(0.03, Math.min(0.97, d[q] / (d[q] - d[q2])));
      const X = c.x + (i + di * t) * CS, Y = c.y + (j + dj * t) * CS; let gx = (d[q - 1] - d[q + 1]) * (1 - t) + (d[q2 - 1] - d[q2 + 1]) * t, gy = (d[q - w] - d[q + w]) * (1 - t) + (d[q2 - w] - d[q2 + w]) * t; const l = Math.hypot(gx, gy) || 1; gx /= l; gy /= l;
      const o = q * 3, p = q2 * 3, m = c.col, r = m[o] + (m[p] - m[o]) * t, g = m[o + 1] + (m[p + 1] - m[o + 1]) * t, b = m[o + 2] + (m[p + 2] - m[o + 2]) * t, k = c.k[q] + (c.k[q2] - c.k[q]) * t;
      const v = put(X, Y, -0.6, gx * 0.8, gy * 0.8, 0.6, r, g, b, k, 0); put(X + gx * 0.05, Y + gy * 0.05, -1.3, gx, gy, 0.05, r, g, b, k, 0.4); put(X, Y, -DEEP, gx, gy, 0, r, g, b, k, 1); return (T[id] = v);
    };
    const poly = S.poly, edge = S.edge;
    for (let j = 0; j < CN; j++) for (let i = 0; i < CN; i++) {
      const q = (j + 1) * w + i + 1, a = d[q] > 0, b = d[q + 1] > 0, e = d[q + w + 1] > 0, f = d[q + w] > 0; if (!a && !b && !e && !f) continue;
      let n = 0, m = 0, first = -1, last = -1;
      if (a) poly[n++] = grid(i, j); if (a !== b) { const v = cross(i, j, 1, 0); poly[n++] = v; edge[m++] = v; edge[m++] = a ? 1 : 0; }
      if (b) poly[n++] = grid(i + 1, j); if (b !== e) { const v = cross(i + 1, j, 0, 1); poly[n++] = v; edge[m++] = v; edge[m++] = b ? 1 : 0; }
      if (e) poly[n++] = grid(i + 1, j + 1); if (e !== f) { const v = cross(i, j + 1, 1, 0); poly[n++] = v; edge[m++] = v; edge[m++] = e ? 1 : 0; }
      if (f) poly[n++] = grid(i, j + 1); if (f !== a) { const v = cross(i, j, 0, 1); poly[n++] = v; edge[m++] = v; edge[m++] = f ? 1 : 0; }
      for (let t = 1; t < n - 1; t++) { S.i[ni++] = poly[0]; S.i[ni++] = poly[t]; S.i[ni++] = poly[t + 1]; }
      for (let t = 0; t < m; t += 2) if (edge[t + 1]) { const u = edge[t], v = edge[(t + 2) % m]; for (let z = 0; z < 2; z++) { S.i[ni++] = u + z; S.i[ni++] = u + z + 1; S.i[ni++] = v + z; S.i[ni++] = v + z; S.i[ni++] = u + z + 1; S.i[ni++] = v + z + 1; } }
    }
    const g = c.mesh.geometry, A = g.attributes; if (!A.position || A.position.count < nv) { const cap = Math.ceil(Math.max(nv, 900) * 1.4), at = (n, arr) => { const x = new THREE.BufferAttribute(new Float32Array(cap * n), n); x.setUsage(THREE.DynamicDrawUsage); g.setAttribute(arr, x); }; g.dispose(); at(3, "position"); at(3, "normal"); at(3, "aCol"); at(2, "aK"); }
    if (!g.index || g.index.count < ni) { const x = new THREE.BufferAttribute(new Uint16Array(Math.ceil(Math.max(ni, 3000) * 1.4)), 1); x.setUsage(THREE.DynamicDrawUsage); g.setIndex(x); }
    const up = (a, s, n) => { a.array.set(s.subarray(0, n)); a.updateRange.offset = 0; a.updateRange.count = n; a.needsUpdate = true; };
    up(g.attributes.position, S.p, nv * 3); up(g.attributes.normal, S.n, nv * 3); up(g.attributes.aCol, S.c, nv * 3); up(g.attributes.aK, S.k, nv * 2); up(g.index, S.i, ni); g.setDrawRange(0, ni);
  }

  /* ---------- what's buried where: the ground is split into squares, and each square gets one thing ---------- */
  feature(i, j) {
    const key = i + "," + j; if (this.feat.has(key)) return this.feat.get(key); this.feat.set(key, null); if (j < 0) return null;
    const r = seeded(Math.imul(i + 7919, 73856093) ^ Math.imul(j + 104729, 19349663) ^ this.seed), cx = (i + 0.3 + r() * 0.4) * FEAT, dep = (j + 0.3 + r() * 0.4) * FEAT, y = -dep, li = layerAt(dep), L = LAYERS[li];
    if (dep < 9 || this.clear.some((p) => Math.hypot(p[0] - cx, p[1] - y) < 16)) return null;
    const f = { open: [], hard: [], x: cx, y, li }, out = []; const add = (t, x, yy, o) => { if (this.bed(yy) < 0 && this.bed(yy + 1.5) < 0 && this.bed(yy - 1.5) < 0 && yy < -2.5 && layerAt(-yy) === li) out.push(Object.assign({ t, x, y: yy, li }, o)); };
    const mins = L.minerals, wt = mins.map((m) => MIN[m].w), gem = (rare = 0) => { let s = r() * (wt[0] * (1 - rare) + wt[1] + wt[2] * (1 + rare) + wt[3] * (1 + rare * 3)); for (let k = 0; k < 4; k++) { s -= k === 0 ? wt[0] * (1 - rare) : k === 1 ? wt[1] : k === 2 ? wt[2] * (1 + rare) : wt[3] * (1 + rare * 3); if (s <= 0) return mins[k]; } return mins[1]; };
    const table = [["vein", 38], ["pocket", 11], ["cave", 15 * L.caves], ["crate", 5], ["boom", li ? 8 : 5], ["geode", li ? 5 : 2.5], ["tunnel", 9], ["spikes", li ? 9 : 4], ["cell", 6]]; let s = r() * table.reduce((q, t) => q + t[1], 0), kind = "vein"; for (const [k, n] of table) { s -= n; if (s <= 0) { kind = k; break; } } f.kind = kind;
    const trail = (g, n, fn) => { for (let k = 0; k < n; k++) { const [x, yy] = fn(k / Math.max(1, n - 1), k); add("gem", x, yy, { m: g }); } };
    if (kind === "vein") { const g = gem(0.05), n = 9 + Math.floor(r() * 7), a = r() * 6.28, sh = Math.floor(r() * 6), R = 5 + r() * 3.5, dx = Math.cos(a), dy = Math.sin(a) * 0.8 - 0.35;
      if (sh === 0) trail(g, n, (t) => [cx + dx * (t - 0.5) * n * 1.5 - dy * Math.sin(t * 7) * 2.4, y + dy * (t - 0.5) * n * 1.5 + dx * Math.sin(t * 7) * 2.4]); else if (sh === 1) trail(g, n + 3, (t) => [cx + Math.cos(a + t * 6.28 * 0.94) * R, y + Math.sin(a + t * 6.28 * 0.94) * R]); else if (sh === 2) trail(g, n, (t) => [cx + Math.cos(a + t * 3.4) * R * 1.2, y + Math.sin(a + t * 3.4) * R]); else if (sh === 3) trail(g, n + 5, (t) => [cx + Math.cos(a + t * 11) * (1.6 + t * 7), y + Math.sin(a + t * 11) * (1.6 + t * 7)]); else if (sh === 4) { trail(g, n, (t) => [cx + (t - 0.5) * n * 1.5, y + Math.abs(((t * 4) % 2) - 1) * 4]); } else { for (let q = 0; q < 3; q++) trail(q === 1 ? gem(0.3) : g, 5, (t) => [cx + dx * (t - 0.5) * 9 - dy * (q - 1) * 1.7, y + dy * (t - 0.5) * 9 + dx * (q - 1) * 1.7]); } }
    if (kind === "pocket") { const g = gem(0.75); for (let k = 0; k < 9; k++) { const a = k * 2.4, q = Math.sqrt(k) * 1.25; add("gem", cx + Math.cos(a) * q, y + Math.sin(a) * q, { m: k % 3 ? g : gem(0.4) }); } f.hard.push([cx, y, 4.4, 3.8]); }
    if (kind === "cell") { add("cell", cx, y); trail(gem(0.1), 8, (t) => [cx + Math.cos(t * 5.5) * 3, y + Math.sin(t * 5.5) * 3]); }
    if (kind === "cave" || kind === "crate") { const big = kind === "cave", rx = big ? 7.5 + r() * 4.5 : 4.2, ry = big ? 3.8 + r() * 1.8 : 3; f.open.push([cx, y, rx, ry]); if (big && r() < 0.7) f.open.push([cx + (r() < 0.5 ? -1 : 1) * rx * 0.75, y - ry * 0.35, rx * 0.6, ry * 0.75]);
      if (!big || r() < 0.16) add("crate", cx + (r() - 0.5) * rx * 0.5, y - ry * 0.45, { fall: 1 }); if (big) { const nb = 1 + (r() < 0.35 + li * 0.08 ? 1 : 0) + (li > 3 && r() < 0.35 ? 1 : 0); for (let k = 0; k < nb; k++) add("beast", cx + (r() - 0.5) * rx, y + (r() - 0.3) * ry * 0.5, { b: L.beasts[Math.floor(r() * L.beasts.length)] }); } trail(gem(0.2), big ? 9 : 5, (t) => [cx + (t - 0.5) * rx * 1.55, y - ry * 0.35 + Math.sin(t * Math.PI) * ry * 0.85]); }
    if (kind === "boom") { const n = 2 + Math.floor(r() * 2); for (let k = 0; k < n; k++) add("boom", cx + (k - (n - 1) / 2) * 5.2, y + (r() - 0.5) * 3); for (let k = 0; k < 12; k++) { const a = k * 2.4; add("gem", cx + Math.cos(a) * (3.4 + (k % 3) * 1.5), y + Math.sin(a) * (2.4 + (k % 3) * 1.2), { m: gem(0.35) }); } }
    if (kind === "geode") { const R = 4.3; f.hard.push([cx, y, R + 2, R + 2]); f.open.push([cx, y, R, R]); add("geode", cx, y, { R }); for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283; add("gem", cx + Math.cos(a) * (R - 0.35 - (k % 2) * 1.25), y + Math.sin(a) * (R - 0.35 - (k % 2) * 1.25), { m: k % 6 === 0 ? mins[3] : mins[2], a: a + Math.PI / 2 }); } }
    if (kind === "tunnel") { const p = [], n = 6, dir = r() < 0.5 ? -1 : 1; let x = cx - dir * 11, yy = y + 6; for (let k = 0; k < n; k++) { p.push([x, yy]); x += dir * (3.4 + r() * 1.6); yy -= 1.2 + r() * 3 - (k === 2 ? 2.4 : 0); } for (let k = 0; k < n - 1; k++) { const [x1, y1] = p[k], [x2, y2] = p[k + 1], a = Math.atan2(y2 - y1, x2 - x1); f.open.push([x1, y1, x2, y2, 1.95]); add("ring", x1, y1, { a }); add("gem", x1 + (x2 - x1) * 0.4, y1 + (y2 - y1) * 0.4, { m: gem(0.25) }); add("gem", x1 + (x2 - x1) * 0.7, y1 + (y2 - y1) * 0.7, { m: gem(0.25) }); } for (let k = 1; k < 7; k++) { const [x1, y1] = p[n - 2], [x2, y2] = p[n - 1]; add("gem", x2 + (x2 - x1) * k * 0.32, y2 + (y2 - y1) * k * 0.32, { m: gem(0.5) }); } }
    if (kind === "spikes") { const n = 2 + (li > 2 ? 1 : 0); for (let k = 0; k < n; k++) add("spike", cx + Math.cos(k * 2.3 + r()) * 4.4, y + Math.sin(k * 2.3 + r()) * 3.6); trail(gem(0.45), 6, (t) => [cx + (t - 0.5) * 5, y + Math.sin(t * 6) * 0.9]); }
    this.feat.set(key, f); if (this.spawn) for (const o of out) this.spawn(o, f); return f;
  }
}
const FEAT = 21;
const LC = LAYERS.map((L) => ({ a: new THREE.Color(L.soil[0]), b: new THREE.Color(L.soil[1]), c: new THREE.Color(L.band), r: new THREE.Color(L.rock) })); LC.top = new THREE.Color("#e8925a"); LC.bed = new THREE.Color("#3a3548");
const SCR = { p: new Float32Array(3 * 14000), n: new Float32Array(3 * 14000), c: new Float32Array(3 * 14000), k: new Float32Array(2 * 14000), i: new Uint16Array(60000), g: new Int32Array((CN + 1) * (CN + 1)), h: new Int32Array((CN + 1) * (CN + 1)), v: new Int32Array((CN + 1) * (CN + 1)), poly: new Int32Array(12), edge: new Int32Array(16) };
