# ScreenshotRow

The gallery under the PlayerBar: 16:9 screenshot buttons that open the Lightbox.

**Markup:** `section.shots[aria-label="Screenshots"] > h2 + div.shot-row > button > img[alt="<Game> screenshot <n>"]`.

- Grid of `minmax(240px, 1fr)` at 14px; each shot `radius-md`, `shadow-tile`, `cursor: zoom-in`, lifting 3px on hover.
- Heading is Fredoka 700 24px: "Screenshots".
- Under 720px the row becomes a sideways scroll strip at 78% width with snapping.
- Load small WebP versions (`loading="lazy"`, width/height set) here and the full image only in the Lightbox.
