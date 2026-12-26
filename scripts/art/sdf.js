/* Camp Kanga art studio, part 1: sculpting.
   A Body is a list of soft shapes that melt into each other (like clay). mesh() turns it into a smooth three.js mesh. */
(function () {
  const D = Math.PI / 180;
  const inv = (r) => { if (!r) return null; const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0] * D, r[1] * D, r[2] * D, "XYZ")).transpose().elements; return [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; };
  // wraps a shape so it can sit anywhere at any angle
  const at = (x, y, z, r, R, f) => { const m = inv(r); return { b: [x, y, z, R], f: m ? (a, b, c) => { a -= x; b -= y; c -= z; return f(m[0] * a + m[1] * b + m[2] * c, m[3] * a + m[4] * b + m[5] * c, m[6] * a + m[7] * b + m[8] * c); } : (a, b, c) => f(a - x, b - y, c - z) }; };
  const S = {
    sph: (x, y, z, r) => at(x, y, z, null, r, (a, b, c) => Math.sqrt(a * a + b * b + c * c) - r),
    ell: (x, y, z, rx, ry, rz, rot) => at(x, y, z, rot, Math.max(rx, ry, rz), (a, b, c) => { const p = a / rx, q = b / ry, s = c / rz, k0 = Math.sqrt(p * p + q * q + s * s), u = p / rx, v = q / ry, w = s / rz, k1 = Math.sqrt(u * u + v * v + w * w); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; }),
    cap: (ax, ay, az, bx, by, bz, ra, rb) => { rb = rb == null ? ra : rb; const dx = bx - ax, dy = by - ay, dz = bz - az, L = dx * dx + dy * dy + dz * dz; return { b: [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Math.sqrt(L) / 2 + Math.max(ra, rb)], f: (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; let t = (px * dx + py * dy + pz * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = px - dx * t, v = py - dy * t, w = pz - dz * t; return Math.sqrt(u * u + v * v + w * w) - (ra + (rb - ra) * t); } }; },
    box: (x, y, z, hx, hy, hz, r, rot) => at(x, y, z, rot, Math.hypot(hx, hy, hz), (a, b, c) => { const p = Math.abs(a) - hx + r, q = Math.abs(b) - hy + r, s = Math.abs(c) - hz + r, u = Math.max(p, 0), v = Math.max(q, 0), w = Math.max(s, 0); return Math.sqrt(u * u + v * v + w * w) + Math.min(Math.max(p, q, s), 0) - r; }),
    cyl: (x, y, z, r, h, e, rot, r2) => at(x, y, z, rot, Math.hypot(Math.max(r, r2 || 0), h), (a, b, c) => { const rr = r2 == null ? r : r + (r2 - r) * Math.min(1, Math.max(0, (b + h) / (2 * h))); const p = Math.sqrt(a * a + c * c) - rr + e, q = Math.abs(b) - h + e, u = Math.max(p, 0), v = Math.max(q, 0); return Math.sqrt(u * u + v * v) + Math.min(Math.max(p, q), 0) - e; }),
    tor: (x, y, z, R, r, rot) => at(x, y, z, rot, R + r, (a, b, c) => { const q = Math.sqrt(a * a + c * c) - R; return Math.sqrt(q * q + b * b) - r; }),
    // a tube through many points: [[x,y,z,radius],...]
    tube: (pts) => { const seg = pts.slice(1).map((p, i) => S.cap(pts[i][0], pts[i][1], pts[i][2], p[0], p[1], p[2], pts[i][3], p[3]).f); let c = [0, 0, 0]; pts.forEach((p) => { c[0] += p[0] / pts.length; c[1] += p[1] / pts.length; c[2] += p[2] / pts.length; }); const R = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) + p[3])); return { b: [...c, R], f: (x, y, z) => { let d = 1e9; for (const s of seg) d = Math.min(d, s(x, y, z)); return d; } }; },
    fn: (b, f) => ({ b, f })
  };
  const lin = (h) => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; };

  class Body {
    constructor(mat) { this.ops = []; this.mat = mat || {}; }
    /* o: c colour, k how softly it melts in, op "sub"/"paint"/"int", soft paint edge, m mirror left-right, f fur length 0-1 */
    add(shape, o) { o = Object.assign({ c: "#ffffff", k: 0.05, op: "add", soft: 0.02 }, o); this.ops.push({ f: shape.f, b: shape.b, c: lin(o.c), k: Math.max(o.k, 1e-4), op: o.op, soft: o.soft, m: !!o.m, fur: o.f == null ? 1 : o.f, n: o.n || 0 }); return this; }
    cut(s, o) { return this.add(s, Object.assign({ op: "sub" }, o)); }
    paint(s, o) { return this.add(s, Object.assign({ op: "paint" }, o)); }
    dist(x, y, z) {
      let d = 1e9;
      for (const o of this.ops) {
        if (o.op === "paint") continue;
        let e = o.f(x, y, z); if (o.m) e = Math.min(e, o.f(-x, y, z));
        const k = o.k;
        if (o.op === "sub") { const h = Math.min(1, Math.max(0, 0.5 - 0.5 * (d + e) / k)); d = d + (-e - d) * h + k * h * (1 - h); }
        else if (o.op === "int") { const h = Math.min(1, Math.max(0, 0.5 - 0.5 * (e - d) / k)); d = e + (d - e) * h + k * h * (1 - h); }
        else { const h = Math.min(1, Math.max(0, 0.5 + 0.5 * (d - e) / k)); d = d > 1e8 ? e : d + (e - d) * h - k * h * (1 - h); }
      }
      return d;
    }
    look(x, y, z, out) {
      let d = 1e9, r = 1, g = 1, b = 1, fu = 1;
      for (const o of this.ops) {
        let e = o.f(x, y, z); if (o.m) e = Math.min(e, o.f(-x, y, z));
        let h;
        if (o.op === "paint") { const t = Math.min(1, Math.max(0, 0.5 - e / (2 * o.soft))); h = t * t * (3 - 2 * t); }
        else if (o.op === "sub") { h = Math.min(1, Math.max(0, 0.5 - 0.5 * (d + e) / o.k)); d = d + (-e - d) * h + o.k * h * (1 - h); if (o.n) h = 0; }
        else if (o.op === "int") { h = 0; }
        else if (d > 1e8) { h = 1; d = e; }
        else { h = Math.min(1, Math.max(0, 0.5 + 0.5 * (d - e) / o.k)); d = d + (e - d) * h - o.k * h * (1 - h); }
        r += (o.c[0] - r) * h; g += (o.c[1] - g) * h; b += (o.c[2] - b) * h; fu += (o.fur - fu) * h;
      }
      out[0] = r; out[1] = g; out[2] = b; out[3] = fu;
    }
    bounds() { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const o of this.ops) { if (o.op !== "add") continue; for (const s of o.m ? [1, -1] : [1]) for (let i = 0; i < 3; i++) { const c = o.b[i] * (i ? 1 : s), R = o.b[3] + o.k * 0.3; lo[i] = Math.min(lo[i], c - R); hi[i] = Math.max(hi[i], c + R); } } return [lo, hi]; }
    geometry(res) {
      const bb = this.bbox || this.bounds(), lo = bb[0].map((v) => v - res * 2), hi = bb[1].map((v) => v + res * 2);
      return surface((x, y, z) => this.dist(x, y, z), lo, hi, res, (x, y, z, o) => this.look(x, y, z, o));
    }
    mesh(res) { const g = this.geometry((res || 0.02) * (res <= 0.013 ? 1 : SDF.lod || 1)), m = new THREE.Mesh(g, Studio.mat(Object.assign({ vertexColors: true }, this.mat))); m.castShadow = m.receiveShadow = true; m.userData.body = this; return m; }
  }

  /* surface nets: finds the skin of the shape on a grid, then slides every point exactly onto it */
  function surface(F, lo, hi, res, look) {
    const nx = Math.ceil((hi[0] - lo[0]) / res) + 1, ny = Math.ceil((hi[1] - lo[1]) / res) + 1, nz = Math.ceil((hi[2] - lo[2]) / res) + 1, N = nx * ny * nz;
    if (N > 9e7) throw new Error("too fine " + [nx, ny, nz]);
    const G = new Float32Array(N), B = 8, half = B * res * 0.87, sx = 1, sy = nx, sz = nx * ny, live = [];
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const c = F(lo[0] + (i + B / 2) * res, lo[1] + (j + B / 2) * res, lo[2] + (k + B / 2) * res), far = Math.abs(c) > half * 2 + 0.03;
      const i1 = Math.min(nx, i + B), j1 = Math.min(ny, j + B), k1 = Math.min(nz, k + B);
      if (!far) live.push(i, j, k);
      for (let z = k; z < k1; z++) for (let y = j; y < j1; y++) for (let x = i, q = x + y * sy + z * sz; x < i1; x++, q++) G[q] = far ? c : F(lo[0] + x * res, lo[1] + y * res, lo[2] + z * res);
    }
    const id = new Int32Array(N).fill(-1), P = [];
    const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], off = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], v = new Float32Array(8);
    for (let L = 0; L < live.length; L += 3) {
      const i1 = Math.min(nx - 1, live[L] + B), j1 = Math.min(ny - 1, live[L + 1] + B), k1 = Math.min(nz - 1, live[L + 2] + B);
      for (let z = live[L + 2]; z < k1; z++) for (let y = live[L + 1]; y < j1; y++) for (let x = live[L]; x < i1; x++) {
        const q = x + y * sy + z * sz; let m = 0; for (let c = 0; c < 8; c++) { v[c] = G[q + off[c]]; if (v[c] < 0) m |= 1 << c; }
        if (m === 0 || m === 255) continue;
        let a = 0, b = 0, c = 0, n = 0;
        for (const [s, t] of E) if ((v[s] < 0) !== (v[t] < 0)) { const w = v[s] / (v[s] - v[t]); a += (s & 1) + ((t & 1) - (s & 1)) * w; b += (s >> 1 & 1) + ((t >> 1 & 1) - (s >> 1 & 1)) * w; c += (s >> 2) + ((t >> 2) - (s >> 2)) * w; n++; }
        id[q] = P.length / 3; P.push(lo[0] + (x + a / n) * res, lo[1] + (y + b / n) * res, lo[2] + (z + c / n) * res);
      }
    }
    const I = [];
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let L = 0; L < live.length; L += 3) {
      const i1 = Math.min(nx - 1, live[L] + B), j1 = Math.min(ny - 1, live[L + 1] + B), k1 = Math.min(nz - 1, live[L + 2] + B);
      for (let z = Math.max(1, live[L + 2]); z < k1; z++) for (let y = Math.max(1, live[L + 1]); y < j1; y++) for (let x = Math.max(1, live[L]); x < i1; x++) {
        const q = x + y * sy + z * sz, s = G[q] < 0;
        if (s !== G[q + 1] < 0) quad(id[q - sy - sz], id[q - sz], id[q], id[q - sy], s);
        if (s !== G[q + sy] < 0) quad(id[q - sz - 1], id[q - 1], id[q], id[q - sz], s);
        if (s !== G[q + sz] < 0) quad(id[q - 1 - sy], id[q - sy], id[q], id[q - 1], s);
      }
    }
    const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), fur = new Float32Array(n), e = res * 0.35, o = [1, 1, 1, 1];
    for (let i = 0; i < n; i++) {
      let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gx, gy, gz;
      for (let t = 0; t < 2; t++) {
        gx = F(x + e, y, z) - F(x - e, y, z); gy = F(x, y + e, z) - F(x, y - e, z); gz = F(x, y, z + e) - F(x, y, z - e);
        const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
        if (t === 0) { let d = F(x, y, z); d = Math.max(-res * 0.6, Math.min(res * 0.6, d)); x -= gx * d; y -= gy * d; z -= gz * d; }
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = gx; nor[i * 3 + 1] = gy; nor[i * 3 + 2] = gz;
      if (look) look(x, y, z, o); col[i * 3] = o[0]; col[i * 3 + 1] = o[1]; col[i * 3 + 2] = o[2]; fur[i] = o[3];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("aFur", new THREE.BufferAttribute(fur, 1));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    return g;
  }
  window.SDF = { S, Body, surface, lin };
})();
