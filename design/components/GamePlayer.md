# GamePlayer

The frame a game plays in: a full-width iframe with `radius-player` corners, an `abyss` backing and `shadow-player`. It is the biggest thing on the game page by design.

**Markup:** `div.player > iframe[title=<game>][allow="fullscreen; autoplay; gamepad; clipboard-write"] + button.focus-close + div.loading-cover`.

- Height fills the screen: `max(440px, 100svh - 150px)`, so the title bar peeks in below. 62svh on phones.
- **Full screen:** the browser's own fullscreen where it works; otherwise `.player.focus` pins it over the whole page and `html.game-focus` stops the page scrolling. Either way the round `focus-close` button (38px, white 70% ring on night 55%, "✕", `aria-label="Exit game"`) appears top centre. It is hidden otherwise; the preview shows it.
- While the game loads, the LoadingCover sits on top and fades out with `.gone`.
- On touch devices that need a tap to start audio, lay a TapToPlay over the frame.
- Games that run off-site never load here: use LaunchScreen instead.
