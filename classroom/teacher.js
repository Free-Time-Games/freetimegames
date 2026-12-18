/* The teacher side, part 1: helpers, signing in and moving between pages.
   Pages register themselves on CKT.pages: teacher-classes.js, teacher-session.js and teacher-reports.js. */
window.CKT = (function () {
  const { esc, call } = CK, $ = (id) => document.getElementById(id), app = $("app");
  const go = (h) => (location.hash = h), plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const day = (t) => new Date(t).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
  const time = (t) => new Date(t).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" });
  const mins = (s) => (s < 60 ? `${Math.round(s)} sec` : s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} hours`);
  const YEARS = [0, 1, 2, 3, 4, 5, 6], pages = {}, onLeave = [];
  const listed = (a, and = "and") => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ${and} ${a[a.length - 1]}`);
  const { yearName, yearsText } = CK;
  let client = null, user = null, view = 0;

  let toastT = 0;
  function toast(t) { const e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (e.hidden = true), 4000); }
  const plain = (e) => (/fetch|network|load/i.test(e.message) ? "Couldn't connect. Check the internet and try again." : e.message);
  // run an action, and say so plainly if it didn't work
  async function attempt(f) { try { return await f(); } catch (e) { toast(plain(e)); return undefined; } }
  const done = (f) => attempt(async () => { await f(); return true; });
  function dialog(html) {
    const d = document.createElement("dialog"); d.innerHTML = `<div class="dlg">${html}</div>`; document.body.appendChild(d);
    d.addEventListener("close", () => d.remove()); d.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => d.close())); d.showModal(); return d;
  }
  const sure = (title, text, ok, danger) => new Promise((res) => {
    const d = dialog(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="btns"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn ${danger ? "danger" : ""}" type="button" id="dok">${esc(ok)}</button></div>`);
    d.querySelector("#dok").onclick = () => { res(true); d.close(); }; d.addEventListener("close", () => res(false));
  });

  /* ---------- signing in ---------- */
  async function boot() {
    if (CK.demo) {
      $("demobar").hidden = false;
      $("resetdemo").onclick = async () => { if (await sure("Start the demo again?", "This clears the demo classes and sessions you've made on this computer.", "Start again")) { localStorage.removeItem("ckc.demo"); go("#/"); location.reload(); } };
      nav(); return route();
    }
    try { await CK.script("../games/lib/supabase.min.js"); } catch (e) { return signIn("The sign-in page couldn't load. Refresh to try again."); }
    client = window.supabase.createClient(CKC.url, CKC.key, { auth: { storageKey: "ckc.teacher" } }); CK.useClient(client);
    const { data } = await client.auth.getSession();
    data.session ? enter() : signIn();
  }
  function signIn(msg) {
    nav(true);
    app.innerHTML = `<div class="signin"><form class="step" id="f"><h1>Staff sign in</h1><p class="lead">Students don't need this page. They go to the student page and type a code.</p>
      <div class="field"><label for="em">Email</label><input type="email" id="em" autocomplete="username" required></div>
      <div class="field"><label for="pw">Password</label><input type="password" id="pw" autocomplete="current-password" required></div>
      <p class="err" role="alert" id="err">${esc(msg || "")}</p><button class="btn" type="submit">Sign in</button></form>
      <p class="hint">Just looking? <a class="link" href="?demo">Open the demo</a></p></div>`;
    $("f").onsubmit = async (e) => {
      e.preventDefault(); if (!client) return;
      const b = app.querySelector(".btn"); b.disabled = true; $("err").textContent = "";
      const { error } = await client.auth.signInWithPassword({ email: $("em").value.trim(), password: $("pw").value }); b.disabled = false;
      if (error) return ($("err").textContent = /invalid/i.test(error.message) ? "That email and password don't match." : plain(error));
      enter();
    };
  }
  async function enter() {
    const m = await attempt(() => call("t_me"));
    if (!m) return signIn("Couldn't connect. Try again.");
    if (!m.staff) { await client.auth.signOut(); return signIn("This login isn't on the staff list yet. Ask whoever looks after Camp Kanga to add you."); }
    if (m.new_password) return newPassword(m);
    user = m; nav(); route();
  }
  // a login made for a teacher starts with a simple password, so the first time they sign in they choose their own
  function newPassword(m) {
    nav(true);
    app.innerHTML = `<div class="signin"><form class="step" id="f"><h1>Choose your own password</h1><p class="lead">Welcome${m.name ? ", " + esc(m.name.split(" ")[0]) : ""}. Your first password was just to get you in. Choose a new one that only you know.</p>
      <div class="field"><label for="np">New password</label><input type="password" id="np" autocomplete="new-password" minlength="10" required><small>At least 10 characters.</small></div>
      <div class="field"><label for="np2">Type it again</label><input type="password" id="np2" autocomplete="new-password" required></div>
      <p class="err" role="alert" id="err"></p><button class="btn" type="submit">Save password</button></form>
      <p class="hint"><button class="link" type="button" id="so">Sign out</button></p></div>`;
    $("so").onclick = async () => { await client.auth.signOut(); location.reload(); };
    $("f").onsubmit = async (e) => {
      e.preventDefault(); const b = app.querySelector(".btn"); $("err").textContent = "";
      if ($("np").value !== $("np2").value) return ($("err").textContent = "The two passwords don't match. Type them again.");
      b.disabled = true;
      const { error } = await client.auth.updateUser({ password: $("np").value });
      if (error) { b.disabled = false; return ($("err").textContent = /different/i.test(error.message) ? "Choose a password that's different from your first one." : plain(error)); }
      if (!(await attempt(() => call("t_password_done")))) { b.disabled = false; return ($("err").textContent = "Your password is saved, but this page couldn't finish. Press Save password again."); }
      toast("Password saved"); enter();
    };
    $("np").focus();
  }
  function nav(out) {
    $("nav").innerHTML = out ? "" : `<a class="btn ghost sm" href="#/">My classes</a><a class="btn ghost sm" href="#/curriculum">WA Curriculum</a>` + (CK.demo ? `<a class="btn ghost sm" href="teacher.html">Leave the demo</a>` : `<button class="btn ghost sm" type="button" id="pwb">Change password</button><button class="btn ghost sm" type="button" id="so">Sign out</button>`);
    if (out || CK.demo) return;
    $("so").onclick = async () => { await client.auth.signOut(); location.hash = ""; location.reload(); };
    $("pwb").onclick = () => {
      const d = dialog(`<h2>Change password</h2><form><div class="field"><label for="np">New password</label><input type="password" id="np" autocomplete="new-password" minlength="10" required><small>At least 10 characters.</small></div><p class="err" role="alert"></p><div class="btns"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="submit">Save password</button></div></form>`);
      d.querySelector("form").onsubmit = async (e) => { e.preventDefault(); const { error } = await client.auth.updateUser({ password: d.querySelector("#np").value }); if (error) return (d.querySelector(".err").textContent = plain(error)); d.close(); toast("Password changed"); };
    };
  }

  /* ---------- pages: #/name/id/... ---------- */
  addEventListener("hashchange", () => (CK.demo || user) && route());
  async function route() {
    onLeave.splice(0).forEach((f) => f()); document.querySelectorAll("dialog").forEach((d) => d.close());
    const my = ++view, [, page, ...rest] = location.hash.split("/");
    scrollTo(0, 0);
    try { await (pages[page] || pages.home)(() => my === view, ...rest); }
    catch (e) {
      if (my !== view) return;
      app.innerHTML = `<div class="step"><h1>That didn't load</h1><p>${esc(plain(e))}</p><button class="btn" type="button" id="rt">Try again</button></div>`; $("rt").onclick = route;
    }
  }

  const me = () => user || {}; // who is signed in: { name, all_classes, ... }
  return { $, app, go, plural, day, time, mins, YEARS, listed, yearName, yearsText, pages, onLeave, toast, attempt, done, dialog, sure, route, boot, me };
})();
