# Hero

The top of the home page, built like a games console dashboard: the featured game's real gameplay fills the background and slowly pans, with its name, chips, blurb and one gold Play button bottom left, and the row of HeroPicks underneath.

**Markup:** `section.hero > div.hero-bg (div.layer.on > img.shot.on …) + div.wrap > div.hero-strip + div.hero-copy (div.hero-chips + h1 + p + div.hero-actions) + div.hero-picks`.

- Height `min(84vh, 720px)`. Two gradients over the art (`hero::after`) fade it to `night` from the left (97% to clear by 66%) and from the bottom, so the copy always sits on dark. Never remove them to "show more art".
- Each featured game brings 2–3 screenshots: they cross-fade every 7s with a slow Ken Burns pan (`kenburns`, alternating direction). The `hero-strip` thumbnails (92px, `radius-thumb`) jump between them; the current one gets a `gold` outline.
- Copy: GenreChips, the game name in `hero-title` (Fredoka 700, up to 84px, -0.025em, soft shadow), one or two sentences in `lead` / `text-lead` (max 46ch), then a single gold Button: "Play <game name>".
- HeroPicks auto-advance the featured game; hovering the hero adds `.paused`.
- Under 860px the art moves to a 60vw band across the top, masked into the page, with the copy below it.
- Under reduced motion nothing pans or advances. The preview holds one frame still.
