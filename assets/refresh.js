/* Live updates from the admin page.
   Every page (and every game opened on its own) checks Supabase every 20 seconds while it's on screen:
   - "Refresh everyone" on the admin page reloads every open page, so everyone gets the newest games.
   - Hiding a game reloads anyone who is playing it, so they see "This game is taking a short break".
   It only reads public site settings, so it sends nothing about the player. */
(function () {
  "use strict";
  if (window.__ftgRefresh || !/^https?:$/.test(location.protocol) || /\/admin\.html$/.test(location.pathname)) return;
  window.__ftgRefresh = true;
  const me = document.currentScript;
  const EVERY = 20000;
  let seen = null, timer = 0, busy = false, going = false;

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
    setTimeout(() => location.reload(), 900 + Math.random() * 2000);
  }
  function check(N) {
    if (busy || going || document.visibilityState === "hidden") return;
    busy = true;
    fetch(N.supabaseUrl.replace(/\/$/, "") + "/rest/v1/ftg_settings?key=in.(site,refresh)&select=key,value", {
      headers: { apikey: N.supabaseKey, Authorization: "Bearer " + N.supabaseKey }, cache: "no-store"
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows) => {
        const by = {}; (rows || []).forEach((r) => (by[r.key] = r.value || {}));
        const ref = by.refresh && by.refresh.id ? String(by.refresh.id) : "";
        if (seen === null) seen = ref; // the first look just notes where things are
        else if (ref && ref !== seen) return goNow("Camp Kanga has been updated. Reloading…");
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
    timer = setInterval(() => check(N), EVERY);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(N); });
  });
})();
