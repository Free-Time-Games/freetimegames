# ClassPill

The Classroom mode toggle in the header. Off: an outlined `muted` pill with a `dot-off` dot. On: a solid `leaf` pill with `on-leaf` text and dot.

- Turning it on adds `.classroom` to the page root; that also hides every ad slot. Reflect the state with `aria-pressed`.
- Label is "Classroom mode"; between 721px and 1000px the word "mode" (`span.long`) hides. Hidden entirely under 720px.
