/* Makes a QR code as an SVG. Text up to 106 characters (byte mode, medium error correction, QR versions 1 to 6). */
window.CKQR = function (text) {
  const bytes = [...new TextEncoder().encode(text)];
  // [data codewords, error codewords per block, blocks] for versions 1 to 6 at level M
  const V = [[16, 10, 1], [28, 16, 1], [44, 26, 1], [64, 18, 2], [86, 24, 2], [108, 16, 4]];
  const ver = V.findIndex((v) => bytes.length + 2 <= v[0]) + 1;
  if (!ver) return "";
  const [nData, nEc, nBlk] = V[ver - 1], size = 17 + ver * 4;
  // the data, as bits: mode 0100, length, bytes, then padding
  let bits = "0100" + bytes.length.toString(2).padStart(8, "0") + bytes.map((b) => b.toString(2).padStart(8, "0")).join("");
  bits = (bits + "0000").slice(0, nData * 8); bits += "0".repeat((8 - (bits.length % 8)) % 8);
  const data = bits.match(/.{8}/g).map((b) => parseInt(b, 2));
  for (let i = 0; data.length < nData; i++) data.push(i % 2 ? 0x11 : 0xec);
  // Reed-Solomon error correction
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
  const gen = new Array(nEc - 1).fill(0).concat(1);
  for (let i = 0, root = 1; i < nEc; i++, root = mul(root, 2)) for (let j = 0; j < nEc; j++) { gen[j] = mul(gen[j], root); if (j + 1 < nEc) gen[j] ^= gen[j + 1]; }
  const ecOf = (blk) => { const r = new Array(nEc).fill(0); for (const b of blk) { const f = b ^ r.shift(); r.push(0); gen.forEach((g, i) => (r[i] ^= mul(g, f))); } return r; };
  const per = nData / nBlk, blocks = Array.from({ length: nBlk }, (_, i) => data.slice(i * per, (i + 1) * per)), ecs = blocks.map(ecOf), out = [];
  for (let i = 0; i < per; i++) blocks.forEach((b) => out.push(b[i]));
  for (let i = 0; i < nEc; i++) ecs.forEach((b) => out.push(b[i]));
  // the grid
  const m = Array.from({ length: size }, () => new Array(size).fill(null)), set = (x, y, v) => { if (x >= 0 && y >= 0 && x < size && y < size) m[y][x] = v; };
  const finder = (cx, cy) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); } };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  if (ver > 1) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(size - 7 + x, size - 7 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < size - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
  // format: level M (00) and mask 0 (000), with its error correction, always comes to this
  const fmt = 0b101010000010010, f = (i) => ((fmt >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) set(8, i, f(i));
  set(8, 7, f(6)); set(8, 8, f(7)); set(7, 8, f(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, f(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, f(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, f(i));
  set(8, size - 8, true);
  // fill in the data in a zigzag, with mask 0 applied
  let k = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - v : v;
      if (m[y][x] !== null) continue;
      const bit = k < out.length * 8 ? (out[k >>> 3] >>> (7 - (k & 7))) & 1 : 0; k++;
      m[y][x] = (bit === 1) !== ((x + y) % 2 === 0);
    }
  }
  let d = "";
  m.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg viewBox="0 0 ${size + 8} ${size + 8}" role="img" aria-label="QR code to join the session" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size + 8}v${size + 8}H0z"/><path fill="#0f1530" d="${d}"/></svg>`;
};
