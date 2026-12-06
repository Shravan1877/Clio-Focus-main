// Timer store (CLAUDE.md 11). Every action ends with saveTimerState → syncNotifications → set.
// Actions run one at a time (a queue), so the 1-second tick and AppState events never interleave.
import { create } from 'zustand';
import { COUNTDOWN_S, IDLE_OPEN_HOURS, START_COUNTDOWN } from '../config';
import { copy } from '../copy';
import {
  advance, booksAt, booksFor, elapsedAt, endSession, EngineEvent, failRound, initialState, isPaused, plannedBooks,
  wantsCountdown,
} from '../core/engine';
import { localDay } from '../core/format';
import { checkGoal, daysLeft, goalHours, goalOfTask } from '../core/goals';
import type { Pending, PendingTask, Settings, TaskRow, TimerState } from '../core/types';
import { activeGoals, evaluateGoals, setMilestone, setWon } from '../db/goals';
import { addLeave, countLeavesToday, uncountLastLeave } from '../db/leaves';
import {
  countCompletedToday, countSessions, createSession, finishCompletedRound, finishSession, focusedToday, getSession,
  lastFinishedSession, listSessions, reopenSession, setSessionTask,
} from '../db/sessions';
import { midnight } from '../db/db';
import { allTasks, archiveStruckBefore, getTask, listTasks } from '../db/tasks';
import { isOpen, NO_TASK } from '../core/tasks';
import { loadTimerState, saveTimerState } from '../db/timerState';
import { initLines, line } from '../services/lineService';
import { notificationsGranted, syncNotifications } from '../services/notifications';
import { ching } from '../services/sound';
import { DEFAULT_SETTINGS } from '../db/settings';
import { useProgress } from './progress';
import { useSettings } from './settings';

type FocusCompleted = Extract<EngineEvent, { type: 'focusCompleted' }>;

export interface TimerStore {
  t: TimerState;
  todayS: number;               // focused today, finished rounds only (the screen adds the running round)
  chipLine: string | null;      // first_session / idle_open line in the chip row
  excuseLine: string | null;    // shown for 3 s after "it was a call"
  notifGranted: boolean;
  hydrated: boolean;
  tasks: TaskRow[];             // listTasks(): open, struck and archived (not deleted, not "just focus")
  countdownEndsAt: number | null; // T1's 3-2-1 is running until then (memory only: a restart never resumes it)
  hydrate(now: number): Promise<void>;
  tick(now: number, live?: boolean): Promise<void>;
  start(now: number): Promise<void>;           // starts the round now (no countdown)
  beginStart(now: number): Promise<void>;      // T1's start: the countdown first (START_COUNTDOWN), then start
  finishCountdown(now: number): Promise<void>; // the countdown's end: the round starts at `now`
  cancelCountdown(): void;                     // "cancel", leaving the app or locking the phone: back to idle
  goAgain(now: number): Promise<void>;         // T5's "go again": T1 idle, same session; nothing starts
  pause(now: number): Promise<void>;
  resume(now: number): Promise<void>;
  giveUp(now: number, sessionId?: number): Promise<void>;  // sessionId: the round the confirm sheet was opened for
  skipRest(now: number): Promise<void>;
  doneForNow(now: number): Promise<void>;
  markLeft(at: number): Promise<void>;
  handleReturn(now: number): Promise<void>;
  excuse(now: number): Promise<string>;
  clearPending(now: number, next?: 'goal-won'): Promise<void>;
  setTask(id: number): Promise<void>;
  refreshTasks(): Promise<void>;
  applyFocusLength(): Promise<void>;
}

const settings = (): Settings => useSettings.getState().settings;
const EXCUSE_LINE_MS = 3000;

let queue: Promise<unknown> = Promise.resolve();
let afterFail = false;   // T5's "go again" was tapped and no round has started since (START_COUNTDOWN 'after_fail')
function run<T>(fn: () => Promise<T>): Promise<T> {
  const p = queue.then(fn);
  queue = p.catch(() => {});
  return p;
}

export const useTimer = create<TimerStore>((set, get) => {
  async function commit(t: TimerState, now: number) {
    await saveTimerState(t);
    syncNotifications(t, now);
    set({ t });
  }

  // Streak days, freezes and achievements (PHASES 7.4). Never lets a failure there break the timer.
  async function checkProgress(now: number) {
    await useProgress.getState().check(now).catch(() => {});
  }

  // The current task must be open; otherwise the timer goes back to "just focus" (8.T).
  async function fallBackIfClosed() {
    const id = settings().taskId;
    if (id === NO_TASK) return;
    const task = await getTask(id);
    if (!task || !isOpen(task)) await useSettings.getState().update('taskId', NO_TASK);
  }

  // Every goal's win or failure (deadlines, Sravan 6 Dec 2026): after a round ends, on app open and on return. A focus
  // round still running (or paused) that started before a deadline's end can still count, so it holds that verdict.
  async function checkGoals(now: number) {
    const t = get().t;
    await evaluateGoals(now, t.phase === 'focus' ? t.roundStartedAt : null).catch(() => {});
  }

  async function refreshToday(now: number) {
    set({ todayS: await focusedToday(now) });
  }

  // After a completed round, the goal it counted toward (CLAUDE.md 13, by task 13.T; either goal, deadlines): a win,
  // or the next 25/50/75 milestone and its line.
  async function goalCheck(sessionId: number, now: number) {
    const none = { numbers: null, milestoneLine: null as string | null, justWon: false };
    const [goals, tasks, session] = await Promise.all([activeGoals(), allTasks(), getSession(sessionId)]);
    const g = goalOfTask(tasks.find((x) => x.id === session?.taskId) ?? null, goals);
    if (!g?.targetHours) return none;
    const sessions = await listSessions(g.createdAt, now + 1);
    const kinds = goals.map((x) => x.kind);
    // by task (13.T): a round on the second goal's task doesn't move the win goal
    const afterH = goalHours(g, sessions, tasks, kinds);
    const beforeH = goalHours(g, sessions.filter((x) => x.id !== sessionId), tasks, kinds);
    const r = checkGoal({ goal: g, doneHBefore: beforeH, doneHAfter: afterH, now });
    let milestoneLine: string | null = null;
    if (r.justWon) await setWon(g.id, now);
    else if (r.milestone) {
      await setMilestone(g.id, r.milestone as 25 | 50 | 75);
      const slots: Record<string, string> = {
        percent: String(r.milestone), hours_left: String(Math.max(0, Math.ceil(g.targetHours - afterH))),
      };
      // days_left only with a deadline: lines that use it are skipped without one
      if (g.deadline) slots.days_left = String(Math.max(0, daysLeft(g.deadline, now)));
      milestoneLine = line('goal_progress', { slots }) || null;
    }
    return {
      numbers: { beforeH, afterH, targetH: g.targetHours, kind: g.kind, isWin: g.isWin, deadline: g.deadline },
      milestoneLine, justWon: r.justWon,
    };
  }

  async function onFocusCompleted(t: TimerState, e: FocusCompleted, now: number): Promise<TimerState> {
    // the session ends and the round counts on its task in one transaction (11.T); failed rounds never get here
    const counted = await finishCompletedRound(e.sessionId, e.focusedS, e.endedAt);
    const task: PendingTask | null = counted && {
      id: counted.id, title: counted.title, done: counted.roundsDone, planned: counted.roundsPlanned,
      struck: counted.doneAt === e.endedAt,
    };
    // struck off: the chip falls back to "just focus" at once (mockup T4b)
    if (task?.struck && settings().taskId === task.id) await useSettings.getState().update('taskId', NO_TASK);
    if (counted) set({ tasks: await listTasks() });
    const goal = await goalCheck(e.sessionId, now);
    const minutes = Math.round(e.focusedS / 60);
    // a goal milestone line wins; then the strike line (mockup T4b); else the usual complete line
    const text = goal.milestoneLine ?? (task?.struck ? copy.done.taskStruckLine
      : line('complete', { focusMin: e.focusedS / 60, slots: { minutes: String(minutes) } }));
    const today = localDay(now);
    const showClionaLine = settings().clionaLineDay !== today;
    if (showClionaLine) await useSettings.getState().update('clionaLineDay', today);
    await refreshToday(now);
    const pending: Pending = {
      screen: 'done', sessionId: e.sessionId, minutes, books: plannedBooks(e.focusedS),
      seed: t.roundStartedAt ?? e.endedAt, line: text, goalJustWon: goal.justWon, showClionaLine, goal: goal.numbers, task,
    };
    return { ...t, pending };
  }

  // `live`: the app is open and saw it happen (the 1-second tick). Only then does the round-end ching play.
  async function tick(now: number, live: boolean) {
    const before = get().t;
    const { state, events } = advance(before, now, settings());
    let t = state;
    let ended = false;
    for (const e of events) {
      if (e.type !== 'focusCompleted') continue;
      t = await onFocusCompleted(t, e, now);
      ended = true;
      if (live) ching();
    }
    if (t !== before) await commit(t, now);
    if (ended) { await checkGoals(now); await checkProgress(now); }
  }

  async function handleReturn(now: number) {
    const t = get().t;
    if (t.leftAt === null) return tick(now, false);
    const s = settings();
    if (now - t.leftAt < s.graceS * 1000) {
      await commit({ ...t, leftAt: null }, now);
      return tick(now, false);
    }
    const leftAt = t.leftAt;
    const sessionId = t.sessionId!;
    const focusedS = Math.min(elapsedAt(t, leftAt), t.phasePlannedS);
    await finishSession(sessionId, 'left', focusedS, leftAt);
    await addLeave(sessionId, leftAt, now, true);
    const leavesToday = await countLeavesToday(now);
    const tier = Math.min(3, Math.max(1, leavesToday)) as 1 | 2 | 3;
    const pct = Math.max(0, Math.min(100, focusedS / t.phasePlannedS * 100));  // not rounded: 24.6 % is still early
    const doneToday = await countCompletedToday(now);
    const minutes = Math.round(focusedS / 60);
    const text = line('leave', {
      tier, focusMin: focusedS / 60, pct, doneToday,
      slots: { minutes: String(minutes), leaves_today: String(leavesToday) },
    });
    const pending: Pending = {
      screen: 'left', sessionId, minutes, books: booksFor(focusedS, t.phasePlannedS), seed: t.roundStartedAt ?? leftAt,
      leftAt, leavesToday, line: text, excuseAvailable: !t.excusePassUsed, gaveUp: false,
    };
    await refreshToday(now);
    await commit({ ...failRound(t, leftAt, s), pending }, now);
    await checkProgress(now);   // goals: the handleReturn action and hydrate check them after this
  }

  async function start(now: number) {
    set({ countdownEndsAt: null });
    await tick(now, false); // a session that ran out (2 h gap) resets first
    const t = get().t;
    if (t.phase !== 'idle' || t.pending) return;
    await fallBackIfClosed(); // a struck, deleted or archived task never gets a new round
    const s = settings();
    const plannedS = s.focusMin * 60;
    const id = await createSession({ startedAt: now, plannedS, taskId: s.taskId });
    afterFail = false;
    set({ chipLine: null, excuseLine: null });
    ching();
    await commit({
      ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: plannedS, elapsedBeforeS: 0,
      sessionId: id, leftAt: null, roundStartedAt: now,
    }, now);
  }

  return {
    t: initialState(DEFAULT_SETTINGS),
    todayS: 0,
    chipLine: null,
    excuseLine: null,
    notifGranted: false,
    hydrated: false,
    tasks: [],
    countdownEndsAt: null,

    hydrate: (now) => run(async () => {
      const t = await loadTimerState(settings());
      set({ countdownEndsAt: null });                  // a countdown never survives a restart: T1 idle, nothing started
      await archiveStruckBefore(midnight(now), now);  // yesterday's struck tasks leave "done today"
      set({ t, tasks: await listTasks() });
      await fallBackIfClosed();
      await initLines();
      if (t.leftAt !== null) await handleReturn(now);
      else await tick(now, false);
      await refreshToday(now);
      let chipLine: string | null = null;
      if ((await countSessions()) === 0) chipLine = line('first_session');
      else {
        const last = await lastFinishedSession();
        if (last?.endedAt && now - last.endedAt > IDLE_OPEN_HOURS * 3_600_000) chipLine = line('idle_open');
      }
      set({ chipLine: chipLine || null, notifGranted: await notificationsGranted() });
      await commit(get().t, now); // opening the app cancels whatever was pending
      await checkGoals(now);      // a deadline may have passed
      await checkProgress(now);   // a day may have passed: freezes, breaks
      set({ hydrated: true });
    }),

    tick: (now, live = false) => run(() => tick(now, live)),

    start: (now) => run(() => start(now)),

    // Nothing is saved, scheduled or played during the countdown; the round's clock, book 1, the notifications and
    // the ching all start in start(), when it ends.
    beginStart: (now) => run(async () => {
      await tick(now, false);
      const t = get().t;
      if (t.phase !== 'idle' || t.pending || get().countdownEndsAt !== null) return;
      if (!wantsCountdown(START_COUNTDOWN, afterFail) || COUNTDOWN_S <= 0) return start(now);
      set({ countdownEndsAt: now + COUNTDOWN_S * 1000 });
    }),

    finishCountdown: (now) => run(async () => {
      const end = get().countdownEndsAt;
      if (end === null || now < end) return;
      await start(now);
    }),

    cancelCountdown: () => { if (get().countdownEndsAt !== null) set({ countdownEndsAt: null }); },

    goAgain: (now) => run(async () => {
      const t = get().t;
      if (t.pending?.screen !== 'left') return;
      afterFail = true;
      await commit({ ...t, pending: null }, now);
    }),

    pause: (now) => run(async () => {
      const t = get().t;
      if (t.phase !== 'focus' || isPaused(t) || t.leftAt !== null) return;
      await commit({ ...t, elapsedBeforeS: elapsedAt(t, now), phaseStartedAt: null }, now);
    }),

    resume: (now) => run(async () => {
      const t = get().t;
      if (!isPaused(t)) return;
      await commit({ ...t, phaseStartedAt: now }, now);
    }),

    giveUp: (now, sessionId) => run(async () => {
      const t = get().t;
      if (t.phase !== 'focus' || t.sessionId === null) return;
      if (sessionId !== undefined && sessionId !== t.sessionId) return; // a confirm left over from an older round
      const focusedS = Math.min(elapsedAt(t, now), t.phasePlannedS);
      await finishSession(t.sessionId, 'cancelled', focusedS, now);
      const pending: Pending = {
        screen: 'left', sessionId: t.sessionId, minutes: Math.round(focusedS / 60), books: booksAt(t, now),
        seed: t.roundStartedAt ?? now, leftAt: now, leavesToday: await countLeavesToday(now),
        line: copy.left.gaveUpLine, excuseAvailable: false, gaveUp: true,
      };
      await refreshToday(now);
      await commit({ ...failRound(t, now, settings()), pending }, now);
      await checkGoals(now);
      await checkProgress(now);
    }),

    skipRest: (now) => run(async () => {
      const t = get().t;
      if (t.phase !== 'rest' && t.phase !== 'long_rest') return;
      await commit({ ...t, phase: 'idle', phaseStartedAt: null, phasePlannedS: settings().focusMin * 60, elapsedBeforeS: 0 }, now);
    }),

    doneForNow: (now) => run(async () => {
      afterFail = false;
      set({ countdownEndsAt: null });
      await commit(endSession(get().t, settings()), now);
    }),

    markLeft: (at) => run(async () => {
      const t = get().t;
      if (t.phase !== 'focus' || isPaused(t) || t.leftAt !== null) return;
      await commit({ ...t, leftAt: at }, at);
    }),

    // back in the app: a deadline may have passed while it was away
    handleReturn: (now) => run(async () => { await handleReturn(now); await checkGoals(now); }),

    excuse: (now) => run(async () => {
      const t = get().t;
      const p = t.pending;
      if (!p || p.screen !== 'left' || !p.excuseAvailable) return '';
      const sess = await getSession(p.sessionId);
      if (!sess) return '';
      await reopenSession(sess.id);
      await uncountLastLeave(sess.id);
      const text = line('excuse');
      set({ excuseLine: text || null });
      if (text) setTimeout(() => { if (get().excuseLine === text) set({ excuseLine: null }); }, EXCUSE_LINE_MS);
      await refreshToday(now);
      await commit({
        ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: sess.plannedS, elapsedBeforeS: sess.focusedS,
        sessionId: sess.id, leftAt: null, pending: null, roundStartedAt: sess.startedAt, excusePassUsed: true,
      }, now);
      return text;
    }),

    clearPending: (now, next) => run(async () => {
      await commit({ ...get().t, pending: next === 'goal-won' ? { screen: 'goal-won' } : null }, now);
    }),

    setTask: (id) => run(async () => {
      if (id !== NO_TASK) { // only open tasks or "just focus"
        const task = await getTask(id);
        if (!task || !isOpen(task)) return;
      }
      await useSettings.getState().update('taskId', id);
      const t = get().t;
      if (t.phase === 'focus' && t.sessionId !== null) await setSessionTask(t.sessionId, id);
    }),

    refreshTasks: () => run(async () => { set({ tasks: await listTasks() }); }),

    applyFocusLength: () => run(async () => {
      const t = get().t;
      if (t.phase !== 'idle') return;
      const s = settings();
      await saveTimerState({ ...t, phasePlannedS: s.focusMin * 60 });
      set({ t: { ...t, phasePlannedS: s.focusMin * 60 } });
    }),
  };
});
