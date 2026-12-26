/* Camp Prankster's map, copied from games/camp-prankster.html so the art studio can render it. If the map there changes, copy it here again and re-render camp-prankster/m*. */
window.CAMPMAP = (() => {
/* ================= MAP: Camp Kookaburra at night ================= */
const MW = 96, MH = 64, P = 40; // map size in tiles, prerender pixels per tile
const grid = new Array(MW * MH).fill("#");
const at = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH ? "#" : grid[y * MW + x]);
const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < MW && y < MH) grid[y * MW + x] = c; };
const fill = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c); };
const fillIf = (x, y, w, h, c, only) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (only.includes(at(i, j))) set(i, j, c); };
const doorOf = {};
const BUILDINGS = {};
function building(id, name, x, y, w, h, floor, doors) {
  fill(x, y, w, h, "W"); fill(x + 1, y + 1, w - 2, h - 2, floor);
  BUILDINGS[id] = { id, name, x, y, w, h, doors: [], floor };
  for (const [dx, dy, len, dir] of doors) for (let i = 0; i < len; i++) {
    const px = dir === "h" ? dx + i : dx, py = dir === "h" ? dy : dy + i;
    set(px, py, "D"); doorOf[px + "," + py] = id; BUILDINGS[id].doors.push([px, py, dir]);
  }
}
// Laid out like a classic spaceship-mystery map: a big hub at the top (the Campfire, with the bell),
// a west wing (two cabins with the Pump House between them, Lookout Hut, First Aid, Generator Shed),
// an east wing (Sports Shed, Chook Pen, the Jetty out on the lake, Craft Hut), and the Gear Shed,
// Camp Office and Radio Hut down the middle. Bush paths join everything.
const FIRE = { x: 47.5, y: 11.5 }, CHOOK = { x: 67.5, y: 20, rx: 2.4, ry: 2.2 };
// paths first (buildings are drawn over them, so doors cut through)
fill(21, 9, 17, 3, "=");   // west path: Cabin A to the Campfire
fill(23, 12, 3, 43, "=");  // west trunk, down past the Pump House to Cabin B
fill(13, 30, 10, 3, "=");  // to the Pump House
fill(26, 30, 1, 3, "=");   // to the Lookout Hut
fill(21, 51, 21, 3, "=");  // south-west path: Cabin B to the Gear Shed
fill(32, 12, 3, 3, "=");   // First Aid
fill(34, 49, 3, 2, "=");   // Generator Shed
fill(46, 21, 3, 23, "=");  // south trunk: Campfire to the Gear Shed
fill(49, 31, 5, 3, "=");   // Camp Office
fill(58, 9, 21, 3, "=");   // east path: Campfire to the Sports Shed and east trunk
fill(76, 12, 3, 42, "=");  // east trunk
fill(57, 51, 19, 3, "=");  // south-east path: Gear Shed to the Radio Hut and east trunk
fill(64, 54, 3, 1, "=");   // Radio Hut
fill(73, 18, 3, 3, "=");   // Chook Pen gate
// the Campfire clearing (an octagon of grass with a dirt circle round the fire)
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
  const dx = x + 0.5 - FIRE.x, dy = y + 0.5 - FIRE.y;
  if (Math.abs(dx) <= 10.5 && Math.abs(dy) <= 9.5 && Math.abs(dx) + Math.abs(dy) <= 15) set(x, y, Math.hypot(dx, dy) < 5.6 ? "s" : ".");
}
// the lake and jetty
fill(81, 16, 15, 32, "~");
fill(79, 30, 3, 3, "=");
fill(82, 29, 11, 5, "j"); fill(89, 24, 4, 14, "j");
// the Chook Pen: a fenced yard with a gate on the east side
fill(62, 14, 11, 11, "F"); fill(63, 15, 9, 9, "."); fill(72, 18, 1, 3, ".");
// huts
building("cabinA", "Cabin A", 6, 3, 16, 14, "f", [[21, 9, 3, "v"]]);
building("pump", "Pump House", 1, 22, 13, 20, "k", [[13, 30, 3, "v"]]);
building("lookout", "Lookout Hut", 27, 26, 8, 10, "f", [[27, 30, 3, "v"]]);
building("cabinB", "Cabin B", 6, 46, 16, 14, "f", [[21, 51, 3, "v"]]);
building("aid", "First Aid", 29, 15, 11, 10, "k", [[32, 15, 3, "h"]]);
building("gen", "Generator Shed", 29, 38, 11, 11, "c", [[34, 48, 3, "h"]]);
building("gear", "Gear Shed", 41, 44, 16, 18, "c", [[46, 44, 3, "h"], [41, 51, 3, "v"], [56, 51, 3, "v"]]);
building("office", "Camp Office", 54, 28, 11, 10, "f", [[54, 31, 3, "v"]]);
building("sports", "Sports Shed", 63, 1, 13, 8, "f", [[68, 8, 3, "h"]]);
building("craft", "Craft Hut", 63, 38, 13, 12, "f", [[75, 42, 3, "v"]]);
building("radio", "Radio Hut", 59, 55, 13, 8, "f", [[64, 55, 3, "h"]]);
// furniture that blocks walking (but not sight)
const FURN = [];
const furn = (x, y, w, h, kind) => { fill(x, y, w, h, "o"); FURN.push({ x, y, w, h, kind }); };
furn(7, 4, 2, 3, "bunk"); furn(7, 9, 2, 3, "bunk"); furn(7, 13, 2, 3, "bunk"); furn(12, 4, 3, 2, "bunkh"); furn(16, 4, 3, 2, "bunkh");
furn(7, 47, 2, 3, "bunk"); furn(7, 52, 2, 3, "bunk"); furn(12, 57, 3, 2, "bunkh"); furn(16, 57, 3, 2, "bunkh");
furn(28, 27, 6, 1, "desk");
furn(36, 16, 3, 2, "cot"); furn(36, 21, 3, 2, "cot");
furn(31, 39, 4, 3, "generator");
furn(47, 11, 1, 1, "fire");
furn(43, 46, 2, 2, "crate"); furn(43, 56, 2, 2, "crate"); furn(51, 57, 3, 2, "crate"); furn(54, 45, 2, 1, "locker");
furn(58, 32, 3, 2, "maptable"); furn(60, 29, 4, 1, "desk");
furn(69, 2, 5, 1, "rack");
furn(64, 15, 2, 2, "coop");
furn(66, 41, 4, 2, "craft"); furn(66, 45, 4, 2, "craft");
furn(60, 61, 11, 1, "desk");
const TANK = { x: 7, y: 31.5, r: 2.6 };
for (let y = 27; y < 37; y++) for (let x = 3; x < 12; x++) if (Math.hypot(x + 0.5 - TANK.x, y + 0.5 - TANK.y) < TANK.r) set(x, y, "o");
FURN.push({ x: 4, y: 29, w: 6, h: 6, kind: "tank" });
// a few trees round the edge of the Campfire clearing
for (const [x, y] of [[39, 5], [55, 5], [38, 13], [57, 13], [41, 19], [54, 19]]) if (".s".includes(at(x, y))) set(x, y, "T");

const BURROWS = {
  b_cabinA: { x: 19.5, y: 14.5, net: ["b_pump", "b_cabinB"] }, b_pump: { x: 10.5, y: 38.5, net: ["b_cabinA", "b_cabinB"] }, b_cabinB: { x: 19.5, y: 49, net: ["b_cabinA", "b_pump"] },
  b_aid: { x: 33.5, y: 22.5, net: ["b_look", "b_gen"] }, b_look: { x: 29.5, y: 33.5, net: ["b_aid", "b_gen"] }, b_gen: { x: 32.5, y: 46.5, net: ["b_aid", "b_look"] },
  b_fire: { x: 40.5, y: 7.5, net: ["b_office", "b_east"] }, b_office: { x: 55.5, y: 35.5, net: ["b_fire", "b_east"] }, b_east: { x: 70.5, y: 10.5, net: ["b_fire", "b_office"] },
  b_sports: { x: 73.5, y: 6.5, net: ["b_jetty"] }, b_jetty: { x: 90.5, y: 26.5, net: ["b_sports", "b_craft"] }, b_craft: { x: 64.5, y: 47.5, net: ["b_jetty"] }
};
const CAMS = [
  { name: "Cabin path", x: 29.5, y: 10.5 }, { name: "West path", x: 24.5, y: 40.5 },
  { name: "Office path", x: 51.5, y: 32.5 }, { name: "Jetty path", x: 77.5, y: 31.5 }
];
return { grid, at, MW, MH, BUILDINGS, FURN, FIRE, CHOOK, TANK, BURROWS, CAMS, doorOf };
})();
