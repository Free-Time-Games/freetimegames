/* Camp Kanga kit: shared title screen, bubbly logo, and code-based multiplayer for every game.
   Multiplayer: one player hosts and gets a 4-letter code, friends type the code to join.
   Connections: PeerJS (free, no setup) by default, or Supabase Realtime if lib/net-config.js sets it up
   (better on school Wi-Fi that blocks device-to-device traffic). Add ?net=local to test with two tabs. */
(function () {
  const LIB = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || "lib/";
  // A game opened on its own (not inside play.html) listens for "Refresh everyone" and hidden games itself
  try { if (window.top === window && /^https?:$/.test(location.protocol)) { const s = document.createElement("script"); s.src = LIB + "../../assets/refresh.js"; s.async = true; document.head.appendChild(s); } } catch (e) {}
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
      const fail = rej; rej = (e) => { try { peer.destroy(); } catch (x) {} fail(e); }; // don't leave a half-open connection behind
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
    // Camp Kanga Classroom: the teacher is in charge, so no online rooms and no choosing your own level or subjects
    // and the questions can be from any subject, so the title screen doesn't name one
    try {
      if (window.parent !== window && window.parent.CKClass) {
        cfg.multiplayer = false; cfg.extraButtons = (cfg.extraButtons || []).filter((b) => !/level|subjects/i.test(b.label));
        // students never see their level, so it isn't mentioned here either
        const own = "(?:Your|Each(?: subject)? has) [^.]*?level\\b[^.]*\\.", lv = new RegExp(`<p>${own}</p>|${own}`, "g");
        const any = (s) => s && s.replace(lv, "").replace(/ for your year level/g, "").replace(/\ban? (English|HASS|maths) question/gi, "a question"), T = cfg.theme;
        cfg.howTo = any(cfg.howTo);
        if (T) cfg.theme = Object.assign({}, T, { learn: T.learn && Object.assign({}, T.learn, { text: any(T.learn.text) }), chips: () => ((typeof T.chips === "function" ? T.chips() : T.chips) || []).filter((c) => !/^((Maths|English|HASS) level|Years)$/i.test(c[1])) });
      }
    } catch (e) {}
    const me = rid();
    const kit = { online: false, isHost: false, me, players: [], opts: {}, seed: 0, started: false, cfg };
    let bus = null, code = "", progress = {}, startAt = 0, myDone = false, hostId = null, timer = null, endAt = 0;

    /* ----- bubbly logo ----- */
    function logoHTML(text) {
      let n = 0; const COLS = (cfg.theme && cfg.theme.logo) || LOGO_COLS;
      return text.split(" ").map((w) => `<span class="w">${[...w].map((ch) => {
        const c = COLS[n % COLS.length], r = ((n * 37) % 11) - 5, y = ((n * 53) % 7) - 3; n++;
        return `<span class="lt" style="--r:${r}deg;--y:${y * 0.01}em;--d:${-n * 0.18}s;--c1:${c[0]};--c2:${c[1]};--c3:${c[2]}"><span class="s">${esc(ch)}</span><span class="o">${esc(ch)}</span><span class="f">${esc(ch)}</span></span>`;
      }).join("")}</span>`).join("");
    }

    /* ----- screens ----- */
    const title = document.createElement("div");
    const cine = !!(cfg.theme && cfg.theme.key);
    if (cine) document.documentElement.style.setProperty("--bg", `url("${new URL(cfg.theme.bg || cfg.theme.key.replace("key.webp", "bg.webp"), location.href)}")`); // second edition menus: a full picture behind a side menu (needs ftg-ui2.css)
    title.className = "ftg-title" + (cine ? " cine" : cfg.theme ? " themed " + (cfg.theme.cls || "") : "");
    document.body.appendChild(title);
    const track = (ev, data, value) => trackTo(cfg.slug, ev, data, value);
    kit.track = (ev, data) => track(ev, data, data && typeof data.value === "number" ? data.value : undefined);
    const menuBtn = document.createElement("button");
    menuBtn.className = "btn ghost ftg-menu-btn"; if (cine) menuBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu'; else menuBtn.textContent = "☰ Menu"; menuBtn.style.display = "none";
    menuBtn.onclick = () => openMenu();
    document.body.appendChild(menuBtn);
    /* the Menu button asks first, so a mis-tap never kicks anyone out of a game */
    function openMenu() {
      if (document.querySelector(".ftg-menu")) return;
      const host = kit.online && kit.isHost;
      const m = document.createElement("div"); m.className = "ftg-menu";
      m.innerHTML = `<div class="ftg-card"><h2>Menu</h2>
        <p>${kit.online ? (host ? "You're the host. If you leave, the game ends for everyone." : "If you leave, you can't rejoin this round.") : "Your game is still going."}</p>
        <div class="row"><button class="btn gold big" data-a="stay">Keep playing</button><button class="btn ghost" data-a="leave">Leave game</button></div></div>`;
      document.body.appendChild(m);
      const close = () => { m.remove(); removeEventListener("keydown", onKey, true); };
      const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
      addEventListener("keydown", onKey, true);
      m.querySelector('[data-a="stay"]').onclick = close;
      m.querySelector('[data-a="leave"]').onclick = () => { close(); cfg.onLeaveGame && cfg.onLeaveGame(); leave(); showTitle(); };
      m.addEventListener("pointerdown", (e) => { if (e.target === m) close(); });
      m.querySelector('[data-a="stay"]').focus();
    }
    kit.openMenu = openMenu;
    // games that pass their sounds (cfg.snd) get a mute button in the top bar
    if (cfg.snd) {
      const b = document.createElement("button"), ico = () => { b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/>${cfg.snd.muted ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}</svg>`; b.setAttribute("aria-label", cfg.snd.muted ? "Turn sound on" : "Turn sound off"); };
      b.className = "btn ftg-snd"; b.style.padding = "11px 13px"; b.onclick = () => { cfg.snd.toggle(); ico(); }; ico();
      const bar = document.querySelector(".bar,.hud"); if (bar) bar.appendChild(b);
    }

    function screen(html, main) { onMain = !!main; title.classList.remove("hide"); if (cine) { cineScreen(html, main); return title; } title.innerHTML = (cfg.theme && cfg.theme.art ? `<div class="ftg-art" aria-hidden="true">${cfg.theme.art}</div>` : "") + `<div class="ftg-fit">${html}</div>`; menuBtn.style.display = "none"; fitScreen(); return title; }
    /* second edition: the picture stays put behind every screen, only the menu on top changes */
    let motes = null;
    function cineScreen(html, main) {
      let k = title.querySelector(".ftg-key");
      if (!k) {
        k = document.createElement("div"); k.className = "ftg-key"; k.setAttribute("aria-hidden", "true"); title.appendChild(k);
        if (cfg.theme.live) k.style.background = "none"; else { const im = new Image(); im.alt = ""; im.onload = () => im.classList.add("on"); im.src = cfg.theme.key; k.appendChild(im); }
        motes = FTGKit.motes(k, cfg.theme.motes || "#ffe9b0");
      }
      let f = title.querySelector(".ftg-fit"); if (f) f.remove();
      f = document.createElement("div"); f.className = "ftg-fit" + (main ? "" : " sub"); f.innerHTML = html; title.appendChild(f);
      const im = f.querySelector(".ftg-mark"); if (im) im.onload = fitScreen;
      menuBtn.style.display = "none"; fitScreen();
    }
    /* never scroll: shrink the whole screen to fit if it is too tall or wide */
    function fitScreen() {
      const f = title.querySelector(".ftg-fit"); if (!f || title.classList.contains("hide")) return;
      f.style.transform = "";
      const cs = getComputedStyle(title), avH = title.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - (cine ? 28 : 0), avW = title.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const sc = Math.min(1, avH / f.offsetHeight, avW / f.offsetWidth);
      if (sc < 0.999) f.style.transform = `scale(${sc})`;
    }
    addEventListener("resize", fitScreen);
    kit.fit = fitScreen;
    let onMain = false;
    function hideTitle() {
      onMain = false;
      if (cine && !title.classList.contains("hide")) { const w = document.createElement("div"); w.className = "ftg-wipe"; document.body.appendChild(w); setTimeout(() => w.remove(), 520); }
      title.classList.add("hide"); menuBtn.style.display = "";
    }

    function showTitle() {
      if (cfg.onTitle) { unseed(); hideBoard(); onMain = false; title.classList.add("hide"); menuBtn.style.display = "none"; return cfg.onTitle(); } // a game with its own front screen (Comet Keys)
      unseed(); hideBoard();
      const T = cfg.theme || {}, chips = typeof T.chips === "function" ? T.chips() : T.chips;
      if (cine) {
        const clean = (t) => esc(String(t).replace(/^[^\w<]+/u, "")), ex = cfg.extraButtons || [], small = ex.length + (cfg.multiplayer === false ? 0 : 2) + (cfg.howTo ? 1 : 0);
        screen(`${T.logo3d ? `<img class="ftg-mark" src="${T.logo3d}" alt="${esc(cfg.title)}">` : `<div class="ftg-logo" aria-label="${esc(cfg.title)}">${logoHTML(cfg.title)}</div>`}
          <p class="ftg-blurb">${esc(cfg.blurb)}</p>
          <div class="ftg-btns">
            <button class="btn gold big" data-a="solo"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.6c0-1 1.1-1.6 2-1.1l11 7.2c.8.5.8 1.7 0 2.2L9 20.3c-.9.6-2 0-2-1Z"/></svg>Play</button>
            ${ex.map((b, i) => `<button class="btn ghost big" data-x="${i}">${clean(b.label)}</button>`).join("")}
            ${cfg.multiplayer === false ? "" : `<button class="btn ghost big" data-a="host">Host a game</button><button class="btn ghost big" data-a="join">Join a game</button>`}
            ${cfg.howTo ? `<button class="btn ghost big" data-a="how">How to play</button>` : ""}
          </div>
          ${chips && chips.length ? `<div class="ftg-facts">${chips.slice(0, 3).map((c) => `<div><b>${esc(c[2])}</b><small>${esc(c[1])}</small></div>`).join("")}</div>` : ""}`, true);
        if (small % 2) { const l = title.querySelectorAll(".ftg-btns .btn"); l[l.length - 1].classList.add("odd"); }
      } else screen(`<div class="ftg-logo" aria-label="${esc(cfg.title)}">${logoHTML(cfg.title)}</div>
        <p class="ftg-blurb">${esc(cfg.blurb)}</p>
        ${T.learn ? `<div class="ftg-learn"><span class="ic">${T.learn.icon || "🧠"}</span><div><b>${esc(T.learn.title)}</b><span>${T.learn.text}</span></div></div>` : ""}
        ${chips && chips.length ? `<div class="ftg-chips">${chips.map((c) => `<div class="ftg-chip"><span class="ic">${c[0]}</span><b>${esc(c[2])}</b><small>${esc(c[1])}</small></div>`).join("")}</div>` : ""}
        <div class="ftg-btns">
          <button class="btn gold big" data-a="solo">▶ Play</button>
          ${cfg.multiplayer === false ? "" : `<button class="btn pink big" data-a="host">Host a game</button>
          <button class="btn big" data-a="join">Join a game</button>`}
          ${(cfg.extraButtons || []).map((b, i) => `<button class="btn ${b.cls || "ghost"} big" data-x="${i}">${esc(b.label)}</button>`).join("")}
          ${cfg.howTo ? '<button class="btn ghost big" data-a="how">How to play</button>' : ""}
        </div>`, true);
      title.querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => cfg.extraButtons[+b.dataset.x].onClick()));
      title.querySelector('[data-a="solo"]').onclick = () => { kit.online = false; track("mode", { mode: "solo" }); hideTitle(); cfg.onSolo && cfg.onSolo(); };
      if (cfg.multiplayer !== false) {
        title.querySelector('[data-a="host"]').onclick = hostScreen;
        title.querySelector('[data-a="join"]').onclick = () => joinScreen();
      }
      const how = title.querySelector('[data-a="how"]'); if (how) how.onclick = howScreen;
    }
    function howScreen() {
      track("howto");
      // split the instructions into pages that fit the screen, so nothing ever scrolls
      screen(`<div class="ftg-card ftg-how" style="text-align:left"><h2>How to play</h2><div class="ftg-howbody">${cfg.howTo}${cine && cfg.theme.learn ? `<p><b>What you practise.</b> ${cfg.theme.learn.text}</p>` : ""}</div>
        <div class="row"><button class="btn gold" data-a="back">Got it</button></div></div>`);
      const card = title.querySelector(".ftg-how"), body = card.querySelector(".ftg-howbody");
      const kids = [...body.children];
      const chrome = card.offsetHeight - body.offsetHeight + 40;
      const room = Math.max(140, title.clientHeight - 40 - chrome);
      const pages = []; let cur = [], h = 0;
      for (const k of kids) { const kh = k.offsetHeight + 14; if (cur.length && h + kh > room) { pages.push(cur); cur = []; h = 0; } cur.push(k); h += kh; }
      if (cur.length) pages.push(cur);
      if (pages.length < 2) { title.querySelector('[data-a="back"]').onclick = showTitle; return; }
      let pg = 0;
      const show = () => {
        kids.forEach((k) => (k.style.display = "none")); pages[pg].forEach((k) => (k.style.display = ""));
        card.querySelector(".row").innerHTML = `${pg ? '<button class="btn ghost" data-a="prev">Back</button>' : '<button class="btn ghost" data-a="back">Close</button>'}<span class="ftg-dots">${pages.map((_, i) => `<i class="${i === pg ? "on" : ""}"></i>`).join("")}</span>${pg < pages.length - 1 ? '<button class="btn gold" data-a="next">Next</button>' : '<button class="btn gold" data-a="back">Got it</button>'}`;
        card.querySelectorAll('[data-a="back"]').forEach((b) => (b.onclick = showTitle));
        const n = card.querySelector('[data-a="next"]'); if (n) n.onclick = () => { pg++; show(); };
        const pv = card.querySelector('[data-a="prev"]'); if (pv) pv.onclick = () => { pg--; show(); };
        fitScreen();
      };
      show();
    }
    const nameField = () => `<label class="ftg-label" for="ftg-name">Your name</label>
      <input class="ftg-input" id="ftg-name" maxlength="16" autocomplete="off" placeholder="Type a name" value="${esc(store.get("ftg.name") || "")}">`;
    const getName = () => { const v = ($("#ftg-name").value || "").trim().slice(0, 16); if (v) store.set("ftg.name", v); return v; };

    /* ----- hosting ----- */
    async function hostScreen() {
      track("mode", { mode: "host" });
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
      lobbyPage = "main"; renderLobby();
    }
    let lobbyPage = "main";
    function renderLobby() {
      if (!kit.isHost) return;
      if (lobbyPage === "more") return renderMore();
      const need = 2;
      const nMain = cfg.hostOptions.length <= 4 ? cfg.hostOptions.length : (cfg.mainOptions || 3);
      const extra = cfg.hostOptions.slice(nMain);
      const PMAX = 12, shown = kit.players.slice(0, PMAX);
      const optsHTML = cfg.hostOptions.slice(0, nMain).map((o) => `<div><label class="ftg-label">${esc(o.label)}</label><div class="seg" data-opt="${o.key}">${o.choices.map(([v, l]) => `<button class="btn" data-v="${esc(v)}" aria-pressed="${String(kit.opts[o.key]) === String(v)}">${esc(l)}</button>`).join("")}</div></div>`).join("");
      const keepName = $("#ftg-name") ? $("#ftg-name").value : kit.players[0].name;
      screen(`<div class="ftg-card ftg-lobby"><div class="ftg-lcol"><h2>Your game code</h2>
        <p>Friends tap <b>${esc(cfg.joinWords || "Join a game")}</b> and type:</p>
        <div class="ftg-code">${code}</div>
        <div class="ftg-players">${shown.map((p) => `<span class="${p.id === me ? "me" : ""}">${esc(p.name)}${p.id === me ? " (host)" : ""}</span>`).join("")}${kit.players.length > PMAX ? `<span>+${kit.players.length - PMAX} more</span>` : ""}</div>
        <p class="ftg-status">${kit.players.length < need ? "Waiting for players to join…" : `${kit.players.length} player${kit.players.length > 1 ? "s" : ""} ready${cfg.kind === "versus" ? "" : ` (up to ${cfg.maxPlayers})`}`}</p></div>
        <div class="ftg-rcol"><div class="ftg-opts" style="text-align:left">${optsHTML}${extra.length ? `<button class="btn ghost ftg-more" data-a="more">⚙️ More settings</button>` : ""}<div class="ftg-namebox">${nameField()}</div></div>
        <div class="row"><button class="btn ghost" data-a="back">Cancel</button><button class="btn gold big" data-a="start" ${kit.players.length < need ? "disabled" : ""}>Start game</button></div></div></div>`);
      $("#ftg-name").value = keepName;
      $("#ftg-name").onchange = () => { kit.players[0].name = getName() || "Host"; broadcastRoster(); const pl = title.querySelector(".ftg-players span.me"); if (pl) pl.textContent = kit.players[0].name + " (host)"; };
      title.querySelectorAll("[data-opt]").forEach((seg) => seg.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; const o = cfg.hostOptions.find((x) => x.key === seg.dataset.opt); kit.opts[o.key] = typeof o.value === "number" ? +b.dataset.v : b.dataset.v; renderLobby(); }));
      title.querySelector('[data-a="back"]').onclick = () => { leave(); showTitle(); };
      title.querySelector('[data-a="start"]').onclick = () => { kit.players[0].name = getName() || "Host"; start(); };
      const mo = title.querySelector('[data-a="more"]'); if (mo) mo.onclick = () => { kit.players[0].name = getName() || kit.players[0].name; lobbyPage = "more"; renderLobby(); };
    }
    let morePage = 0;
    function renderMore() {
      const nMain = cfg.hostOptions.length <= 4 ? cfg.hostOptions.length : (cfg.mainOptions || 3);
      const all = cfg.hostOptions.slice(nMain), per = 6, nPages = Math.ceil(all.length / per);
      morePage = Math.min(morePage, nPages - 1);
      const extra = all.slice(morePage * per, morePage * per + per);
      const nav = nPages > 1 ? `<button class="btn ghost" data-a="mprev" ${morePage ? "" : "disabled"}>◀ Back</button><span class="ftg-dots">${Array.from({ length: nPages }, (_, i) => `<i class="${i === morePage ? "on" : ""}"></i>`).join("")}</span><button class="btn ghost" data-a="mnext" ${morePage < nPages - 1 ? "" : "disabled"}>Next ▶</button>` : "";
      screen(`<div class="ftg-card ftg-lobby more"><h2>More settings</h2><div class="ftg-opts grid2" style="text-align:left">${extra.map((o) => `<div><label class="ftg-label">${esc(o.label)}</label><div class="seg" data-opt="${o.key}">${o.choices.map(([v, l]) => `<button class="btn" data-v="${esc(v)}" aria-pressed="${String(kit.opts[o.key]) === String(v)}">${esc(l)}</button>`).join("")}</div></div>`).join("")}</div>
        <div class="row">${nav}<button class="btn gold big" data-a="done">Done</button></div></div>`);
      title.querySelectorAll("[data-opt]").forEach((seg) => seg.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; const o = cfg.hostOptions.find((x) => x.key === seg.dataset.opt); kit.opts[o.key] = typeof o.value === "number" ? +b.dataset.v : b.dataset.v; renderMore(); }));
      title.querySelector('[data-a="done"]').onclick = () => { lobbyPage = "main"; morePage = 0; renderLobby(); };
      const mp = title.querySelector('[data-a="mprev"]'), mn = title.querySelector('[data-a="mnext"]');
      if (mp) mp.onclick = () => { morePage--; renderMore(); }; if (mn) mn.onclick = () => { morePage++; renderMore(); };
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
        <div class="row"><button class="btn ghost" data-a="back">Back</button><button class="btn gold big" data-a="go" onclick="window.FTGKit && FTGKit.track && FTGKit.track('mode',{mode:'join'},'${cfg.slug}')">Join</button></div></div>`);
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
        <div class="ftg-players">${kit.players.slice(0, 12).map((p) => `<span class="${p.id === me ? "me" : ""}">${esc(p.name)}${p.id === hostId ? " (host)" : ""}</span>`).join("")}${kit.players.length > 12 ? `<span>+${kit.players.length - 12} more</span>` : ""}</div>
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
      track("round_start", { players: kit.players.length, online: !!kit.online, host: !!kit.isHost, net: bus ? bus.kind : "solo", opts: kit.isHost ? kit.opts : undefined });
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
      const all = ranked(), mi = all.findIndex((r) => r.id === me), cap = innerWidth >= 1100 ? Math.max(3, Math.floor((innerHeight - 170) / 36)) : 3;
      const rows = all.map((r, i) => [r, i]).filter(([r, i]) => i < cap || i === mi);
      el.innerHTML = `<h4>${left !== null ? `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Live race"} <small>Code ${code}</small></h4>` + rows.map(([r, i]) => `<div class="ftg-row ${r.id === me ? "me" : ""} ${r.done ? "done" : ""}">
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
      track("round_end", { score: p.score, text: p.text, secs: Math.round((performance.now() - startAt) / 1000), players: kit.players.length });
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
    const resultsList = () => `<ol class="ftg-results">${ranked().map((r, i) => [r, i]).filter(([r, i], _, a) => i < 5 || r.id === me).map(([r, i]) => `<li class="${r.id === me ? "me" : ""}"><b>${["🥇", "🥈", "🥉"][i] || i + 1}</b><span>${esc(r.name)}</span><span>${esc(r.text ?? r.score ?? "")}</span></li>`).join("")}</ol>`;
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
    kit.showTitle = showTitle; kit.host = () => hostScreen(); kit.join = () => joinScreen(); kit.leaveGame = () => { cfg.onLeaveGame && cfg.onLeaveGame(); leave(); showTitle(); };
    kit.refreshTitle = () => { if (onMain && !title.classList.contains("hide")) showTitle(); };
    kit.nameOf = (id) => (kit.players.find((p) => p.id === id) || {}).name || "Player";
    kit.logoHTML = logoHTML;
    kit.elapsed = () => performance.now() - startAt;
    kit.timeLeft = () => (endAt ? Math.max(0, endAt - performance.now()) : null);
    kit.isDone = () => myDone;
    showTitle();
    return kit;
  }

  /* ----- keep every game on one screen: shrink the play area to fit, never scroll ----- */
  function fitStages() {
    for (const st of document.querySelectorAll(".stage")) {
      const kids = [...st.children].filter((k) => { const cs = getComputedStyle(k); return cs.display !== "none" && cs.position !== "fixed" && cs.position !== "absolute"; });
      if (!kids.length) continue;
      const cur = parseFloat(kids[0].style.zoom) || 1;
      let t = 1e9, l = 1e9, b = -1e9, r = -1e9;
      for (const k of kids) { const q = k.getBoundingClientRect(); if (!q.width && !q.height) continue; t = Math.min(t, q.top); l = Math.min(l, q.left); b = Math.max(b, q.bottom); r = Math.max(r, q.right); }
      if (b < t) continue;
      const cs = getComputedStyle(st), sr = st.getBoundingClientRect();
      const avH = Math.min(sr.height, innerHeight - sr.top) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const avW = sr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const natH = (b - t) / cur, natW = (r - l) / cur;
      const z = Math.max(0.3, Math.min(1, avH / natH, avW / natW));
      if (Math.abs(z - cur) < 0.015) continue;
      for (const k of kids) k.style.zoom = z < 0.999 ? z.toFixed(3) : "";
    }
    // pop-up cards (game over, level pickers…) shrink to fit too
    for (const ov of document.querySelectorAll(".overlay.on")) {
      const c = ov.firstElementChild; if (!c) continue;
      const cur = parseFloat(c.dataset.fit || "1"), cs = getComputedStyle(ov);
      const sc = Math.min(1, (ov.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / c.offsetHeight, (ov.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / c.offsetWidth);
      if (Math.abs(sc - cur) < 0.01) continue;
      c.dataset.fit = sc; c.style.transform = sc < 0.999 ? `scale(${sc})` : ""; c.style.transformOrigin = "center";
    }
  }
  let fitQueued = false;
  const queueFit = () => { if (fitQueued) return; fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitStages(); }); };
  addEventListener("resize", queueFit);
  addEventListener("load", queueFit);
  document.addEventListener("DOMContentLoaded", () => {
    queueFit();
    const ro = new ResizeObserver(queueFit);
    const watch = () => { for (const st of document.querySelectorAll(".stage")) { ro.observe(st); for (const k of st.children) ro.observe(k); } };
    watch();
    new MutationObserver(() => { watch(); queueFit(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  });
  setInterval(queueFit, 1000);

  /* anonymous usage stats: hands events to the site's analytics (assets/analytics.js) if it's there */
  function trackTo(slug, ev, data, value) {
    try { const A = (window.parent && window.parent !== window && window.parent.FTGA) || window.FTGA; if (A) A.track(ev, Object.assign({}, data || {}), value, slug); } catch (e) {}
  }
  const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* slow glowing specks that drift over a title picture */
  function motes(host, color) {
    const c = document.createElement("canvas"); host.appendChild(c); if (calm()) return c;
    const x = c.getContext("2d"), dot = document.createElement("canvas"); dot.width = dot.height = 32; const d = dot.getContext("2d"), g = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, color); g.addColorStop(0.25, color + "99"); g.addColorStop(1, color + "00"); d.fillStyle = g; d.fillRect(0, 0, 32, 32);
    const P = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random(), p: Math.random() * 7 })); let last = 0;
    (function tick(t) {
      if (!c.isConnected) return; requestAnimationFrame(tick);
      if (host.parentNode.classList.contains("hide") || t - last < 33) return; last = t;
      const w = c.clientWidth, h = c.clientHeight; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } x.clearRect(0, 0, w, h);
      for (const m of P) { m.y -= 0.0007 * m.z; if (m.y < -0.03) { m.y = 1.03; m.x = Math.random(); } x.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t / 1700 + m.p)); const s = 7 + 13 * m.z; x.drawImage(dot, (m.x + Math.sin(t / 3800 + m.p) * 0.02) * w, m.y * h, s, s); }
    })(0);
    return c;
  }
  /* paper confetti for a win */
  function confetti(n) {
    if (calm()) return; const old = document.querySelector(".ftg-confetti"); if (old) old.remove();
    const c = document.createElement("canvas"); c.className = "ftg-confetti"; document.body.appendChild(c); const w = (c.width = innerWidth), h = (c.height = innerHeight), x = c.getContext("2d"), K = ["#ffc93c", "#ff5a5f", "#2f9bff", "#5fd068", "#c56cf0", "#ffffff"];
    const P = Array.from({ length: n || 130 }, (_, i) => { const L = i % 2, a = (L ? -2.2 : -0.95) + (Math.random() - 0.5) * 0.8, v = h * (0.9 + Math.random() * 0.75); return { x: L ? w * 1.02 : -w * 0.02, y: h * 0.8, u: Math.cos(a) * v * 0.95, v: Math.sin(a) * v, r: Math.random() * 7, s: 7 + Math.random() * 8, w: 4 + Math.random() * 9, k: K[i % K.length] }; });
    let t0 = performance.now(), end = t0 + 3600;
    (function tick(t) { const dt = Math.min(0.04, (t - t0) / 1000); t0 = t; if (t > end || !c.isConnected) return c.remove(); requestAnimationFrame(tick); x.clearRect(0, 0, w, h); x.globalAlpha = Math.min(1, (end - t) / 700);
      for (const p of P) { p.v += h * 1.25 * Math.max(dt, 0); p.u *= 0.985; p.v *= 0.985; p.x += p.u * dt; p.y += p.v * dt; p.r += p.w * dt; const f = Math.cos(p.r * 1.7); x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.k; x.fillRect(-p.s / 2, -p.s * 0.3 * f, p.s, p.s * 0.6 * f); x.fillStyle = `rgba(0,0,0,${0.22 * (1 - Math.abs(f))})`; x.fillRect(-p.s / 2, -p.s * 0.3 * f, p.s, p.s * 0.6 * f); x.restore(); } })(t0);
  }
  /* one to three result stars, as html */
  const stars = (n) => `<span class="ftg-stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<svg viewBox="0 0 100 100"><path d="M50 7 62.500 35.500 93.500 38.500 70 59 77 90 50 73.500 23 90 30 59 6.500 38.500 37.500 35.500Z" fill="${i <= n ? "#ffc93c" : "#3a4580"}" stroke="${i <= n ? "#d99a00" : "#2a3468"}" stroke-width="7" stroke-linejoin="round"/>${i <= n ? '<path d="M50 17 58.500 39 38 41 22 42Z" fill="#fff" opacity=".45"/>' : ""}</svg>`).join("")}</span>`;
  /* loads a game's pictures: art("art/slug/", ["a", "b"]) gives { a: Image, b: Image }. One that can't load becomes a blank canvas, so drawing it is always safe */
  function art(dir, names) {
    const A = {}; for (const n of names) { const im = (A[n] = new Image()); im.onerror = () => { const c = (A[n] = document.createElement("canvas")); c.width = c.height = 1; }; im.src = `${dir}${n}.webp`; } return A;
  }
  /* a row of hearts, as html */
  const hearts = (n, of) => `<span class="ftg-hearts" role="img" aria-label="${n} of ${of} lives">${Array.from({ length: of }, (_, i) => `<svg viewBox="0 0 24 24"${i < n ? "" : ' class="off"'}><path d="M12 21C5 15.500 2 12 2 7.800 2 4.800 4.300 2.800 7 2.800c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 2.700 0 5 2 5 5C22 12 19 15.500 12 21Z"/>${i < n ? '<path class="shine" d="M5 7.500C5.200 6 6.200 5.300 7.500 5.200"/>' : ""}</svg>`).join("")}</span>`;
  window.FTGKit = { create, motes, confetti, stars, art, hearts, seedRandom, unseed, fit: queueFit, track: (ev, data, slug) => trackTo(slug || (document.querySelector('meta[name="arcade:title"]') ? location.pathname.split("/").pop().replace(/\.html$/, "") : ""), ev, data, data && data.value) };
})();
