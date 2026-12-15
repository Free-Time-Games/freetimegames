/* The teacher side, part 2: the list of classes, and adding or changing a class and its students. */
(function () {
  const { esc, call } = CK, { $, app, go, plural, day, YEARS, pages, toast, attempt, done, dialog, sure, route } = CKT;

  pages.home = async (still) => {
    const list = await call("t_classes"); if (!still()) return;
    app.innerHTML = `<div class="titlebar"><div><h1>My classes</h1><p class="lead">Start a session to give students a code. They can only play while it's running.</p></div><a class="btn" href="#/edit/new">Add a class</a></div>` +
      (list.length ? `<div class="cards">${list.map((c) => `<section class="card ${c.live ? "live" : ""}"><div class="rowhead"><h2>${esc(c.name)}</h2>${c.live ? `<span class="pill live">Running now</span>` : ""}</div>
        <p>Year ${c.year}, ${plural(c.students, "student")}${c.mine ? "" : ", shared with you"}</p><p>${c.last ? `Last session ${day(c.last)}` : "No sessions yet"}</p>
        <div class="btns">${c.live ? `<a class="btn leaf" href="#/live/${c.live}">Open session</a>` : c.students ? `<a class="btn" href="#/start/${c.id}">Start session</a>` : `<a class="btn" href="#/edit/${c.id}">Add students</a>`}<a class="btn ghost sm" href="#/report/${c.id}">Reports</a><a class="btn ghost sm" href="#/edit/${c.id}">Edit</a></div></section>`).join("")}</div>`
      : `<div class="empty"><h2>Add your first class</h2><p>Type or paste your students' names once. After that, starting a session takes a few seconds.</p><a class="btn" href="#/edit/new">Add a class</a></div>`);
  };

  const yearBtns = (y) => YEARS.map((n) => `<button type="button" class="opt" data-y="${n}" aria-pressed="${n === y}">Year ${n}</button>`).join("");
  const namesField = () => `<div class="field"><label for="nm">Student names</label><textarea id="nm" rows="7" placeholder="Tom H&#10;Tom W&#10;Mia K"></textarea><small>One name on each line. You can paste a column from a spreadsheet. Use a first name and last initial, not full names.</small><p class="err" id="nerr" role="alert"></p></div>`;
  // the names typed in, or null (with a message) when two students would have the same name
  function readNames(have = []) {
    const l = $("nm").value.split(/[\n\t]+/).map((s) => s.trim().replace(/\s+/g, " ")).filter(Boolean), seen = new Set(have.map((s) => s.name.toLowerCase())), twice = [];
    for (const n of l) { const k = n.toLowerCase(); if (seen.has(k)) twice.push(n); seen.add(k); }
    $("nerr").textContent = twice.length ? `There's more than one ${twice[0]}. Add a last initial or a nickname so each student can spot their own name.` : "";
    return twice.length ? null : l;
  }

  pages.edit = async (still, id) => {
    const isNew = id === "new", c = isNew ? { name: "", year: 4, shared: false, mine: true, students: [] } : await call("t_class", { p_id: id }); if (!still()) return;
    let year = c.year;
    const details = `<form class="step form" id="cf"><div class="field"><label for="cn">Class name</label><input type="text" id="cn" maxlength="60" required placeholder="Room 12" value="${esc(c.name)}"></div>
      <div class="field"><span class="lab">Year level</span><div class="opts" id="yr">${yearBtns(year)}</div></div>
      <div class="field"><label class="check"><input type="checkbox" id="sh" ${c.shared ? "checked" : ""}><span>Let other staff use this class<small>For specialists and relief teachers. They can run sessions and see reports, and each student's results stay together in one place.</small></span></label></div>
      ${isNew ? namesField() : ""}<button class="btn" type="submit">${isNew ? "Save class" : "Save changes"}</button></form>`;
    const roster = `<section class="step"><h2>${plural(c.students.length, "student")}</h2>
      ${c.students.length ? `<div class="tablewrap"><table><thead><tr><th>Name</th><th>Works at</th><th></th></tr></thead><tbody>${c.students.map((s) => `<tr><td>${esc(s.name)}</td><td>${s.year ? `Year ${s.year}` : "Class level"}</td><td class="num"><button class="btn ghost sm" type="button" data-s="${s.id}" aria-label="Change ${esc(s.name)}">Change</button></td></tr>`).join("")}</tbody></table></div>` : ""}
      <form id="af" style="margin-top:22px">${namesField()}<button class="btn" type="submit">Add students</button></form></section>`;
    const remove = `<section class="step"><h2>Delete this class</h2><p>This removes the class, its students and all their results for good.</p><button class="btn danger sm" type="button" id="dc">Delete class</button></section>`;
    app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><h1 style="margin-bottom:20px">${isNew ? "Add a class" : esc(c.name)}</h1>` +
      (c.mine ? details : `<p class="note">Another teacher made this class and shared it. You can add students and run sessions.</p>`) + (isNew ? "" : roster + (c.mine ? remove : ""));
    if (c.mine) {
      $("yr").onclick = (e) => { const b = e.target.closest("[data-y]"); if (b) { year = +b.dataset.y; $("yr").innerHTML = yearBtns(year); } };
      $("cf").onsubmit = async (e) => {
        e.preventDefault(); const names = isNew ? readNames() : []; if (!names) return;
        const nid = await attempt(() => call("t_class_save", { p_id: isNew ? null : id, p_name: $("cn").value, p_year: year, p_shared: $("sh").checked })); if (!nid) return;
        if (names.length && !(await done(() => call("t_students_add", { p_class: nid, p_names: names })))) return go("#/edit/" + nid);
        toast("Class saved"); if (!isNew) return route(); go(names.length ? "#/" : "#/edit/" + nid);
      };
    }
    if (isNew) return;
    $("af").onsubmit = async (e) => { e.preventDefault(); const l = readNames(c.students); if (!l || !l.length) return; if (await done(() => call("t_students_add", { p_class: id, p_names: l }))) { toast(plural(l.length, "student") + " added"); route(); } };
    app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => CKT.editStudent(c.students.find((s) => s.id === b.dataset.s))));
    if ($("dc")) $("dc").onclick = async () => { if ((await sure(`Delete ${c.name}?`, `${plural(c.students.length, "student")} and all their results will be deleted. This can't be undone.`, "Delete class", true)) && (await done(() => call("t_class_delete", { p_id: id })))) go("#/"); };
  };

  CKT.editStudent = (s) => {
    let y = s.year;
    const d = dialog(`<h2>${esc(s.name)}</h2><form><div class="field"><label for="sn">Name</label><input type="text" id="sn" maxlength="40" required value="${esc(s.name)}"></div>
      <div class="field"><span class="lab">Works at</span><div class="opts" id="sy"></div><small>Choose a year to give this student easier or harder questions than the class. Changing it starts their adaptive level again.</small></div><p class="err" role="alert"></p>
      <div class="btns" style="justify-content:space-between"><button class="btn danger sm" type="button" id="sd">Delete student</button><span class="btns" style="margin:0"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="submit">Save</button></span></div></form>`);
    const draw = () => (d.querySelector("#sy").innerHTML = `<button type="button" class="opt" data-y="" aria-pressed="${!y}">Class level</button>` + yearBtns(y)); draw();
    d.querySelector("#sy").onclick = (e) => { const b = e.target.closest("[data-y]"); if (b) { y = +b.dataset.y || null; draw(); } };
    d.querySelector("form").onsubmit = async (e) => { e.preventDefault(); try { await call("t_student_save", { p_id: s.id, p_name: d.querySelector("#sn").value, p_year: y }); d.close(); route(); } catch (x) { d.querySelector(".err").textContent = x.message; } };
    d.querySelector("#sd").onclick = async () => { if ((await sure(`Delete ${s.name}?`, "Their name and every answer they've given will be deleted. This can't be undone.", "Delete student", true)) && (await done(() => call("t_student_delete", { p_id: s.id })))) { d.close(); route(); } };
  };
})();
