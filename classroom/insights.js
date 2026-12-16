/* Turns the numbers from t_report into plain-English summaries. These are simple, visible rules, not AI,
   so no student information is sent anywhere and a teacher can check every statement against the questions.
   - "Strong": 85% or more right, from at least 8 questions.   "Needs work": 60% or less right, from at least 8 questions.
   - Every student is compared with their own year level: theirs in a class with more than one (years = [3, 4]), otherwise the class's.
     band: 0 = two or more years below it, 1 = a year below, 2 = at it, 3 = above it.
   - Adaptive questions are pitched so most students get about 4 in 5 right, so progress shows in the level, not the percentage. */
window.CKInsights = function (report, students, years) {
  const MIN = 8, pct = (x) => (x.n ? Math.round((x.ok / x.n) * 100) : 0), sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const order = report.sessions.slice().reverse(), index = Object.fromEntries(order.map((s, i) => [s.id, i])), setOf = Object.fromEntries(order.map((s) => [s.id, s.settings || {}]));
  const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
  const low = (s) => (/^(First|Australian)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
  const gradeOf = (st) => (years.length > 1 && years.includes(st.year) ? st.year : years[0]), mean = (a) => (a.length ? sum(a, (x) => x) / a.length : null);
  const wavg = (rows) => { const n = sum(rows, (r) => r.n); return n ? sum(rows, (r) => +r.lv * r.n) / n : null; };

  function levels(rows) { // adaptive sessions only: a locked level shows what the teacher chose, not where the student is up to
    const a = rows.filter((r) => setOf[r.session].mode !== "locked").sort((x, y) => index[x.session] - index[y.session]);
    if (sum(a, (r) => r.n) < MIN) return { now: null, change: null, points: [], steps: [] };
    const last = (l) => Math.max(1, Math.min(3, Math.floor(l.length / 2)));
    let seen = 0; const b = a.filter((r) => (seen += +r.n) > 25); // the first 25 questions are spent finding the right level, so they don't count as progress
    return { now: wavg(a.slice(-last(a))), change: b.length >= 4 ? wavg(b.slice(-last(b))) - wavg(b.slice(0, last(b))) : null, points: a.map((r) => ({ at: order[index[r.session]].at, lv: +r.lv, n: +r.n, ok: +r.ok })), steps: b.length >= 4 ? b.map((r) => ({ i: index[r.session], lv: +r.lv })) : [] };
  }
  const kids = students.map((st) => {
    const by = report.by.filter((r) => r.student === st.id), tr = report.trend.filter((r) => r.student === st.id), first = st.name.trim().split(/\s+/)[0];
    const k = { id: st.id, name: st.name, year: st.year, grade: gradeOf(st), goal: (s) => (st.plan && st.plan[s] && st.plan[s].year) ?? st.year ?? years[0], n: sum(by, (r) => +r.n), ok: sum(by, (r) => +r.ok), secs: sum(report.time.filter((t) => t.student === st.id), (t) => t.secs), sessions: report.time.filter((t) => t.student === st.id).length, subjects: {}, skills: [], lines: [], flags: [] };
    k.pct = pct(k); k.ms = k.n ? sum(by, (r) => (r.ms || 0) * r.n) / k.n : 0;
    const rush = sum(by, (r) => +r.rush);
    for (const s of Object.keys(CK.SUBJECTS)) { const rows = by.filter((r) => r.subject === s); if (rows.length) { const o = { n: sum(rows, (r) => +r.n), ok: sum(rows, (r) => +r.ok) }; k.subjects[s] = Object.assign(o, { pct: pct(o) }, levels(tr.filter((r) => r.subject === s))); const q = k.subjects[s]; q.band = q.now == null ? null : Math.max(0, Math.min(3, CK.yearOf(q.now) - k.grade + 2)); } }
    k.skills = by.map((r) => ({ subject: r.subject, skill: r.skill, n: +r.n, ok: +r.ok, pct: pct(r), lv: +r.lv })).sort((a, b) => b.pct - a.pct);
    const known = k.skills.filter((s) => s.n >= MIN);
    k.strong = known.filter((s) => s.pct >= 85).slice(0, 4); k.weak = known.filter((s) => s.pct <= 60).reverse().slice(0, 4);
    if (k.n < 20) { k.lines.push(k.n ? `${first} has answered ${k.n} question${k.n === 1 ? "" : "s"} so far. About 20 are needed before a summary means much.` : `${first} hasn't answered any questions in this time.`); return k; }
    for (const [s, o] of Object.entries(k.subjects)) if (o.now != null) { const aim = k.goal(s), gap = CK.yearOf(o.now) - k.grade; k.lines.push(`${CK.SUBJECTS[s]}: working at about ${low(CK.yearText(o.now)).replace("year", "Year")}${gap > 0 ? ", above" : gap < 0 ? ", below" : ", in line with"} ${CK.yearName(k.grade)}${aim !== k.grade ? ` (their questions are set to start at ${CK.yearName(aim)})` : ""}${o.change != null && Math.abs(o.change) >= 0.5 ? (o.change > 0 ? ", and moving up" : ", and slipping back") : ""}.`); }
    if (k.strong.length) k.lines.push(`Strengths: ${list(k.strong.map((s) => `${low(s.skill)} (${s.pct}%)`))}.`);
    k.lines.push(k.weak.length ? `Needs work: ${list(k.weak.map((s) => `${low(s.skill)} (${s.pct}%)`))}.` : "No clear weak spots in this time.");
    if (rush / k.n >= 0.12) { k.flags.push("Rushing"); k.lines.push(`${first} gave ${rush} wrong answers in under 1.5 seconds, which looks more like guessing than not knowing. A quiet word may help more than extra practice.`); }
    const up = Object.values(k.subjects).filter((o) => o.change != null), avg = up.length ? sum(up, (o) => o.change) / up.length : 0;
    k.change = up.length ? avg : null;
    if (avg >= 1) k.flags.push("Big improvement"); if (avg <= -0.5) k.flags.push("Slipping back");
    if (k.weak.length >= 3) k.flags.push("Needs support");
    return k;
  });

  const skills = {};
  for (const r of report.by) { const key = r.subject + "|" + r.skill, s = (skills[key] = skills[key] || { subject: r.subject, skill: r.skill, n: 0, ok: 0, kids: 0, hard: 0 }); s.n += +r.n; s.ok += +r.ok; s.kids++; if (+r.n >= MIN && pct(r) <= 60) s.hard++; }
  const all = Object.values(skills).map((s) => Object.assign(s, { pct: pct(s) })).filter((s) => s.n >= 20).sort((a, b) => a.pct - b.pct);
  // class advice needs several students behind it, so one student working well below or above the class can't set it
  const active = kids.filter((k) => k.n).length, shared = all.filter((s) => s.kids >= Math.min(4, active));
  const groups = {};
  kids.forEach((k) => k.weak.forEach((w) => (groups[w.skill] = groups[w.skill] || { skill: w.skill, subject: w.subject, kids: [] }).kids.push({ id: k.id, name: k.name, pct: w.pct })));
  const C = { n: sum(kids, (k) => k.n), ok: sum(kids, (k) => k.ok), secs: sum(kids, (k) => k.secs), active, sessions: report.sessions.length, subjects: {}, skills: all, weak: shared.filter((s) => s.pct < 75 || s.hard >= 3).sort((a, b) => b.hard - a.hard || a.pct - b.pct).slice(0, 4), strong: shared.slice().reverse().filter((s) => s.pct >= 85).slice(0, 4), groups: Object.values(groups).filter((g) => g.kids.length >= 2).sort((a, b) => b.kids.length - a.kids.length).slice(0, 5) };
  C.pct = pct(C);
  for (const s of Object.keys(CK.SUBJECTS)) {
    const with_ = kids.filter((k) => k.subjects[s]); if (!with_.length) continue;
    const have = with_.filter((k) => k.subjects[s].now != null), moved = have.filter((k) => k.subjects[s].change != null), bands = [0, 1, 2, 3].map((b) => have.filter((k) => k.subjects[s].band === b));
    // the class over time: each student's latest level after each session, once most of them have one, so the line doesn't jump when someone is away
    const track = have.map((k) => k.subjects[s].steps).filter((x) => x.length), growth = [];
    if (track.length) order.forEach((ses, i) => { const l = track.map((t) => t.filter((p) => p.i <= i).pop()).filter(Boolean); if (l.length >= track.length * 0.75 && track.some((t) => t.some((p) => p.i === i))) growth.push({ at: ses.at, lv: mean(l.map((p) => p.lv)), kids: l.length }); });
    const n = sum(with_, (k) => k.subjects[s].n), ok = sum(with_, (k) => k.subjects[s].ok);
    C.subjects[s] = { n, ok, pct: pct({ n, ok }), count: have.length, waiting: with_.filter((k) => k.subjects[s].now == null), bands, avg: mean(have.map((k) => k.subjects[s].now)), change: moved.length >= Math.min(3, have.length) ? mean(moved.map((k) => k.subjects[s].change)) : null, growth,
      byYear: years.map((y) => ({ year: y, avg: mean(have.filter((k) => k.grade === y).map((k) => k.subjects[s].now)) })).filter((y) => y.avg != null) };
  }
  return { kids, cls: C };
};
