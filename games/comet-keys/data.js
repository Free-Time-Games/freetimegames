/* Comet Keys: names, prices, places and goals. Change the numbers and words here. */
"use strict";
// Every ship flies the same: only typing makes you faster. price = comet coins, lv = level needed, want = how it is earned instead.
const SHIPS = [
  { id: "gumnut", name: "Gumnut", price: 0, lv: 1, tier: 0, a: "#f2553d", b: "#fff3df", c: "#ffc93c", say: "Round, reliable and ready for anything." },
  { id: "billycan", name: "Billy Can", price: 350, lv: 2, tier: 0, a: "#9fb4c8", b: "#e8722e", c: "#5fe0d0", say: "Built in a shed. Flies like a dream." },
  { id: "dart", name: "Wattle Dart", price: 700, lv: 3, tier: 0, a: "#ffc629", b: "#1f7a4d", c: "#ffffff", say: "Slim, light and very yellow." },
  { id: "ute", name: "Star Ute", price: 1100, lv: 4, tier: 0, a: "#2f7fe0", b: "#f4f6fa", c: "#ff9a2e", say: "Plenty of room in the tray for moon rocks." },
  { id: "galah", name: "Galah Glider", price: 1600, lv: 6, tier: 1, a: "#f06a94", b: "#aab4c4", c: "#fff0f4", say: "Feathered wings and a cheeky crest." },
  { id: "boomerang", name: "Boomerang", price: 2100, lv: 8, tier: 1, a: "#c4682c", b: "#ffe2b0", c: "#ff5a3c", say: "Always comes back for another race." },
  { id: "pavlova", name: "Flying Pavlova", price: 2700, lv: 10, tier: 1, a: "#fff6ea", b: "#f7d9b0", c: "#ff3d5e", say: "Meringue, cream and warp drive." },
  { id: "shark", name: "Reef Racer", price: 3300, lv: 12, tier: 1, a: "#3f8fb0", b: "#eef7f8", c: "#ff7a59", say: "All teeth. Very friendly." },
  { id: "magpie", name: "Magpie", price: 4000, lv: 14, tier: 2, a: "#171b26", b: "#f7f9ff", c: "#4fc3ff", say: "Four wings and a habit of swooping." },
  { id: "ring", name: "Ring Runner", price: 4800, lv: 16, tier: 2, a: "#f4f6ff", b: "#4b45c9", c: "#5ff0ff", say: "The ring never stops spinning." },
  { id: "tempest", name: "Twin Tempest", price: 5700, lv: 18, tier: 2, a: "#e23b3b", b: "#d8dde8", c: "#b06bff", say: "Two giant engines and one brave seat." },
  { id: "redback", name: "Redback", price: 6600, lv: 21, tier: 2, a: "#15151c", b: "#e3202f", c: "#ff4a3a", say: "Eight legs, eight thrusters." },
  { id: "dropbear", name: "Drop Bear", price: 7600, lv: 24, tier: 2, a: "#6d7685", b: "#e9ecef", c: "#ffb02e", say: "Heavy, furry and faster than it looks." },
  { id: "dragonfly", name: "Dragonfly", price: 8800, lv: 27, tier: 3, a: "#0f9f7f", b: "#143a52", c: "#8dffcf", say: "Wings that shimmer as they beat." },
  { id: "endeavour", name: "Endeavour Star", price: 10000, lv: 30, tier: 3, a: "#8a4b22", b: "#f3e3c2", c: "#ffd76a", say: "A tall ship that sails on sunlight." },
  { id: "kestrel", name: "Night Kestrel", price: 11500, lv: 33, tier: 3, a: "#1d1a33", b: "#322a5e", c: "#c04dff", say: "You will hear it after it has passed." },
  { id: "taipan", name: "Taipan", price: 13500, lv: 36, tier: 3, a: "#c98a2a", b: "#3b2612", c: "#b6ff3c", say: "It does not fly. It slithers." },
  { id: "crystal", name: "Crystal Quoll", price: 16000, lv: 40, tier: 4, a: "#62d8ff", b: "#d9b3ff", c: "#ffffff", say: "Grown, not built, in a cave on Frostlight." },
  { id: "phoenix", fin: "metal", name: "Sun Phoenix", want: "tour", tier: 4, lv: 1, a: "#ffb01f", b: "#d92d17", c: "#fff0a0", say: "Finish the Grand Tour to wake it up." },
  { id: "king", fin: "metal", name: "Comet King", price: 25000, lv: 50, tier: 5, a: "#0d1440", b: "#ffd35a", c: "#7dfcff", say: "The fastest-looking ship ever made." },
  { id: "van", name: "Surf Wagon", price: 900, lv: 4, tier: 0, a: "#27b8e8", b: "#fff3df", c: "#ff8a2e", say: "Boards on the roof, sand on the floor." },
  { id: "pie", name: "Pie in the Sky", price: 1400, lv: 5, tier: 0, a: "#d9964a", b: "#f3c67e", c: "#e2281f", say: "Best eaten at light speed. Watch the sauce." },
  { id: "sub", name: "Platypus Sub", price: 1900, lv: 7, tier: 1, a: "#ffc629", b: "#8a5a30", c: "#2f6f8c", say: "Built for the sea. Took a wrong turn." },
  { id: "tram", name: "Number 96", price: 2400, lv: 9, tier: 1, a: "#1f7a4d", b: "#fff3df", c: "#ffc629", say: "Next stop: the Moon." },
  { id: "shuttle", name: "Old Faithful", price: 3000, lv: 11, tier: 1, a: "#f7f9ff", b: "#171b26", c: "#ff8a2e", say: "A classic. Still smells like rocket fuel." },
  { id: "croc", name: "Saltie", price: 3700, lv: 13, tier: 2, a: "#4c8a3c", b: "#e6dc9c", c: "#c9e04a", say: "Keep your hands inside the ship, please." },
  { id: "manta", name: "Manta", price: 4400, lv: 15, tier: 2, a: "#22306e", b: "#eef4ff", c: "#4fe8ff", say: "Slow, quiet flaps. Very fast ship." },
  { id: "train", name: "Steam Comet", price: 5200, lv: 17, tier: 2, a: "#b3202c", b: "#20222c", c: "#ffc93c", say: "All aboard. No rails needed." },
  { id: "whale", name: "Southern Song", price: 7000, lv: 22, tier: 2, a: "#35588c", b: "#f2f5f8", c: "#a9bdd4", say: "You can hear it singing from three planets away." },
  { id: "typist", name: "The Typist", price: 8200, lv: 25, tier: 3, a: "#17807c", b: "#fff3df", c: "#ffc93c", say: "The only ship that writes its own story." },
  { id: "castle", name: "Sky Castle", price: 9400, lv: 28, tier: 3, a: "#d8dbe6", b: "#8f98ae", c: "#e2447c", say: "Four towers, one drawbridge and no moat." },
  { id: "swan", name: "Black Swan", price: 10800, lv: 31, tier: 3, a: "#1b1e2a", b: "#3b4258", c: "#e2283c", say: "Graceful until someone takes its bread." },
  { id: "seadragon", name: "Leafy Dragon", price: 14500, lv: 38, tier: 4, a: "#e0b83a", b: "#4fae5a", c: "#ff8a4a", say: "It only looks like seaweed." },
  { id: "opal", fin: "opal", name: "Black Opal", price: 19000, lv: 44, tier: 4, a: "#1a2468", b: "#ffd35a", c: "#5ff0ff", say: "Every colour at once, straight from the outback." },
];
SHIPS.sort((x, y) => (x.want ? 20500 : x.price) - (y.want ? 20500 : y.price)); // shop order
const TIERS = [["Classic", "#9fb0d6"], ["Fancy", "#4fd08a"], ["Rare", "#4aa8ff"], ["Epic", "#c07bff"], ["Legend", "#ffb43c"], ["One of a kind", "#ff6fae"]];
const shipOf = (id) => SHIPS.find((s) => s.id === id) || SHIPS[0];


// The first pilot is yours. Champions of the Grand Tour join your crew when you beat them. Pilots with a price can be hired.
const PILOTS = [
  { id: "roo", name: "Skip", kind: "Kangaroo", say: "Your first pilot." },
  { id: "quokka", name: "Captain Quokka", kind: "Quokka", say: "Smile for the camera. You won't see me again until the finish." },
  { id: "koala", name: "Snooze", kind: "Koala", say: "Wake me up when it's my turn to win." },
  { id: "cocky", name: "Squawk", kind: "Cockatoo", say: "I'm loud, I'm fast and I'm very, very loud." },
  { id: "wombat", name: "Digger", kind: "Wombat", say: "I don't go around asteroids." },
  { id: "platypus", name: "Professor Bill", kind: "Platypus", say: "By my calculations, you'll be second." },
  { id: "echidna", name: "Spike", kind: "Echidna", say: "Stay out of my lane. It's prickly in here." },
  { id: "croc", name: "Snapper", kind: "Crocodile", say: "I've been practising. Snap, snap." },
  { id: "dingo", name: "Commander Dusk", kind: "Dingo", say: "Nobody has ever crossed the line before me out here." },
  { id: "turtle", name: "Shelly", kind: "Sea turtle", say: "I've been racing for a hundred years. I'm in no hurry to lose." },
  { id: "kook", name: "Chuckles", kind: "Kookaburra", say: "Want to hear a joke? You, in first place." },
  { id: "glider", name: "Sherbet", kind: "Sugar glider", say: "I had lollies for breakfast and I can hear colours." },
  { id: "devil", name: "Rumble", kind: "Tassie devil", say: "They named the noise after me." },
  { id: "frog", name: "Croaky", kind: "Green tree frog", price: 600, say: "Hops into any seat you've got." }, { id: "bilby", name: "Biscuit", kind: "Bilby", price: 900, say: "All ears, all the time." }, { id: "emu", name: "Dash", kind: "Emu", price: 1200, say: "Can't fly. Bought a rocket." },
  { id: "penguin", name: "Pip", kind: "Little penguin", price: 1600, say: "Small, neat and always on time for dinner." }, { id: "kitty", name: "Marmalade", kind: "Ginger cat", price: 2000, say: "Will race for tuna." }, { id: "frill", name: "Ruffles", kind: "Frilled lizard", price: 2600, say: "Dressed up for every race." },
  { id: "axo", name: "Bubbles", kind: "Axolotl", price: 3400, say: "Always smiling. Nobody knows why." }, { id: "robot", name: "Unit 7", kind: "Robot", price: 4500, say: "Beep. That was a joke." }, { id: "alien", name: "Zorp", kind: "Alien", price: 6000, say: "Parked nearby and never left." },
];
const pilotOf = (id) => PILOTS.find((p) => p.id === id) || PILOTS[0];

// Grand Tour: 12 places with 5 races each. The fifth race is against the champion.
const PLACES = [
  { id: "station", name: "Kanga Station", say: "High above the Earth, where every pilot starts.", stars: 0, boss: "quokka", ship: "dart", trail: "star", c1: "#4aa8ff", c2: "#123a8c" },
  { id: "moon", name: "Moon Run", say: "Low over the craters, with the Earth on the horizon.", stars: 5, boss: "koala", ship: "ute", trail: "frost", c1: "#d9dde8", c2: "#6b7288" },
  { id: "reef", name: "Coral Deep", say: "A whole planet under water, and the fish are fast.", stars: 12, boss: "turtle", ship: "sub", trail: "bubble", c1: "#5ff0e0", c2: "#0f5f7a", t2: "#ff8ac0" },
  { id: "canyon", name: "Red Dust Canyon", say: "Tight walls, tall rocks and a sky full of dust.", stars: 20, boss: "cocky", ship: "galah", trail: "gum", c1: "#ff9a5a", c2: "#a8371c" },
  { id: "asteroid", name: "Asteroid Alley", say: "A thousand tumbling rocks and one safe path.", stars: 28, boss: "wombat", ship: "dropbear", trail: "ember", c1: "#e8c08a", c2: "#6a4a30" },
  { id: "cloud", name: "Cloud Kingdom", say: "Floating islands, hot air balloons and very good weather.", stars: 36, boss: "kook", ship: "boomerang", trail: "ribbon", c1: "#6fc4ff", c2: "#3a78d0", t2: "#ffb43c" },
  { id: "rings", name: "Ring Rider", say: "Skim the icy rings of a giant planet.", stars: 44, boss: "platypus", ship: "ring", trail: "lime", c1: "#ffe0a8", c2: "#c07a3c" },
  { id: "frost", name: "Frostlight", say: "A frozen moon under dancing green lights.", stars: 53, boss: "echidna", ship: "crystal", trail: "snow", c1: "#a8fff0", c2: "#2272a8" },
  { id: "candy", name: "Candy Comet", say: "Everything here is made of sugar. Even the rocks.", stars: 62, boss: "glider", ship: "pavlova", trail: "hearts", c1: "#ff7ab8", c2: "#c83a80", t2: "#5fe8e0" },
  { id: "jelly", name: "Jelly Nebula", say: "Glowing clouds where giant space jellies drift.", stars: 71, boss: "croc", ship: "croc", trail: "storm", c1: "#ff9ae8", c2: "#6a2ab8" },
  { id: "neon", name: "Neon Harbour", say: "The city that never sleeps, because everybody is racing.", stars: 80, boss: "devil", ship: "tempest", trail: "bolts", c1: "#ff5ad8", c2: "#2a1a7a", t2: "#4fe8ff" },
  { id: "blackhole", name: "Black Hole Bend", say: "The last race. Don't look down.", stars: 90, boss: "dingo", ship: "kestrel", trail: "rainbow", c1: "#ffb84a", c2: "#1a0a2e" },
];

const LEAGUES = [["Tin", "#9aa7b8"], ["Bronze", "#d08a4e"], ["Silver", "#d5deea"], ["Gold", "#ffc93c"], ["Ruby", "#ff5a6e"], ["Sapphire", "#4a90ff"], ["Emerald", "#2fd67f"], ["Comet", "#7dfcff"]];
const LEAGUE_STEP = 100; // points in each league
const leagueOf = (pts) => Math.min(LEAGUES.length - 1, Math.floor(pts / LEAGUE_STEP));

const RANKS = [[1, "Cadet"], [5, "Rookie"], [10, "Flyer"], [15, "Racer"], [20, "Navigator"], [25, "Captain"], [30, "Star Captain"], [35, "Commander"], [40, "Admiral"], [50, "Comet Legend"]];
const rankName = (lv) => RANKS.filter((r) => lv >= r[0]).pop()[1];
const xpNeed = (lv) => 120 + lv * 45;

// Daily missions: three each day, the same for everyone. key = the running total each one counts.
const MISSIONS = [
  { key: "races", n: 3, text: "Finish 3 races", coins: 120 }, { key: "races", n: 5, text: "Finish 5 races", coins: 200 },
  { key: "wins", n: 1, text: "Win a race", coins: 120 }, { key: "wins", n: 3, text: "Win 3 races", coins: 260 },
  { key: "podiums", n: 3, text: "Finish in the top 3, three times", coins: 180 }, { key: "letters", n: 400, text: "Type 400 letters", coins: 140 },
  { key: "letters", n: 900, text: "Type 900 letters", coins: 260 }, { key: "warps", n: 4, text: "Use 4 warps", coins: 140 },
  { key: "sharp", n: 2, text: "Get 97% accuracy in 2 races", coins: 200 }, { key: "perfect", n: 1, text: "Finish a race with no mistakes", coins: 220 },
  { key: "best", n: 1, text: "Beat your average speed", coins: 160 }, { key: "combo50", n: 1, text: "Type 50 keys in a row with no mistakes", coins: 180 },
];

// Medals: get() reads the save file, goals are bronze, silver and gold.
const MEDALS = [
  { id: "races", name: "Frequent flyer", text: "Finish races", goals: [10, 60, 250], get: (s) => s.tot.races },
  { id: "wins", name: "First across the line", text: "Win races", goals: [5, 30, 120], get: (s) => s.tot.wins },
  { id: "letters", name: "Busy fingers", text: "Type letters", goals: [2000, 15000, 75000], get: (s) => s.tot.letters },
  { id: "speed", name: "Speed demon", text: "Reach this speed in a race (words a minute)", goals: [20, 35, 60], get: (s) => Math.round(s.bestWpm) },
  { id: "perfect", name: "Not one mistake", text: "Finish races with perfect typing", goals: [1, 10, 50], get: (s) => s.tot.perfect },
  { id: "combo", name: "On a roll", text: "Keys in a row with no mistakes", goals: [50, 150, 400], get: (s) => s.bestCombo },
  { id: "warps", name: "Warp engineer", text: "Use warps", goals: [15, 100, 400], get: (s) => s.tot.warps },
  { id: "stars", name: "Star collector", text: "Collect Grand Tour stars", goals: [15, 75, 180], get: (s) => tourStars(s) },
  { id: "champs", name: "Champion's champion", text: "Beat Grand Tour champions", goals: [1, 6, 12], get: (s) => PLACES.filter((p) => s.pilots.includes(p.boss)).length },
  { id: "ships", name: "Ship collector", text: "Own ships", goals: [3, 12, 34], get: (s) => s.ships.length },
  { id: "things", name: "Magpie", text: "Collect paint, hats, trails and other extras", goals: [15, 70, 200], get: (s) => collected(s) },
  { id: "hats", name: "Hat stand", text: "Own hats", goals: [2, 10, 25], get: (s) => (s.own.hat || []).length },
  { id: "photo", name: "Photo finish", text: "Win by less than a second", goals: [1, 8, 30], get: (s) => s.tot.photo },
  { id: "friends", name: "Better together", text: "Finish races with friends", goals: [1, 15, 60], get: (s) => s.tot.friends },
  { id: "days", name: "Regular orbit", text: "Race on different days", goals: [3, 15, 50], get: (s) => s.tot.days },
  { id: "practice", name: "Flight school", text: "Finish practice flights", goals: [3, 15, 50], get: (s) => s.tot.practice },
  { id: "league", name: "Moving up", text: "Reach this league", goals: [2, 4, 7], get: (s) => leagueOf(s.bestLeague), show: (n) => LEAGUES[n][0] },
];
const MEDAL_COINS = [150, 500, 1500], MEDAL_NAMES = ["Bronze", "Silver", "Gold"], MEDAL_COLS = ["#d08a4e", "#d5deea", "#ffc93c"];
const BOT_FIRST = ["Zippy", "Turbo", "Cosmic", "Lucky", "Sneaky", "Mighty", "Jazzy", "Dusty", "Bouncy", "Rusty", "Neon", "Solar", "Fizzy", "Snappy", "Speedy", "Jolly", "Lunar", "Wobbly"];
const BOT_LAST = ["Numbat", "Bilby", "Emu", "Possum", "Galah", "Quoll", "Gecko", "Bandicoot", "Dugong", "Brolga", "Goanna", "Pelican", "Wallaby", "Cassowary", "Yabby", "Kookaburra"];
