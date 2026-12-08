## Design system

The site's look lives in `design/`. Read `design/README.md` before any change to the site's UI, a game's menus, or a new page.

- `design/tokens.json`: every colour, font, size, radius, shadow and motion value. Use these; never invent new hex codes or sizes.
- `design/components.css`: the shared component styles. Reuse these classes before writing new CSS.
- `design/components/<Name>.md`: how each component looks and behaves (Button, GameTile, GenreCard, Hero, PlayerBar and so on).

Rules that matter most:

- Dark only: everything sits on `night`, raised onto `panel`. No light theme.
- `gold` is the only action colour (buttons, focus rings, links). Genre colours are for decoration, never actions.
- Fredoka for headings, game names and buttons; Nunito for everything else.
- Sentence case. No emoji, no exclamation marks. Buttons start with a verb: "Play Gumnut Guard".
- Focus ring: 3px solid gold, 3px offset. Tap targets at least 44px. All motion stops under `prefers-reduced-motion`.
- On a game page the player is the page: only the header and one breadcrumb line above it.

The master copy is the Camp Kanga design system artifact: https://claude.ai/artifact/Fy2aknqf3pNvyNYwPjqZoY
If the look changes, update the artifact, then re-export `design/` so the two stay the same.
