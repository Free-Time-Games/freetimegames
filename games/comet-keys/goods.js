/* Comet Keys: everything in the shop except the ships and pilots. All of it is for looks and sounds: nothing here makes a ship faster.
   Each row is [id, name, price, ...]. Price 0 is free for everyone. Add a row to add something new. */
"use strict";
const rows = (keys, list) => list.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i]]).filter((x) => x[1] !== undefined)));

const COLOURS = [["#f2553d", "Tomato"], ["#c4152b", "Ruby"], ["#8a1c3c", "Berry"], ["#ff7f6b", "Coral"], ["#ff8a2e", "Mango"], ["#c4682c", "Rust"], ["#ffc629", "Wattle"], ["#ffe98a", "Butter"],
  ["#a8d930", "Lime"], ["#6f9a2e", "Olive"], ["#27b567", "Gum leaf"], ["#0f6b46", "Forest"], ["#8ff0c0", "Mint"], ["#12a594", "Teal"], ["#0c5a66", "Deep reef"], ["#7ff0ff", "Glacier"],
  ["#27b8e8", "Sky"], ["#2f7fe0", "Ocean"], ["#1c3fa8", "Cobalt"], ["#141f5c", "Midnight"], ["#4b45c9", "Indigo"], ["#8b4be0", "Violet"], ["#4a1f7a", "Plum"], ["#c9a8ff", "Lilac"],
  ["#e052c9", "Orchid"], ["#ff2e8e", "Hot pink"], ["#f06a94", "Galah"], ["#ffc4dc", "Fairy floss"], ["#8a4b22", "Timber"], ["#4a2a18", "Cocoa"], ["#d9b48a", "Sand"], ["#fff3df", "Cream"],
  ["#f7f9ff", "Cloud"], ["#c3ccd8", "Silver"], ["#8c97a8", "Storm"], ["#4c566a", "Slate"], ["#171b26", "Ink"], ["#b6ff3c", "Highlighter"], ["#ff5a1f", "Flare"], ["#00e0b0", "Lagoon"]];
const PAINTS = COLOURS.map((c) => c[0]), PAINT_PRICE = 120;
const paintName = (h) => (COLOURS.find((c) => c[0] === h) || [0, "Factory colour"])[1];

// fx picks the special look in the paint shader (extras.js), r/m/e are roughness, metal and shine.
const FINISHES = rows(["id", "name", "price", "fx", "r", "m", "e"], [
  ["gloss", "Gloss", 0, 0, 0.24, 0.05, 1], ["matte", "Matte", 150, 0, 0.72, 0, 0.9], ["rust", "Rusty", 200, 15, 0.8, 0.3, 0.8], ["timber", "Timber", 350, 9, 0.5, 0, 0.9], ["brushed", "Brushed", 450, 14, 0.38, 0.9, 1.1], ["metal", "Metallic", 600, 0, 0.32, 0.85, 1.15],
  ["knit", "Knitted", 700, 10, 0.95, 0, 0.8], ["carbon", "Carbon", 900, 11, 0.22, 0.4, 1.1], ["glitter", "Glitter", 1100, 2, 0.35, 0.4, 1], ["candy", "Candy", 1300, 3, 0.1, 0.5, 1.3], ["pearl", "Pearl", 1600, 1, 0.18, 0.35, 1.2], ["ice", "Frozen", 2000, 8, 0.12, 0.1, 1.4],
  ["chrome", "Chrome", 2500, 0, 0.06, 1, 1.25], ["neon", "Neon", 3000, 5, 0.3, 0.1, 0.8], ["opal", "Opal", 3800, 12, 0.12, 0.1, 1.3], ["molten", "Molten", 4500, 7, 0.75, 0, 0.7], ["holo", "Hologram", 5500, 4, 0.14, 0.75, 1.3], ["galaxy", "Galaxy", 7000, 6, 0.14, 0.2, 1.1], ["gold", "Solid gold", 9000, 13, 0.16, 1, 1.4],
]);
// n is the drawing in the paint shader
const PATTERNS = rows(["id", "name", "price", "n"], [
  ["plain", "Plain", 0, 0], ["racer", "Racing stripes", 200, 1], ["hoops", "Hoops", 200, 2], ["dots", "Polka dots", 250, 3], ["checks", "Checks", 250, 4], ["fade", "Fade", 300, 5], ["zigzag", "Zigzag", 300, 6], ["waves", "Waves", 350, 7], ["bricks", "Bricks", 350, 17], ["camo", "Camo", 400, 8],
  ["tiger", "Tiger", 450, 9], ["giraffe", "Giraffe", 500, 10], ["honey", "Honeycomb", 500, 11], ["stars", "Stars", 600, 12], ["hearts", "Hearts", 600, 13], ["diamonds", "Diamonds", 650, 28], ["splat", "Paint splat", 650, 14], ["pixels", "Pixels", 700, 15], ["bubbles", "Bubbles", 700, 24], ["scales", "Scales", 750, 16],
  ["paws", "Paw prints", 800, 25], ["tartan", "Tartan", 800, 18], ["swirl", "Swirl", 850, 19], ["contour", "Contour map", 900, 20], ["storm", "Storm clouds", 1100, 27], ["flames", "Flames", 1200, 21], ["bolt", "Lightning", 1400, 22], ["circuit", "Circuit", 1600, 23], ["rainbow", "Rainbow", 2500, 26],
]);
// style: 0 smooth, 1 crackle, 2 sparkle, 3 rainbow, 4 spiral, 5 rings, 6 pixels, 7 fire, 8 ribbon, 9 aurora, and 10 or more draws shape (style - 10) from SHAPES
const TRAILS = rows(["id", "name", "price", "a", "b", "style"], [
  ["ion", "Ion blue", 0, "#5fd4ff", "#1d5cff", 0], ["ember", "Ember", 200, "#ffd27a", "#ff4a1f", 0], ["mint", "Mint", 250, "#d8fff0", "#1fd09a", 0], ["grape", "Grape", 250, "#e6c8ff", "#8a2be8", 0], ["lime", "Lime fizz", 400, "#e4ff8a", "#2fd04a", 2], ["gum", "Bubblegum", 600, "#ffd0f0", "#ff3fa8", 0],
  ["bubble", "Bubbles", 700, "#d8f8ff", "#2fb8ff", 14], ["dots8", "8-bit", 800, "#a8ff5a", "#12a044", 6], ["ribbon", "Ribbon", 900, "#ff6a8a", "#ffffff", 8], ["hearts", "Hearts", 1000, "#ffc0d8", "#ff2e6e", 12], ["storm", "Storm", 1200, "#efe0ff", "#7a3cff", 1], ["leaf", "Gum leaves", 1300, "#c8f08a", "#2f9a4a", 15],
  ["bonfire", "Bonfire", 1500, "#ffe07a", "#ff3a0a", 7], ["spiral", "Corkscrew", 1700, "#fff0a0", "#ff8a1f", 4], ["star", "Stardust", 2000, "#fff6cf", "#ffb52e", 2], ["halo", "Smoke rings", 2200, "#d8e4ff", "#6f8cff", 5], ["daisy", "Daisies", 2400, "#ffffff", "#ffd23a", 16], ["stars", "Shooting stars", 2700, "#fff3b0", "#ffc21f", 11], ["frost", "Frostbite", 3000, "#ffffff", "#4fe3e0", 1],
  ["snow", "Snowfall", 3200, "#ffffff", "#9fd8ff", 22], ["paw", "Paw prints", 3400, "#ffe2c0", "#ff9a4a", 21], ["notes", "Music", 3600, "#e0d0ff", "#a04dff", 19], ["dragon", "Dragon fire", 4200, "#b8ff7a", "#0fbf5a", 7], ["gems", "Gemstones", 4600, "#c8fff8", "#1fd0d8", 20], ["twister", "Twister", 5000, "#ffc8f8", "#c03cff", 4], ["bolts", "Thunderbolts", 5400, "#fff8b0", "#ffd21f", 17],
  ["rainbow", "Rainbow", 6000, "#ffffff", "#ff4fd8", 3], ["aurora", "Aurora", 7000, "#8affc8", "#7a4aff", 9], ["nova", "Supernova", 8500, "#ffffff", "#ff5a2a", 5], ["phoenix", "Phoenix fire", 10000, "#fff0a0", "#ff2a5a", 7],
]);
const trailOf = (id) => TRAILS.find((t) => t.id === id) || TRAILS[0];

// Lights under the ship. style: 0 steady, 1 breathing, 2 chasing, 3 rainbow, 4 strobe, 5 ripple
const GLOWS = rows(["id", "name", "price", "a", "b", "style"], [
  ["none", "No lights", 0, "#000000", "#000000", 0], ["blue", "Electric blue", 300, "#2f8cff", "#2f8cff", 0], ["pink", "Hot pink", 300, "#ff2e9a", "#ff2e9a", 0], ["green", "Toxic green", 300, "#4dff3a", "#4dff3a", 0], ["amber", "Amber", 300, "#ffa21f", "#ffa21f", 0], ["white", "Moonlight", 400, "#dbe8ff", "#dbe8ff", 0], ["red", "Tail light", 400, "#ff2a2a", "#ff2a2a", 1],
  ["sea", "Sea breath", 700, "#1fffd0", "#1f7aff", 1], ["sunset", "Sunset", 700, "#ff8a2a", "#ff2ea0", 1], ["cop", "Flash and dash", 1200, "#ff2a3a", "#2a5aff", 4], ["lap", "Lap lights", 1500, "#fff08a", "#ff9a1f", 2], ["pond", "Pond ripple", 1800, "#9ff6ff", "#2a9aff", 5], ["ghost", "Ghost light", 2200, "#c8a8ff", "#7a3aff", 5], ["spin", "Turbine", 2600, "#8affc8", "#1fb8ff", 2], ["party", "Party lights", 4000, "#ffffff", "#ffffff", 3],
]);
// What you see when you press Enter to warp. style: 0 streaks, 1 rings, 2 hexagons, 3 rainbow, 4 zigzag bolts, 5 code, and 10 or more flies shapes past
const WARPS = rows(["id", "name", "price", "a", "b", "style"], [
  ["streak", "Star streaks", 0, "#bfe4ff", "#4fa8ff", 0], ["hot", "Heat wave", 350, "#ffe08a", "#ff4a1f", 0], ["tunnel", "Light tunnel", 600, "#a0f4ff", "#2f6aff", 1], ["pinkt", "Pink tunnel", 600, "#ffd0f0", "#ff2ea8", 1], ["hive", "Hive", 900, "#fff0a0", "#ffa21f", 2], ["bubbles", "Bubble rush", 1100, "#d8fbff", "#3ac0ff", 14], ["petals", "Petal storm", 1400, "#ffe0f0", "#ff7ab8", 16],
  ["love", "Heart rush", 1600, "#ffd0e0", "#ff2e6e", 12], ["stars", "Star shower", 1900, "#fff6c8", "#ffc21f", 11], ["bolt", "Lightning tunnel", 2400, "#f0e8ff", "#8a5aff", 4], ["code", "Code stream", 2800, "#c8ffc8", "#1fd04a", 5], ["snow", "Blizzard", 3000, "#ffffff", "#8fd8ff", 22], ["coins", "Gold rush", 3600, "#fff0a0", "#ffb01f", 18], ["rainbow", "Rainbow road", 5000, "#ffffff", "#ffffff", 3],
]);
// Finish line celebrations. shape from SHAPES, move: 0 burst, 1 falls, 2 floats up, 3 fireworks. cols: colours, or 0 for all of them
const PARTIES = rows(["id", "name", "price", "shape", "move", "cols", "size"], [
  ["confetti", "Confetti", 0, 30, 0, 0, 1], ["bubbles", "Bubbles", 400, 4, 2, ["#bff4ff", "#7fd0ff", "#ffd0f8"], 1.7], ["leaves", "Gum leaves", 500, 5, 1, ["#8fd04a", "#3f9a4a", "#d8c84a", "#d88a3a"], 1.6], ["snow", "Snow day", 600, 12, 1, ["#ffffff", "#cfeeff"], 1.4], ["hearts", "Hearts", 800, 2, 2, ["#ff5a8a", "#ff9ac0", "#ff2e5a"], 1.6], ["stars", "Starburst", 1000, 1, 0, ["#ffe27a", "#fff6cf", "#ffb52e"], 1.6],
  ["pixels", "Pixel pop", 1200, 3, 0, ["#4dff7a", "#ff4d8a", "#4dc8ff", "#ffe14d"], 1.2], ["flowers", "Flower shower", 1500, 6, 1, ["#ffd23a", "#ff8ac0", "#ffffff", "#c08aff"], 1.8], ["notes", "Big finish", 1800, 9, 2, ["#c08aff", "#5fd4ff", "#ffd23a"], 1.8], ["balloons", "Balloons", 2200, 14, 2, ["#ff5a5f", "#ffc93c", "#4fd4ff", "#7be07b", "#c07bff"], 2.6], ["paws", "Paw party", 2400, 11, 0, ["#ffb870", "#ffffff", "#ff8a5a"], 1.7],
  ["coins", "Gold rain", 3000, 8, 1, ["#ffd23a", "#ffb01f", "#fff0a0"], 1.5], ["gems", "Gem storm", 3800, 10, 0, ["#5ff0ff", "#ff7ad8", "#8aff9a", "#c8a0ff"], 1.6], ["fireworks", "Fireworks", 5000, 0, 3, 0, 1], ["bolts", "Storm finish", 6000, 7, 3, ["#fff6a0", "#c8b0ff", "#8fd8ff"], 1.8],
]);
// Key sounds: the recipes are in audio.js
const SOUNDS = rows(["id", "name", "price", "say"], [
  ["click", "Click", 0, "Light and quick."], ["soft", "Soft tap", 0, "Nice and quiet."], ["typewriter", "Typewriter", 300, "Clacks on every key and dings on every space."], ["drop", "Water drops", 400, "Plip, plop."], ["marimba", "Marimba", 600, "Wooden notes that climb as your run grows."], ["arcade", "Arcade", 700, "Beeps from an old game machine."], ["drum", "Drum kit", 900, "Kick, snare and hat."],
  ["piano", "Piano", 1100, "Plays a tune as you type."], ["robot", "Robot", 1200, "Bleep. Bloop. Correct."], ["pop", "Bubble wrap", 1300, "Pop, pop, pop."], ["laser", "Lasers", 1500, "Pew, pew."], ["harp", "Harp", 1800, "Soft strings that ring together."], ["frog", "Frog pond", 2000, "A croak for every key."], ["bass", "Bass guitar", 2300, "Deep and funky."], ["bells", "Star bells", 2800, "Tiny bells from far away."], ["choir", "Space choir", 3500, "Ooh. Aah. Ooh."],
]);
// Typing screens: the colours of the box you type in. Styles are in style.css as .sk-<id>
const SCREENS = rows(["id", "name", "price"], [
  ["night", "Midnight", 0], ["day", "Daylight", 0], ["contrast", "High contrast", 0], ["gum", "Gum tree", 200], ["ocean", "Ocean", 200], ["sunset", "Sunset", 300], ["rose", "Rose", 300], ["book", "Exercise book", 500], ["chalk", "Chalkboard", 500], ["ice", "Icebox", 700], ["terminal", "Old terminal", 900], ["blueprint", "Blueprint", 1000], ["lava", "Lava", 1400], ["candy", "Candy stripe", 1600], ["space", "Deep space", 2000], ["royal", "Royal gold", 3000], ["rainbow", "Rainbow", 4000],
]);
// Name plates: how your name looks in the standings and above your ship. Styles are in style.css as .pl-<id>
const PLATES = rows(["id", "name", "price"], [
  ["basic", "Standard", 0], ["mint", "Mint", 150], ["sky", "Sky", 150], ["peach", "Peach", 150], ["grape", "Grape", 200], ["steel", "Steel", 350], ["hazard", "Hazard", 500], ["ember", "Ember", 600], ["reef", "Reef", 700], ["bush", "Bush camo", 800], ["frost", "Frost", 1000], ["neon", "Neon sign", 1400], ["candy", "Candy cane", 1600], ["gold", "Gold bar", 2500], ["galaxy", "Galaxy", 3500], ["rainbow", "Rainbow", 5000],
]);
// Titles go under your name. lv: the level you need first
const TITLES = rows(["id", "name", "price", "lv"], [
  ["none", "No title", 0, 1], ["newbie", "Fresh out of the box", 50, 1], ["chip", "Hot chip fan", 100, 1], ["nap", "Needs a nap", 100, 1], ["snack", "Snack captain", 100, 2], ["sock", "Lost a sock", 150, 2], ["beans", "Full of beans", 150, 3], ["moon", "Moon walker", 200, 3], ["cheeky", "Cheeky galah", 200, 4], ["thumbs", "All thumbs", 200, 4], ["tidy", "Tidy desk", 250, 5], ["duck", "Duck whisperer", 250, 5], ["swift", "Swift fingers", 300, 6], ["pie", "Pie expert", 300, 6],
  ["home", "Home row hero", 400, 8], ["quiet", "Quiet achiever", 400, 8], ["warp", "Warp chaser", 500, 10], ["comma", "Comma commander", 500, 10], ["dust", "Dust maker", 600, 12], ["space", "Space bar star", 700, 12], ["shift", "Night shift", 800, 14], ["ace", "Flying ace", 1000, 16], ["storm", "Storm rider", 1200, 18], ["quick", "Quick brown fox", 1500, 20], ["void", "Friend of the void", 2000, 24], ["comet", "Comet catcher", 2500, 28], ["key", "Keeper of the keys", 3500, 32], ["legend", "Living legend", 6000, 40],
]);
// Hats for your pilot: the shapes are in extras.js
const HATS = rows(["id", "name", "price"], [
  ["none", "No hat", 0], ["cap", "Team cap", 150], ["beanie", "Beanie", 200], ["bow", "Big bow", 200], ["bucket", "Bucket hat", 250], ["party", "Party hat", 300], ["flower", "Flower crown", 350], ["sunnies", "Sunnies", 400], ["cork", "Cork hat", 450], ["phones", "Headphones", 500], ["chef", "Chef's hat", 550], ["hard", "Hard hat", 600], ["prop", "Propeller cap", 700], ["feelers", "Alien feelers", 750], ["swagman", "Bush hat", 800],
  ["pirate", "Pirate hat", 950], ["grad", "Clever cap", 1000], ["tophat", "Top hat", 1200], ["ninja", "Ninja band", 1200], ["cat", "Cat ears", 1300], ["viking", "Viking helmet", 1500], ["wizard", "Wizard hat", 1800], ["pineapple", "Pineapple", 2000], ["jester", "Jester hat", 2200], ["duck", "Duck on head", 2500], ["horn", "Unicorn horn", 3000], ["disco", "Disco helmet", 3500], ["tiara", "Tiara", 4000], ["halo", "Halo", 5000], ["crown", "Royal crown", 8000],
]);
// Things to bolt on top of your ship: the shapes are in extras.js
const TOPPERS = rows(["id", "name", "price"], [
  ["none", "Nothing", 0], ["aerial", "Bobble aerial", 200], ["flag", "Racing flag", 250], ["duck", "Rubber duck", 400], ["cone", "Traffic cone", 400], ["pinwheel", "Pinwheel", 500], ["board", "Surfboard", 600], ["key", "Wind-up key", 700], ["dish", "Satellite dish", 800], ["siren", "Siren", 900], ["balloons", "Balloons", 1000], ["esky", "Esky", 1100], ["brolly", "Beach umbrella", 1200], ["cactus", "Cactus", 1300], ["boombox", "Boom box", 1500],
  ["cake", "Birthday cake", 1700], ["gnome", "Garden gnome", 1900], ["fin", "Shark fin", 2000], ["disco", "Disco ball", 2600], ["magnet", "Giant magnet", 2800], ["planet", "Pocket planet", 3400], ["trophy", "Trophy", 4500], ["crown", "Giant crown", 7000], ["ufo", "Tiny UFO", 9000],
]);
// The dock behind the menus: recipes are in hangar.js
const DOCKS = rows(["id", "name", "price", "say"], [
  ["station", "Space dock", 0, "Home sweet home, high above the Earth."], ["beach", "Beach shack", 1500, "Sand, palms and a very long runway."], ["bush", "Bush camp", 1800, "Gum trees and a warm fire."], ["neon", "Neon garage", 2500, "Loud lights and louder engines."], ["ice", "Ice cave", 3000, "Park carefully. It's slippery."],
  ["reef", "Reef dock", 3600, "Fish drop in to say hello."], ["candy", "Candy bay", 4200, "Do not lick the walls."], ["volcano", "Volcano base", 5500, "Every good racer needs a secret base."], ["palace", "Comet palace", 12000, "Gold as far as you can see."],
]);

/* Every kind of thing you can own. key: where the choice is kept, look: true if other pilots can see it on you. */
const KINDS = {
  finish: { name: "Finishes", list: FINISHES }, pattern: { name: "Patterns", list: PATTERNS }, trail: { name: "Trails", list: TRAILS }, glow: { name: "Lights", list: GLOWS }, top: { name: "Toppers", list: TOPPERS }, hat: { name: "Hats", list: HATS },
  plate: { name: "Name plates", list: PLATES }, title: { name: "Titles", list: TITLES }, warp: { name: "Warps", list: WARPS }, party: { name: "Celebrations", list: PARTIES }, sound: { name: "Key sounds", list: SOUNDS }, screen: { name: "Typing screens", list: SCREENS }, dock: { name: "Docks", list: DOCKS },
};
const good = (kind, id) => KINDS[kind].list.find((x) => x.id === id) || KINDS[kind].list[0];
