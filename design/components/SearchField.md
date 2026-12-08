# SearchField

The pill-shaped game search in the header: a 17px magnifier then a bold input, 44px tall, up to `search-max` wide.

**Markup:** `label.hsearch > svg + input[type=search]` with `aria-label="Search games"`.

- Fill `field`, `line` border. While focused the fill steps to `field-focus` and the border turns gold at 60%: no outline ring of its own.
- Input text is 15px weight 700 in `text`; placeholder "Search games" in `placeholder` (4.3:1, a known near-miss of 4.5:1).
- Flexes to fill the header row; under 720px it takes a full line below the brand.
