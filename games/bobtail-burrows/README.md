# Bobtail Burrows

A kid-friendly, roguelike dungeon adventure for Year 3/4 students, inspired by games like *The Binding of Isaac*. Every room you calm hides a torn page of the **Bush Book of Knowledge**, and students answer a Maths, English, Science or HASS question to restore it.

The whole game is a single file, `index.html`. It runs in any modern browser with no installation or build step.

## Playing

Open `index.html` in Chrome (Chromebooks work well), or host it with GitHub Pages (see below).

| Key | Action |
|---|---|
| W A S D | Move |
| Arrow keys | Throw Calm Berries |
| 1–4 | Answer questions |
| E | Drop a Pop Pod (try cracked walls!) |
| Space | Use your active item |
| Q | Open a Lucky Dip |
| Tab | See your stats |
| P | Open the Bush Book (pause) |
| Shift | Dash (once you have a dash item) |
| M | Sound on/off |

## What's inside

- The story of Bob the bobtail and Foxy the Sly, told in scenes between floors
- 6 floors with 15 bosses, 6 mini-bosses and champion critters. Nothing gets hurt: muddled creatures are calmed, and bosses become friends who share a real animal fact.
- 180 items, 83 synergies, 6 transformations, 12 active items and 11 trinkets
- 5 playable characters to unlock: Bob, Nina the Numbat, Quinn the Quokka, Edie the Echidna and Wally the Wombat
- Question types:
  - multiple choice
  - picture questions (clocks, fractions, coins, shapes, angles, arrays, symmetry)
  - typed spelling with read-aloud
  - typed times tables
- Adaptive difficulty: questions get easier after mistakes and harder after streaks
- An end-of-run review of every missed question


## Online co-op (2 players, 2 computers)

On the character screen, choose **2 players online**.

1. Player 1 clicks **Host a game** and gets a 4-letter room code.
2. Player 2 types the code, clicks **Join**, and picks a character.
3. Player 1 picks a character and presses **Start the adventure**.

How it plays:

- Each player uses the normal controls on their own computer.
- Coins, keys, Pop Pods and items are shared.
- Each player has their own hearts. If one runs out, they nap until the next room is calm.
- Questions take turns between Player 1 and Player 2, and both screens show every question.
- Player 1's computer runs the game. If Player 2 drops out, they can rejoin with the same code.

### Setting up Supabase (one time)

Online play uses Supabase Realtime "broadcast" messages. No database tables are needed.

1. Create a free project at [supabase.com](https://supabase.com).
2. In the project, open **Project Settings → API**. Copy the **Project URL** and the **anon public** key. The anon key is designed to be public, so it's safe to put in the page.
3. Open `index.html` and find this line (search for `const SUPA`):
   ```js
   const SUPA={url:'',key:''};
   ```
   Paste your values in:
   ```js
   const SUPA={url:'https://your-project.supabase.co',key:'your-anon-key'};
   ```
4. Re-upload `index.html` to Netlify or GitHub.
5. If your project's Realtime settings only allow private channels, switch that off so public broadcast channels can connect.

You can also enter the URL and key per computer under **Teacher settings**. Until Supabase is set up, online mode only works between two tabs on the same computer, which is handy for testing.

**How many pairs can play at once:** each pair sends about 15 messages a second, and Supabase counts each message both when it's sent and when it's received. The free plan allows 100 messages a second, which is roughly 3 pairs at the same time. The Pro plan (500 a second) handles roughly 15 pairs.

## Teacher settings

Teacher settings are on the title screen behind a password.

- **Default password:** `gumtree`
- You can change the password inside the settings. The new password is saved on that computer only, in the browser's local storage, so set it on each device you use.
- The password keeps casual players out. It isn't strong security, because a determined student could get around it with browser developer tools.

Settings include:
- which subjects to ask questions from
- which floor to start on (useful for testing bosses)
- story scenes on or off
- adaptive questions on or off
- typed answers on or off
- extra hearts
- testing modes (can't be hurt, unlock all characters)

Progress (unlocked characters, best runs, all-time pages restored) is also saved per computer in the browser.

## Hosting with GitHub Pages

1. Push this folder to a GitHub repository (or upload the files on github.com using **Add file → Upload files**).
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**. Select the `main` branch and the `/ (root)` folder, then click **Save**.
4. After a minute, your game will be live at `https://<your-username>.github.io/<repository-name>/`. Share that link with your students.

## Notes

- Spelling read-aloud uses the browser's built-in speech voice, so students need headphones in a classroom.
- The game loads the Fredoka and Patrick Hand fonts from Google Fonts. Without internet it falls back to system fonts and still works.
