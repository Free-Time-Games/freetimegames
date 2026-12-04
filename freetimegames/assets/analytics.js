/* Camp Kanga anonymous usage analytics.
   Sends small, anonymous events to your Supabase project (the same one used for multiplayer) so the
   admin dashboard (admin.html) can show which games get played, for how long, and where they break.
   - No names, no typed text, no IP addresses are stored. Each browser gets a random ID.
   - Nothing is sent until Supabase is set up in games/lib/net-config.js.
   - Your own devices can opt out from the admin dashboard. */
(function () {
  "use strict";
  var NET = window.FTG_NET || {};
  var URL = (NET.supabaseUrl || "").replace(/\/+$/, ""), KEY = NET.supabaseKey || "";
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var off = !URL || !KEY || store.get("ftg.noanalytics") === "1" || location.protocol === "file:";
  var rid = function () { return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10); };
  var device = store.get("ftg.aid"); if (!device) { device = rid(); store.set("ftg.aid", device); }
  // a session ends after 30 minutes without activity
  var session, sesKey = "ftg.ases", lastKey = "ftg.alast", now = Date.now();
  try { session = sessionStorage.getItem(sesKey); var last = +sessionStorage.getItem(lastKey) || 0; if (!session || now - last > 30 * 60 * 1000) { session = rid(); sessionStorage.setItem(sesKey, session); var isNew = true; } sessionStorage.setItem(lastKey, now); } catch (e) { session = rid(); isNew = true; }
  var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  if (location.protocol === "blob:" || location.href.indexOf("FreeTimeGames.html") >= 0 || location.href.indexOf("CampKanga.html") >= 0) page = "single-file";
  var queue = [], timer = null;

  function track(event, data, value, slug) {
    if (off || !event) return;
    data = data || {};
    var row = { device: device, session: session, event: String(event).slice(0, 39), page: page, slug: (slug || data.slug || null), value: (typeof value === "number" && isFinite(value)) ? Math.round(value * 100) / 100 : (typeof data.value === "number" ? data.value : null), data: null };
    var clean = {}, n = 0;
    for (var k in data) { if (k === "slug" || k === "value") continue; var v = data[k]; if (v == null) continue; if (typeof v === "string") v = v.slice(0, 120); else if (typeof v === "object") { try { v = JSON.parse(JSON.stringify(v).slice(0, 600)); } catch (e) { continue; } } clean[k] = v; if (++n > 12) break; }
    if (n) row.data = clean;
    queue.push(row);
    if (queue.length >= 20) flush(); else if (!timer) timer = setTimeout(flush, 8000);
  }
  function flush() {
    clearTimeout(timer); timer = null;
    if (off || !queue.length) return;
    var batch = queue.splice(0, 50);
    try {
      fetch(URL + "/rest/v1/ftg_events", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY, Prefer: "return=minimal" }, body: JSON.stringify(batch) }).catch(function () {});
    } catch (e) {}
    if (queue.length) timer = setTimeout(flush, 1000);
  }
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });

  // ---- who is visiting (once per session) ----
  function deviceInfo() {
    var ua = navigator.userAgent || "", w = screen.width || innerWidth, h = screen.height || innerHeight, touch = (navigator.maxTouchPoints || 0) > 0;
    var os = /CrOS/.test(ua) ? "ChromeOS" : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch) ? "iOS / iPadOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Other";
    var br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
    var small = Math.min(w, h), type = touch && small < 600 ? "Phone" : touch && small < 1100 && os !== "ChromeOS" && os !== "Windows" ? "Tablet" : "Computer";
    return { type: type, os: os, browser: br, screen: w + "×" + h, lang: (navigator.language || "").slice(0, 5), returning: store.get("ftg.aseen") === "1" };
  }
  if (isNew) { track("session_start", deviceInfo()); store.set("ftg.aseen", "1"); }
  var ref = ""; try { ref = document.referrer ? new window.URL(document.referrer).hostname : ""; } catch (e) {}
  if (ref === location.hostname) ref = "";
  track("page_view", { ref: ref || undefined, q: location.search.slice(0, 60) || undefined });

  // ---- clicks around the site (which tiles, rows and filters get used) ----
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a,button"); if (!a) return;
    var href = a.getAttribute("href") || "";
    var m = href.match(/play(?:\.html)?\?(?:g|game)=([\w-]+)/) || href.match(/#\/play\/([\w-]+)/);
    var row = a.closest("section, .row, .rail, .hero, header, nav");
    var where = a.closest(".hero") ? "hero" : row && row.querySelector("h2,h3") ? row.querySelector("h2,h3").textContent.trim().slice(0, 40) : (row && row.tagName.toLowerCase()) || "page";
    if (m) return track("tile_click", { from: where }, null, m[1]);
    var g = href.match(/[?&]genre=([^&#]+)/); if (g) return track("genre_click", { genre: decodeURIComponent(g[1]) });
    var s = href.match(/[?&]subject=([^&#]+)/); if (s) return track("subject_click", { subject: decodeURIComponent(s[1]) });
    if (a.target === "_blank" && /^https?:/.test(href)) { var host = ""; try { host = new window.URL(href).hostname; } catch (er) {} return track("outbound", { host: host }, null, window.__ftgSlug); }
    if (a.id === "restart") return track("restart", {}, null, window.__ftgSlug);
    if (a.classList.contains("fs") || /full ?screen/i.test(a.textContent)) return track("fullscreen", {}, null, window.__ftgSlug);
  }, true);

  // ---- watching a game on the play page: time played, activity and errors ----
  function watchGame(frame, slug) {
    if (off || !frame || !slug) return;
    window.__ftgSlug = slug;
    var play = rid(), opened = Date.now(), visibleMs = 0, activeMs = 0, lastTick = Date.now(), lastInput = Date.now(), inputs = 0, hbSent = 0, closed = false, errs = 0, hooked = null;
    track("game_open", { p: play, compact: matchMedia("(max-width: 900px), (max-height: 560px)").matches, w: innerWidth, h: innerHeight }, null, slug);
    var poke = function () { lastInput = Date.now(); inputs++; };
    function hook() {
      var w; try { w = frame.contentWindow; if (!w || !w.document || hooked === w.document) return; } catch (e) { return; }
      hooked = w.document;
      ["pointerdown", "keydown", "touchstart", "wheel"].forEach(function (ev) { try { w.addEventListener(ev, poke, true); } catch (e) {} });
      try {
        w.addEventListener("error", function (ev) {
          if (errs >= 5) return; errs++;
          track("game_error", { msg: String(ev.message || (ev.error && ev.error.message) || "Error").slice(0, 160), where: String(ev.filename || "").split("/").pop().slice(0, 60) + ":" + (ev.lineno || 0) }, null, slug);
        });
        w.addEventListener("unhandledrejection", function (ev) { if (errs >= 5) return; errs++; track("game_error", { msg: String((ev.reason && ev.reason.message) || ev.reason || "Promise rejected").slice(0, 160), where: "promise" }, null, slug); });
      } catch (e) {}
    }
    frame.addEventListener("load", hook); hook();
    var iv = setInterval(function () {
      hook();
      var t = Date.now(), dt = t - lastTick; lastTick = t;
      if (document.visibilityState !== "visible") return;
      visibleMs += dt;
      if (t - lastInput < 60000) activeMs += dt; // counts as playing if they touched it in the last minute
      if (activeMs - hbSent >= 60000) { hbSent = activeMs; track("heartbeat", { p: play }, Math.round(activeMs / 1000), slug); }
    }, 1000);
    function close() {
      if (closed) return; closed = true; clearInterval(iv);
      track("game_close", { p: play, open: Math.round((Date.now() - opened) / 1000), visible: Math.round(visibleMs / 1000), inputs: inputs }, Math.round(activeMs / 1000), slug);
      flush();
    }
    addEventListener("pagehide", close);
    return close;
  }

  window.FTGA = { track: track, flush: flush, watchGame: watchGame, device: device, enabled: !off,
    optOut: function (v) { store.set("ftg.noanalytics", v ? "1" : "0"); off = v || !URL || !KEY; } };
})();
