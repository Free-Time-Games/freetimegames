# Camp Kanga

A free learning-games website for teachers. **To add a game, drop its `.html` file into the `games` folder.** The site lists it automatically.

```
index.html        ← home page / game catalogue
play.html         ← plays any game (play.html?g=game-name)
teachers.html     ← Classroom mode (ad-free) + tips
about.html, privacy.html, 404.html
site.config.js    ← site name, email, subjects, ADS settings  ← edit this
assets/           ← styles, shared script, icon
games/            ← PUT GAMES HERE
games/thumbs/     ← game pictures (made automatically — see below)
games/lib/        ← shared 3D engine (three.js r128) + fonts used by Bush Bash and Gumnut Guard. Don't delete.
scripts/build.js  ← builds games.json + sitemap (Netlify runs it for you)
scripts/make-thumbs.js + .github/workflows/thumbnails.yml ← auto-screenshots new games
netlify.toml      ← tells Netlify how to build
```

---

## One-time setup (about 20 minutes)

1. **Create a GitHub account** (free) at github.com, if you don't have one.
2. **Create a new repository** called `freetimegames`. Set it to Private, then click **uploading an existing file** and drag in everything from this folder, **including** the `games`, `assets`, `scripts` and `.github` folders. Click **Commit changes**.
   - `.github` is a hidden folder. On a Mac press **Cmd + Shift + .** in Finder to show it. On Windows, turn on View → Show → Hidden items. Without it, game screenshots won't be made automatically.
   - If GitHub skips it, add it by hand: **Add file → Create new file**, name it `.github/workflows/thumbnails.yml`, and paste in that file's contents.
3. **Add your colleague.** Go to the repo → Settings → Collaborators → Add people, and enter their GitHub username. They can then upload games too.
4. **Connect Netlify.** At app.netlify.com: **Add new site → Import an existing project → GitHub**, then pick `freetimegames`. Netlify reads `netlify.toml`, so leave the build settings as they are. Click **Deploy**.
5. **Name it.** In Netlify, go to Site configuration → Change site name (e.g. `freetimegames`) to get `freetimegames.netlify.app`.
6. **Edit `site.config.js`** (click the file on GitHub, then the ✏️ pencil). Set your site name, a real contact email and `siteUrl`, then commit.

---

## Adding a game (about 1 minute)

1. Open the repo on GitHub → click the **games** folder.
2. **Add file → Upload files** → drag in the game's `.html` file → **Commit changes**.
3. Wait about 30 seconds. Netlify rebuilds and the game appears on the home page with a **NEW** badge.

Notes:
- **File names become web addresses.** Use `fraction-pizza.html` rather than `Fraction Pizza (final v2).html`.
- **Games with images, sounds or settings files:** put everything in a folder, for example `games/fraction-pizza/index.html` plus its files. A folder game can keep its card details in an `arcade.json` file next to `index.html` (copy one from `games/word-wilds/`), so updating the game never wipes them.
- **Thumbnails are automatic.** About 2 minutes after you upload a game, a GitHub robot opens it, takes a screenshot and saves it to `games/thumbs/`. The site then updates with the picture. You can watch it run in the repo's **Actions** tab.
  - **Want your own picture instead?** Upload an image to `games/thumbs/` with the same name as the game (e.g. `fraction-pizza.png`). The robot never overwrites it. 1280×720 works best.
  - **Updated a game and want a fresh screenshot?** Delete its old `.jpg` from `games/thumbs/` and the robot makes a new one.
  - **Small copies for the game tiles** are made by the same robot (`scripts/make-small-images.js`) and saved in `games/thumbs/small/` and `games/shots/small/`. Tiles load these, so the home page stays quick on school Wi-Fi. If you add pictures without the robot, run `npm i --no-save sharp@0 && node scripts/make-small-images.js` then `node scripts/build.js`. If no small copy exists, the full picture is used, so nothing breaks.
  - **If the Actions tab shows a red ✗ "permission denied":** go to repo Settings → Actions → General → Workflow permissions → choose **Read and write permissions** → Save. Then re-run the job.
- **Feature a game in the big banner** at the top of the home page by adding `<meta name="arcade:featured" content="true">`. If no game is featured, the newest games are shown.
- **Remove a game:** delete its file on GitHub. To hide a game without deleting it, add `<meta name="arcade:hidden" content="true">`.
- **Fix or update a game:** upload a file with the same name. It replaces the old one.

### Card details (game type, subject, year level, description)

The home page sorts games by **game type** (Action, Arcade, Puzzle, Strategy, Racing, Physics, Adventure, Board & Card, Party), the way any games site would, so it feels like a place to play rather than a lesson. Subjects are still recorded and shown to teachers on each game's page and on the For teachers page. A game works without these tags, but it will be filed under "Arcade" with a generic description. Add these lines inside the game's `<head>`:

```html
<meta name="arcade:title"       content="Fraction Pizza Party">
<meta name="arcade:description" content="Slice pizzas into equal parts to match each customer's order.">
<meta name="arcade:genre"       content="Puzzle, Action">  <!-- what kids see: Action, Arcade, Puzzle, Strategy, Racing, Physics, Adventure, Board & Card, Party -->
<meta name="arcade:subject"     content="Maths">          <!-- for teachers: Maths, English, Science, Digital Tech, HASS, Health & PE, The Arts, Brain Breaks -->
<meta name="arcade:years"       content="3-4">            <!-- e.g. 2, 3-4, PP-2, 5-6 -->
<meta name="arcade:learn"       content="Equivalent fractions and fair shares">
<meta name="arcade:emoji"       content="🍕">
<meta name="arcade:author"      content="Mr J">
<meta name="arcade:tags"        content="fractions, halves, quarters">
```

**Easiest option:** add this to the end of your prompt whenever you ask Claude to make a game:

> Make it a single self-contained HTML file with no external libraries or fonts (if it needs three.js, load it from `lib/three.min.js` (version r128); for Fredoka/Nunito fonts use `<link rel="stylesheet" href="lib/game-fonts.css">`), and no logins or personal information collected. It must work inside an iframe on Chromebooks and iPads, and wrap any localStorage use in try/catch. In the `<head>`, include these meta tags filled in for this game: arcade:title, arcade:description (one sentence), arcade:genre (one or two of Action, Arcade, Puzzle, Strategy, Racing, Physics, Adventure, Board & Card, Party), arcade:subject (one or more of Maths, English, Science, Digital Tech, HASS, Health & PE, The Arts, Brain Breaks), arcade:years (e.g. 3-4), arcade:learn (what students practise), arcade:emoji (one emoji), arcade:author (Mr J).

### Gameplay screenshots

The big banner on the home page and each game's page show real gameplay screenshots. They live in `games/shots/`, named after the game with a number: `fraction-pizza-1.jpg`, `fraction-pizza-2.jpg`, `fraction-pizza-3.jpg` (1280×720 works best). Take them yourself while playing (on Windows, press Windows + Shift + S) and upload them to that folder. Games without screenshots still work: the banner shows their cover picture instead.

### Phones, tablets and computers

Everything a game needs is stored on this site: fonts and code libraries (three.js, Supabase, PeerJS) live in `games/lib/`. Nothing loads from Google Fonts or other outside sites, so games still work on school networks that block them. If you add a game that links to `fonts.googleapis.com` or a CDN, switch it to `../lib/game-fonts.css` (or `lib/game-fonts.css` for single-file games) and the copies in `games/lib/`.

3D games (built with three.js) can add `lib/ftg-perf.js` and call `FTGPerf.watch(renderer, { scene })` right after creating the scene. On slow Chromebooks it lowers the picture quality step by step until the game runs smoothly. Players won't notice anything else.

On phones (and small tablets) a game opens as a full-screen layer with a ✕ button to come back, so it gets the whole screen. On laptops and PCs the game fills the window under the header, and **Full screen** fills the whole monitor.

### Extra settings for folder games (`arcade.json`)

| Setting | What it does |
|---|---|
| `"hideOnSite": ["#tdet"]` | Hides parts of the game's own page when it's played on the site. Used to remove the Teacher settings from Bobtail Burrows and Word Wilds. |
| `"siteCss": "..."` | Small layout fixes added when the game runs on the site (Digit Derby uses one for narrow phones). |
| `"needsKeyboard": true` | Shows a "best on a laptop or computer" note on phones and tablets (Bobtail Burrows). |

### Checking before you upload (optional)

With Node installed, run `node scripts/build.js` in this folder, then `npx serve .` and open the address it shows. The build lists every game and warns about any missing tags.

### Checking an update has gone live

The bottom of every page shows the site version, like `v1.20 · f2c0088 · updated 8 Dec 2026, 1:44 pm`. The number is `v1.` plus the number of commits, so it goes up with every push. When you push from the command line, it prints the version you're pushing (for example `site version v1.20`). Once Netlify has finished, the homepage footer should show the same number.

To turn on that push message on a new computer, run `git config core.hooksPath .githooks` once in this folder. GitHub Desktop runs the hook too, but doesn't show its message, so run `git rev-list --count HEAD` to get the number instead.

---

## Turning on ads (once you have traffic and approval)

1. **Get your own domain first** (e.g. from VentraIP or Crazy Domains, around $15–25/yr for a .com or .com.au) and add it under Netlify → Domain management. AdSense won't approve a `netlify.app` address.
2. Apply at adsense.google.com. You'll paste a verification snippet. Google reviews sites with plenty of original content, a privacy policy and contact details, so wait until you have a decent number of games (20 or more is a sensible target).
3. Once approved, create two **Display** ad units (Home and Play). In `site.config.js`, set `enabled: true`, paste your `ca-pub-…` ID and the two slot IDs, and commit.
4. Add an `ads.txt` file to the root of the repo containing the line AdSense gives you.
5. Leave `childDirected: true`. Your audience is children, so ads must be non-personalised. Also mark the site as directed at children in AdSense / Search Console.

Ads never appear inside games and are hidden in Classroom mode (`?classroom=1`).

---

## Bush Bash and Gumnut Guard

These are folder games, exactly as exported from Claude: `games/bush-bash/` and `games/gumnut-guard/` each hold the game's `index.html`, its own copy of the 3D engine (`three.min.js` and its licence) and a README. Their card details live in `arcade.json` in the same folder.

**To update either game:** upload the new `index.html` (and `three.min.js` if it changed) into its folder. Leave `arcade.json` alone and the card stays the same.

## Classic & puzzle games (added as starters)

Chess, Checkers, Solitaire, Four in a Row, Double Up, Number Snake, Match Up and Mini Sudoku are our own versions of well-known game types: original names, art and code. They share one stylesheet, `games/lib/ftg-ui.css`, so they all match the site. Their cover pictures in `games/thumbs/` were made by hand, so the screenshot robot leaves them alone.

Games tagged `classic` appear in the **Classic games** row on the home page.

### Our team's big games (Bobtail Burrows, Digit Derby, Word Wilds)

These three are folder games: each lives in its own folder inside `games/`, with its own settings files.

| Folder | What's in it |
|---|---|
| `games/bobtail-burrows/` | `index.html` (the game), its README, and `arcade.json` |
| `games/digit-derby/` | `index.html`, `config.js` (online settings), its README, and `arcade.json` |
| `games/word-wilds/` | `index.html`, `online-config.js` (online settings), the class dashboard SQL, its README, and `arcade.json` |

**`arcade.json` holds the card details** (title, description, game type, subjects, year levels, tags) instead of `<meta>` tags. That means you can drop in a new version of a game's `index.html` at any time and its card stays the same. To change what the card says, edit `arcade.json` on GitHub.

**To update one of these games:** upload the new `index.html` into its folder and leave the other files alone.

**Online play for these games** uses Supabase, the same as the site's own multiplayer. One free Supabase project can serve all of them. Paste the same Project URL and publishable (or anon public) key into:

1. `games/lib/net-config.js` (all the Camp Kanga class races)
2. `games/digit-derby/config.js`
3. `games/word-wilds/online-config.js`
4. Bobtail Burrows: in `games/bobtail-burrows/index.html`, find `const SUPA={url:'',key:''};` and paste the values in. (Or enter them on each computer in its Teacher settings.)

Each game's own README has the full details. The Word Wilds class dashboard also needs `word-wilds-dashboard-setup.sql` run once in the Supabase SQL Editor; its tables have row level security switched on, so they're safe in the same project. Never paste a `service_role` or secret key into any of these files.

Until Supabase is set up, all three games still work on one device. Digit Derby shows a yellow "Online play is off" box, and Bobtail Burrows' online co-op only works between two tabs on the same computer.

### Mobile-style games

Our own takes on the games kids already love on phones, each with the learning tucked inside the fun:

| Game | Plays like | The sneaky learning |
|---|---|---|
| Possum Snack | Cut the Rope | 50 levels in 5 worlds: vines, bubbles, bouncy drums, puffers, sliding anchors, hollow-log warps and a gravity switch. Gravity, pendulums and predicting where things fall |
| Cockatoo Catapult | Angry Birds | 38 levels in 5 worlds with four birds (speed boost, split, blast, dive) plus glass, firework crates and hard-hat toads. Angles in degrees and power while aiming; how structures fall |
| Fruit Chop | Fruit Ninja | Only chop fruit that matches the rule: odd/even, multiples, primes, square numbers, factors |
| Sky Stack | Stack | Every block is 5 m, so the tower height is a times-five sum; compares the tower to real landmarks |
| Outback Ute | Hill Climb Racing | 5 stages that drive differently: red dirt, beach jumps, icy snow, rainforest gorges and low-gravity moon. Fuel gauge in quarters, speed in km/h, distance in metres and kilometres |

Cockatoo Catapult and Outback Ute use the physics library Matter.js, stored on the site at `games/lib/matter.min.js`.

Every Possum Snack and Cockatoo Catapult level was checked by a computer player before it went in, so each one can be beaten (with all 3 stars, for Possum Snack). In a class race the host can choose which world (or Outback Ute stage) to start from.

### Arcade games

Tunnel Dash (run through a space tunnel and up the walls), Roo Bounce (bounce a kangaroo up the platforms), Galah Glide (flap a galah between gum trees) and Wombat Crossing (hop across roads and rivers) are quick-reflex brain breaks. In a class race everyone gets the same tunnel, platforms, trees or roads, and the host picks how many goes each player gets. Each player's best go counts.

### Camp Prankster (party game)

A whole-class mystery game in the style of Among Us, with no violence. It's night at Camp Kookaburra. Campers walk around a torch-lit bush camp doing chores, while one to three secret **Pranksters** "snooze" campers into their sleeping bags, sabotage the camp and sneak through wombat burrows. When someone finds a snoozing camper, or rings the bell at the campfire, everyone meets to share clues with safe quick-chat buttons and (if the host allows it) short filtered typed messages. Then they vote, and the camper with the most votes goes home on the camp bus.

- **Campers win** by finishing every chore or sending every Prankster home. **Pranksters win** when they match the number of awake campers, or when nobody fixes a burst water tank within 40 seconds.
- **The map** is laid out like the classic spaceship map from Among Us, turned into a bush camp. The Campfire (with the bell) is the hub at the top. The west wing has Cabin A and Cabin B with the Pump House between them, plus the Lookout Hut (cameras), First Aid and the Generator Shed. The middle has the Gear Shed and the Camp Office (camp map). The east wing has the Sports Shed, the Chook Pen, the Jetty out on the lake, the Craft Hut and the Radio Hut. Burrows link nearby rooms in the same pattern as that game's vents.
- **Finding chores:** each chore in the list has an arrow pointing the way, yellow markers glow over chore spots even in the dark, arrows at the edge of the screen point to chores further away, and the map shows them all.
- **Snoozed campers become dreamers.** They float through walls and keep doing chores, so nobody is knocked out of the game.
- **Sabotage:** lights out (campers' torches shrink), radio jam (hides chore lists and cameras), a burst water tank (two campers must hold both taps in the Pump House at the same time) and door locks.
- **Brain chores:** 15 mini-games. Most have a learning twist that changes with the Years 1–2, 3–4 or 5–6 setting: missing-number and times-table locks, filling bottles to a fraction or percentage, counting eggs in arrays and cartons, compass points and bearings, unscrambling spelling words, reading a tank gauge, ordering log lengths (including decimals) and sorting rubbish.
- **Solo play:** 5, 7 or 9 camp bots. They do chores, sabotage, report what they find, remember who they saw, chat at the meeting and vote on the evidence. Players can choose to be a Camper, a Prankster or a surprise role.
- **Online:** 4 to 12 players per room. The host can add bots to fill a small group and change the talk time, vote time, snooze cooldown, secret votes and whether roles are shown on the bus. For a whole class, run two or three rooms of 8 to 10 players.
- **Among Us-style rules:** the lobby's **More settings** and the solo **Game rules** screen offer player speed, camper and Prankster vision, snooze distance and cooldown, chores, talk and vote time, bell rings and cooldown, role reveal, secret votes and typed chat. They start on the settings popular with YouTube groups: 1x speed, 0.5x camper vision (which we've made a little wider than in Among Us, at about 3 tiles), 1.5x Prankster vision, short snooze distance, 22.5s cooldown, 15s talk, 120s vote, 1 bell ring with a 15s cooldown, and no role reveal. "1x" is scaled to the size of our campers, and 1x speed is a bit faster than a straight copy because the camp map is big.
- **Typed chat** at the campfire meeting can be switched off in the lobby. Messages are capped at 80 characters, and links, long numbers, email addresses and a list of rude words are hidden automatically.
- **Tips for teachers:** keep the host's tab open and on screen. A projector works well, because everyone can watch the meeting. A game takes 5 to 10 minutes. Over Supabase's free plan (100 messages a second per project), rooms of about 8 work best. That limit is shared by every game running on the project at the same time.

---

## No scrolling, on any screen

Every game fits the screen it's played on: phone, iPad, Chromebook or a big monitor. Nothing scrolls.

- **Games built on the shared kit** (`games/lib`) do this by themselves. The play area and pop-ups shrink to fit, the host lobby shows the three most important settings with the rest under **More settings**, and long How to play text is split into pages.
- **The team games** (Word Wilds, Digit Derby, Bobtail Burrows, Bush Bash, Gumnut Guard) each have a small script at the very end of their `index.html`, marked "Camp Kanga". Screens that are a little too tall shrink to fit. Long screens, such as the Word Book or Digit Derby's race setup, are split into pages with Back and Next buttons, while important buttons like "Start the race" stay on every page. If your team updates one of these games, copy that script block across into the new `index.html`.

## Multiplayer (host and join with a code)

Most learning games have **Host a game** and **Join a game** on their title screen. The arcade games kids play on their own (Possum Snack, Roo Bounce, Galah Glide, Cockatoo Catapult, Sky Stack, Tunnel Dash, Wombat Crossing, Outback Ute) are single player: in `FTGKit.create` they have `multiplayer: false`, which hides the host and join buttons. Delete that line to switch multiplayer back on.

- **Head-to-head** (Chess, Checkers, Four in a Row): two players. The host moves first.
- **Class race** (all the others): up to 30 players get the same puzzle, deal or questions, with a live leaderboard and a results screen.
- **Party** (Camp Prankster): 4 to 12 players in one shared world. The host runs the rules and any bots, sends secret roles to each player, and can play again or go back to the lobby.

The shared code is in `games/lib/`:

| File | What it does |
|---|---|
| `ftg-ui.css` | The shared "toy island" art style (buttons, cards, sky and hills, bubbly logos) |
| `ftg-kit.js` | Title screen, host/join screens, live leaderboard, and the connection code |
| `net-config.js` | Which connection service to use (see below) |
| `peerjs.min.js`, `supabase.min.js` | Connection libraries, stored on the site itself |

### How players connect

**Default: PeerJS (no setup).** Devices connect directly to each other, using the free PeerJS service to find each other. This works at home and on most networks, but some school Wi-Fi blocks devices from talking to each other directly. If students can't join, use Supabase instead.

**Recommended for schools: Supabase (free, about 10 minutes).**
1. Create a free account at supabase.com and make a new project (any name, region Sydney).
2. Go to Project Settings → API. Copy the **Project URL** and the **anon public** key (never the service_role key).
3. Open `games/lib/net-config.js` and fill in:
   ```js
   window.FTG_NET = {
     supabaseUrl: "https://YOUR-PROJECT.supabase.co",
     supabaseKey: "YOUR-ANON-PUBLIC-KEY",
   };
   ```
4. Commit. Every game now connects through Supabase Realtime, which goes through normal web traffic that school networks allow. No database tables are needed.

**Testing on one computer:** add `?net=local` to a game's address (e.g. `games/chess.html?net=local`) and open it in two tabs. One hosts, the other joins.

### Adding multiplayer to a new game
Ask Claude to add `<script src="lib/net-config.js"></script><script src="lib/ftg-kit.js"></script>`, then call `FTGKit.create({...})` with `kind: "race"` (call `kit.progress()` and `kit.finish()`) or `kind: "versus"` (use `kit.send()` and `onData`), or `kind: "party"` for a shared world (`kit.sendTo(id, data)` sends a private message, and `kit.toLobby()` returns everyone to the lobby). Point it at an existing game such as `double-up.html` or `four-in-a-row.html` as an example.

## Game stats (admin only)

`admin.html` is a private dashboard that shows which games get played, for how long, on what devices, at what times, which levels players lose on, and which games show errors. Only teachers on the admin list can see it, after signing in. It isn't linked from the site and search engines are told not to list it.

**What's recorded.** Each browser gets a random ID. The site records page views, which game was opened, how long it was actively played (time with a tap, click or key in the last minute), How to play opens, solo/host/join choices, round starts and finishes, scores, distances and level wins or losses, and any script errors. It doesn't record names, chat or anything typed, and IP addresses aren't saved with the stats. The privacy page explains this to families.

**Turning it on (about 5 minutes, once Supabase is set up for multiplayer):**
1. In Supabase, open **SQL Editor → New query**, paste the whole of `supabase/analytics-setup.sql` and select **Run**. Running it again later is safe.
2. Open **Authentication → Users → Add user → Create new user**. Enter your school email and a password, and tick **Auto confirm user**. Do the same for the other teacher.
3. Back in **SQL Editor**, add both emails to the admin list:
   ```sql
   insert into public.ftg_admins (email) values ('you@school.edu.au'), ('them@school.edu.au');
   ```
4. Deploy, then open `https://your-site.netlify.app/admin.html` and sign in.

Stats start from the moment `net-config.js` has your Supabase URL and publishable key. Nothing is sent before then. On the admin page, select **Don't count this device** on your own computers so testing doesn't skew the numbers.

**Using it.** "Needs attention" at the top flags games with errors, games players leave within 30 seconds, games whose plays have dropped, hosted games nobody joined, and games nobody has played. Select any game to see its daily plays, play lengths, devices, win rate on each level, scores and distances, settings hosts chose, and its error messages. Every chart has a **Table** button, and the games and outcomes tables can be downloaded as CSV.

**Adding stats to a new game.** Games on the shared kit already report how they were played and round results. For extra detail, call `FTGKit.track("run_end", { value: score, label: "metres" })`, `FTGKit.track("level_win", { label: "level 3" })` or `FTGKit.track("level_lose", { label: "level 3" })`. Any other event name you track will appear in the game's "What happened in the game" table.

**Keeping it tidy.** The free Supabase plan holds about 500 MB, which is millions of events. To clear out old events, run `delete from public.ftg_events where at < now() - interval '13 months';` in the SQL Editor now and then.

## Featured and hidden games (admin page)

On `admin.html`, select **Manage games** at the top. You can:
- **Choose the featured games** in the big carousel at the top of the home page (up to 6), and put them in order with the ▲ ▼ buttons.
- **Hide a game** you're fixing. Hidden games disappear from the home page, search and the teacher pages, and old links to them show "This game is taking a short break". Switch it back on to show it again.

Select **Save changes** and the site updates straight away, with no need to upload anything. The settings are stored in Supabase (the `ftg_settings` table, created by `supabase/analytics-setup.sql`). Anyone can read them, but only emails on the admin list can change them. If Supabase can't be reached, each browser uses the last settings it saw, and with no settings at all the home page features the games marked `arcade:featured` and then the newest games.

## Logo and branding

The Camp Kanga logo files live in `assets/`:

| File | Used for |
|---|---|
| `logo-icon-160.webp` | The round kangaroo-head icon in the header, footer and admin page |
| `logo-mark-512.webp` | The full mascot badge (the 404 page) |
| `logo-640.webp` | The full logo with the name (About page, admin sign-in) |
| `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Browser tab icon, and the icon when someone adds the site to an iPad or phone home screen (`site.webmanifest`) |
| `og-image.jpg` | The picture that appears when someone shares a link in Teams, Facebook, iMessage and so on |
| `brand/` | Large transparent PNGs of the logo, mascot and icon for newsletters, posters and slides |

All of them have a cream "sticker" edge so they stand out on the dark site. The share picture needs a full web address, so the build step fills it in from Netlify's site address automatically.

## Word Wilds and Word Wilds 3D (Wildhaven)

Wildhaven, the 3D island, lives inside the Word Wilds folder: `games/word-wilds/haven.html` plus the `haven/` folder. It loads Word Wilds' `index.html` in a hidden frame to borrow its creatures, questions and players, so the two must stay together. `games/word-wilds-3d.html` only gives it its own card on the home page and opens it.

When you get a new Word Wilds `index.html`, make the same three changes before uploading, or ask Claude to do it: swap the Google Fonts lines for `<link rel="stylesheet" href="../lib/game-fonts.css">`, change the supabase-js CDN address to `../lib/supabase.min.js` (also in `haven/net.js`), and copy the two Camp Kanga scripts (the "page fitter" and "back to Wildhaven") from the end of the old file. Keep `online-config.js` as it is.

## Dig Down Under

A 3D digging adventure in `games/dig-down-under/`. `README.txt` in that folder says what each file does. Prices, facts, creatures and jobs are in `data.js`; ranks, skills, diggers, treasures and camp buildings are in `data2.js`. It uses the shared adaptive questions, and the teacher's questions in Camp Kanga Classroom.

## Comet Keys

A 3D rocket racing game in `games/comet-keys/` where typing is the only control. `README.txt` in that folder says what each file does. The texts players type are in `text.js`; ships, places and medals are in `data.js`; everything else in the shop is in `goods.js`. Nothing in the shop makes a player faster, and the game adjusts its bots and texts to each player. Friend races use the shared game codes in `games/lib/ftg-kit.js`, and are turned off inside Camp Kanga Classroom.

## Splatypus

A first person paint game in `games/splatypus/`. `README.txt` in that folder says what each file does. The splat cards are in `cards.js`, the blasters are in `blasters.js`, the arenas are in `maps.js` and `maps2.js`, and the four games are in `splat.js`, `turf.js` and `sprint.js`. It uses the shared adaptive questions, and the teacher's questions in Camp Kanga Classroom.
