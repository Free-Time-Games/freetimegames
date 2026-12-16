/* The teacher side: the charts in the reports. One colour language everywhere, from orange (needs help) through grey (on track) to blue (ahead):
   .b0 and .b1 = below, .b2 = at year level or on track, .b3 = above or strong. The colours were checked for colour-blind readers, and every
   block also has words or a number on it. Anything with data-tip="Title|more" shows a box when pointed at, tapped or tabbed to. */
(function () {
  const { esc, yearText, yearName } = CK, { day, plural } = CKT;
  const soft = (t) => t.replace(/^(Early|Late|End)/, (m) => m.toLowerCase());
  const BANDS = ["Two or more years below", "A year below", "At year level", "Above year level"], SHORT = ["2+ years below", "A year below", "At year level", "Above"];
  const tipAttr = (title, text = "") => `data-tip="${esc(title)}|${esc(text)}"`;

  /* ---------- the hover box ---------- */
  const box = document.createElement("div"); box.id = "hover"; box.hidden = true; document.body.appendChild(box);
  const show = (e) => {
    const t = e.target.closest && e.target.closest("[data-tip]"); if (!t) return (box.hidden = true);
    const [a, ...b] = t.dataset.tip.split("|"), r = t.getBoundingClientRect(); box.innerHTML = `<b>${esc(a)}</b>${b.join("|") ? `<span>${esc(b.join("|"))}</span>` : ""}`; box.hidden = false;
    const w = box.offsetWidth, h = box.offsetHeight; box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px"; box.style.top = (r.top - h - 8 > 4 ? r.top - h - 8 : r.bottom + 8) + "px";
  };
  document.addEventListener("pointerover", show); document.addEventListener("focusin", show); addEventListener("scroll", () => (box.hidden = true), true); addEventListener("hashchange", () => (box.hidden = true));

  const key = (names = BANDS, use = [0, 1, 2, 3]) => `<div class="key">${use.map((b) => `<span><i class="b${b}"></i>${names[b]}</span>`).join("")}</div>`;

  /* ---------- how many students are below, at and above: one bar per subject ---------- */
  function bandBar(o, attrs) {
    return `<span class="bands">${o.bands.map((ks, b) => (ks.length ? `<button type="button" class="b${b}" style="flex:${ks.length} 1 0" ${attrs} aria-label="${plural(ks.length, "student")}, ${BANDS[b].toLowerCase()}" ${tipAttr(`${BANDS[b]}: ${plural(ks.length, "student")}`, ks.map((k) => k.name).join(", "))}>${ks.length}</button>` : "")).join("")}</span>`;
  }

  /* ---------- everyone on one scale: each student's name sits above the level they're working at ---------- */
  function wall(kids, s, years, avg, split) {
    const have = kids.filter((k) => k.subjects[s] && k.subjects[s].now != null), bin = (v) => Math.min(12, Math.floor(v)), bins = have.map((k) => bin(k.subjects[s].now));
    const lo = Math.min(CK.yearOf(Math.min(...bins)), years[0]), hi = Math.max(CK.yearOf(Math.max(...bins)), years[years.length - 1]), n = (hi - lo + 1) * 2, first = lo * 2 - 1;
    const col = (L) => {
      const l = have.filter((k) => bin(k.subjects[s].now) === L).sort((a, b) => a.name.localeCompare(b.name)), mine = years.includes(CK.yearOf(L));
      return `<div class="wcol ${mine ? "mine" : ""} ${l.length ? "" : "none"}"><h4>${yearText(L)}</h4>${l.map((k) => { const o = k.subjects[s]; return `<button type="button" class="b${o.band}" data-id="${k.id}" ${tipAttr(k.name + (split ? `, ${yearName(k.grade)}` : ""), `${yearText(o.now)}. ${BANDS[o.band]}. ${o.pct}% right from ${o.n}.`)}>${esc(k.name)}</button>`; }).join("")}</div>`;
    };
    return `<div class="wall" style="--n:${n}"><div class="wcols">${Array.from({ length: n }, (_, i) => col(first + i)).join("")}${avg != null ? `<div class="avgline" style="left:${((avg - first) / n) * 100}%"><span>Average</span></div>` : ""}</div>
      <div class="waxis" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<span>${i % 2 ? "Late" : "Early"}</span>`).join("")}${Array.from({ length: n / 2 }, (_, i) => `<b class="${years.includes(lo + i) ? "mine" : ""}">${yearName(lo + i)}</b>`).join("")}</div></div>`;
  }

  /* ---------- one student on the year scale beside their classmates (the same idea as a NAPLAN student report) ---------- */
  function place(rows, year) { // rows: [{ name, now, band, avg, lo, hi, who }]: lo to hi is the middle 60% of the classmates
    const pp = !year || rows.some((r) => Math.min(r.now ?? 1, r.lo ?? 1, r.avg ?? 1) < 1), ys = [0, 1, 2, 3, 4, 5, 6].slice(pp ? 0 : 1), n = ys.length; // Pre-primary only shows when someone is there
    const at = (v) => (Math.max(0, Math.min(n * 2, v - ys[0] * 2 + 1)) / (n * 2)) * 100;
    return `<div class="place"><div class="prow phead" aria-hidden="true"><span></span><div class="pscale">${ys.map((y) => `<em class="${y === year ? "mine" : ""}">${y ? "Year " + y : "PP"}</em>`).join("")}</div><span></span></div>${rows.map((r) => `<div class="prow"><b>${esc(r.name)}</b>
      <div class="pscale line" role="img" aria-label="${esc(r.name)}: ${r.now == null ? "not enough questions yet" : `${yearText(r.now)}, ${BANDS[r.band].toLowerCase()}`}${r.avg != null ? `. ${esc(r.who)} average: ${yearText(r.avg)}` : ""}"><i class="exp" style="left:${(ys.indexOf(year) / n) * 100}%;width:${100 / n}%"></i>${ys.slice(1).map((y, i) => `<i class="tk" style="left:${((i + 1) / n) * 100}%"></i>`).join("")}
        ${r.lo != null ? `<i class="mid" style="left:${at(r.lo)}%;width:${at(r.hi) - at(r.lo)}%" ${tipAttr("Middle 60% of " + r.who, `${yearText(r.lo)} to ${soft(yearText(r.hi))}`)}></i>` : ""}${r.avg != null ? `<i class="av" style="left:${at(r.avg)}%" ${tipAttr(r.who + " average", yearText(r.avg))}></i>` : ""}${r.now != null ? `<i class="me b${r.band}" style="left:${at(r.now)}%" ${tipAttr(yearText(r.now), BANDS[r.band])}></i>` : ""}</div>
      <span>${r.now == null ? `<small>Not enough questions yet</small>` : `<b>${yearText(r.now)}</b><small>${BANDS[r.band]}</small>`}</span></div>`).join("")}</div>`;
  }

  /* ---------- level over time. The shaded part is the year level it's compared with ---------- */
  function trend(P, years, label, wide) {
    const W = wide ? 820 : 350, H = wide ? 230 : 180, top = P.map((p) => p.lv), a = years[0] * 2 - 1, z = years[years.length - 1] * 2 + 1, lo = Math.min(a, Math.max(Math.min(...top) < 1 ? -1 : 1, Math.floor(Math.min(...top) - 0.3))), hi = Math.min(13, Math.ceil(Math.max(...top, z - 0.5)));
    const x = (i) => 58 + (P.length === 1 ? 200 : (i * (W - 74)) / (P.length - 1)), y = (v) => 10 + ((hi - v) / (hi - lo)) * (H - 38), cl = (v) => Math.max(lo, Math.min(hi, v)), gap = (W - 74) / Math.max(1, P.length - 1);
    return `<svg class="line" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}: from ${yearText(P[0].lv)} to ${yearText(P[P.length - 1].lv)} over ${plural(P.length, "session")}">
      <rect x="54" width="${W - 62}" y="${y(cl(z))}" height="${y(cl(a)) - y(cl(z))}" class="expband"/>
      ${[0, 1, 2, 3, 4, 5, 6].filter((n) => n * 2 - 1 >= lo && n * 2 - 1 < hi).map((n) => `<line x1="54" x2="${W - 8}" y1="${y(n * 2 - 1)}" y2="${y(n * 2 - 1)}" class="grid"/><text x="0" y="${y(n * 2 - 1) - 5}">${n ? "Year " + n : "PP"}</text>`).join("")}
      <polyline points="${P.map((p, i) => x(i) + "," + y(p.lv)).join(" ")}"/>
      ${P.map((p, i) => `<g tabindex="${P.length < 12 || i === P.length - 1 ? 0 : -1}" ${tipAttr(yearText(p.lv), `${day(p.at)}. ${p.kids ? `Average of ${plural(p.kids, "student")}` : `${p.ok} of ${p.n} right`}`)}><circle cx="${x(i)}" cy="${y(p.lv)}" r="${P.length > 14 && i < P.length - 1 ? 2.5 : 4.5}"/><rect x="${x(i) - Math.max(gap / 2, 6)}" y="0" width="${Math.max(gap, 12)}" height="${H - 24}" fill="transparent"/></g>`).join("")}
      <text x="54" y="${H - 4}">${day(P[0].at)}</text>${P.length > 1 ? `<text x="${W - 8}" y="${H - 4}" text-anchor="end">${day(P[P.length - 1].at)}</text>` : ""}</svg>`;
  }
  const moved = (ch) => (ch == null ? "" : Math.abs(ch) < 0.2 ? "Steady" : `${ch > 0 ? "▲ Up" : "▼ Down"} ${(Math.abs(ch) / 2).toFixed(1)} of a year`); // two levels to a year

  window.CKCharts = { BANDS, SHORT, key, bandBar, wall, place, trend, moved, tipAttr, soft };
})();
