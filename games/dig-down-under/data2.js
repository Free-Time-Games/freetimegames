/* Dig Down Under: the long-term rewards. Ranks and skills, diggers, treasures, camp buildings, daily digs and extra jobs. */
"use strict";
/* ---------- every bonus in the game, and how to say it ---------- */
const pct = (t) => (v) => `${Math.round(v * 100)}% ${t}`, plus = (one, many) => (v) => `+${v} ${v === 1 ? one : many}`;
const STAT = {
  energy: pct("more energy"), speed: pct("faster digging"), turboRate: pct("faster turbo refill"), tank: plus("turbo boost", "turbo boosts"), hard: pct("easier hard rock"), shield: plus("shield a dig", "shields a dig"),
  coins: pct("more coins from gems"), magnet: pct("longer gem reach"), crate: pct("more coins from crates"), luck: pct("more treasure luck"), twin: pct("chance a gem counts twice"), bones: plus("bone hidden in each dig", "bones hidden in each dig"),
  xp: pct("faster level-ups"), start: pct("extra starting charge"), hint: plus("hint a dig", "hints a dig"), second: plus("second go a dig", "second goes a dig"), boss: pct("more boss damage"), cards: plus("level-up card to pick from", "level-up cards to pick from"),
  cell: pct("more from energy cells"), pts: pct("more rank points"), ticket: pct("more museum tickets"), pal: pct("faster buddy growth"), chance: plus("last chance a dig", "last chances a dig"),
};
/* ---------- ranks: right answers earn points, and each new rank gives a skill star ---------- */
const RANKS = ["Sandpit scout", "Pebble picker", "Rock hound", "Gem hunter", "Cave explorer", "Fossil finder", "Layer legend", "Stone whisperer", "Time traveller", "Heart keeper", "Dig master"];
const rankName = (n) => RANKS[Math.min(RANKS.length - 1, Math.floor(n / 5))], rankNeed = (n) => 60 + 14 * n, rankCoins = (n) => Math.round((150 + n * n * 45) / 50) * 50;
const BRANCH = { dig: ["Digger", "#ff8a3c"], loot: ["Treasure", "#14b8a0"], brain: ["Brain", "#7a5cff"] };
const SKILLS = [
  { id: "s1", br: "dig", name: "Lead foot", k: "speed", v: 0.03, max: 4, ic: "engine" }, { id: "s2", br: "dig", name: "Big battery", k: "energy", v: 0.05, max: 4, ic: "battery" }, { id: "s3", br: "dig", name: "Turbo pump", k: "turboRate", v: 0.12, max: 3, ic: "turbo" }, { id: "s4", br: "dig", name: "Rock breaker", k: "hard", v: 0.15, max: 3, ic: "drill" }, { id: "s5", br: "dig", name: "Tough skin", k: "shield", v: 1, max: 2, ic: "shell" }, { id: "s6", br: "dig", name: "Spare tank", k: "tank", v: 1, max: 2, ic: "turbo" },
  { id: "l1", br: "loot", name: "Sharp trader", k: "coins", v: 0.04, max: 4, ic: "coin" }, { id: "l2", br: "loot", name: "Long arms", k: "magnet", v: 0.1, max: 3, ic: "magnet" }, { id: "l3", br: "loot", name: "Crate expert", k: "crate", v: 0.2, max: 3, ic: "crate" }, { id: "l4", br: "loot", name: "Lucky nose", k: "luck", v: 0.15, max: 3, ic: "vault" }, { id: "l5", br: "loot", name: "Double scoop", k: "twin", v: 0.04, max: 3, ic: "polish" }, { id: "l6", br: "loot", name: "Bone sniffer", k: "bones", v: 1, max: 1, ic: "bone" },
  { id: "b1", br: "brain", name: "Fast learner", k: "xp", v: 0.06, max: 3, ic: "star" }, { id: "b2", br: "brain", name: "Bright spark", k: "start", v: 0.04, max: 3, ic: "quick" }, { id: "b3", br: "brain", name: "Good listener", k: "hint", v: 1, max: 2, ic: "hint" }, { id: "b4", br: "brain", name: "Boss brain", k: "boss", v: 0.2, max: 4, ic: "boss:0" }, { id: "b5", br: "brain", name: "Never give up", k: "second", v: 1, max: 2, ic: "second" }, { id: "b6", br: "brain", name: "Big ideas", k: "cards", v: 1, max: 1, ic: "pulse" },
]; { const n = {}; SKILLS.forEach((s) => { s.i = n[s.br] = (n[s.br] || 0) + 1; s.need = (s.i - 1) * 2; }); }

/* ---------- the garage. Metres dug in a digger earn it stars, and every star adds 1% to all your coins ---------- */
const RIGS = [
  { id: "rover", name: "Outback Rover", p: 0, rank: 1, d: "Trusty and tough. A great first digger.", s: {} },
  { id: "echidna", name: "Spike", p: 6000, rank: 3, d: "Beasties pop when they touch the spikes.", s: { spiky: 1 } },
  { id: "ute", name: "Rocket Ute", p: 30000, rank: 7, d: "Two extra turbo boosts and a faster refill.", s: { tank: 2, turboRate: 0.25 } },
  { id: "diver", name: "Deep Diver", p: 90000, rank: 11, gate: 2, d: "Carries 25% more energy.", s: { energy: 0.25 } },
  { id: "express", name: "Gem Express", p: 220000, rank: 16, gate: 2, d: "Gems are worth 25% more.", s: { coins: 0.25 } },
  { id: "croc", name: "Snapper", p: 500000, rank: 21, gate: 3, d: "Chews through hard rock and hits bosses 50% harder.", s: { hard: 0.6, boss: 0.5 } },
  { id: "saucer", name: "Star Saucer", p: 1200000, rank: 27, gate: 4, d: "Flies in caves, and pulls gems from twice as far.", s: { fly: 1, magnet: 1 } },
  { id: "frill", name: "Drake", p: 2500000, rank: 34, gate: 6, d: "Turbo lasts twice as long, and everything is 15% better.", s: { longTurbo: 1, speed: 0.15, energy: 0.15, coins: 0.15 } },
];
const rigById = Object.fromEntries(RIGS.map((r) => [r.id, r])), STARS = [500, 2000, 6000, 15000, 35000], starsOf = (m) => STARS.filter((x) => m >= x).length;

/* ---------- treasures: three in each layer, found in vaults and won from bosses. Doubles make them stronger, up to level 5 ---------- */
const RELICS = [
  ["billy", 0, "Never-empty billy", "energy", 0.03, "The tea inside is still warm. Nobody knows how."], ["pick", 0, "Golden pick", "speed", 0.02, "Gold is far too soft for a real pick, but it looks amazing."], ["cockatoo", 0, "Cocky the gold bird", "coins", 0.03, "If you listen closely, it's laughing at you."],
  ["compass", 1, "Opal compass", "luck", 0.06, "It points to treasure, not north."], ["lamp", 1, "Miner's lamp", "start", 0.02, "Coober Pedy miners would love a light this bright."], ["tooth", 1, "Dino tooth charm", "boss", 0.08, "It belonged to something with a very big smile."],
  ["bell", 2, "Shipwreck bell", "cell", 0.08, "Ding! It rings by itself when lunch is ready."], ["bottle", 2, "Message in a bottle", "pts", 0.04, "The note just says: 'Read the question twice.'"], ["shell", 2, "Pearl shell", "twin", 0.015, "Hold it to your ear and you can hear the ancient sea."],
  ["amber", 3, "Beetle in amber", "xp", 0.03, "This beetle has been having a nap for 100 million years."], ["frog", 3, "Jade frog", "magnet", 0.06, "Its tongue is invisible, but it's very, very long."], ["egg", 3, "Dino egg", "pal", 0.12, "It wobbles a bit when your buddy walks past."],
  ["trumpet", 4, "Crystal trumpet", "turboRate", 0.06, "Toot it and your turbo tank fills right up."], ["globe", 4, "Star globe", "coins", 0.04, "It shows the night sky from 380 million years ago."], ["musicbox", 4, "Singing crystal box", "crate", 0.12, "It hums your favourite song before you've told it."],
  ["moon", 5, "Moonstone lamp", "energy", 0.04, "The Moon was closer to Earth back then, and looked bigger."], ["spiral", 5, "Spiral stone", "pts", 0.04, "Look at it for a while and you feel cleverer."], ["hourglass", 5, "Time sand", "start", 0.03, "Every grain is older than any animal with bones."],
  ["ring", 6, "Fire opal ring", "coins", 0.05, "It's never cold, even in the snow."], ["dragonegg", 6, "Lava egg", "boss", 0.1, "Please don't sit on it."], ["lava", 6, "Real lava lamp", "speed", 0.03, "It has never been switched off, because nobody can find the switch."],
].map(([id, L, name, k, v, f]) => ({ id, L, name, k, v, f }));
const BOSSN = 7; for (let i = 0; i < BOSSN; i++) RELICS.push({ id: "boss" + i, L: i, boss: i, k: "coins", v: 0.01 });
const relById = Object.fromEntries(RELICS.map((r) => [r.id, r]));

/* ---------- things to build at camp. They cost gems from your gem bag ---------- */
const BUILDS = [
  { id: "fountain", name: "Gem fountain", k: "coins", v: 0.04, p: 100, at: [7.4, 0.6, 0.8] }, { id: "garden", name: "Veggie patch", k: "start", v: 0.03, p: 150, at: [11.8, 2.6, 0.72] }, { id: "play", name: "Buddy playground", k: "pal", v: 0.2, p: 220, at: [-9.6, 1.2, 0.8] }, { id: "depot", name: "Power depot", k: "energy", v: 0.05, p: 300, at: [-14.2, -3.6, 0.95] },
  { id: "chooks", name: "Chook house", k: "ticket", v: 0.15, p: 400, at: [-13.4, 3.4, 0.75] }, { id: "library", name: "Treehouse library", k: "pts", v: 0.06, p: 550, at: [-14.8, -10.5, 1.15] }, { id: "tower", name: "Star tower", k: "luck", v: 0.12, p: 750, at: [15.6, -5.6, 0.95] }, { id: "statue", name: "Statue of Kip", k: "boss", v: 0.1, p: 1000, at: [4.1, -3.8, 0.7] },
]; BUILDS.forEach((b) => (b.cost = [b.p, Math.round((b.p * 2.4) / 10) * 10, b.p * 5]));

/* ---------- the daily dig: the same for everyone each day ---------- */
const TWISTS = [
  { id: "rush", name: "Gold rush", d: "Gems are worth 60% more", c: "#ffc93c", s: { coins: 0.6 } }, { id: "float", name: "Floaty Friday feeling", d: "Fly through every cave", c: "#8ff5ff", s: { fly: 1, speed: 0.1 } }, { id: "giant", name: "Giant digger", d: "You're enormous all day", c: "#ff8a3c", s: { giant: 1 } }, { id: "turbo", name: "Turbo day", d: "Turbo refills four times faster", c: "#ff4fa3", s: { turboRate: 3, tank: 1 } },
  { id: "dark", name: "Lights out", d: "It's pitch black, but gems are worth double", c: "#8b7bff", s: { coins: 1, dark: 1 } }, { id: "party", name: "Beastie party", d: "Twice the beasties, and they pay triple", c: "#ff5a5f", s: { party: 1 } }, { id: "magnet", name: "Magnet madness", d: "Gems fly in from everywhere", c: "#4a90ff", s: { magnet: 2.4 } }, { id: "bones", name: "Bone bonanza", d: "Two extra bones are hiding", c: "#e8d2a0", s: { bones: 2 } },
]; TWISTS[1].name = "Zero gravity";

/* ---------- more jobs for the new things ---------- */
{ const has = (o) => Object.keys(o).length, sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), J = [
  [8, { id: "vault1", t: "Open a treasure vault", r: 150, c: (r) => r.vaults >= 1 }], [10, { id: "rank3", t: "Reach rank 3", r: 150, c: (r, s) => s.rank >= 3 }], [11, { id: "sk1", t: "Learn a skill with a skill star", r: 120, c: (r, s) => sum(s.skills) >= 1 }], [14, { id: "bs1", t: "Beat Big Bazza the beetle king", r: 700, c: (r, s) => s.boss[0] >= 1 }], [15, { id: "bld1", t: "Build something at camp", r: 300, c: (r, s) => has(s.build) >= 1 }],
  [18, { id: "rel3", t: "Collect 3 treasures", r: 900, c: (r, s) => has(s.rel) >= 3 }], [19, { id: "rig2", t: "Buy a new digger", r: 900, c: (r, s) => has(s.rigs) >= 2 }], [21, { id: "bs2", t: "Beat Duchess Dazzle", r: 2500, c: (r, s) => s.boss[1] >= 1 }], [23, { id: "bud5", t: "Grow a buddy to level 5", r: 2600, c: (r, s) => Object.values(s.bxp).some((x) => budLevel(x) >= 5) }], [25, { id: "day3", t: "Do the daily dig on 3 days", r: 4000, c: (r, s) => s.days >= 3 }], [27, { id: "vault3", t: "Win a gold vault", r: 6000, c: (r) => r.goldV >= 1 }],
  [30, { id: "bs3", t: "Beat Captain Inky", r: 11000, c: (r, s) => s.boss[2] >= 1 }], [32, { id: "rank15", t: "Reach rank 15", r: 15000, c: (r, s) => s.rank >= 15 }], [34, { id: "rel10", t: "Collect 10 treasures", r: 25000, c: (r, s) => has(s.rel) >= 10 }], [36, { id: "bs4", t: "Beat King Wriggles", r: 34000, c: (r, s) => s.boss[3] >= 1 }], [38, { id: "ch3", t: "Beat a boss on challenge 3", r: 45000, c: (r) => r.bossCh >= 3 }], [40, { id: "bldA", t: "Build all 8 camp buildings", r: 60000, c: (r, s) => has(s.build) >= 8 }], [42, { id: "bs5", t: "Beat Clawdia", r: 90000, c: (r, s) => s.boss[4] >= 1 }], [44, { id: "rank30", t: "Reach rank 30", r: 120000, c: (r, s) => s.rank >= 30 }], [46, { id: "bs6", t: "Beat Boulder Bob", r: 180000, c: (r, s) => s.boss[5] >= 1 }], [48, { id: "rig8", t: "Fill the garage with all 8 diggers", r: 300000, c: (r, s) => has(s.rigs) >= 8 }], [50, { id: "bs7", t: "Beat Moltara the magma dragon", r: 450000, c: (r, s) => s.boss[6] >= 1 }], [54, { id: "relA", t: "Find all 28 treasures", r: 600000, c: (r, s) => has(s.rel) >= 28 }], [56, { id: "bs5x", t: "Beat every boss 5 times", r: 900000, c: (r, s) => [0, 1, 2, 3, 4, 5, 6].every((i) => s.boss[i] >= 5) }],
  ]; for (const [i, j] of J) { const x = 7 * Math.pow(j.r, 0.93), k = Math.pow(10, Math.floor(Math.log10(x)) - 1); j.r = Math.round(x / k) * k; JOBS.splice(Math.min(i, JOBS.length), 0, j); } }
/* ---------- buddies grow as you answer questions together ---------- */
const BUDX = [0, 8, 20, 38, 62, 92, 130, 180, 240, 310], budLevel = (x) => { let l = 1; for (let i = 1; i < BUDX.length; i++) if ((x || 0) >= BUDX[i]) l = i + 1; return l; };
