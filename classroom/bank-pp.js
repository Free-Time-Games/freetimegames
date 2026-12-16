/* Pre-primary questions. Load after the other bank files and before bank.js.
   Pre-primary is year 0, so its levels are -1 (early) and 0 (late), just under Year 1's 1 and 2. A skill that goes up to 1 is also
   used at the start of Year 1, and any student who finds early Year 1 hard drops down to these by themselves.

   Most Pre-primary students can't read much yet, so keep questions very short and use pictures. Only use pictures that are on older iPads too.
   A line is [skill, lowest level, highest level, question maker]. They're added to the front of the topic with that name (see bank-maths.js for the helpers). */
(function () {
  const { ri, pick, mq, cap, not, rows, words: S } = CKB, rep = (e, n) => Array(n).fill(e).join(""), tr = (t) => t.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
  const group = (e, n) => Array(n).fill(e).join("⁠"); // pictures that stay together on one line (the joiner between them can't be seen)
  const num = (q, a, why, min = 0) => mq(q, a, [a - 1, a + 1, a + 2, a - 2].filter((v) => v >= min), why);
  // "question|right|wrong|wrong|wrong" on each line. The reason is made from the answer unless there's a sixth part
  const ask = (text) => { const l = tr(text); return rows(l.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5] || `The answer is ${r[1]}.`])); };
  // [picture, word] lists: ask about the picture, and use other words from the list as the wrong answers
  const seen = (list, q, why) => () => { const p = pick(list); return mq(q(p), p[1], not([...new Set(list.map((x) => x[1]))], p[1]), why ? why(p) : `It's ${p[1]}.`); };
  const pics = (t) => S(t).map((x) => x.split(":"));
  const add = (subject, topics) => { const o = (CKB[subject] = CKB[subject] || {}); for (const t in topics) o[t] = topics[t].concat(o[t] || []); };

  /* ---------- maths ---------- */
  const THING = S("🍎 🍌 🐶 🐱 🐟 ⭐ 🚗 🌸 🐞 🎈"), top = (L, a, b) => (L < 0 ? a : b), ORD = S("zero one two three four five six seven eight nine ten");
  add("maths", {
    Counting: [
      ["Counting pictures to 10", -1, 1, (L) => { const n = ri(L < 0 ? 1 : 3, top(L, 5, 10)); return num(`How many? ${rep(pick(THING), n)}`, n, `Touch each one as you count. There are ${n}.`, 1); }],
      ["The number before or after", -1, 1, (L) => { const up = Math.random() < 0.6, n = ri(up ? 1 : 2, top(L, 9, 19)), a = up ? n + 1 : n - 1; return num(`What number is ${up ? "after" : "before"} ${n}?`, a, up ? `${n}, ${a}.` : `${a}, ${n}.`); }],
      ["Counting on and back", -1, 1, (L) => { const m = top(L, 10, 20), up = L < 0 || Math.random() < 0.6, s = ri(1, m - 3), l = [s, s + 1, s + 2, s + 3]; if (!up) l.reverse(); return num(`What comes next? ${l.slice(0, 3).join(", ")}`, l[3], `${l.join(", ")}.`); }],
      ["More and less", -1, 1, (L) => {
        if (L < 0 || Math.random() < 0.4) { const e = pick(THING), n = ri(3, 6), less = Math.random() < 0.4, a = less ? 1 : n; return mq(`Which has the ${less ? "least" : "most"}?`, rep(e, a), less ? [rep(e, 3), rep(e, 5)] : [rep(e, n - 1), rep(e, n - 2)], "Count each group, or match them up one by one."); }
        const a = ri(6, 20), big = Math.random() < 0.6, o = big ? [a - ri(1, 2), a - ri(3, 5)] : [a + ri(1, 2), a + ri(3, 5)]; return mq(`Which number is the ${big ? "biggest" : "smallest"}?`, a, o, `${a} is the ${big ? "biggest" : "smallest"}.`); }],
      ["Number words to 10", -1, 1, () => { const n = ri(1, 10); return Math.random() < 0.5 ? mq(`Which number is ${ORD[n]}?`, n, [n + 1, Math.abs(n - 1), n + 2], `${cap(ORD[n])} is ${n}.`) : mq(`Which word is ${n}?`, ORD[n], not(ORD.slice(1), ORD[n]), `${n} is ${ORD[n]}.`); }]],
    Addition: [
      ["Adding pictures", -1, 1, (L) => { const m = top(L, 3, 5), a = ri(1, m), b = ri(1, m), e = pick(THING); return num(`${group(e, a)} + ${group(e, b)}`, a + b, `${a} and ${b} more makes ${a + b}.`, 1); }],
      ["Adding to 5", -1, 1, () => { const a = ri(1, 4), b = ri(1, 5 - a); return num(`${a} + ${b}`, a + b, `Start at ${a} and count on ${b}.`); }]],
    Subtraction: [
      ["Taking away with pictures", -1, 1, (L) => { const a = ri(2, top(L, 5, 10)), b = ri(1, Math.min(a - 1, 3)); return num(`${a} ${pick(S("🍪 🍓 🍇 🍎"))}. Eat ${b}. How many left?`, a - b, `${a} take away ${b} leaves ${a - b}.`); }],
      ["Taking away from 5", 0, 1, () => { const a = ri(2, 5), b = ri(1, a); return num(`${a} − ${b}`, a - b, `Start at ${a} and count back ${b}.`); }]],
    Multiplication: [["Equal groups with pictures", 0, 1, () => { const [g, n] = pick([[2, 2], [3, 2], [2, 3]]), e = pick(THING); return num(`How many? ${Array(g).fill(group(e, n)).join(" ")}`, g * n, `${g} groups of ${n} make ${g * n}.`, 1); }]],
    Division: [["Sharing with pictures", 0, 1, () => { const a = ri(1, 5), e = pick(S("🍪 🍓 🍎 🎈 🍬")); return num(Math.random() < 0.5 ? `${a * 2} ${e} for 2 kids. Each?` : `2 kids share ${a * 2} ${e}. How many each?`, a, `Give one to each, over and over. They get ${a} each.`); }]],
    "Number patterns": [["Colour and picture patterns", -1, 1, (L) => { const s = pick([S("🔴 🔵 🟢"), S("⭐ 🌙 🌸"), S("🐶 🐱 🐟"), S("🍎 🍌 🍇")]), p = L < 0 ? [0, 1] : pick([[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]]), l = Array.from({ length: p.length * 2 + ri(0, p.length - 1) }, (_, i) => s[p[i % p.length]]), a = s[p[l.length % p.length]]; return mq(`What comes next? ${l.join("")}`, a, s.filter((x) => x !== a), `The pattern is ${p.map((i) => s[i]).join("")}, again and again.`); }]],
    "Place value and rounding": [["Numbers 11 to 20", 0, 1, () => { const n = ri(1, 10); return num(`10 + ${n}`, 10 + n, `10 and ${n} more is ${10 + n}.`); }]],
    Time: [
      ["Morning, afternoon and night", -1, 1, ask(`When do you eat breakfast? 🥣|morning|afternoon|night
        When do you go to sleep? 😴|night|morning|lunch time
        When do we see the moon best? 🌙|night|morning|lunch time
        When do you go home from school? 🏫|afternoon|morning|night
        When do you wake up? ⏰|morning|night|afternoon
        What do you do first in the day?|wake up|eat lunch|go to bed
        What do you do last in the day?|go to bed|eat lunch|wake up
        What takes longer?|a day at school|brushing teeth|one clap
        What is quickest?|one clap|a day at school|sleeping all night`)],
      ["Days of the week in order", 0, 1, () => { const d = S("Monday Tuesday Wednesday Thursday Friday Saturday Sunday"), i = ri(0, 6), a = d[(i + 1) % 7]; return mq(`What day is after ${d[i]}?`, a, not(d.filter((x) => x !== d[i]), a), `${d[i]}, then ${a}.`); }]],
    Measurement: [["Big, long, heavy and full", -1, 1, ask(`Which one is the biggest?|🐘 elephant|🐱 cat|🐜 ant
      Which one is the smallest?|🐜 ant|🐶 dog|🐘 elephant
      Which one is the heaviest?|🚌 bus|📘 book|🍎 apple
      Which one is the lightest?|🎈 balloon|🚗 car|📘 book
      Which one is the tallest?|🌳 tree|🌷 flower|🐱 cat
      Which one is the longest?|🚂 train|✏️ pencil|🔑 key
      Which one is the shortest?|🔑 key|🐍 snake|🚂 train
      Which one holds the most water?|🛁 bath|☕ cup|🥄 spoon
      Which one holds the least water?|🥄 spoon|🛁 bath|☕ cup
      Which one is heavier than you?|🐴 horse|🍌 banana|🐭 mouse`)]],
    "Shapes and angles": [
      ["Naming shapes", -1, 1, seen(pics("🔴:circle 🔺:triangle 🟦:square ⭐:star 🍪:circle ⛺:triangle 🧡:heart 🕐:circle 🖼️:rectangle 🚪:rectangle"), (p) => `What shape is this? ${p[0]}`)],
      ["3D shapes around us", 0, 1, seen(pics("⚽:ball 🎲:box 🍦:cone 🥫:can 🏀:ball 🎁:box 🔋:can").map(([e, w]) => [e, { ball: "sphere", box: "cube", cone: "cone", can: "cylinder" }[w]]), (p) => `What 3D shape is ${p[0]} like?`)]],
    "Chance and data": [["Reading picture graphs", 0, 1, () => { const [a, b] = pick([["🍎", "🍌"], ["🐶", "🐱"], ["🚗", "🚲"], ["🍦", "🍕"]]), x = ri(2, 5), y = ri(1, x - 1), flip = Math.random() < 0.5; return mq(`Which has more? ${flip ? rep(b, y) + " " + rep(a, x) : rep(a, x) + " " + rep(b, y)}`, a, [b, "the same"], `There are ${x} ${a} and ${y} ${b}.`); }]],
    Location: [["On, under, in and behind", -1, 1, ask(`You sleep ___ a bed 🛏️|in|under|behind
      Shoes go ___ your feet 👟|on|over|behind
      Fish swim ___ the water 🐟|in|on top of|behind
      Birds fly ___ our heads 🐦|over|under|in
      Your feet are ___ the table when you eat|under|on|over
      A hat goes ___ your head 🎩|on|in|under
      What is the opposite of up? ⬆️|down|in|over
      What is the opposite of in?|out|up|on
      What is the opposite of in front?|behind|on|up`)]],
    "Word problems": [["Picture stories", 0, 1, () => { const e = pick(S("🐦 🐸 🐞 🐟 🦋")), a = ri(2, 7), b = ri(1, 3), up = Math.random() < 0.6 || a <= b; return up ? num(`${a} ${e}. Then ${b} more come. How many?`, a + b, `${a} and ${b} more is ${a + b}.`) : num(`${a} ${e}. Then ${b} go away. How many?`, a - b, `${a} take away ${b} is ${a - b}.`); }]],
  });

  /* ---------- English ---------- */
  const SOUND = pics("🐱:cat 🐶:dog 🐟:fish 🐷:pig 🥚:egg 🐜:ant 🍎:apple 🐝:bee 🦁:lion 🐵:monkey 🌙:moon 👃:nose 🐙:octopus 🐧:penguin 🤖:robot 🐍:snake 🐢:turtle ☂️:umbrella 🕸️:web 🦓:zebra 🎩:hat 🔑:key 🥛:milk 🦘:kangaroo 🐴:horse 🚌:bus 🍌:banana 🌈:rainbow 🍋:lemon 🦆:duck 🐐:goat");
  const CVC = pics("🐱:cat:cot,can 🐶:dog:dig,dot 🐷:pig:peg,pit 🌞:sun:sit,fun 🚌:bus:bug,bun 🎩:hat:hot,hit 🛏️:bed:bad,bud 🐔:hen:hit,ten 🦊:fox:fix,fog 📦:box:bag,bus 🐞:bug:bag,big 🖊️:pen:pan,pin 🗺️:map:mop,mat 🦇:bat:bit,but 🥫:tin:ten,tan 🐀:rat:rot,run 🦵:leg:log,lip 👄:lip:lap,leg 🚐:van:vet,fan");
  const LETTERS = [..."abcdefghijklmnopqrstuvwxyz"], alike = { c: "kq", k: "cq", q: "kc", i: "l", l: "i", o: "q", p: "q" };
  const RHYME = [["cat", "🎩 hat"], ["dog", "🐸 frog"], ["bee", "🌳 tree"], ["star", "🚗 car"], ["moon", "🥄 spoon"], ["cake", "🐍 snake"], ["mouse", "🏠 house"], ["goat", "⛵ boat"], ["bear", "🍐 pear"], ["sock", "🕐 clock"], ["fox", "📦 box"], ["king", "💍 ring"], ["sun", "🏃 run"]];
  const GROUPS = { animal: S("🐶_dog 🐱_cat 🐟_fish 🐸_frog 🦆_duck"), food: S("🍎_apple 🍞_bread 🧀_cheese 🍌_banana"), "thing you wear": S("👟_shoe 🎩_hat 🧦_sock 👕_shirt"), "thing you ride in": S("🚗_car 🚌_bus 🚂_train ⛵_boat") };
  add("english", {
    "Letter sounds": [
      ["First sounds with pictures", -1, 1, () => { const [e, w] = pick(SOUND), a = w[0]; return mq(`What sound does ${e} start with?`, a, not(LETTERS.filter((l) => !(alike[a] || "").includes(l) && !"xqy".includes(l)), a), `${cap(w)} starts with ${a}.`); }],
      ["Last sounds", 0, 1, () => { const [e, w] = pick(CVC.filter((x) => x[1] !== "fox" && x[1] !== "box")), a = w[2]; return mq(`What sound is at the end of ${e} ${w}?`, a, not([...new Set(CVC.map((x) => x[1][2]).concat(w[0]))].filter((l) => l !== "x"), a), `Say it slowly: ${[...w].join("-")}.`); }],
      ["Big and small letters", -1, 1, () => { const a = pick(LETTERS.filter((l) => l !== "i" && l !== "l")), up = Math.random() < 0.5, f = (l) => (up ? l : l.toUpperCase()); return mq(`Which is the ${up ? "small" : "big"} letter for ${up ? a.toUpperCase() : a}?`, f(a), not(LETTERS, a).map(f), `${a.toUpperCase()} and ${a} are the same letter.`); }],
      ["Rhymes with pictures", -1, 1, () => { const r = pick(RHYME); return mq(`Which one rhymes with ${r[0]}?`, r[1], not(RHYME.map((x) => x[1]), r[1]), `${cap(r[0])} and ${r[1].split(" ")[1]} sound the same at the end.`); }],
      ["Clapping words", 0, 1, () => { const [e, w, n] = pick(S("🐱:cat:1 🐶:dog:1 🍌:banana:3 🍎:apple:2 🐘:elephant:3 🐵:monkey:2 🦘:kangaroo:3 ☂️:umbrella:3 🐢:turtle:2 🐟:fish:1 🤖:robot:2 🌈:rainbow:2 🐙:octopus:3 ⭐:star:1").map((x) => x.split(":"))); return num(`How many claps in ${w}? ${e}`, +n, `Clap it as you say it: ${n}.`, 1); }],
      ["sh, ch, th and wh", 0, 1, () => { const [e, w, a] = pick(S("🐑:sheep:sh 🦈:shark:sh 🐚:shell:sh 👟:shoe:sh 🚢:ship:sh 🐔:chicken:ch 🧀:cheese:ch 🍒:cherry:ch 👍:thumb:th 🐳:whale:wh").map((x) => x.split(":"))); return mq(`${e} ${w.replace(a, "__")}. Which letters are missing?`, a, not(["sh", "ch", "th", "wh"], a), `${cap(w)} starts with ${a}.`); }]],
    Spelling: [
      ["Reading three-letter words", -1, 1, () => { const [e, w, x] = pick(CVC); return mq(`Which word is ${e}?`, w, x.split(","), `${[...w].join("-")}, ${w}.`); }],
      ["The missing letter", 0, 1, () => { const [e, w] = pick(CVC), i = pick([0, 1, 2]), a = w[i]; return mq(`${e} ${w.slice(0, i)}_${w.slice(i + 1)}. Which letter is missing?`, a, not(i === 1 ? [..."aeiou"] : [..."bdgmnprst"], a), `${[...w].join("-")}, ${w}.`); }],
      ["Tricky words in sentences", 0, 1, ask(`I ___ a dog 🐶|see|the|of|is
        This is ___ me 🎁|for|was|has|am
        ___ am five 🎂|I|The|Is|Of
        The cat ___ on the mat 🐱|is|the|for|you
        We ___ run 🏃|can|the|of|is
        Look at ___ sun 🌞|the|is|am|can
        She ___ a red hat 🎩|has|of|am|the
        Mum and I ___ to the shop 🏪|go|is|the|was
        ___ you like cake? 🍰|Do|Is|The|Of
        He ___ sad 😢|was|the|for|you
        A cup ___ milk 🥛|of|is|you|see`)]],
    Vocabulary: [
      ["Naming pictures", -1, 1, seen(pics("🐸:frog 🦆:duck 🐟:fish 🌳:tree 🚗:car 🏠:house 🌙:moon ⭐:star 🎂:cake 🦋:butterfly 🐘:elephant 🌈:rainbow ✈️:plane 🚂:train 👟:shoe 🔑:key"), (p) => `What is this? ${p[0]}`)],
      ["Sorting things into groups", -1, 1, () => { const k = pick(Object.keys(GROUPS)), f = (x) => x.replace("_", " "), a = f(pick(GROUPS[k])); return mq(k === "food" ? "Which one is food?" : `Which one is ${/^a/.test(k) ? "an" : "a"} ${k}?`, a, not(Object.keys(GROUPS), k).map((g) => f(pick(GROUPS[g]))), k === "food" ? "You can eat it." : `It's ${/^a/.test(k) ? "an" : "a"} ${k}.`); }],
      ["Easy opposites", -1, 1, ask(`What is the opposite of big?|small|tall|red
        What is the opposite of hot? 🔥|cold|wet|fast
        What is the opposite of day? 🌞|night|sun|cold
        What is the opposite of happy? 😀|sad|big|fast
        What is the opposite of fast? 🐇|slow|big|hot
        What is the opposite of wet? 💧|dry|hot|up
        What is the opposite of open?|shut|big|in
        What is the opposite of full?|empty|tall|wet`)]],
    "Plurals and word endings": [["One or more than one", 0, 1, () => { const [e, w] = pick(pics("🐱:cat 🐶:dog 🚗:car 🐸:frog 🌳:tree 🐝:bee 🎩:hat 🦆:duck ⭐:star")), n = ri(1, 4); return mq(`Which word fits? ${rep(e, n)}`, n > 1 ? w + "s" : w, [n > 1 ? w : w + "s", w + "es"], n > 1 ? "Add s when there's more than one." : "There's only one, so no s."); }]],
    "Capitals and punctuation": [["Starting and ending a sentence", 0, 1, ask(`What goes at the end of a sentence?|a full stop|a capital letter|a space
      What starts a sentence?|a capital letter|a full stop|a number
      What goes between words?|a space|a full stop|a capital letter
      Which one is right?|I can run.|i can run.|I can run
      Which one is right?|The cat sat.|the cat sat.|The cat sat
      Which one is right?|We like cake.|we like cake.|We like cake
      Which name is right?|Sam|sam|sAm
      Which name is right?|Mia|mia|miA`)]],
    "Word types": [
      ["People, places, animals and things", 0, 1, () => { const g = { person: S("👮_police 👩‍🏫_teacher 👶_baby 👵_grandma"), place: S("🏖️_beach 🏫_school 🏥_hospital 🏪_shop"), animal: S("🐶_dog 🐘_elephant 🦘_kangaroo 🐧_penguin"), thing: S("✏️_pencil 🔑_key 🎈_balloon ☂️_umbrella") }, f = (x) => x.replace("_", " ").replace("police", "police officer"), k = pick(Object.keys(g)); return mq(`Which one is ${k === "animal" ? "an" : "a"} ${k}?`, f(pick(g[k])), not(Object.keys(g), k).filter((x) => !(k === "thing" && x === "animal")).map((x) => f(pick(g[x]))), `It names ${k === "animal" ? "an" : "a"} ${k}.`); }],
      ["Describing words", 0, 1, ask(`Which word tells about 🔥?|hot|cold|soft
        Which word tells about ❄️?|cold|hot|loud
        Which word tells about 🐘?|big|tiny|green
        Which word tells about 🐜?|tiny|huge|loud
        Which word tells about 🐇?|fluffy|hard|spiky
        Which word tells about 🍋?|yellow|purple|furry
        Which word tells about 🌵?|spiky|soft|wet
        Which word tells about 🐌?|slow|fast|loud`)]],
    "Sentences and grammar": [["Who and what", 0, 1, () => { const who = S("dog cat frog duck boy girl man"), a = pick(who), v = pick(S("ran sat hid slept ate")); return Math.random() < 0.6 ? mq(`The ${a} ${v}. Who ${v}?`, `the ${a}`, not(who, a).map((x) => `the ${x}`), `The ${a} ${v}.`) : mq(`The ${a} ${v}. What did the ${a} do?`, v, not(S("ran sat hid slept ate"), v), `The ${a} ${v}.`); }]],
    "Writing different texts": [["Parts of a story", 0, 1, ask(`What comes first in a story? 📖|the beginning|the end|the middle
      What comes last in a story? 📖|the end|the beginning|the middle
      Who is in a story?|the characters|the pages|the cover
      Where a story happens is the…|setting|title|ending
      The name of a book is the…|title|setting|ending
      The person who writes a book is the…|author|driver|baker`)]],
  });

  /* ---------- HASS ---------- */
  add("hass", {
    Community: [
      ["My family", -1, 1, ask(`Your mum's mum is your…|grandma|sister|aunty
        Your dad's dad is your…|grandpa|brother|uncle
        Your mum's sister is your…|aunty|grandma|cousin
        Your dad's brother is your…|uncle|grandpa|cousin
        Your aunty's child is your…|cousin|grandma|uncle
        Who is the oldest? 👵|grandma|baby|big brother
        Who is the youngest? 👶|baby|grandpa|mum
        Are all families the same?|no, families are different|yes, all the same|only at school`)],
      ["Special days", -1, 1, ask(`What do you blow out on a birthday? 🎂|candles|bubbles|whistles
        What day is for saying thanks to mums? 💐|Mother's Day|Father's Day|Anzac Day
        What day is for saying thanks to dads?|Father's Day|Mother's Day|Anzac Day
        What flower helps us remember soldiers?|a red poppy|a daisy|a sunflower
        On Anzac Day we…|remember soldiers|hunt for eggs|blow out candles
        What colour do we wear on Harmony Day? 🧡|orange|black|grey
        Do all families have the same special days?|no, they can be different|yes, always|only in winter`)],
      ["Places we go", -1, 1, ask(`Where do you borrow books? 📚|library|beach|pool
        Where do you go if you are very sick?|hospital|playground|shop
        Where do you buy food? 🛒|shop|library|park
        Where do you build sandcastles?|beach|library|hospital
        Where do planes land? ✈️|airport|beach|farm
        Where do cows live? 🐄|farm|school|shop
        Where do you go to learn? 🎒|school|airport|beach
        Where do you go on swings?|playground|hospital|shop`)]],
    "Days, months and seasons": [["Yesterday, today and tomorrow", 0, 1, () => { const d = S("Monday Tuesday Wednesday Thursday Friday Saturday Sunday"), i = ri(0, 6), t = Math.random() < 0.6, a = d[(i + (t ? 1 : 6)) % 7]; return mq(`Today is ${d[i]}. What day ${t ? "is tomorrow" : "was yesterday"}?`, a, not(d.filter((x) => x !== d[i]), a), t ? `${d[i]}, then ${a}.` : `${a}, then ${d[i]}.`); }]],
    "Places in Australia": [["Our country and state", 0, 1, ask(`What country do we live in? 🦘|Australia|Africa|Italy
      Which state is Perth in?|Western Australia|Queensland|Tasmania
      What is Perth?|a city|a country|an ocean
      Which animal is from Australia?|🦘 kangaroo|🐘 elephant|🦁 lion
      Australia has water all around it. It is an…|island|animal|oven
      Which one is an Australian animal?|🐨 koala|🐼 panda|🐯 tiger`)]],
    "Maps and directions": [["Maps and globes", 0, 1, ask(`Which one is round like Earth? 🌏|a globe|a map|a book
      Which one is flat?|a map|a globe|a ball
      What helps you find a place? 🗺️|a map|a spoon|a hat
      A map shows places from…|above|under|inside
      What colour is water on a map? 🌊|blue|red|orange
      On a treasure map, X shows…|the treasure|the weather|the time`)]],
    "Land and environment": [["Looking after places", -1, 1, ask(`Where does rubbish go? 🗑️|in the bin|on the grass|in the sea
      What can you do with an empty box? 📦|use it again|throw it on the road|put it in the sea
      How can you save water? 🚰|turn off the tap|leave the tap on|tip it out
      What do trees give birds? 🌳|a home|shoes|lollies
      You see litter at the park. What can you do?|put it in the bin|kick it|hide it
      Plants in the garden need…|water|paint|socks`)]],
  });

  /* ---------- science ---------- */
  add("science", {
    "Living things": [
      ["Living or not living", -1, 1, () => { const L1 = S("🐶_dog 🌳_tree 🐟_fish 🌻_flower 🐦_bird 🐛_caterpillar 🦘_kangaroo"), N = S("🚗_car ⚽_ball 🤖_robot 👟_shoe 📘_book ☂️_umbrella 🥄_spoon"), f = (x) => x.replace("_", " "), y = Math.random() < 0.6, a = pick(y ? L1 : N); return mq(`Which one is ${y ? "living" : "not living"}?`, f(a), not(y ? N : L1, a).map(f), y ? "Living things grow and need food and water." : "It doesn't grow, eat or drink."); }],
      ["What living things need", -1, 1, ask(`What do plants need? 🌻|water and sun|toys|shoes
        What do pets need every day? 🐶|food and water|a phone|a car
        What do we breathe?|air|milk|sand
        What do you need when you are thirsty?|water|a hat|a book
        Which do you need to live?|food|lollies|a TV
        Where does a plant's water go in?|roots|flower|fruit`)],
      ["Animals and how they move", -1, 1, ask(`What does a bird fly with? 🐦|wings|fins|paws
        What does a fish swim with? 🐟|fins|wings|feet
        How many legs does a dog have? 🐶|4|2|6
        How many legs does a bird have? 🐦|2|4|6
        How does a snake move? 🐍|it slides|it hops|it flies
        How does a kangaroo move? 🦘|it hops|it swims|it slides
        Where does a fish live?|in water|in a tree|in a nest
        Which one can fly?|🦋 butterfly|🐢 turtle|🐴 horse
        Which one can swim?|🐬 dolphin|🐔 chicken|🦋 butterfly`)]],
    "Earth and space": [
      ["Weather and what to wear", -1, 1, ask(`What is the weather? ☀️|sunny|rainy|windy
        What is the weather? 🌧️|rainy|sunny|snowy
        What is the weather? ❄️|snowy|hot|sunny
        What do you need in the rain? 🌧️|☂️ umbrella|🕶️ sunglasses|⚽ ball
        What do you need in the sun? ☀️|👒 hat|☂️ umbrella|🧤 gloves
        What do you wear when it is cold?|🧥 coat|bathers|thongs
        When is it hottest?|summer|winter|night
        What moves the leaves on a windy day? 🍃|the wind|the moon|the rain`)],
      ["Day and night sky", -1, 1, ask(`When can we see the Sun? 🌞|in the day|at night|never
        When do we see stars? ⭐|at night|at lunch|in the morning
        What gives us light in the day?|the Sun|the Moon|a star fish
        Where are the clouds? ☁️|in the sky|in the sea|under the ground`)]],
    "Materials and change": [
      ["What is it made of?", -1, 1, ask(`What is a window made of?|glass|paper|wool
        What is a book made of? 📘|paper|metal|glass
        What is a jumper made of?|wool|glass|wood
        What is a spoon made of? 🥄|metal|paper|wool
        What is a tree trunk made of? 🌳|wood|metal|plastic
        What is a coin made of?|metal|wood|paper
        Which one is soft?|a pillow|a rock|a spoon
        Which one is hard?|a rock|a pillow|a sock
        Which one can you bend?|paper|a brick|a rock`)],
      ["Waterproof, floating and magnets", 0, 1, ask(`Which one keeps water out?|a raincoat|a paper hat|a sock
        Which one gets soggy in the rain?|paper|plastic|metal
        Which one floats?|a leaf|a rock|a coin
        Which one sinks?|a rock|a leaf|a cork
        What sticks to a magnet? 🧲|a paperclip|a leaf|paper
        What does not stick to a magnet? 🧲|a sock|a nail|a paperclip`)]],
    "Forces and energy": [["Push, pull, roll and slide", -1, 1, ask(`Which one rolls? |⚽ ball|📘 book|📦 box
      Which one slides best?|📦 box|⚽ ball|🍊 orange
      You open a drawer with a…|pull|push|sneeze
      You move a swing with a…|push|song|sneeze
      You kick a ball harder. It goes…|further|nowhere|up to the Moon
      A ball rolls faster on a…|steep ramp|flat floor|thick carpet
      Which one bounces?|🏀 ball|📘 book|🍌 banana
      Which one spins?|a top|a box|a brick`)]],
    "Working like a scientist": [["Our five senses", -1, 1, ask(`What do you smell with? 🌸|👃 nose|👂 ears|👀 eyes
      What do you hear with? 🔔|👂 ears|👃 nose|👀 eyes
      What do you see with? 🌈|👀 eyes|👂 ears|👃 nose
      What do you taste with? 🍦|👅 tongue|👂 ears|👀 eyes
      What do you feel with? 🐑|✋ hands|👂 ears|👃 nose
      A guess before a test is a…|prediction|sandwich|story`)]],
  });

  /* ---------- technologies ---------- */
  add("tech", {
    "Digital technologies": [
      ["Computers around us", -1, 1, ask(`Which one is a computer? |💻 laptop|📘 book|⚽ ball
        Which one takes photos?|📷 camera|🥄 spoon|👟 shoe
        What do you type on?|a keyboard|a pillow|a plate
        What do you tap on a tablet?|the screen|the table|the wall
        Which one needs power?|📺 TV|📘 book|✏️ pencil
        What do you use to hear a tablet quietly?|🎧 headphones|🧤 gloves|🕶️ sunglasses
        What can you do on a tablet?|draw a picture|eat lunch|wash your hands
        What do you click with?|a mouse|a spoon|a sock
        What makes a toy robot work?|a battery|water|grass
        Which one can call someone?|📱 phone|📘 book|🍎 apple
        What do you do when you finish?|turn it off|drop it|leave it outside`)],
      ["What comes first?", -1, 1, ask(`What do you put on first?|🧦 socks|👟 shoes|both at once
        You make toast. What is first?|get the bread|eat it|wash up
        You wash hands. What is last?|dry them|add soap|turn on the tap
        You plant a seed. What is first?|dig a hole|pick the flower|smell the flower
        You brush teeth. What is first?|get your brush|rinse|go to bed
        You go to bed. What is last?|go to sleep|put on pyjamas|brush your teeth
        You make a sandwich. What is last?|eat it|get the bread|add the cheese
        You paint a picture. What is first?|get the paint|hang it up|let it dry
        You go swimming. What is last?|dry off|put on bathers|jump in
        Turn, jump, turn, jump. What is next?|turn|stop|sleep`)],
      ["Asking a grown-up online", 0, 1, ask(`Something on the screen makes you sad. Who do you tell?|a grown-up you trust|no one|a stranger
        Someone online asks your name. What do you do?|ask a grown-up|tell them|send a photo
        Who can know your password? 🔑|my grown-up|everyone|a stranger
        Before you play a new game online, you…|ask a grown-up|tap everything|tell a stranger
        Can you tell people online where you live?|no, ask a grown-up|yes, everyone|yes, strangers
        A message pops up. What do you do?|show a grown-up|tap it|type your name
        Before you take someone's photo, you…|ask them first|hide|post it`)]],
    "Design and technologies": [
      ["Where food and clothes come from", -1, 1, ask(`Where does milk come from? 🥛|🐄 cow|🐔 chicken|🐟 fish
        Where do eggs come from? 🥚|🐔 chicken|🐄 cow|🐑 sheep
        Where does wool come from?|🐑 sheep|🐟 fish|🐔 chicken
        Where do apples grow? 🍎|on a tree|under the sea|in a shop
        Where do carrots grow? 🥕|under the ground|on a tree|in the sea
        Where does honey come from? 🍯|🐝 bees|🐄 cows|🐟 fish
        What is bread made from? 🍞|wheat|wool|sand
        What is cheese made from? 🧀|milk|apples|eggs
        Who grows our food?|farmers|firefighters|pilots
        Where do we keep milk cold?|in the fridge|in the oven|in a drawer`)],
      ["Making and building", 0, 1, ask(`What do you do before you build?|draw a plan|pack up|eat lunch
        What cuts paper? ✂️|scissors|glue|a spoon
        What sticks paper together?|glue|water|sand
        Your tower falls down. What do you do?|try a new way|never build again|hide it
        What is best for a strong bridge?|wood|tissues|feathers
        What is at a playground?|a slide|an oven|a bath
        Who should be able to use a playground?|everyone|only big kids|only dogs
        What helps a wheelchair get up?|a ramp|stairs|a ladder
        What is a cubby roof best made of?|something waterproof|paper|tissues
        You made something. What do you do next?|test it|throw it out|forget it`)]],
  });

  /* ---------- health and PE ---------- */
  add("health", {
    "Being healthy and safe": [
      ["How do they feel?", -1, 1, seen(pics("😀:happy 😢:sad 😠:angry 😨:scared 😴:tired 😮:surprised"), (p) => `How do they feel? ${p[0]}`, (p) => `The face looks ${p[1]}.`)],
      ["Clean hands, teeth and body", -1, 1, ask(`When do you wash your hands?|before eating|before sleeping only|never
        What do you wash hands with? 🧼|soap and water|paint|sand
        What keeps your teeth clean? |a toothbrush|a hairbrush|a spoon
        Where do you sneeze? 🤧|into your elbow|on a friend|on your lunch
        What gives your body a rest? 😴|sleep|running|lollies
        Germs can make you…|sick|taller|faster`)],
      ["Everyday food and sometimes food", -1, 1, () => { const g = S("🍎_apple 🥕_carrot 🍌_banana 🥦_broccoli 🍇_grapes"), s = S("🍭_lolly 🍩_donut 🍟_chips 🍫_chocolate 🍰_cake"), f = (x) => x.replace("_", " "), y = Math.random() < 0.6, a = pick(y ? g : s); return mq(`Which one is ${y ? "an everyday" : "a sometimes"} food?`, f(a), not(y ? s : g, a).map(f), "Fruit and vegetables are everyday foods."); }],
      ["Keeping safe", -1, 1, ask(`How do you cross the road? 🚗|hold a grown-up's hand|run fast|close your eyes
        Where is it safe to cross? 🚸|at the crossing|between cars|on a bend
        What do you wear on a bike? 🚲|a helmet|a crown|thongs
        Which number do you call for help? 🚑|000|123|555
        What do you wear in the sun? ☀️|hat and sunscreen|gloves|a scarf
        You go near water with…|a grown-up|a teddy|no one
        Who puts out fires? 🚒|firefighters|bakers|dentists
        You are lost at the shop. You…|ask a worker for help|go outside|hide`)]],
    "Movement and sport": [["Moving and playing fair", -1, 1, ask(`Which one is fast?|running|walking|standing
      Hopping uses…|one foot|two hands|no feet
      You kick a ball with your…|foot|nose|ear
      You catch a ball with your…|hands|knees|ears
      When the teacher says stop, you…|stop|run|hide
      When it is a friend's turn, you…|wait|push in|shout
      Your friend wins. You say…|well done|not fair|go away
      Someone has no one to play with. You…|ask them to play|walk away|laugh`)]],
  });

  /* ---------- the arts ---------- */
  const MIX = [["🔴 + 🟡", "orange"], ["🔵 + 🟡", "green"], ["🔴 + 🔵", "purple"], ["🔴 + ⚪", "pink"]];
  add("arts", {
    "Visual arts": [
      ["Naming colours", -1, 1, seen(pics("🍌:yellow 🍓:red 🐸:green 🥕:orange 🍇:purple 🐷:pink 🐻:brown ☁️:white 🌊:blue 🐜:black"), (p) => `What colour is this? ${p[0]}`)],
      ["Mixing colours", 0, 1, () => { const p = pick(MIX); return mq(`What do you get? ${p[0]}`, p[1], not(S("orange green purple pink black"), p[1]), `Mix them and you get ${p[1]}.`); }],
      ["Kinds of lines", -1, 1, ask(`What kind of line is this? 〰️|wavy|straight|dotted
        What kind of line is this? ➖|straight|wavy|curly
        What kind of line is this? ⚡|zigzag|straight|wavy
        A line that goes round and round is a…|spiral|square|dot
        What do you paint with? 🎨|a brush|a fork|a sock
        Which one can you shape with your hands?|clay|water|glass
        A picture of your own face is a…|self portrait|map|story
        Which one feels rough?|sandpaper|silk|glass
        What is the sky like at sunset?|orange and pink|green|brown and black`)]],
    Music: [["Sounds and instruments", -1, 1, ask(`Which one do you hit?|🥁 drum|🎺 trumpet|🎻 violin
      Which one do you blow?|🎺 trumpet|🥁 drum|🎹 piano
      Which one has strings?|🎸 guitar|🥁 drum|🎺 trumpet
      Which one is loud?|a lion's roar|a whisper|a feather falling
      Which one is soft?|a whisper|a siren|a drum
      Which music is fast?|music for a race|music for sleeping|a soft lullaby
      You clap in time with the…|beat|door|chair
      Which one do you shake?|a maraca|🎹 a piano|🎻 a violin
      Which one has black and white keys?|🎹 piano|🥁 drum|🎸 guitar
      You sing with your…|voice|feet|hat
      A song for sleeping is…|soft and slow|loud and fast|very loud`)]],
    "Drama, dance and media": [["Pretending and moving", -1, 1, ask(`Pretend you are a frog 🐸. You…|hop|fly|roll
      Pretend you are a bird 🐦. You…|flap your arms|bark|crawl
      Pretend you are asleep 😴. You…|lie still|jump|shout
      Which face shows you are scared?|😨|😀|😴
      Which face shows you are happy?|😀|😢|😠
      People who watch a show are the…|audience|drums|stage
      When you watch a show, you…|look and listen|shout|run around
      Pretend you are a giant. You walk with…|big steps|tiny steps|no steps
      Pretend you are a mouse. You walk with…|tiny steps|big steps|loud stomps
      At the end of a show we…|clap|cry|hide
      What do you wear to dress up?|a costume|a towel rack|a door`)]],
  });

  /* ---------- Italian (what our Pre-primary students learn) ---------- */
  add("languages", {
    Italian: [
      ["First words", -1, 1, ask(`What does "ciao" mean? 👋|hello|dog|red
        What does "grazie" mean?|thank you|hello|blue
        What does "sì" mean? 👍|yes|no|cat
        What does "buongiorno" mean? 🌞|good morning|good night|goodbye
        What does "arrivederci" mean? 👋|goodbye|yes|hello
        What does "bene" mean? 😀|good|sad|red
        Which word means no? 👎|no|sì|ciao
        How do you say hello? 👋|ciao|rosso|gatto
        How do you say thank you?|grazie|ciao|cane`)],
      ["Colours with pictures", -1, 1, seen(pics("🔴:rosso 🔵:blu 🟢:verde 🟡:giallo ⚫:nero ⚪:bianco"), (p) => `Which Italian word is ${p[0]}?`, (p) => `${p[0]} is ${p[1]}.`)],
      ["Counting to 5", -1, 1, () => { const w = S("uno due tre quattro cinque"), n = ri(1, 5); return Math.random() < 0.5 ? mq(`What number is "${w[n - 1]}"?`, n, not([1, 2, 3, 4, 5], n), `${cap(w[n - 1])} is ${n}.`) : mq(`Which Italian word is ${n}? ${rep("🦋", n)}`, w[n - 1], not(w, w[n - 1]), `${n} is ${w[n - 1]}.`); }],
      ["Animals with pictures", -1, 1, seen(pics("🐱:gatto 🐶:cane 🐟:pesce 🐄:mucca 🐷:maiale 🦋:farfalla 🐴:cavallo"), (p) => `Which Italian word is ${p[0]}?`, (p) => `${p[0]} is ${p[1]}.`)]],
  });

  // words for Word Scramble Café: [word, clue]
  CKB.ppWords = [["cat", "🐱"], ["dog", "🐶"], ["pig", "🐷"], ["sun", "🌞"], ["bus", "🚌"], ["hat", "🎩"], ["bed", "🛏️"], ["hen", "🐔"], ["fox", "🦊"], ["box", "📦"], ["bug", "🐞"], ["pen", "🖊️"], ["map", "🗺️"], ["bat", "🦇"], ["leg", "🦵"], ["van", "🚐"], ["ant", "🐜"], ["egg", "🥚"], ["bee", "🐝"], ["key", "🔑"], ["car", "🚗"], ["cup", "☕"]];
})();
