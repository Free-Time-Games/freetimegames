# GameTile

The building block of every row and grid: art first, no box. A 16:9 picture with rounded corners, then the game name and its genres underneath.

**Markup:** `a.tile > span.art (img | span.fb) + span.t-title + span.t-meta`. Optional inside `.art`: `img.peek` (a second screenshot that fades in on hover), `.badge`, `.ext`, `.mp`, `.play-hint`.

- Art: `radius-md`, `shadow-tile`, `panel` behind it while loading; screenshots crop at `center 35%`.
- Hover/focus: the art lifts 6px, gains `shadow-tile-hover` (a 3px gold ring), the image zooms 6% and the gold "Play" hint slides up from the bottom left. Hover a tile in the preview to see it.
- No screenshot yet (third tile)? Use `span.fb` with `--c` set to the game's first genre colour and the name in Fredoka 700 on it.
- Title in `tile-title` (`tile-title-lg` in a `.row.big`); meta in `meta`, `muted`, written "Genre and Genre".
- Rows show 4 tiles (3 under 1100px, 72% width under 860px); Big adventures rows show 2. Gutter `gutter`.
