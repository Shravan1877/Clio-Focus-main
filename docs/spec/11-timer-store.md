# Cliocus spec · part 11 · timer store

## 11. Timer store (`src/store/timer.ts`, zustand)

State: `{ t: TimerState, todayS: number, chipLine: string | null, excuseLine: string | null, notifGranted: boolean, hydrated: boolean, subjects }`. Settings live only in the settings store (`useSettings.getState().settings`). Actions run one at a time through a queue, so the tick and AppState events never interleave. Tested in `src/store/__tests__/timer.test.ts` with an in-memory fake DB.

Every action ends with: `saveTimerState(t)` → `syncNotifications(t, now)` → `set(...)`.

`Pending` (persisted inside `TimerState`, so a cold start still shows the right screen; `src/core/types.ts`):
```ts
type Pending =
  | { screen: 'done'; sessionId: number; minutes: number; books: number; seed: number; line: string;
      goalJustWon: boolean; showClionaLine: boolean }
  | { screen: 'left'; sessionId: number; minutes: number; books: number; seed: number; leftAt: number;
      leavesToday: number; line: string; excuseAvailable: boolean; gaveUp: boolean }
  | { screen: 'goal-won' };
```
`app/_layout.tsx` watches `t.pending`. When it is set and the current route is not `/${pending.screen}`, it calls `router.push('/' + pending.screen)`. The screen clears `pending` through its own action. T4 shows once per round: straight away in the app, otherwise the next time the app opens.

Actions (exact behaviour):

- **`hydrate(now)`**: load settings, timer state, subjects. If `t.leftAt !== null` → `handleReturn(now)`. Else run `tick(now)` (no sounds from here). Set `todayS = focusedToday(now)`. Set `chipLine`: if `countSessions() = 0` → line from `first_session`; else if `lastFinishedSession().endedAt` is more than `IDLE_OPEN_HOURS` ago → line from `idle_open`; else null. Set `notifGranted` from `Notifications.getPermissionsAsync()`. `hydrated = true`.
- **`tick(now, live = false)`**: `advance(t, now, settings)`. `live` = the screen's 1-second interval saw it happen: only then a completed round plays `ching()`. For each event: `focusCompleted` → `onFocusCompleted(event)`; `restEnded`, `sessionEnded` → nothing more (the engine already reset the round count and the excuse pass). Save if anything changed.
- **`onFocusCompleted(e)`** (internal): `finishSession(e.sessionId, 'completed', e.focusedS, e.endedAt)`. Run goal check (`docs/spec/13-goals.md`) → `{ milestoneLine, justWon }`. Line = `milestoneLine ?? pickLine('complete', { focusMin: e.focusedS/60, slots: { minutes } })`. `showClionaLine` = `settings.clionaLineDay !== today` (if true, set `clionaLineDay = today`). Set `pending = { screen: 'done', ..., minutes: round(e.focusedS/60), books: plannedBooks(e.focusedS), seed: t.roundStartedAt }`. Refresh `todayS`. (The success haptic plays when T4 mounts.)
- **`start(now)`**: runs `tick` first (an expired session resets), then only when `phase = 'idle'` and nothing is pending. `id = createSession({ startedAt: now, plannedS: focusMin*60, subjectId })`. `t = { ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: focusMin*60, elapsedBeforeS: 0, sessionId: id, leftAt: null, roundStartedAt: now }`. `chipLine = null`. `ching()`. (The light haptic comes from the primary button's release.) Book 1 lands now (hop).
- **`pause(now)`**: only in focus and running. `elapsedBeforeS = elapsedAt(t, now)`, `phaseStartedAt = null`.
- **`resume(now)`**: only when paused. `phaseStartedAt = now`.
- **`giveUp(now)`** (after the confirm sheet): only in focus. `focusedS = elapsedAt(t, now)`; `finishSession(sessionId, 'cancelled', focusedS, now)` (no leave row). `pending = { screen: 'left', gaveUp: true, line: copy.left.gaveUpLine, excuseAvailable: false, leavesToday: countLeavesToday(now), leftAt: now, minutes: round(focusedS/60), books: booksAt(t, now), seed: t.roundStartedAt, sessionId }`. `t = failRound(t, now)`. Keep-awake off. Refresh `todayS`.
- **`skipRest()`**: only in rest/long_rest. `t → idle` (phasePlannedS = focusMin*60, elapsedBeforeS 0).
- **`doneForNow()`** (T4): `t = endSession(t)`: idle, round 1, excuse pass back.
- **`markLeft(at)`**: only if `phase = 'focus'`, not paused, `leftAt = null`. Set `leftAt = at`.
- **`handleReturn(now)`**: if `leftAt = null` → `tick(now)` and return. `away = now - leftAt`. If `away < graceS*1000` → `leftAt = null`, return. Otherwise:
  1. `focusedS = elapsedAt(t, leftAt)`; `finishSession(sessionId, 'left', focusedS, leftAt)`; `addLeave(sessionId, leftAt, now, 1)`.
  2. `leavesToday = countLeavesToday(now)`; tier = `min(3, leavesToday)` (kept for the T5 chip; leave roasts don't use it, see 16.3).
  3. `pct = clamp(round(focusedS / session.planned_s * 100), 0, 100)`; `doneToday = countCompletedToday(now)` (the round just left has outcome `left`, so it isn't counted). `line = pickLine('leave', { tier, minutes: round(focusedS/60), focusMin: focusedS/60, pct, doneToday, leaves_today: leavesToday })`.
  4. `pending = { screen: 'left', sessionId, minutes: round(focusedS/60), books: booksFor(focusedS, plannedS), seed: t.roundStartedAt, leftAt, leavesToday, line, excuseAvailable: !t.excusePassUsed, gaveUp: false }`.
  5. `t = failRound(t, leftAt)` (roundsDone unchanged). Haptics: light per falling book, then warning (T5 plays them). Refresh `todayS`. No sound.
- **`excuse(now)`** (not `useExcuse`: the React Compiler reads `use…` names as hooks): only when `pending.screen = 'left'` and `excuseAvailable`. `reopenSession(sessionId)`; `uncountLastLeave(sessionId)`. `focusedS = session.focused_s`. `t = { ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: session.planned_s, elapsedBeforeS: focusedS, sessionId, leftAt: null, pending: null, roundStartedAt: session.started_at, excusePassUsed: true }`. Sets `excuseLine` (the `excuse` line), shown as a SpeechChip on the timer screen for 3 s, and returns it.
- **`clearPending(now, next?)`**: sets `pending = null`; if `next = 'goal-won'`, sets `pending = { screen: 'goal-won' }`.
- **`setSubject(id)`**: `setSetting('subjectId', id)`. Allowed in every phase; during focus it also moves the running round to the new subject (`setSessionSubject(sessionId, id)`).

`settings` store (`src/store/settings.ts`): `{ settings, load(), update(key, value) }`. `update` writes the DB and, if the key is `focusMin`, calls the timer store's `applyFocusLength()` (idle only: `t.phasePlannedS = focusMin*60`). Changes apply to the next phase.

## 11.T Tasks in the timer store (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).

**As built:** after a strike `onFocusCompleted` sets `taskId = 1` at once (mockup T4b: the top chip falls back to "just focus" when the strike lands), and the T4 line is `done.taskStruckLine` unless a milestone line is due.

- State: `subjects` → `tasks` (open and done-today, from `listTasks()`); `refreshSubjects` → `refreshTasks`. The current task is the settings key `taskId` (1 = "just focus").
- `start(now)`: if the current task is struck, deleted or archived, set `taskId = 1` first. `createSession({ startedAt, plannedS, taskId })`: the round carries `task_id`.
- `setSubject(id)` → `setTask(id)`: `setSetting('taskId', id)`; allowed in every phase; during focus it moves the running round (`setSessionTask`). Only open tasks or 1.
- `onFocusCompleted(e)` (live, or while the app was closed): `finishSession(…, 'completed', …)` and, when the session's task ≠ 1, `countRound(taskId, e.endedAt)` in the same transaction. The goal check runs after it (13.T). The pending T4 record gets `task: { title, done, planned, struck } | null` (null for "just focus"; `planned` null for a task with no round count). After a strike, leaving T4 sets `taskId = 1` ("next round" and "done for now").
- Failed rounds (`handleReturn` past grace, `giveUp`): nothing changes for tasks (no round counted, no strike). Their minutes still count toward the goal (13.T). T5 shows no task line.
- `excuse`: the reopened round keeps its `task_id`; it counts only if it later completes.
- `hydrate`: `archiveStruckBefore(today)`, then load tasks.
- Store tests (fake DB): a completed round on a 2-round task → done 1 of 2, no strike; the second → struck, `pending.task.struck`; a left and a given-up round → no change; "just focus" → `pending.task` null; a round moved mid-focus counts for the new task; restart (hydrate) after a strike → the task is struck, and archived the next day.

## 11.D Goal deadlines (Sravan, 6 Dec 2026; built)

- `goalCheck` runs for the goal the completed round counted toward (`goalOfTask`), either goal. `pending.goal` adds `kind`, `isWin`, `deadline` (T4's card); older records without them still show.
- `checkGoals(now)` → `evaluateGoals(now, phase === 'focus' ? roundStartedAt : null)` after a round ends (tick, give up, a leave via the `handleReturn` action), at the end of `hydrate` and after every `handleReturn`. Failures there never break the timer (caught).
