/* The teacher side, part 3: choosing what students can do, then watching and controlling the live session. */
(function () {
  const { esc, call, SUBJECTS } = CK, { $, app, go, mins, YEARS, pages, onLeave, toast, attempt, done, dialog, sure } = CKT, drawer = $("drawer");

  /* ---------- the settings form (used to start a session and to change one) ---------- */
  const LIMITS = [[10, "10 min"], [15, "15 min"], [20, "20 min"], [30, "30 min"], [45, "45 min"], [0, "No limit"]];
  const BREAKS = [[3, "Every 3 min"], [5, "Every 5 min"], [10, "Every 10 min"], [0, "No question breaks"]];
  const defaults = (c) => {
    const st = Object.assign({ subjects: CK.CORE.slice(), focus: {}, mode: "adaptive", year: c.year, games: CK.GAMES.map((g) => g.id), breaks: 5, mins: 20 }, c.last_settings || {});
    if (c.last_settings && !c.last_settings.focus) st.games = CK.GAMES.map((g) => g.id); // saved before there were areas and these games
    return st;
  };
  const KINDS = [["learn", "Learning games", "Made for learning. Answering well is how you do well."], ["action", "Action games with questions", "Fast games that stop at set points to ask a question."], ["break", "Strategy and fun games", "These don't ask questions themselves, so Camp Kanga stops the game for 3 quick questions every so often."]];
  function settingsForm(el, st, withTime) {
    st.focus = Object.assign({}, st.focus);
    const opt = (k, val, label, on, cls = "") => `<button type="button" class="opt ${cls}" data-k="${k}" data-v="${val}" aria-pressed="${on}">${label}</button>`;
    const tile = (g) => {
      const why = CK.fits(g, st), subs = CK.gameSubjects(g, st);
      return `<button type="button" data-k="game" data-v="${g.id}" aria-pressed="${!why && st.games.includes(g.id)}" ${why ? "disabled" : ""}><img src="../games/thumbs/${g.id}.jpg" alt="" loading="lazy"><b>${esc(g.name)}</b><small>${why || (!g.questions ? "" : subs.length > 2 ? "All your subjects" : subs.map((s) => SUBJECTS[s]).join(", "))}</small></button>`;
    };
    const areas = (s) => `<div class="focusrow"><b>${SUBJECTS[s]}</b><div class="chips">${st.focus[s] && st.focus[s].length ? CKT.chips(s, st.focus[s]) : `<span class="every">Everything in ${SUBJECTS[s]}</span>`}</div><button type="button" class="btn ghost sm" data-k="pick" data-v="${s}">${st.focus[s] && st.focus[s].length ? "Change areas" : "Choose areas"}</button></div>`;
    const draw = () => {
      el.innerHTML = `<section class="step"><h2>What will they practise?</h2><div class="opts">${Object.entries(SUBJECTS).map(([k, n]) => opt("subject", k, n, st.subjects.includes(k))).join("")}</div>
          <p class="hint" style="margin:16px 0 4px">Leave a subject on everything, or choose exact areas such as the 7 times table or silent letters.</p>${Object.keys(SUBJECTS).filter((s) => st.subjects.includes(s)).map(areas).join("")}</section>
        <section class="step"><h2>What level?</h2><div class="opts" style="margin-bottom:14px">${YEARS.map((y) => opt("year", y, `Year ${y}`, st.year === y)).join("")}</div>
          <div class="opts">${opt("mode", "adaptive", `Adjust to each student<small>New students start at Year ${st.year}. Questions get harder or easier until each student is getting about 4 in 5 right.</small>`, st.mode === "adaptive", "wide")}${opt("mode", "locked", `Stay on Year ${st.year}<small>Every question is Year ${st.year} level, no matter how they go.</small>`, st.mode === "locked", "wide")}</div><p class="hint">Students with their own year level or areas keep them. ${withTime ? "Set those on the class's Edit page." : "Tap a student's name in the list to change theirs."}</p></section>
        ${withTime ? `<section class="step"><h2>How long?</h2><div class="opts">${LIMITS.map(([m, l]) => opt("mins", m, l, st.mins === m)).join("")}</div><p class="hint">Games close by themselves when the time is up. You can add time or finish early.</p></section>` : ""}
        <section class="step"><div class="rowhead"><h2>Which games?</h2><span class="btns"><button class="link" type="button" data-k="all" data-v="1">Turn all on</button><button class="link" type="button" data-k="all" data-v="">Turn all off</button></span></div>
          ${KINDS.map(([kind, name, text]) => { const l = CK.GAMES.filter((g) => g.kind === kind), on = l.filter((g) => CK.playable(g, st)).length; return `<div class="kind"><div class="rowhead"><h3>${name} <small>${on} of ${l.length} on</small></h3><button class="link" type="button" data-k="kind" data-v="${kind}">${on ? "Turn these off" : "Turn these on"}</button></div><p class="hint">${text}</p>${kind === "break" ? `<div class="opts" style="margin:12px 0">${BREAKS.map(([m, t]) => opt("breaks", m, t, st.breaks === m)).join("")}</div>` : ""}<div class="pickgames">${l.map(tile).join("")}</div></div>`; }).join("")}</section>`;
    };
    el.onclick = async (e) => {
      const r = e.target.closest("[data-rm]"); if (r) { st.focus[r.dataset.sub] = st.focus[r.dataset.sub].filter((k) => k !== r.dataset.rm); return draw(); }
      const b = e.target.closest("[data-k]"); if (!b || b.disabled) return;
      const k = b.dataset.k, x = b.dataset.v, flip = (a) => (a.includes(x) ? a.filter((y) => y !== x) : a.concat(x));
      if (k === "subject") { const n = flip(st.subjects); if (!n.length) return toast("Keep at least one subject on"); st.subjects = n; }
      else if (k === "pick") { const l = await CKT.pickAreas(x, st.focus[x], st.year); if (!l) return; st.focus[x] = l; }
      else if (k === "game") st.games = flip(st.games);
      else if (k === "all") st.games = x ? CK.GAMES.map((g) => g.id) : [];
      else if (k === "kind") { const ids = CK.GAMES.filter((g) => g.kind === x).map((g) => g.id), any = CK.GAMES.some((g) => g.kind === x && CK.playable(g, st)); st.games = st.games.filter((g) => !ids.includes(g)).concat(any ? [] : ids); }
      else st[k] = k === "mode" ? x : +x;
      draw(); const again = el.querySelector(`[data-k="${k}"][data-v="${x}"]`); if (again) again.focus({ preventScroll: true });
    };
    draw();
  }
  const clean = (st) => ({ subjects: st.subjects, focus: Object.fromEntries(st.subjects.filter((s) => st.focus[s] && st.focus[s].length).map((s) => [s, st.focus[s]])), mode: st.mode, year: st.year, games: st.games, breaks: st.breaks });
  const anyGame = (st) => CK.GAMES.some((g) => CK.playable(g, st)) || (toast("Turn on at least one game"), false);

  pages.start = async (still, id) => {
    const c = await call("t_class", { p_id: id }), st = defaults(c); if (!still()) return;
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><div class="titlebar"><div><h1>Start a session with ${esc(c.name)}</h1><p class="lead">${c.last_settings ? "These are your choices from last time." : "Everything is ready to go."} Change anything you like, or just press start.</p></div><button class="btn leaf" type="button" data-go>Start session</button></div><div id="sf"></div><button class="btn leaf" type="button" data-go>Start session</button>`;
    settingsForm($("sf"), st, true);
    app.querySelectorAll("[data-go]").forEach((b) => (b.onclick = async () => {
      if (!anyGame(st)) return; b.disabled = true;
      const sid = await attempt(() => call("t_start", { p_class: id, p_settings: clean(st), p_mins: st.mins })); b.disabled = false; if (sid) go("#/live/" + sid);
    }));
  };

  /* ---------- the live session ---------- */
  const studentURL = (code) => new URL("./" + (CK.demo ? "?demo&" : "?") + "c=" + code, location.href.split("#")[0].split("?")[0]).href;
  const placeName = () => (location.host + location.pathname.replace(/[^/]*$/, "")).replace(/\/$/, "");
  const codeText = (c) => c.slice(0, 3) + " " + c.slice(3);
  const quiet = (t) => `<span style="color:var(--muted)">${t}</span>`;
  function doing(s) { // [what to show, whether to dim the row]
    if (s.kicked) return [`<span class="pill bad">Removed</span>`, 1];
    if (!s.joined) return [quiet("Not here yet"), 1];
    if (s.ago > 20) return [`<span class="pill warn">Disconnected</span>`, 1];
    if (L.paused || s.paused) return [`<span class="pill">Paused</span> ${s.game ? esc(CK.gameName(s.game)) : ""}`];
    if (s.away) return [`<span class="pill warn">On another tab</span>`];
    return [s.game ? esc(CK.gameName(s.game)) : quiet("Choosing a game")];
  }
  const levelText = (lv) => Object.keys(SUBJECTS).filter((s) => lv[s]).map((s) => `${SUBJECTS[s]} Y${CK.yearOf(lv[s])}`).join(", ");
  const tick = (a) => `<i class="${a.ok ? "tick" : "cross"}" title="${a.ok ? "Right" : "Wrong"}">${a.ok ? "✓" : "✗"}</i>`;
  let L = null, openId = null;

  pages.live = async (still, id) => {
    L = await call("t_live", { p_id: id }); if (!still()) return;
    const report = `#/report/${L.class_id}/session/${id}`; if (!L.live) return go(report);
    const url = studentURL(L.code);
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><h1 style="margin-bottom:16px">${esc(L.class)}</h1>
      <section class="livebar"><button class="qr" type="button" data-a="board" aria-label="Show the code on the board">${CKQR(url)}</button>
        <div><div class="at">${esc(placeName())}</div><div class="code">${codeText(L.code)}</div><div class="timeleft" id="tl"></div></div>
        <div class="btns"><button class="btn" type="button" id="pa"></button><button class="btn ghost sm" type="button" data-a="board">Show code on board</button><button class="btn ghost sm" type="button" data-a="settings">Change games and questions</button><button class="btn ghost sm" type="button" data-a="time">Add 5 minutes</button><button class="btn danger sm" type="button" data-a="end">End session</button></div></section>
      ${CK.demo ? `<p class="note">Try it as a student: <a class="link" href="${esc(url)}" target="_blank">open the student page in a new tab</a> and pick a name that isn't taken. The other students are pretend.</p>` : ""}
      <div class="counts" id="ct"></div>
      <div class="tablewrap"><table><thead><tr><th>Student</th><th>Doing now</th><th>Question level</th><th class="num">Answered</th><th class="num">Right</th><th>Latest answers</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>
      <p class="hint">Tap a student to see their questions and answers as they happen.</p>`;
    let busy = false, misses = 0, was = "";
    const act = async (f) => { await attempt(f); await refresh(); }, set = (p) => act(() => call("t_session_set", { p_id: id, p }));

    app.querySelector(".livebar").onclick = async (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.id === "pa") return set({ paused: !L.paused });
      const a = b.dataset.a;
      if (a === "board") board(url);
      if (a === "time") { if (L.left == null) return toast("This session has no time limit"); await set({ add_mins: 5 }); toast("5 minutes added"); }
      if (a === "end" && (await sure("End the session?", "Every student's game will close and the code will stop working. Their results are already saved.", "End session", true)) && (await done(() => call("t_session_set", { p_id: id, p: { end: true } })))) go(report);
      if (a === "settings") {
        const st = Object.assign({ focus: {} }, L.settings), d = dialog(`<h2>Change games and questions</h2><p class="lead">Changes reach students within a few seconds.</p><div id="lf"></div><div class="btns"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="button" id="ls">Save changes</button></div>`);
        d.style.width = "min(980px,96vw)"; settingsForm(d.querySelector("#lf"), st, false);
        d.querySelector("#ls").onclick = async () => { if (!anyGame(st)) return; d.close(); await set({ settings: clean(st) }); toast("Changes sent to students"); };
      }
    };
    $("tb").onclick = (e) => {
      const b = e.target.closest("[data-p]"), r = e.target.closest("[data-id]"); if (!r) return;
      if (b) return act(() => call("t_player_set", { p_session: id, p_student: r.dataset.id, p_action: b.dataset.p }));
      openId = r.dataset.id; drawDrawer(); drawer.querySelector("button").focus();
    };
    async function refresh() {
      if (busy || !still()) return; busy = true;
      try {
        const n = await call("t_live", { p_id: id }); if (!still()) return;
        misses = 0; L = n; L.refresh = refresh; if (!n.live) { toast("The session has finished"); return go(report); } draw();
      } catch (e) { if (++misses === 3) toast("Connection trouble. Still trying."); } finally { busy = false; }
    }
    function row(s) {
      const [d, dim] = doing(s), hard = s.recent.slice(0, 4).filter((a) => !a.ok).length >= 3;
      const acts = !s.joined ? "" : s.kicked ? `<button class="btn ghost sm" type="button" data-p="allow">Let back in</button>` : `<button class="btn ghost sm" type="button" data-p="${s.paused ? "resume" : "pause"}">${s.paused ? "Let play" : "Pause"}</button><button class="btn ghost sm" type="button" data-p="remove">Remove</button>`;
      return `<tr class="click ${dim ? "dim" : ""}" data-id="${s.id}"><td><button class="name" type="button">${esc(s.name)}</button></td><td>${d}</td><td>${esc(levelText(s.lv))}${CKT.planText(s).length ? ` <span class="pill" title="${esc(CKT.planText(s).join("; "))}">Own plan</span>` : ""}</td>
        <td class="num">${s.n || ""}</td><td class="num">${s.n ? Math.round((s.ok / s.n) * 100) + "%" : ""}</td><td><span class="ticks">${s.recent.slice(0, 5).map(tick).join("")}</span>${hard ? ` <span class="pill warn">Finding it hard</span>` : ""}</td>
        <td class="num"><span class="btns" role="group" aria-label="${esc(s.name)}" style="flex-wrap:nowrap;justify-content:flex-end">${acts}</span></td></tr>`;
    }
    function draw() {
      const on = L.students.filter((s) => s.joined && !s.kicked && s.ago <= 20), n = L.students.reduce((t, s) => t + s.n, 0), ok = L.students.reduce((t, s) => t + s.ok, 0);
      $("pa").textContent = L.paused ? "Let everyone play" : "Pause everyone"; $("pa").className = "btn" + (L.paused ? " leaf" : "");
      $("tl").textContent = L.left == null ? "No time limit" : L.left >= 60 ? `${Math.ceil(L.left / 60)} min left` : `${L.left} seconds left`; $("tl").classList.toggle("soon", L.left != null && L.left < 120);
      $("ct").innerHTML = `<span><b>${on.length}</b>of ${L.students.length} here</span><span><b>${n}</b>questions answered</span><span><b>${n ? Math.round((ok / n) * 100) + "%" : "-"}</b>right</span>`;
      const html = L.students.map(row).join("");
      if (html !== was) { // only redraw when something changed, and keep the keyboard where it was
        const f = document.activeElement, r0 = f && f.closest("#tb [data-id]"), k = r0 ? [...r0.querySelectorAll("button")].indexOf(f) : -1;
        was = html; $("tb").innerHTML = html;
        const r1 = r0 && [...$("tb").children].find((r) => r.dataset.id === r0.dataset.id), b = r1 && r1.querySelectorAll("button")[k]; if (b) b.focus({ preventScroll: true });
      }
      if (openId) drawDrawer();
      const bn = document.querySelector(".board .here"); if (bn) bn.textContent = `${on.length} of ${L.students.length} here`;
    }
    L.refresh = refresh; draw(); const poll = setInterval(refresh, 2500);
    onLeave.push(() => { clearInterval(poll); closeDrawer(); document.querySelectorAll(".board").forEach((b) => b.shut()); });
  };

  function board(url) {
    const b = document.createElement("div"); b.className = "board"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Join code for the board");
    b.innerHTML = `<div><h1>Join Camp Kanga</h1><p>Scan the square, or go to <b class="ro">${esc(placeName())}</b> and type</p><div class="big">${codeText(L.code)}</div><p class="here"></p></div><div class="qr">${CKQR(url)}</div><button class="btn ghost close" type="button">Close</button>`;
    const key = (e) => e.key === "Escape" && b.shut(), fs = () => !document.fullscreenElement && b.shut();
    b.shut = () => { b.remove(); removeEventListener("keydown", key); document.removeEventListener("fullscreenchange", fs); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    b.querySelector(".close").onclick = b.shut; addEventListener("keydown", key); document.body.appendChild(b); b.querySelector(".close").focus();
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(() => document.addEventListener("fullscreenchange", fs)).catch(() => {});
  }
  function closeDrawer() { openId = null; drawer.hidden = true; drawer.innerHTML = ""; drawer.dataset.h = ""; }
  function drawDrawer() {
    const s = L.students.find((x) => x.id === openId); if (!s) return closeDrawer();
    const html = `<div class="rowhead"><h2>${esc(s.name)}</h2><button class="btn ghost sm" type="button" id="dx">Close</button></div><p>${doing(s)[0]}</p><p>${s.n ? `${s.ok} of ${s.n} right${s.secs >= 60 ? `, ${mins(Math.floor(s.secs / 60) * 60)} playing` : ""}` : "No questions answered yet"}</p><p>${Object.entries(s.lv).map(([k, l]) => `${SUBJECTS[k]}: ${CK.yearText(l)}`).join("<br>")}</p><p>${CKT.planText(s).length ? `<b>Own plan:</b> ${esc(CKT.planText(s).join("; "))}` : "Same level and areas as the class"}</p><button class="btn ghost sm" type="button" id="dp">Change level or areas</button><h3 style="margin:18px 0 10px">Latest questions</h3>${s.recent.map(CKT.qcard).join("") || `<p class="note">Their answers will show up here.</p>`}<a class="link" href="#/report/${L.class_id}/student/${s.id}">See all their results</a>`;
    if (drawer.dataset.h === html) return;
    const top = drawer.scrollTop, had = drawer.contains(document.activeElement);
    drawer.dataset.h = html; drawer.innerHTML = html; drawer.hidden = false; drawer.scrollTop = top; $("dx").onclick = closeDrawer; $("dp").onclick = () => CKT.editStudents([L.students.find((x) => x.id === openId)], { live: true, year: L.settings.year, after: () => L.refresh && L.refresh() }); if (had) $("dx").focus({ preventScroll: true });
  }
  addEventListener("keydown", (e) => e.key === "Escape" && openId && !document.querySelector("dialog,.board") && closeDrawer());
})();
