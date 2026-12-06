// Timer store flows (CLAUDE.md 11) against an in-memory fake of the DB repos.
import type { GoalRow, Outcome, TaskRow, TimerState } from '../../core/types';

type S = { id: number; startedAt: number; plannedS: number; focusedS: number; endedAt: number | null; outcome: Outcome; excuseUsed: boolean; taskId: number };
type L = { sessionId: number; leftAt: number; backAt: number | null; counted: boolean };
const db = { sessions: [] as S[], leaves: [] as L[], timer: null as TimerState | null, goal: null as GoalRow | null, goal2: null as GoalRow | null, tasks: [] as TaskRow[] };
const goalsOf = () => [db.goal, db.goal2].filter((g): g is GoalRow => g !== null);
const mid = (n: number) => { const d = new Date(n); d.setHours(0, 0, 0, 0); return d.getTime(); };

jest.mock('../../db/sessions', () => ({
  createSession: async (o: { startedAt: number; plannedS: number; taskId: number }) => {
    const id = db.sessions.length + 1;
    db.sessions.push({ id, ...o, focusedS: 0, endedAt: null, outcome: 'running', excuseUsed: false });
    return id;
  },
  finishSession: async (id: number, outcome: Outcome, focusedS: number, endedAt: number) =>
    Object.assign(db.sessions[id - 1], { outcome, focusedS, endedAt }),
  reopenSession: async (id: number) => Object.assign(db.sessions[id - 1], { outcome: 'running', endedAt: null, excuseUsed: true }),
  getSession: async (id: number) => db.sessions[id - 1] ?? null,
  countSessions: async () => db.sessions.length,
  lastFinishedSession: async () => null,
  focusedToday: async (n: number) => db.sessions.filter((s) => s.outcome !== 'running' && s.startedAt >= mid(n)).reduce((a, s) => a + s.focusedS, 0),
  countCompletedToday: async (n: number) => db.sessions.filter((s) => s.outcome === 'completed' && (s.endedAt ?? 0) >= mid(n)).length,
  setSessionTask: async (id: number, taskId: number) => { db.sessions[id - 1].taskId = taskId; },
  finishCompletedRound: async (id: number, focusedS: number, endedAt: number) => {
    Object.assign(db.sessions[id - 1], { outcome: 'completed', focusedS, endedAt });
    const t = db.tasks.find((x) => x.id === db.sessions[id - 1].taskId);
    if (!t || t.id === 1) return null;
    const r = jest.requireActual('../../core/tasks').afterCompletedRound(t, endedAt);
    Object.assign(t, { roundsDone: r.roundsDone, doneAt: r.doneAt });
    return { ...t };
  },
  listSessions: async (from: number, to: number) =>
    db.sessions.filter((s) => s.outcome !== 'running' && s.startedAt >= from && s.startedAt < to),
}));
jest.mock('../../db/goals', () => ({
  winGoal: async () => db.goal,
  activeGoals: async () => goalsOf(),
  setWon: async (id: number, at: number) => { const g = goalsOf().find((x) => x.id === id); if (g) g.wonAt = at; },
  setMilestone: async (id: number, m: 25 | 50 | 75) => { const g = goalsOf().find((x) => x.id === id); if (g) g.lastMilestone = m; },
  evaluateGoals: (now: number, open: number | null) => mockEvaluate(now, open),
}));
const mockEvaluate = jest.fn(async (_now: number, _open: number | null) => []);
jest.mock('../../db/leaves', () => ({
  addLeave: async (sessionId: number, leftAt: number, backAt: number | null, counted: boolean) => db.leaves.push({ sessionId, leftAt, backAt, counted }),
  uncountLastLeave: async (sessionId: number) => { const l = db.leaves.filter((x) => x.sessionId === sessionId).pop(); if (l) l.counted = false; },
  countLeavesToday: async (n: number) => db.leaves.filter((l) => l.counted && l.leftAt >= mid(n)).length,
}));
jest.mock('../../db/tasks', () => ({
  listTasks: async () => db.tasks.filter((t) => t.deletedAt === null).map((t) => ({ ...t })),
  getTask: async (id: number) => db.tasks.find((t) => t.id === id) ?? null,
  allTasks: async () => db.tasks.map((t) => ({ ...t })),
  archiveStruckBefore: async (day: number) => { for (const t of db.tasks) if (t.doneAt !== null && t.doneAt < day) t.archived = true; },
}));
jest.mock('../../db/timerState', () => {
  const { initialState } = jest.requireActual('../../core/engine');
  return {
    loadTimerState: async (s: unknown) => db.timer ?? initialState(s),
    saveTimerState: async (t: TimerState) => { db.timer = t; },
  };
});
jest.mock('../../db/settings', () => {
  const DEFAULT_SETTINGS = {
    onboarded: true, focusMin: 25, restMin: 5, longRestMin: 15, roundsBeforeLong: 4, graceS: 8, language: 'clean',
    theme: 'system', keepAwake: false, haptics: true, sounds: true, taskId: 1, clionaLineDay: '',
  };
  return {
    DEFAULT_SETTINGS,
    // stored as JSON text, as the real repo does
    getSettings: async () => {
      const s: Record<string, unknown> = { ...DEFAULT_SETTINGS };
      for (const [k, v] of Object.entries(mockSavedSettings)) s[k] = JSON.parse(v);
      return s;
    },
    setSetting: async (k: string, v: unknown) => { mockSavedSettings[k] = JSON.stringify(v); },
  };
});
const mockSavedSettings: Record<string, string> = {};
jest.mock('../../services/lineService', () => ({
  initLines: async () => {},
  line: (bank: string, ctx?: { pct?: number; doneToday?: number; slots?: Record<string, string> }) =>
    bank === 'goal_progress' ? `goal_progress:${JSON.stringify(ctx?.slots)}` : `${bank}:${ctx?.pct ?? ''}:${ctx?.doneToday ?? ''}`,
}));
jest.mock('../../services/notifications', () => ({ syncNotifications: async () => {}, notificationsGranted: async () => true }));
jest.mock('../../services/sound', () => ({ ching: jest.fn(), pop: jest.fn() }));
jest.mock('../../../modules/screen-state', () => ({ isInteractive: () => true, lastScreenOffAt: () => 0 }));
const mockCheck = jest.fn(async (_now: number) => {});
jest.mock('../progress', () => ({ useProgress: { getState: () => ({ check: mockCheck }) } }));

import { useTimer } from '../timer';
import { useSettings } from '../settings';
import { ching } from '../../services/sound';
import { copy } from '../../copy';
import { AppState } from 'react-native';
import { startAppStateListener } from '../../services/appState';
import { backActionFor, pendingKey, pendingRouteFor } from '../../core/pendingRoute';

const T0 = new Date(2026, 11, 5, 10, 0, 0).getTime();
const min = (m: number) => m * 60_000;
const store = () => useTimer.getState();

beforeAll(() => { jest.useFakeTimers(); }); // the 3 s excuse-line timer

beforeEach(async () => {
  db.sessions = []; db.leaves = []; db.timer = null; db.goal = null; db.goal2 = null; db.tasks = [];
  await useSettings.getState().update('taskId', 1);
  (ching as jest.Mock).mockClear();
  await store().hydrate(T0);
  mockCheck.mockClear();
});

test('start → focus ends live: done screen, ching, rest starts', async () => {
  await store().start(T0);
  expect(store().t.phase).toBe('focus');
  expect(ching).toHaveBeenCalledTimes(1);
  await store().tick(T0 + min(25), true);
  const p = store().t.pending;
  expect(p?.screen).toBe('done');
  expect(p && p.screen === 'done' && p.books).toBe(5);
  expect(store().t.phase).toBe('rest');
  expect(ching).toHaveBeenCalledTimes(2);
  expect(db.sessions[0].outcome).toBe('completed');
});

test('focus ending while away (hydrate) makes no sound', async () => {
  await store().start(T0);
  await store().hydrate(T0 + min(26));
  expect(store().t.pending?.screen).toBe('done');
  expect(ching).toHaveBeenCalledTimes(1); // only the start
});

test('back within grace: nothing happens', async () => {
  await store().start(T0);
  await store().markLeft(T0 + min(3));
  await store().handleReturn(T0 + min(3) + 5000);
  expect(store().t.leftAt).toBeNull();
  expect(store().t.phase).toBe('focus');
  expect(store().t.pending).toBeNull();
});

test('past grace: the round fails with a leave line built from pct and rounds done today', async () => {
  await store().start(T0);
  await store().markLeft(T0 + min(20));
  await store().handleReturn(T0 + min(21));
  const p = store().t.pending;
  expect(p?.screen).toBe('left');
  if (p?.screen !== 'left') return;
  expect(p.line).toBe('leave:80:0');
  expect([p.minutes, p.books, p.excuseAvailable, p.gaveUp]).toEqual([20, 5, true, false]);
  expect(store().t.phase).toBe('idle');
  expect(db.sessions[0]).toMatchObject({ outcome: 'left', focusedS: 1200 });
});

test('"it was a call" restores the round once per session', async () => {
  await store().start(T0);
  await store().markLeft(T0 + min(10));
  await store().handleReturn(T0 + min(11));
  await store().excuse(T0 + min(11));
  const t = store().t;
  expect([t.phase, t.elapsedBeforeS, t.excusePassUsed, t.pending]).toEqual(['focus', 600, true, null]);
  expect(db.leaves[0].counted).toBe(false);
  await store().markLeft(T0 + min(12));
  await store().handleReturn(T0 + min(13));
  const p = store().t.pending;
  expect(p?.screen === 'left' && p.excuseAvailable).toBe(false);
});

test('give up: cancelled, gave-up variant, no leave row, no excuse', async () => {
  await store().start(T0);
  await store().giveUp(T0 + min(7));
  const p = store().t.pending;
  expect(p?.screen === 'left' && [p.gaveUp, p.excuseAvailable, p.minutes, p.books]).toEqual([true, false, 7, 2]);
  expect(db.sessions[0].outcome).toBe('cancelled');
  expect(db.leaves).toHaveLength(0);
});

test('paused focus never counts as leaving', async () => {
  await store().start(T0);
  await store().pause(T0 + min(5));
  await store().markLeft(T0 + min(6));
  expect(store().t.leftAt).toBeNull();
});

test('done for now resets the round count and the excuse pass', async () => {
  await store().start(T0);
  await store().tick(T0 + min(25), true);
  await store().clearPending(T0 + min(25));
  await store().doneForNow(T0 + min(25));
  expect([store().t.phase, store().t.roundsDone, store().t.excusePassUsed]).toEqual(['idle', 0, false]);
});

const hoursGoal = (targetHours: number, over: Partial<GoalRow> = {}): GoalRow => ({
  id: 1, kind: 'exams', isWin: true, targetHours, deadline: null, createdAt: T0 - 1,
  wonAt: null, failedAt: null, closedAt: null, lastMilestone: 0, missedSeen: false, ...over,
});

test('goal check: passing 25 % swaps the complete line for a goal_progress line', async () => {
  db.goal = hoursGoal(1.5);   // 25 min of 90 → 27 %
  await store().start(T0);
  await store().tick(T0 + min(25), true);
  const p = store().t.pending;
  expect(p?.screen).toBe('done');
  if (p?.screen !== 'done') return;
  expect(p.line).toBe('goal_progress:{"percent":"25","hours_left":"2"}');
  expect(p.goalJustWon).toBe(false);
  expect(p.goal?.beforeH).toBe(0);
  expect(p.goal?.afterH).toBeCloseTo(25 / 60);
  expect(db.goal.lastMilestone).toBe(25);
});

test('goal check: reaching the target wins once; no milestone line', async () => {
  db.goal = hoursGoal(0.5, { lastMilestone: 75 });   // 30 min target, 25 done before
  db.sessions.push({ id: 1, startedAt: T0, plannedS: 1500, focusedS: 300, endedAt: T0 + min(5), outcome: 'left', excuseUsed: false, taskId: 1 });
  await store().start(T0 + min(10));
  await store().tick(T0 + min(35), true);
  const p = store().t.pending;
  if (p?.screen !== 'done') throw new Error('no done screen');
  expect(p.goalJustWon).toBe(true);
  expect(p.line.startsWith('complete')).toBe(true);
  expect(db.goal.wonAt).not.toBeNull();
  await store().clearPending(T0 + min(36), 'goal-won');
  expect(store().t.pending).toEqual({ screen: 'goal-won' });
});

test('goal check: no win goal → no numbers', async () => {
  await store().start(T0);
  await store().tick(T0 + min(25), true);
  const p = store().t.pending;
  expect(p?.screen === 'done' && p.goal).toBeNull();
});

test('progress check (PHASES 7.4): after a round ends, fails or is given up, and on app open', async () => {
  await store().start(T0);
  expect(mockCheck).not.toHaveBeenCalled();
  await store().tick(T0 + min(10), true);
  expect(mockCheck).not.toHaveBeenCalled();          // a tick with nothing ending
  await store().tick(T0 + min(25), true);
  expect(mockCheck).toHaveBeenLastCalledWith(T0 + min(25));
  await store().clearPending(T0 + min(26));
  await store().skipRest(T0 + min(26));
  mockCheck.mockClear();
  await store().start(T0 + min(30));
  await store().markLeft(T0 + min(31));
  await store().handleReturn(T0 + min(32));
  expect(mockCheck).toHaveBeenCalledTimes(1);
  await store().clearPending(T0 + min(33));
  mockCheck.mockClear();
  await store().start(T0 + min(40));
  await store().giveUp(T0 + min(40) + 30_000);
  expect(mockCheck).toHaveBeenCalledTimes(1);
  mockCheck.mockClear();
  await store().hydrate(T0 + min(60));
  expect(mockCheck).toHaveBeenCalledWith(T0 + min(60));
});

// T5 loop (Sravan's phone, 6 Dec 2026): give up → "go again" must start a clean round that stays in focus.
test('give up → go again: the new round stays in focus, no pending', async () => {
  await store().start(T0);
  await store().giveUp(T0 + 5_000);
  expect(store().t.pending).toMatchObject({ screen: 'left', gaveUp: true });
  const again = T0 + 20_000;
  await store().clearPending(again);
  await store().start(again);
  for (let s = 1; s <= 5; s++) await store().tick(again + s * 1000, true);
  expect(store().t.phase).toBe('focus');
  expect(store().t.pending).toBeNull();
  expect(store().t.sessionId).toBe(2);
  expect(db.sessions[1].outcome).toBe('running');
  expect(db.timer?.pending).toBeNull();
});

test('give up → restart (hydrate) → go again: clean round, nothing restored', async () => {
  await store().start(T0);
  await store().giveUp(T0 + 5_000);
  await store().hydrate(T0 + 10_000);              // the app restarts on T5: T5 is still owed
  expect(store().t.pending).toMatchObject({ screen: 'left', gaveUp: true });
  await store().clearPending(T0 + 20_000);
  await store().start(T0 + 20_000);
  await store().hydrate(T0 + 22_000);              // and again mid-round
  expect(store().t.phase).toBe('focus');
  expect(store().t.pending).toBeNull();
  await store().tick(T0 + 23_000, true);
  expect(store().t.phase).toBe('focus');
  expect(store().t.pending).toBeNull();
});

test('a give-up confirm only fails the round it was opened for', async () => {
  await store().start(T0);
  const first = store().t.sessionId!;
  await store().giveUp(T0 + 5_000, first);
  await store().clearPending(T0 + 20_000);
  await store().start(T0 + 20_000);
  await store().giveUp(T0 + 21_000, first);        // a stale confirm from the old round's sheet
  expect(store().t.phase).toBe('focus');
  expect(store().t.pending).toBeNull();
  expect(db.sessions[1].outcome).toBe('running');
});

// Focus length (Sravan, 6 Dec 2026: "T1 always shows 25:00")
describe('focus length', () => {
  const settle = async () => { await store().tick(T0); };   // the timer's queue has run everything before it
  beforeEach(async () => {
    for (const k of Object.keys(mockSavedSettings)) delete mockSavedSettings[k];
    await useSettings.getState().load();
    db.timer = null;
    await store().hydrate(T0);
  });

  test('changed while idle: T1 shows 45:00 at once, and after a restart', async () => {
    await useSettings.getState().update('focusMin', 45);
    await settle();
    expect(store().t.phasePlannedS).toBe(45 * 60);
    await useSettings.getState().load();       // restart: settings, then hydrate
    await store().hydrate(T0 + 1000);
    expect(useSettings.getState().settings.focusMin).toBe(45);
    expect(store().t.phasePlannedS).toBe(45 * 60);
    await store().start(T0 + 2000);
    expect(store().t.phasePlannedS).toBe(45 * 60);
  });

  test('changed during focus: the round keeps its length; the next round uses the new one', async () => {
    await store().start(T0);
    await useSettings.getState().update('focusMin', 45);
    await settle();
    expect(store().t.phasePlannedS).toBe(25 * 60);
    await store().tick(T0 + min(25), true);    // round ends → rest
    await store().clearPending(T0 + min(25));
    await store().tick(T0 + min(30), true);    // rest ends → T1
    expect(store().t.phase).toBe('idle');
    expect(store().t.phasePlannedS).toBe(45 * 60);
  });

  test('changed during rest: applies from the next focus round (also after skip rest)', async () => {
    await store().start(T0);
    await store().tick(T0 + min(25), true);
    await store().clearPending(T0 + min(25));
    expect(store().t.phase).toBe('rest');
    await useSettings.getState().update('focusMin', 15);
    await settle();
    await store().skipRest(T0 + min(26));
    expect(store().t.phasePlannedS).toBe(15 * 60);
    await store().start(T0 + min(27));
    expect(store().t.phasePlannedS).toBe(15 * 60);
  });

  test('changed while T5 is owed (idle with a pending record): T1 behind it shows the new length', async () => {
    await store().start(T0);
    await store().giveUp(T0 + 5000);
    await useSettings.getState().update('focusMin', 50);
    await settle();
    expect(store().t.phasePlannedS).toBe(50 * 60);
  });
});

// T1's timer sheet (Sravan, 6 Dec 2026): the same settings store as P1, so these are the four rows' writes.
describe('timer lengths changed on T1 while idle', () => {
  const settle = async () => { await store().tick(T0); };
  const restart = async (at: number) => { await useSettings.getState().load(); await store().hydrate(at); };
  beforeEach(async () => {
    for (const k of Object.keys(mockSavedSettings)) delete mockSavedSettings[k];
    await useSettings.getState().load();
    db.timer = null;
    await store().hydrate(T0);
  });

  test('focus length: the store, T1 digits at once, and after a restart', async () => {
    await useSettings.getState().update('focusMin', 20);
    await settle();
    expect(useSettings.getState().settings.focusMin).toBe(20);
    expect(store().t.phasePlannedS).toBe(20 * 60);
    await restart(T0 + 1000);
    expect(useSettings.getState().settings.focusMin).toBe(20);
    expect(store().t.phasePlannedS).toBe(20 * 60);
  });

  test('rest: T1 unchanged; the next rest uses it, also after a restart', async () => {
    await useSettings.getState().update('restMin', 10);
    await settle();
    expect(useSettings.getState().settings.restMin).toBe(10);
    expect(store().t.phasePlannedS).toBe(25 * 60);
    await restart(T0 + 1000);
    expect(useSettings.getState().settings.restMin).toBe(10);
    await store().start(T0 + 2000);
    await store().tick(T0 + 2000 + min(25), true);
    expect([store().t.phase, store().t.phasePlannedS]).toEqual(['rest', 10 * 60]);
  });

  test('long rest and long rest after: the 2nd round ends in a 30 min long rest, also after a restart', async () => {
    await useSettings.getState().update('longRestMin', 30);
    await useSettings.getState().update('roundsBeforeLong', 2);
    await settle();
    expect(store().t.phasePlannedS).toBe(25 * 60);
    await restart(T0 + 1000);
    expect([useSettings.getState().settings.longRestMin, useSettings.getState().settings.roundsBeforeLong]).toEqual([30, 2]);
    let at = T0 + 2000;
    await store().start(at);
    await store().tick((at += min(25)), true);
    expect(store().t.phase).toBe('rest');          // round 1 of 2
    await store().clearPending(at);
    await store().skipRest(at);
    await store().start(at);
    await store().tick((at += min(25)), true);
    expect([store().t.phase, store().t.phasePlannedS]).toEqual(['long_rest', 30 * 60]);
  });
});

describe('tasks (v1.1, 11.T)', () => {
  const task = (o: Partial<TaskRow>): TaskRow => ({
    id: 2, title: 'biochem', goalKind: null, roundsPlanned: 2, roundsDone: 0, doneAt: null, createdAt: 0,
    archived: false, deletedAt: null, ...o,
  });
  const round = async (at: number) => { await store().start(at); await store().tick(at + min(25), true); };
  const leaveT4 = async (at: number) => { await store().clearPending(at); await store().skipRest(at); };
  const settingsTaskId = () => useSettings.getState().settings.taskId;
  beforeEach(async () => { await useSettings.getState().update('focusMin', 25); await store().applyFocusLength(); });

  test('a 2-round task: the first round counts 1 of 2; the second strikes it and the chip goes back to "just focus"', async () => {
    db.tasks = [task({})];
    await store().setTask(2);
    await round(T0);
    let p = store().t.pending;
    expect(p?.screen === 'done' && p.task).toEqual({ id: 2, title: 'biochem', done: 1, planned: 2, struck: false });
    expect(db.sessions[0].taskId).toBe(2);
    await leaveT4(T0 + min(26));
    await round(T0 + min(30));
    p = store().t.pending;
    expect(p?.screen === 'done' && p.task).toEqual({ id: 2, title: 'biochem', done: 2, planned: 2, struck: true });
    expect(p?.screen === 'done' && p.line).toBe(copy.done.taskStruckLine);
    expect(db.tasks[0].doneAt).toBe(T0 + min(55));
    expect(settingsTaskId()).toBe(1);
  });

  test('a left round and a given-up round change nothing on the task; T5 has no task', async () => {
    db.tasks = [task({})];
    await store().setTask(2);
    await store().start(T0);
    await store().markLeft(T0 + min(5));
    await store().handleReturn(T0 + min(6));
    expect(store().t.pending?.screen).toBe('left');
    expect(store().t.pending).not.toHaveProperty('task');
    await store().clearPending(T0 + min(6));
    await store().start(T0 + min(7));
    await store().giveUp(T0 + min(8));
    expect(db.tasks[0]).toMatchObject({ roundsDone: 0, doneAt: null });
    expect(db.sessions.map((x) => [x.taskId, x.outcome])).toEqual([[2, 'left'], [2, 'cancelled']]);
  });

  test('"just focus": no task on T4', async () => {
    await round(T0);
    const p = store().t.pending;
    expect(p?.screen === 'done' && p.task).toBeNull();
  });

  test('a round moved to another task mid-focus counts for the new task', async () => {
    db.tasks = [task({}), task({ id: 3, title: 'maths', roundsPlanned: 1 })];
    await store().setTask(2);
    await store().start(T0);
    await store().setTask(3);
    await store().tick(T0 + min(25), true);
    expect(db.tasks.map((t) => t.roundsDone)).toEqual([0, 1]);
    const p = store().t.pending;
    expect(p?.screen === 'done' && p.task?.struck).toBe(true);
  });

  test('only open tasks can be picked; a closed current task falls back to "just focus" on start', async () => {
    db.tasks = [task({ doneAt: 5 }), task({ id: 3, deletedAt: 5 }), task({ id: 4 })];
    await store().setTask(2);
    await store().setTask(3);
    expect(settingsTaskId()).toBe(1);
    await store().setTask(4);
    db.tasks[2].deletedAt = T0;
    await store().start(T0);
    expect(db.sessions[0].taskId).toBe(1);
  });

  test('restart after a strike: still struck; the next day it is archived', async () => {
    db.tasks = [task({ roundsPlanned: 1 })];
    await store().setTask(2);
    await round(T0);
    await store().hydrate(T0 + min(40));
    expect(store().tasks[0]).toMatchObject({ doneAt: T0 + min(25), archived: false });
    await store().hydrate(T0 + 24 * 3_600_000);
    expect(store().tasks[0].archived).toBe(true);
  });
});

// T1's countdown and T5's two choices (Sravan, 6 Dec 2026)
describe('start countdown', () => {
  const S = 3000;  // COUNTDOWN_S

  test('countdown, then the round starts at its end: nothing saved, scheduled or played before', async () => {
    await store().beginStart(T0);
    expect(store().countdownEndsAt).toBe(T0 + S);
    expect([store().t.phase, store().t.sessionId, db.sessions.length, db.timer?.phase]).toEqual(['idle', null, 0, 'idle']);
    expect(ching).not.toHaveBeenCalled();
    await store().beginStart(T0 + 500);                 // a second tap doesn't restart it
    expect(store().countdownEndsAt).toBe(T0 + S);
    await store().finishCountdown(T0 + 2999);           // too early: nothing
    expect(store().t.phase).toBe('idle');
    await store().finishCountdown(T0 + S);
    expect(store().countdownEndsAt).toBeNull();
    expect([store().t.phase, store().t.phaseStartedAt, store().t.roundStartedAt]).toEqual(['focus', T0 + S, T0 + S]);
    expect(db.sessions[0].startedAt).toBe(T0 + S);
    expect(ching).toHaveBeenCalledTimes(1);
    await store().tick(T0 + S + min(25) - 1000, true);  // the countdown ate no focus time
    expect(store().t.phase).toBe('focus');
    await store().tick(T0 + S + min(25), true);
    expect(store().t.pending?.screen).toBe('done');
  });

  test('cancel during the countdown: no session row, no pending, idle', async () => {
    await store().beginStart(T0);
    store().cancelCountdown();
    await store().finishCountdown(T0 + S);               // the screen's timer firing late changes nothing
    expect(store().countdownEndsAt).toBeNull();
    expect([store().t.phase, store().t.pending, db.sessions.length]).toEqual(['idle', null, 0]);
    expect(ching).not.toHaveBeenCalled();
  });

  test('leaving the app or locking the phone during the countdown cancels it quietly (not a leave)', async () => {
    const spy = jest.spyOn(AppState, 'addEventListener');
    startAppStateListener();
    const onChange = spy.mock.calls[0][1] as (s: string) => void;
    await store().beginStart(T0);
    onChange('background');
    jest.advanceTimersByTime(2000);                      // past the leave check
    await store().finishCountdown(T0 + S);
    expect(store().countdownEndsAt).toBeNull();
    expect([store().t.phase, store().t.leftAt, store().t.pending, db.sessions.length, db.leaves.length])
      .toEqual(['idle', null, null, 0, 0]);
    onChange('active');
    await store().tick(T0 + S + 1000);
    expect([store().t.phase, store().t.pending]).toEqual(['idle', null]);
    spy.mockRestore();
  });

  test('a restart (hydrate) during the countdown lands on idle with nothing started', async () => {
    await store().beginStart(T0);
    await store().hydrate(T0 + 1000);
    expect(store().countdownEndsAt).toBeNull();
    await store().finishCountdown(T0 + S);
    expect([store().t.phase, store().t.pending, db.sessions.length]).toEqual(['idle', null, 0]);
  });

  test('"go again" after a leave: T1 idle, same task and session, nothing started; the next start counts down', async () => {
    await useSettings.getState().update('taskId', 1);
    await store().start(T0);
    await store().tick(T0 + min(25), true);              // round 1 done
    await store().clearPending(T0 + min(25));
    await store().skipRest(T0 + min(25));
    await store().start(T0 + min(26));
    await store().markLeft(T0 + min(30));
    await store().handleReturn(T0 + min(31));
    expect(store().t.pending?.screen).toBe('left');
    await store().goAgain(T0 + min(32));
    const t = store().t;
    expect([t.phase, t.pending, t.sessionId, t.roundsDone, t.excusePassUsed]).toEqual(['idle', null, null, 1, false]);
    expect(db.timer?.pending).toBeNull();
    expect(useSettings.getState().settings.taskId).toBe(1);
    expect(db.sessions).toHaveLength(2);
    expect(store().countdownEndsAt).toBeNull();
    await store().beginStart(T0 + min(33));
    expect(store().countdownEndsAt).toBe(T0 + min(33) + S);
  });

  test('"go again" keeps the excuse pass used: the next leave offers no excuse', async () => {
    await store().start(T0);
    await store().markLeft(T0 + min(5));
    await store().handleReturn(T0 + min(6));
    await store().excuse(T0 + min(6));
    await store().markLeft(T0 + min(7));
    await store().handleReturn(T0 + min(8));
    await store().goAgain(T0 + min(8));
    expect(store().t.excusePassUsed).toBe(true);
    await store().beginStart(T0 + min(9));
    await store().finishCountdown(T0 + min(9) + S);
    await store().markLeft(T0 + min(10));
    await store().handleReturn(T0 + min(11));
    const p = store().t.pending;
    expect(p?.screen === 'left' && p.excuseAvailable).toBe(false);
  });

  test('"cancel" on T5 ends the session: round 1, the excuse pass back, a fresh idle T1', async () => {
    await store().start(T0);
    await store().tick(T0 + min(25), true);
    await store().clearPending(T0 + min(25));
    await store().skipRest(T0 + min(25));
    await store().start(T0 + min(26));
    await store().giveUp(T0 + min(27));
    await store().clearPending(T0 + min(28));            // left.tsx: clearPending, then doneForNow
    await store().doneForNow(T0 + min(28));
    const t = store().t;
    expect([t.phase, t.pending, t.roundsDone, t.excusePassUsed, t.lastRoundEndAt, t.sessionId])
      .toEqual(['idle', null, 0, false, null, null]);
    expect(db.sessions.map((x) => x.outcome)).toEqual(['completed', 'cancelled']);
  });

  test('the T5 loop cannot come back: give up → go again → start (countdown) stays in focus, T5 not routed', async () => {
    await store().start(T0);
    await store().giveUp(T0 + 5_000);
    const failed = store().t.pending;
    await store().goAgain(T0 + 20_000);
    expect(pendingRouteFor(store().t.pending, '/', pendingKey(failed))).toBeNull();
    await store().beginStart(T0 + 21_000);
    await store().finishCountdown(T0 + 21_000 + S);
    for (let s = 1; s <= 5; s++) await store().tick(T0 + 21_000 + S + s * 1000, true);
    await store().hydrate(T0 + 30_000);
    expect([store().t.phase, store().t.pending, store().t.sessionId]).toEqual(['focus', null, 2]);
    expect(pendingRouteFor(store().t.pending, '/', pendingKey(failed))).toBeNull();
    expect(db.sessions.map((x) => x.outcome)).toEqual(['cancelled', 'running']);
  });
});

// Android back on T5 (Sravan's phone, 6 Dec 2026): back pressed while T5 shows does what "go again" does.
describe('back on T5', () => {
  // what app/left.tsx's back handler does: the action backActionFor picks for the shown record
  const back = async (at: number) => {
    expect(backActionFor(store().t.pending)).toBe('go-again');
    await store().goAgain(at);
  };
  const leaveRound = async () => {
    await store().start(T0);
    await store().markLeft(T0 + min(3));
    await store().handleReturn(T0 + min(4));       // past grace: T5 with "it was a call"
    expect(store().t.pending).toMatchObject({ screen: 'left', excuseAvailable: true });
  };
  const snapshot = () => {
    const t = store().t;
    return { t: { ...t, lastRoundEndAt: t.lastRoundEndAt }, sessions: db.sessions.map((x) => ({ ...x })), taskId: useSettings.getState().settings.taskId };
  };

  test('lands on idle T1: pending cleared, no session started, session intact; survives a restart', async () => {
    await leaveRound();
    const failed = store().t.pending;
    const before = store().t;
    await back(T0 + min(5));
    const t = store().t;
    expect([t.phase, t.pending, t.sessionId]).toEqual(['idle', null, before.sessionId]);
    expect([t.roundsDone, t.excusePassUsed, t.lastRoundEndAt]).toEqual([before.roundsDone, before.excusePassUsed, before.lastRoundEndAt]);
    expect(db.sessions.map((x) => x.outcome)).toEqual(['left']);   // nothing started, the failed round stays failed
    expect(db.timer?.pending).toBeNull();                            // saved: a restart can't restore it
    expect(pendingRouteFor(t.pending, '/', pendingKey(failed))).toBeNull();
    await store().hydrate(T0 + min(6));
    expect([store().t.phase, store().t.pending, store().t.sessionId]).toEqual(['idle', null, before.sessionId]);
    expect(pendingRouteFor(store().t.pending, '/', pendingKey(failed))).toBeNull();
  });

  // one failed round from a fresh state, resolved by back or by the button; returns what's left
  const run = async (fail: 'leave' | 'giveUp', resolve: 'back' | 'button') => {
    db.sessions = []; db.leaves = []; db.timer = null;
    await store().hydrate(T0);
    if (fail === 'leave') await leaveRound();
    else { await store().start(T0); await store().giveUp(T0 + min(3)); }
    if (resolve === 'back') await back(T0 + min(5)); else await store().goAgain(T0 + min(5));
    return snapshot();
  };

  test('back and "go again" end in the same state (after a leave and after a give up)', async () => {
    expect(await run('leave', 'back')).toEqual(await run('leave', 'button'));
    expect(await run('giveUp', 'back')).toEqual(await run('giveUp', 'button'));
    expect((await run('giveUp', 'back')).t.pending).toBeNull();
  });

  test('after back the next leave offers no excuse when the pass was used, like "go again"', async () => {
    await leaveRound();
    await store().excuse(T0 + min(5));                   // pass used, round resumes
    await store().markLeft(T0 + min(6));
    await store().handleReturn(T0 + min(7));
    expect(store().t.pending).toMatchObject({ screen: 'left', excuseAvailable: false });
    await back(T0 + min(8));
    expect([store().t.phase, store().t.pending, store().t.excusePassUsed]).toEqual(['idle', null, true]);
  });
});

// Goal deadlines (Sravan, 6 Dec 2026): goals are checked after each round ends, on app open and on return; T4's card
// is the goal the round counted toward, with its deadline.
describe('goal deadlines in the timer', () => {
  const task = (id: number, goalKind: TaskRow['goalKind']): TaskRow => ({
    id, title: `t${id}`, goalKind, roundsPlanned: null, roundsDone: 0, doneAt: null, createdAt: 0, archived: false, deletedAt: null,
  });
  beforeEach(() => { mockEvaluate.mockClear(); });

  test('checked after a round completes, a leave, a give up, on app open and on every return; a running round holds', async () => {
    await store().start(T0);
    await store().tick(T0 + min(25), true);
    expect(mockEvaluate).toHaveBeenLastCalledWith(T0 + min(25), null);
    await store().clearPending(T0 + min(26));
    await store().skipRest(T0 + min(26));
    await store().start(T0 + min(30));
    mockEvaluate.mockClear();
    await store().markLeft(T0 + min(31));
    await store().handleReturn(T0 + min(31) + 2000);              // within grace: still a return
    expect(mockEvaluate).toHaveBeenLastCalledWith(T0 + min(31) + 2000, T0 + min(30));   // the open round holds
    await store().markLeft(T0 + min(32));
    await store().handleReturn(T0 + min(33));                      // past grace: the round failed
    expect(mockEvaluate).toHaveBeenLastCalledWith(T0 + min(33), null);
    await store().clearPending(T0 + min(34));
    await store().start(T0 + min(40));
    mockEvaluate.mockClear();
    await store().giveUp(T0 + min(41));
    expect(mockEvaluate).toHaveBeenCalledWith(T0 + min(41), null);
    mockEvaluate.mockClear();
    await store().hydrate(T0 + min(60));
    expect(mockEvaluate).toHaveBeenCalledWith(T0 + min(60), null);
  });

  test('a round on the second goal\'s task: T4 shows that goal with its deadline, and it can be won', async () => {
    db.goal = hoursGoal(10, { deadline: '2026-12-20' });
    db.goal2 = hoursGoal(0.25, { id: 2, kind: 'biz', isWin: false, deadline: '2026-12-31' });   // 15 min target
    db.tasks = [task(1, null), task(3, 'biz')];
    await store().setTask(3);
    await store().start(T0);
    await store().tick(T0 + min(25), true);
    const p = store().t.pending;
    if (p?.screen !== 'done') throw new Error('no done screen');
    expect(p.goal).toMatchObject({ kind: 'biz', isWin: false, deadline: '2026-12-31', beforeH: 0, targetH: 0.25 });
    expect(p.goalJustWon).toBe(true);
    expect(db.goal2.wonAt).toBe(T0 + min(25));
    expect(db.goal.wonAt).toBeNull();
  });

  test('a "just focus" round counts toward the win goal; no deadline → deadline null; days_left only with a deadline', async () => {
    db.goal = hoursGoal(1.5, { deadline: '2026-12-15' });     // 25 min of 90 → 25 %
    await store().start(T0);
    await store().tick(T0 + min(25), true);
    const p = store().t.pending;
    if (p?.screen !== 'done') throw new Error('no done screen');
    expect(p.goal).toMatchObject({ kind: 'exams', isWin: true, deadline: '2026-12-15' });
    expect(p.line).toBe('goal_progress:{"percent":"25","hours_left":"2","days_left":"10"}');
  });

  test('a failed goal gets no win and no milestone from a later round', async () => {
    db.goal = hoursGoal(0.25, { deadline: '2026-12-04', failedAt: T0 - 1 });
    await store().start(T0);
    await store().tick(T0 + min(25), true);
    const p = store().t.pending;
    if (p?.screen !== 'done') throw new Error('no done screen');
    expect([p.goalJustWon, db.goal.wonAt, db.goal.lastMilestone]).toEqual([false, null, 0]);
  });
});
