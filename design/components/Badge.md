# Badge

Pills pinned to the corners of a game tile's art. Each corner has one job; never stack two in a corner.

| Class | Corner | Look | Says |
|---|---|---|---|
| `.badge` | top left | `gold` / `on-gold`, 12px/900 | "New" |
| `.ext` | top right | night at 80% with a 6px blur, 12px/800 | "Plays on psroyale.com", "Play online": the game opens elsewhere |
| `.mp` | bottom right | `mp-magenta` / white, 3px drop | "2-player online", "Class race" |

- Badges sit 12px in from their corner, `radius-pill`, 4×10px padding, above the art (`z-index:2`).
- Sentence case and short: two or three words.
