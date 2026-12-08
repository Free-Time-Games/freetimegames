# HeroPick

The row of featured games under the hero: small 170×96 art cards that auto-advance, with a gold progress bar filling under the current one.

**Markup:** `button.hpick > span.art (img | span.fb) + b (name) + span.bar > i`. Current: `.on`.

- Resting picks sit at 62% opacity; hover and `.on` go to full. The current pick gets a 3px `gold` outline 3px out.
- The bar fills over `--dur` (7s by default) then the hero moves on; hovering the hero pauses it. Under reduced motion the bar shows full and nothing advances.
- Names in Fredoka 600 15px, one line, ellipsis.
