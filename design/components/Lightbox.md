# Lightbox

A full-size screenshot over the page, opened from the ScreenshotRow.

**Markup:** a native `<dialog class="lightbox">` with `img` + `button[aria-label="Close"]`, opened with `showModal()`.

- Backdrop `abyss` at 85%. Image up to `min(1280px, 94vw)`, `radius-md`, deep shadow.
- Close is a 40px white disc with a navy ✕, hanging 16px off the top-right corner. Esc and a backdrop click also close it.
- Use the native dialog so focus is trapped and returned for free.
