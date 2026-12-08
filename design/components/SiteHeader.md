# SiteHeader

The sticky top bar on every page: Wordmark, search, three nav links and the Classroom mode pill, in one 72px row.

**Markup:** `header.site-header > .wrap > a.brand + label.hsearch + nav.nav + button.class-pill`.

- Background is night at 72% with `blur(16px) saturate(1.3)` and a `line` bottom border, so game art scrolls softly underneath.
- Nav links are `ui-label` in `muted`; the current page gets `aria-current="page"` and a `ghost` pill in `text`. Exactly three links: Games, For teachers, About (About hides under 1100px).
- Under 720px the row wraps: search drops to its own full-width line and the Classroom pill hides. Reserve 73px (116px on phones) before the header script fills in so the page doesn't jump.
