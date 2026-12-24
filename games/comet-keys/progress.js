/* Comet Keys: what the player has earned, and how the game matches itself to them. Kept on this device. */
"use strict";
const KEY = "ftg.cometkeys";
const dayNum = (d) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), today = () => dayNum(new Date());
const FRESH = () => ({ v: 1, lv: 1, xp: 0, coins: 150, ships: ["gumnut"], ship: "gumnut", paint: {}, paints: ["#f2553d", "#ffc629", "#2f7fe0", "#f7f9ff"], pilots: ["roo"], pilot: "roo", own: {}, eq: {},
  text: -1, auto: true, pace: 0.86, skill: [0.35, 0.35, 0.35, 0.35], run: [], tries: {}, avg: [0, 0, 0, 0], num: [0, 0, 0, 0], bestWpm: 0, bestCombo: 0, league: 0, bestLeague: 0, tour: {}, medals: {},
  tot: { races: 0, wins: 0, podiums: 0, letters: 0, perfect: 0, warps: 0, photo: 0, friends: 0, days: 0, practice: 0 }, hist: [], keys: {}, day: 0, streak: 0, mis: { day: 0, k: 1, n: {}, done: [], deal: [] }, set: { music: true, sfx: true, kb: null, big: false }, last: {} });
let S = FRESH();
try {
  const o = JSON.parse(localStorage.getItem(KEY) || "null");
  if (o && o.v === 1) { const f = FRESH(); S = Object.assign(f, o, { tot: Object.assign(f.tot, o.tot), set: Object.assign(f.set, o.set), mis: Object.assign(f.mis, o.mis) }); if (o.fins) { S.own.finish = o.fins; S.own.trail = o.trails || []; S.eq.trail = o.trail; delete S.fins; delete S.trails; delete S.trail; } S.text = clamp(Math.round(+S.text), -1, 3) || 0; }
} catch (e) { S = FRESH(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const tourStars = (s) => Object.values(s.tour).reduce((a, r) => a + r.reduce((x, y) => x + (y || 0), 0), 0);
const placeOpen = (p) => tourStars(S) >= p.stars && (p === PLACES[0] || !!(S.tour[PLACES[PLACES.indexOf(p) - 1].id] || [])[4]);

/* ---------- owning and wearing things ---------- */
const itemOf = (kind, id) => (kind === "ship" ? shipOf(id) : kind === "pilot" ? pilotOf(id) : kind === "colour" ? { id, name: paintName(id), price: PAINT_PRICE } : good(kind, id));
const bag = (kind) => (kind === "ship" ? S.ships : kind === "pilot" ? S.pilots : kind === "colour" ? S.paints : S.own[kind] || (S.own[kind] = []));
const owns = (kind, id) => (kind === "colour" && !PAINTS.includes(id)) || bag(kind).includes(id) || (!!KINDS[kind] && !good(kind, id).price);
const eq = (kind) => { const g = good(kind, S.eq[kind]); return owns(kind, g.id) ? g.id : KINDS[kind].list[0].id; };
const onDeal = (kind, id) => S.mis.deal.some((d) => d[0] === kind && d[1] === id);
const priceOf = (kind, id) => { const p = itemOf(kind, id).price || 0; return onDeal(kind, id) ? Math.round((p * 0.7) / 10) * 10 : p; };
/* why something can't be bought yet, or "" */
function lockOf(kind, id) { const x = itemOf(kind, id); if (kind === "ship" && x.want) return "Beat all 12 Grand Tour champions"; if (kind === "pilot" && !x.price) { const p = PLACES.find((q) => q.boss === id); return p ? `Beat them at ${p.name}` : ""; } return (x.lv || 1) > S.lv ? `Reach level ${x.lv}` : ""; }
function buy(kind, id) { const p = priceOf(kind, id); if (owns(kind, id) || lockOf(kind, id) || S.coins < p) return false; S.coins -= p; bag(kind).push(id); return true; }
const collected = (s = S) => Object.entries(s.own).reduce((a, [k, v]) => a + (KINDS[k] ? v.filter((id) => good(k, id).id === id && good(k, id).price).length : 0), 0) + s.paints.length - 4 + s.pilots.length - 1;
const EVERYTHING = Object.values(KINDS).reduce((a, k) => a + k.list.filter((x) => x.price).length, 0) + PAINTS.length - 4 + PILOTS.length - 1;
const myLook = () => ({ ship: S.ship, paint: S.paint[S.ship], trail: eq("trail"), glow: eq("glow"), top: eq("top"), hat: eq("hat"), pilot: S.pilot });

/* ---------- matching the game to the player ---------- */
/* a fair guess at someone's speed on a level: their own average, or worked out from the level next door */
const myAvg = (lv = S.text) => { lv = Math.max(0, lv); return S.avg[lv] || (S.avg[lv - 1] ? S.avg[lv - 1] * 0.86 : S.avg[lv + 1] ? S.avg[lv + 1] * 1.14 : LEVELS[lv].guess); };
/* after each race against bots: nudges how fast the bots fly, so close races keep happening */
function matchPace(r) { const n = r.gap == null ? 0 : r.gap; S.pace = clamp(S.pace + (r.place === 1 ? 0.012 + clamp(n * 0.12, 0, 0.028) : r.place === 2 ? -0.005 : r.place === 3 ? -0.018 : -0.03 - (r.place > 4 ? 0.012 : 0)), 0.62, 1.12); }
/* harder or easier texts inside a level, then a whole level up or down when it clearly suits. Returns a note for the results screen */
function matchText(r, lv) {
  S.skill[lv] = clamp((S.skill[lv] == null ? 0.35 : S.skill[lv]) + (r.acc >= 0.97 ? 0.07 : r.acc >= 0.93 ? 0.03 : r.acc < 0.88 ? -0.1 : -0.03), 0, 1); if (lv !== S.text) return null;
  S.run = [...S.run, [r.wpm, r.acc]].slice(-4); if (!S.auto) return null; const R0 = S.run.slice(-2), avg = (a, i) => a.reduce((s, x) => s + x[i], 0) / a.length, L = S.run.slice(-3);
  if (lv < 3 && R0.length === 2 && S.run.length >= (S.held || 2) && avg(R0, 0) >= LEVELS[lv + 1].guess * 1.1 && avg(R0, 1) >= 0.93) { S.text = lv + 1; S.run = []; S.held = 2; return { up: true, lv: S.text }; }
  if (lv > 0 && L.length === 3 && (avg(L, 0) < LEVELS[lv].guess * 0.55 || avg(L, 1) < 0.8)) { S.text = lv - 1; S.run = []; S.held = 4; return { up: false, lv: S.text }; } return null;
}
const paceWord = () => (S.pace < 0.76 ? "taking it easy" : S.pace < 0.86 ? "a little gentler than usual" : S.pace < 0.95 ? "about as fast as you" : S.pace < 1.04 ? "pushing you hard" : "flat out");

function newDay() {
  const d = today(); if (S.mis.day === d && S.mis.deal.length) return; const was = S.mis.day === d; if (!was) S.mis = { day: d, k: clamp(myAvg() / 20, 0.5, 2.5), n: {}, done: [], deal: [] };
  const r = seeded(d * 13 + 5), all = []; for (const k in KINDS) for (const x of KINDS[k].list) if (x.price >= 300 && (x.lv || 1) <= S.lv && !owns(k, x.id)) all.push([k, x.id]); for (const p of PILOTS) if (p.price && !owns("pilot", p.id)) all.push(["pilot", p.id]);
  while (S.mis.deal.length < 3 && all.length) { const x = all.splice((r() * all.length) | 0, 1)[0]; if (!S.mis.deal.some((q) => q[0] === x[0])) S.mis.deal.push(x); }
}
/* today's three missions. The letter counts suit how fast the player types */
function todays() { newDay(); const r = seeded(S.mis.day * 7 + 3), pool = [...MISSIONS], out = []; while (out.length < 3) { const m = pool.splice((r() * pool.length) | 0, 1)[0]; if (!out.some((o) => o.key === m.key)) out.push(m); } return out.map((m) => { if (m.key !== "letters") return m; const n = Math.max(100, Math.round((m.n * (S.mis.k || 1)) / 50) * 50); return Object.assign({}, m, { n, text: `Type ${n.toLocaleString("en-AU")} letters` }); }); }
function count(k, n = 1) { newDay(); S.mis.n[k] = (S.mis.n[k] || 0) + n; }
function gainXp(n) { S.xp += n; const ups = []; while (S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; const c = 100 + S.lv * 20; S.coins += c; ups.push({ lv: S.lv, coins: c, ships: SHIPS.filter((s) => s.lv === S.lv && s.price) }); } return ups; }

/* Works out everything a finished race earns. r = { mode, place, field, wpm, acc, letters, combo, warps, race, photo, gap, len } */
function reward(r) {
  newDay(); const out = { lines: [], coins: 0, xp: 0, ups: [], missions: [], medals: [], news: [], best: false }, T = S.tot, lv = r.lv == null ? S.text : r.lv, mult = LEVELS[lv].mult, add = (t, n) => { n = Math.round(n); if (n) { out.lines.push([t, n]); out.coins += n; } };
  const old = myAvg(lv), had = S.avg[lv] > 0; T.letters += r.letters; T.warps += r.warps; S.bestCombo = Math.max(S.bestCombo, r.combo); count("letters", r.letters); count("warps", r.warps); if (r.combo >= 50) count("combo50");
  if (S.day !== S.mis.day) { const y = new Date(); y.setDate(y.getDate() - 1); S.streak = S.day === dayNum(y) ? S.streak + 1 : 1; S.day = S.mis.day; T.days++; add(S.streak > 1 ? `First race today, ${S.streak} days in a row` : "First race today", 80 + Math.min(S.streak, 7) * 20); }
  if (r.mode === "practice") { T.practice++; add("Practice flight", 25 + r.len * 0.12); if (r.acc >= 0.97) add("Sharp typing", 20); }
  else {
    T.races++; count("races"); if (r.place === 1) { T.wins++; count("wins"); } if (r.place <= 3) { T.podiums++; count("podiums"); } if (r.photo) T.photo++; if (r.mode === "friends") T.friends++;
    add("Finished the race", 35 * mult); add(["1st place", "2nd place", "3rd place", "4th place"][r.place - 1] || "", ([70, 42, 24, 10][r.place - 1] || 0) * mult); add("Speed", Math.min(r.wpm, 160) * 0.9);
    if (r.acc === 1) { T.perfect++; count("perfect"); add("Perfect typing", 45); } else if (r.acc >= 0.97) add("Sharp typing", 25); if (r.acc >= 0.97) count("sharp");
    if (r.wpm > S.bestWpm) { out.best = S.bestWpm > 0; if (out.best) add("New personal best", 50); S.bestWpm = r.wpm; } if (had && r.wpm > old) { count("best"); if (!out.best) add("Faster than your average", 30); }
    const n = S.num[lv] = (S.num[lv] || 0) + 1; S.avg[lv] = had ? lerp(old, r.wpm, clamp(1 / n, 0.18, 0.5)) : r.wpm; S.hist.push({ w: Math.round(r.wpm * 10) / 10, a: Math.round(r.acc * 100), p: r.place, t: lv }); if (S.hist.length > 40) S.hist.shift();
    out.match = matchText(r, lv); if (r.mode !== "friends") matchPace(r);
    if (r.mode === "quick") { const o = leagueOf(S.league), d = [24, 14, 6, -5, -9][r.place - 1] || -9; S.league = clamp(S.league + d, o * LEAGUE_STEP, LEAGUES.length * LEAGUE_STEP - 1); out.pts = d; S.bestLeague = Math.max(S.bestLeague, S.league); if (leagueOf(S.league) > o) { const c = 250 * leagueOf(S.league); S.coins += c; out.news.push({ kind: "league", title: LEAGUES[leagueOf(S.league)][0] + " League", text: `You moved up a league and earned ${c} coins.` }); } }
    if (r.mode === "tour") {
      const [pid, i] = r.race, P = PLACES.find((p) => p.id === pid), row = (S.tour[pid] = S.tour[pid] || [0, 0, 0, 0, 0]), st = r.place === 1 ? (r.acc >= 0.95 ? 3 : 2) : r.place <= 3 ? 1 : 0; out.stars = i === 4 && r.place > 1 ? 0 : st; const was = row[i] || 0, open = PLACES.map(placeOpen); if (out.stars > was) { add("New stars", (out.stars - was) * 40); row[i] = out.stars; } const tk = pid + i; if (out.stars) delete S.tries[tk]; else S.tries[tk] = (S.tries[tk] || 0) + 1;
      if (i === 4 && r.place === 1 && !S.pilots.includes(P.boss)) { S.pilots.push(P.boss); const b = pilotOf(P.boss); add("Champion beaten", 300 + PLACES.indexOf(P) * 75); out.news.push({ kind: "pilot", id: P.boss, title: b.name + " joins your crew", text: `Choose ${b.name} as your pilot in the hangar.` }); }
      PLACES.forEach((p, k) => { if (!open[k] && placeOpen(p)) out.news.push({ kind: "place", id: p.id, title: p.name + " is open", text: p.say }); });
      if (PLACES.every((p) => (S.tour[p.id] || [])[4]) && !S.ships.includes("phoenix")) { S.ships.push("phoenix"); out.news.push({ kind: "ship", id: "phoenix", title: "The Sun Phoenix wakes", text: "You finished the Grand Tour. It is waiting in your hangar." }); }
    }
  }
  out.xp = Math.round((r.mode === "practice" ? 20 : 45 + ([40, 25, 15, 8][r.place - 1] || 0)) + r.letters * 0.35 * mult + r.acc * 15); S.coins += out.coins;
  for (const m of todays()) if (!S.mis.done.includes(m.text) && (S.mis.n[m.key] || 0) >= m.n) { S.mis.done.push(m.text); S.coins += m.coins; out.missions.push(m); }
  out.ups = gainXp(out.xp); out.medals = checkMedals(); save(); return out;
}
function checkMedals() { const got = []; for (const m of MEDALS) { let t = S.medals[m.id] || 0; const v = m.get(S); while (t < 3 && v >= m.goals[t]) { t++; S.coins += MEDAL_COINS[t - 1]; got.push({ m, t }); } S.medals[m.id] = t; } return got; }

/* S.keys: for each key, [times right, times wrong, usual time to find it in ms] */
const keyPace = () => { const a = Object.entries(S.keys).filter(([k, v]) => /[a-z]/.test(k) && v[2]); return a.length ? a.reduce((s, x) => s + x[1][2], 0) / a.length : 0; };
/* how much trouble a key is: missed keys count most, slow ones count a little. -1 = not typed enough to know */
function keyTrouble(k, mean = keyPace()) { const v = S.keys[k]; if (!v || v[0] + v[1] < 6) return -1; return v[1] / (v[0] + v[1]) + (v[2] && mean ? clamp((v[2] / mean - 1.4) * 0.08, 0, 0.08) : 0); }
function weakKeys(n = 5) { const m = keyPace(); return Object.keys(S.keys).filter((k) => /[a-z]/.test(k)).map((k) => [k, keyTrouble(k, m)]).filter((x) => x[1] > 0.02).sort((x, y) => y[1] - x[1]).slice(0, n).map((x) => x[0]); }
function practiceText(keys) { const w = keys && keys.length ? keys : weakKeys(), r = Math.random, sc = WORDS.map((x) => [x, w.reduce((a, k, i) => a + (x.split(k).length - 1) * (1.2 - i * 0.12), 0) / Math.sqrt(x.length) + r() * (w.length ? 0.45 : 1)]).sort((a, b) => b[1] - a[1]).slice(0, w.length ? 46 : 500), out = [], n = clamp(Math.round(myAvg() * 0.75), 7, 34); while (out.length < n) out.push(sc.splice((r() * sc.length) | 0, 1)[0][0]); let t = out.join(" "); if (S.text > 0) t = t[0].toUpperCase() + t.slice(1) + "."; return t; }

/* how hard each text is inside its level, from 0 (easiest) to 1 */
const HARD = TEXTS.map((L) => { const v = L.map((t) => { const w = t.split(" "); return w.reduce((a, x) => a + x.length, 0) / w.length + ((t.match(/[jkqvxzbpwy]/gi) || []).length / t.length) * 9 + ((t.match(/[^a-z ]/g) || []).length / t.length) * 14; }), s = [...v].sort((a, b) => a - b); return v.map((x) => s.indexOf(x) / Math.max(1, s.length - 1)); });
/* picks a text that suits: right for their accuracy, a few of their tricky keys, not seen lately, and about 40 seconds long at their speed */
function pickText(lv, rng) {
  const L = TEXTS[lv], want = myAvg(lv) * 3.4, wk = weakKeys(4), sk = S.skill[lv] == null ? 0.35 : S.skill[lv]; let out = "", k = 0;
  do {
    const recent = (S.last[lv] || []).filter((i) => i < L.length); let best = -1, bs = -9; for (let q = 0; q < 9; q++) { const i = (rng() * L.length) | 0; if (recent.includes(i)) continue; const t = L[i].toLowerCase(), s = 1 - Math.abs(HARD[lv][i] - sk) + wk.reduce((a, c) => a + t.split(c).length - 1, 0) / t.length * 4 + rng() * 0.25; if (s > bs) { bs = s; best = i; } }
    if (best < 0) best = L.findIndex((_, i) => !recent.includes(i)); if (best < 0) best = (rng() * L.length) | 0; S.last[lv] = [...recent, best].slice(-Math.floor(L.length * 0.6)); out += (out ? " " : "") + L[best];
  } while (++k < 5 && out.length + L[0].length * 0.5 < want);
  return shorten(out, want * 1.4, lv);
}
/* new typists get a shorter piece: a few whole words on Starter, whole sentences on the others */
function shorten(t, max, lv) { if (t.length <= max) return t; if (lv === 0) { const e = t.lastIndexOf(" ", Math.max(16, max)); return e > 0 ? t.slice(0, e) : t; } let e = -1; for (const m of t.matchAll(/[.!?](?= [A-Z])/g)) if (e < 0 || m.index < max) e = m.index + 1; return e > 14 && (t.slice(0, e).split('"').length - 1) % 2 === 0 ? t.slice(0, e) : t; }
/* one useful tip after a race: { text, keys } or null */
function coach(r) {
  const miss = Object.entries(r.keysLog).filter(([k, v]) => /[a-z]/.test(k) && v[1] >= 2).sort((a, b) => b[1][1] - a[1][1]).slice(0, 3).map((x) => x[0]), acc = r.typed / Math.max(1, r.typed + r.errs), caps = Object.entries(r.keysLog).some(([k, v]) => k === "caps" && v[1] >= 2), names = miss.map((k) => k.toUpperCase());
  if (caps) return { text: "Capitals slowed you down. Hold Shift with one hand and press the letter with the other." };
  if (miss.length) return { text: `${names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0]} tripped you up this time.`, keys: miss };
  if (acc < 0.88) return { text: "Slow down a touch. Fewer mistakes will make you faster overall." };
  if (!r.used && r.n > 60) return { text: "You didn't use a warp. Press Enter just before a long word." };
  const slow = Object.entries(r.keysLog).filter(([k, v]) => /[a-z]/.test(k) && v[3] >= 2).map(([k, v]) => [k, v[2] / v[3]]).sort((a, b) => b[1] - a[1])[0], mean = 60000 / Math.max(1, (r.typed / Math.max(1, r.me.done)) * 60);
  if (slow && slow[1] > mean * 2.2) return { text: `You took a while to find ${slow[0].toUpperCase()}. A practice flight will help.`, keys: [slow[0]] }; if (acc >= 0.98 && r.mode !== "practice") return { text: "Very tidy typing. Try going a little faster next time." }; return null;
}
