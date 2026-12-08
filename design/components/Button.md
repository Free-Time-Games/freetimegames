# Button

A chunky, pressable key: Fredoka 600 on a 16px-radius block that sits on a 5px ledge and sinks 4px when pressed. Pass the label (verb first) and an optional leading icon.

**Markup:** `button.btn` (or `a.btn`), plus `.ghost`, `.leaf`, `.sm`.

| Variant | Fill / text | Ledge | Use for |
|---|---|---|---|
| default | `gold` / `on-gold` | `shadow-btn-gold` | The one main action in view: "Play Word Wilds". |
| `.ghost` | `ghost` / `text` | `shadow-btn-ghost` hairline, no press | Secondary actions beside a gold button. |
| `.leaf` | `leaf` / `on-leaf` | `shadow-btn-leaf` | Classroom and class-race actions. |
| `.sm` | any of the above | same | 15px, 11×16px padding, `radius-sm`: toolbars and tiles. |

- One gold button per view. Name the game in it where you can ("Play Bobtail Burrows", not "Start").
- Keep the press: `:active` is `translateY(4px)` with the ledge shrinking to 1px (`shadow-btn-gold-pressed`). Hover is a 6% brightness lift, nothing else.
- Icons sit left at 18px in `currentColor` (`play.svg`).
