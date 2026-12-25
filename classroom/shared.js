/* Shared by the teacher and student pages: the game list, skill names, teaching tips and the connection. */
(function () {
  const SUBJECTS = { maths: "Maths", english: "English", hass: "HASS", science: "Science", tech: "Technologies", health: "Health and PE", arts: "The Arts", languages: "Languages" };
  const CORE = ["maths", "english", "hass"]; // what a new class starts with

  // Every game. subjects: what it can ask about (empty means anything). need: what its questions must be like, which
  // CKBank uses to pick ones that suit it: num = whole number answers, len = longest answer, qlen = longest question, topics = only these.
  const game = (kind) => ([id, name, subjects, need, path]) => ({ id, name, subjects: subjects || [], need: need || {}, kind, questions: kind !== "fun", path: path || id + ".html" });
  const LEARN_GAMES = [ // made for learning: answering well is how you do well
    ["word-wilds", "Word Wilds", ["english"], { len: 40, qlen: 170 }, "word-wilds/index.html"], ["word-wilds-3d", "Word Wilds 3D: Wildhaven", ["english"], { len: 40, qlen: 170 }, "word-wilds/haven.html"],
    ["digit-derby", "Digit Derby", ["maths"], { len: 18, qlen: 120 }, "digit-derby/index.html"], ["times-table-blaster", "Times Table Blaster", ["maths"], { num: true, qlen: 24, topics: ["Multiplication", "Division"] }],
    ["turbo-sums", "Turbo Sums", ["maths"], { num: true, qlen: 30 }],
    ["word-scramble", "Word Scramble Café", ["english"], { topics: ["Spelling"] }], ["bobtail-burrows", "Bobtail Burrows", [], { len: 46, qlen: 190 }, "bobtail-burrows/index.html"],
    ["outback-ute", "Outback Ute", [], { len: 40, qlen: 170 }], ["bush-bash", "Bush Bash", [], { len: 50, qlen: 190 }, "bush-bash/index.html"], ["gumnut-guard", "Gumnut Guard", [], { len: 50, qlen: 190 }, "gumnut-guard/index.html"],
  ];
  const ACTION_GAMES = [ // the game stops at set points to ask
    ["tunnel-dash", "Tunnel Dash", [], { len: 26, qlen: 130 }], ["jetpack-adventure", "Jetpack Adventure", [], { len: 30, qlen: 130 }], ["wombat-crossing", "Wombat Crossing", [], { len: 26, qlen: 130 }],
    ["sky-stack", "Sky Stack", [], { len: 28, qlen: 120 }], ["galah-glide", "Galah Glide", [], { len: 30, qlen: 130 }],
    ["cockatoo-catapult", "Cockatoo Catapult", [], { len: 30, qlen: 110 }], ["possum-snack", "Possum Snack", [], { len: 30, qlen: 130 }], ["roo-bounce", "Roo Bounce", [], { len: 30, qlen: 130 }],
    ["billy-cart-blast", "Billy Cart Blast", [], { len: 34, qlen: 140 }], ["dig-down-under", "Dig Down Under", [], { len: 34, qlen: 140 }, "dig-down-under/index.html"], ["splatypus", "Splatypus", [], { len: 34, qlen: 140 }, "splatypus/index.html"],
  ];
  // Strategy and problem solving: no questions from the teacher, and off unless a teacher turns them on
  const FUN_GAMES = [
    ["match-up", "Match Up"], ["camp-prankster", "Camp Prankster"], ["chess", "Chess"], ["checkers", "Checkers"], ["four-in-a-row", "Four in a Row"], ["double-up", "Double Up"], ["mini-sudoku", "Mini Sudoku"],
    ["solitaire", "Solitaire"], ["code-hop", "Code Hop"], ["binary-bulbs", "Binary Bulbs"], ["comet-keys", "Comet Keys", [], {}, "comet-keys/index.html"],
  ];
  const GAMES = LEARN_GAMES.map(game("learn")).concat(ACTION_GAMES.map(game("action")), FUN_GAMES.map(game("fun")));
  const gameById = Object.fromEntries(GAMES.map((g) => [g.id, g]));
  const GONE = { "number-snake": "Number Snake", "fruit-chop": "Fruit Chop", "stitch-shop": "Stitch Shop" }; // taken out, but still named in older results
  const gameName = (id) => (gameById[id] ? gameById[id].name : GONE[id] || id || "");
  // the subjects a game would use under these settings, and why it can't be used ("" when it can)
  const gameSubjects = (g, st) => (g.subjects.length ? g.subjects : Object.keys(SUBJECTS)).filter((s) => st.subjects.includes(s));
  function fits(g, st) {
    if (!g.questions) return "";
    const subs = gameSubjects(g, st); if (!subs.length) return "Needs " + g.subjects.map((s) => SUBJECTS[s]).join(" or ");
    const ok = !window.CKBank || subs.some((s) => { const f = (st.focus && st.focus[s]) || []; return !f.length || f.some((k) => CKBank.can(s, k, g.need)); });
    return ok ? "" : "Doesn't suit the areas you picked";
  }
  // Which games to turn on for a choice of subjects: every game that can ask about one of them. Strategy games stay as they were.
  // before = the settings until now, so a game the teacher turned off by hand stays off. Without it, strategy games are off.
  function suggest(st, before) {
    const byHand = (g) => before && gameSubjects(g, before).length && !before.games.includes(g.id);
    return GAMES.filter((g) => (g.questions ? gameSubjects(g, st).length && !byHand(g) : before && before.games.includes(g.id))).map((g) => g.id);
  }
  const playable = (g, st) => st.games.includes(g.id) && !fits(g, st);

  // A student's own plan ({ maths: { year: 2, focus: ["Addition"] } }) laid over the session's settings. Subjects the teacher has off stay off.
  function personal(st, who) {
    const plan = (who && who.plan) || {}, year = (who && who.year) ?? st.year, out = Object.assign({}, st, { year, years: {}, focus: Object.assign({}, st.focus) });
    for (const s of Object.keys(SUBJECTS)) { const p = plan[s] || {}; out.years[s] = p.year ?? year; if (p.focus && p.focus.length) out.focus[s] = p.focus; }
    return out;
  }

  /* ---------- skills: one name for each question maker in ftg-maths.js, ftg-english.js and ftg-hass.js, in the same order ---------- */
  const A = "Addition", S = "Subtraction", M = "Multiplication", D = "Division", P = "Number patterns", DH = "Doubles and halves", F = "Fractions", DE = "Decimals", PV = "Place value and rounding", PC = "Percentages", NE = "Negative numbers", O = "Powers and order of operations", AV = "Averages";
  const PH = "Letter sounds", PU = "Capitals and punctuation", SP = "Spelling", VO = "Vocabulary", PL = "Plurals and word endings", TE = "Verb tenses", CO = "Compound words", AP = "Apostrophes", HO = "Words that sound the same", AB = "Alphabetical order", WT = "Word types", PR = "Prefixes, suffixes and roots", SE = "Sentences and grammar", FI = "Figurative language";
  const TI = "Days, months and seasons", CM = "Community", AU = "Places in Australia", MA = "Maps and directions", WO = "World geography", LA = "Land and environment", HI = "Australian history", GO = "Government and laws", MO = "Money and resources", FN = "First Nations peoples";
  const TAGS = {
    maths: { 1: [A, S, P, DH], 2: [A, S, DH, P], 3: [A, A, M, S, DH], 4: [A, S, M, D], 5: [M, D, A, F], 6: [M, D, PV, A, F], 7: [M, PV, F, DE], 8: [M, D, D, F, DE], 9: [M, PC, O, DE], 10: [M, O, NE, F], 11: [PC, DE, DE, F], 12: [O, O, NE, AV, PC] },
    english: { 1: [PH, VO, PH, PU], 2: [PH, SP, VO, PL], 3: [PL, TE, CO, PU], 4: [VO, AP, TE, HO, AB], 5: [WT, SP, PR, HO, VO], 6: [WT, PL, PR, SE, TE], 7: [PL, PL, PR, AP, AP, VO], 8: [FI, PL, VO, SE], 9: [FI, SP, AP, VO, SE], 10: [PR, VO, VO, SE], 11: [FI, SP, PR, SE], 12: [VO, SP, FI] },
    hass: { 1: [TI, CM, CM], 2: [TI, AU], 3: [AU, MA], 4: [AU, TI, AU], 5: [AU, AU, GO], 6: [WO, MA, LA], 7: [HI, HI], 8: [HI, HI, AU], 9: [HI, WO], 10: [GO, WO], 11: [GO], 12: [GO, HI] },
  };
  // a few question makers mix topics, so the wording decides
  const WORDS = {
    english: [[/sound\?$/, PH]],
    hass: [[/first people|First Nations|Noongar|Torres Strait|NAIDOC|Country \(|colonisation mean|1967|Mabo|[Tt]erra nullius|Stolen/, FN], [/map|latitude|longitude|equator|contour|sun (rises|sets)/i, MA], [/need\?|want\?|budget|profit|scarcity|export|spend/i, MO], [/renewable|lasts\?|middle of Australia|natural feature|built feature|rubbish/i, LA], [/days are in|months are in|summer in Perth|hot sunny/i, TI], [/democracy|rule and a law|local parks/i, GO]],
  };
  function skillOf(subject, level, gen, q) {
    for (const [re, name] of WORDS[subject] || []) if (re.test(q)) return name;
    const row = TAGS[subject] && TAGS[subject][level];
    return (row && row[gen]) || (subject === "maths" ? "Measurement" : "Mixed questions");
  }
  const TIPS = {
    "Counting": "Count real things every day, touching each one once. Stop and ask how many, what comes next and what comes before.",
    [A]: "Use a number line or MAB blocks to practise making ten and splitting numbers into tens and ones.",
    [S]: "Link each subtraction to an addition fact, then count up to find the difference.",
    [M]: "Build one times table at a time with arrays, starting from the 2s, 5s and 10s they already know.",
    [D]: "Teach it as fact families: 6 × 4 = 24, so 24 ÷ 6 = 4. Sharing counters into equal groups helps too.",
    [P]: "Skip count aloud from different starting numbers and talk about what changes each time.",
    [DH]: "Practise doubles to 20, then use them backwards to find halves.",
    [F]: "Go back to fraction walls and sharing real objects before working with numbers alone.",
    [DE]: "Use money and a place value chart to show tenths and hundredths, and line up the decimal points.",
    [PV]: "Use a place value chart to show digits moving when multiplying by 10 and 100, and number lines for rounding.",
    [PC]: "Start from 50%, 25% and 10% of friendly numbers, then build other percentages from those.",
    [NE]: "Use a vertical number line or thermometer and move up and down past zero.",
    [O]: "Underline the multiplication or brackets first, and read powers aloud as repeated multiplication.",
    [AV]: "Level out towers of blocks to show that the mean is an equal share.",
    [PH]: "Say words slowly and listen for the first, middle and last sounds. Sort pictures by sound.",
    [PU]: "Have students edit short sentences with missing capitals, full stops and question marks.",
    [SP]: "Choose five tricky words a week: look, say, cover, write, check, and talk about the hard part of each word.",
    [VO]: "Collect new words from class reading and sort them into same and opposite meanings.",
    [PL]: "Sort words by ending (s, es, ies, ves) and let students work out each rule.",
    [TE]: "Retell the same short recount as today, yesterday and tomorrow. Keep a class list of irregular verbs.",
    [CO]: "Match halves of compound words on cards and draw what each part means.",
    [AP]: "Separate the two jobs: missing letters (don't) and belonging (Mia's hat). Sort real examples under each.",
    [HO]: "Teach one set at a time with a memory hook, such as the 'here' inside 'there'.",
    [AB]: "Put class names or book titles in order, then move on to words with the same first letter.",
    [WT]: "Colour-code nouns, verbs, adjectives and adverbs in a sentence from the class novel.",
    [PR]: "Build word families from one root and discuss what each part adds to the meaning.",
    [SE]: "Join short sentences with because, although and so, then read both versions aloud.",
    [FI]: "Hunt for similes, metaphors and idioms in picture books, then have students write their own.",
    [TI]: "Use the class calendar daily: what was yesterday, what comes next, which season is it.",
    [CM]: "Talk about local helpers and places, and what people need compared with what they want.",
    [AU]: "Keep a large map of Australia up and add a state, capital or landmark each week.",
    [MA]: "Walk compass directions around the school and read simple maps with a key.",
    [WO]: "Find countries in the news or from students' families on a world map.",
    [LA]: "Sort local features into natural and built, and discuss how people care for them.",
    [HI]: "Build a class timeline so students can see what came before and after.",
    [GO]: "Compare who decides at home, at school, at council and in Parliament.",
    [MO]: "Plan a simple budget for a class event and talk about the choices it forces.",
    [FN]: "Use local Noongar resources and stories, and invite local knowledge holders where you can.",
    "Money": "Set up a pretend shop with real coins. Count on from the price to give change.",
    "Time": "Use a clock with moving hands through the day, and ask how long until the next bell.",
    "Measurement": "Estimate first, then measure real objects and find the difference between two of them.",
    "Shapes and angles": "Sort real objects by faces, edges and corners, and hunt for right angles around the room.",
    "Chance and data": "Roll dice or draw counters, record the results in a table and talk about what is likely.",
    "Word problems": "Act the story out or draw a bar model before choosing the operation.",
    "Reading and text types": "Ask 'what in the text tells you that?' and have students underline the clue.",
    "Living things": "Observe a plant or a minibeast over a few weeks and sort living things by their features.",
    "Materials and change": "Test everyday materials (does it bend, float, melt?) and sort changes into ones that can and can't be undone.",
    "Earth and space": "Track shadows or the Moon for a week, and look at how water and wind move sand.",
    "Forces and energy": "Roll toy cars on different surfaces and try magnets, then name the push or pull each time.",
    "Digital technologies": "Give step-by-step instructions for an everyday task, then fix the steps that don't work.",
    "Design and technologies": "Have students sketch, build, test and improve one small product.",
    "Being healthy and safe": "Practise what to say and do in everyday situations with short role plays.",
    "Movement and sport": "Break the skill into parts, practise it in pairs, then use it in a small game.",
    "Visual arts": "Look closely at one artwork together and name its colours, lines and shapes.",
    "Music": "Clap and chant rhythms before naming them, and compare loud, soft, fast and slow.",
    "Drama, dance and media": "Use quick freeze frames and movement games to bring the words to life.",
    "Languages": "Use the words daily in greetings, the roll and classroom instructions.",
    "Mixed questions": "Look at the individual questions to see what tripped them up.",
  };
  // a specific skill ("Multiplication: 7 times table") uses its topic's tip
  const tip = (skill) => { const t = String(skill).split(": ")[0]; return TIPS[t] || (window.CKBank && CKBank.find("languages", t) ? TIPS["Languages"] : TIPS["Mixed questions"]); };

  /* ---------- year levels: the question engine has two levels for each school year. Year 1 is levels 1 and 2, up to Year 6 at 11 and 12.
     Pre-primary is year 0, at levels -1 and 0. So a year or a level can be 0: check with ?? or == null, never with || ---------- */
  const yearOf = (lv) => Math.max(0, Math.min(6, Math.ceil(Math.floor(lv) / 2)));
  const yearName = (y) => (y ? "Year " + y : "Pre-primary");
  const yearsText = (ys) => { // [3, 4] is "Years 3 and 4", and [0, 1] is "Pre-primary and Year 1"
    const l = ys.filter((y) => y), rest = l.length ? `Year${l.length > 1 ? "s" : ""} ${l.length < 2 ? l[0] : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`}` : "";
    return ys.includes(0) ? yearName(0) + (rest && " and " + rest) : rest;
  };
  const yearText = (lv) => (lv >= 12 ? "End of Year 6 or above" : (Math.floor(lv) % 2 ? "Early " : "Late ") + yearName(yearOf(lv)));

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = new URLSearchParams(location.search);
  const demo = params.has("demo");
  const script = (src) => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Couldn't load " + src)); document.head.appendChild(s); });

  /* ---------- the connection: call("s_find", { p_code }) runs that function in setup.sql, or its copy in demo.js ---------- */
  let client = null, demoReady = null;
  async function call(fn, args = {}, more = {}) { // more goes to fetch: { keepalive: true } lets a save finish while the page closes
    if (demo) {
      demoReady = demoReady || script("demo.js");
      await demoReady;
      return window.CKDemo(fn, JSON.parse(JSON.stringify(args)));
    }
    if (client) { const { data, error } = await client.rpc(fn, args); if (error) throw new Error(error.message || "Something went wrong"); return data; }
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(CKC.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { "Content-Type": "application/json", apikey: CKC.key }, body: JSON.stringify(args), signal: ctl.signal, ...more });
      const text = await r.text(), data = text ? JSON.parse(text) : null;
      if (!r.ok) throw new Error((data && data.message) || "Something went wrong");
      return data;
    } finally { clearTimeout(t); }
  }

  window.CK = { SUBJECTS, CORE, GAMES, gameById, gameName, gameSubjects, fits, suggest, playable, personal, skillOf, tip, yearOf, yearName, yearsText, yearText, esc, demo, params, script, call, useClient: (c) => (client = c) };
})();
