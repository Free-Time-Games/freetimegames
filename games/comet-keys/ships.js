/* Comet Keys: the ships, their pilots, flames and trails. Every ship faces -z and is about 6 long.
   Paint names: a = main colour, b = second colour, c = trim. */
"use strict";
const PI = Math.PI;
const inA = (d, a, b) => (a <= b ? d >= a && d <= b : d >= a || d <= b);
const HULLS = {
  gumnut(S) {
    S.hull([[-3, 0.02, 0.02], [-2.75, 0.3, 0.3], [-1.9, 0.78, 0.78], [-0.5, 1.12, 1.12], [0.9, 1.05, 1.05], [1.9, 0.72, 0.72]], { role: (t, d, z) => (z < -1.85 ? "b" : z > 0.95 && z < 1.25 ? "c" : inA(d, 250, 290) ? "b" : "a"), steps: 60 });
    S.turn([[0.05, -3.35], [0.09, -3.3], [0.05, -3], [0.12, -2.86]], "metal"); S.add(sph(0.11), "lampR", { t: [0, 0, -3.38] });
    S.turn([[0.8, -1.95], [0.86, -1.9], [0.86, -1.9], [0.86, -1.8], [0.86, -1.8], [0.82, -1.74]], "metal");
    for (const a of [90, 210, 330]) { const r = (a * PI) / 180, d = [Math.cos(r), Math.sin(r)]; S.wing({ at: [d[0] * 0.7, d[1] * 0.7, 1.05], dir: d, span: 1.35, c0: 1.7, c1: 0.85, sweep: 1.15, th: 0.16, pow: 1.4, role: (s) => (s > 0.72 ? "c" : "b") }); S.add(sph(0.12), "metal", { t: [d[0] * 2.05, d[1] * 2.05, 2.2], s: [1, 1, 3] }); }
    for (const x of [-1, 1]) { S.add(tor(0.3, 0.075), "metal", { t: [x * 1.06, 0.12, 0.15], r: [0, PI / 2, 0] }); S.add(sph(0.28, 20, 12), "glass", { t: [x * 1.02, 0.12, 0.15], s: [0.35, 1, 1] }); S.add(cyl(0.27, 0.27, 0.03), "lampW", { t: [x * 1.0, 0.12, 0.15], r: [0, 0, PI / 2] }); }
    S.canopy(0, 0.82, -0.75, 0.56, 0.62, 0.85); S.engine(0, 0, 2.45, 0.6); S.engine(0.62, -0.42, 2.05, 0.2, { mx: true });
  },
  billycan(S) {
    const p = []; for (let i = 0; i <= 8; i++) { const z = -1.5 + i * 0.4; p.push([0.94, z], [1.0, z + 0.06], [1.0, z + 0.2], [0.94, z + 0.26]); } S.turn(p, "a", { seg: 40 });
    S.turn([[0.02, -2.72], [0.16, -2.7], [0.2, -2.5], [0.2, -2.5], [0.5, -2.35], [0.86, -1.9], [1.04, -1.62], [1.04, -1.62], [1.06, -1.5], [1.06, -1.5], [0.94, -1.48]], "metal", { seg: 40 }); S.add(sph(0.17), "c", { t: [0, 0, -2.78] });
    S.add(cyl(1.005, 1.005, 0.95, 40), "b", { t: [0, 0, 0.35], r: [PI / 2, 0, 0], s: [1.012, 1, 1.012] });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; for (const z of [-0.2, 0.9]) S.add(sph(0.05, 8, 6), "metal", { t: [Math.cos(a) * 1.03, Math.sin(a) * 1.03, z] }); }
    S.turn([[0.94, 1.95], [1.02, 1.98], [1.02, 2.12], [0.5, 2.16]], "metal"); S.add(tor(1.5, 0.05, 8, 40, PI), "metal", { t: [0, 0.05, 0.4], r: [0, 0, 0] }); S.add(cyl(0.1, 0.1, 0.9), "b", { t: [0, 1.56, 0.4], r: [0, 0, PI / 2] });
    for (const x of [-1, 1]) S.add(sph(0.12), "metal", { t: [x * 1.05, 0.05, 0.4] });
    S.wing({ at: [0.85, -0.25, 1], dir: [1, -0.12], span: 1.4, c0: 1.25, c1: 1, sweep: 0.35, th: 0.1, mx: true, role: (s) => (s > 0.75 ? "c" : "b"), flatTip: true }); S.wing({ at: [0, 0.85, 1.3], dir: [0, 1], span: 0.95, c0: 1.1, c1: 0.75, sweep: 0.45, th: 0.11, role: "c", flatTip: true });
    S.tube([[0.4, -0.95, -0.9], [0.5, -1.18, -0.2], [0.5, -1.18, 1], [0.35, -0.8, 1.9]], 0.09, "metal", { mx: true }); S.tube([[2.05, -0.44, 0.6], [2.05, -0.46, 1.9]], 0.2, "metal", { mx: true, k: 14 }); S.engines.push([2.05, -0.46, 1.95, 0.18], [-2.05, -0.46, 1.95, 0.18]);
    S.canopy(0, 0.72, -0.7, 0.6, 0.72, 0.72, { frame: "b" }); S.engine(0, 0, 2.75, 0.66);
  },
  dart(S) {
    S.hull([[-4.1, 0.015, 0.015], [-3.2, 0.16, 0.14], [-1.8, 0.4, 0.36], [-0.2, 0.6, 0.52, 0.03], [1.4, 0.56, 0.48], [2.3, 0.42, 0.4]], { role: (t, d, z) => (z < -3 ? "c" : inA(d, 78, 102) ? "b" : inA(d, 200, 340) ? "b" : "a"), steps: 60 });
    S.wing({ at: [0.35, -0.08, 0.85], span: 2.15, c0: 2.9, c1: 0.55, sweep: 1.35, th: 0.05, mx: true, role: (s) => (s > 0.82 ? "c" : s > 0.7 ? "b" : "a"), dir: [1, 0.05] });
    S.wing({ at: [0.3, 0.02, -2], span: 0.85, c0: 0.7, c1: 0.25, sweep: 0.45, th: 0.08, mx: true, role: "b" }); S.wing({ at: [0.62, 0.2, 1.75], dir: [0.45, 1], span: 1.25, c0: 1.15, c1: 0.45, sweep: 0.8, th: 0.07, mx: true, role: (s) => (s > 0.66 ? "c" : "a") });
    S.hull([[-0.6, 0.24, 0.26], [0.2, 0.3, 0.3], [1.9, 0.27, 0.27]], { x: 0.72, y: -0.14, mx: true, role: "b", steps: 20, seg: 20 }); S.canopy(0, 0.4, -0.95, 0.36, 0.44, 1.0);
    S.engine(0.72, -0.14, 2.35, 0.3, { mx: true }); S.engine(0, 0.03, 2.75, 0.36); S.lamp("lampR", -2.5, 0.05, 2.15); S.lamp("lampG", 2.5, 0.05, 2.15);
  },
  ute(S) {
    S.hull([[-2.75, 0.82, 0.24, -0.1, 5], [-2.4, 0.98, 0.42, -0.06, 5], [-1.2, 1.05, 0.5, 0, 5], [0.4, 1.06, 0.5, 0, 6], [2.4, 1.02, 0.46, 0, 6], [2.6, 0.98, 0.4, 0, 6]], { role: (t, d, z) => (inA(d, 340, 356) || inA(d, 184, 200) ? "c" : inA(d, 205, 335) ? "dark" : "a"), steps: 40, seg: 48 });
    S.hull([[-1.35, 0.72, 0.05, 0.45, 4], [-0.75, 0.86, 0.42, 0.72, 4], [0.05, 0.88, 0.5, 0.76, 4], [0.55, 0.86, 0.46, 0.72, 5]], { role: (t, d) => (inA(d, 62, 118) ? "a" : "glass2"), cap: "a", steps: 20, seg: 40 }); S.add(rbox(1.66, 0.1, 1, 0.05), "a", { t: [0, 1.26, 0.08] });
    S.add(rbox(1.72, 0.06, 1.75, 0.03), "dark", { t: [0, 0.52, 1.55] }); for (const x of [-1, 1]) S.add(rbox(0.12, 0.42, 1.9, 0.05), "a", { t: [x * 0.94, 0.66, 1.62] }); S.add(rbox(1.95, 0.42, 0.12, 0.05), "b", { t: [0, 0.66, 2.56] });
    S.tube([[0.8, 0.4, 0.72], [0.8, 1.42, 0.78], [0, 1.52, 0.78], [-0.8, 1.42, 0.78], [-0.8, 0.4, 0.72]], 0.06, "metal", { n: 40 }); for (const x of [-0.5, -0.17, 0.17, 0.5]) { S.add(cyl(0.12, 0.09, 0.1), "metal", { t: [x, 1.56, 0.7], r: [PI / 2, 0, 0] }); S.add(cyl(0.1, 0.1, 0.02), "lampW", { t: [x, 1.56, 0.64], r: [PI / 2, 0, 0] }); }
    S.tube([[0.85, -0.35, -2.7], [0.9, 0.2, -2.98], [0.6, 0.42, -3.0], [-0.6, 0.42, -3.0], [-0.9, 0.2, -2.98], [-0.85, -0.35, -2.7]], 0.07, "metal", { n: 40 }); S.tube([[0.9, 0.05, -2.98], [-0.9, 0.05, -2.98]], 0.055, "metal"); for (const x of [-0.3, 0.3]) S.tube([[x, 0.42, -3], [x, -0.3, -2.9]], 0.045, "metal");
    for (const x of [-1, 1]) { S.add(sph(0.2), "lampW", { t: [x * 0.68, 0.06, -2.68], s: [1, 0.8, 0.3] }); S.add(rbox(0.1, 0.16, 0.2, 0.04), "b", { t: [x * 1.05, 0.72, -0.72] }); }
    for (const [x, z] of [[1.25, -1.6], [1.25, 1.65]]) { S.turn([[0.3, -0.16], [0.52, -0.18], [0.6, -0.1], [0.6, 0.1], [0.52, 0.18], [0.3, 0.16]], "rubber", { t: [x, -0.42, z], r: [PI / 2, 0, 0], mx: true }); S.turn([[0.3, -0.12], [0.36, -0.2], [0.42, -0.12]], "c", { t: [x, -0.42, z], r: [PI / 2, 0, 0], mx: true }); S.add(cyl(0.34, 0.34, 0.06, 24), "glow", { t: [x, -0.5, z], mx: true }); S.add(rbox(0.5, 0.14, 0.4, 0.05), "metal", { t: [x - 0.35, -0.25, z], mx: true }); }
    S.add(new THREE.IcosahedronGeometry(0.34, 0), "metal", { t: [-0.35, 0.8, 1.4], flat: true }); S.add(new THREE.IcosahedronGeometry(0.26, 0), "c", { t: [0.35, 0.74, 1.95], flat: true }); S.add(new THREE.IcosahedronGeometry(0.22, 0), "metal", { t: [0.4, 0.7, 1.1], flat: true });
    S.pilot = [0, 0.78, -0.25, 0.32]; S.engine(0.5, -0.02, 3.1, 0.36, { mx: true });
  },
  galah(S) {
    S.hull([[-2.9, 0.03, 0.05, 0.1], [-2.5, 0.36, 0.38, 0.14], [-1.5, 0.72, 0.74, 0.1], [0, 0.84, 0.76], [1.4, 0.58, 0.5], [2.4, 0.3, 0.28, 0.05]], { role: (t, d, z) => (inA(d, 35, 145) && z > -1.4 ? "b" : z < -2.45 ? "dark" : "a"), steps: 56 });
    S.add(cone(0.3, 0.8, 20), "dark", { t: [0, 0.02, -2.85], r: [-PI / 2 - 0.35, 0, 0], s: [0.8, 1, 1.1] });
    for (let i = 0; i < 7; i++) S.wing({ at: [0.55, 0.12 - i * 0.035, -0.75 + i * 0.33], dir: [1, 0.36 - i * 0.05], span: 2.75 - i * 0.24, c0: 0.72, c1: 0.42, sweep: 0.55 + i * 0.26, th: 0.12, curl: -0.09, mx: true, round: true, role: (s) => (s > 0.78 ? "c" : i % 2 ? "b" : "a") });
    for (let i = -2; i <= 2; i++) S.wing({ at: [i * 0.13, 0.05, 2.2], dir: [0.0001 + i * 0.12, 0.02], span: 0.05, c0: 1.5, c1: 1.5, sweep: 0.3, th: 0.05, role: "b" });
    for (let i = 0; i < 4; i++) S.wing({ at: [0, 0.6 - i * 0.03, -1.62 + i * 0.24], dir: [0, 1], span: 0.95 - i * 0.13, c0: 0.3, c1: 0.1, sweep: 0.75, th: 0.3, role: "c", round: true });
    S.wing({ at: [0.2, 0.05, 2.1], dir: [1, 0.15], span: 1, c0: 0.9, c1: 0.6, sweep: 0.75, th: 0.07, mx: true, round: true, role: (s) => (s > 0.7 ? "c" : "b") });
    for (const x of [-1, 1]) { S.add(sph(0.12), "rubber", { t: [x * 0.44, 0.34, -2.05] }); S.add(tor(0.14, 0.035), "c", { t: [x * 0.46, 0.34, -2.05], r: [0, x * 1.2, 0] }); }
    S.canopy(0, 0.6, -0.55, 0.44, 0.5, 0.8); S.engine(0.42, -0.2, 2.5, 0.32, { mx: true });
  },
  boomerang(S) {
    const st = (s, a) => (s > 0.9 ? "c" : s > 0.55 && s < 0.6 ? "b" : s > 0.66 && s < 0.71 ? "b" : s > 0.3 && s < 0.34 ? "b" : "a");
    S.wing({ at: [0, 0, -1.2], span: 3.05, c0: 2, c1: 1.05, sweep: 2.75, th: 0.32, dir: [1, 0.04], mx: true, st: 30, steps: 30, role: st, round: false }); S.add(sph(0.53, 20, 14), "c", { t: [3.02, 0.12, 1.56], s: [0.55, 0.22, 1], mx: true });
    for (let i = 0; i < 7; i++) for (const e of [0.42, 0.5, 0.78, 0.86]) S.add(sph(0.055, 10, 8), "b", { t: [3.05 * e, 0.29 - e * 0.02, -1.2 + 2.75 * e - 0.55 + i * 0.17], s: [1, 0.5, 1], mx: true });
    S.hull([[-2.5, 0.02, 0.02], [-2.15, 0.3, 0.24, 0.02], [-1.1, 0.62, 0.52, 0.06], [0.3, 0.58, 0.5, 0.05], [1.3, 0.4, 0.36]], { role: (t, d) => (inA(d, 70, 110) ? "b" : "a"), steps: 40 }); S.canopy(0, 0.42, -0.95, 0.42, 0.5, 0.82);
    S.hull([[0.2, 0.2, 0.2], [0.7, 0.32, 0.3], [1.7, 0.27, 0.27]], { x: 1.45, y: 0.12, mx: true, role: "b", steps: 18, seg: 20 }); S.engine(1.45, 0.12, 2.1, 0.32, { mx: true }); S.engine(0, 0.02, 1.85, 0.4); S.wing({ at: [0, 0.4, 0.75], dir: [0, 1], span: 0.85, c0: 1.1, c1: 0.5, sweep: 0.7, th: 0.1, role: (s) => (s > 0.7 ? "c" : "a") });
  },
  pavlova(S) {
    const g = (r, y) => [r, y]; const L = (pts, role, seg = 56) => { const q = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(0.0001, p[0]), p[1])), seg); return q; };
    S.add(L([g(0.3, -0.62), g(1.1, -0.58), g(1.5, -0.42), g(1.5, -0.42), g(2.1, -0.2), g(2.35, 0.0), g(2.35, 0.0), g(2.38, 0.1), g(2.3, 0.18)]), "metal");
    { const q = L(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * PI * 0.5; return g(2.24 * Math.cos(a * 0.98) ** 0.7, 0.14 + 0.62 * Math.sin(a)); }), "a", 90), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z), an = Math.atan2(z, x), k = 1 + 0.045 * Math.sin(an * 14 + r * 3) * smooth(0.5, 1.6, r); P.setXYZ(i, x * k, y + 0.05 * Math.sin(an * 14 + r * 3) * smooth(0.5, 1.4, r), z * k); } q.computeVertexNormals(); S.add(q, "b"); }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI, x = Math.cos(a) * 1.5, z = Math.sin(a) * 1.5; S.add(sph(0.3, 16, 10), "a", { t: [x, 0.66, z], s: [1, 0.6, 1] }); S.add(cone(0.17, 0.3, 14), "a", { t: [x, 0.86, z] }); if (i % 2) { S.add(sph(0.19, 16, 12), "c", { t: [x, 1.08, z], s: [1, 1.2, 1] }); S.add(cone(0.13, 0.08, 6), "leaf", { t: [x, 1.3, z] }); } else { S.add(cyl(0.2, 0.2, 0.06, 20), "leaf", { t: [x, 0.98, z], r: [0.6 * Math.sin(a), 0, -0.6 * Math.cos(a)] }); S.add(cyl(0.08, 0.08, 0.075, 12), "a", { t: [x, 0.98, z], r: [0.6 * Math.sin(a), 0, -0.6 * Math.cos(a)] }); } }
    S.add(tor(1.0, 0.16, 10, 48), "a", { t: [0, 0.72, 0], r: [PI / 2, 0, 0] }); const rim = S.part({ move: (o, t) => (o.rotation.y = t * 0.8) }); for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; rim.add(sph(0.085, 10, 8), i % 2 ? "glow" : "lampW", { t: [Math.cos(a) * 2.37, 0.04, Math.sin(a) * 2.37] }); }
    S.canopy(0, 0.72, 0, 0.84, 0.92, 0.84, { frame: "metal", ps: 0.68, rib: false }); S.engine(0, -0.2, 2.75, 0.4); S.engine(0.95, -0.2, 2.5, 0.3, { mx: true }); S.add(cyl(0.7, 0.95, 0.12, 32), "glow", { t: [0, -0.66, 0] });
  },
  shark(S) {
    S.hull([[-3.5, 0.04, 0.05, 0.16], [-3.1, 0.4, 0.24, 0.12], [-2, 0.82, 0.62, 0.04], [-0.6, 0.95, 0.82], [1, 0.66, 0.64, 0.04], [2.3, 0.28, 0.34, 0.1], [2.9, 0.18, 0.26, 0.12]], { role: (t, d, z) => (inA(d, 192, 348) ? "b" : "a"), steps: 64, seg: 40 });
    S.wing({ at: [0, 0.6, 0.35], dir: [0, 1], span: 1.35, c0: 1.55, c1: 0.4, sweep: 1.15, th: 0.12, pow: 1.3, role: "a" }); S.wing({ at: [0.72, -0.2, -0.1], dir: [1, -0.32], span: 1.95, c0: 1.35, c1: 0.4, sweep: 1.4, th: 0.12, pow: 1.4, mx: true, role: (s) => (s > 0.8 ? "c" : "a") });
    S.wing({ at: [0, 0.1, 2.75], dir: [0, 1], span: 1.5, c0: 0.8, c1: 0.3, sweep: 1.15, th: 0.12, pow: 1.3, role: (s) => (s > 0.8 ? "c" : "a") }); S.wing({ at: [0, 0.12, 2.75], dir: [0, -1], span: 0.85, c0: 0.7, c1: 0.25, sweep: 0.6, th: 0.12, role: "a" }); S.wing({ at: [0.4, 0, 1.7], dir: [1, -0.1], span: 0.7, c0: 0.6, c1: 0.2, sweep: 0.5, th: 0.1, mx: true, role: "a" });
    for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const u = i / 8, z = -3.15 + u * 1.15, w = 0.42 + u * 0.4, y = -0.05 - u * 0.03; S.add(cone(0.065, 0.17, 5), "lampless", { t: [s * w * 0.985, y, z], r: [PI, 0, s * 0.18] }); } S.tube([[s * 0.3, -0.0, -3.32], [s * 0.62, 0.02, -2.75], [s * 0.86, 0, -1.95]], 0.035, "rubber"); for (let i = 0; i < 4; i++) S.add(rbox(0.05, 0.5 - i * 0.05, 0.06, 0.02), "dark", { t: [s * (0.925 - i * 0.012), -0.02, -1.15 + i * 0.2], r: [0.25, 0, 0] }); S.add(sph(0.15), "rubber", { t: [s * 0.52, 0.28, -2.5] }); S.add(sph(0.05), "lampW", { t: [s * 0.62, 0.35, -2.58] }); }
    S.canopy(0, 0.62, -1.15, 0.46, 0.46, 0.85); S.engine(0.62, -0.22, 2.1, 0.3, { mx: true }); S.hull([[0.2, 0.12, 0.12], [0.8, 0.3, 0.28], [1.6, 0.28, 0.28]], { x: 0.62, y: -0.22, mx: true, role: "b", steps: 16, seg: 20 });
  },
  magpie(S) {
    S.hull([[-4, 0.02, 0.02], [-3.4, 0.18, 0.15], [-1.9, 0.4, 0.38], [-0.3, 0.62, 0.6], [1.3, 0.66, 0.6], [2.3, 0.52, 0.5]], { role: (t, d, z) => (inA(d, 55, 125) && z > -0.4 ? "b" : z < -3.3 ? "metal" : "a"), steps: 60 });
    for (const up of [1, -1]) { S.wing({ at: [0.45, up * 0.2, 1.1], dir: [1, up * 0.34], span: 2.6, c0: 1.75, c1: 0.75, sweep: 0.55, th: 0.07, mx: true, steps: 24, role: (s, a) => (s > 0.86 ? "a" : s > 0.36 ? "b" : "a") }); S.hull([[-1.1, 0.02, 0.02], [-0.75, 0.09, 0.09], [0.9, 0.12, 0.12], [2.3, 0.13, 0.13]], { x: 2.9, y: up * 1.03, mx: true, role: (t) => (t < 0.35 ? "c" : "a"), steps: 20, seg: 14 }); S.add(sph(0.09), "lampW", { t: [2.9, up * 1.03, -1.12], mx: true });
      S.hull([[-0.3, 0.2, 0.2], [0.1, 0.33, 0.33], [2, 0.3, 0.3]], { x: 0.78, y: up * 0.42, mx: true, role: (t) => (t < 0.15 ? "c" : "a"), cap: "dark", steps: 18, seg: 22 }); S.engine(0.78, up * 0.42, 2.45, 0.32, { mx: true }); }
    S.canopy(0, 0.45, -0.85, 0.38, 0.46, 1.05); S.wing({ at: [0, 0.45, 1.6], dir: [0, 1], span: 0.7, c0: 1.1, c1: 0.5, sweep: 0.6, th: 0.1, role: (s) => (s > 0.5 ? "b" : "a") }); S.add(sph(0.07), "lampR", { t: [0.26, 0.24, -2.4], mx: true });
  },
  ring(S) {
    S.hull([[-3.5, 0.02, 0.02], [-3, 0.2, 0.2], [-1.6, 0.56, 0.52], [0.2, 0.68, 0.62], [1.6, 0.5, 0.48], [2.3, 0.4, 0.4]], { role: (t, d, z) => (z < -2.8 ? "c" : inA(d, 70, 110) || inA(d, 250, 290) ? "b" : "a"), steps: 56 });
    const rg = S.part({ at: [0, 0, 0.6], move: (o, t, p) => (o.rotation.z = t * 1.1 + p) }); rg.turn([[2.12, -0.32], [2.3, -0.36], [2.42, -0.2], [2.42, -0.2], [2.42, 0.2], [2.42, 0.2], [2.3, 0.36], [2.12, 0.32], [2.12, 0.32], [2.05, 0], [2.12, -0.32]], "a", { seg: 72 }); rg.turn([[2.44, -0.07], [2.46, 0], [2.44, 0.07]], "glow", { seg: 72 }); rg.turn([[2.06, 0.1], [2.03, 0], [2.06, -0.1]], "glow", { seg: 72 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; rg.add(rbox(0.3, 0.42, 0.78, 0.06), i % 3 ? "b" : "c", { t: [Math.cos(a) * 2.28, Math.sin(a) * 2.28, 0], r: [0, 0, a + PI / 2] }); }
    for (const a of [30, 150, 270]) { const r = (a * PI) / 180; S.wing({ at: [Math.cos(r) * 0.5, Math.sin(r) * 0.5, 0.6], dir: [Math.cos(r), Math.sin(r)], span: 1.52, c0: 0.95, c1: 0.5, th: 0.16, sweep: 0, role: "b", flatTip: true }); }
    S.canopy(0, 0.45, -1.15, 0.42, 0.48, 0.95); S.engine(0, 0, 2.85, 0.46); S.hull([[-0.2, 0.12, 0.12], [0.4, 0.22, 0.22], [2, 0.2, 0.2]], { x: 0.62, y: -0.3, mx: true, role: "b", steps: 14, seg: 18 }); S.engine(0.62, -0.3, 2.35, 0.22, { mx: true });
  },
  tempest(S) {
    for (const s of [1]) { S.hull([[-3.6, 0.44, 0.44], [-3.3, 0.6, 0.6], [-2.2, 0.66, 0.66], [-0.6, 0.55, 0.55], [0.2, 0.42, 0.42]], { x: 1.35, mx: true, role: (t, d, z) => (z < -3.2 ? "metal" : z > -2.4 && z < -2.1 ? "c" : z > -1 ? "dark" : inA(d, 60, 120) ? "b" : "a"), steps: 40, seg: 36 }); S.turn([[0.08, -3.95], [0.3, -3.55], [0.34, -3.3]], "b", { t: [1.35, 0, 0], mx: true }); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; S.add(box(0.05, 0.3, 0.22), "metal", { t: [1.35 + Math.cos(a) * 0.42, Math.sin(a) * 0.42, -3.52], r: [0, 0.5, a + PI / 2], mx: true, o: "ZYX" }); } }
    for (const a of [40, 90, 140, 270]) { const r = (a * PI) / 180; S.wing({ at: [1.35 + Math.cos(r) * 0.5, Math.sin(r) * 0.5, -2.2], dir: [Math.cos(r), Math.sin(r)], span: 0.75, c0: 1.1, c1: 0.6, sweep: 0.6, th: 0.07, role: (s) => (s > 0.75 ? "c" : "a"), mx: true }); }
    S.engine(1.35, 0, 0.75, 0.48, { mx: true });
    const arc = S.part({ move: (o, t) => { o.scale.y = Math.sin(t * 31) > 0 ? 1 : -1; o.visible = Math.sin(t * 47) > -0.8; } }); const pts = []; const rr = seeded(5); for (let i = 0; i <= 12; i++) pts.push([-0.8 + (i / 12) * 1.6, i % 12 ? (rr() - 0.5) * 0.3 : 0, -2.4 + (rr() - 0.5) * 0.1]); arc.tube(pts, 0.035, "glow", { n: 60, k: 5 }); arc.tube(pts.map((p, i) => [p[0], -p[1] * 0.8 + 0.05, p[2] + 0.1]), 0.022, "glow", { n: 60, k: 5 });
    S.hull([[0.9, 0.04, 0.04], [1.25, 0.3, 0.24], [2, 0.56, 0.44], [3, 0.52, 0.4], [3.5, 0.36, 0.3]], { role: (t, d) => (inA(d, 200, 340) ? "b" : inA(d, 80, 100) ? "c" : "a"), steps: 36 }); S.wing({ at: [0.45, 0, 3], dir: [1, 0.3], span: 0.9, c0: 0.8, c1: 0.35, sweep: 0.4, th: 0.1, role: "a", mx: true }); S.wing({ at: [0, 0.3, 3.1], dir: [0, 1], span: 0.75, c0: 0.8, c1: 0.4, sweep: 0.5, th: 0.1, role: "c" });
    S.tube([[1.2, 0.1, -0.3], [0.8, -0.12, 0.8], [0.32, 0, 1.9]], 0.06, "rubber", { mx: true }); S.tube([[1.3, 0.35, -0.5], [0.95, 0.2, 0.8], [0.4, 0.15, 2.1]], 0.04, "c", { mx: true }); S.canopy(0, 0.36, 2.25, 0.38, 0.44, 0.62); S.engine(0, 0, 3.75, 0.24);
  },
  redback(S) {
    S.hull([[-0.2, 0.3, 0.3, 0], [0.3, 0.85, 0.8, 0.14], [1.3, 1.18, 1.12, 0.22], [2.2, 0.85, 0.8, 0.12], [2.7, 0.4, 0.4, 0]], { role: (t, d, z) => (inA(d, 90 - 17 + 9 * Math.sin(z * 4), 90 + 17 - 9 * Math.sin(z * 4)) ? "b" : "a"), steps: 48, seg: 56 }); S.hull([[-2.5, 0.05, 0.05], [-2.1, 0.42, 0.34], [-1.2, 0.68, 0.54], [-0.3, 0.5, 0.42], [0.1, 0.28, 0.28]], { role: "a", steps: 36 });
    for (const x of [0.14, 0.34]) S.add(sph(0.1 - x * 0.09), "lampR", { t: [x, 0.24, -2.16 + x * 0.24], mx: true });
    S.add(cone(0.14, 0.95, 12), "b", { t: [0.32, -0.16, -2.72], r: [-PI / 2, 0, 0.0], mx: true });
    const legs = [[-1.75, -1.6, 2.6], [-1.3, -0.5, 2.95], [-0.85, 0.9, 2.95], [-0.45, 2.1, 2.6]]; for (const [z0, z1, x] of legs) { S.tube([[0.45, 0.05, z0], [1.35, 0.95, (z0 * 2 + z1) / 3], [2.2, 0.72, (z0 + 2 * z1) / 3], [x, -0.35, z1]], 0.095, "a", { mx: true, n: 28, k: 10 }); S.add(sph(0.15, 14, 10), "b", { t: [1.35, 0.95, (z0 * 2 + z1) / 3], mx: true }); S.hull([[z1 - 0.5, 0.04, 0.04], [z1 - 0.2, 0.16, 0.16], [z1 + 0.3, 0.15, 0.15]], { x, y: -0.35, mx: true, role: "b", steps: 12, seg: 14 }); S.engine(x, -0.35, z1 + 0.5, 0.16, { mx: true }); }
    S.canopy(0, 0.36, -1.15, 0.4, 0.46, 0.62); S.engine(0, 0, 3.15, 0.42);
  },
  dropbear(S) {
    S.hull([[-2.5, 0.75, 0.5, 0, 3], [-2.1, 1.15, 0.85, 0, 3], [-0.6, 1.4, 1.05, 0, 3.2], [1.2, 1.35, 1, 0, 3.2], [2.3, 1.1, 0.85, 0, 3]], { role: (t, d, z) => (inA(d, 215, 325) ? "b" : z > 0.2 && z < 0.55 ? "c" : "a"), steps: 40, seg: 44, cap: "dark" });
    S.hull([[-2.95, 0.12, 0.16, -0.05], [-2.75, 0.34, 0.4, 0], [-2.35, 0.42, 0.5, 0.04]], { role: "rubber", steps: 16, seg: 24 });
    S.add(sph(0.62, 24, 18), "a", { t: [1.15, 1.05, -1.35], s: [1, 1, 0.5], mx: true }); S.add(sph(0.42, 20, 14), "b", { t: [1.15, 1.05, -1.52], s: [1, 1, 0.5], mx: true });
    for (const x of [0.62]) { S.add(sph(0.16), "lampR", { t: [x, 0.42, -2.36], s: [1, 0.7, 0.6], mx: true }); S.add(rbox(0.5, 0.12, 0.2, 0.05), "dark", { t: [x, 0.58, -2.34], r: [0, 0, 0.35], mx: true }); }
    S.tube([[1.35, -0.45, -0.9], [1.95, -0.75, -1.4], [1.95, -0.85, -2.3]], 0.28, "a", { mx: true, k: 14 }); for (const i of [-1, 0, 1]) S.add(cone(0.085, 0.62, 10), "b", { t: [1.95 + i * 0.19, -0.9, -2.72], r: [-PI / 2 - 0.25, 0, 0], mx: true });
    S.wing({ at: [1.2, 0.1, 1.1], dir: [1, 0.1], span: 1.25, c0: 1.9, c1: 1.3, sweep: 0.3, th: 0.24, role: (s) => (s > 0.7 ? "c" : "a"), mx: true, flatTip: true }); for (const y of [0.45, -0.45]) { S.hull([[1, 0.34, 0.34], [1.6, 0.46, 0.46], [2.5, 0.42, 0.42]], { x: 0.72, y, mx: true, role: "dark", steps: 14, seg: 22 }); S.engine(0.72, y, 3, 0.44, { mx: true }); }
    for (let i = 0; i < 3; i++) S.add(rbox(1.1 - i * 0.14, 0.12, 0.36, 0.05), i % 2 ? "c" : "b", { t: [0, 1.04, 0.85 + i * 0.44] }); S.canopy(0, 0.86, -1.0, 0.6, 0.56, 0.8, { frame: "b" });
  },
  dragonfly(S) {
    S.add(sph(0.62, 28, 20), "a", { t: [0, 0, -2.1], s: [1, 0.92, 0.95] }); S.add(sph(0.5, 28, 20), "irid", { t: [0.42, 0.2, -2.42], s: [0.95, 1.1, 1], mx: true }); S.hull([[-1.8, 0.4, 0.4], [-1.1, 0.72, 0.68, 0.05], [0, 0.6, 0.58, 0.04], [0.6, 0.3, 0.3]], { role: (t, d) => (inA(d, 75, 105) ? "c" : "a"), steps: 30 });
    for (let i = 0; i < 8; i++) S.hull([[0.45 + i * 0.42, 0.24 - i * 0.012, 0.24 - i * 0.012], [0.62 + i * 0.42, 0.3 - i * 0.013, 0.3 - i * 0.013], [0.86 + i * 0.42, 0.23 - i * 0.012, 0.23 - i * 0.012]], { role: i % 2 ? "b" : "a", steps: 8, seg: 20, y: Math.sin(i * 0.3) * 0.1 }); S.engine(0, 0.08, 4.15, 0.25);
    for (const [z, sp, w, ph] of [[-0.95, 3.1, -0.35, 0], [-0.1, 2.85, 0.55, 1.6]]) for (const s of [1, -1]) { const p = S.part({ at: [s * 0.35, 0.42, z], move: (o, t, q, k) => (o.rotation.z = s * (0.16 + Math.sin(t * (10 + k * 14) + ph) * 0.2)) }); p.wing({ at: [0, 0, 0], dir: [s, 0.001], span: sp, c0: 0.5, c1: 0.95, sweep: w, th: 0.03, role: "wingy", flatTip: true, steps: 16 }); p.tube([[0, 0.02, -0.2], [s * sp * 0.5, 0.03, w * 0.5 - 0.34], [s * sp, 0.03, w - 0.45]], 0.035, "c"); p.add(rbox(0.36, 0.05, 0.16, 0.02), "c", { t: [s * sp * 0.86, 0.02, w * 0.86 - 0.38] }); }
    S.canopy(0, 0.5, -1.05, 0.42, 0.5, 0.7); S.engine(0.55, -0.35, 0.7, 0.26, { mx: true }); S.hull([[-0.9, 0.08, 0.08], [-0.4, 0.24, 0.24], [0.3, 0.24, 0.24]], { x: 0.55, y: -0.35, mx: true, role: "b", steps: 12, seg: 18 }); S.tube([[0.12, 0.45, -2.4], [0.3, 0.95, -2.9], [0.5, 1.1, -3.3]], 0.025, "c", { mx: true });
  },
  endeavour(S) {
    S.hull([[-3, 0.05, 0.25, 0.35, 1.6], [-2.4, 0.45, 0.6, 0.12, 1.8], [-1, 0.92, 0.82, 0, 2.2], [1, 0.98, 0.85, 0, 2.4], [2.2, 0.86, 0.9, 0.12, 3], [2.7, 0.78, 0.86, 0.2, 3]], { role: (t, d, z) => (inA(d, 30, 150) ? "deck" : inA(d, 12, 24) || inA(d, 156, 168) ? "c" : inA(d, 345, 360) || inA(d, 180, 195) ? "b" : "a"), steps: 48, seg: 60, cap: "a" });
    S.add(rbox(1.62, 0.7, 1.05, 0.08), "a", { t: [0, 0.95, 2.18] }); S.add(rbox(1.76, 0.1, 1.2, 0.04), "c", { t: [0, 1.32, 2.18] }); for (const x of [-0.5, 0, 0.5]) S.add(rbox(0.3, 0.34, 0.05, 0.02), "hot", { t: [x, 0.98, 2.71] });
    S.tube([[0, 0.55, -2.7], [0, 0.95, -4.2]], 0.06, "a"); S.add(sph(0.13), "c", { t: [0, 0.98, -4.25] });
    const sail = (z, y0, w, h, n) => { S.tube([[0, 0.3, z], [0, y0 + h * n + 0.45, z]], 0.075, "a", { n: 4 }); S.add(sph(0.1), "c", { t: [0, y0 + h * n + 0.5, z] }); for (let k = 0; k < n; k++) { const ww = w * (1 - k * 0.24), yb = y0 + k * h; S.tube([[-ww, yb + h - 0.06, z - 0.04], [ww, yb + h - 0.06, z - 0.04]], 0.045, "a", { n: 4 }); const q = new THREE.PlaneGeometry(ww * 2, h - 0.12, 16, 8), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / ww, v = P.getY(i) / ((h - 0.12) / 2); P.setZ(i, -0.42 * (1 - u * u) * (1 - v * v * 0.8)); P.setX(i, P.getX(i) * (1 + 0.1 * (0 - v))); } q.computeVertexNormals(); S.add(q, "sail", { t: [0, yb + h / 2 - 0.08, z - 0.06] }); } };
    sail(-1.25, 0.95, 1.55, 1.05, 2); sail(0.75, 1.05, 1.85, 1.15, 2);
    { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute([0, 2.7, -1.5, 0, 0.95, -4.05, 0.12, 0.9, -1.75], 3)); q.computeVertexNormals(); S.add(q, "sail"); } for (const [a, b] of [[[0.85, 0.5, -0.3], [0, 3, -1.25]], [[0.85, 0.5, 1.6], [0, 3.3, 0.75]], [[0.85, 0.5, 0.1], [0, 3.3, 0.75]]]) S.tube([a, b], 0.014, "rubber", { mx: true, n: 2, k: 4 });
    for (const z of [-1.2, 0, 1.2]) { S.add(cyl(0.13, 0.13, 0.08), "c", { t: [0.97, 0.02, z], r: [0, 0, PI / 2], mx: true }); S.add(cyl(0.09, 0.09, 0.1), "hot", { t: [0.98, 0.02, z], r: [0, 0, PI / 2], mx: true }); } S.add(sph(0.14), "hot", { t: [0.8, 1.62, 2.72], mx: true });
    S.pilot = [0, 1.62, 1.95, 0.36]; S.engine(0.45, 0.1, 3.15, 0.36, { mx: true, metal: "c" }); S.wing({ at: [0.8, -0.35, 1.3], dir: [1, -0.3], span: 0.9, c0: 1.2, c1: 0.6, sweep: 0.5, th: 0.1, mx: true, role: "b" });
  },
  kestrel(S) {
    const T = (p, q, r, role) => { for (const m of [1, -1]) { const v = [p, q, r].map((a) => V3(a[0] * m, a[1], a[2])); if (m < 0) v.reverse(); const n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); S.tri(role, v, [n, n, n]); } }, Q = (a, b, c, d, r) => { T(a, b, c, r); T(a, c, d, r); };
    const N = [0, 0, -4], C = [0, 0.72, -0.2], K = [0, 0.5, 1.9], B = [0, -0.4, -0.4], E = [0, -0.3, 1.9], s1 = [0.62, 0.12, -1.6], s2 = [0.95, 0.4, 0.1], s3 = [0.8, 0.34, 1.95], w1 = [3.1, 0.02, 1.7], w2 = [2.75, 0.04, 2.45], w3 = [1.7, 0.1, 1.6], u1 = [0.6, -0.12, -1.4], u2 = [0.9, -0.28, 0.4];
    T(N, C, s1, "a"); T(s1, C, s2, "b"); Q(C, K, s3, s2, "a"); T(s1, s2, w1, "a"); Q(s2, s3, w3, w1, "b"); T(w1, w3, w2, "a"); T(N, s1, u1, "b"); T(N, u1, B, "a"); T(u1, s1, w1, "a"); T(u1, w1, u2, "b"); T(u1, u2, B, "a"); Q(B, u2, [0.75, -0.24, 1.95], E, "a"); T(u2, w1, w3, "a"); T(w1, w2, w3, "b"); Q(u2, w3, s3, [0.75, -0.24, 1.95], "a"); Q(K, E, [0.75, -0.24, 1.95], s3, "dark");
    S.tube([[0, 0.02, -4], [0.62, 0.12, -1.6], [3.1, 0.03, 1.7]].map((p) => p), 0.03, "glow", { mx: true, n: 2 }); for (const [a, b] of [[N, s1], [s1, w1], [w1, w2], [s2, w1]]) S.tube([a, b], 0.028, "glow", { mx: true, n: 1, k: 5 });
    S.r.glow && 0; for (const sgn of [1]) { const a = [0.75, 0.36, 1], b = [0.75, 0.36, 2.2], c = [1.45, 1.35, 2.5], d = [1.35, 1.3, 2.05]; Q(a, b, c, d, "a"); Q(d, c, b, a, "b"); S.tube([d, a], 0.025, "glow", { mx: true, n: 1, k: 5 }); }
    S.canopy(0, 0.42, -1.15, 0.36, 0.5, 1.0, { frame: "c" }); S.engine(0.36, 0.05, 2.3, 0.34, { mx: true, metal: "dark" });
  },
  taipan(S) {
    S.hull([[-3.9, 0.08, 0.06, 0.02], [-3.55, 0.4, 0.22, 0.04], [-2.9, 0.62, 0.36, 0.06], [-2.2, 0.5, 0.38, 0.03], [-1.7, 0.42, 0.4]], { role: (t, d, z) => (inA(d, 200, 340) ? "b" : inA(d, 60, 120) && z > -3.2 ? "b" : "a"), steps: 30, seg: 40 }); S.add(sph(0.1, 12, 8), "glow", { t: [0.42, 0.24, -3.25], s: [0.7, 0.8, 1.5], mx: true }); S.tube([[0.04, 0, -3.85], [0.06, -0.02, -4.2], [0.18, 0.02, -4.45]], 0.022, "lampR", { mx: true, k: 5 }); S.add(cone(0.05, 0.3, 8), "lampless", { t: [0.22, -0.14, -3.62], r: [PI + 0.3, 0, 0], mx: true });
    for (let i = 0; i < 5; i++) S.wing({ at: [0.32, 0.05, -2.15 + i * 0.13], dir: [1, 0.55 - i * 0.24], span: 0.95 - Math.abs(i - 1.5) * 0.08, c0: 0.4, c1: 0.2, sweep: 0.55, th: 0.12, role: i % 2 ? "b" : "a", mx: true, round: true }); S.canopy(0, 0.3, -2.55, 0.32, 0.4, 0.6);
    for (let i = 0; i < 9; i++) { const z = -1.35 + i * 0.6, r = 0.46 - Math.max(0, i - 2) * 0.03; const p = S.part({ at: [0, 0, z], move: (o, t, q, k) => { const w = Math.sin(t * (2.4 + k * 5) - i * 0.62), a = 0.05 + i * 0.045; o.position.x = w * a * 1.3; o.position.y = Math.cos(t * 1.7 - i * 0.5) * a * 0.3; o.rotation.y = -Math.cos(t * (2.4 + k * 5) - i * 0.62) * 0.28; } });
      p.hull([[-0.34, r * 0.8, r * 0.8], [-0.2, r, r], [0.14, r * 1.02, r * 1.02], [0.34, r * 0.78, r * 0.78]], { role: (t, d) => (inA(d, 200, 340) ? "b" : inA(d, 70, 110) ? "c" : "a"), steps: 10, seg: 28 }); p.turn([[r * 0.7, 0.3], [r * 0.72, 0.36]], "glow"); p.wing({ at: [0, r * 0.85, 0], dir: [0, 1], span: 0.42 - i * 0.02, c0: 0.4, c1: 0.1, sweep: 0.32, th: 0.12, role: "b" }); if (i === 8) p.engine(0, 0, 0.75, 0.27); if (i === 2 || i === 4) { p.hull([[-0.4, 0.07, 0.07], [-0.1, 0.18, 0.18], [0.3, 0.17, 0.17]], { x: r + 0.24, mx: true, role: "a", steps: 10, seg: 16 }); p.engine(r + 0.24, 0, 0.55, 0.18, { mx: true }); } }
  },
  crystal(S) {
    const gem = (x, y, z, r, l, rx, ry, role, mx) => S.add(new THREE.CylinderGeometry(r * 0.72, r, l * 0.5, 6, 1), role, { t: [x, y, z], r: [rx, ry, 0], flat: true, mx, o: "YXZ" }).add(new THREE.CylinderGeometry(0.001, r * 0.72, l * 0.5, 6, 1), role, { t: [x + Math.sin(ry) * Math.sin(rx) * l * 0.5, y + Math.cos(rx) * l * 0.5, z + Math.cos(ry) * Math.sin(rx) * l * 0.5], r: [rx, ry, 0], flat: true, mx, o: "YXZ" });
    gem(0, 0, -1.4, 0.75, 4.2, -PI / 2, 0, "gemA"); S.add(new THREE.CylinderGeometry(0.75, 0.55, 2.4, 6), "gemB", { t: [0, 0, 0.85], r: [-PI / 2, 0, 0], flat: true });
    gem(0.85, -0.08, 0.2, 0.42, 2.9, -PI / 2, -0.32, "gemB", true); gem(1.55, 0.02, 1, 0.34, 2.7, -PI / 2, -0.72, "gemA", true); gem(2.0, 0.1, 1.65, 0.24, 1.8, -PI / 2, -1.05, "gemB", true); gem(0.32, 0.75, 1.1, 0.26, 1.7, 0.75, 0.25, "gemA", true); gem(0, 0.8, 0.9, 0.3, 2.3, 0.85, 0, "gemB"); gem(0.4, -0.6, 0.7, 0.24, 1.5, PI - 0.9, 0.3, "gemA", true);
    for (const [x, y, z] of [[0.5, 0.45, -0.7], [0.62, 0.2, 0.1], [0.5, 0.42, 0.6], [0.35, 0.55, -1.5]]) S.add(new THREE.OctahedronGeometry(0.12), "c", { t: [x, y, z], mx: true, flat: true });
    S.add(tor(0.68, 0.07, 6, 6), "metal", { t: [0, 0, 2.05] }); S.canopy(0, 0.5, -0.7, 0.4, 0.5, 0.85, { frame: "c" }); S.engine(0, 0, 2.65, 0.5); S.engine(0.98, -0.1, 1.85, 0.24, { mx: true });
    const orb = S.part({ move: (o, t) => (o.rotation.z = t * 0.7) }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; orb.add(new THREE.OctahedronGeometry(0.13), "glow", { t: [Math.cos(a) * 1.75, Math.sin(a) * 1.75, -0.9 + (i % 2) * 0.3], s: [0.7, 0.7, 1.8], flat: true }); }
  },
  phoenix(S) {
    S.hull([[-3.3, 0.04, 0.05, 0.35], [-2.9, 0.26, 0.28, 0.34], [-2.3, 0.34, 0.36, 0.25], [-1.6, 0.42, 0.44, 0.08], [-0.4, 0.74, 0.68], [1, 0.58, 0.5], [2.2, 0.26, 0.26, 0.05]], { role: (t, d, z) => (z < -2.95 ? "metal" : inA(d, 215, 325) ? "b" : z > -1.8 && z < -1.5 ? "c" : "a"), steps: 60 });
    S.add(cone(0.2, 0.75, 16), "metal", { t: [0, 0.26, -3.5], r: [-PI / 2 - 0.25, 0, 0] }); S.add(sph(0.09), "lampW", { t: [0.26, 0.46, -2.75], mx: true });
    for (let i = 0; i < 9; i++) S.wing({ at: [0.5, 0.14 - i * 0.02, -0.9 + i * 0.24], dir: [1, 0.62 - i * 0.085], span: 3.05 - i * 0.2, c0: 0.55, c1: 0.3, sweep: 0.35 + i * 0.3, th: 0.12, curl: 0.05, round: true, mx: true, steps: 14, role: (s) => (s > 0.8 ? "hot" : s > 0.5 ? "a" : i % 2 ? "b" : "a") });
    for (let i = -2; i <= 2; i++) { S.tube([[i * 0.08, 0.05, 2], [i * 0.36, 0.25 + Math.abs(i) * -0.05, 3.1], [i * 0.62, 0.05, 4.2 - Math.abs(i) * 0.35]], 0.085, i % 2 ? "b" : "a", { n: 20 }); S.add(sph(0.2, 14, 10), "hot", { t: [i * 0.62, 0.05, 4.25 - Math.abs(i) * 0.35], s: [0.7, 0.35, 1.5] }); }
    for (let i = 0; i < 4; i++) S.wing({ at: [0, 0.6 - i * 0.08, -2.7 + i * 0.22], dir: [0, 1], span: 0.8 - i * 0.12, c0: 0.22, c1: 0.1, sweep: 0.85, th: 0.35, role: i % 2 ? "b" : "hot", round: true });
    S.canopy(0, 0.52, -0.75, 0.42, 0.5, 0.8, { frame: "c" }); S.engine(0.42, -0.18, 2.1, 0.32, { mx: true, metal: "c" });
  },
  king(S) {
    S.hull([[-4.1, 0.03, 0.02], [-3.3, 0.45, 0.16], [-1.8, 1.0, 0.36, 0.02], [0, 1.25, 0.52, 0.04], [1.6, 1.0, 0.48, 0.03], [2.5, 0.7, 0.38]], { role: (t, d, z) => (inA(d, 80, 100) ? "b" : inA(d, 352, 360) || inA(d, 0, 6) || inA(d, 174, 186) ? "aur" : "a"), steps: 64, seg: 72 });
    S.wing({ at: [0.8, 0, 0.5], dir: [1, 0.02], span: 2.5, c0: 3.6, c1: 0.7, sweep: 1.7, th: 0.09, curl: 0.11, pow: 1.5, steps: 26, mx: true, role: (s, a) => (s > 0.93 ? "b" : a < 0.09 || a > 0.91 ? "aur" : s > 0.44 && s < 0.48 ? "b" : "a") });
    for (const [x, sp] of [[0, 1.5], [0.48, 1.15], [0.92, 0.8]]) { S.wing({ at: [x, 0.35, 1.5], dir: [x * 0.45, 1], span: sp, c0: 1.0, c1: 0.16, sweep: 1.05, th: 0.12, mx: x > 0, role: "b" }); S.add(new THREE.OctahedronGeometry(0.13), "aur", { t: [x + (x * 0.45 * sp) / Math.hypot(1, x * 0.45), 0.35 + sp + 0.1, 2.62], mx: x > 0, flat: true }); }
    S.wing({ at: [0.5, 0, -2.6], dir: [1, -0.1], span: 0.85, c0: 0.8, c1: 0.2, sweep: 0.7, th: 0.09, mx: true, role: "b" }); for (const x of [0.38, 0.95]) S.engine(x, 0, 2.95 - x * 0.25, x < 0.5 ? 0.38 : 0.27, { mx: true, metal: "b" });
    S.canopy(0, 0.4, -1.1, 0.44, 0.5, 1.1, { frame: "b" }); const o = S.part({ move: (q, t) => { q.rotation.z = -t * 0.9; q.position.z = Math.sin(t * 1.3) * 0.12; } }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; o.add(new THREE.OctahedronGeometry(0.12), "aur", { t: [Math.cos(a) * 2, Math.sin(a) * 2, 2.1], s: [0.6, 0.6, 2.2], flat: true }); }
  },
};
function smooth(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }

/* ---------- special surfaces ---------- */
const AURFRAG = "vec3 aur = .5+.5*cos(6.2831*(vObj.z*.16 - uTime*.35 + vec3(.0,.33,.6)) + vec3(0.,.6,1.2)); ";
const XM = {
  sail: () => bendy(new THREE.MeshStandardMaterial({ color: lin("#ffe7a8"), roughness: 0.3, metalness: 0.6, side: THREE.DoubleSide }), { frag: "vec2 sg = abs(fract(vObj.xy*3.2)-.5); float sl = smoothstep(.43,.48,max(sg.x,sg.y)); diffuseColor.rgb = mix(vec3(.10,.13,.42), vec3(1.,.72,.25), sl);", emi: "totalEmissiveRadiance += vec3(1.,.62,.2)*sl*(.55+.45*sin(vObj.y*3.+uTime*3.)) + vec3(.03,.06,.28)*(1.-sl);" }),
  irid: () => bendy(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0.7 }), { frag: "vec2 hx = vObj.xy*16.; hx.x += floor(hx.y)*.5; float hc = length(fract(hx)-.5); diffuseColor.rgb = (.5+.5*cos(vObj.y*5.+vObj.z*7.+vec3(0.,2.,4.)))*mix(1.,.35,smoothstep(.3,.5,hc));" }),
  aur: () => bendy(new THREE.MeshBasicMaterial({ color: 0xffffff }), { frag: AURFRAG + "diffuseColor.rgb = aur*aur*2.8;" }),
  leaf: () => paintMat("#4fb52e", "gloss"), lampless: () => bendy(new THREE.MeshStandardMaterial({ color: lin("#fffdf2"), roughness: 0.3 })),
  deck: () => bendy(new THREE.MeshStandardMaterial({ color: lin("#c99a5e"), roughness: 0.7 }), { frag: "float pl = abs(fract(vObj.x*5.)-.5); diffuseColor.rgb *= 1.-.55*smoothstep(.44,.49,pl); diffuseColor.rgb *= .88+.24*fract(sin(floor(vObj.x*5.)*91.7+floor(vObj.z*.8+floor(vObj.x*5.)*.37)*17.)*437.5);" }),
  glass2: () => bendy(new THREE.MeshStandardMaterial({ color: lin("#1b2c44"), roughness: 0.05, metalness: 0.4, envMapIntensity: 1.9, transparent: true, opacity: 0.55, depthWrite: false })),
};
const gemMat = (hex) => bendy(new THREE.MeshStandardMaterial({ color: lin(hex), roughness: 0.06, metalness: 0.15, envMapIntensity: 1.7, transparent: true, opacity: 0.9 }), { emi: `{ float fr = pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),2.); totalEmissiveRadiance += diffuseColor.rgb*(.16+.7*fr+.12*sin(vObj.z*5.+vObj.y*9.+uTime*2.)); }` });
const wingyMat = (hex) => bendy(new THREE.MeshStandardMaterial({ color: lin(hex), roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }), { frag: "float vx = abs(fract(vObj.x*2.6+vObj.z*.5)-.5), vz=abs(fract(vObj.z*4.)-.5); float vv = smoothstep(.42,.48,max(vx,vz)); diffuseColor.a = mix(.3,.9,vv); diffuseColor.rgb = mix(diffuseColor.rgb, .5+.5*cos(vObj.x*2.+vObj.z*3.+uTime+vec3(0.,2.,4.)), .45);", emi: "totalEmissiveRadiance += diffuseColor.rgb*.35;" });

/* ---------- pilots ---------- */
const HEADS = {
  roo(b, T) { T(sph(0.62), "#c98452", [0, 0, 0], [0.95, 1, 0.95]); T(sph(0.36), "#e8bf98", [0, -0.2, -0.55], [0.85, 0.72, 1.25]); T(sph(0.13), "#2a1a18", [0, -0.1, -0.98]); for (const x of [-1, 1]) { T(sph(0.24), "#c98452", [x * 0.36, 0.86, 0.12], [0.75, 2.1, 0.45], [0, 0, -x * 0.22]); T(sph(0.17), "#f0b8a8", [x * 0.35, 0.86, 0.04], [0.6, 2, 0.35], [0, 0, -x * 0.22]); } },
  quokka(b, T) { T(sph(0.68), "#a87a4e", [0, 0, 0], [1.05, 0.95, 0.95]); T(sph(0.4), "#cfa677", [0, -0.2, -0.45], [1, 0.75, 0.9]); T(sph(0.12), "#2a1a18", [0, -0.05, -0.83]); T(tor(0.22, 0.035, 6, 16, PI), "#5a3420", [0, -0.2, -0.76], 1, [0.2, 0, PI]); for (const x of [-1, 1]) { T(sph(0.22), "#a87a4e", [x * 0.5, 0.56, 0.05], [1, 1, 0.5]); T(sph(0.14), "#e0b090", [x * 0.5, 0.56, -0.05], [1, 1, 0.5]); T(sph(0.12), "#e89a80", [x * 0.42, -0.16, -0.58], [1, 0.7, 0.4]); } },
  koala(b, T) { T(sph(0.68), "#98a2b0", [0, 0, 0], [1.08, 0.95, 0.92]); T(sph(0.2), "#2b2d36", [0, -0.04, -0.68], [0.95, 1.5, 0.7]); T(sph(0.3), "#c9d0da", [0, -0.35, -0.42], [1.1, 0.6, 0.8]); for (const x of [-1, 1]) { T(sph(0.36), "#98a2b0", [x * 0.72, 0.4, 0.05], [1, 1, 0.5]); T(sph(0.25), "#f1e3e6", [x * 0.72, 0.4, -0.1], [1, 1, 0.5]); } },
  cocky(b, T) { T(sph(0.62), "#fdfdff", [0, 0, 0], [0.95, 1, 0.95]); T(sph(0.26), "#3a3f4c", [0, -0.1, -0.6], [0.8, 1.1, 1]); T(cone(0.18, 0.4, 12), "#2a2e38", [0, -0.32, -0.74], 1, [PI + 0.35, 0, 0]); for (let i = 0; i < 5; i++) T(sph(0.12), "#ffd62e", [0, 0.62 + i * 0.09, -0.18 + i * 0.13], [0.7, 2.6 - i * 0.2, 0.8], [0.35 + i * 0.22, 0, 0]); for (const x of [-1, 1]) T(sph(0.15), "#ffe98a", [x * 0.48, -0.12, -0.25], [0.5, 0.8, 1]); },
  wombat(b, T) { T(sph(0.72), "#6e5140", [0, 0, 0], [1.1, 0.9, 1]); T(sph(0.36), "#8a6852", [0, -0.14, -0.55], [1.15, 0.85, 0.8]); T(sph(0.17), "#231815", [0, 0.0, -0.84], [1.4, 0.85, 0.6]); for (const x of [-1, 1]) T(cone(0.2, 0.34, 12), "#5a4032", [x * 0.46, 0.62, 0.05], 1, [0, 0, -x * 0.3]); },
  platypus(b, T) { T(sph(0.64), "#7a4e30", [0, 0, 0], [1, 0.92, 1]); T(sph(0.44), "#3c4454", [0, -0.16, -0.78], [1.15, 0.28, 1.05]); T(sph(0.42), "#525c70", [0, -0.09, -0.74], [1.05, 0.25, 1]); for (const x of [-1, 1]) { T(sph(0.03), "#1a1e28", [x * 0.12, 0.02, -1.0]); T(tor(0.17, 0.035, 8, 20), "#ffd35a", [x * 0.26, 0.16, -0.62], 1, [0, x * -0.3, 0]); } },
  echidna(b, T) { T(sph(0.6), "#5a4436", [0, 0, 0]); T(cone(0.16, 0.85, 14), "#3a2c26", [0, -0.12, -0.85], 1, [-PI / 2, 0, 0]); const r = seeded(3); for (let i = 0; i < 46; i++) { const a = r() * 6.283, e = 0.15 + r() * 1.3, d = V3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e) * 0.9 + 0.25).normalize(); if (d.z < -0.55) continue; const q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d)); T(cone(0.055, 0.5, 6), i % 3 ? "#f3dfae" : "#3a2c22", [d.x * 0.76, d.y * 0.76, d.z * 0.76], 1, [q.x, q.y, q.z]); } },
  croc(b, T) { T(sph(0.6), "#4f9a4a", [0, 0, 0], [1.05, 0.85, 1]); T(rbox(0.72, 0.26, 1.1, 0.12), "#5cae55", [0, -0.12, -0.8]); T(rbox(0.66, 0.16, 1.0, 0.07), "#cfe3a0", [0, -0.32, -0.76]); for (const x of [-1, 1]) { T(sph(0.2), "#4f9a4a", [x * 0.3, 0.46, -0.3]); T(sph(0.07), "#2f6a30", [x * 0.18, 0.06, -1.26]); for (let i = 0; i < 5; i++) T(cone(0.045, 0.13, 5), "#ffffff", [x * 0.34, -0.25, -0.5 - i * 0.18], 1, [PI, 0, 0]); } for (let i = 0; i < 4; i++) T(cone(0.09, 0.2, 5), "#2f7a3a", [0, 0.5 - i * 0.05, 0.05 + i * 0.16]); },
  dingo(b, T) { T(sph(0.62), "#d9863c", [0, 0, 0], [1, 0.95, 0.95]); T(cone(0.32, 0.85, 18), "#f7e6cf", [0, -0.16, -0.72], [1, 1, 0.8], [-PI / 2, 0, 0]); T(sph(0.11), "#201820", [0, -0.12, -1.13]); for (const x of [-1, 1]) { T(cone(0.24, 0.62, 12), "#d9863c", [x * 0.38, 0.72, 0.05], [1, 1, 0.5], [0, 0, -x * 0.18]); T(cone(0.15, 0.42, 12), "#7a3f22", [x * 0.38, 0.7, -0.05], [1, 1, 0.4], [0, 0, -x * 0.18]); T(sph(0.22), "#f7e6cf", [x * 0.36, -0.2, -0.36]); } },
};
const EYES = { roo: [0.27, 0.16, -0.5], quokka: [0.3, 0.12, -0.56], koala: [0.33, 0.14, -0.55], cocky: [0.34, 0.1, -0.48], wombat: [0.36, 0.2, -0.62], platypus: [0.26, 0.16, -0.56], echidna: [0.24, 0.02, -0.52], croc: [0.3, 0.5, -0.44], dingo: [0.27, 0.14, -0.5] };
function buildPilot(id, suit = "#ffffff", hat) {
  const b = new Builder(), T = (g, col, t, s = 1, r, k) => b.add(g, "toy", { col, t, s, r: r || [0, 0, 0], k }); (HEADS[id] || HEADS.roo)(b, T); const e = EYES[id] || EYES.roo;
  for (const x of [-1, 1]) { T(sph(0.115, 14, 10), id === "koala" ? "#241c20" : "#ffffff", [x * e[0], e[1], e[2]], [1, id === "koala" ? 0.55 : 1.15, 0.6]); T(sph(0.075, 12, 8), "#1a1420", [x * (e[0] - 0.01), e[1], e[2] - 0.055], [1, 1.1, 0.5]); T(sph(0.026, 8, 6), "#ffffff", [x * e[0] + 0.03, e[1] + 0.04, e[2] - 0.1]); }
  T(sph(0.72), suit, [0, -0.98, 0.1], [1.05, 0.72, 0.8]); T(tor(0.46, 0.12, 10, 28), "#ffc93c", [0, -0.62, 0.02], 1, [PI / 2, 0, 0]);
  T(tor(0.72, 0.05, 8, 24, PI), "#2b3044", [0, 0.02, 0.14]); for (const x of [-1, 1]) T(cyl(0.2, 0.2, 0.14), "#ff5a5f", [x * 0.7, -0.02, 0.12], 1, [0, 0, PI / 2]);
  if (HATTER[hat]) HATTER[hat](T, id);
  return b.build({});
}

/* ---------- flames and trail ---------- */
function flameMesh(eng, u) {
  const P = [], E = [], T = [], idx = []; let n = 0; const A = 14, L = 9;
  for (const [x, y, z, r] of eng) for (const layer of [0, 1]) { for (let i = 0; i <= L; i++) for (let j = 0; j <= A; j++) { const a = (j / A) * PI * 2; P.push(Math.cos(a), Math.sin(a), i / L); E.push(x, y, z, r); T.push(layer, x * 3.1 + y); } for (let i = 0; i < L; i++) for (let j = 0; j < A; j++) { const a = n + i * (A + 1) + j; idx.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1); } n += (A + 1) * (L + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("eng", new THREE.Float32BufferAttribute(E, 4)); g.setAttribute("lay", new THREE.Float32BufferAttribute(T, 2)); g.setIndex(idx);
  const m = glowMat({ u, vh: "varying vec3 vf; varying float vk;", vert: "", frag: "", }); m.vertexShader = VHEAD + "attribute vec4 eng; attribute vec2 lay; uniform float pw; varying vec3 vf; varying float vk; void main(){ float t=position.z, l=lay.x; float len=eng.w*(2.2+7.5*pw)*(l>.5?.6:1.)*(1.+.07*sin(uTime*41.+lay.y)+.05*sin(uTime*67.+lay.y*3.)); float rad=eng.w*(l>.5?.52:.92)*(1.+.45*t*(1.-t)*2.)*pow(max(0.,1.-t),.55); vec3 transformed=vec3(eng.x+position.x*rad, eng.y+position.y*rad, eng.z-.12+t*len); vf=vec3(t,l,lay.y); vk=position.x*.5+position.y; " + projGLSL({}) + " }";
  m.fragmentShader = "uniform float uTime,pw; uniform vec3 ca,cb; varying vec3 vf; varying float vk;" + " void main(){ float t=clamp(vf.x,0.,.9999); float n=.75+.25*sin(t*34.-uTime*52.+vk*2.)*sin(t*13.-uTime*31.+vf.z); float a=pow(max(0.,1.-t),1.6)*n; vec3 c=mix(ca,cb,smoothstep(.0,.65,t)); float ring=smoothstep(.75,1.,sin(t*20.-uTime*3.))*.4*pw; if(vf.y>.5) c=mix(vec3(1.),ca,.45)*1.15; gl_FragColor=vec4(c*(a*(.85+.8*pw)+ring*a), 1.); }";
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 6; return q;
}
function trailMesh(eng, u) {
  const P = [], U = [], idx = [], sty = u.sty.value, wide = sty > 3.5; let n = 0; const top = [...eng].sort((a, b) => b[3] - a[3]).slice(0, wide ? 2 : 4);
  for (const [x, y, z, r] of top) for (const v of [0, 1]) { for (let i = 0; i <= 12; i++) for (const s of [-1, 1]) { const w = wide ? 0.8 : r * 0.85; P.push(x + (v ? 0 : s * w), y + (v ? s * w : 0), z + 0.4 + i * 1.6); U.push(s * 0.5 + 0.5, i / 12); } for (let i = 0; i < 12; i++) { const a = n + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n += 26; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(idx);
  const m = glowMat({ u, fh: SHAPES + `uniform float pw, sty; uniform vec3 ca,cb; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }`,
    frag: `float e=max(0.,1.-abs(vUv.x*2.-1.)), t=clamp(vUv.y,0.,.9999); float a=pow(max(0.,e),1.6)*pow(max(0.,1.-t),1.4)*smoothstep(0.,.04,t); vec3 c=mix(ca,cb,smoothstep(0.,.5,t));
      float st=.55+.45*sin(vUv.x*26.+h(vec2(floor(vUv.x*9.),1.))*6.)*sin(t*22.-uTime*26.); 
      if(sty>9.5){ float L=t*12.-uTime*7.; vec2 q=vec2(vUv.x,L); vec2 cc=vec2(0.,floor(L)); float o=h(cc+3.); vec2 p=vec2(vUv.x*2.-1.+(o-.5)*.7,1.-fract(L)*2.); float an=(o-.5)*1.4+sin(uTime*3.+o*20.)*.25; float sc=.52+.3*o; p=mat2(cos(an),-sin(an),sin(an),cos(an))*p/sc; float d=shape(sty-10.,p); float w=max(fwidth(d),.03); vec3 k=mix(ca,cb,o); c=k; a=(smoothstep(w,-w,d)*1.15+.22*smoothstep(.6,.0,d)*e)*pow(max(0.,1.-t),.8)*smoothstep(0.,.08,t)+.16*pow(max(0.,e),2.)*pow(max(0.,1.-t),1.4); st=1.; }
      else if(sty>8.5){ float w=.5+.2*sin(t*7.-uTime*3.)+.1*sin(t*17.+uTime*2.); float d=abs(vUv.x-w); c=mix(ca,cb,.5+.5*sin(t*6.-uTime*2.)); a=(exp(-d*9.)*.9+.3*exp(-d*3.)*(.6+.4*sin(vUv.x*50.+uTime*2.)))*pow(max(0.,1.-t),.9)*smoothstep(0.,.05,t)*smoothstep(0.,.12,e); st=1.; }
      else if(sty>7.5){ float w=.5+.13*sin(t*13.-uTime*8.)*smoothstep(0.,.3,t); float x=(vUv.x-w)/.36; c=mix(ca,cb,step(.0,sin(x*9.4))); a=smoothstep(1.,.9,abs(x))*pow(max(0.,1.-t),.7)*.75*smoothstep(0.,.03,t); st=1.; }
      else if(sty>6.5){ float n=n2(vec2(vUv.x*5.,t*9.-uTime*8.))*.6+n2(vec2(vUv.x*11.,t*20.-uTime*13.))*.4; float f=n*1.1+pow(max(0.,e),.8)*.75-t*1.25-.32; a=smoothstep(0.,.42,f); c=mix(cb,ca,smoothstep(.15,.7,f))*(1.+.7*smoothstep(.5,.9,f)); a*=smoothstep(0.,.03,t); st=1.; }
      else if(sty>5.5){ vec2 g=floor(vec2(vUv.x*8.,t*96.-uTime*30.)); float o=h(g); float on=step(o,pow(max(0.,e),.7)*(1.-t)*1.05); c=mix(cb,ca,step(.6,h(g+9.))); a=on*.95; st=1.; }
      else if(sty>4.5){ float L=t*8.-uTime*3.4, f=fract(L)-.5; float d=abs(length(vec2(vUv.x*2.-1.,f*2.6))-.72); c=mix(ca,cb,t); a=(smoothstep(.16,.0,d)+.12*e)*pow(max(0.,1.-t),1.1)*smoothstep(0.,.05,t); st=1.; }
      else if(sty>3.5){ float s=0.; for(int i=0;i<2;i++){ float w=.5+.34*sin(t*24.-uTime*13.+float(i)*3.1416)*smoothstep(0.,.12,t); s+=smoothstep(.1,.0,abs(vUv.x-w)); } a=(s+.25*pow(max(0.,e),2.))*pow(max(0.,1.-t),1.1); st=1.; }
      else if(sty>2.5){ c=.5+.5*cos(6.283*(vUv.x*.85+t*.4-uTime*.6)+vec3(0.,2.1,4.2)); c*=1.5; a=pow(max(0.,e),.7)*pow(max(0.,1.-t),1.2); }
      else if(sty>1.5){ vec2 g=vec2(vUv.x*7.,t*46.-uTime*16.); float s=step(.86,h(floor(g)))*smoothstep(.5,.05,length(fract(g)-.5)); a=a*.6+s*4.*(1.-t)*smoothstep(.0,.15,e); }
      else if(sty>.5){ float z=t*16.-uTime*9.; float w=abs(vUv.x-.5-.32*(h(vec2(floor(z),2.))-.5)*2.*fract(z)-.32*(h(vec2(floor(z)-1.,2.))-.5)*2.*(1.-fract(z))); a=a*.5+smoothstep(.09,.0,w)*2.*pow(max(0.,1.-t),1.2); }
      gl_FragColor=vec4(c*a*st*pw*1.25,1.);` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 6; return q;
}

/* ---------- put a ship together ---------- */
const BUILT = {}; // shapes are made once per ship and shared
function makeShip(o) { // { ship, a, b, c, fin, trail, pilot, hero }
  const def = shipOf(o.ship), id = def.id; if (!BUILT[id]) { const S = new Builder(); HULLS[id](S); BUILT[id] = S; } const S = BUILT[id];
  const pa = o.paint || {}, A = pa.a || def.a, B = pa.b || def.b, C = pa.c || def.c, fin = pa.fin || def.fin || "gloss", tr = trailOf(o.trail), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const u = { pw: { value: 0.35 }, ca: { value: lin(tr.a, 1.2) }, cb: { value: lin(tr.b, 1.25) }, sty: { value: tr.style } };
  const mats = { a: paintMat(A, fin, o.hero, pa.pat || def.pat, pa.pc || def.pc || C), b: paintMat(B, fin, o.hero), c: paintMat(C, /matte|gold|knit|rust/.test(fin) ? fin : "gloss", o.hero), glow: bendy(new THREE.MeshBasicMaterial({ color: lin(C === "#ffffff" ? "#9fe8ff" : C, 2.6) })), burn: bendy(new THREE.MeshBasicMaterial({ color: lin(tr.a, 2.6) })), gemA: null };
  const own = Object.values(mats).filter(Boolean); if (id === "crystal") { own.push((mats.gemA = gemMat(A)), (mats.gemB = gemMat(B))); } if (id === "dragonfly") own.push((mats.wingy = wingyMat(C)));
  for (const k in XM) if (S.r[k] || S.parts.some((p) => p.r[k])) mats[k] = XM.cache?.[k] || ((XM.cache = XM.cache || {})[k] = XM[k]());
  const geos = S.geos || (S.geos = {}); const mount = (b, key, into) => { if (!geos[key]) { const ks = Object.keys(b.r); geos[key] = b.build(mats).children.map((m, i) => [ks[i], m.geometry]); } for (const [k, q] of geos[key]) into.add(meshOf(k, q)); };
  const meshOf = (k, q) => { const m = new THREE.Mesh(q, mats[k] || SM[k] || SM.metal); m.name = k; m.frustumCulled = false; m.castShadow = m.receiveShadow = !/glass|lamp|burn|hot|glow|aur/.test(k); if (/glass|wingy/.test(k)) m.renderOrder = 5; return m; };
  mount(S, "main", body); const moving = [];
  S.parts.forEach((p, i) => { const g = new THREE.Group(); if (p.meta.at) g.position.set(...p.meta.at); mount(p, "p" + i, g); if (p.engines.length) { const f = flameMesh(p.engines, u); f.name = "flame"; g.add(f); } body.add(g); moving.push([g, p.meta]); });
  const all = [...S.engines]; S.parts.forEach((p) => p.engines.forEach((e) => all.push([e[0], e[1], e[2] + (p.meta.at ? p.meta.at[2] : 0), e[3]]))); if (S.engines.length) { const f = flameMesh(S.engines, u); f.name = "flame"; body.add(f); } const tm = trailMesh(all, u); body.add(tm);
  if (S.pilot && o.pilot) { const p = buildPilot(o.pilot, B === "#171b26" ? "#dfe6f5" : B, o.hat); p.position.set(S.pilot[0], S.pilot[1], S.pilot[2]); p.scale.setScalar(S.pilot[3]); body.add(p); root.userData.head = p; if (HATTER[o.hat]) body.children.forEach((q) => { if (q.name === "glass") q.visible = false; }); }
  const gl = o.glow && glowMesh(o.glow); if (gl) body.add(gl); const tp = o.top && topperMesh(o.top); if (tp) { const s = topSpot(id, S); tp.position.set(0, s[0], s[1]); body.add(tp); }
  root.userData.free = () => { own.forEach((m) => m.dispose()); root.traverse((q) => { if (q.name === "flame" || q === tm || q === gl) { q.geometry.dispose(); q.material.dispose(); } if (q === root.userData.head) q.children.forEach((c) => c.geometry.dispose()); }); };
  const ph = hashOf(id + (o.seed || 0)) % 7;
  root.userData.tick = (t, power) => { u.pw.value = power; tm.visible = power > 0.04; for (const [g, m] of moving) m.move && m.move(g, t, ph, power); const h = root.userData.head; if (h) { h.rotation.y = Math.sin(t * 0.7 + ph) * 0.35 * (1 - power * 0.6); h.rotation.x = Math.sin(t * 1.1 + ph) * 0.08; } if (tp) tp.userData.tick(t + ph, power); };
  root.userData.body = body; root.userData.mats = mats; return root;
}
