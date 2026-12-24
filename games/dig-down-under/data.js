/* Dig Down Under: everything you can find, buy and earn. One metre in the game is one world unit. */
"use strict";

/* ---------- the seven layers, from young rock to old rock ---------- */
// soil: main and second soil colours, rock: boulder colour, back: tunnel wall, amb: light level, hard: drill power needed for full speed
const LAYERS = [
  { id: "red", name: "Red Dirt", era: "Ice Age", when: "40,000 to 2 million years ago", depth: 170, hard: 1, soil: ["#c4572c", "#a8431f"], band: "#e08a4a", rock: "#7d5a50", back: "#4a1f1a", glow: "#ffb36b", amb: 0.62, spike: "#8d6b3f", minerals: ["ironstone", "quartz", "malachite", "gold"], caves: 0.5, beasts: ["beetle"], song: [0, 3, 5, 7, 10], root: 98,
    say: "Giant marsupials once walked right above us!" },
  { id: "opal", name: "Opal Country", era: "Cretaceous", when: "95 to 113 million years ago", depth: 190, hard: 2, soil: ["#e2bd86", "#cf9c66"], band: "#f7e3bd", rock: "#9c7f8f", back: "#5b3b46", glow: "#ffe0a0", amb: 0.56, spike: "#d9c3a0", minerals: ["gypsum", "potch", "whiteopal", "blackopal"], caves: 0.7, beasts: ["beetle", "moth"], song: [0, 2, 4, 7, 9], root: 110,
    say: "Dinosaurs! And opals that shine like rainbows." },
  { id: "sea", name: "Sunken Sea", era: "Cretaceous sea", when: "about 110 million years ago", depth: 210, hard: 3, soil: ["#3f8f9c", "#2f7388"], band: "#8fd4cf", rock: "#3d5575", back: "#123848", glow: "#8ff5ff", amb: 0.5, spike: "#ff7fa3", minerals: ["calcite", "aquamarine", "seaopal", "pearl"], caves: 0.9, beasts: ["jelly", "beetle"], song: [0, 2, 3, 7, 8], root: 92.5,
    say: "The outback used to be a sea full of monsters!" },
  { id: "fern", name: "Fern Caverns", era: "Triassic and Jurassic", when: "165 to 250 million years ago", depth: 230, hard: 4, soil: ["#4f7a45", "#3b6140"], band: "#8fae57", rock: "#5a4c3d", back: "#173022", glow: "#b6ff8a", amb: 0.46, spike: "#7a4fc9", minerals: ["jet", "jade", "amber", "emerald"], caves: 1.1, beasts: ["moth", "worm"], song: [0, 3, 5, 6, 10], root: 82.4,
    say: "These rocks were once steamy fern forests." },
  { id: "reef", name: "Crystal Reef", era: "Devonian", when: "about 380 million years ago", depth: 250, hard: 5, soil: ["#8257b8", "#66429c"], band: "#c79af0", rock: "#3e3468", back: "#28184a", glow: "#e3a6ff", amb: 0.44, spike: "#6ff0ff", minerals: ["amethyst", "fluorite", "topaz", "sapphire"], caves: 1, beasts: ["jelly", "worm"], song: [0, 2, 4, 6, 9], root: 87.3,
    say: "This was a coral reef before there were any dinosaurs." },
  { id: "first", name: "First Life", era: "Ediacaran", when: "about 555 million years ago", depth: 270, hard: 6, soil: ["#5f6f86", "#4a586f"], band: "#a9b7c9", rock: "#2f3546", back: "#1a2030", glow: "#cfe3ff", amb: 0.4, spike: "#ffd166", minerals: ["pyrite", "tigereye", "moonstone", "zircon"], caves: 0.9, beasts: ["worm", "moth"], song: [0, 2, 5, 7, 9], root: 73.4,
    say: "Some of the very first animals on Earth lived here." },
  { id: "magma", name: "Magma Deep", era: "Molten rock", when: "too hot for fossils", depth: 1e9, hard: 7, soil: ["#7a3438", "#54242f"], band: "#e0602c", rock: "#2b2430", back: "#8a1f10", glow: "#ff8a3c", amb: 0.64, spike: "#ff5a1f", minerals: ["obsidian", "garnet", "ruby", "pinkdiamond"], caves: 1, beasts: ["ember", "worm"], song: [0, 1, 5, 7, 8], root: 65.4,
    say: "No fossils here: it's hot enough to melt rock. Find the Heart Shards!" },
];
{ let y = 0; for (const L of LAYERS) { L.top = y; y += L.depth; L.bot = y; } LAYERS.forEach((L, i) => (L.i = i)); }
const layerAt = (d) => { for (let i = 0; i < LAYERS.length; i++) if (d < LAYERS[i].bot) return i; return LAYERS.length - 1; };

/* ---------- minerals: v = coins each, w = how common, shape = which model ---------- */
const MIN = {
  ironstone:   { n: "Ironstone", v: 4, w: 10, c: "#b5533c", shape: "nugget", f: "Iron makes the outback red. When iron meets air and water it rusts, just like an old ute." },
  quartz:      { n: "Quartz", v: 6, w: 7, c: "#f4f1ff", shape: "crystal", f: "One of the most common minerals on Earth. Most sand is made of tiny bits of quartz." },
  malachite:   { n: "Malachite", v: 10, w: 4, c: "#23c48e", shape: "nugget", f: "A bright green stone with copper in it. People once crushed it to make green paint." },
  gold:        { n: "Gold", v: 26, w: 1.4, c: "#ffc62e", shape: "nugget", f: "Gold never rusts. The gold rushes of the 1850s brought people to Australia from all over the world." },
  gypsum:      { n: "Gypsum", v: 7, w: 10, c: "#ffe9cf", shape: "blade", f: "So soft you can scratch it with a fingernail. It's used to make plaster walls." },
  potch:       { n: "Potch opal", v: 11, w: 7, c: "#a9b4c9", shape: "opal", f: "Opal without the rainbow flashes. Miners often find it just before they find the good stuff." },
  whiteopal:   { n: "White opal", v: 18, w: 4, c: "#e9f6ff", shape: "opal", fire: 1, f: "Coober Pedy in South Australia is famous for white opal. It's so hot there that many people live underground." },
  blackopal:   { n: "Black opal", v: 46, w: 1.3, c: "#2c3a78", shape: "opal", fire: 1, f: "Lightning Ridge in New South Wales is the best-known place in the world for black opal." },
  calcite:     { n: "Calcite", v: 12, w: 10, c: "#fff3d9", shape: "cube", f: "Sea shells are made from it. Look through a clear piece and you'll see everything twice." },
  aquamarine:  { n: "Aquamarine", v: 19, w: 7, c: "#58e0f0", shape: "crystal", f: "Its name means 'water of the sea' in Latin." },
  seaopal:     { n: "Opal shell", v: 31, w: 4, c: "#ff9fd0", shape: "shell", fire: 1, f: "When a buried shell dissolved, opal sometimes filled the gap and made a perfect rainbow copy." },
  pearl:       { n: "Pearl", v: 78, w: 1.3, c: "#fff6fb", shape: "ball", f: "Pearls grow inside shellfish. Broome in Western Australia is famous for them." },
  jet:         { n: "Jet", v: 20, w: 10, c: "#3b3f52", shape: "nugget", f: "A shiny black stone made from squashed ancient wood." },
  jade:        { n: "Jade", v: 32, w: 7, c: "#41c878", shape: "ball", f: "Very tough stone. There's a huge jade field near Cowell in South Australia." },
  amber:       { n: "Amber", v: 52, w: 4, c: "#ff9d2e", shape: "opal", f: "Tree sap that turned to stone. Sometimes it has an insect trapped inside." },
  emerald:     { n: "Emerald", v: 130, w: 1.3, c: "#11d86b", shape: "hex", f: "Green gems that belong to the same family as aquamarine." },
  amethyst:    { n: "Amethyst", v: 34, w: 10, c: "#b45cff", shape: "crystal", f: "Purple quartz. A tiny bit of iron gives it the colour." },
  fluorite:    { n: "Fluorite", v: 54, w: 7, c: "#46e6c8", shape: "cube", f: "Some fluorite glows under ultraviolet light. That's where the word 'fluorescent' comes from." },
  topaz:       { n: "Topaz", v: 88, w: 4, c: "#ffb648", shape: "hex", f: "Killiecrankie on Flinders Island, Tasmania, is known for its clear topaz." },
  sapphire:    { n: "Sapphire", v: 220, w: 1.3, c: "#2f6bff", shape: "octa", f: "Queensland's gemfields have a town named Sapphire and another named Emerald." },
  pyrite:      { n: "Fool's gold", v: 58, w: 10, c: "#e6cf6a", shape: "cube", f: "Pyrite looks like gold but isn't. It grows in neat cubes and can make sparks." },
  tigereye:    { n: "Tiger iron", v: 93, w: 7, c: "#c98216", shape: "ball", f: "A stripy stone from the Pilbara in Western Australia. The rocks there are some of the oldest on Earth." },
  moonstone:   { n: "Moonstone", v: 150, w: 4, c: "#bcd8ff", shape: "opal", fire: 1, f: "Thin layers inside the stone scatter light, so it glows like the Moon." },
  zircon:   { n: "Zircon", v: 375, w: 1.3, c: "#8f7bff", shape: "octa", f: "Zircon crystals from Jack Hills in Western Australia are up to 4.4 billion years old. Nothing older from Earth has been found." },
  obsidian:    { n: "Obsidian", v: 100, w: 10, c: "#4a3d63", shape: "blade", f: "Glass made by volcanoes. It forms when lava cools very quickly." },
  garnet:      { n: "Garnet", v: 160, w: 7, c: "#e0264f", shape: "octa", f: "Deep red gems that are also used to make sandpaper." },
  ruby:        { n: "Ruby", v: 260, w: 4, c: "#ff2f5e", shape: "hex", f: "Rubies and sapphires are the same mineral. Tiny bits of chromium make rubies red." },
  pinkdiamond: { n: "Pink diamond", v: 650, w: 1.3, c: "#ff9fe0", shape: "octa", f: "Most of the world's pink diamonds came from the Argyle mine in Western Australia, which closed in 2020." },
};
LAYERS.forEach((L) => L.minerals.forEach((m) => { MIN[m].id = m; MIN[m].layer = L.i; }));

/* ---------- ancient creatures: n = bones to find, body = see models.js, perk = how it helps as a buddy ---------- */
const CRE = [
  { id: "diprotodon", L: 0, n: 3, name: "Diprotodon", say: "die-PRO-toe-don", kind: "Giant wombat cousin", size: "3 metres long", nick: "Dippy", f: "The biggest marsupial that ever lived. It weighed more than a ute and ate plants all day.", perk: "Big belly", pd: "Carries 12% more energy", s: { energy: 0.12 } },
  { id: "thylacoleo", L: 0, n: 3, name: "Thylacoleo", say: "thigh-la-co-LEE-oh", kind: "Marsupial lion", size: "1.5 metres long", nick: "Leo", f: "It had one of the strongest bites of any mammal for its size, and a big claw on each thumb.", perk: "Pounce", pd: "Scares off a nearby beastie every 6 seconds", s: { pounce: 6 } },
  { id: "procoptodon", L: 0, n: 3, name: "Procoptodon", say: "pro-COP-toe-don", kind: "Giant kangaroo", size: "2 metres tall", nick: "Boomer", f: "A huge short-faced kangaroo with one big toe on each back foot. It may have walked more than it hopped.", perk: "Super spring", pd: "Turbo refills 25% faster", s: { turboRate: 0.25 } },
  { id: "australovenator", L: 1, n: 4, name: "Australovenator", say: "oss-tra-low-ven-AH-tor", kind: "Meat-eating dinosaur", size: "6 metres long", nick: "Banjo", f: "Found near Winton in Queensland and nicknamed Banjo. It was a fast hunter with huge hand claws.", perk: "Quick claws", pd: "Dig 8% faster", s: { speed: 0.08 } },
  { id: "muttaburrasaurus", L: 1, n: 4, name: "Muttaburrasaurus", say: "mutt-a-burr-a-SAW-rus", kind: "Plant-eating dinosaur", size: "8 metres long", nick: "Mutta", f: "Named after the Queensland town of Muttaburra. The bump on its nose may have helped it make loud calls.", perk: "Loud honk", pd: "Honks every 7 seconds and pulls in nearby gems", s: { honk: 7 } },
  { id: "kunbarrasaurus", L: 1, n: 4, name: "Kunbarrasaurus", say: "kun-BAH-ra-saw-rus", kind: "Armoured dinosaur", size: "3 metres long", nick: "Shields", f: "Covered in bony armour. Scientists even found its last meal: ferns, fruit and seeds.", perk: "Armour", pd: "Blocks 2 bumps on every dig", s: { shield: 2 } },
  { id: "kronosaurus", L: 2, n: 4, name: "Kronosaurus", say: "crow-no-SAW-rus", kind: "Giant sea reptile", size: "10 metres long", nick: "Kronk", f: "The top hunter in Queensland's ancient sea, with a head longer than a grown-up is tall.", perk: "Rock muncher", pd: "Hard rock slows you down much less", s: { hard: 0.5 } },
  { id: "platypterygius", L: 2, n: 4, name: "Platypterygius", say: "plat-ip-ter-IH-jee-us", kind: "Ichthyosaur", size: "7 metres long", nick: "Platy", f: "It looked like a dolphin but was a reptile. It gave birth to live babies in the sea.", perk: "Sharp eyes", pd: "Points the way to crates", s: { crateSense: 1 } },
  { id: "umoonasaurus", L: 2, n: 4, name: "Umoonasaurus", say: "oo-MOO-na-saw-rus", kind: "Plesiosaur", size: "2.5 metres long", nick: "Eric", f: "The most famous one, nicknamed Eric, was found at Coober Pedy with bones that had turned to opal.", perk: "Opal glow", pd: "Gems are worth 15% more", s: { coins: 0.15 } },
  { id: "rhoetosaurus", L: 3, n: 5, name: "Rhoetosaurus", say: "REE-toe-saw-rus", kind: "Long-necked dinosaur", size: "15 metres long", nick: "Stretch", f: "A giant plant eater from the Jurassic. It was found on a farm near Roma, Queensland, in 1924.", perk: "Long reach", pd: "Pick up gems from 40% further away", s: { magnet: 0.4 } },
  { id: "siderops", L: 3, n: 5, name: "Siderops", say: "SIGH-der-ops", kind: "Giant amphibian", size: "2.5 metres long", nick: "Gulp", f: "Like a giant salamander with a wide, flat head and a mouth full of teeth. It hid in rivers and grabbed fish.", perk: "Big gulp", pd: "Zooms off to fetch gems for you", s: { fetch: 1 } },
  { id: "kalisuchus", L: 3, n: 5, name: "Kalisuchus", say: "kal-ee-SOO-kus", kind: "Croc-like reptile", size: "3 metres long", nick: "Snap", f: "It lived in Queensland before the first dinosaurs. Its bones were found in lots of tiny broken pieces.", perk: "Bone nose", pd: "One extra bone hides in every dig", s: { bones: 1 } },
  { id: "gogonasus", L: 4, n: 5, name: "Gogonasus", say: "go-go-NAY-sus", kind: "Lobe-finned fish", size: "40 centimetres long", nick: "Gogo", f: "A fish from Gogo in Western Australia. The bones in its fins are a bit like the bones in your arm.", perk: "Deep breath", pd: "One more last chance on every dig", s: { chance: 1 } },
  { id: "eastmanosteus", L: 4, n: 5, name: "Eastmanosteus", say: "east-man-OSS-tee-us", kind: "Armoured fish", size: "Up to 3 metres long", nick: "Chomp", f: "It had bony armour on its head, and sharp plates of bone where we have teeth.", perk: "Crate cruncher", pd: "Crates give 50% more coins", s: { crate: 0.5 } },
  { id: "materpiscis", L: 4, n: 5, name: "Materpiscis", say: "ma-ter-PISS-iss", kind: "Mother fish", size: "25 centimetres long", nick: "Mum", f: "Its name means 'mother fish'. The fossil still has a baby inside, 380 million years later.", perk: "Twins", pd: "One gem in six counts twice", s: { twin: 1 / 6 } },
  { id: "dickinsonia", L: 5, n: 6, name: "Dickinsonia", say: "dickin-SO-nee-a", kind: "One of the first animals", size: "Up to 1.4 metres long", nick: "Doormat", f: "A flat, quilted animal with no mouth, eyes or legs. Scientists think it soaked up food through its underside.", perk: "First of all", pd: "Level up 15% sooner on digs", s: { xp: 0.15 } },
  { id: "spriggina", L: 5, n: 6, name: "Spriggina", say: "sprig-EE-na", kind: "Tiny sea creature", size: "3 centimetres long", nick: "Reg", f: "Named after Reg Sprigg, who found fossils in the Flinders Ranges. It's South Australia's fossil emblem.", perk: "Many parts", pd: "Choose from 4 level-up cards, not 3", s: { cards: 1 } },
  { id: "kimberella", L: 5, n: 6, name: "Kimberella", say: "kim-ber-ELL-a", kind: "Slug-like animal", size: "15 centimetres long", nick: "Kim", f: "It left scratch marks on the sea floor as it scraped up food. It may be an early cousin of snails.", perk: "Snack finder", pd: "Energy cells give 50% more", s: { cell: 0.5 } },
];
const creById = Object.fromEntries(CRE.map((c) => [c.id, c]));

/* ---------- workshop upgrades: p = price of each level, v = value at each level (v[0] is what you start with) ---------- */
const geo = (a, r, n, round = 10) => Array.from({ length: n }, (_, i) => { const x = a * Math.pow(r, i), q = x > 5000 ? 100 : x > 1000 ? 50 : round; return Math.round(x / q) * q; });
const DRILLS = [["Tin drill", "#c4ccd8"], ["Copper drill", "#e08a55"], ["Steel drill", "#8fb4d9"], ["Titanium drill", "#7ff0d2"], ["Sapphire drill", "#4a7dff"], ["Star drill", "#c77bff"], ["Diamond drill", "#d9f6ff"]];
const UPS = [
  { id: "drill", g: "dig", name: "Drill", d: "Cuts deeper layers at full speed and breaks the bedrock below.", p: [9000, 38000, 110000, 300000, 750000, 1800000], v: [1, 2, 3, 4, 5, 6, 7], f: (v) => DRILLS[v - 1][0] },
  { id: "engine", g: "dig", name: "Engine", d: "Dig and drive faster.", p: geo(500, 2, 10, 50), v: Array.from({ length: 11 }, (_, i) => 1 + i * 0.075), f: (v) => `${Math.round(v * 100)}% speed` },
  { id: "battery", g: "dig", name: "Battery", d: "More energy, so every dig lasts longer.", p: geo(400, 1.85, 12, 50), v: Array.from({ length: 13 }, (_, i) => 48 + i * 5), f: (v) => `${v} energy` },
  { id: "turbo", g: "dig", name: "Turbo tank", d: "Hold more turbo boosts. Turbo smashes hard rock and beasties.", p: [2200, 15000, 68000, 280000], v: [2, 3, 4, 5, 6], f: (v) => `${v} boosts` },
  { id: "magnet", g: "loot", name: "Magnet", d: "Pulls gems in from further away.", p: geo(800, 2.4, 7, 50), v: Array.from({ length: 8 }, (_, i) => 1.2 + i * 0.5), f: (v) => `${v.toFixed(1)} m reach` },
  { id: "scanner", g: "loot", name: "Scanner", d: "Shows the way to buried treasure.", p: [2000, 26000, 180000], v: [0, 1, 2, 3], f: (v) => ["Finds fossils nearby", "Finds fossils from far away", "Finds geodes too", "Finds everything"][v] },
  { id: "polish", g: "loot", name: "Gem polisher", d: "Every gem is worth more.", p: geo(1500, 2.5, 7, 50), v: Array.from({ length: 8 }, (_, i) => 1 + i * 0.12), f: (v) => `Gems worth ${Math.round(v * 100)}%` },
  { id: "shell", g: "dig", name: "Tough shell", d: "Bumps and beasties cost you less energy.", p: [1500, 11000, 56000, 220000], v: [1, 0.8, 0.62, 0.46, 0.3], f: (v) => (v === 1 ? "No armour" : `${Math.round((1 - v) * 100)}% less damage`) },
  { id: "hint", g: "brain", name: "Hint torch", d: "Takes away wrong answers when you're stuck.", p: [900, 13000, 85000], v: [0, 1, 2, 3], f: (v) => (v ? `${v} hint${v > 1 ? "s" : ""} a dig` : "No hints yet") },
  { id: "second", g: "brain", name: "Second go", d: "Try again after a wrong answer.", p: [2400, 40000], v: [0, 1, 2], f: (v) => (v ? `${v} second go${v > 1 ? "es" : ""} a dig` : "None yet") },
  { id: "quick", g: "brain", name: "Quick thinker", d: "Right answers given quickly fill up your turbo.", p: [3200, 48000], v: [0, 1, 2], f: (v) => (v ? `+${v} turbo for a quick answer` : "None yet") },
  { id: "combo", g: "loot", name: "Combo keeper", d: "Your gem combo lasts longer.", p: [2800, 26000, 160000], v: [2, 2.6, 3.3, 4], f: (v) => `${v.toFixed(1)} seconds` },
];
const upById = Object.fromEntries(UPS.map((u) => [u.id, u]));

/* ---------- level-up cards: they last for one dig ---------- */
const PERKS = [
  { id: "wide", name: "Big bite", d: "Dig a wider tunnel", max: 3, c: "#ff8a3c", ic: "drill" },
  { id: "fast", name: "Hot engine", d: "Dig 12% faster", max: 4, c: "#ff5a5f", ic: "engine" },
  { id: "mag", name: "Super magnet", d: "Pull in gems from 1.5 m further away", max: 3, c: "#4a90ff", ic: "magnet" },
  { id: "fill", name: "Fresh battery", d: "Get 25% energy back right now", max: 4, c: "#22c06b", ic: "battery" },
  { id: "rich", name: "Lucky dip", d: "Gems are worth 15% more", max: 4, c: "#ffc93c", ic: "polish" },
  { id: "turbo", name: "Turbo tank", d: "One more boost, and fill them all", max: 3, c: "#ff4fa3", ic: "turbo" },
  { id: "orbit", name: "Spinning blades", d: "Little drills circle you, cutting and collecting", max: 3, c: "#9fb4d6", ic: "blade" },
  { id: "drone", name: "Mole mate", d: "A tiny digger that tunnels off to fetch gems", max: 3, c: "#c98b52", ic: "drone" },
  { id: "pulse", name: "Gem call", d: "Every 6 seconds, nearby gems fly to you", max: 3, c: "#8b5cf6", ic: "pulse" },
  { id: "shield", name: "Bubble shield", d: "Blocks your next 2 bumps", max: 5, c: "#4fd8ff", ic: "shell" },
  { id: "sip", name: "Energy saver", d: "Use 12% less energy", max: 3, c: "#7bd88f", ic: "battery" },
  { id: "boom", name: "Boom suit", d: "Boom rocks make bigger holes and can't hurt you", max: 1, c: "#e2475a", ic: "boom" },
  { id: "gild", name: "Golden touch", d: "Some gems turn into gold worth 5 times more", max: 3, c: "#ffb300", ic: "gold" },
];

/* ---------- crate prizes ---------- */
const POWERS = {
  mega: { name: "Mega drill", d: "You're huge!", t: 9, c: "#ff8a3c" },
  storm: { name: "Gem storm", d: "Every gem flies to you!", t: 10, c: "#4a90ff" },
  rush: { name: "Double coins", d: "Gems are worth twice as much!", t: 12, c: "#ffc93c" },
  rocket: { name: "Rocket drill", d: "Turbo that doesn't run out!", t: 6, c: "#ff4fa3" },
  charge: { name: "Energy boost", d: "25% energy back!", t: 0, c: "#22c06b" },
};

/* ---------- the paint shed ---------- */
const PAINTS = [["Outback orange", "#ff8a1f", "#fff1d6", 0], ["Ocean blue", "#2f8dff", "#e6f4ff", 300], ["Leafy green", "#2fbf5b", "#eaffd9", 300], ["Galah pink", "#ff6fa8", "#e8edf5", 1200], ["Midnight", "#2c3266", "#ffc93c", 4000], ["Banana", "#ffd23c", "#5a3a1a", 4000], ["Fire truck", "#e53238", "#ffffff", 12000], ["Mint choc", "#7fe3c4", "#5b3a2e", 30000], ["Royal purple", "#7a3ff0", "#ffd86b", 80000], ["Solid gold", "#ffc21a", "#fff6c9", 250000, "gold"], ["Black opal", "#3a4ab8", "#8ffff0", 600000, "opal"]].map((p, i) => ({ id: "p" + i, name: p[0], a: p[1], b: p[2], p: p[3], fx: p[4] }));
const HATS = [["No hat", "none", 0], ["Hard hat", "hard", 200], ["Akubra", "akubra", 800], ["Party hat", "party", 2500], ["Beanie", "beanie", 6000], ["Propeller cap", "prop", 15000], ["Crown", "crown", 60000], ["Dino hood", "dino", 150000]].map((h) => ({ id: h[1], name: h[0], p: h[2] }));
const TRAILS = [["Dust", "dust", 0], ["Bubbles", "bubble", 500], ["Stars", "star", 2500], ["Leaves", "leaf", 9000], ["Flames", "fire", 28000], ["Rainbow", "rainbow", 120000]].map((t) => ({ id: t[1], name: t[0], p: t[2] }));

/* ---------- jobs from Professor Quoll. c gets this dig's numbers (r) and the save (s) ---------- */
const JOBS = [
  { id: "g30", t: "Collect 30 gems in one dig", r: 60, c: (r) => r.gems >= 30 },
  { id: "d100", t: "Dig down to 100 metres", r: 80, c: (r) => r.depth >= 100 },
  { id: "q3", t: "Get all 3 starting questions right", r: 80, c: (r) => r.start === 3 },
  { id: "b1", t: "Find a fossil bone", r: 100, c: (r) => r.bones >= 1 },
  { id: "cr1", t: "Open a crate", r: 100, c: (r) => r.crates >= 1 },
  { id: "bst3", t: "Use turbo 3 times in one dig", r: 100, c: (r) => r.boosts >= 3 },
  { id: "c15", t: "Reach a 15 gem combo", r: 140, c: (r) => r.combo >= 15 },
  { id: "bt3", t: "Drill 3 beasties in one dig", r: 160, c: (r) => r.beasts >= 3 },
  { id: "lv4", t: "Reach level 4 in one dig", r: 200, c: (r) => r.level >= 4 },
  { id: "cre1", t: "Bring a creature back to life", r: 400, c: (r, s) => Object.keys(s.alive).length >= 1 },
  { id: "q8", t: "Get 8 questions right in one dig", r: 300, c: (r) => r.right >= 8 },
  { id: "g80", t: "Collect 80 gems in one dig", r: 350, c: (r) => r.gems >= 80 },
  { id: "l2", t: "Break through to Opal Country", r: 600, c: (r, s) => s.gate >= 1 },
  { id: "geo", t: "Crack open a geode", r: 700, c: (r) => r.geodes >= 1 },
  { id: "boom3", t: "Set off 3 boom rocks in one dig", r: 700, c: (r) => r.booms >= 3 },
  { id: "run", t: "Race through 5 speed rings in one dig", r: 800, c: (r) => r.rings >= 5 },
  { id: "c30", t: "Reach a 30 gem combo", r: 900, c: (r) => r.combo >= 30 },
  { id: "b3", t: "Find 3 bones in one dig", r: 1200, c: (r) => r.bones >= 3 },
  { id: "cre3", t: "Bring 3 creatures back to life", r: 2000, c: (r, s) => Object.keys(s.alive).length >= 3 },
  { id: "row8", t: "Get 8 questions right in a row", r: 2000, c: (r) => r.streakBest >= 8 },
  { id: "l3", t: "Break through to the Sunken Sea", r: 3000, c: (r, s) => s.gate >= 2 },
  { id: "bt8", t: "Drill 8 beasties in one dig", r: 3000, c: (r) => r.beasts >= 8 },
  { id: "min8", t: "Find 8 kinds of rock and gem", r: 3500, c: (r, s) => Object.keys(s.min).length >= 8 },
  { id: "g180", t: "Collect 180 gems in one dig", r: 5000, c: (r) => r.gems >= 180 },
  { id: "l4", t: "Break through to the Fern Caverns", r: 9000, c: (r, s) => s.gate >= 3 },
  { id: "lv8", t: "Reach level 8 in one dig", r: 9000, c: (r) => r.level >= 8 },
  { id: "cre6", t: "Bring 6 creatures back to life", r: 14000, c: (r, s) => Object.keys(s.alive).length >= 6 },
  { id: "c60", t: "Reach a 60 gem combo", r: 16000, c: (r) => r.combo >= 60 },
  { id: "l5", t: "Break through to the Crystal Reef", r: 28000, c: (r, s) => s.gate >= 4 },
  { id: "q15", t: "Get 15 questions right in one dig", r: 30000, c: (r) => r.right >= 15 },
  { id: "min18", t: "Find 18 kinds of rock and gem", r: 45000, c: (r, s) => Object.keys(s.min).length >= 18 },
  { id: "l6", t: "Break through to First Life", r: 80000, c: (r, s) => s.gate >= 5 },
  { id: "cre12", t: "Bring 12 creatures back to life", r: 100000, c: (r, s) => Object.keys(s.alive).length >= 12 },
  { id: "l7", t: "Break through to Magma Deep", r: 200000, c: (r, s) => s.gate >= 6 },
  { id: "heart", t: "Rebuild the Heart of the Earth", r: 400000, c: (r, s) => s.shards >= 5 },
  { id: "cre18", t: "Fill the whole museum", r: 500000, c: (r, s) => Object.keys(s.alive).length >= 18 },
];
const HEART = 5; // Heart Shards to find in Magma Deep
// jobs and dress-ups use the same money scale as the workshop: two leading digits, so prices are easy to read
{ const big = (v) => { if (!v) return 0; const x = 7 * Math.pow(v, 0.93), k = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / k) * k; }; JOBS.forEach((j) => (j.r = big(j.r))); for (const l of [PAINTS, HATS, TRAILS]) l.forEach((i) => (i.p = big(i.p))); }
