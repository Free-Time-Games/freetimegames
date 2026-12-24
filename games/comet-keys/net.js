/* Comet Keys: races with friends, using the same game codes as the other Camp Kanga games (lib/ftg-kit.js). */
"use strict";
const NET = (() => {
  const cards = {}; let kit = null, last = 0, idx = -1;
  const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c) ? c : d);
  /* never trust what arrives: every choice is looked up in our own lists, and anything unknown becomes the plain one */
  function lookOf(d) { const s = shipOf(d.s), p = Array.isArray(d.p) ? { a: hex(d.p[0], s.a), b: hex(d.p[1], s.b), c: hex(d.p[2], s.c), fin: good("finish", d.p[3]).id, pat: good("pattern", d.p[4]).id, pc: hex(d.p[5], s.c) } : null, e = Array.isArray(d.e) ? d.e : []; return { ship: s.id, paint: p, trail: trailOf(d.r).id, pilot: pilotOf(d.l).id, hat: good("hat", e[0]).id, top: good("top", e[1]).id, glow: good("glow", e[2]).id, plate: good("plate", e[3]).id, title: good("title", e[4]).id }; }
  const myCard = () => { const p = S.paint[S.ship], s = shipOf(S.ship); return { t: "c", s: S.ship, p: p ? [p.a || s.a, p.b || s.b, p.c || s.c, p.fin || s.fin || "gloss", p.pat || s.pat || "plain", p.pc || s.pc || p.c || s.c] : 0, r: eq("trail"), l: S.pilot, e: ["hat", "top", "glow", "plate", "title"].map(eq) }; };
  const wait = () => Math.max(900, kit.players.length * 140); // bigger groups send less often, to stay inside the free message limit
  function begin(ctx) {
    FTGKit.unseed(); const r = seeded(ctx.seed), lv = clamp(+ctx.opts.text || 0, 0, 3), L = TEXTS[lv], place = PLACES.find((p) => p.id === ctx.opts.place) || PLACES[(r() * PLACES.length) | 0], i0 = (r() * L.length) | 0, text = lv < 2 ? L[i0] + " " + L[(i0 + 1 + ((r() * (L.length - 1)) | 0)) % L.length] : L[i0]; // the first two levels have short texts, so friends get two
    const field = ctx.players.filter((p) => p.id !== ctx.me).map((p) => ({ id: p.id, name: String(p.name).slice(0, 16), look: cards[p.id] || { ship: "gumnut", trail: "ion", pilot: "roo" } }));
    for (let i = 0; i < (+ctx.opts.bots || 0); i++) field.push({ name: botName(r), bot: true, wpm: LEVELS[lv].guess * (0.65 + r() * 0.65), look: botLook(r, 14) });
    startRace({ mode: "friends", lv, place: place.id, text, seed: ctx.seed, field, meId: ctx.me, myName: (ctx.players.find((p) => p.id === ctx.me) || {}).name || "You" }); idx = -1; last = 0; kit.send(myCard()); if (ctx.players.length <= 10) setTimeout(() => kit.online && kit.send(myCard()), 1500);
  }
  function onData(d, from) {
    if (!d || !race && d.t !== "c") return; if (d.t === "c") cards[from] = lookOf(d); const x = race && race.racers.find((q) => q.id === from); if (!x || x.me) return;
    if (d.t === "c") return race.setLook(x, cards[from]);
    if (d.t === "p") { const now = performance.now(), p = clamp((+d.i || 0) / race.n), w = clamp(+d.w || 0, 0, 400); if (x.net) x.net.gap = clamp((now - x.net.at) / 1000 + 0.4, 1, 6); x.net = { p, w, at: now, gap: (x.net && x.net.gap) || 1.5 }; x.wpm = w; if (d.d && !x.done) { x.done = clamp(+d.d, 1, 9999); x.p = 1; if (race.phase === "done") { race.place = order(race).indexOf(race.me) + 1; } } }
  }
  function send(done) { if (!kit.online || !race) return; last = performance.now(); idx = race.idx; kit.send({ t: "p", i: race.idx, w: Math.round(wpmOf(race)), d: done ? Math.round(race.me.done * 100) / 100 : 0 }); }
  function make() {
    kit = FTGKit.create({
      slug: "comet-keys", title: "Comet Keys", kind: "party", joinWords: "Race friends, then Join with a code,", maxPlayers: 30, blurb: "Type to fly.", theme: { cls: "ckeys", logo: [["#fff3b0", "#ffc93c", "#f08c00"], ["#c8f6ff", "#4fd4ff", "#1d7fe0"]] },
      hostOptions: [
        { key: "text", label: "What to type", value: Math.max(0, S.text), choices: LEVELS.map((l, i) => [i, l.name]) },
        { key: "bots", label: "Add bots", value: 0, choices: [[0, "None"], [2, "2"], [4, "4"]] },
        { key: "place", label: "Where to race", value: "mix", choices: [["mix", "Surprise us"], ...PLACES.map((p) => [p.id, p.name])] },
      ],
      onTitle() { UI.home(); }, onStart: begin, onData, onLobby() { endRace(); UI.home(true); }, onLeave(p) { const x = race && race.racers.find((q) => q.id === p.id); if (x) { x.gone = true; if (x.net) x.net.w = 0; } }, onLeaveGame() { endRace(); },
    });
  }
  return { make, send, get kit() { return kit; }, tick(now) { if (race.phase === "go" && race.idx !== idx && now - last > wait()) send(); } };
})();
