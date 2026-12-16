/* Every topic and skill a teacher can choose, and how a question is picked from them.
   Load after shared.js, games/lib/ftg-maths.js, ftg-english.js, ftg-hass.js and the other bank files.

   A choice is saved as a key: "Multiplication" is the whole topic, "Multiplication: 7 times table" is one skill in it.
   A skill asked outside its levels (a Year 1 student given the 7 times table) uses the closest level it has.
   Levels are 1 to 12, two for each year, with -1 and 0 for Pre-primary (bank-pp.js).

   CKBank.TREE                                 subject -> [{ name, skills: [{ name, lo, hi }] }]
   CKBank.ask(subject, keys, level, n, need)   a question with n answers to choose from. No keys = anything in the subject
   CKBank.can(subject, key, need)              whether a game with those needs can use that choice */
window.CKBank = (function () {
  const { ri, pick, shuffle, mq, dec, cap, not, rows, pairs, words: S } = CKB, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- HASS ---------- */
  const CAPS = [["Western Australia", "Perth"], ["New South Wales", "Sydney"], ["Victoria", "Melbourne"], ["Queensland", "Brisbane"], ["South Australia", "Adelaide"], ["Tasmania", "Hobart"], ["the Northern Territory", "Darwin"], ["Australia", "Canberra"]];
  const WORLD = [["Indonesia", "Jakarta"], ["New Zealand", "Wellington"], ["Japan", "Tokyo"], ["China", "Beijing"], ["India", "New Delhi"], ["Italy", "Rome"], ["France", "Paris"], ["England", "London"], ["Ireland", "Dublin"], ["Egypt", "Cairo"], ["Canada", "Ottawa"], ["Germany", "Berlin"], ["Spain", "Madrid"], ["the Philippines", "Manila"], ["Vietnam", "Hanoi"]];
  const CONT = [["Egypt", "Africa"], ["Kenya", "Africa"], ["China", "Asia"], ["India", "Asia"], ["Japan", "Asia"], ["France", "Europe"], ["Italy", "Europe"], ["Brazil", "South America"], ["Peru", "South America"], ["Canada", "North America"], ["Mexico", "North America"]];
  const NOONGAR = [["Birak", "December and January"], ["Bunuru", "February and March"], ["Djeran", "April and May"], ["Makuru", "June and July"], ["Djilba", "August and September"], ["Kambarang", "October and November"]];
  const SEASON = { summer: S("December January February"), autumn: S("March April May"), winter: S("June July August"), spring: S("September October November") }, DIRS = S("north east south west");
  const order = (l, w) => () => { const i = ri(0, l.length - 1), a = Math.random() < 0.6, j = (i + (a ? 1 : l.length - 1)) % l.length; return mq(`Which ${w} comes ${a ? "after" : "before"} ${l[i]}?`, l[j], not(l.filter((x) => x !== l[i]), l[j]), a ? `${l[i]}, then ${l[j]}.` : `${l[j]}, then ${l[i]}.`); };
  const HASS = {
    "Days, months and seasons": [
      ["Days of the week", 1, 3, order(S("Monday Tuesday Wednesday Thursday Friday Saturday Sunday"), "day")],
      ["Months of the year", 1, 5, order(S("January February March April May June July August September October November December"), "month")],
      ["Seasons", 1, 5, () => { const k = pick(Object.keys(SEASON)), m = pick(SEASON[k]); return mq(`In Australia, which season is ${m} in?`, k, not(Object.keys(SEASON), k), `${cap(k)} is ${SEASON[k].join(", ")}.`); }]],
    "Community": [],
    "Places in Australia": [
      ["Capital cities", 3, 8, () => { const c = pick(CAPS), why = `${c[1]} is the capital of ${c[0]}.`; return Math.random() < 0.6 ? mq(`What is the capital city of ${c[0]}?`, c[1], not(CAPS.map((x) => x[1]), c[1]), why) : mq(`${c[1]} is the capital city of…`, c[0], not(CAPS.map((x) => x[0]), c[0]), why); }],
      ["Famous places", 3, 9, rows([["Uluru is in which state or territory?", "Northern Territory", "Queensland", "Victoria", "Tasmania", "Uluru is in central Australia.", 4], ["The Great Barrier Reef is off the coast of…", "Queensland", "Western Australia", "Tasmania", "Victoria", "It runs along the Queensland coast.", 4], ["Which island near Perth is home to quokkas?", "Rottnest Island", "Kangaroo Island", "Bruny Island", "Phillip Island", "Quokkas live on Rottnest Island (Wadjemup).", 4], ["The Sydney Opera House is in which state?", "New South Wales", "Victoria", "Queensland", "Tasmania", "Sydney is in New South Wales.", 4], ["Which ocean is off the coast of Perth?", "Indian Ocean", "Pacific Ocean", "Arctic Ocean", "Atlantic Ocean", "WA faces the Indian Ocean.", 5], ["The Pinnacles are in which state?", "Western Australia", "Queensland", "Victoria", "New South Wales", "They're near Cervantes, north of Perth.", 6], ["Ningaloo Reef is in which state?", "Western Australia", "Queensland", "Tasmania", "South Australia", "It's near Exmouth.", 7], ["The Bungle Bungles are in which part of WA?", "the Kimberley", "the South West", "Perth", "the Wheatbelt", "They're in Purnululu National Park.", 8]])]],
    "Maps and directions": [
      ["Compass directions", 2, 7, (L) => { const i = ri(0, 3), r = Math.random() < 0.5, o = DIRS[(i + 2) % 4], t = DIRS[(i + (r ? 1 : 3)) % 4]; return L < 4 || Math.random() < 0.4 ? mq(`Which direction is opposite ${DIRS[i]}?`, o, not(DIRS.filter((x) => x !== DIRS[i]), o).concat(DIRS[i]), "North and south are opposite. East and west are opposite.") : mq(`You face ${DIRS[i]} and turn ${r ? "right" : "left"}. Which way do you face now?`, t, not(DIRS, t), "Clockwise: north, east, south, west."); }],
      ["Reading maps", 3, 10, rows([["What does the key on a map show?", "what the symbols mean", "who made it", "the weather", "the price", "It's also called a legend.", 3], ["On most maps, which direction is at the top?", "north", "south", "east", "west", "North is usually at the top.", 3], ["Blue on a map usually shows…", "water", "forest", "roads", "deserts", "Blue is for oceans, lakes and rivers.", 3], ["What does a compass rose show?", "directions", "distances", "symbols", "rivers", "It shows north, south, east and west.", 4], ["What does a map scale tell you?", "real distances", "how heavy the map is", "which way is north", "the map's age", "It compares map distance to real distance.", 7], ["Which lines run across a globe, like the equator?", "latitude", "longitude", "altitude", "scale", "Latitude lines run east to west.", 9]])]],
    "World geography": [
      ["Continents and oceans", 4, 10, (L) => (Math.random() < 0.6 ? pairs(CONT, (p) => `Which continent is ${p[0]} in?`, (p) => `${p[0]} is in ${p[1]}.`)() : rows([["Which is the largest ocean?", "Pacific Ocean", "Indian Ocean", "Arctic Ocean", "Atlantic Ocean", "The Pacific covers about a third of Earth."], ["Which is the largest continent?", "Asia", "Africa", "Europe", "Australia", "Asia is the biggest."], ["How many continents are there?", "7", "5", "6", "8", "There are 7 continents."], ["Which continent is the coldest?", "Antarctica", "Europe", "Asia", "Africa", "Antarctica is covered in ice."], ["Which is the smallest continent?", "Australia", "Europe", "Antarctica", "Africa", "Australia is the smallest."]])(L))],
      ["Countries and their capitals", 6, 12, pairs(WORLD, (p) => `What is the capital city of ${p[0]}?`, (p) => `${p[1]} is the capital of ${p[0]}.`)]],
    "Land and environment": [], "Australian history": [],
    "Government and laws": [
      ["Levels of government", 6, 12, rows([["Who looks after local parks and rubbish bins?", "the local council", "Federal Parliament", "the police", "the army", "Local councils run local services.", 6], ["Who leads the Australian Government?", "the Prime Minister", "the Premier", "the Mayor", "the Principal", "The Prime Minister leads the federal government.", 7], ["Where does Federal Parliament meet?", "Canberra", "Perth", "Sydney", "Melbourne", "Parliament House is in Canberra.", 7], ["Which level of government runs public schools and hospitals?", "state", "local", "federal", "council", "State governments run them.", 8], ["Who leads the WA Government?", "the Premier", "the Prime Minister", "the Mayor", "the King", "Each state has a Premier.", 8], ["Which level of government looks after defence?", "federal", "state", "local", "council", "The federal government runs the army, navy and air force.", 9], ["How many houses are in Federal Parliament?", "2", "1", "3", "6", "The House of Representatives and the Senate.", 10]])]],
    "Money and resources": [],
    "First Nations peoples": [
      ["Noongar seasons", 3, 10, () => { const s = pick(NOONGAR), why = `${s[0]} is ${s[1]}.`; return Math.random() < 0.6 ? mq(`When is the Noongar season ${s[0]}?`, s[1], not(NOONGAR.map((x) => x[1]), s[1]), why) : mq(`Which Noongar season is ${s[1]}?`, s[0], not(NOONGAR.map((x) => x[0]), s[0]), why); }]],
  };

  /* ---------- languages: word lists (Noongar uses only the questions already on the site) ---------- */
  const VOCAB = {
    Italian: "gatto:cat cane:dog pesce:fish uccello:bird rosso:red blu:blue verde:green giallo:yellow uno:one due:two tre:three dieci:ten madre:mother padre:father scuola:school libro:book acqua:water pane:bread grazie:thank_you",
    Indonesian: "kucing:cat anjing:dog ikan:fish burung:bird merah:red biru:blue hijau:green kuning:yellow satu:one dua:two tiga:three sepuluh:ten ibu:mother ayah:father sekolah:school buku:book air:water roti:bread terima_kasih:thank_you",
    Japanese: "neko:cat inu:dog sakana:fish tori:bird aka:red ao:blue midori:green kiiro:yellow ichi:one ni:two san:three juu:ten gakkou:school hon:book mizu:water pan:bread arigatou:thank_you",
    French: "chat:cat chien:dog poisson:fish oiseau:bird rouge:red bleu:blue vert:green jaune:yellow un:one deux:two trois:three dix:ten mère:mother père:father école:school livre:book eau:water pain:bread merci:thank_you",
    Chinese: "māo:cat gǒu:dog yú:fish niǎo:bird hóng:red lán:blue lǜ:green huáng:yellow yī:one èr:two sān:three shí:ten māma:mother bàba:father xuéxiào:school shū:book shuǐ:water xièxie:thank_you",
  };
  const vocab = (lang) => { const l = S(VOCAB[lang]).map((x) => x.replace(/_/g, " ").split(":")); return () => { const p = pick(l), why = `${cap(p[0])} means ${p[1]}.`; return Math.random() < 0.6 ? mq(`In ${lang}, what does "${p[0]}" mean?`, p[1], not(l.map((x) => x[1]), p[1]), why) : mq(`What is the ${lang} word for "${p[1]}"?`, p[0], not(l.map((x) => x[0]), p[0]), why); }; };

  /* ---------- sorting the questions in bank-more.js into topics ---------- */
  const hassTopic = (q, st) => (/first people|First Nations|Noongar|Torres Strait|NAIDOC/.test(q) ? "First Nations peoples" : /\bmap\b|legend|direction|above\?/i.test(q) ? "Maps and directions" : /\bneed\b|"need"|resource|renewable/i.test(q) ? "Money and resources" : /sustainab|national park|climate|near the ocean/i.test(q) ? "Land and environment"
    : /council|local things|local parks|government|\brules?\b|\blaws?\b|Parliament|voting|Constitution/i.test(q) || st === "Civics" ? "Government and laws" : /\bhelps? |borrow|grandparent/i.test(q) || /Community|Family/.test(st) ? "Community" : /Anzac|Australia Day|Fleet|Colon|Hartog|Eureka|\bGold\b|past|long ago|Columbus|Magellan|Gama|expedition|Prime Minister/i.test(q) || st === "History" ? "Australian history"
    : /capital|states|Perth|\bWA\b|Uluru|longest river/i.test(q) ? "Places in Australia" : "World geography");
  const STRAND = { "Biological sciences": "Living things", "Chemical sciences": "Materials and change", Materials: "Materials and change", "Physical sciences": "Forces and energy", Forces: "Forces and energy", Light: "Forces and energy", Health: "Being healthy and safe", Movement: "Movement and sport", "Visual Arts": "Visual arts", Dance: "Drama, dance and media", Drama: "Drama, dance and media", "Media Arts": "Drama, dance and media" };
  const sciTopic = (q) => (/living|alive|plant|animal|lizard|food chain|decomposer|soil important/i.test(q) ? "Living things" : /energy|force|friction|magnet|gravity|battery/i.test(q) && !/minerals/.test(q) ? "Forces and energy" : /rocks? break|soil and rock|river drops|earth’s surface|mineral/i.test(q) ? "Earth and space" : "Materials and change");
  const loose = {}, put = (s, t, r, lv) => ((loose[s] = loose[s] || {})[t] = loose[s][t] || []).push([r[0], r[1], r[2], r[3], r[4], r[5], lv]);
  for (const [k, s] of [["sci", "science"], ["hass", "hass"], ["tech", "tech"], ["hpe", "health"], ["arts", "arts"], ["lang", "languages"]]) {
    for (const [list, lv] of [[CKMore.K2[k], 2], [CKMore.QB[k]["34"], 6], [CKMore.QB[k]["56"], 10]]) list.forEach((r) => put(s, s === "hass" ? hassTopic(r[0], r[6]) : STRAND[r[6]] || r[6], r, lv));
    if (CKMore.BB[k]) [1, 2, 3].forEach((t) => CKMore.BB[k][t].forEach((r) => put(s, s === "hass" ? hassTopic(r[0], "") : sciTopic(r[0]), [r[0], r[1], ...r[2], r[3]], t * 3)));
  }

  /* ---------- the tree ---------- */
  const make = (o) => Object.entries(o).map(([name, skills]) => ({ name, skills: skills.map(([n, lo, hi, go]) => ({ name: n, lo, hi, go })) }));
  for (const t in CKB.hass) HASS[t] = (HASS[t] || []).concat(CKB.hass[t]);
  const TREE = { maths: make(CKB.maths), english: make(CKB.english), hass: make(HASS) };
  for (const s of ["science", "tech", "health", "arts"]) TREE[s] = make(Object.assign(Object.fromEntries(Object.keys(loose[s]).sort().map((t) => [t, []])), CKB[s]));
  TREE.languages = make(Object.fromEntries(["Noongar", ...Object.keys(VOCAB)].map((t) => [t, CKB.languages[t] || []])));
  TREE.languages.forEach((t) => { if (VOCAB[t.name]) t.extra = vocab(t.name); });

  // which of the games' own question makers (games/lib) belong to each topic, worked out once by trying them
  const owned = {};
  function makers(subject) {
    if (owned[subject]) return owned[subject];
    const G = FTGMaths.gens(subject), o = (owned[subject] = {});
    if (G) for (let L = 1; L <= 12; L++) (G[L] || []).forEach((f, gi) => { for (let k = 0; k < 14; k++) { const c = f(); if (!c) continue; const t = CK.skillOf(subject, L, gi, c.q), l = (o[t] = o[t] || []); if (!l.some((x) => x.L === L && x.gi === gi)) l.push({ L, gi, f }); } });
    return o;
  }
  const topicOf = (key) => key.split(": ")[0];
  function find(subject, key) {
    const topic = (TREE[subject] || []).find((t) => t.name === topicOf(key)), skill = topic && key !== topic.name ? topic.skills.find((s) => topic.name + ": " + s.name === key) : null;
    return topic && (skill || key === topic.name) ? { topic, skill } : null;
  }
  // one question from anywhere in a topic, as close to level L as the topic goes
  function fromTopic(subject, t, L) {
    const all = (makers(subject)[t.name] || []).map((g) => ({ lo: g.L, hi: g.L, n: 1, go: () => { for (let k = 0; k < 25; k++) { const c = g.f(); if (c && CK.skillOf(subject, g.L, g.gi, c.q) === t.name) return c; } return null; } })).concat(t.skills.map((s) => ({ lo: s.lo, hi: s.hi, n: 1, go: s.go })));
    const list = loose[subject] && loose[subject][t.name]; if (list) all.push({ lo: 1, hi: 12, n: 2, go: rows(list) }); if (t.extra) all.push({ lo: 1, hi: 12, n: 3, go: t.extra });
    const far = (x) => Math.max(0, x.lo - L, L - x.hi), best = Math.min(...all.map(far)), x = pick(all.filter((y) => far(y) === best).flatMap((y) => Array(y.n).fill(y)));
    if (!x) return null; const lv = clamp(L, x.lo, x.hi), q = x.go(lv); return q && Object.assign(q, { L: lv, skill: t.name });
  }
  function one(subject, key, L) {
    if (key) {
      const f = find(subject, key); if (!f) return null; if (!f.skill) return fromTopic(subject, f.topic, L);
      const lv = clamp(L, f.skill.lo, f.skill.hi), q = f.skill.go(lv); return q && Object.assign(q, { L: lv, skill: key });
    }
    const G = FTGMaths.gens(subject); // a whole subject: the games' own mix for this level, plus topics they don't cover
    if (G && G[L] && Math.random() < 0.6) { const gi = ri(0, G[L].length - 1), q = G[L][gi](); return q && Object.assign(q, { L, skill: CK.skillOf(subject, L, gi, q.q) }); }
    // below Year 1, only topics that have Pre-primary questions
    const here = TREE[subject].filter((t) => (!t.skills.length && L > 0) || t.skills.some((s) => s.lo <= L && s.hi >= L));
    return fromTopic(subject, pick(here.length ? here : TREE[subject]), L);
  }
  // what a game can cope with: need = { num: whole numbers only, len: longest answer, qlen: longest question, topics: only these }
  const fits = (q, need) => (!need.num || /^\d{1,4}$/.test(q.a)) && (!need.len || [q.a, ...q.w].every((o) => o.length <= need.len)) && (!need.qlen || q.q.replace(/⁠/g, "").length <= need.qlen);
  const recent = {};
  function ask(subject, keys, L, n = 3, need = {}) {
    if (!TREE[subject]) return null;
    let pool = (keys || []).filter((k) => find(subject, k));
    if (need.topics) { const k = pool.filter((x) => need.topics.includes(topicOf(x))); pool = k.length ? k : need.topics.filter((x) => find(subject, x)); }
    const seen = (recent[subject] = recent[subject] || []); let q = null, spare = null;
    for (let i = 0; i < 90 && !q; i++) {
      const c = one(subject, pool.length ? pick(pool) : null, clamp(L, -1, 12)); if (!c) continue;
      c.w = [...new Set(c.w)].filter((w) => w !== c.a && (!need.num || /^\d{1,4}$/.test(w))); if (!fits(c, need)) continue;
      if (seen.includes(c.q + c.a)) spare = spare || c; else q = c;
    }
    q = q || spare; if (!q) return null;
    seen.push(q.q + q.a); if (seen.length > 14) seen.shift();
    if (!/^Which/.test(q.q) && q.a !== "" && !isNaN(+q.a)) for (let k = 1; q.w.length < n - 1 && k < 40; k++) { const v = dec(+q.a + k * (k % 2 ? 1 : -1)); if (v !== q.a && !q.w.includes(v) && !v.startsWith("-")) q.w.push(v); }
    // expect is how long it should take. Pre-primary get longer, because they're still learning to read
    // end every question the same way, so each game shows it the same way
    const sum = subject === "maths" && !/\?|…|___/.test(q.q); if (sum) q.q += " = ?"; else if (!/\?/.test(q.q)) q.q = /___/.test(q.q) ? q.q.replace(/([\w_])$/, "$1.") + " Which fits?" : q.q.replace(/\.$/, "") + "?";
    return Object.assign(q, { opts: shuffle([q.a, ...shuffle(q.w).slice(0, n - 1)]), sid: subject, expect: 3000 + q.q.length * 120 + q.L * 250 + (q.L < 1 ? 4000 : 0), full: sum ? q.q.replace("?", q.a) : q.q + " " + q.a });
  }
  const known = {};
  function can(subject, key, need = {}) { // worked out by trying it, then remembered
    const id = [subject, key, JSON.stringify(need)].join("|"); if (id in known) return known[id];
    const f = find(subject, key); let ok = false;
    if (f && (!need.topics || need.topics.includes(f.topic.name))) for (let i = 0; i < 60 && !ok; i++) { const c = one(subject, key, (i % 12) + 1); ok = !!c && fits(c, need); }
    return (known[id] = ok);
  }
  return { TREE, ask, can, find, topicOf };
})();
