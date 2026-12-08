#!/usr/bin/env node
/*
  Builds games.json (the catalogue) and sitemap.xml by scanning the /games folder.
  Runs automatically on Netlify every time a game is added. No packages needed.

  A game can be either:
    games/my-game.html               (single file — most Claude games)
    games/my-game/index.html         (a folder, if the game has images/sounds)

  Optional thumbnail:  games/thumbs/my-game.png  (or .jpg / .webp / .gif)
                       or games/my-game/thumb.png for folder games

  Optional info tags inside the game's <head> (see README):
    <meta name="arcade:title"       content="Times Table Blaster">
    <meta name="arcade:description" content="Blast asteroids by solving times tables.">
    <meta name="arcade:genre"       content="Action, Arcade">   (game type kids see: Action, Arcade, Puzzle, Strategy, Racing, Physics, Adventure, Board & Card, Party)
    <meta name="arcade:subject"     content="Maths">            (comma-separate for several; shown to teachers)
    <meta name="arcade:years"       content="3-6">              (e.g. 3-4, 5, PP-2)
    <meta name="arcade:learn"       content="Recall of multiplication facts to 10×10">
    <meta name="arcade:emoji"       content="🚀">
    <meta name="arcade:author"      content="Mr J">
    <meta name="arcade:tags"        content="multiplication, speed">
    <meta name="arcade:added"       content="2026-11-23">
    <meta name="arcade:featured"    content="true">             (shows it in the big Featured carousel)
    <meta name="arcade:hidden"      content="true">             (keeps a draft off the site)

  Games that live on their own website (e.g. PSRoyale) — add a small .html file with:
    <meta name="arcade:url"         content="https://psroyale.com">
    <meta name="arcade:embed"       content="true">             (optional: play inside the page instead of a new tab)
    <meta name="arcade:purchases"   content="true">             (shows "Has in-game purchases" so parents know)
*/
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const GAMES = path.join(ROOT, "games");
const THUMB_EXT = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"];

const cfgText = fs.readFileSync(path.join(ROOT, "site.config.js"), "utf8");
const siteUrl = (process.env.URL || (cfgText.match(/siteUrl:\s*"([^"]+)"/) || [])[1] || "").replace(/\/$/, "");
const knownSubjects = [...cfgText.matchAll(/^\s*"([^"]+)":\s*\{\s*color/gm)].map((m) => m[1]);
const knownGenres = knownSubjects; // same matching (fixes capitalisation), genres and subjects are both listed in site.config.js

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
function meta(html, name) {
  // Handles content="it's" and content='say "hi"' (the closing quote must match the opening one)
  const re1 = new RegExp(`<meta[^>]+name=["']${name}["'][^>]*content=(["'])([\\s\\S]*?)\\1`, "i");
  const re2 = new RegExp(`<meta[^>]+content=(["'])([\\s\\S]*?)\\1[^>]*name=["']${name}["']`, "i");
  const m = html.match(re1) || html.match(re2);
  return m ? decode(m[2]) : "";
}
const prettify = (slug) => slug.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const slugify = (s) => s.toLowerCase().replace(/\.html?$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function parseYears(str) {
  if (!str) return [];
  const norm = str.replace(/pre-?primary|kindy|kindergarten|foundation|prep|\bpp\b|\bk\b|\bp\b|\bf\b/gi, "0").replace(/years?/gi, "");
  const out = new Set();
  for (const part of norm.split(/[,/&]|\band\b/)) {
    const r = part.match(/(\d+)\s*[-–—to]+\s*(\d+)/);
    if (r) for (let y = +r[1]; y <= +r[2]; y++) out.add(y);
    else { const n = part.match(/\d+/); if (n) out.add(+n[0]); }
  }
  return [...out].filter((y) => y >= 0 && y <= 12).sort((a, b) => a - b);
}
function yearLabel(list) {
  if (!list.length) return "";
  const n = (y) => (y === 0 ? "PP" : String(y));
  const contiguous = list.every((y, i) => i === 0 || y === list[i - 1] + 1);
  if (list.length === 1) return n(list[0]);
  return contiguous ? `${n(list[0])}–${n(list[list.length - 1])}` : list.map(n).join(", ");
}
function addedDate(file, html) {
  const m = meta(html, "arcade:added");
  if (m && !isNaN(Date.parse(m))) return new Date(m).toISOString().slice(0, 10);
  try {
    const out = execSync(`git log --diff-filter=A --follow --format=%aI -- "${file}"`, { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] })
      .toString().trim().split("\n").pop();
    if (out) return out.slice(0, 10);
  } catch (e) {}
  return fs.statSync(file).mtime.toISOString().slice(0, 10);
}
function findThumb(slug, folder) {
  const cands = [];
  for (const ext of THUMB_EXT) {
    if (folder) cands.push(path.join(GAMES, folder, "thumb" + ext));
    cands.push(path.join(GAMES, "thumbs", slug + ext));
    if (folder) cands.push(path.join(GAMES, "thumbs", folder + ext));
  }
  const hit = cands.find((p) => fs.existsSync(p));
  return hit ? path.relative(ROOT, hit).split(path.sep).map(encodeURIComponent).join("/") : "";
}

// Small copies made by scripts/make-small-images.js: games/thumbs/small/<name>.<code>.webp, where <code>
// comes from the picture itself, so a replaced picture never shows an old small copy.
const crypto = require("crypto");
function smallOf(rel) {
  if (!rel) return "";
  const file = path.join(ROOT, ...rel.split("/").map(decodeURIComponent));
  if (!fs.existsSync(file)) return "";
  const code = crypto.createHash("md5").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
  const dir = path.dirname(file), small = path.join(dir, "small", `${path.parse(file).name}.${code}.webp`);
  return fs.existsSync(small) ? path.relative(ROOT, small).split(path.sep).map(encodeURIComponent).join("/") : "";
}

// Gameplay screenshots: games/shots/<game-name>-1.jpg, -2.jpg ... (shown in the big banner and on the game's page)
function findShots(slug) {
  const dir = path.join(GAMES, "shots");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.startsWith(slug + "-") && /^\d+$/.test(path.parse(f).name.slice(slug.length + 1)) && THUMB_EXT.includes(path.extname(f).toLowerCase()))
    .sort((a, b) => parseInt(a.slice(slug.length + 1)) - parseInt(b.slice(slug.length + 1)))
    .map((f) => "games/shots/" + encodeURIComponent(f));
}

const games = [];
const warnings = [];
for (const entry of fs.readdirSync(GAMES, { withFileTypes: true })) {
  if (entry.name.startsWith(".") || entry.name === "thumbs" || entry.name === "shots" || entry.name === "lib") continue;
  let file, folder = null, urlPath;
  if (entry.isFile() && /\.html?$/i.test(entry.name)) {
    file = path.join(GAMES, entry.name);
    urlPath = "games/" + encodeURIComponent(entry.name);
  } else if (entry.isDirectory()) {
    const idx = ["index.html", "index.htm"].map((n) => path.join(GAMES, entry.name, n)).find((p) => fs.existsSync(p));
    if (!idx) continue;
    file = idx; folder = entry.name;
    urlPath = "games/" + encodeURIComponent(entry.name) + "/" + path.basename(idx);
  } else continue;

  const html = fs.readFileSync(file, "utf8");
  // Folder games can keep their card details in games/<folder>/arcade.json instead of <meta> tags,
  // so the game's own index.html can be replaced with a new version without losing them.
  let side = {};
  const sidePath = folder && path.join(GAMES, folder, "arcade.json");
  if (sidePath && fs.existsSync(sidePath)) {
    try { side = JSON.parse(fs.readFileSync(sidePath, "utf8")); } catch (e) { warnings.push(`${entry.name}/arcade.json isn't valid JSON, ignored (${e.message})`); }
  }
  const m = (name) => meta(html, name) || (() => { const v = side[name.replace(/^arcade:/, "")]; return v == null ? "" : Array.isArray(v) ? v.join(", ") : String(v); })();
  if (/^(true|yes|1)$/i.test(m("arcade:hidden"))) { console.log(`  · hidden: ${entry.name}`); continue; }
  const slug = slugify(folder || entry.name);
  const docTitle = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  const subjects = (m("arcade:subject") || "Other").split(",").map((s) => s.trim()).filter(Boolean)
    .map((s) => knownSubjects.find((k) => k.toLowerCase() === s.toLowerCase()) || s);
  const yearList = parseYears(m("arcade:years"));
  const genres = (m("arcade:genre") || "Arcade").split(",").map((s) => s.trim()).filter(Boolean)
    .map((s) => knownGenres.find((k) => k.toLowerCase() === s.toLowerCase()) || s);

  const g = {
    slug,
    title: m("arcade:title") || docTitle || prettify(slug),
    description: m("arcade:description") || meta(html, "description") || "A learning game made by a classroom teacher.",
    genres,
    subjects,
    years: yearLabel(yearList),
    yearList,
    learn: m("arcade:learn"),
    emoji: m("arcade:emoji"),
    author: m("arcade:author"),
    tags: m("arcade:tags").split(",").map((s) => s.trim()).filter(Boolean),
    thumb: findThumb(slug, folder),
    shots: findShots(slug),
    path: urlPath,
    added: addedDate(file, html),
    featured: /^(true|yes|1)$/i.test(m("arcade:featured")),
    purchases: /^(true|yes|1)$/i.test(m("arcade:purchases"))
  };
  // folder games can list bits of their own page to hide when played on the site (e.g. teacher settings)
  if (Array.isArray(side.hideOnSite) && side.hideOnSite.length) g.hide = side.hideOnSite;
  if (side.siteCss) g.css = String(side.siteCss);                  // small layout fixes applied when played on the site
  if (side.needsKeyboard || /^(true|yes|1)$/i.test(meta(html, "arcade:keyboard"))) g.keyboard = true; // shows a note on phones and tablets
  const extUrl = m("arcade:url");
  if (extUrl) {
    try {
      const u = new URL(extUrl);
      if (!/^https?:$/.test(u.protocol)) throw new Error("not a web address");
      g.path = u.href;
      g.external = true;
      g.host = u.hostname.replace(/^www\./, "");
      g.embed = /^(true|yes|1)$/i.test(m("arcade:embed"));
    } catch (e) { warnings.push(`${entry.name}: arcade:url "${extUrl}" isn't a valid web address, skipped`); continue; }
  }
  if (!m("arcade:subject") || !yearList.length) warnings.push(`${entry.name}: missing arcade:subject or arcade:years tag (still published)`);
  if (games.some((x) => x.slug === slug)) { warnings.push(`${entry.name}: duplicate name "${slug}", skipped`); continue; }
  games.push(g);
}

games.sort((a, b) => b.added.localeCompare(a.added) || a.title.localeCompare(b.title));
for (const g of games) {
  const ts = smallOf(g.thumb); if (ts) g.thumbSmall = ts;
  const ss = (g.shots || []).map(smallOf); if (ss.length && ss.every(Boolean)) g.shotsSmall = ss;
}
/* Version shown at the bottom of every page: v1.<number of commits>, so it goes up with every push.
   .githooks/pre-push prints the same number when you push, so you can check the live site has caught up. */
function siteVersion() {
  const git = (cmd) => execSync(cmd, { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  try {
    // Netlify may check out only the latest commit; fetch the history so the count is right
    if (git("git rev-parse --is-shallow-repository") === "true") { try { git("git fetch --unshallow --quiet"); } catch (e) {} }
    const shallow = git("git rev-parse --is-shallow-repository") === "true";
    return { number: shallow ? "" : "v1." + git("git rev-list --count HEAD"), commit: git("git rev-parse --short HEAD") };
  } catch (e) {
    return { number: "", commit: (process.env.COMMIT_REF || "").slice(0, 7) };
  }
}
const version = Object.assign(siteVersion(), { built: new Date().toISOString() });
const catalogue = { generated: version.built, version, count: games.length, games };
fs.writeFileSync(path.join(ROOT, "games.json"), JSON.stringify(catalogue, null, 2));
// Social share previews need a full web address for the picture, so fill it in from the site's URL.
if (siteUrl && !/your-site/.test(siteUrl)) for (const f of ["index.html", "about.html", "teachers.html", "privacy.html", "play.html", "404.html"]) {
  const p = path.join(ROOT, f); if (!fs.existsSync(p)) continue;
  const html = fs.readFileSync(p, "utf8"), out = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${siteUrl}/assets/og-image.jpg$2`);
  if (out !== html) fs.writeFileSync(p, out);
}
// Same list as a script, so the site also works when opened straight from a folder (file://)
fs.writeFileSync(path.join(ROOT, "games.js"), "window.FTG_GAMES = " + JSON.stringify(catalogue) + ";\n");

if (siteUrl) {
  const urls = ["", "about.html", "teachers.html", "privacy.html"].map((p) => `${siteUrl}/${p}`)
    .concat(games.map((g) => `${siteUrl}/play.html?g=${encodeURIComponent(g.slug)}`));
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u.replace(/&/g, "&amp;")}</loc></url>`).join("\n")}\n</urlset>\n`);
  fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
}

console.log(`✔ Site version ${version.number || "(unknown)"} (${version.commit})`);
console.log(`✔ Built catalogue with ${games.length} game(s):`);
games.forEach((g) => console.log(`  - ${g.title}  [${g.genres.join(", ")} | ${g.subjects.join(", ")}${g.years ? " · Years " + g.years : ""}]`));
if (warnings.length) { console.log("\n⚠ Notes:"); warnings.forEach((w) => console.log("  - " + w)); }
