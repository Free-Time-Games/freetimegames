/* The student side: type the code, tap your name, play what the teacher allows. */
(function () {
  const { esc, call } = CK, E = CKClass, $ = (id) => document.getElementById(id), app = $("app"), cover = $("cover"), frame = $("frame");
  const KEY = CK.demo ? "ckc.demo.me" : "ckc.me"; // so a demo student never carries over to the real thing
  const mem = { get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch (e) {} } };
  const logo = `<img class="joinlogo" src="../assets/logo-mark-512.webp" alt="Camp Kanga" width="120" height="120">`;
  let me = null, v = "", settings = null, klass = null, left = null, leftAt = 0, game = null, state = "play", timer = 0, secs = 0, breakSecs = 0, onBreak = false, lastOk = 0, beating = false, score = { n: 0, ok: 0 };

  /* ---------- joining ---------- */
  function joinScreen(msg) {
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
    try { const r = await call("s_find", { p_code: code }); if (r.error) return ($("err").textContent = r.error); names(code, r); }
    catch (e) { $("err").textContent = "Couldn't connect. Check the Wi-Fi and try again."; }
    finally { btn.disabled = false; }
  }
  function names(code, r, msg) {
    app.innerHTML = `<div class="names"><h1>Tap your name</h1><p>${esc(r.class)}</p><p class="err" role="alert">${esc(msg || "")}</p>
      <div class="namegrid">${r.students.map((s) => `<button type="button" data-id="${s.id}" ${s.taken ? "disabled" : ""}>${esc(s.name)}${s.taken ? "<small>Already in</small>" : ""}</button>`).join("") || "<p>No names have been added to this class yet. Tell your teacher.</p>"}</div>
      <button class="btn ghost sm" type="button" id="other">Use a different code</button></div>`;
    $("other").onclick = () => { history.replaceState(null, "", location.pathname + (CK.demo ? "?demo" : "")); CK.params.delete("c"); joinScreen(); };
    app.querySelectorAll("[data-id]").forEach((b) => (b.onclick = () => confirmName(code, r, r.students.find((s) => s.id === b.dataset.id))));
  }
  function confirmName(code, r, s) {
    app.innerHTML = `<div class="join">${logo}<h1>Are you ${esc(s.name)}?</h1><p class="err" id="err" role="alert"></p><button class="btn" type="button" id="yes">Yes, that's me</button><button class="btn ghost" type="button" id="no">No, go back</button></div>`;
    $("no").onclick = () => names(code, r);
    $("yes").onclick = async () => {
      $("yes").disabled = true;
      try {
        const j = await call("s_join", { p_code: code, p_student: s.id });
        if (j.error) { const again = await call("s_find", { p_code: code }); return again.error ? joinScreen(again.error) : names(code, again, j.error); }
        me = { token: j.token, name: j.name, code }; mem.set(me); begin();
      } catch (e) { $("err").textContent = "Couldn't connect. Check the Wi-Fi and try again."; $("yes").disabled = false; }
    };
    $("yes").focus();
  }

  /* ---------- in the session ---------- */
  function begin() {
    v = ""; settings = null; secs = 0; breakSecs = 0; score = { n: 0, ok: 0 }; lastOk = Date.now();
    app.innerHTML = `<div class="join">${logo}<h1>Finding your games</h1></div>`;
    clearInterval(timer); timer = setInterval(tick, 1000); beat();
  }
  function stop(title, text, extra = "") {
    clearInterval(timer); timer = 0; me = null; mem.set(null); outbox.length = 0; closeGame(); hideCover(); onBreak = false;
    history.replaceState(null, "", location.pathname + (CK.demo ? "?demo" : "")); CK.params.delete("c");
    app.innerHTML = `<div class="join">${logo}<h1>${esc(title)}</h1><p>${esc(text)}</p>${extra}<button class="btn" type="button" id="re">Join a class</button></div>`;
    $("re").onclick = () => joinScreen();
  }
  let beatN = 0;
  function tick() {
    if (!me) return;
    const playing = game && !E.frozen && !document.hidden;
    if (playing) { secs++; if (!CK.gameById[game].questions && settings.breaks) { breakSecs++; if (breakSecs >= settings.breaks * 60) { breakSecs = 0; questionBreak(); } } }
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
        const firstTime = !settings; v = r.v; klass = r.settings; settings = CK.personal(r.settings, r); me.name = r.name; E.S.settings = settings;
        for (const k of Object.keys(CK.SUBJECTS)) if (firstTime || !r.levels[k]) E.S.levels[k] = r.levels[k] || undefined; // the teacher changing a student's year starts their levels again
        if (game && !open().some((g) => g.id === game)) { closeGame(); lobby("Your teacher changed the games. Pick another one."); } else if (!game) lobby();
      }
      left = r.left; leftAt = Date.now(); state = r.state; state === "paused" && (state = r.all ? "pausedAll" : "paused");
      update();
    } catch (e) { /* try again on the next beat; tick() covers the game if the connection stays down */ }
    finally { beating = false; flush(); }
  }
  function showTime() {
    const t = left == null ? null : Math.max(0, left - Math.floor((Date.now() - leftAt) / 1000)), text = t == null ? "" : t >= 60 ? `${Math.ceil(t / 60)} min left` : `${t} seconds left`;
    document.querySelectorAll(".timeleft").forEach((e) => { e.textContent = text; e.classList.toggle("soon", t != null && t < 120); });
  }
  const COVER = { paused: ["Paused by your teacher", "Look up and listen. Your game is safe and will carry on from here."], pausedAll: ["Eyes on your teacher", "Everyone is paused. Your game is safe and will carry on from here."], lost: ["Reconnecting", "The connection to your class dropped out. Your game will carry on when it's back."] };
  function update() {
    const c = COVER[state];
    if (c) { E.freeze(true); if (cover.dataset.k !== state) { cover.dataset.k = state; cover.innerHTML = `<div>${logo}<h1>${c[0]}</h1><p>${c[1]}</p></div>`; cover.hidden = false; frame.blur(); cover.focus(); } }
    else if (cover.dataset.k && cover.dataset.k !== "break") { hideCover(); if (onBreak) drawBreak(); else { E.freeze(false); if (game) frame.focus(); } }
    showTime();
  }
  const hideCover = () => { cover.hidden = true; cover.innerHTML = ""; cover.dataset.k = ""; };

  /* ---------- choosing and playing games ---------- */
  // a student whose own areas suit none of the games still gets the class's games, with the closest questions there are
  function open() { const l = CK.GAMES.filter((g) => CK.playable(g, settings)); return l.length ? l : CK.GAMES.filter((g) => CK.playable(g, klass)); }
  function lobby(msg) {
    const list = open();
    app.innerHTML = `<div class="lobby"><header><div><h1>Hi ${esc(me.name)}, pick a game</h1><p class="${msg ? "err" : ""}">${esc(msg || "Right answers help you go further.")}</p></div><span class="timeleft"></span></header>
      <div class="gamegrid">${list.map((g) => `<button type="button" class="gametile" data-g="${g.id}"><img src="../games/thumbs/${g.id}.jpg" alt="" loading="lazy"><b>${esc(g.name)}</b><small>${g.questions ? CK.gameSubjects(g, settings).slice(0, 3).map((s) => CK.SUBJECTS[s]).join(", ") : settings.breaks ? "Question breaks" : "Just for fun"}</small></button>`).join("") || "<p>No games are open right now. Your teacher can turn some on.</p>"}</div>
      <button class="btn ghost sm" type="button" id="leave">Leave the session</button></div>`;
    app.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => openGame(b.dataset.g)));
    $("leave").onclick = async () => { const t = me.token; try { await call("s_leave", { p_token: t }); } catch (e) {} stop("You've left the session", "You can join again with the code while the session is open."); };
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
    if (onBreak) { onBreak = false; if (cover.dataset.k === "break") { hideCover(); E.freeze(false); } }
    game = E.S.game = null; frame.src = "about:blank"; E.forget(); $("stage").hidden = true; app.hidden = false; document.documentElement.classList.remove("playing");
  }
  $("back").onclick = () => { closeGame(); lobby(); beat(); };
  document.addEventListener("visibilitychange", () => me && beat());

  /* ---------- question breaks for games without questions ---------- */
  let Q = null;
  function questionBreak() { onBreak = true; Q = { i: 0, total: 3 }; E.freeze(true); nextQ(); }
  function nextQ() {
    const q = E.ask(E.turn(), 4);
    Object.assign(Q, { q, t: performance.now(), picked: null, i: Q.i + 1 }); drawBreak();
  }
  function drawBreak() {
    const { q, picked } = Q, done = picked != null, right = picked === q.a;
    cover.dataset.k = "break"; cover.hidden = false;
    cover.innerHTML = `<div class="qbreak"><p class="kicker">Question break, ${Q.i} of ${Q.total}</p><h1>${esc(q.q)}</h1>
      <div class="qopts">${q.opts.map((o) => `<button type="button" ${done ? "disabled" : ""} class="${done && o === q.a ? "right" : done && o === picked ? "wrong" : ""}">${esc(o)}</button>`).join("")}</div>
      <p class="why" role="status">${done ? (right ? "Correct. " : "Not quite. ") + esc(q.why || "") : ""}</p>${done ? `<button class="btn" type="button" id="qnext">${Q.i < Q.total ? "Next question" : "Back to the game"}</button>` : ""}</div>`;
    cover.querySelectorAll(".qopts button").forEach((b, i) => (b.onclick = () => { Q.picked = q.opts[i]; E.answer(q, q.opts[i] === q.a, performance.now() - Q.t, q.opts[i]); drawBreak(); }));
    if (done) { $("qnext").onclick = () => { if (Q.i < Q.total) return nextQ(); onBreak = false; hideCover(); E.freeze(false); frame.focus(); }; $("qnext").focus(); } else cover.focus();
  }

  /* ---------- sending answers (kept and re-sent if the Wi-Fi drops) ---------- */
  const outbox = []; let sending = false;
  E.S.onAnswer = (a) => { score.n++; if (a.ok) score.ok++; outbox.push(a); flush(); };
  async function flush() {
    if (sending || !me || !outbox.length) return; sending = true;
    try { while (me && outbox.length) { await call("s_answer", { p_token: me.token, p: outbox[0] }); outbox.shift(); } } catch (e) {} finally { sending = false; }
  }

  // a refresh carries on where they were; a new code in the address starts again
  me = mem.get();
  const c = (CK.params.get("c") || "").replace(/\D/g, "");
  if (me && (!c || c === me.code)) begin(); else { me = null; joinScreen(); }
})();
