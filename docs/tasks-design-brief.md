# Design brief: tasks (TS1) for Cliocus v1.1

Paste this into Claude Design together with `design/Focus Timer Mobile UI.dc.html` (and `design/support.js`). Add the new screens **to that same file**, in the same style, as new artboards next to the existing ones.

## What Cliocus is

A free focus timer for students. Clio, a small mascot, sits at the next desk and stacks a book for every 5 minutes you focus. Clio is "it", never "she" or "he". The voice is dry, short and **all lowercase** (the one exception is O1's headline). Android first; the mockup's 390 × 844 frame is fine.

## What's new

Tasks replace subjects. A task has a title (up to 40 characters), a goal (one of the user's 1 or 2 goals: "ace exams", "better at studies", "build a biz", "work"), and a number of rounds (1 to 4). Rounds show as dots, e.g. ●●○○ (2 of 4 done). A task is **struck off only by the timer** when its last round completes; there is no checkbox. "just focus" means no task.

## Screens to draw (light and dark for each)

1. **TS1 · tasks** (a sub-page like stats, goals and settings: same BackHeader, slides in from the right). A "+" to add, top right.
   - Open tasks **grouped by goal**: a small group label per goal (win goal first), then task rows: title, round dots, and an edit affordance. A long title (40 characters) must wrap or truncate cleanly.
   - A **done** section below: "today" (struck today; title struck through, muted, dots all filled), then "earlier".
   - **Empty state**: Clio (still, neutral), "no tasks yet.", the line `"just focus" works too. vague, but it works.`, and the primary button "+ new task".
2. **Task sheet (add / edit)**: a bottom sheet like the give-up and subject sheets (handle, sheet title, padding). Title field ("what are you doing?"), goal picker (the existing segmented control with the user's 1 or 2 goals; hidden with one goal), rounds stepper 1–4 (the existing stepper), primary "save", and in edit mode a quiet link "delete task".
3. **Delete confirm**: like the give-up sheet. "delete this task?" / "its rounds stay in your stats and goals. the task goes." / primary "delete" / quiet "keep it".
4. **T1 with the task chip**: the top bar's centre chip shows the task title (or "just focus"), same chip as today's subject chip, truncated when long.
5. **T6 · task sheet (picker)**: today's subject sheet with task chips ("just focus" first), "+ new task", "use {task}", and a quiet link "manage tasks". Show whether multi-round chips carry dots.
6. **T4 with task progress**: the existing round-done screen plus one line under Clio's line: "task: 1 of 2 rounds" with dots. A second T4 state for the **strike**: "struck off: biochem", all dots filled. Keep the today card and the win goal card exactly as they are.
7. **Menu sheet (T7)** with a new row "tasks" between goals and settings, same row style (teal icon tile).

## Style to keep (from the existing mockup)

- Font **Nunito** (500–900); tabular digits for numbers.
- Light: bg `#F5F1E8`, surface `#FFFFFF`, line `#E5DFD0`, line-strong `#D6CEBC`, ink `#2B2622`, ink-soft `#5C554B`, ink-muted `#766E62`, book-face `#DCEDE9` / border `#A8D2CA` / edge `#8DBFB5`, tint `#FDE6CF` / `#F6C79C` / `#EFAE73`.
- Dark: bg `#121722`, surface `#1A2030`, line `#2A3244`, line-strong `#3A4458`, ink `#EDE9E0`, ink-soft `#BFC3CC`, ink-muted `#9AA0AD`, book-face `#1D3333` / `#2C5050` / `#3A6666`, tint `#2E2318` / `#4A3420` / `#6A4A28`.
- Accents (both themes): orange `#F5821F` / edge `#C9650F` (primary button), teal `#39AAAA` / edge `#2B8888` (progress, selected, icon tiles). Text on accents `#2B2622`.
- 2 pt borders, the chunky bottom edges, radius 18 for cards, 12 for chips, the existing sheet, button, quiet link, card, chip, segmented and stepper components. Filled round dots in teal with the teal edge; empty dots outlined in line-strong.

## Must not change

T1–T5's layout, the book stack, Clio, the timer digits, the top bar's size and position, the T4 cards, the stats, goals and settings pages, the colours, type scale and spacing above. Only add what's listed here. No new colours, no new fonts, no emoji, no capitals.
