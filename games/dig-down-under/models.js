/* Dig Down Under: every 3D model, built in code. Smooth shapes come from loft(): rings of points swept along a curve. */
"use strict";
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const COL = (c) => (c && c.isColor ? c : new THREE.Color(c));
const mixC = (a, b, t) => COL(a).clone().lerp(COL(b), t);
const shade = (c, k) => { const o = COL(c).clone(); return k < 0 ? o.lerp(new THREE.Color("#120a1e"), -k) : o.lerp(new THREE.Color("#fffaf0"), k); };
const rnd = (a = 1, b) => (b == null ? Math.random() * a : a + Math.random() * (b - a));
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- materials: toy-like, with a soft light around the edges ---------- */
function rim(mat, k = 0.35, glow = 0) {
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6); totalEmissiveRadiance += diffuseColor.rgb * (rimF * ${k.toFixed(2)} + ${glow.toFixed(2)}); }`);
  };
  mat.customProgramCacheKey = () => "rim" + k + "_" + glow;
  return mat;
}
const MAT = {
  matte: rim(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 8, specular: 0x111111 }), 0.35, 0.1),
  gloss: rim(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x666666 }), 0.45, 0.12),
  metal: rim(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 110, specular: 0xbbbbbb }), 0.3, 0.06),
  bone: rim(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 20, specular: 0x332f28 }), 0.3, 0.14),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
  glass: new THREE.MeshPhongMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.28, shininess: 140, specular: 0xffffff, depthWrite: false }),
  ghost: new THREE.MeshPhongMaterial({ color: 0x8fb4ff, transparent: true, opacity: 0.16, depthWrite: false }),
};

/* ---------- geometry tools ---------- */
class Build {
  constructor() { this.p = []; this.n = []; this.c = []; }
  // colour can be a colour or a function (x, y, z, nx, ny, nz) -> colour
  add(g, col = "#fff", o = {}) {
    g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals();
    const m = new THREE.Matrix4(), s = o.s == null ? 1 : o.s, sc = Array.isArray(s) ? V3(...s) : V3(s, s, s), e = new THREE.Euler(...(o.r || [0, 0, 0]));
    m.compose(V3(...(o.t || [0, 0, 0])), new THREE.Quaternion().setFromEuler(e), sc);
    const nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, v = V3(), n = V3(), f = typeof col === "function", base = f ? null : COL(col), flip = m.determinant() < 0;
    const order = (i) => (flip ? i - (i % 3) + [0, 2, 1][i % 3] : i);
    for (let k = 0; k < P.count; k++) {
      const i = order(k); v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i);
      const c = f ? COL(col(v.x, v.y, v.z, n.x, n.y, n.z)) : C ? new THREE.Color(C.getX(i), C.getY(i), C.getZ(i)) : base;
      v.applyMatrix4(m); n.applyMatrix3(nm).normalize();
      this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b);
    }
    return this;
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3)); return g; }
  mesh(mat = MAT.matte) { return new THREE.Mesh(this.geo(), mat); }
  get empty() { return !this.p.length; }
}
const sph = (r = 1, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
const cyl = (a, b, h, s = 16, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const tor = (r, t, a = 8, b = 24, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, a, b, arc);
const cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
const flat = (g) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
// a box with soft, rounded edges
function rbox(x, y, z, r = 0.12, seg = 3) {
  const g = new THREE.BoxGeometry(1, 1, 1, seg * 2, seg * 2, seg * 2), P = g.attributes.position, N = g.attributes.normal, hx = x / 2 - r, hy = y / 2 - r, hz = z / 2 - r, v = V3(), q = V3();
  for (let i = 0; i < P.count; i++) {
    // push the outer rings of points into the corners so the rounding is even
    v.fromBufferAttribute(P, i); const f = (t, h) => { const a = Math.abs(t) * 2, e = 1 - 1 / seg; return Math.sign(t) * (a >= e ? h + r * Math.sin(((a - e) / (1 - e)) * Math.PI / 2) : (a / e) * h); };
    v.set(f(v.x, hx), f(v.y, hy), f(v.z, hz)); q.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    const n = v.clone().sub(q); if (n.lengthSq() < 1e-8) n.fromBufferAttribute(N, i); n.normalize(); q.addScaledVector(n, r); P.setXYZ(i, q.x, q.y, q.z); N.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}
const cr1 = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
/* loft: pts = [x, y, ry, rz, z?]. The curve lies mostly in the x-y plane, ry is the radius up and down, rz is front to back.
   colour(u, up, x, y, z): u runs 0-1 along the curve, up is -1 (belly) to 1 (back) */
function loft(pts, o = {}) {
  const seg = o.seg || 14, sub = o.sub || 5, capA = o.capA == null ? 1 : o.capA, capB = o.capB == null ? 1 : o.capB, rings = [];
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sub; k++) { const t = k / sub, r = []; for (let c = 0; c < 5; c++) r.push(cr1(at(i - 1)[c] || 0, at(i)[c] || 0, at(i + 1)[c] || 0, at(i + 2)[c] || 0, t)); r[2] = Math.max(0.004, r[2]); r[3] = Math.max(0.004, r[3]); r.push((i + t) / (pts.length - 1)); rings.push(r); }
  { const l = pts[pts.length - 1]; rings.push([l[0], l[1], l[2], l[3], l[4] || 0, 1]); }
  const tan = rings.map((r, i) => { const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)]; return V3(b[0] - a[0], b[1] - a[1], b[4] - a[4]).normalize(); });
  const all = rings.map((r, i) => ({ c: V3(r[0], r[1], r[4]), t: tan[i], a: r[2], b: r[3], u: r[5] }));
  const cap = (e, dir, k) => { const out = []; for (let j = 1; j <= 4; j++) { const a = (j / 4) * Math.PI / 2; out.push({ c: e.c.clone().addScaledVector(e.t, dir * Math.sin(a) * Math.min(e.a, e.b) * k), t: e.t, a: Math.max(0.0005, e.a * Math.cos(a)), b: Math.max(0.0005, e.b * Math.cos(a)), u: e.u }); } return out; };
  const list = [...(capA ? cap(all[0], -1, capA).reverse() : []), ...all, ...(capB ? cap(all[all.length - 1], 1, capB) : [])];
  const pos = [], col = [], idx = [], Z = V3(0, 0, 1);
  for (const R of list) {
    let side = Z.clone().addScaledVector(R.t, -R.t.z).normalize(); const up = V3().crossVectors(side, R.t).normalize(); // up stays up for curves that run along +x
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = o.shape ? o.shape(R.u, a) : 1;
      const p = R.c.clone().addScaledVector(up, ca * R.a * k).addScaledVector(side, sa * R.b * k); pos.push(p.x, p.y, p.z);
      const c = o.color ? COL(o.color(R.u, ca, p.x, p.y, p.z)) : COL(o.c || "#fff"); col.push(c.r, c.g, c.b);
    }
  }
  const w = seg + 1; for (let i = 0; i < list.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  // join the seam and close the tips smoothly
  const N = g.attributes.normal; for (let i = 0; i < list.length; i++) { const a = i * w, b = a + seg, n = V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); }
  const tip = (i, s) => { const t = list[i].t; for (let j = 0; j < w; j++) N.setXYZ(i * w + j, t.x * s, t.y * s, t.z * s); }; if (capA) tip(0, -1); if (capB) tip(list.length - 1, 1);
  // make sure faces point outwards
  const mid = list[list.length >> 1], q = (list.length >> 1) * w, d = V3(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]).sub(mid.c); if (d.x * N.getX(q) + d.y * N.getY(q) + d.z * N.getZ(q) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); for (let i = 0; i < N.count; i++) if (!((capA && i < w) || (capB && i >= N.count - w))) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); }
  return g;
}

/* =====================================================================  the digger  ===================================================================== */
function drillGeo(col, kind) {
  // a cone with two ridges winding around it
  const H = 46, A = 28, pos = [], c = [], idx = [], light = shade(col, 0.45), dark = shade(col, -0.45);
  for (let i = 0; i <= H; i++) for (let j = 0; j <= A; j++) {
    const t = i / H, a = (j / A) * Math.PI * 2, w = ((a / Math.PI + t * 5.2) % 1 + 1) % 1, ridge = Math.pow(1 - Math.abs(w - 0.5) * 2, 0.7), r = (0.86 * Math.pow(1 - t, 0.82) + 0.012) * (0.84 + 0.24 * ridge * (1 - t * 0.5));
    pos.push(t * 1.5, Math.cos(a) * r, Math.sin(a) * r); const k = mixC(dark, light, ridge); c.push(k.r, k.g, k.b);
  }
  for (let i = 0; i < H; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + 1, d = a + A + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function hatInto(b, id) { // sits on top of a head about 0.3 wide, centred on 0,0,0
  if (id === "hard") { b.add(new THREE.SphereGeometry(0.32, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#ffd23c", { s: [1.1, 0.95, 1] }); b.add(cyl(0.4, 0.42, 0.05, 20), "#f0b400", { t: [0.05, 0.01, 0] }); b.add(rbox(0.6, 0.07, 0.09, 0.03, 2), "#fff3b0", { t: [0, 0.29, 0] }); }
  if (id === "akubra") { b.add(cyl(0.6, 0.62, 0.04, 24), "#8a5a34", { s: [1.1, 1, 0.8] }); b.add(cyl(0.24, 0.31, 0.32, 18), "#9a6a40", { t: [0, 0.17, 0] }); b.add(cyl(0.315, 0.32, 0.08, 18), "#3b2417", { t: [0, 0.06, 0] }); }
  if (id === "party") { b.add(cone(0.27, 0.62, 18), (x, y) => (Math.floor((y + x * 0.6) * 9) % 2 ? "#ff4fa3" : "#ffe14a"), { t: [0, 0.3, 0] }); b.add(sph(0.09, 10, 8), "#4fd8ff", { t: [0, 0.63, 0] }); }
  if (id === "beanie") { b.add(new THREE.SphereGeometry(0.34, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), (x, y) => (Math.floor(y * 14) % 2 ? "#e2475a" : "#fff"), {}); b.add(tor(0.32, 0.07, 8, 20), "#b92d42", { r: [Math.PI / 2, 0, 0] }); b.add(sph(0.12, 10, 8), "#fff", { t: [0, 0.38, 0] }); }
  if (id === "prop") { b.add(new THREE.SphereGeometry(0.33, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), (x, y, z) => ["#ff5a5f", "#ffd23c", "#3fa9ff", "#36c777"][Math.floor(((Math.atan2(z, x) / Math.PI) * 4 + 8)) % 4], {}); b.add(cyl(0.02, 0.02, 0.16, 6), "#555", { t: [0, 0.38, 0] }); b.add(rbox(0.7, 0.03, 0.12, 0.01, 2), "#ffd23c", { t: [0, 0.46, 0], r: [0.2, 0.5, 0] }); }
  if (id === "crown") { b.add(cyl(0.34, 0.3, 0.2, 20, true), "#ffc21a", { t: [0, 0.1, 0] }); b.add(cyl(0.3, 0.27, 0.19, 20, true), "#a86f00", { t: [0, 0.1, 0], s: [-1, 1, 1] }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.add(cone(0.08, 0.2, 6), "#ffd84a", { t: [Math.cos(a) * 0.32, 0.28, Math.sin(a) * 0.32] }); b.add(sph(0.045, 8, 6), i % 2 ? "#ff3f6e" : "#3fa9ff", { t: [Math.cos(a) * 0.34, 0.1, Math.sin(a) * 0.34] }); } }
  if (id === "dino") { b.add(new THREE.SphereGeometry(0.38, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), "#3fbf5a", { t: [-0.03, -0.06, 0] }); for (let i = 0; i < 4; i++) b.add(cone(0.1, 0.2, 5), "#ff9d2e", { t: [0.2 - i * 0.17, 0.36 - Math.abs(i - 1) * 0.06, 0], r: [0, 0, 0.1 + i * 0.3], s: [1, 1, 0.5] }); for (const s of [1, -1]) b.add(sph(0.07, 8, 8), "#fff", { t: [0.24, 0.2, s * 0.16] }).add(sph(0.035, 8, 8), "#111", { t: [0.3, 0.21, s * 0.17] }); }
}
function kangarooHead(b, o = {}) { // Kip, the kangaroo who drives. Faces +x
  const f = "#c98a55", l = "#f2d3a8", t = o.t || [0, 0, 0], S = o.s || 1, at = (x, y, z) => [t[0] + x * S, t[1] + y * S, t[2] + z * S];
  b.add(loft([[-0.2, 0, 0.2, 0.19], [-0.02, 0.05, 0.27, 0.25], [0.2, -0.02, 0.19, 0.17], [0.4, -0.08, 0.13, 0.12]], { seg: 14, color: (u, up) => (up < -0.25 || u > 0.72 ? l : f) }), null, { t, s: S });
  b.add(sph(0.065, 10, 8), "#33211c", { t: at(0.52, -0.03, 0), s: S });
  for (const s of [1, -1]) {
    b.add(loft([[-0.02, 0, 0.05, 0.03], [-0.07, 0.2, 0.1, 0.045], [-0.1, 0.42, 0.075, 0.03], [-0.1, 0.55, 0.02, 0.012]], { seg: 10, c: f }), null, { t: at(-0.06, 0.2, s * 0.14), r: [s * 0.25, 0, 0], s: S });
    b.add(loft([[0.02, 0.04, 0.03, 0.015], [-0.02, 0.2, 0.055, 0.02], [-0.06, 0.4, 0.03, 0.012]], { seg: 8, c: "#f0a9a0" }), null, { t: at(-0.02, 0.2, s * 0.16), r: [s * 0.25, 0, 0], s: S });
    b.add(sph(0.088, 12, 10), "#fff", { t: at(0.16, 0.1, s * 0.17), s: S }); b.add(sph(0.058, 10, 8), "#241510", { t: at(0.21, 0.1, s * 0.205), s: S }); b.add(sph(0.02, 6, 6), "#fff", { t: at(0.25, 0.13, s * 0.215), s: S });
  }
  return b;
}
/* =====================================================================  creatures  =====================================================================
   One recipe makes three things: the living baby, the fossil skeleton and the see-through shape of the bones still to find.
   All of them face +x. Points are [x, y, ry, rz]. */
const quad = (o) => o;
const BODY = {
  diprotodon: { top: "#a07a58", belly: "#d3b48c", mark: "#7d5b40", torso: [[-1.35, 1.35, 0.55, 0.5], [-0.8, 1.45, 0.86, 0.8], [0, 1.42, 0.9, 0.84], [0.7, 1.42, 0.74, 0.7], [1.05, 1.45, 0.56, 0.54]], tail: [[0, 0, 0.2, 0.2], [-0.25, -0.12, 0.1, 0.1]], head: { at: [1.2, 1.55], pts: [[-0.15, 0, 0.5, 0.46], [0.3, 0.06, 0.52, 0.46], [0.75, -0.08, 0.4, 0.36], [1.08, -0.18, 0.31, 0.3]], jaw: [[0.05, -0.3, 0.2, 0.3], [0.6, -0.42, 0.16, 0.24], [0.95, -0.44, 0.1, 0.2]], eye: [0.42, 0.2, 0.4, 0.12], nose: [1.28, -0.06, 0.2, "#3c2a26"], ears: [[0.02, 0.46, 0.34, 0.2, "round"]] }, legs: [[0.72, 1.15, 0.42, 1.15, 0.27], [-0.82, 1.15, 0.45, 1.15, 0.3]] },
  thylacoleo: { top: "#d69a4e", belly: "#f7e0b4", mark: "#8a4f22", pattern: "stripe", torso: [[-1.05, 1.2, 0.36, 0.32], [-0.6, 1.22, 0.5, 0.42], [0, 1.2, 0.5, 0.42], [0.6, 1.25, 0.52, 0.44], [0.9, 1.35, 0.4, 0.36]], tail: [[0, 0, 0.18, 0.18], [-0.5, 0.02, 0.15, 0.15], [-1.0, 0.25, 0.13, 0.13], [-1.3, 0.6, 0.1, 0.1]], head: { at: [1.05, 1.6], pts: [[-0.12, 0, 0.42, 0.42], [0.25, 0.05, 0.48, 0.48], [0.58, -0.08, 0.32, 0.34], [0.78, -0.12, 0.22, 0.25]], jaw: [[0.05, -0.28, 0.16, 0.3], [0.45, -0.34, 0.13, 0.25], [0.68, -0.33, 0.08, 0.18]], eye: [0.42, 0.14, 0.38, 0.13], nose: [0.94, -0.04, 0.11, "#5b2d2a"], ears: [[0.02, 0.42, 0.34, 0.2, "round"]], teeth: 1 }, legs: [[0.55, 1.05, 0.3, 1.05, 0.17], [-0.65, 1.05, 0.3, 1.05, 0.19]] },
  procoptodon: { top: "#b9683c", belly: "#f3d5ac", mark: "#8c4727", torso: [[-0.55, 0.95, 0.42, 0.44], [-0.35, 1.25, 0.62, 0.58], [0.0, 1.75, 0.5, 0.46], [0.22, 2.2, 0.34, 0.32], [0.32, 2.45, 0.25, 0.25]], tail: [[0, 0, 0.3, 0.28], [-0.6, -0.42, 0.22, 0.2], [-1.2, -0.68, 0.15, 0.14], [-1.8, -0.72, 0.08, 0.08]], head: { at: [0.42, 2.72], pts: [[-0.18, 0, 0.3, 0.27], [0.08, 0.04, 0.36, 0.31], [0.36, -0.06, 0.27, 0.23], [0.52, -0.12, 0.2, 0.18]], jaw: [[0.05, -0.2, 0.12, 0.2], [0.42, -0.3, 0.1, 0.15]], eye: [0.24, 0.1, 0.27, 0.105], nose: [0.68, -0.05, 0.1, "#33211c"], ears: [[-0.1, 0.34, 0.2, 0.42, "long"]] }, legs: [["hop", -0.32, 1.05, 0.46, 1.05, 0.34], ["arm", 0.25, 2.05, 0.3, 0.75, 0.12]] },
  australovenator: { top: "#3f8f7a", belly: "#e9e2b0", mark: "#ff9d3c", pattern: "stripe", torso: [[-0.75, 1.75, 0.32, 0.28], [-0.35, 1.8, 0.46, 0.4], [0.25, 1.82, 0.46, 0.4], [0.7, 2.0, 0.3, 0.27], [0.98, 2.3, 0.22, 0.2]], tail: [[0, 0, 0.27, 0.23], [-0.8, 0.02, 0.2, 0.17], [-1.7, 0.12, 0.12, 0.1], [-2.5, 0.32, 0.04, 0.04]], head: { at: [1.12, 2.58], pts: [[-0.15, 0, 0.3, 0.25], [0.2, 0.04, 0.33, 0.27], [0.65, -0.04, 0.22, 0.18], [1.02, -0.09, 0.14, 0.13]], jaw: [[0, -0.2, 0.12, 0.2], [0.5, -0.27, 0.09, 0.14], [0.92, -0.26, 0.05, 0.09]], eye: [0.24, 0.13, 0.24, 0.105], teeth: 2 }, legs: [["thero", -0.3, 1.65, 0.32, 1.65, 0.27], ["arm", 0.62, 1.7, 0.28, 0.62, 0.1]], crest: { n: 9, h: 0.17, c: "#ff9d3c" } },
  muttaburrasaurus: { top: "#5f9f3c", belly: "#f0e7a6", mark: "#3b7429", pattern: "spot", torso: [[-1.0, 1.7, 0.42, 0.38], [-0.5, 1.75, 0.68, 0.6], [0.1, 1.72, 0.7, 0.62], [0.65, 1.82, 0.5, 0.44], [1.0, 2.1, 0.3, 0.28], [1.2, 2.42, 0.24, 0.23]], tail: [[0, 0, 0.36, 0.3], [-0.8, -0.08, 0.27, 0.2], [-1.6, 0, 0.16, 0.12], [-2.3, 0.18, 0.05, 0.05]], head: { at: [1.3, 2.68], pts: [[-0.15, 0, 0.29, 0.26], [0.18, 0.05, 0.31, 0.27], [0.5, 0.12, 0.33, 0.21], [0.78, -0.02, 0.2, 0.2], [1.0, -0.1, 0.14, 0.18]], jaw: [[0, -0.18, 0.12, 0.2], [0.5, -0.24, 0.09, 0.17], [0.9, -0.24, 0.06, 0.15]], eye: [0.2, 0.13, 0.25, 0.1], beak: "#d9a441" }, legs: [["thero", -0.42, 1.55, 0.42, 1.55, 0.36], [0.62, 1.55, 0.36, 1.5, 0.16]] },
  kunbarrasaurus: { top: "#8a7a4a", belly: "#e3d6a2", mark: "#5e5230", torso: [[-1.2, 0.95, 0.36, 0.44], [-0.6, 1.02, 0.52, 0.72], [0.1, 1.02, 0.54, 0.76], [0.75, 1.0, 0.42, 0.56], [1.05, 1.02, 0.3, 0.34]], tail: [[0, 0, 0.27, 0.32], [-0.7, -0.08, 0.17, 0.2], [-1.5, -0.12, 0.07, 0.08]], head: { at: [1.2, 1.1], pts: [[-0.12, 0, 0.28, 0.3], [0.2, 0.03, 0.29, 0.31], [0.55, -0.06, 0.2, 0.21], [0.75, -0.1, 0.13, 0.15]], jaw: [[0, -0.18, 0.1, 0.22], [0.6, -0.24, 0.07, 0.13]], eye: [0.28, 0.09, 0.27, 0.09], beak: "#5e5230" }, legs: [[0.7, 0.8, 0.45, 0.8, 0.17], [-0.7, 0.8, 0.48, 0.8, 0.2]], armour: 1 },
  kronosaurus: { top: "#2f5f8f", belly: "#dff0f2", mark: "#1f3f66", pattern: "spot", swim: 1, torso: [[-1.1, 1.4, 0.34, 0.36], [-0.5, 1.4, 0.56, 0.64], [0.2, 1.4, 0.58, 0.68], [0.8, 1.42, 0.44, 0.48], [1.05, 1.44, 0.36, 0.4]], tail: [[0, 0, 0.26, 0.24], [-0.6, 0, 0.15, 0.13], [-1.15, 0.05, 0.05, 0.05]], head: { at: [1.2, 1.46], pts: [[-0.15, 0, 0.38, 0.42], [0.3, 0.02, 0.37, 0.4], [1.0, -0.06, 0.21, 0.22], [1.65, -0.1, 0.12, 0.13]], jaw: [[0, -0.22, 0.13, 0.36], [0.8, -0.26, 0.1, 0.2], [1.55, -0.24, 0.06, 0.11]], eye: [0.42, 0.2, 0.32, 0.11], teeth: 3 }, legs: [["flip", 0.72, 1.2, 0.45, 1.25, 0.3], ["flip", -0.72, 1.2, 0.4, 1.35, 0.32]] },
  platypterygius: { top: "#4a6fb0", belly: "#eaf4ff", mark: "#2f4a80", swim: 1, torso: [[-1.35, 1.4, 0.2, 0.17], [-0.7, 1.42, 0.44, 0.38], [0.1, 1.42, 0.58, 0.5], [0.75, 1.42, 0.46, 0.42], [1.0, 1.42, 0.36, 0.34]], tail: [[0, 0, 0.17, 0.14], [-0.4, -0.02, 0.1, 0.07]], head: { at: [1.1, 1.42], pts: [[-0.12, 0, 0.36, 0.34], [0.22, 0, 0.32, 0.3], [0.6, -0.06, 0.14, 0.13], [1.4, -0.08, 0.05, 0.05]], jaw: [[0.05, -0.2, 0.1, 0.22], [0.6, -0.2, 0.06, 0.1], [1.35, -0.18, 0.03, 0.04]], eye: [0.22, 0.08, 0.27, 0.15] }, legs: [["flip", 0.62, 1.15, 0.38, 0.95, 0.27], ["flip", -0.75, 1.2, 0.24, 0.5, 0.15]], fin: [[0.15, 1.9, 0.75, 0.55]], fluke: 0.85 },
  umoonasaurus: { top: "#7f6fd0", belly: "#ffe3f2", mark: "#7ff0ff", pattern: "spot", swim: 1, torso: [[-0.95, 1.2, 0.26, 0.27], [-0.4, 1.22, 0.44, 0.52], [0.15, 1.24, 0.44, 0.52], [0.62, 1.4, 0.28, 0.3], [0.95, 1.8, 0.19, 0.19], [1.22, 2.25, 0.16, 0.16]], tail: [[0, 0, 0.2, 0.19], [-0.6, 0.02, 0.1, 0.1], [-1.1, 0.12, 0.03, 0.03]], head: { at: [1.32, 2.42], pts: [[-0.1, 0, 0.22, 0.21], [0.18, 0.03, 0.24, 0.22], [0.5, -0.05, 0.14, 0.15], [0.72, -0.08, 0.08, 0.1]], jaw: [[0, -0.13, 0.08, 0.17], [0.62, -0.17, 0.05, 0.09]], eye: [0.2, 0.09, 0.19, 0.09], crests: 1, teeth: 1 }, legs: [["flip", 0.42, 1.05, 0.38, 1.1, 0.23], ["flip", -0.55, 1.05, 0.34, 1.05, 0.23]] },
  rhoetosaurus: { top: "#7a9a8f", belly: "#e7dfc2", mark: "#557468", pattern: "spot", torso: [[-1.0, 1.7, 0.45, 0.42], [-0.5, 1.75, 0.68, 0.6], [0.1, 1.75, 0.7, 0.62], [0.6, 1.95, 0.46, 0.4], [0.92, 2.5, 0.27, 0.25], [1.15, 3.15, 0.21, 0.2], [1.4, 3.7, 0.18, 0.17]], tail: [[0, 0, 0.38, 0.33], [-0.8, -0.1, 0.25, 0.21], [-1.7, -0.05, 0.13, 0.12], [-2.6, 0.2, 0.04, 0.04]], head: { at: [1.55, 3.88], pts: [[-0.12, 0, 0.21, 0.19], [0.15, 0.04, 0.24, 0.2], [0.42, -0.04, 0.16, 0.16], [0.6, -0.07, 0.12, 0.13]], jaw: [[0, -0.13, 0.08, 0.15], [0.52, -0.18, 0.06, 0.11]], eye: [0.18, 0.1, 0.18, 0.085] }, legs: [[0.45, 1.45, 0.38, 1.45, 0.23], [-0.58, 1.45, 0.42, 1.45, 0.27]] },
  siderops: { top: "#55803f", belly: "#e8e08f", mark: "#f2b632", pattern: "spot", torso: [[-1.1, 0.55, 0.24, 0.3], [-0.5, 0.6, 0.34, 0.5], [0.2, 0.6, 0.35, 0.54], [0.7, 0.6, 0.31, 0.5]], tail: [[0, 0, 0.2, 0.2], [-0.8, 0, 0.18, 0.08], [-1.6, 0.05, 0.05, 0.03]], head: { at: [0.85, 0.62], pts: [[-0.12, 0, 0.3, 0.58], [0.3, 0.02, 0.28, 0.72], [0.7, -0.02, 0.2, 0.6], [0.98, -0.05, 0.12, 0.38]], jaw: [[0, -0.17, 0.1, 0.55], [0.4, -0.18, 0.09, 0.66], [0.9, -0.16, 0.06, 0.38]], eye: [0.42, 0.26, 0.3, 0.13], teeth: 1 }, legs: [["sprawl", 0.5, 0.48, 0.45, 0.5, 0.11], ["sprawl", -0.75, 0.48, 0.34, 0.5, 0.11]] },
  kalisuchus: { top: "#a3593a", belly: "#efd9a6", mark: "#6b3322", pattern: "stripe", torso: [[-1.1, 0.95, 0.27, 0.27], [-0.5, 1.0, 0.38, 0.42], [0.2, 1.0, 0.38, 0.42], [0.75, 1.1, 0.27, 0.27], [1.05, 1.3, 0.23, 0.23]], tail: [[0, 0, 0.24, 0.21], [-0.8, -0.12, 0.17, 0.13], [-1.7, -0.2, 0.09, 0.07], [-2.4, -0.1, 0.03, 0.03]], head: { at: [1.18, 1.46], pts: [[-0.12, 0, 0.25, 0.24], [0.2, 0.02, 0.26, 0.25], [0.7, -0.04, 0.14, 0.14], [1.15, -0.1, 0.1, 0.11], [1.28, -0.16, 0.07, 0.09]], jaw: [[0, -0.16, 0.09, 0.2], [0.6, -0.2, 0.07, 0.12], [1.12, -0.23, 0.04, 0.08]], eye: [0.24, 0.13, 0.21, 0.095], teeth: 3 }, legs: [[0.62, 0.85, 0.32, 0.85, 0.13], [-0.75, 0.85, 0.34, 0.85, 0.16]], crest: { n: 12, h: 0.12, c: "#6b3322" } },
  gogonasus: { top: "#d98a3a", belly: "#ffe9b8", mark: "#a85a1c", pattern: "scale", swim: 1, torso: [[-1.2, 1.2, 0.22, 0.17], [-0.6, 1.2, 0.36, 0.28], [0.1, 1.2, 0.42, 0.34], [0.6, 1.2, 0.38, 0.33]], tail: [[0, 0, 0.18, 0.13], [-0.35, 0, 0.12, 0.06]], head: { at: [0.72, 1.2], pts: [[-0.12, 0, 0.36, 0.33], [0.22, 0, 0.32, 0.31], [0.52, -0.05, 0.22, 0.24], [0.7, -0.08, 0.13, 0.17]], jaw: [[0, -0.18, 0.12, 0.27], [0.6, -0.2, 0.07, 0.16]], eye: [0.36, 0.12, 0.27, 0.1] }, legs: [["fin", 0.45, 1.0, 0.27, 0.62, 0.17], ["fin", -0.55, 0.95, 0.18, 0.45, 0.14]], fin: [[-0.35, 1.5, 0.42, 0.36], [-0.95, 1.4, 0.42, 0.4]], fluke: 0.62 },
  eastmanosteus: { top: "#6d7f99", belly: "#dfe7ee", mark: "#3f4d66", swim: 1, plates: 1, torso: [[-1.3, 1.25, 0.18, 0.12], [-0.7, 1.28, 0.36, 0.28], [0, 1.3, 0.56, 0.5], [0.55, 1.3, 0.6, 0.56]], tail: [[0, 0, 0.15, 0.1], [-0.5, 0.08, 0.1, 0.05], [-0.9, 0.3, 0.04, 0.03]], head: { at: [0.7, 1.32], pts: [[-0.12, 0, 0.58, 0.54], [0.3, 0.02, 0.54, 0.5], [0.66, -0.06, 0.38, 0.38], [0.84, -0.12, 0.24, 0.27]], jaw: [[0, -0.34, 0.16, 0.44], [0.5, -0.4, 0.13, 0.32], [0.8, -0.36, 0.08, 0.2]], eye: [0.52, 0.16, 0.36, 0.14], teeth: 4 }, legs: [["flip", 0.4, 0.95, 0.42, 0.75, 0.22], ["flip", -0.6, 1.05, 0.2, 0.4, 0.12]], fin: [[-0.45, 1.68, 0.6, 0.36]], fluke: 0.7 },
  materpiscis: { top: "#e56b8c", belly: "#ffe6e0", mark: "#b84468", swim: 1, plates: 1, baby: 1, torso: [[-1.35, 1.2, 0.1, 0.06], [-0.7, 1.2, 0.24, 0.18], [-0.1, 1.2, 0.38, 0.32], [0.35, 1.2, 0.42, 0.37]], tail: [[0, 0, 0.08, 0.04], [-0.8, 0.12, 0.02, 0.02]], head: { at: [0.5, 1.22], pts: [[-0.12, 0, 0.42, 0.37], [0.2, 0.02, 0.4, 0.36], [0.5, -0.06, 0.28, 0.27], [0.66, -0.12, 0.17, 0.2]], jaw: [[0, -0.24, 0.12, 0.28], [0.55, -0.28, 0.08, 0.17]], eye: [0.34, 0.14, 0.29, 0.13] }, legs: [["fin", 0.2, 0.95, 0.3, 0.55, 0.2], ["fin", -0.45, 1.0, 0.15, 0.35, 0.12]], fin: [[-0.2, 1.52, 0.45, 0.4]] },
  dickinsonia: { special: "quilt", top: "#e78f5a", belly: "#ffd3a0", mark: "#b85a38" },
  spriggina: { special: "segments", top: "#55b8a6", belly: "#d6fff2", mark: "#2f8577" },
  kimberella: { special: "slug", top: "#b987d9", belly: "#ffe1b8", mark: "#7f4fa8" },
};
function skin(S) {
  const top = COL(S.top), bel = COL(S.belly), mk = COL(S.mark);
  return (u, up, x, y, z) => {
    let c = up < -0.35 ? bel.clone() : up < -0.05 ? mixC(bel, top, (up + 0.35) / 0.3) : top.clone();
    if (up > 0) {
      if (S.pattern === "stripe") { const s = Math.sin(x * 9 + Math.abs(z) * 2.5); if (s > 0.55 && up > 0.25) c = mixC(c, mk, 0.85); }
      else if (S.pattern === "spot") { const s = Math.sin(x * 7.3 + 1) * Math.sin(z * 8.1 + x * 2.2) * Math.sin(y * 6.7 + 2); if (Math.abs(s) > 0.34) c = mixC(c, mk, 0.7); }
      else if (S.pattern === "scale") { const s = Math.sin(x * 22) * Math.sin(z * 18 + y * 18); c = mixC(c, mk, s > 0 ? 0.35 : 0); }
      else c = mixC(c, mk, Math.max(0, up - 0.6) * 0.8);
    }
    return c;
  };
}
function eyeInto(b, x, y, z, r, s) { b.add(sph(r, 14, 10), "#fff", { t: [x, y, z * s] }); b.add(sph(r * 0.66, 12, 10), "#1c1420", { t: [x + r * 0.32, y + r * 0.04, (z + r * 0.34) * s] }); b.add(sph(r * 0.24, 8, 6), "#fff", { t: [x + r * 0.62, y + r * 0.42, (z + r * 0.66) * s] }); }
function finGeo(w, h, col, mark) { // a swept-back fin standing up in the x-y plane
  return loft([[0.1 * w, 0, w * 0.5, 0.07], [-0.1 * w, h * 0.45, w * 0.38, 0.05], [-0.38 * w, h * 0.85, w * 0.2, 0.03], [-0.55 * w, h, w * 0.06, 0.015]], { seg: 10, color: (u) => mixC(col, mark, u * 0.8) });
}
// returns a Group with .userData.anim(t, speed). mode: "alive", "bones" or "ghost". found = how many bones have been found (bones mode)
function makeCreature(id, mode = "alive", found = 99) {
  const S = BODY[id], C = creById[id], g = new THREE.Group(), parts = { legs: [] }, alive = mode === "alive"; g.userData = { parts };
  if (S.special) return specialCreature(id, S, C, g, mode, found);
  if (!alive) return skeleton(S, C, g, found);
  const sk = skin(S), b = new Build(), cute = 1.22;
  b.add(loft(S.torso, { seg: 20, color: sk }));
  // back crest or spikes
  if (S.crest) { const n = S.crest.n; for (let i = 0; i < n; i++) { const [x, y, ry] = along(S.torso, i / (n - 1)); b.add(cone(0.08, S.crest.h * 1.7, 5), S.crest.c, { t: [x, y + ry + S.crest.h * 0.4, 0], r: [0, 0, 0.35], s: [1.2, 1, 0.6] }); } }
  if (S.armour) for (let i = 0; i < 9; i++) for (let j = -2; j <= 2; j++) { const [x, y, ry, rz] = along(S.torso, 0.06 + i * 0.105), a = j * 0.52; b.add(cone(0.1 + (Math.abs(j) === 2 ? 0.05 : 0), 0.18 + (Math.abs(j) === 2 ? 0.16 : 0), 5), j % 2 ? "#cdbb84" : "#b5a36c", { t: [x + (i % 2) * 0.03, y + Math.cos(a) * ry, Math.sin(a) * rz], r: [a, 0, 0] }); }
  if (S.plates) { const f = S.torso.length - 1, e = S.torso[f]; b.add(loft([[e[0] - 0.62, e[1], e[2] * 0.93, e[3] * 0.93], [e[0] - 0.35, e[1], e[2] * 1.08, e[3] * 1.08], [e[0], e[1], e[2] * 1.06, e[3] * 1.06]], { seg: 20, color: (u, up) => mixC(S.mark, S.top, 0.35 + up * 0.25) })); }
  for (const f of S.fin || []) b.add(finGeo(f[2], f[3], S.top, S.mark), null, { t: [f[0], f[1] - 0.06, 0] });
  const body = b.mesh(MAT.gloss); g.add(body); parts.body = body;
  // tail
  const e = S.torso[0], tb = new Build(); tb.add(loft([[0.25, 0, e[2] * 0.96, e[3] * 0.96], ...S.tail.map((p, i) => (i ? p : [0, 0, Math.min(p[2] * 1.12, e[2]), Math.min(p[3] * 1.12, e[3])]))], { seg: 14, color: (u, up, x, y, z) => sk(u, -up, x + e[0], y, z) }));
  const tl = S.tail[S.tail.length - 1];
  if (S.fluke) for (const s of [1, -1]) tb.add(finGeo(0.42 * S.fluke, 0.72 * S.fluke, S.top, S.mark), null, { t: [tl[0] + 0.05, tl[1], 0], r: [0, 0, s > 0 ? 0.35 : Math.PI - 0.35], s: s > 0 ? 1 : [-1, 1, 1] });
  const tail = tb.mesh(MAT.gloss); tail.position.set(e[0], e[1], 0); g.add(tail); parts.tail = tail;
  // head and jaw
  const H = S.head, hg = new THREE.Group(), hb = new Build(), jb = new Build(); hg.position.set(H.at[0], H.at[1], 0); hg.scale.setScalar(cute);
  hb.add(loft(H.pts, { seg: 18, color: (u, up, x, y, z) => (H.beak && u > 0.78 ? H.beak : sk(u, up, x, y, z)) })); jb.add(loft(H.jaw, { seg: 14, color: (u, up) => (H.beak && u > 0.78 ? H.beak : up > 0.5 ? "#c8485c" : S.belly) }));
  for (const s of [1, -1]) {
    eyeInto(hb, H.eye[0], H.eye[1], H.eye[2], H.eye[3] * 1.15, s);
    const last = H.pts[H.pts.length - 1]; if (!H.nose) hb.add(sph(0.028, 6, 5), "#2a1a22", { t: [last[0] + 0.02, last[1] + last[2] * 0.6, s * last[3] * 0.45] });
    for (const E of H.ears || []) { if (E[4] === "long") hb.add(loft([[0, 0, 0.06, 0.035], [-0.05, E[3] * 0.45, 0.12, 0.05], [-0.08, E[3], 0.03, 0.015]], { seg: 10, color: (u, up) => (up > 0.1 ? "#f0b7a4" : S.top) }), null, { t: [E[0], E[1] - 0.06, s * E[2]], r: [s * 0.3, 0, 0] }); else hb.add(sph(E[3], 12, 8), S.top, { t: [E[0], E[1], s * E[2]], s: [0.55, 1, 0.9] }).add(sph(E[3] * 0.66, 10, 8), "#f0b7a4", { t: [E[0] + E[3] * 0.32, E[1], s * E[2]], s: [0.4, 1, 0.9] }); }
    if (H.teeth && H.teeth !== 4) { const n = H.teeth + 2; for (let i = 0; i < n; i++) { const t = 0.45 + (i / n) * 0.5, [x, y, ry, rz] = along(H.pts, t); hb.add(cone(0.032, 0.11, 5), "#fffbe8", { t: [x, y - ry * 0.72, s * rz * 0.78], r: [Math.PI, 0, 0] }); } }
    if (H.teeth === 4) hb.add(cone(0.09, 0.26, 4), "#fff6dc", { t: [0.78, -0.34, s * 0.13], r: [Math.PI, 0.4, 0] });
    if (H.crests) hb.add(finGeo(0.24, 0.2, "#ff9fd0", "#7ff0ff"), null, { t: [0.12, 0.2, s * 0.09], r: [s * 0.3, 0, 0] });
  }
  if (H.nose) hb.add(sph(H.nose[2], 12, 8), H.nose[3], { t: [H.nose[0], H.nose[1], 0], s: [0.6, 0.7, 1] });
  if (H.crests) hb.add(finGeo(0.34, 0.26, "#ff9fd0", "#7ff0ff"), null, { t: [0.3, 0.2, 0] });
  const jaw = jb.mesh(MAT.gloss); hg.add(hb.mesh(MAT.gloss), jaw); g.add(hg); parts.head = hg; parts.jaw = jaw;
  for (const s of [1, -1]) for (const L of S.legs) {
    const kind = typeof L[0] === "string" ? L[0] : "col", [x, y, z, len, r] = kind === "col" ? L : L.slice(1), lb = new Build(), pv = new THREE.Group(), toe = (tx, ty, tz, tr) => { for (const k of [-1, 0, 1]) lb.add(sph(tr, 8, 6), S.mark, { t: [tx + (k ? 0 : tr * 0.4), ty, tz + k * tr * 1.5] }); };
    const c = (u, up, px, py, pz) => mixC(S.top, S.mark, u * 0.35);
    if (kind === "col") { lb.add(loft([[0, 0.12, r * 1.3, r * 1.2], [0.02, -len * 0.4, r * 1.02, r], [-0.02, -len * 0.75, r * 0.8, r * 0.8], [0.02, -len + r * 0.5, r * 0.95, r * 0.95]], { seg: 12, color: c })); toe(r * 0.75, -len + r * 0.24, 0, r * 0.3); }
    if (kind === "thero") { lb.add(loft([[0, 0.05, r * 1.25, r * 0.95], [0.1, -len * 0.28, r * 1.02, r * 0.8], [0.2, -len * 0.46, r * 0.6, r * 0.52], [-0.05, -len * 0.7, r * 0.42, r * 0.38], [-0.12, -len * 0.88, r * 0.36, r * 0.36], [0.02, -len + 0.1, r * 0.4, r * 0.44]], { seg: 12, color: c })); for (const k of [-1, 0, 1]) lb.add(loft([[0, 0, 0.09, 0.08], [0.2, -0.01, 0.075, 0.07], [0.34, -0.03, 0.04, 0.04]], { seg: 8, c: S.mark }), null, { t: [0, -len + 0.09, 0], r: [0, -k * 0.5, 0] }); }
    if (kind === "hop") { lb.add(loft([[0, 0.15, r * 1.2, r * 0.85], [0.28, -len * 0.28, r * 0.85, r * 0.65], [0.3, -len * 0.45, r * 0.5, r * 0.4], [-0.15, -len * 0.78, r * 0.32, r * 0.3], [-0.2, -len + 0.12, r * 0.33, r * 0.33]], { seg: 12, color: c })); lb.add(loft([[-0.25, 0, 0.1, 0.12], [0.25, 0, 0.1, 0.13], [0.72, -0.02, 0.08, 0.1]], { seg: 10, c: S.mark }), null, { t: [0, -len + 0.1, 0] }); }
    if (kind === "arm") { lb.add(loft([[0, 0.04, r * 1.3, r * 1.1], [-0.08, -len * 0.45, r, r * 0.9], [0.22, -len * 0.8, r * 0.75, r * 0.7], [0.36, -len * 0.9, r * 0.7, r * 0.8]], { seg: 10, color: c })); for (const k of [-1, 0, 1]) lb.add(cone(0.035, 0.18, 5), "#fff3d0", { t: [0.44, -len * 0.98, k * 0.06], r: [0, 0, -2.4] }); }
    if (kind === "sprawl") { lb.add(loft([[0, 0, r * 1.3, r * 1.3], [0.05, 0.03, r * 1.1, r * 1.1, s * len * 0.45], [0.08, -0.25, r * 0.9, r * 0.9, s * len * 0.7], [0.12, -0.42, r * 0.9, r * 0.9, s * len * 0.75]], { seg: 10, color: c })); for (const k of [-1, 0, 1]) lb.add(sph(0.07, 8, 6), S.mark, { t: [0.22, -0.43, s * len * 0.75 + k * 0.1], s: [1.7, 0.6, 0.8] }); }
    if (kind === "flip" || kind === "fin") { lb.add(loft([[0, 0, 0.09, r * 0.6], [0, -len * 0.35, 0.075, r], [-0.02, -len * 0.75, 0.05, r * 0.72], [-0.05, -len, 0.02, r * 0.25]], { seg: 12, color: (u) => mixC(S.top, S.mark, u) }), null, { r: [0, Math.PI / 2, 0] }); pv.rotation.set(-s * 1.0, 0, -0.5); }
    pv.position.set(x, y, s * z); pv.add(lb.mesh(MAT.gloss)); g.add(pv); parts.legs.push({ g: pv, kind, s, front: x > 0, bx: pv.rotation.x, bz: pv.rotation.z });
  }
  if (S.baby) { const k = makeMini(S); k.position.set(-1.0, 1.75, 0.5); k.scale.setScalar(0.32); g.add(k); parts.kid = k; }
  g.userData.anim = (t, sp = 0) => {
    const w = t * (S.swim ? 4 : 7), go = Math.min(1, sp);
    if (S.swim) { tail.rotation.y = Math.sin(w) * 0.38; hg.rotation.y = Math.sin(w + 2) * 0.09; body.rotation.y = Math.sin(w + 1) * 0.04; g.userData.bob = Math.sin(t * 1.8) * 0.12; parts.legs.forEach((l) => { l.g.rotation.x = l.bx + l.s * Math.sin(w * 0.8 + (l.front ? 0 : 1.6)) * 0.35; l.g.rotation.z = l.bz + Math.cos(w * 0.8 + (l.front ? 0 : 1.6)) * 0.2; }); }
    else {
      tail.rotation.y = Math.sin(t * 2.6) * 0.22; tail.rotation.z = Math.sin(t * 1.7) * 0.05; hg.rotation.z = Math.sin(t * 1.9) * 0.05 + go * Math.sin(w * 2) * 0.03; hg.rotation.y = Math.sin(t * 0.7) * 0.16;
      g.userData.bob = S.legs[0][0] === "hop" ? go * Math.abs(Math.sin(w * 0.7)) * 0.5 : go * Math.abs(Math.sin(w)) * 0.07;
      parts.legs.forEach((l) => { const ph = l.kind === "hop" ? 0 : (l.s > 0 ? 0 : Math.PI) + (l.front ? 0 : Math.PI); l.g.rotation.z = l.kind === "arm" ? Math.sin(t * 2 + l.s) * 0.12 : go * Math.sin(w + ph) * 0.5; });
    }
    jaw.rotation.z = -0.06 - Math.max(0, Math.sin(t * 1.3)) * 0.12; if (parts.kid) { parts.kid.position.y = 1.75 + Math.sin(t * 2.3) * 0.15; parts.kid.position.x = -1 + Math.sin(t * 0.9) * 0.3; }
  };
  g.userData.anim(0, 0);
  return g;
}
function makeMini(S) { const b = new Build(); b.add(loft([[-1.2, 0, 0.05, 0.03], [-0.5, 0, 0.26, 0.2], [0.3, 0, 0.46, 0.42], [0.7, -0.03, 0.26, 0.28]], { seg: 14, color: skin(S) })); for (const s of [1, -1]) eyeInto(b, 0.45, 0.14, 0.34, 0.16, s); b.add(finGeo(0.4, 0.4, S.top, S.mark), null, { t: [-0.1, 0.38, 0] }); return b.mesh(MAT.gloss); }
function along(p, t) { const f = Math.min(0.9999, Math.max(0, t)) * (p.length - 1), i = Math.floor(f), k = f - i, a = p[i], b = p[i + 1]; return [0, 1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * k); }

/* ---------- fossil skeletons, made from the same recipe ---------- */
const BONE = "#efe2c0", BONE2 = "#cdb88a";
function boneInto(b, a, c, r) { // a long bone with knobbly ends, from point a to point c
  const d = V3(...c).sub(V3(...a)), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V3(1, 0, 0), d.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q);
  b.add(loft([[0, 0, r * 1.5, r * 1.5], [L * 0.14, 0, r * 0.95, r * 0.95], [L * 0.5, 0, r * 0.72, r * 0.72], [L * 0.86, 0, r * 0.95, r * 0.95], [L, 0, r * 1.45, r * 1.45]], { seg: 9, sub: 3, color: (u) => mixC(BONE, BONE2, Math.abs(u - 0.5)) }), null, { t: a, r: [e.x, e.y, e.z] });
}
function skeleton(S, C, g, found) {
  const pal = [], push = (fn) => { const b = new Build(); fn(b); pal.push(b); };
  const H = S.head, T = S.torso, tb = T[0];
  const vert = (b, x, y, r, up) => { b.add(sph(r, 9, 7), BONE, { t: [x, y, 0], s: [0.75, 1, 1] }); b.add(rbox(r * 0.7, r * up, r * 0.4, r * 0.15, 1), BONE2, { t: [x - r * 0.25, y + r * (0.7 + up * 0.4), 0], r: [0, 0, 0.3] }); };
  const skull = (b) => {
    const o = { t: [H.at[0], H.at[1], 0], s: 1.05 }, at = (x, y, z) => [H.at[0] + x * 1.05, H.at[1] + y * 1.05, z * 1.05];
    b.add(loft(H.pts.map((p) => [p[0], p[1], p[2] * 0.88, p[3] * 0.88]), { seg: 16, color: (u, up) => (up < -0.5 ? BONE2 : BONE) }), null, o); b.add(loft(H.jaw.map((p) => [p[0], p[1] - 0.05, p[2] * 0.7, p[3] * 0.9]), { seg: 12, c: BONE2 }), null, o);
    for (const s of [1, -1]) { b.add(sph(H.eye[3] * 1.25, 12, 8), "#2b1d18", { t: at(H.eye[0], H.eye[1], s * (H.eye[2] * 0.93)), s: [1, 1, 0.5] }); b.add(tor(H.eye[3] * 1.25, 0.03, 6, 14), BONE2, { t: at(H.eye[0], H.eye[1], s * (H.eye[2] * 0.97)) }); const l = H.pts[H.pts.length - 1]; b.add(sph(0.05, 8, 6), "#2b1d18", { t: at(l[0] - 0.02, l[1] + l[2] * 0.45, s * l[3] * 0.62) }); const n = H.teeth === 4 ? 2 : 6; for (let i = 0; i < n; i++) { const [x, y, ry, rz] = along(H.pts, 0.42 + i * 0.09); b.add(cone(0.03, 0.12, 5), "#fff8e2", { t: at(x, y - ry * 0.82, s * rz * 0.7), r: [Math.PI, 0, 0] }); } }
  };
  const ribs = (b) => { const n = 11; for (let i = 0; i < n; i++) { const t = i / (n - 1), [x, y, ry, rz] = along(T, t), top = y + ry * 0.72; vert(b, x, top, 0.085, 1.6); if (t > 0.12 && t < 0.86) for (const s of [1, -1]) { const pts = []; for (let k = 0; k <= 5; k++) { const a = 0.12 + (k / 5) * 2.3; pts.push([x - k * 0.035, y + Math.cos(a) * ry * 0.76, 0.036 * (1 - k * 0.1), 0.036 * (1 - k * 0.1), s * Math.sin(a) * rz * 0.88]); } b.add(loft(pts, { seg: 6, sub: 2, c: i % 2 ? BONE : "#e6d6ae" })); } } };
  const tail = (b) => { const n = S.fluke ? 5 : 9; for (let i = 0; i < n; i++) { const [x, y, ry] = along(S.tail, i / (n - 1)); vert(b, tb[0] + x, tb[1] + y + tb[2] * 0.4 * (1 - i / n), Math.max(0.035, 0.09 - i * 0.006), 1.5); } b.add(sph(0.2, 10, 8), BONE2, { t: [tb[0] + 0.2, tb[1] + 0.05, 0], s: [1.4, 1, 1.7] }); if (S.fluke) for (let i = -3; i <= 3; i++) { const l = S.tail[S.tail.length - 1], a = i * 0.36; if (i) boneInto(b, [tb[0] + l[0], tb[1] + l[1], 0], [tb[0] + l[0] - Math.cos(a) * 0.5 * S.fluke, tb[1] + l[1] + Math.sin(a) * 0.75 * S.fluke, 0], 0.022); } for (const f of S.fin || []) for (let i = 0; i < 4; i++) boneInto(b, [f[0] + 0.18 - i * 0.12, f[1] - 0.05, 0], [f[0] + 0.02 - i * 0.15, f[1] + f[3] * (0.95 - i * 0.16), 0], 0.02); };
  const leg = (b, L) => { const kind = typeof L[0] === "string" ? L[0] : "col", [x, y, z, len, r] = kind === "col" ? L : L.slice(1), k = Math.max(0.05, r * 0.32); for (const s of [1, -1]) { const Z = s * z;
    if (kind === "col") { boneInto(b, [x, y + 0.1, Z], [x + 0.06, y - len * 0.48, Z], k); boneInto(b, [x + 0.06, y - len * 0.5, Z], [x - 0.02, y - len + 0.14, Z], k * 0.85); for (const q of [-1, 0, 1]) boneInto(b, [x, y - len + 0.12, Z + q * k], [x + r * 1.2, y - len + 0.05, Z + q * k * 2], k * 0.42); }
    else if (kind === "thero" || kind === "hop") { const K = kind === "hop" ? [0.3, -0.4, -0.2] : [0.2, -0.46, -0.12]; boneInto(b, [x, y + 0.05, Z], [x + K[0], y + len * K[1], Z], k); boneInto(b, [x + K[0], y + len * K[1] - 0.04, Z], [x + K[2], y - len * 0.86, Z], k * 0.8); for (const q of kind === "hop" ? [0] : [-1, 0, 1]) boneInto(b, [x + K[2], y - len + 0.12, Z], [x + (kind === "hop" ? 0.72 : 0.34), y - len + 0.06, Z + q * 0.14], k * 0.5); }
    else if (kind === "arm") { boneInto(b, [x, y, Z], [x - 0.08, y - len * 0.48, Z], k); boneInto(b, [x - 0.08, y - len * 0.5, Z], [x + 0.26, y - len * 0.85, Z], k * 0.8); for (const q of [-1, 0, 1]) boneInto(b, [x + 0.27, y - len * 0.86, Z + q * 0.04], [x + 0.46, y - len, Z + q * 0.08], k * 0.35); }
    else { const o = Math.sin(1.0), dn = Math.cos(1.0), sp = kind === "sprawl"; const P = (u, w) => (sp ? [x + w, y - (u > 0.5 ? (u - 0.5) * 0.7 : 0), Z + s * u * len * 0.8] : [x + w - u * len * 0.3, y - u * len * dn, Z + s * u * len * o]); boneInto(b, P(0, 0), P(0.4, 0), k); for (const q of [-1.5, -0.5, 0.5, 1.5]) boneInto(b, P(0.42, q * r * 0.25), P(0.98 - Math.abs(q) * 0.1, q * r * (sp ? 0.5 : 0.42)), k * 0.4); } } };
  // which piece each found bone adds
  push(skull); push(ribs); const legs = (b) => S.legs.forEach((L) => leg(b, L));
  if (C.n === 3) push((b) => { tail(b); legs(b); }); else if (C.n === 4) { push(legs); push(tail); } else { push((b) => leg(b, S.legs[0])); push((b) => leg(b, S.legs[1])); push(tail); }
  pal.forEach((b, i) => g.add(b.mesh(i < found ? MAT.bone : MAT.ghost)));
  g.userData.anim = () => {}; return g;
}
/* the oldest animals had no bones at all, so they get their own shapes and their fossils are prints in stone */
function specialCreature(id, S, C, g, mode, found) {
  const alive = mode === "alive", mk = (col) => { const b = new Build();
    if (S.special === "quilt") { const n = 15; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = -1.25 + t * 2.5, w = 1.0 * Math.sqrt(Math.max(0.03, 1 - Math.pow((t - 0.52) / 0.54, 2))); for (const s of [1, -1]) b.add(loft([[0, 0, 0.13, 0.105, s * 0.04], [-0.04, 0.02, 0.15, 0.105, s * w * 0.5], [-0.12, 0, 0.05, 0.08, s * w]], { seg: 9, sub: 3, color: (u, up) => col(i % 2 ? 0.5 : 0, up) }), null, { t: [x, 0, 0] }); } b.add(loft([[-1.3, 0.05, 0.06, 0.05], [0, 0.1, 0.09, 0.07], [1.25, 0.05, 0.07, 0.07]], { seg: 8, color: (u, up) => col(1, up) })); }
    if (S.special === "segments") { const n = 17; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = 0.75 - t * 2.2, w = 0.52 * (1 - t * 0.75) * (i ? 1 : 0.9); for (const s of [1, -1]) b.add(loft([[0, 0.06, 0.12, 0.085, 0], [-0.03, 0.04, 0.1, 0.075, s * w * 0.6], [-0.1, -0.02, 0.05, 0.05, s * w]], { seg: 8, sub: 3, color: (u, up) => col(i % 2 ? 0.6 : 0, up) }), null, { t: [x, 0, 0] }); } b.add(loft([[0.72, 0.05, 0.16, 0.62], [0.92, 0.06, 0.17, 0.55], [1.12, 0.04, 0.1, 0.32]], { seg: 16, color: (u, up) => col(0.9, up) })); }
    if (S.special === "slug") { b.add(loft([[-1.2, 0.02, 0.05, 0.4], [-0.6, 0.02, 0.08, 0.75], [0.2, 0.02, 0.08, 0.78], [0.8, 0.02, 0.05, 0.4]], { seg: 20, shape: (u, a) => 1 + 0.07 * Math.sin(a * 14), color: () => col(-1, -1) })); b.add(loft([[-0.95, 0.2, 0.16, 0.36], [-0.4, 0.32, 0.36, 0.55], [0.2, 0.3, 0.34, 0.52], [0.65, 0.2, 0.17, 0.3]], { seg: 18, color: (u, up, x) => col(Math.sin(x * 16) > 0.3 ? 0.8 : 0, up) })); b.add(loft([[0.6, 0.12, 0.1, 0.15], [1.05, 0.22, 0.08, 0.1], [1.35, 0.12, 0.09, 0.13]], { seg: 12, color: () => col(-1, -1) })); }
    return b; };
  if (!alive) {
    // a stone slab with the print standing out of it, in as many pieces as there are bones
    const slab = new Build(); slab.add(rbox(3.2, 0.34, 2.4, 0.12, 2), "#8a7f78", { t: [0, -0.2, 0] }); const base = slab.mesh(MAT.matte), tilt = new THREE.Group(); tilt.add(base);
    const full = mk((k) => mixC(BONE, BONE2, Math.max(0, k))), P = full.p, n = C.n, sets = Array.from({ length: n }, () => new Build());
    for (let i = 0; i < P.length; i += 9) { const cx = (P[i] + P[i + 3] + P[i + 6]) / 3, k = Math.max(0, Math.min(n - 1, Math.floor(((1.35 - cx) / 2.7) * n))), B = sets[k]; for (let j = 0; j < 9; j++) { B.p.push(P[i + j]); B.n.push(full.n[i + j]); B.c.push(full.c[i + j]); } }
    sets.forEach((b, i) => !b.empty && tilt.add(b.mesh(i < found ? MAT.bone : MAT.ghost))); tilt.rotation.x = 0.85; tilt.position.y = 1.35; g.add(tilt); g.userData.anim = () => {}; return g;
  }
  const body = mk((k, up) => (k < 0 ? COL(S.belly) : mixC(S.special === "slug" && up < -0.2 ? S.belly : S.top, S.mark, k * 0.8))), eb = new Build(), m = body.mesh(MAT.gloss), geoB = m.geometry, base = geoB.attributes.position.array.slice();
  const ex = S.special === "quilt" ? 0.95 : S.special === "segments" ? 0.98 : 0.62, ey = S.special === "slug" ? 0.42 : 0.24; for (const s of [1, -1]) eyeInto(eb, ex, ey, 0.17, 0.15, s);
  const e = eb.mesh(MAT.gloss), all = new THREE.Group(); all.add(m, e); all.position.y = 0.5; all.scale.setScalar(1.25); g.add(all); g.userData.parts.body = m;
  g.userData.anim = (t) => { const p = geoB.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 4 + x * 2.4) * (0.05 + Math.abs(z) * 0.16); if (S.special === "segments") p.array[i * 3 + 2] = z + Math.sin(t * 5 + x * 2.6) * 0.12 * (0.9 - x); } p.needsUpdate = true; e.position.y = Math.sin(t * 4 + ex * 2.4) * 0.07; if (S.special === "segments") e.position.z = Math.sin(t * 5 + ex * 2.6) * 0.0; g.userData.bob = Math.sin(t * 2) * 0.12; };
  g.userData.anim(0); return g;
}
// scale a creature so it fits a box of this size, standing on y = 0
function fitTo(o, size, ground = true) {
  o.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o), s = bb.getSize(V3()), k = size / Math.max(s.x, s.y * 1.15, s.z), w = new THREE.Group(), c = bb.getCenter(V3());
  o.position.x -= c.x; o.position.z -= c.z; o.position.y -= ground ? bb.min.y : c.y; w.add(o); w.scale.setScalar(k); w.userData = { inner: o, anim: (t, sp) => { o.userData.anim(t, sp); o.position.y = -(ground ? bb.min.y : c.y) + (o.userData.bob || 0); } }; return w;
}

/* =====================================================================  gems, beasties and things to find  ===================================================================== */
const GEM = {};
{
  const jag = (g, k, seed) => { const r = seeded(seed), P = g.attributes.position, seen = {}; for (let i = 0; i < P.count; i++) { const key = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(3)).join(), f = (seen[key] ||= 1 + (r() - 0.5) * k); P.setXYZ(i, P.getX(i) * f, P.getY(i) * f, P.getZ(i) * f); } return flat(g); };
  const point = (r, h) => { const b = new Build(); b.add(flat(cyl(r, r * 0.85, h, 6)), "#fff", { t: [0, h / 2, 0] }); b.add(flat(cone(r, r * 1.5, 6)), "#fff", { t: [0, h + r * 0.75, 0] }); return b.geo(); };
  const of = (fn) => { const b = new Build(); fn(b); return b.geo(); };
  GEM.nugget = of((b) => { b.add(jag(new THREE.IcosahedronGeometry(0.4, 1), 0.42, 3)); b.add(jag(new THREE.IcosahedronGeometry(0.22, 0), 0.4, 9), "#ddd", { t: [0.3, -0.12, 0.12] }); });
  GEM.crystal = of((b) => { b.add(point(0.17, 0.42), "#fff", { t: [0, -0.35, 0], r: [0.2, 0, 0] }); b.add(point(0.12, 0.3), "#e8e8ff", { t: [0.12, -0.32, 0.05], r: [0.35, 0, -0.65] }); b.add(point(0.11, 0.26), "#d8d8ff", { t: [-0.12, -0.32, 0.05], r: [0.35, 0, 0.7] }); });
  GEM.blade = of((b) => { for (const [a, s] of [[0, 1], [0.7, 0.8], [-0.75, 0.75]]) b.add(flat(new THREE.OctahedronGeometry(0.5, 0)), s === 1 ? "#fff" : "#ddd", { s: [0.34 * s, 1 * s, 0.22], r: [0.15, 0, a], t: [-a * 0.18, -0.05, 0] }); });
  GEM.cube = of((b) => { b.add(rbox(0.52, 0.52, 0.52, 0.03, 1), "#fff", { r: [0.5, 0.6, 0.1] }); b.add(rbox(0.3, 0.3, 0.3, 0.02, 1), "#ddd", { r: [0.2, 1.1, 0.4], t: [0.28, 0.2, 0.08] }); });
  GEM.octa = of((b) => { b.add(flat(cyl(0.24, 0.44, 0.17, 8)), "#fff", { t: [0, 0.17, 0] }); b.add(flat(cone(0.44, 0.52, 8)), "#eee", { t: [0, -0.175, 0], r: [Math.PI, 0, 0] }); }); GEM.octa.rotateX(0.45);
  GEM.hex = of((b) => { b.add(flat(cyl(0.24, 0.38, 0.2, 6)), "#fff", { t: [0, 0.27, 0] }); b.add(flat(cyl(0.38, 0.38, 0.3, 6)), "#eee", { t: [0, 0.02, 0] }); b.add(flat(cyl(0.38, 0.2, 0.22, 6)), "#ddd", { t: [0, -0.24, 0] }); }); GEM.hex.rotateX(0.5);
  GEM.ball = of((b) => { b.add(sph(0.38, 16, 12)); }); GEM.opal = of((b) => { b.add(sph(0.42, 18, 14), "#fff", { s: [1.12, 0.86, 0.8], r: [0, 0, 0.4] }); });
  GEM.shell = of((b) => { const p = []; for (let i = 0; i <= 30; i++) { const a = i * 0.42, r = 0.03 + i * 0.0125; p.push([Math.cos(a) * r, Math.sin(a) * r, 0.025 + i * 0.0052, 0.03 + i * 0.006]); } b.add(loft(p, { seg: 8, sub: 2, shape: (u) => 1 + 0.12 * Math.sin(u * 150), color: (u) => mixC("#ffffff", "#e6e6ff", u) })); });
}
const gemMat = (fire) => { // instance colours that glow a little, and opals that flash with colour
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 130, specular: 0xffffff }); m.userData.t = { value: 0 };
  m.onBeforeCompile = (s) => { s.uniforms.uT = m.userData.t; s.fragmentShader = "uniform float uT;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
    { vec3 vd = normalize(vViewPosition); float rf = pow(1.0 - clamp(dot(vd, normal), 0.0, 1.0), 2.0);
      ${fire ? `vec3 q = vViewPosition * 5.0 + normal * 3.0; float h = sin(q.x + uT) + sin(q.y * 1.3 - uT * 0.7) + sin(q.z * 1.1 + q.x); vec3 rb = 0.5 + 0.5 * cos(6.2831 * (h * 0.22 + vec3(0.0, 0.33, 0.67))); diffuseColor.rgb = mix(diffuseColor.rgb, rb, 0.42); totalEmissiveRadiance += rb * 0.34;` : ""}
      totalEmissiveRadiance += diffuseColor.rgb * (0.26 + rf * 0.6); }`); };
  m.customProgramCacheKey = () => "gem" + (fire ? 1 : 0); return m;
};
const PROP = {
  crate() { const g = new THREE.Group(), b = new Build(), l = new Build(), w = "#b06a34", d = "#7d4420", y = "#ffc93c"; b.add(rbox(1.7, 0.95, 1.2, 0.08, 2), (x, yy) => (Math.abs((yy * 4) % 1) < 0.12 ? d : w), { t: [0, -0.2, 0] }); for (const x of [-0.72, 0.72]) b.add(rbox(0.2, 1.02, 1.28, 0.05, 2), y, { t: [x, -0.2, 0] }); b.add(rbox(1.78, 0.14, 1.28, 0.05, 2), y, { t: [0, 0.2, 0] });
    l.add(cyl(0.6, 0.6, 1.7, 18, false), (x, yy, z) => (Math.abs(yy) > 0.62 && Math.abs(yy) < 0.8 ? y : w), { r: [0, 0, Math.PI / 2], s: [0.75, 1, 1] }); l.add(rbox(0.42, 0.5, 0.14, 0.05, 2), "#fff3c0", { t: [0, 0.02, 0.62] }); l.add(tor(0.09, 0.035, 6, 14, Math.PI * 1.4), "#7a3ff0", { t: [0, 0.1, 0.71], r: [0, 0, -0.7] }); l.add(sph(0.035, 6, 6), "#7a3ff0", { t: [0, -0.13, 0.71] }); const lid = l.mesh(MAT.gloss); lid.position.y = 0.25; g.add(b.mesh(MAT.gloss), lid); g.userData.lid = lid; return g; },
  cell() { const b = new Build(), l = new Build(); b.add(cyl(0.34, 0.34, 0.14, 16), "#dfe5f5", { t: [0, 0.42, 0] }); b.add(cyl(0.34, 0.34, 0.14, 16), "#dfe5f5", { t: [0, -0.42, 0] }); b.add(cyl(0.14, 0.14, 0.12, 12), "#8d95b0", { t: [0, 0.54, 0] }); l.add(cyl(0.29, 0.29, 0.72, 16), "#5dff9a"); l.add(flat(cone(0.13, 0.32, 3)), "#fff", { t: [0.03, 0.12, 0.27], s: [1, 1, 0.3], r: [0, 0, 0.2] }); l.add(flat(cone(0.13, 0.32, 3)), "#fff", { t: [-0.03, -0.12, 0.27], s: [1, 1, 0.3], r: [0, 0, Math.PI + 0.2] }); const g = new THREE.Group(); g.add(b.mesh(MAT.metal), l.mesh(MAT.glow)); return g; },
  bone() { const b = new Build(); b.add(loft([[-0.62, 0, 0.13, 0.13], [-0.3, 0, 0.12, 0.12], [0.3, 0, 0.12, 0.12], [0.62, 0, 0.13, 0.13]], { seg: 12, c: BONE })); for (const s of [1, -1]) for (const k of [1, -1]) b.add(sph(0.2, 12, 10), BONE, { t: [s * 0.7, k * 0.15, 0] }); const m = b.mesh(MAT.bone); m.rotation.z = 0.6; const g = new THREE.Group(); g.add(m); return g; },
  boom() { const b = new Build(), l = new Build(), r = seeded(5); const ico = new THREE.IcosahedronGeometry(0.85, 1), P = ico.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + 0.07 * Math.sin(P.getX(i) * 9 + P.getY(i) * 7); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } b.add(flat(ico), () => mixC("#5a2333", "#7c2f3c", r())); for (let i = 0; i < 7; i++) { const a = i * 2.4, y = 0.65 - i * 0.2, q = Math.sqrt(1 - y * y) * 0.88; l.add(sph(0.13, 8, 6), i % 2 ? "#ffd23c" : "#ff6a2b", { t: [Math.cos(a) * q, y * 0.88, Math.abs(Math.sin(a)) * q] }); } const g = new THREE.Group(); g.add(b.mesh(MAT.matte), l.mesh(MAT.glow)); return g; },
  spike(col) { const b = new Build(), r = seeded(11); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, h = 0.9 + r() * 0.7; b.add(flat(cone(0.24, h, 5)), mixC(col, "#ffffff", r() * 0.3), { t: [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.1], r: [0, 0, a - Math.PI / 2] }); } b.add(flat(cone(0.3, 1.1, 5)), shade(col, 0.2), { t: [0, 0, 0.5], r: [Math.PI / 2, 0, 0] }); b.add(new THREE.IcosahedronGeometry(0.6, 1), shade(col, -0.3)); return b.mesh(MAT.gloss); },
  ring() { const b = new Build(); b.add(tor(1.55, 0.15, 10, 30), "#4fe3ff", { r: [0, Math.PI / 2, 0] }); const c = new Build(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; c.add(cone(0.16, 0.46, 4), "#ffffff", { t: [0.1, Math.cos(a) * 1.55, Math.sin(a) * 1.55], r: [0, 0, -Math.PI / 2] }); } const g = new THREE.Group(); g.add(b.mesh(MAT.glow), c.mesh(MAT.glow)); return g; },
  shard() { const b = new Build(); b.add(flat(new THREE.OctahedronGeometry(0.8, 0)), "#ff3d7f", { s: [0.6, 1.2, 0.6] }); b.add(flat(new THREE.OctahedronGeometry(0.45, 0)), "#ffd1e6", { s: [0.6, 1.2, 0.6], t: [0.2, 0.1, 0.3] }); const g = new THREE.Group(); g.add(b.mesh(MAT.glow)); return g; },
  station() { const b = new Build(), l = new Build(); for (const x of [-1.9, 1.9]) { b.add(rbox(0.24, 5.2, 0.24, 0.05, 1), "#7b8199", { t: [x, 0, -1.2] }); b.add(rbox(0.24, 5.2, 0.24, 0.05, 1), "#7b8199", { t: [x, 0, 0.6] }); l.add(sph(0.18, 10, 8), "#ffe9a8", { t: [x, 2.0, 0.85] }); } b.add(rbox(4.6, 0.26, 2.6, 0.08, 2), "#5b617a", { t: [0, -2.5, -0.3] }); b.add(rbox(4.6, 0.36, 2.6, 0.08, 2), "#ff8a1f", { t: [0, 2.6, -0.3] }); for (let i = -4; i <= 4; i++) b.add(rbox(0.28, 0.38, 0.05, 0.02, 1), "#2c2f42", { t: [i * 0.5, 2.6, 1.02], r: [0, 0, 0.5] }); b.add(cyl(0.06, 0.06, 40, 8), "#a9b0c8", { t: [0, 22.5, -0.6] }); const g = new THREE.Group(); g.add(b.mesh(MAT.metal), l.mesh(MAT.glow)); return g; },
};
const BEAST = {
  beetle(c = "#4a7dff") { const g = new THREE.Group(), b = new Build(), legs = []; b.add(new THREE.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), (x, y, z) => (Math.abs(z) < 0.05 ? shade(c, -0.4) : Math.hypot(((x + 2) % 0.5) - 0.25, ((Math.abs(z) + 0.1) % 0.5) - 0.25) < 0.12 ? "#ffd23c" : c), { s: [1.15, 1, 0.95] }); b.add(sph(0.34, 12, 10), "#2c2540", { t: [0.68, 0.1, 0] }); for (const s of [1, -1]) { eyeInto(b, 0.88, 0.22, 0.17, 0.13, s); b.add(loft([[0.75, 0.35, 0.03, 0.03, s * 0.1], [0.95, 0.65, 0.025, 0.025, s * 0.2], [1.2, 0.75, 0.05, 0.05, s * 0.26]], { seg: 6, sub: 3, c: "#2c2540" })); for (let i = 0; i < 3; i++) { const l = new Build(); l.add(loft([[0, 0, 0.055, 0.055], [0.05, -0.05, 0.05, 0.05, s * 0.3], [0.08, -0.38, 0.04, 0.04, s * 0.42]], { seg: 6, sub: 3, c: "#2c2540" })); const m = l.mesh(); m.position.set(0.42 - i * 0.42, 0, s * 0.42); g.add(m); legs.push([m, i, s]); } } b.add(cyl(0.6, 0.55, 0.1, 16), "#2c2540", { s: [1.15, 1, 0.95] }); g.add(b.mesh(MAT.gloss)); g.userData.anim = (t) => legs.forEach(([m, i, s]) => (m.rotation.z = Math.sin(t * 14 + i * 2.1 + (s > 0 ? 0 : 3)) * 0.45)); return g; },
  moth(c = "#ff8ad4") { const g = new THREE.Group(), b = new Build(), w = []; b.add(loft([[-0.5, 0, 0.14, 0.14], [0, 0, 0.27, 0.26], [0.35, 0.05, 0.27, 0.27]], { seg: 12, color: (u) => (Math.sin(u * 26) > 0 ? "#fff1c9" : "#8a5a9e") })); for (const s of [1, -1]) { eyeInto(b, 0.45, 0.14, 0.17, 0.14, s); b.add(loft([[0.4, 0.28, 0.03, 0.03, s * 0.1], [0.65, 0.6, 0.06, 0.02, s * 0.22], [0.85, 0.75, 0.02, 0.02, s * 0.3]], { seg: 6, sub: 3, c: "#ffd23c" })); const q = new Build(); q.add(loft([[0.1, 0, 0.03, 0.18, 0], [0.12, 0.1, 0.03, 0.5, s * 0.5], [0.05, 0.12, 0.02, 0.42, s * 0.95], [0, 0.1, 0.01, 0.1, s * 1.15]], { seg: 10, color: (u, up, x) => (Math.abs(u - 0.6) < 0.12 ? "#fff" : mixC(c, "#6a2fb0", u)) }), null, {}); const m = q.mesh(); m.position.set(0, 0.12, s * 0.1); g.add(m); w.push([m, s]); }
    // wings are built flat across z, so they need a wide sheet: add one made from a fan
    w.forEach(([m, s]) => { const f = new THREE.BufferGeometry(), P = [], C0 = [], pt = [[0, 0], [0.7, 0.5], [0.75, 1.0], [0.25, 1.2], [-0.1, 0.85], [-0.55, 1.0], [-0.7, 0.6], [-0.4, 0.15]]; for (let i = 1; i < pt.length - 1; i++) for (const k of [0, i, i + 1]) { P.push(pt[k][0], 0, pt[k][1] * s); const q = mixC(c, "#5a2fb0", k ? 0.25 + (i % 3) * 0.25 : 0.7); C0.push(q.r, q.g, q.b); } f.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); f.setAttribute("color", new THREE.Float32BufferAttribute(C0, 3)); f.computeVertexNormals(); m.geometry = f; m.material = WING; });
    g.add(b.mesh(MAT.gloss)); g.userData.anim = (t) => w.forEach(([m, s]) => (m.rotation.x = -s * (0.25 + Math.sin(t * 16) * 0.75))); return g; },
  jelly(c = "#ff9fd8") { const g = new THREE.Group(), b = new Build(), ar = []; b.add(new THREE.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), (x, y) => mixC(c, "#ffffff", Math.max(0, y) * 0.7), { s: [1, 1.05, 1] }); b.add(cyl(0.62, 0.5, 0.12, 18), shade(c, -0.15), { t: [0, -0.04, 0] }); for (const s of [1, -1]) b.add(sph(0.12, 10, 8), "#241a3a", { t: [s * 0.2, 0.18, 0.55] }).add(sph(0.04, 6, 6), "#fff", { t: [s * 0.2 + 0.04, 0.23, 0.65] }); b.add(tor(0.09, 0.025, 6, 10, Math.PI), "#241a3a", { t: [0, 0.08, 0.61], r: [0, 0, Math.PI] }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, l = new Build(); l.add(loft([[0, 0, 0.07, 0.07], [0.08, -0.35, 0.055, 0.055], [-0.06, -0.7, 0.045, 0.045], [0.04, -1.0, 0.02, 0.02]], { seg: 6, sub: 3, c: mixC(c, "#fff", 0.35) })); const m = l.mesh(MAT.gloss); m.position.set(Math.cos(a) * 0.36, -0.06, Math.sin(a) * 0.36); g.add(m); ar.push([m, i]); } g.add(b.mesh(MAT.gloss)); g.userData.anim = (t) => { ar.forEach(([m, i]) => (m.rotation.z = Math.sin(t * 3 + i) * 0.3)); g.children[g.children.length - 1].scale.y = 1 + Math.sin(t * 4) * 0.09; }; return g; },
  worm(c = "#d9778a") { const g = new THREE.Group(), seg = []; for (let i = 0; i < 7; i++) { const b = new Build(), r = 0.52 - i * 0.045; b.add(sph(r, 14, 10), (x) => (x > -0.05 && x < 0.12 ? shade(c, -0.2) : c)); if (!i) { for (const s of [1, -1]) { eyeInto(b, 0.28, 0.28, 0.25, 0.15, s); b.add(rbox(0.34, 0.09, 0.12, 0.03, 1), "#6b2f40", { t: [0.32, 0.5, s * 0.24], r: [0, 0, -0.35] }); } for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; b.add(cone(0.07, 0.22, 5), "#fffbe8", { t: [0.5, -0.05 + Math.cos(a) * 0.2, Math.sin(a) * 0.2], r: [0, 0, -Math.PI / 2] }); } } const m = b.mesh(MAT.gloss); m.position.x = -i * 0.55; g.add(m); seg.push(m); } g.userData.seg = seg; g.userData.anim = (t) => seg.forEach((m, i) => (m.position.y = Math.sin(t * 9 - i * 0.9) * 0.12 * Math.min(1, i))); return g; },
  ember() { const g = new THREE.Group(), b = new Build(), l = new Build(); b.add(flat(new THREE.IcosahedronGeometry(0.55, 1)), "#3a2430"); for (const s of [1, -1]) { l.add(sph(0.15, 10, 8), "#fff3a0", { t: [s * 0.2, 0.1, 0.47] }); b.add(sph(0.07, 8, 6), "#2a0f10", { t: [s * 0.2, 0.09, 0.62] }); } for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; l.add(cone(0.17, 0.62, 6), i % 2 ? "#ff8a1f" : "#ffc93c", { t: [Math.cos(a) * 0.55, Math.sin(a) * 0.55, -0.15], r: [0, 0, a - Math.PI / 2] }); } const f = l.mesh(MAT.glow); g.add(b.mesh(MAT.gloss), f); g.userData.anim = (t) => { f.rotation.z = t * 1.5; f.scale.setScalar(1 + Math.sin(t * 11) * 0.08); g.children[0].scale.setScalar(1); f.children; }; return g; },
};
const WING = rim(new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: 30 }), 0.2, 0.25);

/* the guardian of each gate: a huge stone face that wakes up when you hit the bedrock */
function makeGuardian(L, i) {
  const g = new THREE.Group(), b = new Build(), j = new Build(), e = new Build(), c = shade(L.rock, 0.22), d = shade(L.rock, -0.15), r = seeded(40 + i), rock = (x, y, z, X, Y, Z, col, rot) => b.add(rbox(X, Y, Z, 0.4, 2), () => mixC(col, "#000", r() * 0.05), { t: [x, y, z], r: [0, 0, rot || 0] });
  rock(0, 1.1, 0, 7.4, 5.2, 3, c); for (const s of [1, -1]) { rock(s * 1.9, 2.55, 1.35, 2.7, 0.95, 1.1, d, s * (0.2 - (i % 3) * 0.13)); rock(s * 3.5, 0.2, 0.3, 1.3, 3.6, 2.2, d, s * 0.08); rock(s * 2.4, 4.1, -0.1, 1.9, 1.5, 1.8, d, s * -0.4); e.add(sph(0.62, 18, 12), "#fff", { t: [s * 1.75, 1.6, 1.35], s: [1, 0.8, 0.4] }); }
  rock(0, 0.85, 1.5, 1.5, 1.7, 1.3, shade(L.rock, 0.35)); rock(0, 4.2, 0.2, 1.8, 1.3, 1.9, c, 0.08);
  for (let k = 0; k < 8; k++) b.add(flat(new THREE.OctahedronGeometry(0.4, 0)), MIN[L.minerals[k % 4]].c, { t: [(k - 3.5) * 0.95, 4.2 + Math.sin(k * 1.8) * 0.5, 0.9], s: [0.7, 1.4, 0.7], r: [0.2, 0, (k - 3.5) * -0.13] });
  j.add(rbox(5.2, 1.7, 2.7, 0.4, 2), d, { t: [0, 0, 0.1] }); for (let k = -2; k <= 2; k++) j.add(rbox(0.72, 0.66, 0.5, 0.14, 2), "#f1e8d2", { t: [k * 0.92, 0.88, 1.1] });
  b.add(rbox(4.9, 1.1, 1.2, 0.2, 2), "#1d1018", { t: [0, -1.5, 0.3] }); for (let k = -1.5; k <= 1.5; k++) b.add(rbox(0.72, 0.5, 0.5, 0.14, 2), "#f1e8d2", { t: [k * 0.92, -1.35, 1.1] });
  const jaw = j.mesh(MAT.matte), eyes = e.mesh(MAT.glow), pu = new Build(); jaw.position.set(0, -2.5, 0.1); for (const s of [1, -1]) pu.add(sph(0.3, 14, 10), "#1d1018", { t: [s * 1.75, 1.6, 1.6], s: [1, 1, 0.4] }); const pup = pu.mesh(MAT.gloss); g.add(b.mesh(MAT.matte), jaw, eyes, pup);
  g.userData = { jaw, eyes, pup, anim: (t, talk) => { jaw.position.y = -2.5 - (talk ? Math.abs(Math.sin(t * 9)) * 0.55 : Math.sin(t * 1.6) * 0.06 + 0.06); const bl = t % 3.7 < 0.14 ? 0.08 : 1; eyes.scale.y = bl; eyes.position.y = 1.6 * (1 - bl); pup.visible = bl === 1; } };
  return g;
}

/* =====================================================================  base camp and museum  ===================================================================== */
function gumTree(b, x, z, s, r) {
  const T = (px, py, pz) => [x + px * s, py * s, z + pz * s], bark = (u, up) => (Math.sin(u * 23 + up * 3) > 0.5 ? "#c9a98c" : "#efe3d6"), lean = (r() - 0.5) * 0.8;
  b.add(loft([[0, 0, 0.32, 0.32], [lean * 0.3, 1.4, 0.21, 0.21], [lean, 3, 0.16, 0.16], [lean * 1.2, 4.4, 0.07, 0.07]], { seg: 9, color: bark }), null, { t: [x, 0, z], s });
  for (const k of [1, -1]) b.add(loft([[lean * 0.7, 2.4, 0.11, 0.11], [lean + k * 0.8, 3.4, 0.08, 0.08], [lean + k * 1.35, 4.1, 0.04, 0.04]], { seg: 7, sub: 3, color: bark }), null, { t: [x, 0, z], s });
  for (const [px, py, k] of [[lean * 1.2, 4.8, 1.15], [lean + 1.4, 4.3, 0.95], [lean - 1.4, 4.25, 0.95], [lean + 0.5, 5.4, 0.8], [lean - 0.6, 5.3, 0.75]]) b.add(new THREE.IcosahedronGeometry(1, 2), (X, Y) => mixC("#4c8a4a", "#a8cf6a", Math.max(0, Math.min(1, Y * 0.6 + 0.35 + r() * 0.2))), { t: T(px, py, (r() - 0.5) * 0.9), s: [k * s * 1.05, k * s * 0.62, k * s * 0.95] });
}
function makeCamp() {
  const g = new THREE.Group(), b = new Build(), gl = new Build(), r = seeded(8), wood = "#a5673a", dk = "#6e4023", tin = "#cfd6e2";
  // red ground with gentle bumps
  const G = new THREE.PlaneGeometry(220, 110, 88, 44); G.rotateX(-Math.PI / 2); const P = G.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z * 1.2); P.setY(i, (Math.sin(x * 0.11 + 1) + Math.sin(z * 0.17 + x * 0.05)) * Math.min(1.8, Math.max(0, d - 20) * 0.05) - 0.02); } G.computeVertexNormals();
  b.add(G, (x, y, z) => mixC(mixC("#c65f36", "#d2703f", 0.5 + 0.5 * Math.sin(x * 0.7) * Math.sin(z * 0.9)), "#b8502c", Math.min(1, Math.max(0, -z - 12) / 40)), { t: [0, 0, -22] });
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 90, z = -r() * 55 + 6; if (Math.abs(x) < 15 && z > -16) continue; b.add(new THREE.ConeGeometry(0.6 + r() * 0.5, 0.5 + r() * 0.5, 7), mixC("#c8b45a", "#7f9a4a", r()), { t: [x, 0.25, z] }); }
  for (const [x, z, s] of [[-17, -14, 1.6], [-24, -7, 1.3], [18, -17, 1.8], [25, -10, 1.35], [-9, -26, 1.5], [9, -29, 1.7], [-32, -22, 1.9], [34, -25, 1.9], [0, -36, 1.6]]) gumTree(b, x, z, s, r);
  for (let i = 0; i < 26; i++) b.add(flat(new THREE.IcosahedronGeometry(0.3 + r() * 0.9, 1)), mixC("#a14a2a", "#d07a4a", r()), { t: [(r() - 0.5) * 70, 0.1, -10 - r() * 40], s: [1.4, 0.8, 1] });
  // workshop shed
  { const X = -8.6, Z = -6.4; b.add(rbox(6, 3.4, 4, 0.08, 1), (x, y) => (Math.abs((x * 2.2) % 1) < 0.14 ? "#b9c2d2" : tin), { t: [X, 1.7, Z] }); b.add(rbox(3.4, 2.7, 0.1, 0.03, 1), "#2a2233", { t: [X + 0.3, 1.35, Z + 2.02] }); for (const s of [1, -1]) b.add(rbox(3.9, 0.16, 5, 0.05, 1), (x, y) => (Math.abs((x * 2.6) % 1) < 0.18 ? "#b8402f" : "#e0523c"), { t: [X + s * 1.75, 4.05, Z + 0.2], r: [0, 0, -s * 0.36] }); b.add(rbox(3.2, 0.7, 0.16, 0.06, 1), wood, { t: [X + 0.3, 3.2, Z + 2.15] }); b.add(tor(0.9, 0.3, 8, 18), "#2c2f42", { t: [X + 3.7, 0.9, Z + 1.6], r: [0, 0.4, 0] }); b.add(rbox(1.6, 1, 0.8, 0.06, 1), "#e53238", { t: [X - 2, 0.5, Z + 2.6] }); for (let i = 0; i < 3; i++) b.add(rbox(1.5, 0.05, 0.82, 0.02, 1), "#a81f26", { t: [X - 2, 0.28 + i * 0.3, Z + 2.61] }); gl.add(sph(0.2, 10, 8), "#ffe9a8", { t: [X + 0.3, 3.75, Z + 2.4] }); b.add(tor(0.27, 0.09, 6, 8), "#dfe5f5", { t: [X - 0.75, 3.2, Z + 2.26] }); b.add(rbox(1.7, 0.16, 0.08, 0.03, 1), "#ffe9c8", { t: [X + 0.55, 3.2, Z + 2.26] }); }
  // museum with a bone over the door
  { const X = 9.2, Z = -7; b.add(rbox(8, 4, 4.6, 0.1, 1), "#f0dcb4", { t: [X, 2, Z] }); b.add(rbox(8.8, 0.4, 5.4, 0.1, 1), "#c98b52", { t: [X, 0.2, Z + 0.1] }); b.add(rbox(8.8, 0.5, 5.4, 0.1, 1), "#c98b52", { t: [X, 4.15, Z + 0.1] }); for (let i = 0; i < 4; i++) { const x = X - 3.3 + i * 2.2; b.add(cyl(0.3, 0.34, 3.5, 14), "#fff3d6", { t: [x, 2.1, Z + 2.55] }); b.add(rbox(0.85, 0.24, 0.85, 0.06, 1), "#e6c894", { t: [x, 3.85, Z + 2.55] }); } const pr = flat(cyl(4.6, 4.6, 4.8, 3)); b.add(pr, "#e6b878", { t: [X, 5.3, Z + 0.1], r: [-Math.PI / 2, 0, 0], s: [1.05, 1, 0.42] }); b.add(rbox(1.7, 2.7, 0.1, 0.05, 1), "#3a2233", { t: [X, 1.55, Z + 2.33] }); const bn = PROP.bone().children[0].geometry; b.add(bn, BONE, { t: [X, 5.1, Z + 2.65], s: 1.35 }); gl.add(rbox(1.3, 2.3, 0.05, 0.02, 1), "#ffcf7a", { t: [X, 1.45, Z + 2.38] }); for (const s of [1, -1]) { b.add(rbox(1, 2.1, 0.06, 0.02, 1), s > 0 ? "#7a3ff0" : "#14b8a0", { t: [X + s * 2.2, 2.1, Z + 2.36] }); } }
  // mine tower over the shaft
  { const X = 0, Z = -8.6; for (const [x, z] of [[-1.9, -1.4], [1.9, -1.4], [-1.9, 1.4], [1.9, 1.4]]) b.add(cyl(0.13, 0.17, 7.6, 8), wood, { t: [X + x * 0.8, 3.7, Z + z * 0.8], r: [z > 0 ? -0.09 : 0.09, 0, x > 0 ? 0.09 : -0.09] }); for (const y of [2, 4.2, 6]) { b.add(rbox(3.3 - y * 0.12, 0.2, 0.2, 0.04, 1), dk, { t: [X, y, Z + 1.05] }); b.add(rbox(3.3 - y * 0.12, 0.2, 0.2, 0.04, 1), dk, { t: [X, y, Z - 1.05] }); } for (const s of [1, -1]) b.add(rbox(0.16, 3.3, 0.14, 0.04, 1), dk, { t: [X, 3.1, Z + 1.1], r: [0, 0, s * 0.9] }); b.add(rbox(3.6, 0.24, 3.2, 0.06, 1), "#ff8a1f", { t: [X, 7.5, Z] }); b.add(cyl(2.3, 2.5, 0.5, 20), "#8a5232", { t: [X, 0.15, Z] }); b.add(cyl(1.9, 1.9, 0.52, 20), "#1a0f14", { t: [X, 0.17, Z] }); }
  const wheel = new Build(); wheel.add(tor(1.05, 0.12, 8, 28), "#ffc93c"); for (let i = 0; i < 6; i++) wheel.add(rbox(0.1, 2, 0.1, 0.02, 1), "#e0a020", { r: [0, 0, (i / 6) * Math.PI] }); const wh = wheel.mesh(MAT.gloss); wh.position.set(0, 8.4, -8.6); g.add(wh);
  // windmill and water tank
  { const X = 17.5, Z = -11; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(cyl(0.07, 0.09, 8.2, 6), tin, { t: [X + x * 0.55, 4, Z + z * 0.55], r: [z * -0.11, 0, x * 0.11] }); b.add(cyl(1.5, 1.5, 2, 18), (x, y) => (Math.abs((y * 3) % 1) < 0.2 ? "#a9b4c6" : tin), { t: [X + 3.4, 1, Z + 1] }); }
  const mill = new Build(); for (let i = 0; i < 12; i++) mill.add(rbox(0.42, 1.5, 0.05, 0.02, 1), i % 2 ? "#f4f7ff" : "#c9d2e2", { t: [Math.sin((i / 12) * 6.283) * 1.15, Math.cos((i / 12) * 6.283) * 1.15, 0], r: [0, 0.35, -(i / 12) * 6.283] }); mill.add(sph(0.22, 8, 6), "#e53238"); const mi = mill.mesh(MAT.matte); mi.position.set(17.5, 8.3, -10.3); g.add(mi);
  // campfire with logs to sit on
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; b.add(flat(new THREE.IcosahedronGeometry(0.22, 0)), "#8d8791", { t: [-4.2 + Math.cos(a) * 0.75, 0.1, 1.6 + Math.sin(a) * 0.6] }); } for (const a of [0.3, 1.4, 2.5]) b.add(cyl(0.1, 0.1, 1, 7), dk, { t: [-4.2, 0.2, 1.6], r: [Math.PI / 2 - 0.2, 0, a] }); b.add(cyl(0.28, 0.28, 1.9, 10), wood, { t: [-6, 0.28, 1.8], r: [Math.PI / 2, 0, 0.2] });
  const fl = new Build(); for (const [k, c, s] of [[0, "#ff6a1f", 1], [1, "#ffb02e", 0.72], [2, "#fff0a0", 0.42]]) fl.add(loft([[0, 0, 0.3 * s, 0.3 * s], [0.05, 0.35 * s, 0.32 * s, 0.32 * s], [-0.05, 0.8 * s, 0.14 * s, 0.14 * s], [0.02, 1.15 * s, 0.02, 0.02]], { seg: 10, c }), null, { t: [0, 0, k * 0.14] }); const fire = fl.mesh(MAT.glow); fire.position.set(-4.2, 0.15, 1.6); g.add(fire);
  // turntable the digger sits on
  b.add(cyl(2.6, 2.8, 0.34, 32), "#59607a", { t: [0, 0.17, 0] }); b.add(tor(2.6, 0.1, 8, 36), "#ffc93c", { t: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] });
  g.add(b.mesh(MAT.matte), gl.mesh(MAT.glow)); g.userData.anim = (t) => { mi.rotation.z = t * 1.1; wh.rotation.z = -t * 0.5; fire.scale.set(1 + Math.sin(t * 13) * 0.07, 1 + Math.sin(t * 9) * 0.13, 1); fire.rotation.y = Math.sin(t * 3) * 0.4; };
  return g;
}
function makePlinth(col) { const b = new Build(); b.add(rbox(4.6, 0.5, 3, 0.12, 2), "#e9dcc4", { t: [0, 0.25, 0] }); b.add(rbox(4.2, 0.18, 2.7, 0.08, 2), col, { t: [0, 0.56, 0] }); b.add(rbox(1.7, 0.5, 0.12, 0.05, 1), "#ffc93c", { t: [0, 0.26, 1.52] }); for (const s of [1, -1]) { b.add(cyl(0.05, 0.05, 1.1, 8), "#d9a441", { t: [s * 2.55, 0.55, 1.9] }); b.add(sph(0.1, 8, 6), "#ffd86b", { t: [s * 2.55, 1.15, 1.9] }); } b.add(loft([[-2.55, 1.05, 0.045, 0.045], [0, 0.8, 0.045, 0.045], [2.55, 1.05, 0.045, 0.045]], { seg: 6, c: "#b3203a" }), null, { t: [0, 0, 1.9] }); return b.mesh(MAT.gloss); }
