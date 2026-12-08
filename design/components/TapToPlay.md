# TapToPlay

The start overlay inside a GamePlayer: the game's screenshot at 55% brightness, a big gold Button, and optional notes.

**Markup:** `button.tap-play > img + span.tp-in > (span.btn) + span.kb-note? + small?`. The whole overlay is one button.

- Button is 20px with 16×26px padding: bigger than anywhere else on the site, because this is the one tap that matters.
- `kb-note`: a night-85% card (`radius-callout`, 800 weight, max 320px) for warnings such as "This game needs a keyboard."
- `small`: 13px/800 in #dfe3ff for the full-screen hint.
- Remove the overlay once the game has started; never show it again in that session.
