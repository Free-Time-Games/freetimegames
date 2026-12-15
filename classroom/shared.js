/* Shared by the teacher and student pages: the game list, skill names, teaching tips and the connection. */
(function () {
  const SUBJECTS = { maths: "Maths", english: "English", hass: "HASS" };

  // Games with questions built in. Every answer is recorded, and the teacher's subjects and level are used.
  const QUESTION_GAMES = [
    ["tunnel-dash", "Tunnel Dash", ["maths", "english", "hass"]], ["jetpack-adventure", "Jetpack Adventure", ["maths", "english", "hass"]],
    ["wombat-crossing", "Wombat Crossing", ["maths", "english"]], ["sky-stack", "Sky Stack", ["maths"]], ["galah-glide", "Galah Glide", ["maths"]],
    ["cockatoo-catapult", "Cockatoo Catapult", ["english"]], ["possum-snack", "Possum Snack", ["english"]], ["roo-bounce", "Roo Bounce", ["hass"]],
  ];
  // Games without questions of their own. The student page pauses these every few minutes for a question break.
  const BREAK_GAMES = [
    ["chess", "Chess"], ["checkers", "Checkers"], ["four-in-a-row", "Four in a Row"], ["double-up", "Double Up"], ["mini-sudoku", "Mini Sudoku"],
    ["solitaire", "Solitaire"], ["code-hop", "Code Hop"], ["binary-bulbs", "Binary Bulbs"], ["billy-cart-blast", "Billy Cart Blast"], ["stitch-shop", "Stitch Shop"],
  ];
  const GAMES = QUESTION_GAMES.map(([id, name, subjects]) => ({ id, name, subjects, questions: true }))
    .concat(BREAK_GAMES.map(([id, name]) => ({ id, name, subjects: [], questions: false })));
  const gameById = Object.fromEntries(GAMES.map((g) => [g.id, g]));
  const gameName = (id) => (gameById[id] ? gameById[id].name : id || "");
  const playable = (g, st) => st.games.includes(g.id) && (!g.questions || g.subjects.some((s) => st.subjects.includes(s)));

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
    "Measurement": "Estimate first, then measure real objects and find the difference between two of them.",
    "Mixed questions": "Look at the individual questions to see what tripped them up.",
  };

  /* ---------- year levels: the question engine has two levels for each school year ---------- */
  const yearOf = (lv) => Math.max(1, Math.min(6, Math.ceil(Math.floor(lv) / 2)));
  const yearText = (lv) => (lv >= 12 ? "End of Year 6 or above" : (Math.floor(lv) % 2 ? "Early Year " : "Late Year ") + yearOf(lv));

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = new URLSearchParams(location.search);
  const demo = params.has("demo");
  const script = (src) => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Couldn't load " + src)); document.head.appendChild(s); });

  /* ---------- the connection: call("s_find", { p_code }) runs that function in setup.sql, or its copy in demo.js ---------- */
  let client = null, demoReady = null;
  async function call(fn, args = {}) {
    if (demo) {
      demoReady = demoReady || script("demo.js");
      await demoReady;
      return window.CKDemo(fn, JSON.parse(JSON.stringify(args)));
    }
    if (client) { const { data, error } = await client.rpc(fn, args); if (error) throw new Error(error.message || "Something went wrong"); return data; }
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(CKC.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { "Content-Type": "application/json", apikey: CKC.key }, body: JSON.stringify(args), signal: ctl.signal });
      const text = await r.text(), data = text ? JSON.parse(text) : null;
      if (!r.ok) throw new Error((data && data.message) || "Something went wrong");
      return data;
    } finally { clearTimeout(t); }
  }

  window.CK = { SUBJECTS, GAMES, gameById, gameName, playable, skillOf, TIPS, yearOf, yearText, esc, demo, params, script, call, useClient: (c) => (client = c) };
})();
