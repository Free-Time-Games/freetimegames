# PlayerBar

The strip directly under the GamePlayer (with the breadcrumb above the player): game name and chips on the left, game actions on the right.

**Markup:** `nav.crumbs` ("Games / Genre / Game", links to the first two) above the player; below it `div.player-bar > div (h1 + div.chips) + div.actions`.

- Name in `game-title` (Fredoka 700, up to 46px). Chips are GenreChips: genres in order, then the year band.
- Actions are small Buttons in this order: Restart (ghost), Copy class link (ghost), Full screen (gold). Full screen is the only gold one. Off-site games show only Copy class link.
- "Copy class link" copies a link that opens the game with Classroom mode on.
- Crumbs are `meta` in `muted`; links turn `gold` on hover.
