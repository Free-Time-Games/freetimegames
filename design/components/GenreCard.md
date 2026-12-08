# GenreCard

The colourful "Game types" keys on the home page: one per genre, each filling a 20px-radius card with its genre colour and a big ghost icon bleeding off the top right.

**Markup:** `a.genre[style="--c:var(--genre-…)"] > span.ico > svg` + `b` (name) + `small` ("9 games").

- Fill is a 160deg sheen of the genre colour: 8% white at the top, pure in the middle, 30% black at the base, with `shadow-genre`'s darker bottom lip.
- The icon disc is 92px of white at 18%, set 14px past the right edge and 12px above the top, glyph 46px.
- Hover tilts the card up 3px and -1deg; press drops it 1px. It should feel like a toy, not a tile.
- Names are white `genre-label` with a 2px shadow. On Arcade, Strategy, Physics, Adventure and Party that white falls under 3:1: see the genre tokens' notes before reusing the pairing for anything smaller.
- Grid of `minmax(124px,1fr)` at `gap-sm`; a scroll strip of 140px cards under 860px. Order: Action, Arcade, Puzzle, Strategy, Racing, Physics, Adventure, Board & Card, Party.
