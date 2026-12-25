/* Splatypus arenas. Each one sets the light and sky, the shape of the ground, then places its pieces. */
"use strict";
const edgeV = (x, z) => Math.pow(Math.pow(Math.abs(x) / W.a, 4) + Math.pow(Math.abs(z) / W.b, 4), 0.25);
const hump = (x, z, cx, cz, r, h) => { const d = Math.hypot(x - cx, z - cz) / r; return d < 1 ? h * (1 - d * d) * (1 - d * d) : 0; };

const MAPS = [
  {
    id: "gorge", name: "Rusty Gorge", blurb: "Red rock, gum trees and a cool billabong", col: "#ff7a1a", a: 44, b: 38,
    theme: { sun: [0.55, 0.62, 0.42], sunC: ["#ffe0ae", 1.5], amb: ["#a9bfff", 0.52], gnd: ["#c2705a", 0.3], fog: ["#d9b4d8", 0.0085], fogS: "#ffcf9a", sky: ["#3a78dc", "#8fc4ff", "#ffdcc0"], drab: "#a398cf", cover: 0.5, clouds: 0.3, cloud: "#fff2ea" },
    build() {
      W.a = 44; W.b = 38;
      W.h = (x, z) => {
        const v = edgeV(x, z); let h = (nz2(x * 0.07 + 40, 0, z * 0.07 + 40) - 0.5) * 1.5 * smooth(0, 8, Math.hypot(x, z) - 11) + (nz2(x * 0.3, 5, z * 0.3) - 0.5) * 0.16;
        h -= 2.1 * smooth(8.5, 4.5, Math.hypot((x + 26) * 0.85, z + 18)); h += hump(x, z, 27, 22, 10, 1.6);
        if (v > 0.96) { const n = nz2(x * 0.13, 1, z * 0.13) * 0.09; h += smooth(0.98 + n, 1.05 + n, v) * 4.5 + smooth(1.1 + n, 1.16 + n, v) * 5 + smooth(1.24, 1.32 + n, v) * 5 - smooth(1.4, 1.7, v) * 6; } return h;
      };
      Kit.begin(11); Kit.rockCol = bands(["#d9602f", "#ee8a4a", "#bf4526", "#f0a566", "#a83a24"], 0.8);
      const sand = LC("#e8925a"), red = LC("#c9512e"), pale = LC("#f4b981"), wet = LC("#8a4a34"), C = new THREE.Color(), cliff = bands(["#d9602f", "#ee8a4a", "#bf4526", "#f0a566", "#a83a24"], 1.1);
      groundMesh(150, 150, (x, y, z, ny) => { C.copy(sand).lerp(red, smooth(0.42, 0.62, nz2(x * 0.11, 2, z * 0.11))).lerp(pale, smooth(0.6, 0.78, nz2(x * 0.2 + 9, 7, z * 0.2)) * 0.7); C.lerp(wet, smooth(-0.35, -0.9, y)); if (ny < 0.8) C.lerp(cliff(x, y, z, 0, 0), smooth(0.8, 0.62, ny)); return C; });
      W.water = -0.75; waterMesh(-26, -18, 24, 22, W.water, { deep: "#0b7f8c", shallow: "#38d3c2" });
      // the big red rock in the middle, with a ramp up each side
      Kit.rock(0, 0, 17, 4.6, 14, 0.2, 2, { y: -0.6, nav: true, boxy: true, k: 0.84, shape: { seg: 17, taper: 0.86, square: 0.5, rough: 0.3, layers: 4, flat: 1 } });
      Kit.ramp(10.6, 1.2, 4, 9, -0.1, 3.85, -Math.PI / 2 + 0.2, "wood"); Kit.ramp(-10.6, -1.2, 4, 9, -0.1, 3.85, Math.PI / 2 + 0.2, "wood");
      Kit.rock(1.5, -1, 4.2, 2.2, 3.6, 0.7, 5, { y: 3.5, nav: true, shape: { taper: 0.8, square: 0.5, flat: 1, layers: 2, rough: 0.3 } });
      // stone steps and a rope bridge, south east
      const st = (x, z, w, d, y, yaw = 0) => Kit.plat(x, z, w, d, W.h(x, z) - 0.6, y, yaw, "stone");
      st(22, 13, 7, 6, 1.35, 0.1); st(28, 15.5, 7.5, 7.5, 2.75, -0.1); st(33.5, 9.5, 7, 8, 4.1, 0.15); Kit.ramp(17.2, 11.6, 3.4, 5, W.h(17, 11.6) - 0.1, 1.35, Math.PI / 2 + 0.1, "stone");
      Kit.plat(33.8, 0, 2.6, 11.5, 3.85, 4.1, 0, "wood", { thin: 1 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -5 + i * 2.5; B.add(P.cyl(0.05, 0.05, 6), "#7a4e2e", T(33.8 + s * 1.25, 4.6, z, 0, 0, 0, 1, 1, 1)); if (i < 4) B.add(P.tube([[33.8 + s * 1.25, 5.05, z, 0.035], [33.8 + s * 1.25, 4.85, z + 1.25, 0.035], [33.8 + s * 1.25, 5.05, z + 2.5, 0.035]], 5, 4), "#d8b888", null); }
      // shed, tank and windmill, north east
      Kit.shed(29, -13.5, 9, 7, 3.55, 0); Kit.ramp(22.2, -14, 3, 8, W.h(22, -18), W.h(29, -13.5) + 3.85, 0, "wood"); Kit.tank(37, -23, 2.1, 2.8, 2.2); Kit.windmill(19, -28, 9.5);
      Kit.crate(24.5, -7.5, 1.35); Kit.crate(26, -7.9, 1.1); Kit.crate(25.1, -7.6, 1, W.h(24.5, -7.5) + 1.35); Kit.barrel(32.5, -7.6, "#ff5a4e"); Kit.barrel(33.5, -8, "#ffc93c"); Kit.ute(12, -21, 0.7);
      // billabong with a jetty
      Kit.plat(-19.5, -12.5, 2.8, 9, -0.9, 0.35, 0.9, "wood", { open: 1 }); Kit.gum(-34, -10, 1.35); Kit.gum(-20, -27, 1.2); Kit.gum(-35, -25, 1.1);
      // campsite and termite mounds, south west
      Kit.tent(-28, 14, 4.2, 5, 2.7, 0.6); Kit.tent(-20.5, 19.5, 3.8, 4.6, 2.5, -0.5, "#3cc7b4"); Kit.rock(-32, 24, 7, 3, 6, 0.4, 6, { nav: true, shape: { flat: 1, layers: 3 } }); Kit.rock(-26.5, 26.5, 5, 1.6, 5, 1, 4, { nav: true, shape: { flat: 1, layers: 2 } });
      for (const [x, z, s] of [[-13, 24, 1], [-9.5, 28, 1.25], [-6, 23.5, 0.85], [-14.5, 30, 0.8], [-2, 29, 1.05]]) Kit.termite(x, z, s);
      Kit.rock(9, 19, 5.5, 2.4, 5, 0.3, 7, { nav: true, shape: { flat: 1, layers: 3 } }); Kit.rock(-8, -17, 6, 2.6, 4.4, 0.5, 8, { nav: true, boxy: true, shape: { flat: 1, layers: 3 } }); Kit.rock(4, -26, 4.4, 3.4, 4, 0.2, 1);
      Kit.boab(13, 29.5, 1.15); Kit.boab(-38, 5, 1.1); Kit.gum(24, 29, 1.2); Kit.gum(6, -12.5, 1.05); Kit.gum(-17, 7, 1.15); Kit.gum(39, 20, 1.3); Kit.gum(17, 3.5, 0.95);
      Kit.fence(-6, -31, 9, -33); Kit.sign(-3.5, 14.5, 0.1, "Rusty Gorge");
      Kit.pad(-3, -10.5, 14); Kit.pad(16, 22, 16); Kit.pad(-30, 2, 15); Kit.pad(38, -14, 16);
      W.eskies.push({ x: -13.5, z: -5.5, yaw: 1.2 }, { x: 20, z: -20.5, yaw: -0.6 }, { x: 28, z: 16, y: 2.75, yaw: 2.6 }, { x: 0, z: 34, yaw: 3.1 });
      W.spawns.push([-38, -30], [38, 30], [-38, 30], [36, -31], [0, -34], [-40, 0], [40, 2], [6, 34]); W.start = [0, 20, 0]; W.start2 = [[-32, 8], [32, -4]];
      Kit.scatter(16, 5, 1.2, (x, z, r) => Kit.grassTree(x, z, 0.8 + r() * 0.5)); Kit.scatter(26, 6, 0.8, (x, z, r) => W.h(x, z) > -0.5 && Kit.bush(x, z, 0.7 + r() * 0.7, "#5a7d38", "#cfe070", pick([null, PAINT.pink, "#ffd23c", null], r)));
      Kit.rocksAround(26, 3, 7, 13); Kit.end(); farHills(["#c96a5a", "#e09a86"], 7, 46);
      W.flora = { tint: ["#5f8f2e", "#c9e35a"], fl: [["#ff4d6d", "#ffd23c", 0], ["#ffd23c", "#ff8a1a", 1], ["#ff3b45", "#3aa04a", 2], ["#c07bff", "#fff0a0", 0]] };
    },
  },
];

/* soft shapes on the horizon */
function farHills(cols, seed, h, flatTop = true) {
  const g = new Geo(), r = seeded(seed), C = new THREE.Color(), a = LC(cols[0]), b = LC(cols[1]);
  for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU + r() * 0.3, d = 130 + r() * 70, w = 34 + r() * 50, H = h * (0.35 + r() * 0.75); g.add(P.rock(1 + (i % 8), flatTop ? { seg: 6, taper: 0.75, layers: 4, square: 0.6 } : { seg: 7, taper: 0.15, layers: 1, square: 1, rough: 0.7 }), (x, y) => C.copy(a).lerp(b, clamp(y / h)), T(Math.cos(an) * d, -6, Math.sin(an) * d, 0, r() * 6, 0, w, H, w * 0.7)); }
  const m = g.mesh(MAT.plain, false); m.receiveShadow = false; W.group.add(m);
}
function plantArena(seed = 5) {
  const f = W.flora; if (!f) return; const t = V(), spot = (lo, hi, pad) => (r) => { const x = (r() * 2 - 1) * W.a * 1.02, z = (r() * 2 - 1) * W.b * 1.02; if (!W.inside(x, z, -0.5)) return null; const y = W.h(x, z); if (y < W.water + 0.12 || Kit.busy(x, z, pad)) return null; W.normal(x, z, t); return t.y < 0.82 ? null : [x, y, z, lerp(lo, hi, r())]; };
  growField(TUFTS.grass(...f.tint), f.n || 9500, seed, spot(0.32, 0.8, 0.05)); (f.fl || []).forEach((q, i) => growField(TUFTS.flower(q[0], q[1], f.stem, q[2]), 420, seed + 9 + i, spot(0.7, 1.35, 0.15), { lo: 0.35, hi: 0.75, dry: 0 }));
}
function loadArena(id) {
  const m = MAPS.find((q) => q.id === id) || MAPS[0]; W.clear(); W.map = m; setTheme(m.theme); m.build(); W.buildNav(); const s = Math.max(W.a, W.b) + 10; U.uDrabK.value = 1;
  PNT.reset(-s, -s, s * 2, (x, z) => { const k = W.cell(x, z); return k >= 0 && W.nav.ok[k] && W.h(x, z) > W.water; }); W.flood(W.start[0], W.start[1]);
  for (const q of W.spawns) { let bd = 1e9, bx = 0, bz = 0; for (let k = 0; k < W.nav.ok.length; k++) { if (W.nav.dist[k] > 1e8) continue; const x = (k % W.nav.w) - W.nav.a + 0.5, z = Math.floor(k / W.nav.w) - W.nav.b + 0.5, d = (x - q[0]) ** 2 + (z - q[1]) ** 2; if (d < bd) { bd = d; bx = x; bz = z; } } q[0] = bx; q[1] = bz; } plantArena(); return m;
}
