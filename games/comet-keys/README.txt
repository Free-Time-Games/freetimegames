COMET KEYS
A 3D rocket racing game for Camp Kanga. Typing is the only control. Everything is made in code: no picture or sound files, and nothing loads from outside the site.

What's in this folder
  index.html    the page, and the order the files load in
  style.css     menus and race display
  text.js       everything players type, in four levels, plus the practice words (add your own here)
  data.js       ships, pilots, Grand Tour places, leagues, missions and medals
  goods.js      everything else in the shop and its prices: paints, patterns, finishes, trails, lights, toppers, hats, name plates, titles, warps, celebrations, key sounds, typing screens and docks
  engine.js     the picture: glow, warp blur, and tools for making 3D shapes
  extras.js     how patterns, hats, toppers, lights, warps and celebrations are drawn
  ships.js      the first 20 ships, the pilots, flames and trails
  ships2.js     14 more ships and more pilots
  worlds.js     the first eight places to race
  worlds2.js    Coral Deep, Cloud Kingdom, Candy Comet and Neon Harbour
  hangar.js     the docks behind the menus, and the shop pictures
  race.js       the race, the bots and the camera
  net.js        races with friends (uses the shared game codes in ../lib/ftg-kit.js)
  audio.js      engine, effects and music
  progress.js   saving, coins, XP, rewards, and matching the game to the player
  ui.js         every menu
  arcade.json   the card on the Camp Kanga site

Good to know
  Every ship flies the same, and nothing in the shop makes anyone faster. Only typing does, so races with friends are fair.
  The game adapts. Bots fly near the player's own average speed and ease off or speed up with each result. Texts get harder or easier, are about 40 seconds long at the player's speed, and lean towards letters they miss or are slow to find. Players can turn off the text changes in Settings.
  Speed counts only the letters a player really typed. Letters skipped by a warp don't count.
  Progress is saved on the player's own device (localStorage, "ftg.cometkeys").
