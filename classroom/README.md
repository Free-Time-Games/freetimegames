# Camp Kanga Classroom (proof of concept)

A version of Camp Kanga that students can only use while a teacher is running a session.
It sits beside the public site and isn't linked from it.

| Page | Who it's for |
| --- | --- |
| `classroom/teacher.html` | Staff. Classes, sessions, live view, reports. Needs a login. |
| `classroom/` | Students. Type the code or scan the QR code, then tap a name. No login. |
| `classroom/teacher.html?demo` | Anyone. Made-up students, a made-up term of results, nothing leaves the computer. |

## Showing it to the admin team (about 5 minutes)

1. Open `classroom/teacher.html?demo` and press **Start session** on Room 12. Tap a template such as **Number facts**, then press **Start session** in the bar at the bottom. **Show code on board** shows the code, the time counting down and a link to send. **Copy link** copies it for Teams or an email.
2. Pretend students join by themselves. Press **open the student page in a new tab** and pick a name.
3. Play Word Wilds or Digit Derby. Put the two windows side by side and press **Pause everyone**.
4. Press **Change games and questions**, then **Choose areas** next to Maths. Type "7 times", pick the 7 times table and save. The student's next question changes.
5. Tap a student for a quick overview: questions answered, how many right, time playing, their question level, and what's going well or tricky this session. **See all their results** opens their full report in a new tab, and **Their latest questions** shows each question and answer. **Change level or areas** gives that student their own plan.
6. Press **End session**, then set Session to **All sessions** to show a whole term. Press **Students** and step through the subject tabs.

The demo only works within one browser. To join from a real iPad, use a staff login.

## My classes

- Each teacher sees their own classes. **Show all classes** adds every class other staff have shared, with the teacher's name on each. It starts off unticked, and stays as it was until that browser tab is closed. For specialists (`staff.all_classes` true) it starts ticked. Classes are listed in year level order.
- New classes are shared with other staff unless the teacher unticks **Let other staff use this class**.

## Starting a session quickly

- **Quick start** on a class card opens a session straight away: every subject, every game, each student at their own level, with no time limit (the teacher ends it). It does not replace the choices saved from the last normal session.
- **Select multiple classes** on My classes turns the cards into tick boxes, for events with students from different classes. The ticked classes share one session and one code. Students tap their class, then their name. Everyone starts at their own year level in every subject, unless the teacher picks something else under "Choose subjects and games". Each answer counts in the student's own class report. A class can only be in one session at a time. In the database this is `sessions.class_ids` (empty for a normal session).
- **Students never see or change their level.** In class, games hide levels and level choices, and only the teacher's settings and the automatic adjusting move them.
- **Start session opens on ready-made templates.** A teacher taps one card, such as This term, Number facts or Spelling and sounds, then presses start. The bar at the bottom always shows what's chosen, and its Start button. The first card is **Same as last time** once a class has had a session (it remembers the template's name). A new class starts on **This term**, and a combined session on **A bit of everything**. **More ready-made templates** has the rest, by Maths, English and other learning areas. The list is `READY` in `teacher-session.js`: each one names whole topics or exact skills, and only those with questions for the class's year levels are used, so a Pre-primary class and a Year 6 class get different questions from the same card. A card with nothing for the class isn't shown.
- **Change the details** is folded away under the templates. It has everything else: the year level, exact areas, school planning by term, which games, and saving your own template. Any change there makes the bar say "Your own choices".
- **Starting year level** (under Change the details) always opens on the class's own. In a class with more than one, "Years 3 and 4" starts each student at their own year. Picking a single year puts both year groups on it.
- **Subject areas:** tap as many as you like. Games that can ask about it turn on, and the rest turn off. Games turned off by hand stay off when more subjects are added.
- **Classes with more than one year level:** tap every year when adding the class, and type each year's names in its own box. Change a student's year on the **Edit** page.
- **Pre-primary** is a year level like any other, for a class, a student, one subject or a whole session. Its questions are short and use pictures, but children still need some help reading them. With **Adjust to each student**, Year 1 students move down to Pre-primary questions by themselves if they need them, and back up when they're ready. New Year 1 students see a few from the start. **Stay on Year 1** never goes below Year 1.
- **My templates:** set a session up, then press **Save these choices** at the bottom of Change the details. Saved templates show as cards under My templates. It keeps the subjects, areas, games and time, and works with any class. It uses that class's own year level, and a template saved on a school term picks up that term's areas for the class's year. Each teacher sees only their own templates.
- **Strategy and problem solving games** never ask questions. They're off until a teacher turns them on.

## Names and game progress

- A name locks to one device as soon as a student takes it, and shows as taken on every other device within a few seconds. It stays locked until the session ends, the student presses **Leave the session**, or the teacher presses **Unlock name** (shown next to anyone who has disconnected). The same device can always carry on.
- Students can't type a name in any game. Camp Prankster, Digit Derby, Bush Bash and Word Wilds all use the name on the class list.
- Coins, levels and best scores are saved with the student, not the device, so they carry on wherever they sign in next. Nothing from the class is left in the device's own game saves, and the public site's saves aren't touched.

## Choosing questions

- **By school planning:** when starting a session, tap the **This term** card, or open Change the details and press a term under **Use our school planning**. It fills in what that year level is taught that term, in every subject that is on. Any area can still be changed. The same terms are in the **Choose areas** window.
- **For the class:** pick subjects when starting a session. Each one stays on everything, or use **Choose areas** for whole topics (Fractions) or exact skills (7 times table, food chains). Music, Noongar, Indonesian, Japanese, French and Chinese only go down to the topic.
- **For some students:** on the class's **Edit** page, tick one or more students and press **Change chosen students**. Set a year level overall, a different one for one subject, or their own areas. Their plan is used in every session until it's changed. A subject that is off for the session stays off for them.
- Games that don't suit the chosen areas are greyed out with the reason.

## WA Curriculum links

- **WA Curriculum** at the top of every page shows, for each year and subject, what the questions cover, partly cover or don't cover, with a link to the official document. It can be printed.
- The same match shows beside each skill in **Choose areas**, in a skill's pop-up in the reports, and under **What to teach next** and **How to help**, including when they're printed.
- It is our own short summary, matched from search extracts because the official site blocks automated reading. **A teacher should check it.** Lines marked **Check the year** haven't been confirmed for that year.
- To fix a line, edit `curriculum.js` (the format is explained at the top), then run `CKCurr.check()` in the browser console on the teacher page. Deleting the `?` after a line's first symbol takes off **Check the year**.

## Letting a teacher in

The database is its own Supabase project, "Camp Kanga Classroom", in Sydney. It is already set up from `setup.sql`.

1. In that project, open **Authentication > Users > Add user**. Enter their email and a password, and tick **Auto Confirm User**.
2. Open **SQL Editor** and run this with their details (email in lower case):
   `insert into public.staff (email, name, new_password) values ('their.email@example.com', 'Their Name', true);`
   With `new_password` set to true, they choose their own password the first time they sign in, and can't do anything else until they have.
3. Once only: under **Authentication > Sign In / Providers**, turn off **Allow new users to sign up**.

To take access away: `delete from public.staff where email = 'their.email@example.com';`

## Before using real students

- Get the school's approval to store student information in an online service first.
- Use a first name and last initial. Nothing else about a student is asked for or stored.
- Anyone with a live code can see that class's name list until the session ends.
- A student picks their own name, so one could pick someone else's. The teacher sees every name that joins and can remove it.
- This doesn't block the public Camp Kanga site or other websites. The school's web filter has to do that. A student who switches tabs shows as "On another tab" on the teacher's page.
- Deleting a student or a class deletes all of their answers and game progress.
- A free Supabase project pauses after about a week without use. Open the Supabase dashboard to wake it.

## How it works

- `engine.js` sits around each game. The shared question engine in `games/lib/ftg-maths.js` looks for it, uses the teacher's subjects and level, and reports every answer. On the public site it isn't there, so nothing changes.
- **Adjust to each student** aims for about 4 in 5 right. **Stay on Year X** never leaves that year.
- Reports go from a quick look to the detail: **Overview**, then **Subjects** (every student on the year scale, the class over time, every skill) or **Compare students**, then one skill or one student. `insights.js` works out the numbers, `teacher-charts.js` draws the charts and `teacher-reports.js` lays out the pages.
- Every student is compared with their own year level. Orange means below or needs work, grey means on track, blue means above or strong. It's practice in games, not NAPLAN or a formal assessment, and each report says so.
- Summaries in `insights.js` are simple counting rules, not AI.
- The list of games is `GAMES` in `shared.js`. 19 ask the teacher's questions, and 10 strategy games have none. PSRoyale, Stitch Shop, Fruit Chop and Number Snake are left out of the classroom but are still on the public site.
- Game progress is kept in the `saves` table. `engine.js` swaps each game's `localStorage` for the student's saves before the game starts, so games need no changes to take part.
- Reports open on the current school term. The dates are `STARTS` in `planning.js` and need a new line each year.
- `bank.js` holds every topic and skill a teacher can choose. The other `bank-` files hold the questions: maths, English, science, HASS, `bank-other.js` (technologies, health, arts, Italian and a few extra maths and English skills) and `bank-more.js`. `bank-pp.js` holds the Pre-primary questions. Levels go two to a year: -1 and 0 are Pre-primary, 1 and 2 are Year 1, up to 12. A new skill added there shows up on the teacher's page by itself. `bank-science.js` explains the format at the top.
- `planning.js` holds the school's planning: what each pair of years is taught in each term. Teachers can pick a term when they start a session, when they choose areas, and in a student's own plan. To change it, edit the lists in that file, then run `CKPlan.check()` in the browser console on the teacher page. It lists any names that don't match a skill. Keep students' and teachers' names out of it, because the file is public.
- Puberty and detailed child safety lessons are in the school's planning but left out on purpose. They don't suit games.
- Games reach the class through `window.CKG`, set in `games/lib/ftg-pause.js`. It is empty on the public site, so every class change in a game checks for it first.
- A student's plan is kept in `students.plan`, such as `{"maths": {"year": 2, "focus": ["Addition"]}}`.
