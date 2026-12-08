# Chip

Filter chips above the All games grid: one per genre plus All, single-select.

**Markup:** `button.chip[aria-pressed]` in a `.filters` row, followed by a `span.count` ("29 games").

- Off: `panel` fill, `line` border, `muted` 15px/800 label; hover lifts the label to `text`.
- On (`aria-pressed="true"`): inverts to a `text` fill with `night` label. Only one chip is on at a time, and All is on by default.
- Gap `gap-sm`. The chips are plain: genre colour lives on genre cards and GenreChips, not here.
