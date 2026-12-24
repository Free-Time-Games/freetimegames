/* Comet Keys sound: engine hum, effects and music, all played by the browser (no sound files). */
"use strict";
const SND = (() => {
  let ac, master, sfxG, musG, eng, noise, on = { sfx: true, music: true }, next = 0, step = 0, song = 0, inten = 0.4, timer = 0;
  function start() {
    if (ac) { if (ac.state === "suspended") ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
      sfxG = ac.createGain(); musG = ac.createGain(); sfxG.connect(master); musG.connect(master); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const g = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createOscillator(), b = ac.createOscillator(), n = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();
      a.type = "sawtooth"; b.type = "triangle"; f.type = "lowpass"; f.frequency.value = 180; g.gain.value = 0; n.buffer = noise; n.loop = true; nf.type = "bandpass"; nf.frequency.value = 500; nf.Q.value = 0.6; ng.gain.value = 0.35;
      a.connect(f); b.connect(f); n.connect(nf).connect(ng).connect(g); f.connect(g); g.connect(sfxG); a.start(); b.start(); n.start(); eng = { a, b, f, g, nf }; set(on); timer = setInterval(tune, 90);
    } catch (e) { ac = null; }
  }
  function set(o) { on = Object.assign({}, on, o); if (!ac) return; sfxG.gain.setTargetAtTime(on.sfx ? 0.9 : 0, ac.currentTime, 0.05); musG.gain.setTargetAtTime(on.music ? 0.34 : 0, ac.currentTime, 0.2); }
  function tone(f, d, o = {}) { if (!ac || !on.sfx) return; const t = ac.currentTime + (o.at || 0), q = ac.createOscillator(), g = ac.createGain(); q.type = o.type || "sine"; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.12, t + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0008, t + d); q.connect(g).connect(sfxG); q.start(t); q.stop(t + d + 0.02); }
  function hiss(d, o = {}) { if (!ac || !on.sfx) return; const t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f || 800, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); f.Q.value = o.q || 0.8; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + (o.a || 0.01)); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f).connect(g).connect(sfxG); s.start(t, Math.random()); s.stop(t + d + 0.05); }
  // music: a soft space tune that gets busier while racing
  const CH = [[[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 66]], [[50, 53, 57, 60], [46, 50, 53, 57], [53, 57, 60, 64], [48, 52, 55, 62]]], hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function note(f, t, d, type, v, cut) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = cut || 1600; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.04, d / 3)); g.gain.exponentialRampToValueAtTime(0.0006, t + d); o.connect(l).connect(g).connect(musG); o.start(t); o.stop(t + d + 0.05); }
  function thud(t, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g).connect(musG); o.start(t); o.stop(t + 0.22); }
  function tick(t, v) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = "highpass"; f.frequency.value = 7000; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); s.connect(f).connect(g).connect(musG); s.start(t, Math.random()); s.stop(t + 0.06); }
  function tune() {
    if (!ac || !on.music || ac.state !== "running" || document.hidden) { next = 0; return; } const sp = 60 / (96 + inten * 32) / 4; if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.3) { const bar = (step >> 4) & 7, s = step & 15, c = CH[song % 2][bar & 3], t = next;
      if (s === 0) c.forEach((m, i) => note(hz(m), t, sp * 17, i % 2 ? "triangle" : "sine", 0.09, 900)); if (s % 4 === 0 || (inten > 0.6 && s % 4 === 3)) note(hz(c[0] - 24 + (s === 12 ? 7 : 0)), t, sp * 2.6, "triangle", 0.26, 420);
      const ar = c[(s * 5 + bar) % 4] + 12 * (1 + ((s >> 2) % 2)); if (inten > 0.3 ? s % 2 === 0 || inten > 0.8 : s % 4 === 2) note(hz(ar), t, sp * 2.4, "square", 0.035 + inten * 0.02, 1100 + inten * 1500);
      if (inten > 0.5) { if (s % 8 === 0) thud(t, 0.5); if (s % 4 === 2) tick(t, 0.12); if (inten > 0.8 && s % 2) tick(t, 0.05); } step++; next += sp; if (!(step & 127)) song++; }
  }
  /* key sounds from the shop. n = keys in a row, sp = true on a space */
  const SC = [0, 2, 4, 7, 9, 12, 14, 16], mid = (m) => hz(m), TUNE = [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60, 67, 67, 65, 65, 64, 64, 62, 67, 67, 65, 65, 64, 64, 62], BL = [40, 40, 47, 45, 40, 43, 45, 47];
  const PACKS = {
    click(n) { tone(520 + (n % 12) * 22, 0.045, { type: "triangle", v: 0.045 }); hiss(0.025, { f: 3800, v: 0.05 }); },
    soft() { hiss(0.03, { f: 900, v: 0.05, q: 0.5 }); },
    typewriter(n, sp) { hiss(0.03, { f: 2600, v: 0.16, q: 1.4 }); hiss(0.05, { f: 700, v: 0.1, at: 0.012 }); if (sp) tone(2093, 0.5, { v: 0.035 }); },
    drop() { const f = 500 + Math.random() * 500; tone(f, 0.09, { v: 0.1, to: f * 2.3 }); },
    marimba(n) { const f = mid(60 + SC[n % 8]); tone(f, 0.28, { v: 0.11 }); tone(f * 4, 0.07, { v: 0.03 }); },
    arcade(n, sp) { tone(sp ? 330 : 660 + (n % 5) * 110, 0.06, { type: "square", v: 0.035 }); if (sp) tone(660, 0.06, { type: "square", v: 0.03, at: 0.05 }); },
    drum(n, sp) { if (sp) { hiss(0.16, { f: 1800, v: 0.2, q: 0.6 }); tone(190, 0.1, { type: "triangle", v: 0.1, to: 120 }); } else if (n % 4 === 1) tone(140, 0.15, { v: 0.26, to: 45 }); else hiss(0.04, { f: 8500, v: 0.09, type: "highpass" }); },
    piano(n) { const f = mid(TUNE[n % TUNE.length]); tone(f, 0.55, { type: "triangle", v: 0.1 }); tone(f * 2, 0.3, { v: 0.03 }); tone(f * 3, 0.12, { v: 0.012 }); },
    robot(n) { const f = [220, 330, 262, 440, 294][(n * 3) % 5]; tone(f, 0.07, { type: "sawtooth", v: 0.04, to: f * 1.4 }); tone(f * 2, 0.05, { type: "square", v: 0.02, at: 0.03 }); },
    pop() { const f = 380 + Math.random() * 260; tone(f, 0.045, { v: 0.16, to: f * 0.45 }); hiss(0.018, { f: 2200, v: 0.09 }); },
    laser(n) { tone(1500 - (n % 6) * 90, 0.12, { type: "sawtooth", v: 0.035, to: 190 }); },
    harp(n) { const f = mid(67 + SC[(n * 3) % 8]); tone(f, 0.8, { type: "triangle", v: 0.07 }); tone(f * 2.005, 0.5, { v: 0.02 }); },
    frog(n) { const f = 150 + (n % 4) * 18; for (let i = 0; i < 3; i++) tone(f, 0.03, { type: "sawtooth", v: 0.05, at: i * 0.026, to: f * 1.35 }); },
    bass(n) { const f = mid(BL[n % 8]); tone(f, 0.24, { type: "sawtooth", v: 0.07, to: f * 0.99 }); tone(f, 0.3, { v: 0.2 }); },
    bells(n) { const f = mid(79 + SC[(n * 5) % 8]); tone(f, 0.9, { v: 0.045 }); tone(f * 2.76, 0.35, { v: 0.012 }); },
    choir(n) { const f = mid(57 + SC[n % 6]); [1, 1.006, 1.5].forEach((k) => tone(f * k, 0.4, { type: "triangle", v: 0.035, a: 0.05 })); },
  }; let pack = "click";
  addEventListener("ftg:pause", () => { next = 0; });
  return {
    start, set, get on() { return on; }, mood(v) { inten = v; },
    engine(p, idle) { if (!ac || !eng) return; const t = ac.currentTime; eng.g.gain.setTargetAtTime(idle ? 0 : 0.035 + p * 0.06, t, 0.12); eng.a.frequency.setTargetAtTime(44 + p * 62, t, 0.1); eng.b.frequency.setTargetAtTime(66 + p * 95, t, 0.1); eng.f.frequency.setTargetAtTime(150 + p * 620, t, 0.1); eng.nf.frequency.setTargetAtTime(350 + p * 1500, t, 0.1); },
    set pack(v) { pack = PACKS[v] ? v : "click"; }, key(n, sp) { PACKS[pack](n, sp); }, sample(id) { const p = PACKS[id] || PACKS.click; for (let i = 0; i < 7; i++) setTimeout(() => p(i + 1, i === 4), i * 130); }, bad() { tone(150, 0.16, { type: "sawtooth", v: 0.07, to: 85 }); },
    charge() { tone(660, 0.12, { v: 0.09 }); tone(990, 0.2, { v: 0.09, at: 0.08 }); }, warp() { hiss(0.9, { f: 300, to: 5200, v: 0.5, a: 0.05 }); tone(110, 0.8, { type: "sawtooth", v: 0.09, to: 880 }); tone(55, 0.6, { v: 0.35, to: 30 }); },
    beep(go) { tone(go ? 1046 : 523, go ? 0.7 : 0.2, { type: "square", v: 0.07 }); if (go) { tone(1318, 0.7, { type: "square", v: 0.05 }); hiss(1.1, { f: 200, to: 2400, v: 0.4 }); } }, pass() { hiss(0.35, { f: 1200, to: 300, v: 0.12 }); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.45, { type: "triangle", v: 0.13, at: i * 0.1 })); }, done() { [523, 659, 784].forEach((f, i) => tone(f, 0.3, { type: "triangle", v: 0.1, at: i * 0.1 })); },
    coin(i = 0) { tone(1180 + i * 70, 0.12, { v: 0.05, at: i * 0.07 }); }, level() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, { type: "square", v: 0.05, at: i * 0.09 })); }, tap() { tone(700, 0.06, { type: "triangle", v: 0.06 }); }, buy() { tone(784, 0.12, { type: "triangle", v: 0.12 }); tone(1175, 0.3, { type: "triangle", v: 0.12, at: 0.1 }); hiss(0.4, { f: 5000, v: 0.05, at: 0.1 }); },
  };
})();
["pointerdown", "keydown"].forEach((e) => addEventListener(e, SND.start, { capture: true }));
