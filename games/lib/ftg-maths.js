/* Camp Kanga adaptive maths, shared by the arcade games (Tunnel Dash, Sky Stack).
   12 maths levels: level 1 is about the start of Year 1 and level 12 is beyond Year 6 (two levels a year).
   New players start at level 3. Right answers (quick ones more) move the level up, wrong answers move it
   down, so each player settles where they get about 4 out of 5 right. The level is kept on this device
   and shared between the games, so a student's level follows them from one game to the next.

   const M = FTGMaths.create();
   const q = M.ask(3);              // { q, a, opts: [3 strings incl. a], why, L, expect }
   const res = M.answer(q, ok, ms); // records it, returns { before, after, up, down }
   M.level()                        // 1-12
   FTGMaths.panel(M, onClose)       // "Maths level" screen: progress + pick a starting level */
(function () {
  const KEY = "ftg.maths", MAXR = 12.99, START = 3;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dec = (x) => String(+(+x).toFixed(3)); // 0.30000000004 -> "0.3"
  const neg = (x) => (x < 0 ? "−" + -x : String(x));
  // a question: text, answer, some likely wrong answers (mistakes kids really make), and a short why
  function mq(q, a, w, why) { return { q, a: String(a), w: w.map(String), why }; }
  // wrong answers near a number answer
  function near(a, ds, f = String) { const out = []; for (const d of shuffle(ds)) { const v = +(a + d).toFixed(3); if (v >= 0 && v !== a && !out.includes(f(v))) out.push(f(v)); } return out; }
  const tbl = (max) => { const a = ri(2, max), b = ri(2, max); return [a, b]; };

  const GEN = {
    1: [
      () => { const a = ri(1, 6), b = ri(1, 10 - a); return mq(`${a} + ${b}`, a + b, near(a + b, [-1, 1, 2, -2]), `Start at ${a} and count on ${b}.`); },
      () => { const a = ri(4, 10), b = ri(1, a - 1); return mq(`${a} − ${b}`, a - b, near(a - b, [-1, 1, 2]), `Start at ${a} and count back ${b}.`); },
      () => { const a = ri(2, 15); return mq(`1 more than ${a}`, a + 1, [a - 1, a + 2, a], `The number after ${a} is ${a + 1}.`); },
      () => { const a = ri(1, 5); return mq(`Double ${a}`, a * 2, near(a * 2, [-1, 1, 2, -2]), `${a} + ${a} = ${a * 2}.`); }
    ],
    2: [
      () => { const a = ri(5, 9), b = ri(10 - a + 1, 9); return mq(`${a} + ${b}`, a + b, near(a + b, [-1, 1, -10, 10]), `Make 10 first: ${a} + ${10 - a} = 10, then add ${b - (10 - a)} more.`); },
      () => { const a = ri(11, 19), b = ri(2, 9); return mq(`${a} − ${b}`, a - b, near(a - b, [-1, 1, 2, 10]), `Count back ${b} from ${a}.`); },
      () => { const a = ri(3, 10); return mq(`Double ${a}`, a * 2, near(a * 2, [-1, 1, 2, -2]), `${a} + ${a} = ${a * 2}.`); },
      () => { const s = pick([2, 5, 10]), k = ri(2, 6), seq = [1, 2, 3].map((i) => s * (k + i - 1)); return mq(`${seq.join(", ")}, ?`, s * (k + 3), near(s * (k + 3), [-s, s, 1, -1]), `It counts by ${s}s, so add ${s}.`); }
    ],
    3: [
      () => { const a = ri(12, 85), b = ri(2, 9); return mq(`${a} + ${b}`, a + b, near(a + b, [-1, 1, 10, -10]), `Add the ones: ${a % 10} + ${b}, then add the tens.`); },
      () => { const a = ri(1, 6) * 10, b = ri(1, 3) * 10; return mq(`${a} + ${b}`, a + b, near(a + b, [-10, 10, 1]), `${a / 10} tens + ${b / 10} tens = ${(a + b) / 10} tens.`); },
      () => { const a = pick([2, 5, 10]), b = ri(1, 10); return mq(`${b} × ${a}`, a * b, near(a * b, [-a, a, 1, -1]), `Count by ${a}s, ${b} times.`); },
      () => { const a = ri(24, 99), b = ri(2, 9); return mq(`${a} − ${b}`, a - b, near(a - b, [-1, 1, 10, -10]), `Count back ${b} from ${a}.`); },
      () => { const a = ri(2, 10) * 2; return mq(`Half of ${a}`, a / 2, near(a / 2, [-1, 1, 2, a / 2]), `${a / 2} + ${a / 2} = ${a}.`); }
    ],
    4: [
      () => { const a = ri(15, 68), b = ri(15, 99 - a); return mq(`${a} + ${b}`, a + b, near(a + b, [-10, 10, -1, 1]), `Tens: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}, ones: ${a % 10} + ${b % 10}. Put them together.`); },
      () => { const a = ri(40, 99), b = ri(12, a - 10); return mq(`${a} − ${b}`, a - b, near(a - b, [-10, 10, -1, 1]), `Take away the tens, then the ones.`); },
      () => { const a = pick([3, 4, 5, 10]), b = ri(2, 10); return mq(`${b} × ${a}`, a * b, near(a * b, [-a, a, 1]), `${b} groups of ${a} = ${a * b}.`); },
      () => { const d = pick([2, 5, 10]), q = ri(2, 10); return mq(`${d * q} ÷ ${d}`, q, near(q, [-1, 1, 2]), `${q} × ${d} = ${d * q}, so ${d * q} ÷ ${d} = ${q}.`); }
    ],
    5: [
      () => { const [a, b] = tbl(10); return mq(`${a} × ${b}`, a * b, near(a * b, [-a, a, -b, b]), `${a} × ${b} = ${a * b}.`); },
      () => { const [a, b] = tbl(10); return mq(`${a * b} ÷ ${a}`, b, near(b, [-1, 1, 2]), `${a} × ${b} = ${a * b}.`); },
      () => { const a = ri(120, 780), b = ri(12, 99); return mq(`${a} + ${b}`, a + b, near(a + b, [-10, 10, 100, -1]), `Add ones, then tens, then hundreds.`); },
      () => { const q = ri(2, 10); return mq(`¼ of ${q * 4}`, q, near(q, [-1, 1, q, 2]), `Halve ${q * 4} to get ${q * 2}, then halve again: ${q}.`); }
    ],
    6: [
      () => { const [a, b] = tbl(12); return mq(`${a} × ${b}`, a * b, near(a * b, [-a, a, -b, b]), `${a} × ${b} = ${a * b}.`); },
      () => { const [a, b] = tbl(12); return mq(`${a * b} ÷ ${a}`, b, near(b, [-1, 1, 2]), `${a} × ${b} = ${a * b}.`); },
      () => { const a = ri(3, 99), m = pick([10, 100]); return mq(`${a} × ${m}`, a * m, [a * m / 10, a * m * 10, a + m], `Times ${m} moves every digit ${m === 10 ? "one place" : "two places"} to the left.`); },
      () => { const a = ri(2, 6) * 100 + ri(1, 4) * 10, b = ri(1, 3) * 100 + ri(1, 4) * 10; return mq(`${a} + ${b}`, a + b, near(a + b, [-100, 100, 10, -10]), `Hundreds, then tens: ${a + b}.`); },
      () => { const f = pick([3, 4, 5]), q = ri(2, 10); return mq(`1/${f} of ${f * q}`, q, near(q, [-1, 1, f]), `Share ${f * q} into ${f} equal groups: ${q} in each.`); }
    ],
    7: [
      () => { const a = ri(12, 48), b = ri(3, 6); return mq(`${a} × ${b}`, a * b, near(a * b, [-10, 10, -b, b]), `${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b}, ${a % 10} × ${b} = ${(a % 10) * b}. Add them.`); },
      () => { const a = ri(11, 989), t = pick([10, 100]), r = Math.round(a / t) * t; return mq(`${a} rounded to the nearest ${t}`, r, [r + t, r - t > 0 ? r - t : r + 2 * t, a], `Look at the ${t === 10 ? "ones" : "tens"} digit: 5 or more rounds up.`); },
      () => { const f = pick([4, 5, 3]), n = f === 4 ? 3 : ri(2, f - 1), q = ri(2, 8); return mq(`${n}/${f} of ${f * q}`, n * q, near(n * q, [-q, q, 1]), `1/${f} of ${f * q} is ${q}, so ${n}/${f} is ${n} × ${q} = ${n * q}.`); },
      () => { const a = ri(1, 7), b = ri(1, 9 - a); return mq(`0.${a} + 0.${b}`, dec((a + b) / 10), [`0.${a}${b}`, dec((a + b) / 100), dec((a + b + 1) / 10)], `${a} tenths + ${b} tenths = ${a + b} tenths.`); }
    ],
    8: [
      () => { const a = ri(2, 9) * 10, b = ri(3, 9); return mq(`${a} × ${b}`, a * b, near(a * b, [-10, 10, a * b * 9, -b]), `${a / 10} × ${b} = ${(a / 10) * b}, then × 10.`); },
      () => { const d = ri(3, 9), q = ri(3, 12) * 10; return mq(`${d * q} ÷ ${d}`, q, near(q, [-10, 10, q * 9]), `${d * q / 10} ÷ ${d} = ${q / 10}, then × 10.`); },
      () => { const d = ri(3, 9), q = ri(3, 9), r = ri(1, d - 1); return mq(`${d * q + r} ÷ ${d} = ? remainder ${r}`, q, near(q, [-1, 1, 2]), `${d} × ${q} = ${d * q}, and ${r} is left over.`); },
      () => { const b = pick([2, 3, 4, 5]), k = pick([2, 3, 4]), a = ri(1, b - 1); return mq(`${a}/${b} = ?/${b * k}`, a * k, near(a * k, [-1, 1, k]), `${b} × ${k} = ${b * k}, so multiply the top by ${k} too.`); },
      () => { const a = ri(11, 49) / 10, b = ri(11, 49) / 10; return mq(`${dec(a)} + ${dec(b)}`, dec(a + b), [dec(a + b + 1), dec(a + b - 0.1), dec(a + b + 0.1)], `Line up the decimal points and add.`); }
    ],
    9: [
      () => { const a = ri(102, 399), b = ri(2, 5); return mq(`${a} × ${b}`, a * b, near(a * b, [-100, 100, -10, 10]), `Hundreds, tens and ones each × ${b}, then add.`); },
      () => { const p = pick([10, 50, 25]), n = pick(p === 25 ? [40, 80, 120, 200, 60] : [30, 60, 80, 120, 240, 500]); return mq(`${p}% of ${n}`, n * p / 100, near(n * p / 100, [n * p / 100, -n * p / 200, 10, 5]), p === 10 ? `10% is one tenth: ${n} ÷ 10.` : p === 50 ? `50% is half.` : `25% is a quarter: halve, then halve again.`); },
      () => { const a = ri(2, 12); return mq(`${a}² (${a} squared)`, a * a, [a * 2, (a + 1) * (a + 1), a * a - a], `${a}² means ${a} × ${a}.`); },
      () => { const a = ri(11, 99) / 10, m = pick([10, 100]); return mq(`${dec(a)} × ${m}`, dec(a * m), [dec(a * m / 10), dec(a * m * 10), dec(a + m)], `× ${m} moves the digits ${m === 10 ? "one place" : "two places"} left.`); }
    ],
    10: [
      () => { const a = ri(11, 25), b = ri(11, 15); return mq(`${a} × ${b}`, a * b, near(a * b, [-10, 10, -a, a]), `${a} × 10 = ${a * 10}, ${a} × ${b - 10} = ${a * (b - 10)}. Add them.`); },
      () => { const a = ri(2, 9), b = ri(2, 6), c = ri(2, 6); return mq(`${a} + ${b} × ${c}`, a + b * c, [(a + b) * c, a + b + c, a + b * c + 1], `Multiply first: ${b} × ${c} = ${b * c}, then add ${a}.`); },
      () => { const a = ri(2, 9), b = ri(a + 1, a + 9); return mq(`−${a} + ${b}`, b - a, [neg(-(a + b)), b + a, b - a + 1], `Start at −${a} and go up ${b}.`); },
      () => { const d = pick([5, 7, 8, 9, 10]), a = ri(1, d - 3), b = ri(1, d - a - 1); return mq(`${a}/${d} + ${b}/${d}`, `${a + b}/${d}`, [`${a + b}/${d * 2}`, `${a + b + 1}/${d}`, `${a + b - 1}/${d}`, `${a * b}/${d}`, `${a + b}/${d + 1}`], `Same denominator: add the tops, keep the bottom.`); }
    ],
    11: [
      () => { const p = pick([20, 75, 5, 30]), n = pick([40, 60, 80, 120, 200, 300]); return mq(`${p}% of ${n}`, n * p / 100, near(n * p / 100, [10, -10, n * p / 100, -5]), `Find 10% or 1% first, then build up to ${p}%.`); },
      () => { const a = ri(2, 9), b = ri(3, 9); return mq(`0.${a} × ${b}`, dec(a * b / 10), [dec(a * b), dec(a * b / 100), dec((a * b + 1) / 10)], `${a} × ${b} = ${a * b}, then make it tenths.`); },
      () => { const a = ri(120, 9800), m = pick([100, 1000]); return mq(`${a} ÷ ${m}`, dec(a / m), [dec(a / m * 10), dec(a / m / 10), dec(a / m + 1)], `÷ ${m} moves the digits ${m === 100 ? "two" : "three"} places right.`); },
      () => { const b = pick([4, 6, 8, 9, 10, 12]), g = pick(b % 3 === 0 ? [3] : [2]), a = ri(1, b / g - 1) * g; const gcd = (x, y) => (y ? gcd(y, x % y) : x), G = gcd(a, b), n = a / G, dd = b / G; if (!n || G < 2) return null; return mq(`Simplify ${a}/${b}`, `${n}/${dd}`, [`${a}/${dd}`, `${n}/${b}`, `${n + 1}/${dd}`, `${n}/${dd * 2}`, `${n + 1}/${dd + 1}`], `Divide the top and bottom by ${G}.`); }
    ],
    12: [
      () => { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 5); return mq(`(${a} + ${b}) × ${c}`, (a + b) * c, [a + b * c, (a + b) * c + c, a * c + b], `Brackets first: ${a + b}, then × ${c}.`); },
      () => { const a = ri(2, 5); return mq(`${a}³ (${a} cubed)`, a * a * a, [a * 3, a * a, a * a * a + a], `${a} × ${a} × ${a}.`); },
      () => { const a = ri(2, 9), b = ri(2, 9); return mq(`−${a} − ${b}`, neg(-(a + b)), [neg(b - a) , String(a + b), neg(-(a + b) + 1)], `Going down from −${a} by ${b} more.`); },
      () => { const x = [ri(2, 10), ri(2, 10)], t = ri(2, 10) * 3, z = t - x[0] - x[1]; if (z < 1) return null; return mq(`Mean of ${x[0]}, ${x[1]} and ${z}`, t / 3, near(t / 3, [-1, 1, 2, t - t / 3]), `Add them (${t}) and share by 3.`); },
      () => { const n = pick([40, 80, 120, 60]), p = pick([10, 25, 50]); return mq(`${n} increased by ${p}%`, n + n * p / 100, [n * p / 100, n + p, n + n * p / 100 + 10], `${p}% of ${n} is ${n * p / 100}. Add it on.`); }
    ]
  };

  // subjects: maths lives here; English and HASS add theirs from ftg-english.js and ftg-hass.js
  const SUBJ = { maths: { name: "Maths", gen: GEN, key: KEY, icon: "🧠" } };
  function register(id, def) { SUBJ[id] = Object.assign({ key: "ftg." + id, icon: "📚" }, def); }
  function load(key) { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function save(key, s) { try { localStorage.setItem(key, JSON.stringify(s)); } catch (e) {} }

  function create(subject) {
    const SB = SUBJ[subject || "maths"] || SUBJ.maths, G = SB.gen, SKEY = SB.key;
    const genFor = (L) => { for (let l = L; l >= 1; l--) if (G[l] && G[l].length) return G[l]; for (let l = L; l <= 12; l++) if (G[l] && G[l].length) return G[l]; };
    let S = load(SKEY);
    if (S.rate == null) S = { rate: START, start: START, n: 0, ok: 0 };
    const recent = [];
    let streak = 0;
    const M = {
      subject: SB.name, icon: SB.icon,
      level: () => clamp(Math.floor(S.rate), 1, 12),
      stats: () => ({ n: S.n || 0, ok: S.ok || 0, start: S.start || START }),
      ask(nOpt = 3, L) {
        L = L || M.level();
        if (!arguments[1] && L > 1 && Math.random() < 0.2) L--; // a little review from the level below
        let q = null;
        for (let g = 0; g < 30; g++) {
          const gs = genFor(L), gi = Math.floor(Math.random() * gs.length), c = gs[gi]();
          if (!c) continue;
          c.gen = gi; // which kind of question it is, so Camp Kanga Classroom can name the skill
          q = c; if (!recent.includes(c.q)) break;
        }
        recent.push(q.q); if (recent.length > 12) recent.shift();
        const wr = [...new Set(q.w)].filter((w) => w !== q.a);
        let k = 1; while (wr.length < nOpt - 1 && !isNaN(+q.a) && k < 40) { const v = isNaN(+q.a) ? q.a + "?" : dec(+q.a + k * (k % 2 ? 1 : -1)); k++; if (v !== q.a && !wr.includes(v) && !String(v).startsWith("-")) wr.push(v); }
        q.opts = shuffle([q.a, ...shuffle(wr).slice(0, nOpt - 1)]);
        q.L = L; q.expect = 3000 + q.q.length * 120 + L * 250;
        q.full = SB !== SUBJ.maths ? q.q + " " + q.a : q.q.includes("?") ? q.q.replace("?", q.a) : `${q.q} = ${q.a}`;
        return q;
      },
      answer(q, ok, ms) {
        const n = S.n || 0, place = Math.max(0, 1 - n / 25), k = 0.6 + place, before = M.level();
        const fast = ms != null && ms < q.expect * 0.6, slow = ms != null && ms > q.expect * 1.5;
        if (ok) { streak++; S.rate += 0.25 * k * (fast ? 1.3 : slow ? 0.75 : 1) * (1 + Math.min(streak, 5) * 0.3 * place); }
        else { streak = 0; S.rate -= 1.0 * k; }
        S.rate = clamp(S.rate, 1, MAXR); S.n = n + 1; S.ok = (S.ok || 0) + (ok ? 1 : 0);
        save(SKEY, S);
        const after = M.level();
        return { before, after, up: after > before, down: after < before, fast };
      },
      setStart(lv) { S = { rate: lv, start: lv, n: 0, ok: 0 }; streak = 0; save(SKEY, S); }
    };
    return M;
  }

  /* the "Maths level" screen: shows the level, how it adapts, and lets a teacher pick a starting level */
  function panel(M, onClose) {
    let el = document.getElementById("ftgMathsPanel");
    if (!el) {
      el = document.createElement("div"); el.id = "ftgMathsPanel"; el.className = "overlay";
      el.style.zIndex = 6500; document.body.appendChild(el);
      const st = document.createElement("style");
      st.textContent = "#ftgMathsPanel .card-box{max-width:min(520px,94vw)}#ftgMathsPanel .lvbar{height:16px;border-radius:99px;background:#eef0fb;overflow:hidden;margin:6px 0 4px}#ftgMathsPanel .lvbar b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#4cc9f0,#3d5afe)}#ftgMathsPanel .chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0 6px}#ftgMathsPanel .chips button{width:44px;height:40px;border-radius:12px;border:0;font:700 18px Fredoka,sans-serif;background:#eef0fb;color:#1d2147;cursor:pointer}#ftgMathsPanel .chips button.on{background:#ffc93c;box-shadow:0 3px 0 #d58e12}#ftgMathsPanel .note{font-size:14px;color:#6b7096;font-weight:700;margin:4px 0 12px}";
      document.head.appendChild(st);
    }
    let pickLv = M.stats().start;
    const draw = () => {
      const s = M.stats(), lv = M.level();
      el.innerHTML = `<div class="card-box"><h2>${M.icon || "🧠"} ${M.subject || "Maths"} level ${lv}</h2>
        <div class="lvbar"><b style="width:${(lv / 12) * 100}%"></b></div>
        <p style="margin:0 0 6px">${s.n ? `${Math.round((s.ok / s.n) * 100)}% right from ${s.n} question${s.n === 1 ? "" : "s"}` : "No questions answered yet"}</p>
        <div class="note">Level 1 is about the start of Year 1 and level 12 is beyond Year 6. The level goes up when answers are right (and quick), and down when they're tricky, so most players get about 4 out of 5 right. Your level is shared by Camp Kanga's arcade games on this device.</div>
        <b style="font:700 18px Fredoka,sans-serif">Start again at level</b>
        <div class="chips">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => `<button data-n="${n}" class="${n === pickLv ? "on" : ""}">${n}</button>`).join("")}</div>
        <div class="row"><button class="btn ghost" data-a="set">Start at level ${pickLv}</button><button class="btn gold" data-a="close">Done</button></div></div>`;
      el.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { pickLv = +b.dataset.n; draw(); }));
      el.querySelector('[data-a="set"]').onclick = () => { M.setStart(pickLv); draw(); };
      el.querySelector('[data-a="close"]').onclick = close;
    };
    const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    function close() { el.classList.remove("on"); removeEventListener("keydown", onKey, true); onClose && onClose(); }
    addEventListener("keydown", onKey, true);
    draw(); el.classList.add("on");
  }

  window.FTGMaths = { create, panel, register, gens: (id) => SUBJ[id] && SUBJ[id].gen, levels: 12, start: START, util: { ri, pick, shuffle, mq } };
  // Camp Kanga Classroom (classroom/): while a teacher's session is running, the page around the game picks the subjects
  // and levels and records each answer. On the public site there is no CKClass, so this does nothing.
  try { if (window.parent !== window && window.parent.CKClass) window.parent.CKClass.attach(window.FTGMaths, window); } catch (e) {}
})();
