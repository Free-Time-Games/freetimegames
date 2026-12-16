/* The teacher side: how the skills line up with the WA Curriculum. The matching itself is in curriculum.js.
   #/curriculum/<year>/<subject> shows what the questions cover for a year level and what they don't. Reports use CKT.waLine and CKT.waBox. */
(function () {
  const { esc, SUBJECTS } = CK, { app, pages, plural, YEARS, yearName } = CKT, MARK = { "+": "●", "~": "◐", "-": "○" }, NAME = { "+": "yes", "~": "part", "-": "no" };
  const page = (s, year, text) => `<a class="link" href="#/curriculum/${year}/${s}" target="_blank">${text}</a>`; // a new tab, so a half finished session or report isn't lost
  const links = (s) => CKCurr.ABOUT[s].links.map(([n, u]) => `<a class="link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join(", ");
  const short = (k) => k.split(": ").pop();

  // one line for under a skill: "WA Curriculum, Year 4: ..."
  function waLine(s, key, year) {
    const l = CKCurr.near(s, key, year), x = CKCurr.extra(s, key); if (!l.length) return x ? `<p class="wa"><b>WA Curriculum:</b> ${esc(x)}</p>` : "";
    return `<p class="wa"><b>WA Curriculum, ${yearName(l[0].year)}:</b> ${l.slice(0, 2).map((p) => esc(p.text)).join("; ")}${l.length > 2 ? `; and ${l.length - 2} more` : ""}. ${page(s, l[0].year, "See it")}</p>`;
  }
  // every matching point for a skill, for one or more year levels, with the official link
  function waBox(s, key, years) {
    const seen = new Set(), rows = years.flatMap((y) => CKCurr.near(s, key, y)).filter((p) => { const id = p.year + p.text; return !seen.has(id) && seen.add(id); }), x = CKCurr.extra(s, key);
    if (!rows.length) return x ? `<div class="tip"><h3>WA Curriculum</h3><p>${esc(x)}</p></div>` : "";
    return `<div class="tip"><h3>WA Curriculum</h3><ul class="walist">${rows.map((p) => `<li><b>${yearName(p.year)}, ${esc(p.strand)}:</b> ${esc(p.text)}</li>`).join("")}</ul><p>${page(s, rows[0].year, `What's covered in ${yearName(rows[0].year)}`)}. Official document: ${links(s)}</p></div>`;
  }

  let gaps = false; // show only what isn't fully covered
  pages.curriculum = (still, y, s) => {
    const year = y && YEARS.includes(+y) ? +y : 1, subject = SUBJECTS[s] ? s : "maths", all = CKCurr.points(subject, year), n = (k) => all.filter((p) => p.kind === k).length, about = CKCurr.ABOUT[subject], unsure = all.filter((p) => !p.sure).length;
    const draw = () => {
      const list = all.filter((p) => !gaps || p.kind !== "+"), strands = [...new Set(list.map((p) => p.strand))];
      app.innerHTML = `<a class="crumb" href="#/">Back to my classes</a><div class="titlebar"><div><h1>WA Curriculum</h1><p class="lead">What the game questions cover in each year level, and what they don't.</p></div><button class="btn ghost" type="button" id="prt">Print</button></div>
        <div class="opts yearpick">${YEARS.map((v) => `<a class="opt" href="#/curriculum/${v}/${subject}" ${v === year ? 'aria-current="page"' : ""}>${yearName(v)}</a>`).join("")}</div>
        <div class="tabs subs">${Object.entries(SUBJECTS).map(([k, l]) => `<a href="#/curriculum/${year}/${k}" ${k === subject ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</div>
        <h2 class="wahead">${yearName(year)} ${SUBJECTS[subject]}</h2>
        <div class="tiles">${["+", "~", "-"].map((k) => `<span><b>${n(k)}<small> of ${all.length}</small></b><i class="wm ${NAME[k]}">${MARK[k]}</i> ${CKCurr.KINDS[k].toLowerCase()}</span>`).join("")}</div>
        <p class="note">This is our own short summary of the curriculum. A teacher should check it against the official document before relying on it.${unsure ? ` <b>${unsure === all.length ? "All of these" : `${plural(unsure, "line")}`} marked "Check the year"</b> ${unsure === 1 ? "hasn't" : "haven't"} been confirmed for ${yearName(year)} yet.` : ""}</p>
        <p class="official">Official document: ${links(subject)} <span class="hint" style="display:inline">${esc(about.note)}</span></p>
        <div class="opts wafilter"><button type="button" class="opt" data-g="" aria-pressed="${!gaps}">Show everything</button><button type="button" class="opt" data-g="1" aria-pressed="${gaps}">Only what isn't fully covered</button></div>
        ${strands.map((st) => `<section class="step wa-strand"><h3>${esc(st)}</h3>${list.filter((p) => p.strand === st).map((p) => `<div class="warow"><span class="wk"><i class="wm ${NAME[p.kind]}">${MARK[p.kind]}</i> ${CKCurr.KINDS[p.kind]}</span><div><p>${esc(p.text)}${p.sure ? "" : ` <small class="chk">Check the year</small>`}</p>${p.keys.length ? `<p class="sk">Skills: ${p.keys.map((k) => esc(short(k))).join(", ")}</p>` : ""}${p.why ? `<p class="sk">${esc(p.why)}</p>` : ""}</div></div>`).join("")}</section>`).join("") || `<div class="empty"><h2>Everything here is covered</h2></div>`}`;
      CKT.$("prt").onclick = () => print();
      app.querySelector(".wafilter").onclick = (e) => { const b = e.target.closest("[data-g]"); if (!b) return; gaps = !!b.dataset.g; draw(); app.querySelector(`[data-g="${b.dataset.g}"]`).focus({ preventScroll: true }); };
    };
    draw();
  };
  Object.assign(CKT, { waLine, waBox, waPage: page });
})();
