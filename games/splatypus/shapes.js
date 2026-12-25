/* Splatypus shapes: a small kit for building smooth, chunky 3D models in code. Everything in the game is made with it.
   const b = new Geo(); b.add(P.ball(), "#ff0", T(0,1,0, 0,0,0, 1,.5,1), { gloss:.5 }); const geometry = b.done();
   Options: sway (moves in the wind), emit (1 = critter eye, 2+ = glows), gloss (shine), base (height the paint climbs from) */
"use strict";
const T = (() => { const e = new THREE.Euler(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(); return (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), s.set(sx, sy, sz)); })();
const nz2 = (() => { const r = seeded(9), g = new Float32Array(4096); for (let i = 0; i < 4096; i++) g[i] = r(); const at = (x, y, z) => g[((x * 73) ^ (y * 179) ^ (z * 283)) & 4095]; return (x, y, z = 0) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); return lerp(lerp(lerp(at(X, Y, Z), at(X + 1, Y, Z), a), lerp(at(X, Y + 1, Z), at(X + 1, Y + 1, Z), a), b), lerp(lerp(at(X, Y, Z + 1), at(X + 1, Y, Z + 1), a), lerp(at(X, Y + 1, Z + 1), at(X + 1, Y + 1, Z + 1), a), b), c); }; })();
const fbm = (x, y, z = 0) => nz2(x, y, z) * 0.55 + nz2(x * 2.1 + 5, y * 2.1, z * 2.1 + 9) * 0.29 + nz2(x * 4.3, y * 4.3 + 3, z * 4.3) * 0.16;

class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  add(g, col, M, o = {}) {
    const P0 = g.attributes.position.array, N0 = g.attributes.normal.array, ix = g.index ? g.index.array : null, k = P0.length / 3, base = this.p.length / 3, e = (M || Geo.I).elements;
    const a = V(e[0], e[1], e[2]), b = V(e[4], e[5], e[6]), c = V(e[8], e[9], e[10]), sa = 1 / Math.max(1e-9, a.lengthSq()), sb = 1 / Math.max(1e-9, b.lengthSq()), sc = 1 / Math.max(1e-9, c.lengthSq());
    const fn = typeof col === "function" ? col : null, C = fn ? null : col.isColor ? col : LC(col); const flip = a.clone().cross(b).dot(c) < 0;
    for (let j = 0; j < k; j++) {
      const x = P0[j * 3], y = P0[j * 3 + 1], z = P0[j * 3 + 2], nx = N0[j * 3] * sa, ny = N0[j * 3 + 1] * sb, nz = N0[j * 3 + 2] * sc;
      const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      let A = e[0] * nx + e[4] * ny + e[8] * nz, B = e[1] * nx + e[5] * ny + e[9] * nz, D = e[2] * nx + e[6] * ny + e[10] * nz; const l = 1 / (Math.hypot(A, B, D) || 1); A *= l; B *= l; D *= l;
      this.p.push(X, Y, Z); this.n.push(A, B, D); const q = fn ? fn(X, Y, Z, A, B, D, x, y, z) : C; this.c.push(q.r, q.g, q.b);
      this.m.push(o.sway ? (typeof o.sway === "function" ? o.sway(X, Y, Z, x, y, z) : o.sway) : 0, o.emit || 0, o.gloss || 0, o.base === undefined ? 999 : Y - o.base);
    }
    if (ix) for (let j = 0; j < ix.length; j += 3) flip ? this.i.push(base + ix[j], base + ix[j + 2], base + ix[j + 1]) : this.i.push(base + ix[j], base + ix[j + 1], base + ix[j + 2]);
    else for (let j = 0; j < k; j += 3) flip ? this.i.push(base + j, base + j + 2, base + j + 1) : this.i.push(base + j, base + j + 1, base + j + 2);
    return this;
  }
  /* copy another finished Geo in, moved by M */
  join(b, M) { const g = b.isBufferGeometry ? b : b.done(); const base = this.p.length / 3; this.add(g, Geo.W, M); const c = g.attributes.color.array, m = g.attributes.mat.array; for (let j = 0; j < c.length; j++) this.c[base * 3 + j] = c[j]; for (let j = 0; j < m.length; j++) this.m[base * 4 + j] = m[j]; return this; }
  done() {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.setAttribute("mat", new THREE.BufferAttribute(new Float32Array(this.m), 4)); g.setIndex(this.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
  mesh(mat, sh = true) { const m = new THREE.Mesh(this.done(), mat); m.castShadow = sh; m.receiveShadow = true; m.matrixAutoUpdate = true; return m; }
}
Geo.I = new THREE.Matrix4(); Geo.W = new THREE.Color(1, 1, 1);

const memo = {}, keep = (k, f) => memo[k] || (memo[k] = f());
const P = {
  ball: (q = 1) => keep("b" + q, () => new THREE.SphereGeometry(1, Math.round(14 * q), Math.round(10 * q))),
  half: (q = 1) => keep("h" + q, () => new THREE.SphereGeometry(1, Math.round(16 * q), Math.round(7 * q), 0, TAU, 0, Math.PI / 2)),
  cyl: (r0 = 1, r1 = 1, s = 14, open = false) => keep(`c${r0},${r1},${s},${open}`, () => new THREE.CylinderGeometry(r1, r0, 1, s, 1, open)),   // r0 bottom, r1 top, 1 tall, centred
  cone: (s = 12) => keep("k" + s, () => new THREE.ConeGeometry(1, 1, s)),
  ring: (t = 0.25, s = 20, u = 8) => keep(`r${t},${s},${u}`, () => new THREE.TorusGeometry(1, t, u, s)),
  arc: (t, a, s = 14) => keep(`a${t},${a},${s}`, () => new THREE.TorusGeometry(1, t, 7, s, a)),
  box: () => keep("x", () => new THREE.BoxGeometry(1, 1, 1)),
  quad: () => keep("q", () => new THREE.PlaneGeometry(1, 1)),
  ico: (d = 1) => keep("i" + d, () => new THREE.IcosahedronGeometry(1, d)),
  /* box with rounded edges: w, h, d in metres, r = corner radius */
  rbox(w, h, d, r = 0.1) {
    return keep(`rb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)}`, () => {
      const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position.array, n = g.attributes.normal.array, H = [w / 2, h / 2, d / 2]; r = Math.min(r, H[0], H[1], H[2]);
      for (let i = 0; i < p.length; i += 3) {
        const q = [0, 1, 2].map((a) => { const k = Math.round((p[i + a] + 0.5) * 5), R0 = H[a]; return [-R0, -R0 + r * 0.32, -R0 + r, R0 - r, R0 - r * 0.32, R0][k]; });
        const c = q.map((v, a) => clamp(v, -(H[a] - r), H[a] - r)), v = q.map((x, a) => x - c[a]), l = Math.hypot(...v) || 1; for (let a = 0; a < 3; a++) { n[i + a] = v[a] / l; p[i + a] = c[a] + n[i + a] * r; }
      } return g;
    });
  },
  /* spin an outline [[radius, height], ...] around the up axis */
  lathe: (pts, s = 18) => { const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(0.0001, p[0]), p[1])), s); g.computeVertexNormals(); return g; },
  /* a bendy tube through points [[x,y,z,radius], ...] */
  tube(pts, s = 9, steps = 0, cap = true) {
    const cu = new THREE.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2]))), n = steps || pts.length * 4, pos = [], nor = [], ix = [], fr = cu.computeFrenetFrames(n, false);
    for (let i = 0; i <= n; i++) {
      const t = i / n, c = cu.getPoint(t), f = t * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(f)), r = lerp(pts[a][3], pts[a + 1][3], f - a);
      for (let j = 0; j <= s; j++) { const an = (j / s) * TAU, N = fr.normals[i].clone().multiplyScalar(Math.cos(an)).addScaledVector(fr.binormals[i], Math.sin(an)); pos.push(c.x + N.x * r, c.y + N.y * r, c.z + N.z * r); nor.push(N.x, N.y, N.z); if (i < n && j < s) { const q = i * (s + 1) + j; ix.push(q, q + 1, q + s + 1, q + 1, q + s + 2, q + s + 1); } }
    }
    if (cap) for (const e of [0, n]) { const c = cu.getPoint(e / n), tn = cu.getTangent(e / n).multiplyScalar(e ? 1 : -1), b = pos.length / 3; pos.push(c.x, c.y, c.z); nor.push(tn.x, tn.y, tn.z); for (let j = 0; j <= s; j++) { const q = (e * (s + 1) + j) * 3; pos.push(pos[q], pos[q + 1], pos[q + 2]); nor.push(tn.x, tn.y, tn.z); if (j < s) e ? ix.push(b, b + 1 + j, b + 2 + j) : ix.push(b, b + 2 + j, b + 1 + j); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ix); return g;
  },
  /* a flat shape with a bevel, from a list of points; depth along z */
  slab(pts, depth = 0.2, bevel = 0.04, holes = [], seg = 2) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))); holes.forEach((h) => s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))))); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 8 }); g.translate(0, 0, -(depth - bevel * 2) / 2); return g; },
  /* lumpy layered rock, 1 x 1 x 1, sitting on y = 0 */
  rock(seed = 1, o = {}) {
    return keep(`rk${seed}${JSON.stringify(o)}`, () => {
      const s = o.seg || 9, g = new THREE.BoxGeometry(1, 1, 1, s, Math.round(s * (o.vs || 1)), s), p = g.attributes.position.array, sq = o.square ?? 0.55, r = seeded(seed), ox = r() * 90, oz = r() * 90;
      for (let i = 0; i < p.length; i += 3) {
        let x = p[i] * 2, y = p[i + 1] + 0.5, z = p[i + 2] * 2; const m = Math.max(Math.abs(x), Math.abs(z)), l = Math.hypot(x, z) || 1, k = lerp(m / l, 1, sq); x *= k; z *= k; // between a cylinder and a box
        const lay = y * (o.layers || 5), fr = lay - Math.floor(lay), ledge = 1 - 0.09 * smooth(0.55, 1, fr) + 0.05 * smooth(0, 0.25, fr), taper = lerp(1, o.taper ?? 0.8, Math.pow(y, 1.4));
        const n = (fbm(x * 1.6 + ox, y * 2.2, z * 1.6 + oz) - 0.5) * (o.rough ?? 0.42); let f = (taper * ledge + n * (y > 0.985 ? 0.6 : 1)) * 0.5; const top = y > 0.985 ? (o.flat ? 0 : (fbm(x * 2 + ox, 4, z * 2 + oz) - 0.6) * 0.12) : 0;
        p[i] = x * f; p[i + 1] = y + top; p[i + 2] = z * f;
      }
      const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
    });
  },
};
/* mixes a colour light to dark by height, plus a little random variety */
const shade = (hexLo, hexHi, y0, y1, jit = 0) => { const a = LC(hexLo), b = LC(hexHi), o = new THREE.Color(); return (x, y, z) => { o.copy(a).lerp(b, clamp((y - y0) / (y1 - y0))); if (jit) o.multiplyScalar(1 + (nz2(x * 3, y * 3, z * 3) - 0.5) * jit); return o; }; };
/* striped layers by height, like outback rock */
const bands = (cols, size, wob = 0.5) => { const c = cols.map((h) => LC(h)), o = new THREE.Color(); return (x, y, z, nx, ny) => { const v = y / size + fbm(x * 0.12, 3, z * 0.12) * wob * 2 + nz2(x * 0.7, y, z * 0.7) * 0.25, i = Math.floor(v), k = ((i % c.length) + c.length) % c.length; o.copy(c[k]).lerp(c[(k + 1) % c.length], smooth(0.6, 1, v - i)); if (ny > 0.6) o.lerp(c[0], 0.45).multiplyScalar(1.08); return o; }; };

/* a clump of leaves: many small leaf shapes around a dark middle, lit as one soft ball */
function leafClump(b, x, y, z, r, lo, hi, n = 90, rs = Math.random, o = {}) {
  const L = LC(lo), H = LC(hi), C = new THREE.Color(), leaf = keep("leaf" + (o.long || 1), () => { const l = o.long || 1, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.32, 0.5 * l, 0.06, 0, 1 * l, 0, -0.32, 0.5 * l, 0.06], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; });
  const fl = o.flat || 0.62, sw = o.sway ?? 0.07; b.add(P.ico(1), (X, Y) => C.copy(L).lerp(H, clamp((Y - y) / r + 0.35) * 0.6), T(x, y, z, 0, rs() * 3, 0, r * 0.86, r * 0.86 * fl, r * 0.86), { sway: sw });
  const at = b.n.length; for (let i = 0; i < n; i++) {
    const u = rs() * 2 - 1, a = rs() * TAU, k = Math.sqrt(1 - u * u), R0 = r * (0.72 + rs() * 0.3), nx = k * Math.cos(a), ny = u, nz = k * Math.sin(a), s = Math.min(r * 0.4, 0.42) * (0.75 + rs() * 0.5) * (o.size || 1), t = clamp(u * 0.5 + 0.5 + (rs() - 0.5) * 0.35), st = b.n.length;
    b.add(leaf, C.copy(L).lerp(H, t), T(x + nx * R0, y + ny * R0 * fl, z + nz * R0, rs() * 3 - 1.5 + (o.droop || 0), rs() * TAU, rs() * 2 - 1, s), { sway: sw, gloss: 0.12 });
    for (let j = st; j < b.n.length; j += 3) { b.n[j] = nx * 0.8; b.n[j + 1] = ny * 0.6 + 0.6; b.n[j + 2] = nz * 0.8; }
  }
  return at;
}
