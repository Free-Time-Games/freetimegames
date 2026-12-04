#!/usr/bin/env node
/*
  Takes a screenshot of every game that doesn't have a thumbnail yet and saves it
  to games/thumbs/<game-name>.jpg. GitHub runs this for you automatically
  (see .github/workflows/thumbnails.yml) every time a game is uploaded.

  Want a different picture? Upload your own image to games/thumbs/ with the same
  name as the game. It is never overwritten. To re-take a screenshot after
  updating a game, delete its old thumbnail and the robot will make a new one.

  Run it yourself:  npm i --no-save playwright && npx playwright install chromium && node scripts/make-thumbs.js
  Options:          --force   re-take every screenshot
*/
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const GAMES = path.join(ROOT, "games");
const THUMBS = path.join(GAMES, "thumbs");
const EXT = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"];
const force = process.argv.includes("--force");
const slugify = (s) => s.toLowerCase().replace(/\.html?$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

fs.mkdirSync(THUMBS, { recursive: true });
const jobs = [];
for (const e of fs.readdirSync(GAMES, { withFileTypes: true })) {
  if (e.name.startsWith(".") || e.name === "thumbs" || e.name === "shots" || e.name === "lib") continue;
  let file, names;
  if (e.isFile() && /\.html?$/i.test(e.name)) { file = path.join(GAMES, e.name); names = [slugify(e.name)]; }
  else if (e.isDirectory()) {
    const idx = ["index.html", "index.htm"].map((n) => path.join(GAMES, e.name, n)).find(fs.existsSync);
    if (!idx) continue;
    if (EXT.some((x) => fs.existsSync(path.join(GAMES, e.name, "thumb" + x)))) continue;
    file = idx; names = [slugify(e.name), e.name];
  } else continue;
  const has = names.some((n) => EXT.some((x) => fs.existsSync(path.join(THUMBS, n + x))));
  const auto = fs.existsSync(path.join(THUMBS, names[0] + ".jpg"));
  if (!has || (force && auto)) jobs.push({ file, out: path.join(THUMBS, names[0] + ".jpg") });
}

(async () => {
  if (!jobs.length) { console.log("✔ Every game already has a thumbnail."); return; }
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  for (const j of jobs) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 4 / 3 });
    try {
      // Games hosted on their own website (arcade:url) are screenshotted from that site
      const html = fs.readFileSync(j.file, "utf8");
      const ext = (html.match(/<meta[^>]+name=["']arcade:url["'][^>]*content=["']([^"']+)["']/i) || [])[1];
      await page.goto(ext || pathToFileURL(j.file).href, { waitUntil: "load", timeout: 30000 });
      await page.waitForTimeout(ext ? 5000 : 2500); // let intros and animations settle
      await page.screenshot({ path: j.out, type: "jpeg", quality: 82 });
      console.log("📸 " + path.relative(ROOT, j.out));
    } catch (err) {
      console.log("⚠ Could not screenshot " + path.relative(ROOT, j.file) + ": " + err.message);
    }
    await page.close();
  }
  await browser.close();
})();
