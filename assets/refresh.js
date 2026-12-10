/* Live updates from the admin page.
   Every page (and every game opened on its own) checks Supabase every 5 seconds while it's on screen:
   - "Refresh everyone" on the admin page reloads every open page, so everyone gets the newest games.
   - Hiding a game reloads anyone who is playing it, so they see "This game is taking a short break".
   - "Pause all games" freezes every game where it is and covers every page with a "paused" screen.
     Pausing one game does the same for just that game. Resuming carries on from the same spot.
   It only reads public site settings, so it sends nothing about the player. */
(function () {
  "use strict";
  if (window.__ftgRefresh || !/^https?:$/.test(location.protocol) || /\/admin\.html$/.test(location.pathname)) return;
  window.__ftgRefresh = true;
  const me = document.currentScript;
  // a game opened on its own may have ftg-pause.js holding its timers, so use the real ones
  const T = (window.FTG_PAUSE && window.FTG_PAUSE.native) || { setTimeout: setTimeout.bind(window), setInterval: setInterval.bind(window) };
  const EVERY = 5000;
  let seen = null, busy = false, going = false;

  // Which game is open here: play.html?g=slug, games/slug.html or games/slug/index.html
  function currentGame() {
    const g = new URLSearchParams(location.search).get("g");
    if (g && /\/play(\.html)?$/.test(location.pathname)) return { slug: g, page: true };
    const m = location.pathname.match(/\/games\/([a-z0-9-]+)(?:\.html|\/(?:index\.html)?)$/i);
    return m ? { slug: m[1], page: false } : null;
  }
  let wasHidden = null;
  function config() {
    if (window.FTG_NET && window.FTG_NET.supabaseUrl) return Promise.resolve(window.FTG_NET);
    // Games opened on their own may not have loaded the connection settings yet
    return new Promise((res) => {
      if (!me || !me.src) return res(null);
      const s = document.createElement("script");
      s.src = new URL("../games/lib/net-config.js", me.src).href;
      s.onload = () => res(window.FTG_NET || null); s.onerror = () => res(null);
      document.head.appendChild(s);
    });
  }
  function goNow(why) {
    if (going) return; going = true;
    const d = document.createElement("div");
    d.setAttribute("role", "status");
    d.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:rgba(18,22,48,.72);color:#fff;font:700 22px/1.4 Nunito,system-ui,sans-serif;text-align:center;padding:24px";
    d.textContent = why;
    (document.body || document.documentElement).appendChild(d);
    // spread the reloads out a little so a whole class doesn't hit the site in the same instant
    T.setTimeout(() => location.reload(), 900 + Math.random() * 2000);
  }

  // ---------- pausing ----------
  let paused = false, cover = null, lastMsg = "";
  // the window the game runs in: the frame on play.html, or this page for a game opened on its own
  function gameWindow() {
    const g = currentGame(); if (!g) return null;
    if (!g.page) return window;
    const f = document.getElementById("frame");
    try { return f && f.getAttribute("src") && f.contentWindow && f.contentWindow.document ? f.contentWindow : null; } catch (e) { return null; }
  }
  function freeze(win, on) {
    if (!win) return;
    try {
      if (win.FTG_PAUSE) { on ? win.FTG_PAUSE.pause() : win.FTG_PAUSE.resume(); return; }
      if (!on || win.__ftgPauseLoading) return;
      // an older game without ftg-pause.js: add it now, then pause once it's there
      win.__ftgPauseLoading = true;
      const d = win.document, s = d.createElement("script");
      s.src = new URL("../games/lib/ftg-pause.js", me.src).href;
      s.onload = () => { if (paused && win.FTG_PAUSE) win.FTG_PAUSE.pause(); };
      (d.head || d.documentElement).appendChild(s);
    } catch (e) {}
  }
  function showCover(msg, all) {
    if (!cover) {
      cover = document.createElement("div");
      cover.setAttribute("role", "alertdialog"); cover.setAttribute("aria-modal", "true"); cover.tabIndex = -1;
      cover.style.cssText = "position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:24px;background:rgba(15,21,48,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;text-align:center;font-family:Nunito,ui-rounded,system-ui,sans-serif;touch-action:none";
      const stop = (e) => { e.stopPropagation(); if (e.cancelable && e.type !== "keydown") e.preventDefault(); };
      ["pointerdown", "touchstart", "wheel", "contextmenu"].forEach((t) => cover.addEventListener(t, stop, { passive: false }));
      (document.body || document.documentElement).appendChild(cover);
    }
    const logo = me && me.src ? new URL("logo-icon-160.webp", me.src).href : "";
    cover.innerHTML = `<div style="max-width:560px">
      <div aria-hidden="true" style="display:inline-flex;gap:14px;margin-bottom:18px"><i style="width:26px;height:84px;border-radius:10px;background:#ffc93c"></i><i style="width:26px;height:84px;border-radius:10px;background:#ffc93c"></i></div>
      <h1 style="margin:0 0 10px;font:600 clamp(30px,6vw,54px)/1.1 Fredoka,Nunito,ui-rounded,system-ui,sans-serif"></h1>
      <p style="margin:0;font-weight:700;font-size:clamp(17px,2.6vw,22px);color:#d8dcff"></p>
      ${logo ? `<img src="${logo}" alt="" width="64" height="64" style="display:block;margin:26px auto 0;opacity:.9">` : ""}</div>`;
    cover.querySelector("h1").textContent = msg || "Eyes on your teacher";
    cover.querySelector("p").textContent = all ? "Games are paused for now. You'll carry on right where you left off." : "This game is paused for now. You'll carry on right where you left off.";
    cover.setAttribute("aria-label", cover.querySelector("h1").textContent);
    try { cover.focus({ preventScroll: true }); } catch (e) {}
  }
  function applyPause(p) {
    const g = currentGame();
    const all = !!p.all, mine = !!(g && Array.isArray(p.games) && p.games.includes(g.slug));
    const on = all || mine, msg = typeof p.msg === "string" ? p.msg.slice(0, 120) : "";
    if (on && (!paused || msg !== lastMsg || !cover)) showCover(msg, all);
    if (!on && cover) { cover.remove(); cover = null; }
    paused = on; lastMsg = msg;
    freeze(gameWindow(), on);
  }
  // a game restarted (or started) on play.html while paused gets frozen too
  const frame = document.getElementById("frame");
  if (frame) frame.addEventListener("load", () => { if (paused) freeze(gameWindow(), true); });

  function check(N) {
    if (busy || going || document.visibilityState === "hidden") return;
    busy = true;
    fetch(N.supabaseUrl.replace(/\/$/, "") + "/rest/v1/ftg_settings?key=in.(site,refresh,pause)&select=key,value", {
      headers: { apikey: N.supabaseKey, Authorization: "Bearer " + N.supabaseKey }, cache: "no-store"
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows) => {
        const by = {}; (rows || []).forEach((r) => (by[r.key] = r.value || {}));
        const ref = by.refresh && by.refresh.id ? String(by.refresh.id) : "";
        if (seen === null) seen = ref; // the first look just notes where things are
        else if (ref && ref !== seen) return goNow("Camp Kanga has been updated. Reloading…");
        applyPause(by.pause || {});
        const g = currentGame(), hid = by.site && Array.isArray(by.site.hidden) ? by.site.hidden : [];
        if (!g) return;
        const now = hid.includes(g.slug);
        if (!g.page && now) {
          // a game opened on its own: send them to its play page, which shows the "short break" message
          going = true; location.replace(new URL("../play.html?g=" + encodeURIComponent(g.slug), me.src).href); return;
        }
        // on the play page: reload only when the game gets hidden while they're on it (the reload shows the break message)
        if (wasHidden === false && now) goNow("This game is taking a short break. Reloading…");
        wasHidden = now;
      })
      .catch(() => {})
      .finally(() => { busy = false; });
  }
  config().then((N) => {
    if (!N || !N.supabaseUrl || !N.supabaseKey) return;
    check(N);
    T.setInterval(() => check(N), EVERY);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(N); });
  });
})();
