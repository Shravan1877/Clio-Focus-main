# Cliocus-Gamification.md — Achievements, streaks and prizes for Cliocus

Applies to: Cliocus (the focus timer app) only. Chat has its own file: `clio-chat-gamification.md`.
Status: v1 draft, updated 2026-11-29 (expression prize replaced with a prop). Names, lines and prizes below were chosen by the founder. Items marked **OPEN** are not decided yet; the defaults Claude builds with are in the repo's `docs/spec/21-update-1-dec-2026.md` (21.4).

---

## 1. Principles

Agreed, shared with the chat file:
1. **Show the prize first.** Every achievement card shows the cosmetic Clio would wear, locked or as a silhouette, next to the goal.
2. **Show progress** with a bar (for example "7 of 10 sessions").
3. **Clio roots for it, selfishly.** It wants the item for itself and never says "I'm proud of you". Nudge only when the user is one or two steps away, at most once per session.
4. **Guilt comes from loss, not from Clio's feelings.** Break messages point at what the user threw away and roast the effort. Never "Clio is sad you left".
5. **Roast effort, never looks or things users can't change.** Swearing is occasional seasoning, not in every line.
6. **No "best friend" wording anywhere.**
7. **Clio is "it". English only.**
8. **Keep the feud objects off the prizes**: roses, mint, square-framed glasses, wooden water bottles and sticky notes.

Specific to Cliocus:
9. **A streak day means hitting the daily focus goal**, not just opening the app or finishing one session.
10. **Cliocus has a streak freeze.** Chat does not.
11. **Do not reward marathons or late nights.** This app is used by students. No achievement is earned by one extremely long session or by staying up.
12. **Fail achievements are one-time unlocks with joke prizes.** Nobody should want to grind them.
13. **No doomscroll-pass achievements yet.** Those wait until the app-blocking idea is built.

---

## 2. Core moments

| Key | Achievement | Trigger | Description | Prize |
| :-- | :-- | :-- | :-- | :-- |
| `cliocus_first_daily_goal` | **Look Who Showed Up** | First time hitting the daily goal | You hit your daily goal for the first time. Clio is stunned and checking the receipts. | Oversized participation trophy |
| `cliocus_streak_7` | **Seven Days of Not Being a Disaster** | 7-day streak | A week of hitting your goal. Clio has upgraded you from "concerned" to "cautiously suspicious". | Cardboard knight armor |
| `cliocus_streak_break_8` | **Rest in Pieces** | A streak of 8+ days breaks | A week-plus streak, dead. Clio picked out a tiny coffin, and you're paying for the damn thing. | Tiny coffin |
| `cliocus_first_freeze` | **Frozen, Allegedly** | First streak freeze used | Used a streak freeze for the first time. Clio is pretending not to notice you needed it. | Block of ice, dripping |

Notes:
- *Rest in Pieces*: a streak of **8 or more days** breaks. **OPEN**: confirm the number.
- Each streak and freeze reward is given **once**. If someone breaks and rebuilds, the roast can repeat but the item is not given again. **OPEN**: should *Rest in Pieces* be one-time too? (Default: yes.)

---

## 3. Total focus time

| Key | Achievement | Total | Description | Prize |
| :-- | :-- | :-- | :-- | :-- |
| `cliocus_hours_1` | **The Longest Hour of Your Life** | 1 hour | An entire hour of focus. Clio converted it to sneezes, got a big number, and is deeply unimpressed. | Torso-sized hourglass |
| `cliocus_hours_10` | **Paid in Nothing** | 10 hours | Ten hours of focus. That's more than a workday, and nobody paid you shit for it. | Dinner-plate headphones |
| `cliocus_hours_50` | **Two Days Stolen Back** | 50 hours | Fifty hours. That's two whole days you took back from the algorithm. | Desk fort background |
| `cliocus_hours_100` | **Monk Mode, Budget Edition** | 100 hours | A hundred hours of sitting still on purpose. Clio would send you to a mountain, but you'd bring your phone. | Mildly annoyed monk robe |
| `cliocus_hours_500` | **Final Boss of Sitting Still** | 500 hours | Five hundred hours. By Clio's math that's three weeks without blinking, which is a fucking medical concern. | Ascended form with thunder aura |

## 4. Sessions completed

| Key | Achievement | Sessions | Description | Prize |
| :-- | :-- | :-- | :-- | :-- |
| `cliocus_sessions_10` | **Ten Down, Who's Counting** | 10 | Ten sessions finished. Clio's counting, because you clearly aren't. | Tiny abacus |
| `cliocus_sessions_50` | **Sad Little Habit** | 50 | Fifty sessions. Clio would call it hustle culture, but it's more of a sad little habit. | Safety goggles |
| `cliocus_sessions_250` | **Clocked In** | 250 | Two hundred fifty sessions. HR wants a word about your overtime. | Lanyard with blurry ID |
| `cliocus_sessions_1000` | **Part of the Furniture** | 1000 | A thousand sessions. Clio started charging rent on your chair. | Immortal cactus |

## 5. Fail achievements (one-time unlocks)

| Key | Achievement | Trigger | Description | Prize |
| :-- | :-- | :-- | :-- | :-- |
| `cliocus_abandon_first` | **Caught Red-Handed** | First time leaving mid-session | Left in the middle of a session. Clio saw. Clio saw everything. | Cone of shame |
| `cliocus_abandon_10` | **Repeat Offender** | 10 abandoned sessions | Ten abandoned sessions. Clio keeps a file on you, and it's thicker than your syllabus. | "DISTRACTED" jumpsuit |
| `cliocus_abandon_50` | **Professional Disappointment** | 50 abandoned sessions | Fifty abandoned sessions. At this point it's a hobby, and a fucking committed one. | "World's Okayest Focus" certificate |
| `cliocus_speedrun_fail` | **Speedrun to Failure** | A session ended in under a minute | Ended a session in under a minute. That's not quitting, that's a world record. | Tiny smoking sneakers |

Note: the descriptions contain occasional swearing. Inside the app, show the clean version unless the user turned on **spicy** (DESIGN.md §2.1): replace "shit"/"fucking"/"damn" with a dry alternative and log it.

---

## 6. Streak freeze (proposed rule, used as the default)

- A user earns one freeze for each completed week of streak.
- A user can hold at most **two** freezes.
- Freezes can never be bought.
- A freeze is used automatically on a missed day.

**OPEN**: does the streak ladder go beyond the first week (14, 30, 60, 100 days, as in chat)? Not in v1.

---

## 7. Data notes

- Cliocus is offline and free for everyone. Every session, daily-goal hit, freeze use and unlock is its own record. Streaks, totals and counts are computed from the records, never stored as a number.
- Achievements and cosmetic grants use deterministic ids (UUIDv5 of `achievement:<key>`), so the same unlock twice becomes one record.
- "Today" follows the user's local midnight. Each event stores the user's local date.
- Offline streaks can be faked by changing the phone's date. That's accepted for free apps.
- Cosmetic prizes go into the shared cosmetic inventory (the clio-cosmetics kit).
