#!/usr/bin/env node
/*
  Makes small, fast-loading copies of the game thumbnails and screenshots for the game tiles
  (the full-size pictures are still used for the big banner and the screenshot viewer).

  games/thumbs/tunnel-dash.jpg  ->  games/thumbs/small/tunnel-dash.<code>.webp
  games/shots/tunnel-dash-1.jpg ->  games/shots/small/tunnel-dash-1.<code>.webp

  <code> is worked out from the picture itself, so if you replace a picture, a new small copy is
  made and the old one is removed. GitHub runs this for you (see .github/workflows/thumbnails.yml).
  The site works without the small copies too; it just loads the big pictures instead.

  Run it yourself:  npm i --no-save sharp && node scripts/make-small-images.js
*/
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const sharp = require("sharp");

const ROOT = path.join(__dirname, "..");
const EXT = [".png", ".jpg", ".jpeg", ".webp", ".gif"];
const WIDTH = 480;

(async () => {
  let made = 0, removed = 0;
  for (const dirName of ["games/thumbs", "games/shots"]) {
    const dir = path.join(ROOT, dirName), small = path.join(dir, "small");
    if (!fs.existsSync(dir)) continue;
    fs.mkdirSync(small, { recursive: true });
    const keep = new Set();
    for (const f of fs.readdirSync(dir)) {
      const src = path.join(dir, f);
      if (!fs.statSync(src).isFile() || !EXT.includes(path.extname(f).toLowerCase())) continue;
      const code = crypto.createHash("md5").update(fs.readFileSync(src)).digest("hex").slice(0, 8);
      const out = `${path.parse(f).name}.${code}.webp`;
      keep.add(out);
      if (fs.existsSync(path.join(small, out))) continue;
      await sharp(src).resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 74 }).toFile(path.join(small, out));
      made++;
    }
    for (const f of fs.readdirSync(small)) if (!keep.has(f)) { fs.unlinkSync(path.join(small, f)); removed++; }
  }
  console.log(`Small pictures: ${made} made, ${removed} old ones removed.`);
})();
