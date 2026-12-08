# Wordmark

The header lock-up: the round kangaroo mark beside "Camp" in `text` and "Kanga" with one colour per letter. Use it top left of every page, linking home.

**Markup:** `a.brand > img.brand-mark + span.wordmark`, with each letter of Kanga in `span.g1`…`span.g5`.

- Letter colours, in order and never shuffled: K `gold`, a `kanga-orange`, n `gem`, g `kanga-sky`, a `leaf`. "Camp" stays `text`.
- Set in the `wordmark` style (Fredoka 700, 25px; 21px under 720px). Mark 46px (38px on phones), pulled up 4px so it overhangs the 72px header row.
- On hover the mark spins -12deg and grows 6% on a springy `cubic-bezier(.3,1.6,.5,1)`. Keep that bounce: it is the brand's personality in one gesture.
- Use `camp-kanga-mark-320.webp` for the mark. Use the full stacked `camp-kanga-logo` (mark over a timber sign) on About and loading screens, never squeezed into the header.
- Give the link `aria-label="Camp Kanga home"` and the image `alt=""`.
