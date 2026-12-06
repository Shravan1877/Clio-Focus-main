# Cliocus spec · part 16 · clio lines

## 16. Clio's lines

### 16.1 File format (`content/lines.en.json`)
```json
{ "version": 1, "lines": [
  { "id": "leave_1_001", "bank": "leave", "tier": 1, "focus": "short", "goal": "any",
    "text": "{minutes} minutes. that's not a study session, that's a commercial break.", "spicy": null }
] }
```
| Field | Values |
|---|---|
| `bank` | `leave`, `excuse`, `nudge`, `complete`, `rest`, `goal_progress`, `goal_win`, `goal_missed`, `idle_open`, `first_session`, `notif_rest`, `notif_back`, `stats_peek` |
| `tier` | 1–3 for `leave`; 0 for everything else (0 matches any tier) |
| `focus` | `short` (< 5 min focused), `mid` (5–20), `long` (> 20), `any` |
| `goal` | `exams`, `studies`, `biz`, `work`, `any` |
| `pct` | optional, default `any`. Share of the planned time done when the user left: `early` (< 25%), `mid` (25–74%), `late` (≥ 75%), `any` |
| `today` | optional, default `any`. Focus rounds completed today before this one: `none` (0), `few` (1–2), `many` (3+), `any` |
| `text` | lowercase, slots in `{}`. ≤ 70 chars for lines in `lines.en.json` (DESIGN §2.1); leave roasts may run to 140 (16.3). |
| `spicy` | optional mild-swearing version, or null. In-app only: never in notifications or share images. |

Slots: `{minutes}`, `{leaves_today}`, `{nth}`, `{goal_target}`, `{hours_left}`, `{days_left}`, `{percent}`, `{hours_done}`, `{best_hour}`.

### 16.2 Picker (`src/core/lines.ts`, pure)

```ts
pickLine(all: Line[], bank: Bank, ctx: LineCtx, bag: BagIO, rng = Math.random): string
// LineCtx = { tier?: 1|2|3; focusMin?: number; pct?: number /* 0-100 */; doneToday?: number; goals: GoalKind[]; language: 'clean'|'spicy'; slots: Record<string,string> }
```
1. Candidates = lines where `bank` matches, `tier === 0 || tier === ctx.tier`, `focus === 'any' || focus === bucket(ctx.focusMin)`, `(pct ?? 'any') === 'any' || pct === pctBucket(ctx.pct)`, `(today ?? 'any') === 'any' || today === todayBucket(ctx.doneToday)`, `goal === 'any' || ctx.goals.includes(goal)`. `pctBucket(p)`: p < 25 `early`, p < 75 `mid`, else `late`. `todayBucket(n)`: 0 `none`, 1–2 `few`, 3+ `many`. An undefined `ctx.pct` or `ctx.doneToday` matches only `any` lines.
2. Key = `${bank}|${tier ?? 0}|${bucket ?? 'any'}|${pctBucket ?? 'any'}|${todayBucket ?? 'any'}|${[...goals].sort().join(',') || 'none'}`.
3. Load bag. Drop ids no longer in candidates. If empty → refill with all candidate ids shuffled (Fisher-Yates with `rng`); if the first id equals `lastShown` and there are 2+ ids, swap it with the second.
4. Pop ids from the front until one has every slot it uses present in `ctx.slots`. Save bag with the popped id as `lastShown`.
5. Text = `ctx.language === 'spicy' && line.spicy ? line.spicy : line.text`, slots replaced.
6. If nothing works, return `''` (screens hide empty lines).

`src/services/lineService.ts` wraps it: loads the JSON once, reads goals and language from the stores, passes the DB bag functions.

### 16.3 Leave roasts (decision 5 Dec 2026)
- File: `content/leave-roasts.en.json` (50 lines; readable copy with the spicy versions in `docs/roasts-leave.md`; if they differ, the JSON wins). Same format as 16.1 plus the `pct` and `today` fields. Every line is `bank: "leave"`, `tier: 0`, `focus: "any"`, `goal: "any"`.
- 9 groups: `pct` early / mid / late × `today` none / few / many, 5 or 6 lines each. The only slot is `{minutes}`, and early lines never use it (an early leave can be 0 minutes). 24 lines have a `spicy` version.
- `lineService` loads `lines.en.json` and `leave-roasts.en.json`, **drops every `bank: "leave"` line from `lines.en.json`** (the starter ones) and joins the rest. So leave lines come only from the roasts file, and `tier` no longer picks them (the leaves-today count still shows in T5's chip).
- Tone rules for new roasts: lowercase, ≤ 140 chars, roast the effort and never the person, no name-calling, no looks. Swearing only in `spicy`, used inside the sentence as seasoning, never as an insult aimed at the user.
- Tests (Phase 2A.4a): bucket edges (24 early, 25 mid, 74 mid, 75 late; 0 none, 2 few, 3 many); a roast comes back only for its own group; lines without `pct`/`today` still match any context; bag keys differ per group; and a file check that the roasts file has 50 unique ids, 5+ lines in each of the 9 groups, lowercase text ≤ 140 chars, only the `{minutes}` slot, no slot in early lines, and matching slots between `text` and `spicy`.

## 16.T Lines for tasks (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).

- **No new bank is required for v1.1.** T4's strike is a fixed copy line (as built from the mockup: `done.taskStruckLine`, "off the list. i didn't even have to nag.", shown as Clio's line in place of the complete line), and TS1's empty state is a fixed copy line (`tasks.emptyLine`); T4's Clio line stays the `complete` / `goal_progress` line.
- Optional later: a `task_done` bank (1 line on a strike, in place of `complete`) and a `task_added` bank (a chip on TS1 after adding). If Sravan wants them, add the bank names to `Bank` and to 16.1's table, with lines written by Sravan. Not in Phase 10 unless the lines are in the repo.
