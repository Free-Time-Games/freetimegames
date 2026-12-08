# LoadingCover

The layer over a game while it starts: a deep radial glow with the kangaroo mark hopping in the middle.

**Markup:** `div.loading-cover > img + text + div.slow` inside the player; add `.gone` to fade it out over 350ms.

- Glow from #1c2257 at the centre to `abyss`. Label is `text` 800; the slow-network note is `muted` 14px, max 36ch, and can carry a small retry button.
- The mark hops on `roohop` (1.4s: up 14px with a -4deg tilt at 40%). Under reduced motion it holds still.
