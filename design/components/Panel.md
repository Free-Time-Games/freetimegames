# Panel

The information block under a game: how to play, the details list and tags. Also the base for any boxed content on night.

**Markup:** `div.panel > h2 + p + dl.details (dt/dd pairs) + div.tags`.

- `panel` fill, `line` border, `radius-lg`, 26×28px padding (20px on phones).
- Heading `panel-title`. Paragraphs in `text-soft`, with `strong` lifted to `text` and links underlined so they don't rely on colour.
- `dl.details`: two columns, labels `muted`, values `text`, both 800; linked values in `gold`.
- The game page sets two panels side by side at 1.4fr / 1fr, stacking under 860px.
