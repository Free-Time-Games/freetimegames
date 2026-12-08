# AdSlot

A reserved space for an ad unit, hidden unless ads are switched on.

**Markup:** `div.ad-slot` (with an id per placement, e.g. `ad-play` under the screenshots). Put `.ads-on` on the page root to show slots; `.classroom` hides every slot, always, with `!important`.

- Centred, 30px above and below, at least 100px tall so the page doesn't jump when the ad loads.
- Label every unit "Advertisement" in `fine-print` (11px/800, `muted`) above it.
- Only between sections: never inside the GamePlayer, the Hero or a row of tiles, and never on a page a teacher has opened with a class link. The dashed box in the preview stands in for the ad network's unit.
