/* Tiny sound effects made in the browser (no files), with a mute switch remembered on this device.
   const SND = FTGSfx("ftg.mygame.mute");  SND.ok(); SND.tone(440, 0.1, "square"); SND.toggle(); SND.muted */
window.FTGSfx = function (muteKey) {
  let ac, muted = false, noiseBuf;
  try { muted = localStorage.getItem(muteKey) === "1"; } catch (e) {}
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  function tone(f, d, type = "sine", v = 0.12, slide = 0, delay = 0) {
    if (muted) return;
    try {
      const a = ctx(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
    } catch (e) {}
  }
  // a short burst of filtered noise: thuds, crashes, whooshes
  function noise(d = 0.2, v = 0.15, freq = 800, delay = 0) {
    if (muted) return;
    try {
      const a = ctx();
      if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
      const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = noiseBuf; f.type = "lowpass"; f.frequency.value = freq;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
    } catch (e) {}
  }
  return {
    tone, noise,
    ok: () => { tone(660, 0.12, "triangle", 0.14); tone(880, 0.12, "triangle", 0.14, 0, 0.09); tone(1320, 0.25, "triangle", 0.12, 0, 0.18); },
    no: () => { tone(260, 0.18, "sawtooth", 0.06, -60); tone(190, 0.3, "sawtooth", 0.06, -60, 0.15); },
    ask: () => { tone(520, 0.1, "sine", 0.1); tone(780, 0.14, "sine", 0.1, 0, 0.1); },
    // a wooden piece set down on a board, or a harder clack for a capture
    tock: (hard) => { noise(0.05, hard ? 0.3 : 0.2, 2400); tone(hard ? 210 : 290, 0.09, "triangle", hard ? 0.28 : 0.2, -120); if (hard) { noise(0.07, 0.22, 1500, 0.06); tone(170, 0.12, "triangle", 0.2, -80, 0.06); } },
    click: () => { noise(0.03, 0.1, 3800); tone(720, 0.05, "sine", 0.06); },
    whoosh: () => { noise(0.22, 0.12, 1100); tone(300, 0.2, "sine", 0.05, 500); },
    pop: () => tone(240, 0.2, "triangle", 0.12, 500),
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.12, 0, i * 0.11)); },
    lose: () => { [392, 330, 262].forEach((f, i) => tone(f, 0.3, "triangle", 0.1, 0, i * 0.16)); },
    toggle() { muted = !muted; try { localStorage.setItem(muteKey, muted ? "1" : "0"); } catch (e) {} return muted; },
    get muted() { return muted; }
  };
};
