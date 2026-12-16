/* The student side: type the code, tap your name, play what the teacher allows. */
(function () {
  const { esc, call } = CK, E = CKClass, $ = (id) => document.getElementById(id), app = $("app"), cover = $("cover"), frame = $("frame");
  const KEY = CK.demo ? "ckc.demo.me" : "ckc.me"; // so a demo student never carries over to the real thing
  const mem = { get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch (e) {} } };
  // a private tag for this device, so the same device can carry on with its name while everyone else sees it locked
  const tag = (() => { const at = CK.demo ? sessionStorage : localStorage, make = () => Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join(""); try { let t = at.getItem("ckc.device"); if (!t) at.setItem("ckc.device", (t = make())); return t; } catch (e) { return make(); } })();
  const lock = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg>`;
  const logo = `<img class="joinlogo" src="../assets/logo-mark-512.webp" alt="Camp Kanga" width="120" height="120">`;
  let me = null, v = "", settings = null, klass = null, left = null, leftAt = 0, game = null, state = "play", timer = 0, secs = 0, lastOk = 0, beating = false, score = { n: 0, ok: 0 };

  /* ---------- joining ---------- */
  let watch = 0; // while a student is choosing, names lock on every device as soon as someone takes them
  function joinScreen(msg) {
    clearInterval(watch);
    const c = (CK.params.get("c") || "").replace(/\D/g, "").slice(0, 6);
    app.innerHTML = `<form class="join" id="jf">${logo}<h1>Join your class</h1><label for="code">Type the code from the board</label>
      <input id="code" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" value="${esc(c)}" aria-describedby="err">
      <p class="err" id="err" role="alert">${esc(msg || "")}</p><button class="btn" type="submit">Find my class</button></form>`;
    $("jf").onsubmit = (e) => { e.preventDefault(); find($("code").value.replace(/\D/g, "")); };
    $("code").focus();
    if (c.length === 6 && !msg) find(c);
  }
  async function find(code) {
    if (code.length !== 6) return ($("err").textContent = "The code has 6 numbers.");
    const btn = app.querySelector(".btn"); btn.disabled = true;
    try { const r = await call("s_find", { p_code: code, p_device: tag }); if (r.error) return ($("err").textContent = r.error); names(code, r); }
    catch (e) { $("err").textContent = "Couldn't connect. Check the Wi-Fi and try again."; }
    finally { btn.disabled = false; }
  }
  const combined = (r) => r.classes && r.classes.length > 1; // an event with several classes: choose the class first, so the list of names stays short
  const classBtns = (r) => r.classes.map((c) => `<button type="button" data-c="${c.id}">${esc(c.name)}</button>`).join("");
  const nameBtns = (r, cls) => r.students.filter((s) => !cls || s.class_id === cls).map((s) => `<button type="button" data-id="${s.id}" ${s.taken ? "disabled" : ""}>${esc(s.name)}${s.taken ? `<small>${lock} Taken</small>` : ""}</button>`).join("") || "<p>No names have been added to this class yet. Tell your teacher.</p>";
  function keepWatch(code, r, changed) {
    clearInterval(watch); let busy = false;
    watch = setInterval(async () => {
      if (busy || me || document.hidden) return; busy = true; const mine = watch;
      try { const n = await call("s_find", { p_code: code, p_device: tag }); if (mine !== watch || me) return; if (n.error) return joinScreen(n.error); if (JSON.stringify(n) !== JSON.stringify(r)) changed((r = n)); } catch (e) {} finally { busy = false; }
    }, 2500);
  }
  function names(code, r, msg, cls) {
    const c = combined(r) && r.classes.find((x) => x.id === cls), ask = combined(r) && !c, btns = () => (ask ? classBtns(r) : nameBtns(r, c && c.id));
    keepWatch(code, r, (n) => { r = n; $("ng").innerHTML = btns(); });
    app.innerHTML = `<div class="names"><h1>${ask ? "Tap your class" : "Tap your name"}</h1><p>${ask ? "Then you can find your name." : esc(c ? c.name : r.class)}</p><p class="err" role="alert">${esc(msg || "")}</p>
      <div class="namegrid" id="ng">${btns()}</div>
      ${c ? `<button class="btn ghost sm" type="button" id="cb">Back to classes</button> ` : ""}<button class="btn ghost sm" type="button" id="other">Use a different code</button></div>`;
    if (c) $("cb").onclick = () => names(code, r);
    $("other").onclick = () => { history.replaceState(null, "", location.pathname + (CK.demo ? "?demo" : "")); CK.params.delete("c"); joinScreen(); };
    $("ng").onclick = (e) => { const k = e.target.closest("[data-c]"); if (k) return names(code, r, "", k.dataset.c); const b = e.target.closest("[data-id]"); if (b && !b.disabled) confirmName(code, r, r.students.find((s) => s.id === b.dataset.id)); };
  }
  function confirmName(code, r, s) {
    keepWatch(code, r, (n) => { r = n; const x = n.students.find((y) => y.id === s.id); if ((!x || x.taken) && !$("yes").disabled) names(code, n, `Someone else has just picked ${s.name}. If that's your name, tell your teacher.`, s.class_id); });
    app.innerHTML = `<div class="join">${logo}<h1>Are you ${esc(s.name)}?</h1><p class="err" id="err" role="alert"></p><button class="btn" type="button" id="yes">Yes, that's me</button><button class="btn ghost" type="button" id="no">No, go back</button></div>`;
    $("no").onclick = () => names(code, r, "", s.class_id);
    $("yes").onclick = async () => {
      $("yes").disabled = true;
      try {
        const j = await call("s_join", { p_code: code, p_student: s.id, p_device: tag });
        if (j.error) { const again = await call("s_find", { p_code: code, p_device: tag }); return again.error ? joinScreen(again.error) : names(code, again, j.error, s.class_id); }
        me = { token: j.token, name: j.name, code }; mem.set(me); begin();
      } catch (e) { $("err").textContent = "Couldn't connect. Check the Wi-Fi and try again."; $("yes").disabled = false; }
    };
    $("yes").focus();
  }

  /* ---------- in the session ---------- */
  function begin() {
    clearInterval(watch); E.S.saves = null; v = ""; settings = null; secs = 0; score = { n: 0, ok: 0 }; lastOk = Date.now();
    app.innerHTML = `<div class="join">${logo}<h1>Finding your games</h1></div>`;
    clearInterval(timer); timer = setInterval(tick, 1000); beat();
  }
  function stop(title, text, extra = "") {
    clearInterval(timer); timer = 0; me = null; mem.set(null); outbox.length = 0; closeGame(); hideCover();
    history.replaceState(null, "", location.pathname + (CK.demo ? "?demo" : "")); CK.params.delete("c");
    app.innerHTML = `<div class="join">${logo}<h1>${esc(title)}</h1><p>${esc(text)}</p>${extra}<button class="btn" type="button" id="re">Join a class</button></div>`;
    $("re").onclick = () => joinScreen();
  }
  let beatN = 0;
  function tick() {
    if (!me) return;
    const playing = game && !E.frozen && !document.hidden;
    if (playing) secs++;
    if (++beatN % 3 === 0) beat();
    showTime();
    if (Date.now() - lastOk > 25000 && state !== "lost") { state = "lost"; update(); }
  }
  async function beat() {
    if (!me || beating) return; beating = true;
    const token = me.token, s = secs;
    try {
      const r = await call("s_beat", { p_token: token, p_game: game, p_away: document.hidden, p_secs: s, p_v: v });
      if (!me || me.token !== token) return;
      lastOk = Date.now(); secs -= s;
      if (r.state === "ended") return stop("That's all for now", score.n ? `Nice work, ${me.name}. You answered ${score.n} question${score.n === 1 ? "" : "s"} and got ${score.ok} right.` : "Your teacher has finished the session.");
      if (r.state === "out") return stop("You've left the session", "Your teacher has closed your game. Please check with them before joining again.");
      if (r.settings) {
        if (!E.S.saves) { const s = await loadSaves(token); if (!me || me.token !== token) return; E.S.saves = s; } // no game opens until their progress is here, so a blank one can't replace it
        const firstTime = !settings; v = r.v; klass = r.settings; settings = CK.personal(r.settings, r); me.name = r.name; E.S.name = r.name; E.S.settings = settings;
        for (const k of Object.keys(CK.SUBJECTS)) if (firstTime || !r.levels[k]) E.S.levels[k] = r.levels[k] || undefined; // the teacher changing a student's year starts their levels again
        if (game && !open().some((g) => g.id === game)) { closeGame(); lobby("Your teacher changed the games. Pick another one."); } else if (!game) lobby();
      }
      left = r.left; leftAt = Date.now(); state = r.state; state === "paused" && (state = r.all ? "pausedAll" : "paused");
      update();
    } catch (e) { /* try again on the next beat; tick() covers the game if the connection stays down */ }
    finally { beating = false; flush(); if (E.S.saves) E.S.saves.send(); }
  }
  function showTime() {
    const t = left == null ? null : Math.max(0, left - Math.floor((Date.now() - leftAt) / 1000)), text = t == null ? "" : t >= 60 ? `${Math.ceil(t / 60)} min left` : `${t} seconds left`;
    document.querySelectorAll(".timeleft").forEach((e) => { e.textContent = text; e.classList.toggle("soon", t != null && t < 120); });
  }
  const COVER = { paused: ["Paused by your teacher", "Look up and listen. Your game is safe and will carry on from here."], pausedAll: ["Eyes on your teacher", "Everyone is paused. Your game is safe and will carry on from here."], lost: ["Reconnecting", "The connection to your class dropped out. Your game will carry on when it's back."] };
  function update() {
    const c = COVER[state];
    if (c) { E.freeze(true); if (cover.dataset.k !== state) { cover.dataset.k = state; cover.innerHTML = `<div>${logo}<h1>${c[0]}</h1><p>${c[1]}</p></div>`; cover.hidden = false; frame.blur(); cover.focus(); } }
    else if (cover.dataset.k) { hideCover(); E.freeze(false); if (game) frame.focus(); }
    showTime();
  }
  const hideCover = () => { cover.hidden = true; cover.innerHTML = ""; cover.dataset.k = ""; };

  /* ---------- choosing and playing games ---------- */
  // a student whose own areas suit none of the games still gets the class's games, with the closest questions there are
  function open() { const l = CK.GAMES.filter((g) => CK.playable(g, settings)); return l.length ? l : CK.GAMES.filter((g) => CK.playable(g, klass)); }
  function lobby(msg) {
    const list = open();
    app.innerHTML = `<div class="lobby"><header><div><h1>Hi ${esc(me.name)}, pick a game</h1><p class="${msg ? "err" : ""}">${esc(msg || "Right answers help you go further.")}</p></div><span class="timeleft"></span></header>
      <div class="gamegrid">${list.map((g) => `<button type="button" class="gametile" data-g="${g.id}"><img src="../games/thumbs/${g.id}.jpg" alt="" loading="lazy"><b>${esc(g.name)}</b><small>${g.questions ? ((l) => (l.length > 3 ? "All your subjects" : l.map((s) => CK.SUBJECTS[s]).join(", ")))(CK.gameSubjects(g, settings)) : "Strategy"}</small></button>`).join("") || "<p>No games are open right now. Your teacher can turn some on.</p>"}</div>
      <button class="btn ghost sm" type="button" id="leave">Leave the session</button></div>`;
    app.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => openGame(b.dataset.g)));
    $("leave").onclick = async () => { const t = me.token; try { if (E.S.saves) await E.S.saves.send(); await call("s_leave", { p_token: t }); } catch (e) {} stop("You've left the session", "You can join again with the code while the session is open."); };
    showTime();
  }
  function openGame(id) {
    game = E.S.game = id; E.forget();
    $("pname").textContent = CK.gameName(id); app.hidden = true; $("stage").hidden = false; document.documentElement.classList.add("playing");
    frame.src = "../games/" + CK.gameById[id].path; beat();
  }
  frame.addEventListener("load", () => {
    if (!game) return;
    try {
      E.chill(frame.contentWindow);
      const st = frame.contentDocument.createElement("style"); st.textContent = "#overLv,#pickEng,#learningOpen{display:none!important}"; frame.contentDocument.head.appendChild(st);
    } catch (e) {}
    if (!E.frozen) frame.focus();
  });
  function closeGame() {
    if (!game) return;
    game = E.S.game = null; frame.src = "about:blank"; E.forget(); $("stage").hidden = true; app.hidden = false; document.documentElement.classList.remove("playing");
  }
  $("back").onclick = () => { closeGame(); lobby(); beat(); };
  document.addEventListener("visibilitychange", () => { if (me) { if (document.hidden && E.S.saves) E.S.saves.send(); beat(); } });

  /* ---------- sending answers (kept and re-sent if the Wi-Fi drops) ---------- */
  const outbox = []; let sending = false;
  E.S.onAnswer = (a) => { score.n++; if (a.ok) score.ok++; outbox.push(a); flush(); };
  async function flush() {
    if (sending || !me || !outbox.length) return; sending = true;
    try { while (me && outbox.length) { await call("s_answer", { p_token: me.token, p: outbox[0] }); outbox.shift(); } } catch (e) {} finally { sending = false; }
  }

  /* ---------- game progress: kept with the student in the class database, so it follows them to any device ---------- */
  const SPARE = "ckc.unsent"; // changes that hadn't been sent when the page was refreshed
  async function loadSaves(token) {
    const s = { map: new Map(Object.entries((await call("s_saves", { p_token: token })) || {})), put, send }, changed = new Set(); let t = 0, busy = null;
    function put(k, val) {
      if (val === null ? !s.map.has(k) : s.map.get(k) === val) return;
      val === null ? s.map.delete(k) : s.map.set(k, val); changed.add(k); if (!t) t = setTimeout(() => { t = 0; send(); }, 2000);
    }
    const waiting = () => Object.fromEntries([...changed].map((k) => [k, s.map.has(k) ? s.map.get(k) : null]));
    function send(more) { // one at a time, and anything that doesn't get through goes again with the next beat
      if (busy && !more) return busy; if (!changed.size) return Promise.resolve();
      const p = waiting(); changed.clear();
      return (busy = call("s_save", { p_token: token, p }, more).catch(() => Object.keys(p).forEach((k) => changed.add(k))).finally(() => (busy = null)));
    }
    addEventListener("pagehide", () => { if (!changed.size) return; try { sessionStorage.setItem(SPARE, JSON.stringify({ token, p: waiting() })); } catch (e) {} send({ keepalive: true }); });
    try { const u = JSON.parse(sessionStorage.getItem(SPARE)); sessionStorage.removeItem(SPARE); if (u && u.token === token) for (const k in u.p) put(k, u.p[k]); } catch (e) {}
    return s;
  }

  // a refresh carries on where they were; a new code in the address starts again
  me = mem.get();
  const c = (CK.params.get("c") || "").replace(/\D/g, "");
  if (me && (!c || c === me.code)) begin(); else { me = null; joinScreen(); }
})();
