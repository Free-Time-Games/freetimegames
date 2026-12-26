# The art studio

Everything in `games/art/` was made here: the title pictures, 3D logos, animals, scenery, tiles and icons in 23 of the original games. Word Wilds, Camp Prankster, Possum Snack and Bobtail Burrows keep their first look on purpose. The code for the unused art of those four is still here (`wilds.js`, `prank.js`, `campmap.js`, `burrows.js`, `burrows2.js`), but nothing on the site uses it. Nothing was downloaded. The website never loads this folder (Netlify hides `/scripts/`).

## How it works

1. A model is sculpted in code from simple shapes that melt together (`sdf.js`), or built from the kit in `models.js` and `nature.js`.
2. `studio.js` lights it like a small photo studio and takes 40 to 100 slightly different photos, then blends them. That gives the soft shadows and smooth edges.
3. The result is saved as a WebP picture in `games/art/<game>/`.

## Making a picture again

You need Google Chrome and [uv](https://docs.astral.sh/uv/). From the main folder:

```
uv run --no-project --python 3.13 --with playwright --with pillow python scripts/art/render.py "number-snake/*"
uv run --no-project --python 3.13 --with playwright --with pillow python scripts/art/render.py --list
```

The second line lists every picture. Add `--draft --out somefolder` for a quick, grainy test that leaves the real pictures alone. The names come from the `view(...)` and `job(...)` lines in each file. Most files are named after what they make: `quiz.js`, `prank.js`, `burrows.js`, `wilds.js`, `derby.js`, `ute.js`, `keys.js` (title pictures).

## What the games use

| File | What it does |
|---|---|
| `games/lib/ftg-ui2.css` | The look of the menus, buttons and cards in the single-file games. A game turns it on with `theme: { key, logo3d, ... }`. Games without a `key` keep the older look. |
| `games/lib/ftg-cine.css` | The same look for the big folder games. |
| `games/lib/ftg-look.js` | Better light, shadows, sky and water for the live 3D games. It turns itself down on slow computers. |
| `games/lib/ftg-icons.js` | Swaps emoji for the clay icons. Add `data-noicon` to anything that should keep its emoji. |
| `look.css`, `look.js` in a game's folder | That game's own colours and pictures. |

Colours that change in play, such as a car's paint, are drawn in bright pink (`#ff00f0`) and recoloured by the game.

If a picture doesn't load, most games fall back to their old drawings, so they can still be played.

## Home page pictures

The covers in `games/thumbs/` are each game's title picture with its logo. The screenshots in `games/shots/` are from real play.
