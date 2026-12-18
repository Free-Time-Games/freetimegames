/* The teacher side, part 2: the list of classes, and adding or changing a class and its students. */
(function () {
  const { esc, call } = CK, { $, app, go, plural, day, YEARS, listed, yearName, yearsText, pages, toast, attempt, done, sure, route } = CKT;

  // each class teacher sees their own classes, and "Show all classes" adds everyone else's. Specialists (all_classes) start with every class showing.
  // A change stays until the tab is closed
  const SHOWALL = "ckc.allclasses", keep = (on) => { try { sessionStorage.setItem(SHOWALL, on ? "1" : "0"); } catch (e) {} };
  const showAll = () => { try { const v = sessionStorage.getItem(SHOWALL); if (v) return v === "1"; } catch (e) {} return !!CKT.me().all_classes; };
  const byYear = (a, b) => (a.years || [a.year])[0] - (b.years || [b.year])[0] || a.name.localeCompare(b.name, undefined, { numeric: true });
  pages.home = async (still) => {
    const every = (await call("t_classes")).sort(byYear); if (!still()) return;
    const others = every.some((c) => !c.mine), all = others && showAll(), list = all ? every : every.filter((c) => c.mine);
    const ready = (c) => c.students && !c.live;
    app.innerHTML = `<div class="titlebar"><div><h1>My classes</h1><p class="lead">Start a session to give students a code. They can only play while it's running.</p></div><div class="btns">${others ? `<label class="check showall"><input type="checkbox" id="all" ${all ? "checked" : ""}><span>Show all classes</span></label>` : ""}${list.filter(ready).length > 1 ? `<button class="btn ghost sm" type="button" id="multi">Select multiple classes</button>` : ""}<a class="btn" href="#/edit/new">Add a class</a></div></div>` +
      (list.length ? `<div class="cards">${list.map((c) => `<section class="card ${c.live ? "live" : ""}"><div class="rowhead"><h2>${esc(c.name)}</h2>${c.live ? `<span class="pill live">Running now</span>` : ""}</div>
        <p>${yearsText(c.years)}, ${plural(c.students, "student")}</p>${c.mine ? "" : `<p>${c.teacher ? "Teacher: " + esc(c.teacher) : "Another teacher's class"}</p>`}${c.with ? `<p>Together with ${esc(c.with)}</p>` : ""}<p>${c.last ? `Last session ${day(c.last)}` : "No sessions yet"}</p>
        <div class="btns">${c.live ? (c.open === false ? `<p>Another teacher is running a session with this class.</p>` : `<a class="btn leaf" href="#/live/${c.live}">Open session</a>`) : c.students ? `<a class="btn" href="#/start/${c.id}">Start session</a>` : `<a class="btn" href="#/edit/${c.id}">Add students</a>`}${!c.live && c.students ? `<button class="btn ghost sm" type="button" data-quick="${c.id}" title="Every subject and every game, with questions at each student's own level">Quick start</button>` : ""}<a class="btn ghost sm" href="#/report/${c.id}">Reports</a><a class="btn ghost sm" href="#/edit/${c.id}">Edit</a></div></section>`).join("")}</div>`
      : others ? `<div class="empty"><h2>You don't have a class of your own</h2><p>Tick <b>Show all classes</b> to see every class in the school, or add a class of your own.</p><a class="btn" href="#/edit/new">Add a class</a></div>`
      : `<div class="empty"><h2>Add your first class</h2><p>Type or paste your students' names once. After that, starting a session takes a few seconds.</p><a class="btn" href="#/edit/new">Add a class</a></div>`);
    if ($("all")) $("all").onchange = (e) => { keep(e.target.checked); route(); };
    if ($("multi")) $("multi").onclick = () => choose(list, ready);
    app.querySelectorAll("[data-quick]").forEach((b) => (b.onclick = async () => { b.disabled = true; const id = await attempt(() => CKT.quickStart(b.dataset.quick)); b.disabled = false; if (id) go("#/live/" + id); }));
  };

  // several classes in one session, for events. The cards turn into tick boxes, with what to do next along the bottom
  function choose(list, ready) {
    const on = new Set();
    app.innerHTML = `<div class="titlebar"><div><h1>Select multiple classes</h1><p class="lead">Tick the classes that will be together. They share one code, and each class keeps its own results.</p></div><button class="btn ghost" type="button" id="mx">Cancel</button></div>
      <div class="cards">${list.map((c) => `<label class="card tickcard ${ready(c) ? "" : "off"}"><input type="checkbox" value="${c.id}" ${ready(c) ? "" : "disabled"}><span><b>${esc(c.name)}</b>${yearsText(c.years)}, ${plural(c.students, "student")}${ready(c) ? "" : `<em>${c.live ? "Already in a session" : "No students yet"}</em>`}</span></label>`).join("")}</div>
      <div class="multibar" role="region" aria-label="Chosen classes"><p id="mt" aria-live="polite"></p><div class="btns"><button class="btn ghost" type="button" id="mc">Choose subjects and games</button><button class="btn leaf" type="button" id="mq">Quick start</button></div></div>`;
    const draw = () => {
      const l = list.filter((c) => on.has(c.id)), few = l.length < 2, ys = [...new Set(l.flatMap((c) => c.years))].sort();
      $("mt").innerHTML = !l.length ? "Tick two or more classes." : few ? `<b>${esc(l[0].name)}</b><br>Tick at least one more.` : `<b>${esc(listed(l.map((c) => c.name)))}</b><br>${plural(l.reduce((t, c) => t + c.students, 0), "student")}, ${yearsText(ys)}. Everyone works at their own level. Quick start opens every subject and game.`;
      $("mc").disabled = $("mq").disabled = few;
    };
    app.querySelector(".cards").onchange = (e) => { e.target.checked ? on.add(e.target.value) : on.delete(e.target.value); e.target.closest(".card").classList.toggle("on", e.target.checked); draw(); };
    $("mx").onclick = () => route();
    $("mc").onclick = () => go("#/start/" + [...on].join("+"));
    $("mq").onclick = async () => { $("mq").disabled = true; const id = await attempt(() => CKT.quickStart([...on])); if (id) go("#/live/" + id); else if ($("mq")) $("mq").disabled = false; };
    draw(); scrollTo(0, 0); app.querySelector("input:not(:disabled)").focus({ preventScroll: true });
  }

  const yearBtns = (ys) => YEARS.map((n) => `<button type="button" class="opt" data-y="${n}" aria-pressed="${ys.includes(n)}">${yearName(n)}</button>`).join("");
  // one box for names, or one for each year level in a class with more than one
  const namesField = (ys) => `<div class="field"><div class="namecols">${(ys.length > 1 ? ys : [""]).map((y) => `<div><label for="nm${y}">${y === "" ? "Student names" : `${yearName(y)} students`}</label><textarea id="nm${y}" data-ny="${y}" rows="7" placeholder="Tom H&#10;Tom W&#10;Mia K"></textarea></div>`).join("")}</div><small>One name on each line. You can paste a column from a spreadsheet. Use a first name and last initial, not full names.</small><p class="err" id="nerr" role="alert"></p></div>`;
  // the names typed in as [{ year, names }], or null (with a message) when two students would have the same name
  function readNames(have = []) {
    const seen = new Set(have.map((s) => s.name.toLowerCase())), twice = [];
    const l = [...app.querySelectorAll("[data-ny]")].map((t) => ({ year: t.dataset.ny === "" ? null : +t.dataset.ny, names: t.value.split(/[\n\t]+/).map((s) => s.trim().replace(/\s+/g, " ")).filter(Boolean) }));
    for (const g of l) for (const n of g.names) { const k = n.toLowerCase(); if (seen.has(k)) twice.push(n); seen.add(k); }
    $("nerr").textContent = twice.length ? `There's more than one ${twice[0]}. Add a last initial or a nickname so each student can spot their own name.` : "";
    return twice.length ? null : l.filter((g) => g.names.length);
  }
  const addNames = async (id, groups) => { for (const g of groups) await call("t_students_add", { p_class: id, p_names: g.names, p_year: g.year }); };

  pages.edit = async (still, id) => {
    const isNew = id === "new", c = isNew ? { name: "", years: [], shared: true, mine: true, students: [] } : await call("t_class", { p_id: id }); if (!still()) return;
    let ys = c.years.slice(); const split = c.years.length > 1;
    const details = `<form class="step form" id="cf"><div class="field"><label for="cn">Class name</label><input type="text" id="cn" maxlength="60" required placeholder="Room 12" value="${esc(c.name)}"></div>
      <div class="field"><span class="lab">Year levels</span><div class="opts" id="yr">${yearBtns(ys)}</div><small>Tap every year level in this class. For a Year 3 and 4 room, tap both.</small><p class="err" id="yerr" role="alert"></p></div>
      <div class="field"><label class="check"><input type="checkbox" id="sh" ${c.shared ? "checked" : ""}><span>Let other staff use this class<small>For specialists and relief teachers. They can run sessions and see reports, and each student's results stay together in one place.</small></span></label></div>
      ${isNew ? `<div id="nf">${namesField(ys)}</div>` : ""}<button class="btn" type="submit">${isNew ? "Save class" : "Save changes"}</button></form>`;
    const none = `<span style="color:var(--muted)">Same as the class</span>`, inYear = (s) => `<select data-yr="${s.id}" aria-label="Year level for ${esc(s.name)}">${c.years.includes(s.year) ? "" : `<option value="" selected>${s.year != null ? yearName(s.year) : "Choose"}</option>`}${c.years.map((y) => `<option value="${y}" ${s.year === y ? "selected" : ""}>${yearName(y)}</option>`).join("")}</select>`;
    const unset = split ? c.students.filter((s) => s.year == null).length : 0;
    const roster = `<section class="step"><h2>${plural(c.students.length, "student")}</h2>
      ${split && c.students.length ? `<p class="hint" style="margin:0 0 14px">${unset ? `<b>${plural(unset, "student")} ${unset === 1 ? "needs" : "need"} a year level.</b> ` : ""}Choose each student's year level. Reports compare them with their own year, and new students start there.</p>` : ""}
      ${c.students.length ? `<div class="tablewrap"><table><thead><tr><th><input type="checkbox" id="sall" aria-label="Choose every student"></th><th>Name</th>${split ? "<th>Year level</th><th>Own plan</th>" : "<th>Works at</th>"}<th></th></tr></thead><tbody>${c.students.map((s) => `<tr><td class="tickcell"><input type="checkbox" data-c="${s.id}" id="c-${s.id}" aria-label="Choose ${esc(s.name)}"></td><td><label for="c-${s.id}">${esc(s.name)}</label></td>${split ? `<td>${inYear(s)}</td>` : ""}<td>${CKT.planText(s, c.years).map(esc).join("<br>") || none}</td><td class="num"><button class="btn ghost sm" type="button" data-s="${s.id}" aria-label="Change ${esc(s.name)}">Change</button></td></tr>`).join("")}</tbody></table></div><div class="btns" style="margin-top:14px"><button class="btn" type="button" id="cs" disabled>Change chosen students</button><span class="hint" style="margin:0" id="cn2">Tick students to give them all the same year level or areas.</span></div>` : ""}
      <form id="af" style="margin-top:22px">${namesField(c.years)}<button class="btn" type="submit">Add students</button></form></section>`;
    const remove = `<section class="step"><h2>Delete this class</h2><p>This removes the class, its students and all their results for good.</p><button class="btn danger sm" type="button" id="dc">Delete class</button></section>`;
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><h1 style="margin-bottom:20px">${isNew ? "Add a class" : esc(c.name)}</h1>` +
      (c.mine ? details : `<p class="note">Another teacher made this class and shared it. You can add students and run sessions.</p>`) + (isNew ? "" : roster + (c.mine ? remove : ""));
    if (c.mine) {
      $("yr").onclick = (e) => {
        const b = e.target.closest("[data-y]"); if (!b) return; const y = +b.dataset.y; ys = (ys.includes(y) ? ys.filter((x) => x !== y) : ys.concat(y)).sort();
        b.setAttribute("aria-pressed", ys.includes(y)); $("yerr").textContent = ""; if (!isNew) return;
        const typed = [...app.querySelectorAll("[data-ny]")].map((t) => [t.dataset.ny, t.value]).filter((t) => t[1].trim()); $("nf").innerHTML = namesField(ys); // keep anything already typed
        for (const [k, v] of typed) { const t = $("nm" + k) || app.querySelector("[data-ny]"); t.value = [t.value, v].filter(Boolean).join("\n"); }
      };
      $("cf").onsubmit = async (e) => {
        e.preventDefault(); if (!ys.length) { $("yerr").textContent = "Tap at least one year level."; return $("yr").querySelector("button").focus(); }
        const names = isNew ? readNames() : []; if (!names) return;
        const nid = await attempt(() => call("t_class_save", { p_id: isNew ? null : id, p_name: $("cn").value, p_year: ys[0], p_years: ys, p_shared: $("sh").checked })); if (!nid) return;
        if (!(await done(() => addNames(nid, names)))) return go("#/edit/" + nid);
        toast("Class saved"); if (!isNew) return route(); go(names.length ? "#/" : "#/edit/" + nid);
      };
    }
    if (isNew) return;
    $("af").onsubmit = async (e) => { e.preventDefault(); const l = readNames(c.students); if (!l || !l.length) return; if (await done(() => addNames(id, l))) { toast(plural(l.reduce((n, g) => n + g.names.length, 0), "student") + " added"); route(); } };
    app.querySelectorAll("[data-yr]").forEach((b) => (b.onchange = async () => { const s = c.students.find((x) => x.id === b.dataset.yr), y = +b.value; if (await done(() => call("t_student_save", { p_id: s.id, p_name: s.name, p_year: y, p_plan: s.plan || {} }))) { s.year = y; toast(`${s.name} is in ${yearName(y)}`); if (b.options[0].value === "") b.remove(0); } else b.value = c.years.includes(s.year) ? s.year : ""; }));
    app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => CKT.editStudents([c.students.find((s) => s.id === b.dataset.s)], { year: c.year, years: c.years })));
    const boxes = [...app.querySelectorAll("[data-c]")], picked = () => boxes.filter((b) => b.checked).map((b) => c.students.find((s) => s.id === b.dataset.c));
    const count = () => { const n = picked().length; $("cs").disabled = !n; $("cs").textContent = n ? `Change ${plural(n, "chosen student")}` : "Change chosen students"; $("sall").checked = n === boxes.length; };
    if (boxes.length) { boxes.forEach((b) => (b.onchange = count)); $("sall").onchange = () => { boxes.forEach((b) => (b.checked = $("sall").checked)); count(); }; $("cs").onclick = () => CKT.editStudents(picked(), { year: c.year, years: c.years }); }
    if ($("dc")) $("dc").onclick = async () => { if ((await sure(`Delete ${c.name}?`, `${plural(c.students.length, "student")} and all their results will be deleted. This can't be undone.`, "Delete class", true)) && (await done(() => call("t_class_delete", { p_id: id })))) go("#/"); };
  };

})();
