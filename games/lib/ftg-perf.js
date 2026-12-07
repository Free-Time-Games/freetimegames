/* Camp Kanga: keeps 3D games smooth on slower devices (cheap Chromebooks, older iPads).
   It watches how fast the game is drawing. If frames are slow, it makes the picture cheaper to draw,
   one step at a time, until the game runs smoothly:
     1. lower the drawing resolution (down to normal, 1x)
     2. softer, smaller shadows      (only if you pass the scene)
     3. no shadows                   (only if you pass the scene)
     4. lower the resolution a little more
   Nothing is shown to the player. Steps are never undone, so the picture doesn't flicker.

   Use it straight after making the three.js renderer:
     <script src="lib/ftg-perf.js"></script>      (or ../lib/ftg-perf.js from a game folder)
     FTGPerf.watch(renderer, { scene });
*/
(function () {
  "use strict";
  function watch(renderer, opts) {
    if (!renderer || !renderer.setPixelRatio || renderer.__ftgPerf) return;
    renderer.__ftgPerf = true;
    opts = opts || {};
    const slowMs = opts.slowMs || 26; // slower than about 38 frames a second counts as slow
    const scene = opts.scene;
    const refresh = () => scene && scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { if (m) m.needsUpdate = true; }); });
    const setPR = (pr) => {
      renderer.setPixelRatio(pr);
      // keep the canvas the same size on screen
      try { const v = { x: 0, y: 0, set(a, b) { this.x = a; this.y = b; return this; } }; renderer.getSize(v); if (v.x && v.y) renderer.setSize(v.x, v.y, false); } catch (e) {}
    };
    const steps = [];
    [1.5, 1.25, 1].forEach((pr) => steps.push(() => { if (renderer.getPixelRatio() > pr + 0.01) { setPR(pr); return true; } return false; }));
    if (scene && renderer.shadowMap && renderer.shadowMap.enabled) {
      steps.push(() => {
        let changed = false;
        scene.traverse((o) => { if (o.isLight && o.shadow && o.castShadow && o.shadow.mapSize.x > 1024) { o.shadow.mapSize.set(1024, 1024); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } changed = true; } });
        if (window.THREE && renderer.shadowMap.type === THREE.PCFSoftShadowMap) { renderer.shadowMap.type = THREE.PCFShadowMap; changed = true; }
        if (changed) refresh();
        return changed;
      });
      steps.push(() => { renderer.shadowMap.enabled = false; refresh(); return true; });
    }
    [0.85, 0.7].forEach((pr) => steps.push(() => { if (renderer.getPixelRatio() > pr + 0.01) { setPR(pr); return true; } return false; }));

    let times = [], last = 0, winStart = 0, calmUntil = performance.now() + 2500;
    function tick(t) {
      if (!steps.length || (renderer.domElement && !renderer.domElement.isConnected && t > calmUntil + 5000)) return; // nothing left to try, or the game threw this renderer away
      requestAnimationFrame(tick);
      if (document.hidden) { last = 0; times = []; calmUntil = t + 1000; return; }
      if (last) times.push(t - last);
      last = t;
      if (t < calmUntil) { winStart = t; times = []; return; }
      // judge every 1.5 seconds (at least 6 frames), so even a very slow device steps down quickly
      if (t - winStart < 1500 || times.length < 6) return;
      winStart = t;
      times.sort((a, b) => a - b);
      const med = times[times.length >> 1];
      times = [];
      if (med <= slowMs) return;
      while (steps.length && !steps.shift()()) { /* skip steps that change nothing */ }
      calmUntil = t + 1200; // let it settle before judging again
    }
    requestAnimationFrame(tick);
  }
  window.FTGPerf = { watch };
})();
