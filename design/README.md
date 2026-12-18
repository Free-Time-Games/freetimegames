Camp Kanga is a free website of browser learning games for primary students, made by two WA classroom teachers. The look is **"dusk in the bush" on a games console**: a deep navy night, warm gold for every action, a confetti of bright genre colours, and chunky, pressable shapes that feel like toys. Build for Year 3–6 students first and the teachers putting games on the board second.

## Content fundamentals

- **Voice: two teachers talking to kids.** Warm, plain, a little cheeky. Short sentences. Say what a game is about and what you learn by playing it, in that order: "Explore the school, befriend word creatures by answering English questions, take on your teachers in their class arenas, and finish the story."
- **Australian English and Aussie bush flavour.** Colour, favourite, maths. Game and section names lean on local animals and places: Bobtail Burrows, Gumnut Guard, Cockatoo Catapult, Galah Glide, Wombat Crossing, Outback Ute.
- **Sentence case everywhere.** Headings, buttons, chips, badges: "Board and card games", "Play Word Wilds", "2-player online". No title case, no full stops on headings, no exclamation marks, no emoji.
- **Headings name the feeling; blurbs say what's inside.** "Fling, swing and slice" / "Physics games where every throw and swing counts." "Big adventures" / "3D worlds to explore, for when you've got a whole lesson."
- **Buttons start with a verb and name the thing:** "Play Bobtail Burrows", "See all", "Start class race".
- **Promise lines are fixed copy:** "Free learning games made by teachers." and "No logins, no downloads." Reuse them word for word.
- **Year levels** are written "Years 3–4" (en dash) and "Year 5"; genre pairs as "Adventure and Strategy".

## Visual foundations

**Colour.** Everything sits on `night`; there is no light theme. Raise content onto `panel`, and `raised` for hover. All borders and dividers are `line`. Text is `text` for headings and labels, `text-soft` for paragraphs inside panels and prose, `muted` for secondary lines. `gold` is the single action colour: primary buttons, New badges, play hints, focus rings, link colour in prose and the hover ring on game tiles, always with `on-gold` text on it. `leaf` means classroom and success. The nine `genre-*` colours are passed to components as `--c` and do the heavy lifting of making the site feel like a toy box; never use them for actions. `gem`, `sea`, `kanga-orange` and `kanga-sky` appear only in the wordmark and the background glow.

**Background.** The page ground is `night` with two soft fixed glows: `sea` at 10% from the top right and `gem` at 6% from the left a third of the way down. Keep them faint: the art carries the colour.

**Type.** Two rounded families. `display` (Fredoka) for every heading, game name, button and the wordmark, at 600 for section and card titles and 700 for page-level titles, tight tracking on the big sizes (`hero-title` -0.025em). `body` (Nunito) for everything else, and lean on its heavy weights: UI labels are 800, badges 900. Prefer weight over size to build hierarchy in small UI. Use the styles in the Typography section; the large ones are fluid with `clamp()` on the site.

**Shape and depth.** Generous radii: `radius-md` (16px) for buttons and tile art, `radius-genre` (20px) for genre cards, `radius-lg` (22px) for panels, `radius-pill` for every chip, tag, badge, nav link and the search field. Depth is physical: buttons stand on a solid 5px ledge (`shadow-btn-gold`, `shadow-btn-leaf`) and genre cards have a darker bottom lip (`shadow-genre`). Game art floats on soft navy drops (`shadow-tile`). Don't add flat cards with borders where a tile or panel already exists.

**Motion.** Bouncy and quick, never floaty. Buttons press down 4px in 80ms. Tiles lift 6px on `cubic-bezier(.2,.8,.2,1)` over 250ms and gain a gold ring. Genre cards tilt -1deg. The brand mark spins -12deg on a springy `cubic-bezier(.3,1.6,.5,1)`. The kangaroo hops (`roohop`, 1.4–1.6s) on loading and 404 screens. Hero screenshots slow-pan (Ken Burns, 7s). Everything stops under `prefers-reduced-motion`.

**Focus and accessibility.** Keyboard focus is a 3px solid `gold` outline, 3px offset, 10px corners (`radius-focus`), on every surface. Links inside paragraphs are underlined so colour isn't the only cue. Hit areas are at least `tap-min` (44px). Known near-misses kept from the live site: `placeholder` on the search fill (4.3:1), and white genre labels on the Arcade, Strategy, Physics, Adventure and Party cards (below 3:1; the site relies on a text shadow). Use `night` text on those colours in anything new.

**Imagery.** Game screenshots are the hero of every page: 16:9, rounded, cropped at `center 35%`, swapping to a second screenshot on hover. The **Screenshots** asset group holds a few captured at preview size, for mock-ups only; use each game's own files in `games/shots/` and `games/thumbs/` for real pages. Where a game has no screenshot yet, fill the art with its genre colour as a diagonal gradient and set the name on it in Fredoka 700.

**Layout.** Content in `.wrap` (max `wrap`, 1320px, `page-pad` sides, `page-pad-sm` under 720px). Home is a stack of horizontal rows (`section-gap` apart): 4 tiles a row, 2 in Big adventures, snapping and scrolling sideways on phones. The All games grid uses 260px minimum columns with `gutter` across and `grid-row-gap` down.

## Page structure

**Home:** SiteHeader → Hero (featured game, HeroPicks) → "Game types" GenreCards → rows of GameTiles under SectionHeaders (Big adventures, New games, then one row per kind of play) → the All games grid with Chips and Selects → SiteFooter.

**Game page** (`play.html?g=<slug>`, in `.game-wrap`, max `game-wrap`): breadcrumb → GamePlayer (or LaunchScreen for a game that runs on another site) → PlayerBar → ScreenshotRow → AdSlot → GameInfo (two Panels) → "More games like this" row → SiteFooter. The player is the page: keep everything above it to the header and one breadcrumb line.

## Iconography

- Icons are simple 24px line drawings with round caps and joins, drawn white at a 2.3 stroke inside a coloured disc (`.ico`, 38px, `shadow-ico`). See the **Icons** asset group: one glyph per genre plus search and play.
- On genre cards the glyph grows to 46px inside a 92px translucent disc that bleeds off the corner.
- No icon font and no emoji. If you need a new icon, draw it to the same grid: 24px box, 2–2.3 stroke, round ends, one idea per icon.

## Logos

- **Mark** (`camp-kanga-mark`): the kangaroo with hat and torch in a night-sky disc. Use it in the header (46px), on loading covers and as the favicon source.
- **Logo** (`camp-kanga-logo`): the mark over a timber sign with "CAMP KANGA" in bubble letters. Use it on About, the 404 page and anything printed. Don't shrink it below 160px wide; use the mark instead.
- Both are full-colour illustrations on transparent ground. Show them on `night` or `panel`; never recolour, outline or crop them.
