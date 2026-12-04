WORD WILDS
An English game for primary school pupils: explore the school, befriend
creatures by answering English questions, battle gym leaders and teachers,
and finish the story. 151 creatures, plus the Wordsworth High expansion.

PLAY IT RIGHT NOW
Double-click index.html. It opens in your web browser and works offline.
Each player's progress is saved in that browser on that device.

PUT IT ONLINE (so pupils can play from a link)
Netlify (easiest): go to https://app.netlify.com/drop and drag this whole
folder onto the page. You'll get a link to share.
GitHub Pages also works: upload the files to a repository and turn on
Pages. index.html must be at the top level of the repository.

TEACHER SETTINGS
On the title screen, open Teacher settings to choose topics, difficulty,
story mode, sound, read-aloud, the mix of question types, and to write
your own questions.

OPTIONAL: PLAYING ONLINE AND THE CLASS DASHBOARD
Online rooms (trading, friend battles, exploring together) and the class
dashboard need a free Supabase project (https://supabase.com).
1. Create a project, then open Project Settings, then API Keys.
2. Put your Project URL and publishable key into online-config.js.
3. For the class dashboard, open the SQL Editor in Supabase, paste
   word-wilds-dashboard-setup.sql and press Run (once only).
4. In the game: Teacher settings, then Class dashboard. Choose a class
   code and PIN. Pupils join from the Save screen with the class code.
Everything except online play and the dashboard works without Supabase.
The dashboard stores only first names and game progress. Check your
school's policy before storing pupil data online.

UPDATING LATER
Replace only index.html. Keep online-config.js so your settings stay.
