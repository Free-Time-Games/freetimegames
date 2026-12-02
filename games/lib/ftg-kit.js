/* FreeTimeGames kit: shared title screen, bubbly logo, and code-based multiplayer for every game.
   Multiplayer: one player hosts and gets a 4-letter code, friends type the code to join.
   Connections: PeerJS (free, no setup) by default, or Supabase Realtime if lib/net-config.js sets it up
   (better on school Wi-Fi that blocks device-to-device traffic). Add ?net=local to test with two tabs. */
(function () {
  const LIB = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || "lib/";
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const rid = () => Math.random().toString(36).slice(2, 10);
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const newCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
  const ADJ = ["Speedy", "Sneaky", "Mighty", "Clever", "Bouncy", "Sunny", "Brave", "Zippy", "Lucky", "Jolly", "Cosmic", "Turbo"];
  const ANI = ["Wombat", "Quokka", "Kookaburra", "Echidna", "Koala", "Numbat", "Bilby", "Dingo", "Emu", "Possum", "Galah", "Platypus"];
  const funName = () => ADJ[Math.floor(Math.random() * ADJ.length)] + " " + ANI[Math.floor(Math.random() * ANI.length)];
  const LOGO_COLS = [["#b8f27a", "#5fd04a", "#239a3c"], ["#ff9a9a", "#ff4f5a", "#c8202c"], ["#9fd0ff", "#4a90ff", "#2152d6"], ["#fff07a", "#ffc93c", "#f08c00"], ["#ffb3ec", "#ff4fd8", "#b81f9a"], ["#9ff5ee", "#14c4b8", "#0a8178"]];

  /* ---------- seeded random so everyone in a race gets the same puzzle ---------- */
  const realRandom = Math.random;
  function seedRandom(seed) {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const unseed = () => (Math.random = realRandom);

  /* ---------- script loader ---------- */
  const loaded = {};
  function load(file) {
    if ((file === "peerjs.min.js" && window.Peer) || (file === "supabase.min.js" && window.supabase)) return Promise.resolve();
    return (loaded[file] ||= new Promise((res, rej) => { const s = document.createElement("script"); s.src = LIB + file; s.onload = res; s.onerror = () => rej(new Error("Couldn't load " + file)); document.head.appendChild(s); }));
  }

  /* ---------- message bus: every message reaches every other player ---------- */
  async function openBus(opts) {
    const cfg = window.FTG_NET || {};
    const want = new URLSearchParams(location.search).get("net") || (window.FTG_NET && window.FTG_NET.transport) || (cfg.supabaseUrl ? "supabase" : "peerjs");
    const room = `ftg-${opts.slug}-${opts.code}`.toLowerCase();
    const id = opts.id;
    if (want === "local") {
      const bc = new BroadcastChannel(room);
      bc.onmessage = (e) => opts.onMsg(e.data);
      addEventListener("pagehide", () => bc.postMessage({ from: id, k: "bye" }));
      return { kind: "local", send: (m) => bc.postMessage(Object.assign({ from: id }, m)), close: () => bc.close(), needsHello: true };
    }
    if (want === "supabase") {
      if (!cfg.supabaseUrl) throw new Error("Supabase isn't set up in lib/net-config.js");
      await load("supabase.min.js");
      const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
      const ch = client.channel(room, { config: { broadcast: { self: false }, presence: { key: id } } });
      ch.on("broadcast", { event: "m" }, ({ payload }) => opts.onMsg(payload));
      ch.on("presence", { event: "leave" }, ({ key }) => opts.onLeave(key));
      await new Promise((res, rej) => {
        const t = setTimeout(() => rej(new Error("Couldn't reach the game server. Check your internet connection.")), 10000);
        ch.subscribe((status) => { if (status === "SUBSCRIBED") { clearTimeout(t); ch.track({ id }); res(); } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") { clearTimeout(t); rej(new Error("Couldn't reach the game server.")); } });
      });
      return { kind: "supabase", send: (m) => ch.send({ type: "broadcast", event: "m", payload: Object.assign({ from: id }, m) }), close: () => client.removeChannel(ch), needsHello: true };
    }
    // PeerJS: the host is the hub and passes messages on to everyone else
    await load("peerjs.min.js");
    const pcfg = Object.assign({ debug: 0 }, cfg.peer || {});
    if (opts.role === "host") {
      const peer = new window.Peer(room, pcfg), conns = new Map();
      await new Promise((res, rej) => {
        peer.on("open", res);
        peer.on("error", (e) => rej(e.type === "unavailable-id" ? Object.assign(new Error("taken"), { taken: true }) : new Error("Couldn't start the game server (" + e.type + "). Check your internet connection.")));
      });
      peer.on("connection", (conn) => {
        conn.on("open", () => conns.set(conn.metadata.id, conn));
        conn.on("data", (m) => { opts.onMsg(m); for (const [cid, c] of conns) if (cid !== m.from && (!m.to || m.to === cid)) c.send(m); });
        conn.on("close", () => { conns.delete(conn.metadata.id); opts.onLeave(conn.metadata.id); });
      });
      addEventListener("pagehide", () => peer.destroy());
      return { kind: "peerjs", send: (m) => { const msg = Object.assign({ from: id }, m); for (const [cid, c] of conns) if (!m.to || m.to === cid) c.send(msg); }, close: () => peer.destroy(), needsHello: true };
    }
    const peer = new window.Peer(pcfg);
    const conn = await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error("No game found with that code.")), 12000);
      peer.on("error", (e) => { clearTimeout(t); rej(new Error(e.type === "peer-unavailable" ? "No game found with that code. Check the letters and try again." : "Couldn't connect (" + e.type + ").")); });
      peer.on("open", () => {
        const c = peer.connect(room, { reliable: true, metadata: { id } });
        c.on("open", () => { clearTimeout(t); res(c); });
      });
    });
    conn.on("data", (m) => opts.onMsg(m));
    conn.on("close", () => opts.onLeave("host"));
    addEventListener("pagehide", () => peer.destroy());
    return { kind: "peerjs", send: (m) => conn.send(Object.assign({ from: id }, m)), close: () => peer.destroy(), needsHello: true };
  }

  /* ---------- the kit ---------- */
  function create(cfg) {
    cfg = Object.assign({ kind: "race", maxPlayers: cfg.kind === "versus" ? 2 : 30, rank: "high", hostOptions: [] }, cfg);
    const me = rid();
    const kit = { online: false, isHost: false, me, players: [], opts: {}, seed: 0, started: false, cfg };
    let bus = null, code = "", progress = {}, startAt = 0, myDone = false, hostId = null, timer = null, endAt = 0;

    /* ----- bubbly logo ----- */
    function logoHTML(text) {
      let n = 0;
      return text.split(" ").map((w) => `<span class="w">${[...w].map((ch) => {
        const c = LOGO_COLS[n % LOGO_COLS.length], r = ((n * 37) % 11) - 5, y = ((n * 53) % 7) - 3; n++;
        return `<span class="lt" style="--r:${r}deg;--y:${y * 0.01}em;--d:${-n * 0.18}s;--c1:${c[0]};--c2:${c[1]};--c3:${c[2]}"><span class="s">${esc(ch)}</span><span class="o">${esc(ch)}</span><span class="f">${esc(ch)}</span></span>`;
      }).join("")}</span>`).join("");
    }

    /* ----- screens ----- */
    const title = document.createElement("div");
    title.className = "ftg-title";
    document.body.appendChild(title);
    const menuBtn = document.createElement("button");
    menuBtn.className = "btn ghost ftg-menu-btn"; menuBtn.textContent = "☰ Menu"; menuBtn.style.display = "none";
    menuBtn.onclick = () => { if (kit.online && !confirmLeave()) return; leave(); showTitle(); };
    document.body.appendChild(menuBtn);
    function confirmLeave() { return window.confirm ? true : true; }

    function screen(html) { title.classList.remove("hide"); title.innerHTML = html; menuBtn.style.display = "none"; return title; }
    function hideTitle() { title.classList.add("hide"); menuBtn.style.display = ""; }

    function showTitle() {
      unseed(); hideBoard();
      screen(`<div class="ftg-logo" aria-label="${esc(cfg.title)}">${logoHTML(cfg.title)}</div>
        <p class="ftg-blurb">${esc(cfg.blurb)}</p>
        <div class="ftg-btns">
          <button class="btn gold big" data-a="solo">▶ Play</button>
          ${cfg.multiplayer === false ? "" : `<button class="btn pink big" data-a="host">Host a game</button>
          <button class="btn big" data-a="join">Join a game</button>`}
          ${(cfg.extraButtons || []).map((b, i) => `<button class="btn ${b.cls || "ghost"} big" data-x="${i}">${esc(b.label)}</button>`).join("")}
          ${cfg.howTo ? '<button class="btn ghost big" data-a="how">How to play</button>' : ""}
        </div>`);
      title.querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => cfg.extraButtons[+b.dataset.x].onClick()));
      title.querySelector('[data-a="solo"]').onclick = () => { kit.online = false; hideTitle(); cfg.onSolo && cfg.onSolo(); };
      if (cfg.multiplayer !== false) {
        title.querySelector('[data-a="host"]').onclick = hostScreen;
        title.querySelector('[data-a="join"]').onclick = () => joinScreen();
      }
      const how = title.querySelector('[data-a="how"]'); if (how) how.onclick = howScreen;
    }
    function howScreen() {
      screen(`<div class="ftg-card" style="text-align:left"><h2>How to play</h2>${cfg.howTo}
        <div class="row"><button class="btn gold" data-a="back">Got it</button></div></div>`);
      title.querySelector('[data-a="back"]').onclick = showTitle;
    }
    const nameField = () => `<label class="ftg-label" for="ftg-name">What would you like to be called?</label>
      <input class="ftg-input" id="ftg-name" maxlength="16" autocomplete="off" placeholder="Type a name" value="${esc(store.get("ftg.name") || "")}">`;
    const getName = () => { const v = ($("#ftg-name").value || "").trim().slice(0, 16); if (v) store.set("ftg.name", v); return v; };

    /* ----- hosting ----- */
    async function hostScreen() {
      screen(`<div class="ftg-card"><h2>Host a game</h2><p>Setting up your game…</p></div>`);
      leave();
      kit.isHost = true; kit.online = true; kit.started = false; hostId = me;
      let tries = 0;
      while (true) {
        code = newCode();
        try { bus = await openBus({ role: "host", slug: cfg.slug, code, id: me, onMsg, onLeave }); break; }
        catch (e) { if (e.taken && tries++ < 5) continue; return errorScreen(e.message); }
      }
      kit.players = [{ id: me, name: store.get("ftg.name") || "Host" }];
      kit.opts = Object.fromEntries(cfg.hostOptions.map((o) => [o.key, o.value]));
      renderLobby();
    }
    function renderLobby() {
      if (!kit.isHost) return;
      const need = 2;
      const optsHTML = cfg.hostOptions.map((o) => `<div><label class="ftg-label">${esc(o.label)}</label><div class="seg" data-opt="${o.key}">${o.choices.map(([v, l]) => `<button class="btn" data-v="${esc(v)}" aria-pressed="${String(kit.opts[o.key]) === String(v)}">${esc(l)}</button>`).join("")}</div></div>`).join("");
      const keepName = $("#ftg-name") ? $("#ftg-name").value : kit.players[0].name;
      screen(`<div class="ftg-card"><h2>Your game code</h2>
        <p>Friends tap <b>Join a game</b> and type this code.</p>
        <div class="ftg-code">${code}</div>
        <div class="ftg-players">${kit.players.map((p) => `<span class="${p.id === me ? "me" : ""}">${esc(p.name)}${p.id === me ? " (host)" : ""}</span>`).join("")}</div>
        <p style="margin:0">${kit.players.length < need ? "Waiting for players to join…" : `${kit.players.length} player${kit.players.length > 1 ? "s" : ""} ready${cfg.kind === "versus" ? "" : ` (up to ${cfg.maxPlayers})`}`}</p>
        <div class="ftg-opts${cfg.hostOptions.length > 3 ? " many" : ""}" style="text-align:left">${optsHTML}<div class="ftg-namebox">${nameField()}</div></div>
        <div class="row"><button class="btn ghost" data-a="back">Cancel</button><button class="btn gold big" data-a="start" ${kit.players.length < need ? "disabled" : ""}>Start game</button></div></div>`);
      $("#ftg-name").value = keepName;
      $("#ftg-name").onchange = () => { kit.players[0].name = getName() || "Host"; broadcastRoster(); const pl = title.querySelector(".ftg-players span.me"); if (pl) pl.textContent = kit.players[0].name + " (host)"; };
      title.querySelectorAll("[data-opt]").forEach((seg) => seg.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; const o = cfg.hostOptions.find((x) => x.key === seg.dataset.opt); kit.opts[o.key] = typeof o.value === "number" ? +b.dataset.v : b.dataset.v; renderLobby(); }));
      title.querySelector('[data-a="back"]').onclick = () => { leave(); showTitle(); };
      title.querySelector('[data-a="start"]').onclick = () => { kit.players[0].name = getName() || "Host"; start(); };
    }
    function broadcastRoster() { bus && bus.send({ k: "roster", players: kit.players, host: me }); }
    function start() {
      kit.seed = (Math.random() * 2 ** 31) | 0; kit.started = true;
      bus.send({ k: "start", seed: kit.seed, opts: kit.opts, players: kit.players });
      begin();
    }

    /* ----- joining ----- */
    function joinScreen(err) {
      screen(`<div class="ftg-card"><h2>Join a game</h2><p>Type the 4-letter code from the host's screen.</p>
        <input class="ftg-input code" id="ftg-code" maxlength="4" autocomplete="off" placeholder="ABCD" value="${esc(code && !kit.isHost ? code : "")}">
        <div style="text-align:left">${nameField()}</div>
        <div class="ftg-err" id="ftg-err">${esc(err || "")}</div>
        <div class="row"><button class="btn ghost" data-a="back">Back</button><button class="btn gold big" data-a="go">Join</button></div></div>`);
      const codeEl = $("#ftg-code");
      codeEl.addEventListener("input", () => (codeEl.value = codeEl.value.toUpperCase().replace(/[^A-Z]/g, "")));
      codeEl.addEventListener("keydown", (e) => { if (e.key === "Enter") title.querySelector('[data-a="go"]').click(); });
      setTimeout(() => codeEl.focus(), 50);
      title.querySelector('[data-a="back"]').onclick = () => { leave(); showTitle(); };
      title.querySelector('[data-a="go"]').onclick = async () => {
        const c = codeEl.value.trim().toUpperCase();
        if (c.length !== 4) return ($("#ftg-err").textContent = "The code has 4 letters.");
        const name = getName();
        if (!name) { $("#ftg-err").textContent = "Type what you'd like to be called."; $("#ftg-name").focus(); return; }
        leave(); code = c; kit.isHost = false; kit.online = true; kit.started = false;
        screen(`<div class="ftg-card"><h2>Joining ${esc(c)}…</h2><p>Looking for the game.</p></div>`);
        try {
          bus = await openBus({ role: "join", slug: cfg.slug, code: c, id: me, onMsg, onLeave });
          bus.send({ k: "hello", name });
          await new Promise((res, rej) => { kit._joinWait = { res, rej }; setTimeout(() => rej(new Error("No game found with that code. Check the letters and try again.")), 6000); });
          waitingScreen();
        } catch (e) { leave(); joinScreen(e.message); }
      };
    }
    function waitingScreen() {
      screen(`<div class="ftg-card"><h2>You're in!</h2><p>Waiting for the host to start the game…</p>
        <div class="ftg-players">${kit.players.map((p) => `<span class="${p.id === me ? "me" : ""}">${esc(p.name)}${p.id === hostId ? " (host)" : ""}</span>`).join("")}</div>
        <div class="row"><button class="btn ghost" data-a="back">Leave</button></div></div>`);
      title.querySelector('[data-a="back"]').onclick = () => { leave(); showTitle(); };
    }

    /* ----- messages ----- */
    function onMsg(m) {
      if (!m || m.from === me || (m.to && m.to !== me)) return;
      if (kit.isHost) {
        if (m.k === "hello") {
          if (kit.started && (cfg.kind === "race" || cfg.kind === "party")) return bus.send({ k: "deny", to: m.from, reason: "That game has already started. Ask the host to start a new one." });
          if (kit.players.length >= cfg.maxPlayers && !kit.players.some((p) => p.id === m.from)) return bus.send({ k: "deny", to: m.from, reason: "That game is full." });
          if (!kit.players.some((p) => p.id === m.from)) kit.players.push({ id: m.from, name: String(m.name || "Player").slice(0, 16) });
          broadcastRoster(); if (!kit.started) renderLobby(); return;
        }
        if (m.k === "bye") return onLeave(m.from);
      } else {
        if (m.k === "roster") { kit.players = m.players; hostId = m.host; if (kit._joinWait) { kit._joinWait.res(); kit._joinWait = null; } else if (!kit.started) waitingScreen(); return; }
        if (m.k === "deny") { if (kit._joinWait) { kit._joinWait.rej(new Error(m.reason)); kit._joinWait = null; } return; }
        if (m.k === "start") { kit.seed = m.seed; kit.opts = m.opts; kit.players = m.players; kit.started = true; begin(); return; }
        if (m.k === "end") { leave(); showTitle(); toast("The host ended the game."); return; }
        if (m.k === "lobby") { kit.started = false; cfg.onLobby && cfg.onLobby(); waitingScreen(); return; }
        if (m.k === "bye" && m.from === hostId) return onLeave("host");
      }
      if (m.k === "p") { progress[m.from] = m; renderBoard(); cfg.onProgress && cfg.onProgress(progress); checkAllDone(); return; }
      if (m.k === "g") cfg.onData && cfg.onData(m.d, m.from);
    }
    function onLeave(id) {
      if (!kit.online) return;
      if (id === "host" || id === hostId && !kit.isHost) { leave(); showTitle(); toast("The host left, so the game ended."); return; }
      const p = kit.players.find((x) => x.id === id); if (!p) return;
      kit.players = kit.players.filter((x) => x.id !== id);
      if (kit.isHost) { broadcastRoster(); if (!kit.started) renderLobby(); }
      toast(`${p.name} left the game.`);
      if (kit.started) { renderBoard(); checkAllDone(); cfg.onLeave && cfg.onLeave(p); }
    }
    function leave() {
      if (bus) { try { bus.send({ k: kit.isHost ? "end" : "bye" }); } catch (e) {} setTimeout(((b) => () => { try { b.close(); } catch (e) {} })(bus), 200); }
      bus = null; kit.online = false; kit.started = false; kit.isHost = false; progress = {}; hideBoard(); clearInterval(timer);
    }

    /* ----- starting an online game ----- */
    function begin() {
      progress = {}; myDone = false; startAt = performance.now();
      seedRandom(kit.seed);
      hideTitle();
      const ctx = { seed: kit.seed, opts: kit.opts, players: kit.players, me, isHost: kit.isHost, myIndex: kit.players.findIndex((p) => p.id === me) };
      clearInterval(timer); endAt = 0;
      if (cfg.kind === "race") {
        kit.players.forEach((p) => (progress[p.id] = { score: 0, pct: 0, done: false }));
        if (kit.opts.time) {
          endAt = startAt + kit.opts.time * 1000;
          timer = setInterval(() => {
            const left = Math.max(0, endAt - performance.now()); renderBoard();
            if (left <= 0) { clearInterval(timer); if (!myDone) { if (cfg.onTimeUp) cfg.onTimeUp(); else kit.finish(Object.assign({}, progress[me])); } }
          }, 500);
        }
        renderBoard();
      }
      else if (cfg.kind === "versus") renderVs();
      kit.net = bus ? bus.kind : "solo";
      cfg.onStart && cfg.onStart(ctx);
    }
    kit.restart = () => { if (kit.isHost && bus) start(); };

    /* ----- versus helpers ----- */
    function renderVs() {
      let el = $(".ftg-vs"); if (!el) { el = document.createElement("div"); el.className = "ftg-vs"; const bar = $(".bar"); bar ? bar.after(el) : document.body.prepend(el); }
      el.innerHTML = kit.players.map((p) => `${p.id === me ? "🟡 " : ""}${esc(p.name)}`).join(" <span style='color:#9aa3d4'>vs</span> ");
    }

    /* ----- race leaderboard ----- */
    function ranked() {
      const rows = kit.players.map((p) => Object.assign({ id: p.id, name: p.name }, progress[p.id] || { score: 0, pct: 0 }));
      return rows.sort((a, b) => {
        if (cfg.rank === "time") { if (a.done !== b.done) return a.done ? -1 : 1; if (a.done) return (a.t || 0) - (b.t || 0); return (b.pct || 0) - (a.pct || 0); }
        if (cfg.rank === "low") return (a.score ?? 1e9) - (b.score ?? 1e9);
        return (b.score || 0) - (a.score || 0) || (b.pct || 0) - (a.pct || 0) || (a.done && b.done ? (a.t || 0) - (b.t || 0) : 0);
      });
    }
    function renderBoard() {
      if (!kit.online || cfg.kind !== "race" || !kit.started) return;
      let el = $(".ftg-board"); if (!el) { el = document.createElement("div"); el.className = "ftg-board"; const bar = $(".bar"); bar ? bar.after(el) : document.body.prepend(el); document.body.classList.add("has-board"); }
      const left = endAt ? Math.max(0, Math.ceil((endAt - performance.now()) / 1000)) : null;
      el.innerHTML = `<h4>${left !== null ? `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Live race"} <small>Code ${code}</small></h4>` + ranked().map((r, i) => `<div class="ftg-row ${r.id === me ? "me" : ""} ${r.done ? "done" : ""}">
        <b>${i + 1}</b><span class="nm">${esc(r.name)}${r.done ? " ✓" : ""}</span><b>${esc(r.text ?? r.score ?? 0)}</b><span class="bar2"><i style="width:${Math.round((r.pct || 0) * 100)}%"></i></span></div>`).join("");
    }
    function hideBoard() { const b = $(".ftg-board"); if (b) b.remove(); const v = $(".ftg-vs"); if (v) v.remove(); document.body.classList.remove("has-board"); }
    kit.progress = (p) => {
      if (!kit.online) return;
      const msg = { k: "p", score: p.score, pct: Math.max(0, Math.min(1, p.pct || 0)), text: p.text, done: !!p.done || myDone, t: Math.round(performance.now() - startAt) };
      progress[me] = msg; bus && bus.send(msg); renderBoard();
      cfg.onProgress && cfg.onProgress(progress);
    };
    kit.finish = (p = {}) => {
      if (!kit.online || myDone) return;
      myDone = true; kit.progress(Object.assign({ pct: 1 }, p, { done: true }));
      checkAllDone(true);
    };
    kit.progressOf = () => progress;
    function checkAllDone(justMe) {
      if (!kit.online || cfg.kind !== "race" || !kit.started) return;
      const all = kit.players.every((p) => progress[p.id] && progress[p.id].done);
      if (all) return results();
      if (justMe || myDone) {
        screen(`<div class="ftg-card"><h2>Finished!</h2><p>Waiting for everyone else to finish…</p>${resultsList()}
          ${kit.isHost ? '<div class="row"><button class="btn gold" data-a="end">End the race now</button></div>' : ""}</div>`);
        const e = title.querySelector('[data-a="end"]'); if (e) e.onclick = () => { kit.players.forEach((p) => (progress[p.id] = Object.assign({}, progress[p.id], { done: true }))); bus.send({ k: "g", d: { __end: 1 } }); results(); };
      }
    }
    const resultsList = () => `<ol class="ftg-results">${ranked().map((r, i) => `<li class="${r.id === me ? "me" : ""}"><b>${["🥇", "🥈", "🥉"][i] || i + 1}</b><span>${esc(r.name)}</span><span>${esc(r.text ?? r.score ?? "")}</span></li>`).join("")}</ol>`;
    function results() {
      clearInterval(timer);
      const place = ranked().findIndex((r) => r.id === me) + 1;
      screen(`<div class="ftg-card"><h2>${place === 1 ? "You won!" : `You came ${place}${["st", "nd", "rd"][place - 1] || "th"}`}</h2>${resultsList()}
        <div class="row">${kit.isHost ? '<button class="btn gold big" data-a="again">Play again</button><button class="btn" data-a="lobby">Change settings</button>' : "<p style='margin:0'>Waiting for the host…</p>"}<button class="btn ghost" data-a="quit">Leave</button></div></div>`);
      const a = title.querySelector('[data-a="again"]'); if (a) a.onclick = start;
      const l = title.querySelector('[data-a="lobby"]'); if (l) l.onclick = () => { kit.started = false; hideBoard(); renderLobby(); };
      title.querySelector('[data-a="quit"]').onclick = () => { leave(); showTitle(); };
    }
    const origOnData = cfg.onData;
    cfg.onData = (d, from) => { if (d && d.__end) { kit.players.forEach((p) => (progress[p.id] = Object.assign({}, progress[p.id], { done: true }))); results(); return; } origOnData && origOnData(d, from); };

    /* ----- misc ----- */
    function errorScreen(msg) {
      screen(`<div class="ftg-card"><h2>Hmm, that didn't work</h2><p>${esc(msg)}</p><div class="row"><button class="btn gold" data-a="back">Back</button></div></div>`);
      title.querySelector('[data-a="back"]').onclick = () => { leave(); showTitle(); };
    }
    function toast(t) { const el = document.createElement("div"); el.className = "ftg-toast"; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 3200); }

    kit.send = (d) => bus && bus.send({ k: "g", d });
    kit.sendTo = (to, d) => bus && bus.send({ k: "g", d, to });
    kit.hostId = () => hostId;
    kit.toLobby = () => { if (!kit.isHost || !bus) return; kit.started = false; bus.send({ k: "lobby" }); cfg.onLobby && cfg.onLobby(); renderLobby(); };
    kit.toast = toast;
    kit.showTitle = showTitle;
    kit.nameOf = (id) => (kit.players.find((p) => p.id === id) || {}).name || "Player";
    kit.logoHTML = logoHTML;
    kit.elapsed = () => performance.now() - startAt;
    kit.timeLeft = () => (endAt ? Math.max(0, endAt - performance.now()) : null);
    kit.isDone = () => myDone;
    showTitle();
    return kit;
  }

  window.FTGKit = { create, seedRandom, unseed };
})();
