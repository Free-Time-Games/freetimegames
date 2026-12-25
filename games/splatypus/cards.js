/* Splatypus splat cards: the upgrades you choose between waves. r = how rare (0 drip, 1 splash, 2 mega, 3 rainbow),
   n = how many times you can take it. The more questions you get right, the more cards you see and the rarer they are. */
"use strict";
const RAR = [{ n: "Drip", c: "#2f9bff" }, { n: "Splash", c: "#22c55e" }, { n: "Mega", c: "#a23bff" }, { n: "Rainbow", c: "#ff2f92" }];
const DP = "M12 3c4 5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2-6 6-11z";
const CARDS = [
  { id: "strong", n: 5, r: 0, name: "Strong paint", tx: "Paint is 20% stronger", f: () => (M.dmg += 0.2), i: `<path d="${DP}"/><path class="l" d="M9.5 14h5M12 11.500v5"/>` },
  { id: "quick", n: 4, r: 0, name: "Quick trigger", tx: "Fire 15% faster", f: () => (M.rate += 0.15), i: `<path d="M13 2 5 13h5l-1 9 9-12h-6z"/>` },
  { id: "big", n: 3, r: 0, name: "Big blobs", tx: "Bigger blobs and bigger splats", f: () => { M.size += 0.3; M.splat += 0.22; }, i: `<circle cx="12" cy="12" r="8"/><circle cx="4.5" cy="5" r="2"/><circle cx="20" cy="19" r="2.5"/>` },
  { id: "tank", n: 3, r: 0, name: "Bigger tank", tx: "Hold 35 more paint and refill faster", f: () => { M.tank += 35; M.regen += 0.25; PL.tank = M.tank; }, i: `<rect x="6" y="6" width="12" height="15" rx="3"/><path class="l" d="M9 6V3h6v3M9 13h6"/>` },
  { id: "fur", n: 4, r: 0, name: "Thick fur", tx: "25 more health", f: () => { M.hp += 25; PL.hp += 25; }, i: `<path d="M12 20C5 15 3 11.5 3 8.500a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6.5-9 11.500z"/><path class="l" d="M9.5 11h5M12 8.500v5"/>` },
  { id: "paws", n: 3, r: 0, name: "Quick paws", tx: "Run 9% faster", f: () => (M.speed += 0.09), i: `<ellipse cx="12" cy="16" rx="5" ry="4.5"/><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6.5" r="2.2"/><circle cx="14.5" cy="6.5" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/>` },
  { id: "belt", n: 3, r: 0, name: "Bomb belt", tx: "Carry one more paint bomb and refill them faster", f: () => { M.bombs++; M.bombRate += 0.4; PL.bombN++; }, i: `<circle cx="11" cy="14" r="7"/><path class="l" d="M15 8l3-3M18 5l3 1"/>` },
  { id: "trail", n: 2, r: 0, name: "Paint trail", tx: "Leave colour behind you as you run", f: () => M.trail++, i: `<circle cx="5" cy="18" r="3"/><circle cx="11" cy="13" r="3.5"/><circle cx="18" cy="6.5" r="4"/>` },
  { id: "belly", n: 3, r: 0, name: "Slippery belly", tx: "Sliding into critters splats them hard", f: () => (M.slideDmg += 18), i: `<path d="M2 17c5 0 6-9 12-9 4 0 7 2 8 5-2 3-6 4-9 4z"/><path class="l" d="M2 21h16"/>` },
  { id: "rest", n: 2, r: 0, name: "Quick wash", tx: "Your health comes back sooner and faster", f: () => (M.heal += 0.45), i: `<path d="M12 4v16M4 12h16" class="l w"/>` },
  { id: "luck", n: 2, r: 0, name: "Lucky dip", tx: "Critters drop goodies more often", f: () => { M.dropK += 0.8; M.magnet += 0.6; }, i: `<rect x="4" y="10" width="16" height="11" rx="2"/><path class="l" d="M4 14h16M12 10v11M12 10c-6-1-5-7-1-5l1 5 1-5c4-2 5 4-1 5"/>` },
  { id: "combo", n: 2, r: 0, name: "Combo keeper", tx: "Your combo lasts longer", f: () => (M.combo += 0.6), i: `<path class="l w" d="M5 8h9a4 4 0 0 1 0 8H8M8 12l-4 4 4 4"/>` },

  { id: "bounce", n: 2, r: 1, name: "Bouncy paint", tx: "Paint bounces off walls and the ground one more time", f: () => M.bounce++, i: `<path class="l w" d="M3 7l5 11 5-9 3 6 4-9"/><circle cx="20" cy="5" r="2.5"/>` },
  { id: "pierce", n: 3, r: 1, name: "Right through", tx: "Paint goes through one more critter", f: () => M.pierce++, i: `<path class="l w" d="M2 12h19M15 6l6 6-6 6"/><circle cx="8" cy="12" r="4"/>` },
  { id: "extra", n: 2, r: 1, name: "Extra blob", tx: "Every shot has another blob", f: () => M.extra++, i: `<circle cx="7" cy="8" r="4.5"/><circle cx="17" cy="9" r="4.5"/><circle cx="12" cy="17" r="4.5"/>` },
  { id: "frost", n: 2, r: 1, name: "Frosty paint", tx: "Paint can slow critters down", f: () => M.frost++, i: `<path class="l w" d="M12 2v20M3.5 7l17 10M20.5 7l-17 10"/>` },
  { id: "crit", n: 3, r: 1, name: "Sharp eyes", tx: "10% more chance of a double-strength splat", f: () => (M.crit += 0.1), i: `<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0z"/><circle class="h" cx="12" cy="12" r="3.5"/>` },
  { id: "flop", n: 2, r: 1, name: "Belly bomb", tx: "Belly flops are 45% bigger and stronger", f: () => (M.flop += 0.45), i: `<path class="l w" d="M12 2v10M7 8l5 5 5-5"/><path d="M2 20c3-5 6-1 10-4 4 3 7-1 10 4z"/>` },
  { id: "garden", n: 2, r: 1, name: "Home ground", tx: "25% stronger while you stand on colour", f: () => M.garden++, i: `<path class="l" d="M12 21v-9"/><circle cx="12" cy="6" r="3"/><circle cx="7.5" cy="9" r="3"/><circle cx="16.5" cy="9" r="3"/><circle cx="9.5" cy="13" r="3"/><circle cx="14.5" cy="13" r="3"/>` },
  { id: "home", n: 2, r: 1, name: "Smart paint", tx: "Paint curves towards critters", f: () => M.home++, i: `<path class="l w" d="M3 20c2-12 8-14 14-11M13 4l5 5-6 3"/>` },
  { id: "thorn", n: 2, r: 1, name: "Prickly", tx: "Getting hit splashes everything near you", f: () => M.thorns++, i: `<path d="M12 2l2.5 6L21 6l-3 6 4 4-6.5.500L14 22l-3-5-6 3 1-6-5-3 6-2-1-6z"/>` },
  { id: "jump", n: 1, r: 1, name: "Triple jump", tx: "Jump again in the air", f: () => M.jumps++, i: `<path class="l w" d="M5 9l7-6 7 6M5 15l7-6 7 6M5 21l7-6 7 6"/>` },
  { id: "brain", n: 2, r: 1, name: "Brain boost", tx: "Right answers heal you and charge your super more", f: () => M.brain++, i: `<path d="M12 4c-3-3-8 0-7 4-3 2-2 7 1 8 0 4 5 5 6 2 1 3 6 2 6-2 3-1 4-6 1-8 1-4-4-7-7-4z"/><path class="l" d="M12 5v13"/>` },
  { id: "sprink", n: 2, r: 1, name: "Lawn sprinkler", tx: "A sprinkler sprays colour in every wave", f: () => { M.sprinkler++; }, i: `<path class="l w" d="M12 21v-9M5 21h14"/><circle cx="4" cy="9" r="1.8"/><circle cx="8" cy="5" r="1.8"/><circle cx="12.5" cy="3.5" r="1.8"/><circle cx="17" cy="5.5" r="1.8"/><circle cx="20" cy="9.5" r="1.8"/>` },
  { id: "help", n: 2, r: 1, name: "New mates", tx: "Clean critters stay a while and help you", f: () => M.helpers++, i: `<circle cx="8" cy="7" r="3.5"/><circle cx="17" cy="8" r="3"/><path d="M2 20c0-9 12-9 12 0zM15 20c0-3-.500-5-1.5-6.500C18 11.5 22 14 22 20z"/>` },

  { id: "chain", n: 2, r: 2, name: "Chain splat", tx: "Cleaned critters burst and splat their neighbours", f: () => M.chain++, i: `<circle cx="6" cy="7" r="4"/><circle cx="17" cy="8" r="3.5"/><circle cx="12" cy="18" r="4"/><path class="l" d="M9 8.500l5 0M8 10.500l2 4M15.5 11l-2 4"/>` },
  { id: "zap", n: 2, r: 2, name: "Zappy paint", tx: "Splats jump across to other critters", f: () => M.zap++, i: `<path class="l w" d="M2 8l6 5 1-7 6 9 1-6 6 6"/>` },
  { id: "shield", n: 1, r: 2, name: "Bubble shield", tx: "A bubble blocks one hit every 14 seconds", f: () => { M.shield = 1; PL.shieldOn = true; }, i: `<circle class="l w" cx="12" cy="12" r="9"/><path class="l" d="M7 10c1-3 3-4 5-4"/>` },
  { id: "pop", n: 1, r: 2, name: "Popcorn paint", tx: "Every sixth shot explodes", f: () => (M.pop = 1), i: `<path d="M6 11l2 11h8l2-11z"/><circle cx="8" cy="8" r="3.5"/><circle cx="15.5" cy="8" r="3.5"/><circle cx="12" cy="5" r="3.5"/>` },
  { id: "kids", n: 2, r: 2, name: "Baby bombs", tx: "Paint bombs and bubbles split into little ones", f: () => (M.kids += 3), i: `<circle cx="12" cy="8" r="5.5"/><circle cx="5" cy="18" r="3"/><circle cx="12" cy="20" r="3"/><circle cx="19" cy="18" r="3"/>` },
  { id: "freeze", n: 1, r: 2, name: "Brain freeze", tx: "Double-strength splats freeze critters for a moment", f: () => { M.freeze = 1; M.crit += 0.08; }, i: `<path d="M7 10h10l-5 13z"/><circle cx="12" cy="7" r="5"/>` },
  { id: "bird", n: 2, r: 2, name: "Cheeky cockatoo", tx: "A cockatoo follows you and drops paint on critters", f: () => M.buddy++, i: `<path d="M4 13c0-6 5-9 10-8l5-3-1 5c3 6-1 13-7 13-4 0-7-3-7-7z"/><path d="M19 9l4 2-4 2z"/><circle class="h" cx="14.5" cy="9.5" r="1.5"/>` },
  { id: "super", n: 2, r: 2, name: "Long super", tx: "Super splat lasts 3 seconds longer and hits harder", f: () => { M.superT += 3; M.superK += 0.6; }, i: `<path d="M12 2l3 7 7 .700-5.3 4.8 1.6 7.200L12 18l-6.3 3.7 1.6-7.200L2 9.7 9 9z"/>` },
  { id: "storm", n: 2, r: 2, name: "Rainbow storm", tx: "Paint rains down on critters every few seconds", f: () => M.storm++, i: `<path d="M6 13a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 0 4 4 0 0 1 1 8z"/><path class="l w" d="M7 17l-1 3M12 17l-1 4M17 17l-1 3"/>` },

  { id: "dual", n: 1, r: 3, name: "Double paws", tx: "Hold a blaster in each paw", f: () => (M.dual = 1), i: `<path d="M2 7h9v4H6v4H3zM22 7h-9v4h5v4h3z"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/>` },
  { id: "wind", n: 2, r: 3, name: "Second wind", tx: "Bounce straight back up once with full health", f: () => M.lives++, i: `<path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.5-10 13z"/><path class="l" d="M8 11l3 3 5-6"/>` },
  { id: "pro", n: 2, r: 3, name: "Paint pro", tx: "40% stronger and 20% faster", f: () => { M.dmg *= 1.4; M.rate *= 1.2; }, i: `<path d="M4 4h16v4c0 5-3 8-6 9v2h3v3H7v-3h3v-2c-3-1-6-4-6-9z"/>` },
  { id: "moon", n: 1, r: 3, name: "Moon boots", tx: "Float higher, jump once more and flop harder", f: () => { M.grav *= 0.74; M.jumps++; M.flop += 0.4; }, i: `<path d="M20 15A9 9 0 1 1 10 3a7 7 0 0 0 10 12z"/>` },
  { id: "mix", n: 3, r: 3, name: "Mystery mix", tx: "Three surprise cards at once", f: () => { for (let i = 0; i < 3; i++) { const c = pick(DECK.free().filter((q) => q.r < 3)); if (c) { DECK.take(c); HUD.feed("Got " + c.name, RAR[c.r].c); } } }, i: `<path class="l w" d="M8 9a4 4 0 1 1 6 3.500c-1.5 1-2 1.5-2 3.5"/><circle cx="12" cy="20.5" r="1.7"/>` },
];
const DECK = {
  got: {}, reset() { this.got = {}; }, free() { const ban = (MODE && MODE.ban) || []; return (CARDS.filter((c) => (this.got[c.id] || 0) < c.n && !(c.id === "freeze" && M.crit < 0.12) && !(c.id === "garden" && !this.got.trail && !this.got.big && Math.random() < 0.5))).filter((c) => !ban.includes(c.id)); },
  take(c) { this.got[c.id] = (this.got[c.id] || 0) + 1; c.f(); },
  /* luck 0 to 3 = right answers */
  deal(n, luck) { const W0 = [[78, 20, 2, 0], [58, 32, 9, 1], [36, 40, 20, 4], [18, 40, 31, 11]][clamp(luck, 0, 3)], out = []; let pool = this.free(); for (let i = 0; i < n && pool.length; i++) { let r = Math.random() * 100, k = 0; while (k < 3 && (r -= W0[k]) > 0) k++; let list = pool.filter((c) => c.r === k); for (let d = 1; !list.length && d < 4; d++) list = pool.filter((c) => Math.abs(c.r - k) === d); const c = pick(list); out.push(c); pool = pool.filter((q) => q !== c); } return out; },
  html(c, i) { const h = this.got[c.id] || 0; return `<button class="card r${c.r}" data-i="${i}" style="--rc:${RAR[c.r].c};--d:${i * 0.07}s"><span class="rar">${RAR[c.r].n}</span><svg class="blob" viewBox="0 0 100 100"><path d="M50 6c15-3 24 7 33 15 12 10 12 25 9 38-3 15-10 28-25 32-13 4-26 5-38-3C15 80 6 66 7 50 8 33 17 24 27 16c7-6 14-8 23-10z"/></svg><svg class="ic" viewBox="0 0 24 24">${c.i}</svg><b>${c.name}</b><p>${c.tx}</p>${c.n > 1 ? `<i class="pips">${Array.from({ length: c.n }, (_, k) => `<u class="${k < h ? "on" : k === h ? "nx" : ""}"></u>`).join("")}</i>` : ""}<kbd>${i + 1}</kbd></button>`; },
};
