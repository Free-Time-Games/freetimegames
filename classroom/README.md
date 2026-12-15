# Camp Kanga Classroom (proof of concept)

A version of Camp Kanga that students can only use while a teacher is running a session.
It sits beside the public site and isn't linked from it.

| Page | Who it's for |
| --- | --- |
| `classroom/teacher.html` | Staff. Classes, sessions, live view, reports. Needs a login. |
| `classroom/` | Students. Type the code or scan the QR code, then tap a name. No login. |
| `classroom/teacher.html?demo` | Anyone. Made-up students, a made-up term of results, nothing leaves the computer. |

## Showing it to the admin team (about 5 minutes)

1. Open `classroom/teacher.html?demo` and press **Start session** on Room 12, then **Start session** again.
2. Pretend students join by themselves. Press **open the student page in a new tab** and pick a name.
3. Play Roo Bounce or Sky Stack. Put the two windows side by side and press **Pause everyone**.
4. Use **Change games and level** to lock everyone to Year 2 maths and watch the student's game change.
5. Tap a student to see each question, the answer they chose and how long it took.
6. Press **End session**, then set Session to **All sessions** to show a whole term.

The demo only works within one browser. To join from a real iPad, use a staff login.

## Letting a teacher in

The database is its own Supabase project, "Camp Kanga Classroom", in Sydney. It is already set up from `setup.sql`.

1. In that project, open **Authentication > Users > Add user**. Enter their email and a password, and tick **Auto Confirm User**.
2. Open **SQL Editor** and run this with their details (email in lower case):
   `insert into public.staff (email, name) values ('their.email@example.com', 'Their Name');`
3. Once only: under **Authentication > Sign In / Providers**, turn off **Allow new users to sign up**.

To take access away: `delete from public.staff where email = 'their.email@example.com';`

## Before using real students

- Get the school's approval to store student information in an online service first.
- Use a first name and last initial. Nothing else about a student is asked for or stored.
- Anyone with a live code can see that class's name list until the session ends.
- A student picks their own name, so one could pick someone else's. The teacher sees every name that joins and can remove it.
- This doesn't block the public Camp Kanga site or other websites. The school's web filter has to do that. A student who switches tabs shows as "On another tab" on the teacher's page.
- Deleting a student or a class deletes all of their answers.
- A free Supabase project pauses after about a week without use. Open the Supabase dashboard to wake it.

## How it works

- `engine.js` sits around each game. The shared question engine in `games/lib/ftg-maths.js` looks for it, uses the teacher's subjects and level, and reports every answer. On the public site it isn't there, so nothing changes.
- **Adjust to each student** aims for about 4 in 5 right. **Stay on Year X** never leaves that year.
- Summaries in `insights.js` are simple counting rules, not AI.
- Eight games have questions built in. Ten others stop for 3 questions every few minutes. Games that use their own separate questions are left out because their answers can't be tracked yet. The list is `GAMES` in `shared.js`.
