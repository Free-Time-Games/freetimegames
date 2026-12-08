/* Shared code for every page: header, subject strip, footer, classroom mode, ads, game data */
(function () {
  const S = window.SITE;

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const params = new URLSearchParams(location.search);
  const subjectInfo = (name) => S.subjects[name] || S.subjects["Other"] || { color: "#6b7096" };
  const isNew = (g) => g.added && Date.now() - new Date(g.added).getTime() < 1000 * 60 * 60 * 24 * 30;
  const fmtDate = (d) => { try { return new Date(d).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; } };

  /* ---------- subject icons (simple line drawings) ---------- */
  const ICONS = {
    "Maths": '<path d="M7 3v8M3 7h8M14 7h7M4 15l6 6M10 15l-6 6M14 18h7"/><circle cx="17.5" cy="14.6" r=".6"/><circle cx="17.5" cy="21.4" r=".6"/>',
    "English": '<path d="M3 20 9 4l6 16M5.4 14h7.2M17 11v9M17 14.5c0-2 1.3-3.2 3-3.2"/>',
    "Science": '<path d="M9 3h6M10 3v6.5L4.6 18.6A2 2 0 0 0 6.3 21.5h11.4a2 2 0 0 0 1.7-2.9L14 9.5V3M7 15h10"/>',
    "Digital Tech": '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    "HASS": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    "Health & PE": '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.5 5.5c3 2.5 3 10.5 0 13M18.5 5.5c-3 2.5-3 10.5 0 13"/>',
    "The Arts": '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.2-1-1.6-1-2.6 0-1 .9-1.6 2-1.6h2.2A3.8 3.8 0 0 0 21 11c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r=".8"/><circle cx="10.5" cy="7" r=".8"/><circle cx="15" cy="7.5" r=".8"/>',
    "Brain Breaks": '<path d="M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z"/>',
    "Other": '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11.5" r=".7"/><circle cx="18" cy="13.5" r=".7"/>'
  };
  const GICONS = {
    "Action": '<path d="M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z"/>',
    "Arcade": '<rect x="3" y="14" width="18" height="7" rx="2.5"/><path d="M12 14V8"/><circle cx="12" cy="5.5" r="2.7"/><circle cx="17" cy="17.5" r=".8"/>',
    "Puzzle": '<path d="M4 8h4a2.2 2.2 0 1 1 4 0h4v4a2.2 2.2 0 1 1 0 4v4h-4a2.2 2.2 0 1 0-4 0H4z"/>',
    "Strategy": '<path d="M7 21h10M8 21l1.3-6h5.4L16 21M9.5 15c-1.5-1.6-1.5-4 0-5.2L12 8l2.5 1.8c1.5 1.2 1.5 3.6 0 5.2M12 8V5M10.5 4h3"/>',
    "Racing": '<path d="M5 21V4M5 4h13l-2.5 4L18 12H5"/><path d="M9 4v8M13 4v8" stroke-width="1.6"/>',
    "Physics": '<circle cx="18" cy="17" r="3"/><path d="M3 19c2-9 7-13 11-12" stroke-dasharray="2 3"/><path d="M3 21h18"/>',
    "Adventure": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    "Board & Card": '<rect x="3.5" y="5" width="10" height="14" rx="2" transform="rotate(-10 8.5 12)"/><rect x="10.5" y="4" width="10" height="14" rx="2" transform="rotate(8 15.5 11)"/>',
    "Party": '<path d="M4 20 9 7l8 8z"/><path d="M13 4.5c.5 1.2 0 2.4-1 3M19.5 11c-1.2-.5-2.4 0-3 1M17 4l.5 2M20 7l-2 .5"/>'
  };
  const genreInfo = (name) => (S.genres && S.genres[name]) || { color: "#6b7096" };
  const genreIcon = (g) => `<span class="ico" style="--c:${genreInfo(g).color}"><svg viewBox="0 0 24 24" aria-hidden="true">${GICONS[g] || ICONS.Other}</svg></span>`;
  const icon = (subject) => `<span class="ico" style="--c:${subjectInfo(subject).color}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[subject] || ICONS.Other}</svg></span>`;

  /* ---------- classroom mode (no ads, set via ?classroom=1) ---------- */
  if (params.get("classroom") === "1") store.set("ftg-classroom", "1");
  if (params.get("classroom") === "0") store.del("ftg-classroom");
  const classroom = store.get("ftg-classroom") === "1";
  if (classroom) document.documentElement.classList.add("classroom");

  /* ---------- logo: the Camp Kanga mascot badge ---------- */
  const mf = document.querySelector('link[rel="manifest"]'), root = mf && mf.getAttribute("href").startsWith("/") ? "/" : "";
  const logo = `<img class="brand-mark" src="${root}assets/logo-icon-160.webp" alt="" width="44" height="44">`;
  const wordmark = (() => {
    // the last word of the name gets one colour per letter (Camp Kanga → "Kanga" in rainbow letters)
    const m = S.name.match(/^(.*\s)?(\S+)$/);
    if (!m) return esc(S.name);
    return `${esc(m[1] || "")}${m[2].split("").map((ch, i) => `<span class="g${(i % 5) + 1}">${esc(ch)}</span>`).join("")}`;
  })();
  const brandHTML = `<a class="brand" href="index.html" aria-label="${esc(S.name)} home">${logo}<span class="wordmark">${wordmark}</span></a>`;

  /* ---------- header ---------- */
  const here = location.pathname.split("/").pop() || "index.html";
  const nav = [["index.html", "Games", ""], ["teachers.html", "For teachers", ""], ["about.html", "About", "hide-md"]];
  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `<a class="skip" href="#main">Skip to content</a><div class="wrap">${brandHTML}
      <form class="hsearch" role="search" action="index.html#all">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.6" cy="6.6" r="4.6" fill="none" stroke="#eef0ff" stroke-width="2"/><path d="M10.2 10.2l3.8 3.8" stroke="#eef0ff" stroke-width="2.2" stroke-linecap="round"/></svg>
        <label class="sr-only" for="hq">Search games</label>
        <input id="hq" name="q" type="search" placeholder="Search games" autocomplete="off" value="${esc(params.get("q") || "")}">
      </form>
      <nav class="nav" aria-label="Main">${nav.map(([href, label, cls]) =>
        `<a class="${cls}" href="${href}" ${here === href || (here === "play.html" && href === "index.html") ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
      <a class="class-pill" href="teachers.html" title="Classroom mode hides all ads on this device"><span class="dot"></span>${classroom ? "Classroom<span class=\"long\"> mode</span> on" : "Classroom<span class=\"long\"> mode</span>"}</a>
    </div>`;
  }

  /* ---------- subject strip ---------- */
  function renderSubjectStrip(el, games) {
    if (!el) return;
    const active = params.get("subject");
    const subs = Object.keys(S.subjects).filter((s) => games.some((g) => g.subjects.includes(s)));
    el.className = "subject-strip";
    el.innerHTML = `<div class="wrap" role="navigation" aria-label="Subjects">
      <a class="subj-btn" style="--c:#16194a" href="index.html#all" ${!active && (here === "index.html" || here === "") ? 'aria-current="true"' : ""}>${icon("Other").replace(/--c:[^"]+/, "--c:#16194a")}All games</a>
      ${subs.map((s) => `<a class="subj-btn" style="--c:${subjectInfo(s).color}" href="index.html?subject=${encodeURIComponent(s)}#all" ${active === s ? 'aria-current="true"' : ""}>${icon(s)}${esc(s)}</a>`).join("")}
    </div>`;
  }

  /* ---------- footer ---------- */
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `<div class="wrap">
      <div>${brandHTML}<p>Free learning games made by ${esc(S.makers.charAt(0).toLowerCase() + S.makers.slice(1))}. No logins, no downloads.</p></div>
      <nav class="links" aria-label="Footer"><a href="index.html">Games</a><a href="teachers.html">For teachers</a><a href="about.html">About</a><a href="privacy.html">Privacy</a>${S.contactEmail && !/example\.com$/i.test(S.contactEmail) ? `<a href="mailto:${esc(S.contactEmail)}">Contact us</a>` : ""}</nav>
    </div>`;
    // version stamped by scripts/build.js on every deploy, so you can check a push has gone live
    const v = window.FTG_GAMES && window.FTG_GAMES.version;
    if (v && (v.number || v.commit)) {
      const when = v.built ? new Date(v.built).toLocaleString("en-AU", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "";
      footer.insertAdjacentHTML("beforeend", `<div class="wrap version" title="Commit ${esc(v.commit || "")}">${esc([v.number, v.commit, when && "updated " + when].filter(Boolean).join(" · "))}</div>`);
    }
  }
  document.title = document.title.replace("{site}", S.name);
  // pages served from deeper paths (like the 404 page) need links that start from the site root
  if (root === "/") for (const el of document.querySelectorAll("#site-header a[href], #site-footer a[href]")) { const h = el.getAttribute("href"); if (!/^([a-z]+:|\/|#)/i.test(h)) el.setAttribute("href", "/" + h); }

  /* ---------- ads ---------- */
  function renderAd(slotEl, slotId) {
    if (!slotEl || !S.ads.enabled || classroom || !slotId) return;
    slotEl.innerHTML = `<div class="ad-label">Advertisement</div>
      <ins class="adsbygoogle" style="display:block" data-ad-client="${esc(S.ads.client)}" data-ad-slot="${esc(slotId)}"
        data-ad-format="auto" data-full-width-responsive="true" ${S.ads.childDirected ? 'data-tag-for-age-treatment="1"' : ""}></ins>`;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }
  if (S.ads.enabled && !classroom) {
    document.documentElement.classList.add("ads-on");
    const s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(S.ads.client);
    document.head.appendChild(s);
  }

  /* ---------- game data ---------- */
  /* Site settings chosen on the admin page (featured games and their order, hidden games) live in
     Supabase. If Supabase can't be reached quickly, the last settings this browser saw are used. */
  const hidden = new Set();
  const domReady = () => new Promise((r) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", r, { once: true }) : r()));
  function loadSettings() {
    let cached = null; try { cached = JSON.parse(localStorage.getItem("ftg.site") || "null"); } catch (e) {}
    const N = window.FTG_NET || {};
    if (!N.supabaseUrl || !N.supabaseKey || !/^https?:$/.test(location.protocol)) return Promise.resolve(cached);
    const ctl = window.AbortController ? new AbortController() : null, t = setTimeout(() => ctl && ctl.abort(), 1500);
    return fetch(N.supabaseUrl.replace(/\/$/, "") + "/rest/v1/ftg_settings?key=eq.site&select=value", { headers: { apikey: N.supabaseKey, Authorization: "Bearer " + N.supabaseKey }, cache: "no-store", signal: ctl ? ctl.signal : undefined })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows) => { const v = rows && rows[0] ? rows[0].value : null; try { localStorage.setItem("ftg.site", JSON.stringify(v)); } catch (e) {} return v; })
      .catch(() => cached)
      .finally(() => clearTimeout(t));
  }
  function applySettings(games, st) {
    hidden.clear(); if (st && Array.isArray(st.hidden)) st.hidden.forEach((s) => hidden.add(s));
    const list = games.filter((g) => !hidden.has(g.slug));
    if (st && Array.isArray(st.featured)) list.forEach((g) => { const i = st.featured.indexOf(g.slug); g.featured = i >= 0; g.featuredRank = i >= 0 ? i : null; });
    return list;
  }
  let gamesPromise;
  function loadGames() {
    const raw = window.FTG_GAMES ? Promise.resolve(window.FTG_GAMES.games || [])
      : fetch("games.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : { games: [] })).then((d) => d.games || []).catch(() => []);
    gamesPromise ||= Promise.all([raw, domReady().then(loadSettings)]).then(([games, st]) => applySettings(games, st));
    return gamesPromise;
  }

  /* ---------- recently played (kept on this device only) ---------- */
  const recent = {
    list() { try { return JSON.parse(store.get("ftg.recent") || "[]").filter((r) => r && r.s); } catch (e) { return []; } },
    add(slug) { const l = recent.list().filter((r) => r.s !== slug); l.unshift({ s: slug, t: Date.now() }); store.set("ftg.recent", JSON.stringify(l.slice(0, 12))); }
  };
  const realEmail = () => S.contactEmail && !/example\.com$/i.test(S.contactEmail);

  /* ---------- reusable bits ---------- */
  const playUrl = (g) => "play.html?g=" + encodeURIComponent(g.slug);
  const genresOf = (g) => (g.genres && g.genres.length ? g.genres : ["Arcade"]);
  const colorOf = (g) => genreInfo(genresOf(g)[0]).color;
  const yearsText = (g) => (!g.years ? "All ages" : g.years.startsWith("PP") ? `Pre-primary to Year ${g.years.split("–")[1] || ""}`.replace(/ to Year $/, "") : `Years ${g.years}`);
  const tagList = (g, n = 6) => [...g.subjects, ...(g.tags || [])].slice(0, n);
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15c0 .8.9 1.3 1.6.8l11-7.5c.6-.4.6-1.2 0-1.6l-11-7.5C7.9 3.2 7 3.7 7 4.5z"/></svg>';
  const subjectLabel = (g) => (g.subjects.length >= 4 ? "All subjects" : g.subjects.slice(0, 2).join(" and "));
  // small copies (made by scripts/make-small-images.js) keep the game tiles quick to load
  const smallThumb = (g) => g.thumbSmall || g.thumb;
  const smallShot = (g, k) => (g.shotsSmall && g.shotsSmall[k]) || (g.shots && g.shots[k]);
  function art(g) {
    return g.thumb
      ? `<img src="${esc(smallThumb(g))}" alt="" loading="lazy" decoding="async" width="480" height="270">`
      : `<span class="fb" style="--c:${colorOf(g)}"><b>${esc(g.title)}</b></span>`;
  }
  const mpBadge = (g) => ((g.tags || []).includes("online multiplayer") ? '<span class="mp">2-player online</span>' : (g.tags || []).includes("class race") ? '<span class="mp">Class race</span>' : (g.tags || []).includes("play online") ? '<span class="mp">Play online</span>' : "");
  function thumb(g) { return `<span class="art" style="--c:${colorOf(g)}">${art(g)}</span>`; }
  function tileHTML(g) {
    return `<a class="tile" href="${playUrl(g)}">
      <span class="art" style="--c:${colorOf(g)}">${isNew(g) ? '<span class="badge">New</span>' : ""}${g.external ? `<span class="ext">Plays on ${esc(g.host)}</span>` : ""}${art(g)}${g.shots && g.shots.length ? `<img class="peek" src="${esc(smallShot(g, 0))}" alt="" loading="lazy" decoding="async" width="480" height="270">` : ""}${mpBadge(g)}<span class="play-hint">${playIcon}Play</span></span>
      <span class="t-title">${esc(g.title)}</span>
      <span class="t-meta">${esc(genresOf(g).slice(0, 2).join(" and "))}</span>
    </a>`;
  }
  function chipsHTML(g) {
    return genresOf(g).map((s) => `<span class="chip-s" style="--c:${genreInfo(s).color}">${esc(s)}</span>`).join("") +
      `<span class="chip-s plain">${esc(yearsText(g))}</span>`;
  }

  window.Arcade = { S, esc, store, params, hidden, smallThumb, smallShot, recent, realEmail, subjectInfo, icon, genreInfo, genreIcon, genresOf, loadGames, tileHTML, thumb, art, chipsHTML, playIcon, subjectLabel, playUrl, colorOf, yearsText, tagList, isNew, fmtDate, renderAd, classroom };
})();
