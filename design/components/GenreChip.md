# GenreChip

Small tinted labels above a hero title or game title: each game's genres, then its year band.

**Markup:** `span.chip-s` with `style="--c:var(--genre-…)"`; `.chip-s.plain` for the year band.

- The chip mixes its genre colour itself: 22% fill, a 40% border and the label at 55% colour + 45% white, so every genre stays legible on night. Pass only `--c`.
- 13px/800, `radius-pill`, 4×11px padding. Genres first in the game's order, then the year band ("Years 3–4") as `.plain`.
