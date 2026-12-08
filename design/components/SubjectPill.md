# SubjectPill

A pill-shaped filter with a round coloured icon disc on its left, for browsing by learning area. Defined in the site stylesheet; not on the home page today.

**Markup:** `a.subj[style="--c:…"] > span.ico > svg` + label + `small` (count). Selected: `.on` or `aria-pressed="true"`.

- `panel` fill, `line` border, 7×18×7×7px padding so the 38px `.ico` disc nests in the curve.
- Hover: `raised` fill, border at 60% of `--c`, lifts 2px. Selected: 22% of `--c` over panel with a full `--c` border.
- The subjects, colours and icons in the preview are placeholders: the site has not assigned learning-area colours yet. Pick one per WA learning area and record them as tokens when it does.
