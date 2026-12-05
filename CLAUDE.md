# CLAUDE.md — Cliocus (timer app)

This file describes the whole app exactly. `PHASES.md` says what to build, in what order. `DESIGN.md` **v2.1** (the focus timer's design spec, in this repo) is the visual reference. `design/Focus Timer Mobile UI.dc.html` is the HTML mockup of every screen (see rule 10).

**Read `docs/spec/21-update-1-dec-2026.md` first.** It records what changed on 1 Dec 2026 (design v2, the six Clio Lotties, the cosmetics kit, streaks and achievements). Where `docs/spec/21-update-1-dec-2026.md` and an older section disagree, `docs/spec/21-update-1-dec-2026.md` wins.

---

## 0. Rules for the coding agent (read first, every session)

1. Read `PHASES.md` (short). Open the phase file (`docs/phases/phase-N.md`) for the first unticked phase, read only the spec files on its Read line, do that phase only (see `PHASES.md` → "How to run").
2. Build exactly what this file and its spec files in `docs/spec/` say. Use the file paths, names, numbers, colours and copy given here. Do not redesign, rename, add features, or "improve" anything.
3. Do not add any package that is not listed in `docs/spec/02-stack-and-packages.md`. Install Expo and React Native packages with `npx expo install <name>` only (it picks versions that match the SDK). Never type version numbers by hand.
4. All user-facing text comes from `src/copy.ts` or `content/lines.en.json`. Never write UI text inline in a component.
5. All colours, sizes and fonts come from `src/theme.ts`. Never write a hex value or font name in a component.
6. If an API named here doesn't exist in the installed package version, read that package's type definitions in `node_modules`, use the closest equivalent, and write one line about it in the log at the bottom of `PHASES.md`. Do not switch libraries.
7. If something is unclear or two docs disagree on a small thing, pick the option that matches `DESIGN.md` v2.1 and the mockup, write it in the Decisions log in `PHASES.md`, and keep going. **Stop and ask only** for the cases in `PHASES.md` → "Stop and ask only for these".
8. At the end of a phase: run `npx tsc --noEmit` and `npx jest`. Both must pass. Then tick the phase's tasks in its phase file (`docs/phases/phase-N.md`), tick the phase in Status in `PHASES.md`, add a log line, add the phase's checks to the **Review list** in `PHASES.md`, commit, and stop.
9. Clio is always "it". Never "she" or "he", in code comments too.
10. For any UI work (layout, spacing, colours, type, components, states, animation), use the design references. Do not guess or invent a UI:
    - **STRICT (Sravan, 5 Dec 2026): how the UI looks follows the `design/` folder exactly** (`design/Focus Timer Mobile UI.dc.html` with `design/support.js`). Copy its layout, spacing, sizes, colours, font sizes, weights, line heights, letter spacing, radii, borders and component looks as they are. No tweaks of your own, not even "safety" ones (e.g. taller line heights against Android clipping). On how the UI looks, the mockup outranks every other doc, including `docs/spec/21-update-1-dec-2026.md` and `DESIGN.md`; where a section of this file or `src/theme.ts` differs, the mockup wins and that section is corrected to match. If a mockup value really breaks on the phone, don't change it silently: log it and add it to Waiting on Sravan. (`design/DESIGN-v1.md` and `design/archive/` are history, not references.)
    - `DESIGN.md`: the written design spec.
    - `design/Focus Timer Mobile UI.dc.html` (with `design/support.js`): the mockup of every screen. Before building or changing a screen, read that screen's markup and CSS in this file, plus anything it imports (e.g. `support.js`). Read the source; don't render it or take screenshots.
    - Order of authority (except how the UI looks, where the mockup comes first, see the strict rule above): `docs/spec/21-update-1-dec-2026.md` first, then `DESIGN.md` v2.1, then the rest of this file and `docs/spec/`, then the mockup. `DESIGN.md` v2.1 is newer than sections 1–20 (they were written from v1): where they disagree on looks, motion, Clio, copy or session rules, follow `DESIGN.md` and update the section here to match (phase 2A does this once).
    - Anything none of them covers: decide in the spirit of `DESIGN.md`, log it, keep going (rule 7).
    - Already decided (don't ask about these):
      - Platform: Android first. DESIGN.md's "iOS-first" and its 390 × 844 artboard are only the mockup's frame. Build for Android screen sizes (`CLAUDE.md` §1).
      - App name: Cliocus. Wherever DESIGN.md or the mockup says `{app}`, use `APP_NAME` from `src/config.ts`.
      - O1 headline: "Ohh so you wanna focus fr..." (`copy.hello.title`), keeping that exact casing. It is the signed-off exception to the all-lowercase rule.
    - Clio images come from `assets/lottie/` only (each mood's own Lottie; no PNGs), never from `design/`.
11. Do not read every spec file. Read only the spec files listed in your phase file's Read line, plus `docs/spec/21-update-1-dec-2026.md` (it wins over older sections).
12. For code that already exists (theme, config, engine, store, leave detection, db), read the source file in `src/`, not the spec section.

---

## 1. What the app is

A free focus timer for students, in the voice of Clio (the mascot from Cliona). Clio is a coworker at the next desk, not a pet: no feeding, care meters, streak threats or guilt. While the user focuses, Clio stacks books: book 1 lands on start, then one every 5 minutes. If the user leaves the app mid-focus, the stack falls over and Clio says something dry. Finished stacks go on the shelf in Stats.

Fixed rules:
- Free. No ads, no premium, no in-app purchases, no billing code.
- No account, no server, no analytics, no crash reporting that sends data. Everything stays on the phone.
- No AI calls. Every Clio line is pre-written in `content/lines.en.json`, `content/leave-roasts.en.json` or `src/copy.ts`.
- Cliona is mentioned in exactly three places: the "talk to clio" menu row, T4's note (first round-done screen of the day only), and the "talk to clio" row in P1's about group (Sravan, 6 Dec 2026).
- Android first. iOS must not be blocked, but iOS-specific work is not in scope.

### 1.1 Session rules (DESIGN.md §1.1)

| Rule | Value |
|---|---|
| Focus length | 25 min default · options 15 / 20 / 25 / 30 / 45 / 50 / 60 (`FOCUS_OPTIONS`) |
| Books | `ceil(focus ÷ 5)` per round. Book 1 lands on **start**, then one every 5 min (25 min → books at 0, 5, 10, 15, 20). |
| Rest | 5 min · long rest 15 min after every 4th round. Options in `src/config.ts`, set in P1. |
| Rest start | Automatic when focus ends, whether the app is open or not. |
| Next focus | Never automatic. Always a tap on "start". |
| Leaving | Switching to another app counts. **Locking the phone does not.** Moving between screens inside the app does not. |
| Grace | 8 s default (5 / 8 / 15 / 30). Back within grace → nothing happens. |
| After grace | The round fails (outcome `left`). The stack falls when the user comes back (T5). Minutes already focused still count toward today and goals; the round doesn't count as a stack. |
| Give up | Confirm sheet, then the round fails (outcome `cancelled`) and T5 shows its gave-up variant. Minutes count the same way. Not a leave. |
| "it was a call, i swear" | **Once per session** (not per round). Restores the stack and resumes the round at the time it stopped. Never offered after give up. |
| Pause | Allowed, no limit. Leaving while paused doesn't fail the round. |
| Session | Ends on "done for now", or 2 h after the last round (`SESSION_GAP_MS`). Round count and the "it was a call" pass reset. |
| Win goal | One per user: total hours, or hours before a date. Other picked goals are tracked without a target. |

---

## Spec map

Built status follows the ticked phases in `PHASES.md` (Phase 0, Phase 1, Phase 2A, Phase 2, Phase 3, Phase 4, Phase 5, Phase 6, Phase 7, Phase 8).

| § | Topic | File | Built already? |
|---|---|---|---|
| 2 | Stack and packages | `docs/spec/02-stack-and-packages.md` | yes |
| 3 | Repo layout | `docs/spec/03-repo-layout.md` | yes |
| 4 | `src/config.ts` (write exactly this) | `docs/spec/04-config.md` | yes |
| 5 | `src/theme.ts` (write exactly this) | `docs/spec/05-theme.md` | yes |
| 6 | UI components (`src/ui/`) | `docs/spec/06-ui-components.md` | yes |
| 7 | Clio (`src/clio/`) | `docs/spec/07-clio.md` | yes |
| 8 | Data (`src/db/`) | `docs/spec/08-data.md` | yes |
| 9 | Book stack (`src/ui/BookStack.tsx`, layout in `src/core/books.ts`) | `docs/spec/09-book-stack.md` | yes |
| 10 | Timer engine (`src/core/engine.ts`, pure) | `docs/spec/10-timer-engine.md` | yes |
| 11 | Timer store (`src/store/timer.ts`, zustand) | `docs/spec/11-timer-store.md` | yes |
| 12 | Leave detection | `docs/spec/12-leave-detection.md` | yes |
| 13 | Goals (`src/core/goals.ts`, pure + `src/db/goals.ts`) | `docs/spec/13-goals.md` | yes |
| 14 | Backup (`src/db/backup.ts`) | `docs/spec/14-backup.md` | yes |
| 15 | Notifications (`src/services/notifications.ts`) | `docs/spec/15-notifications.md` | yes |
| 16 | Clio's lines | `docs/spec/16-clio-lines.md` | yes |
| 17 | Screens | `docs/spec/17-screens.md` | yes |
| 18 | `src/copy.ts` (write exactly this) | `docs/spec/18-copy.md` | yes |
| 19 | App config | `docs/spec/19-app-config.md` | yes |
| 20 | Don'ts | `docs/spec/20-donts.md` | yes (rules, always apply) |
| 21 | Update · 1 Dec 2026 (read first) | `docs/spec/21-update-1-dec-2026.md` | yes |

**v1.1 (Phase 10, tasks):** sections 6, 8, 11, 13, 14, 16, 17 and 18 end with a `.T` subsection (tasks replace subjects). Those subsections are **not built** until Phase 10; ignore them in earlier phases. The design brief for the TS1 mockup is `docs/tasks-design-brief.md`.
