// Timer store flows (CLAUDE.md 11) against an in-memory fake of the DB repos.
import type { Outcome, TimerState } from '../../core/types';

type S = { id: number; startedAt: number; plannedS: number; focusedS: number; endedAt: number | null; outcome: Outcome; excuseUsed: boolean; subjectId: number };
type L = { sessionId: number; leftAt: number; backAt: number | null; counted: boolean };
const db = { sessions: [] as S[], leaves: [] as L[], timer: null as TimerState | null };
const mid = (n: number) => { const d = new Date(n); d.setHours(0, 0, 0, 0); return d.getTime(); };

jest.mock('../../db/sessions', () => ({
  createSession: async (o: { startedAt: number; plannedS: number; subjectId: number }) => {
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
  setSessionSubject: async () => {},
}));
jest.mock('../../db/leaves', () => ({
  addLeave: async (sessionId: number, leftAt: number, backAt: number | null, counted: boolean) => db.leaves.push({ sessionId, leftAt, backAt, counted }),
  uncountLastLeave: async (sessionId: number) => { const l = db.leaves.filter((x) => x.sessionId === sessionId).pop(); if (l) l.counted = false; },
  countLeavesToday: async (n: number) => db.leaves.filter((l) => l.counted && l.leftAt >= mid(n)).length,
}));
jest.mock('../../db/subjects', () => ({ listSubjects: async () => [{ id: 1, name: 'general' }] }));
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
    theme: 'system', keepAwake: false, haptics: true, sounds: true, subjectId: 1, clionaLineDay: '',
  };
  return { DEFAULT_SETTINGS, getSettings: async () => ({ ...DEFAULT_SETTINGS }), setSetting: async () => {} };
});
jest.mock('../../services/lineService', () => ({
  initLines: async () => {},
  line: (bank: string, ctx?: { pct?: number; doneToday?: number }) => `${bank}:${ctx?.pct ?? ''}:${ctx?.doneToday ?? ''}`,
}));
jest.mock('../../services/notifications', () => ({ syncNotifications: async () => {}, notificationsGranted: async () => true }));
jest.mock('../../services/sound', () => ({ ching: jest.fn(), pop: jest.fn() }));

import { useTimer } from '../timer';
import { ching } from '../../services/sound';

const T0 = new Date(2026, 11, 5, 10, 0, 0).getTime();
const min = (m: number) => m * 60_000;
const store = () => useTimer.getState();

beforeAll(() => { jest.useFakeTimers(); }); // the 3 s excuse-line timer

beforeEach(async () => {
  db.sessions = []; db.leaves = []; db.timer = null;
  (ching as jest.Mock).mockClear();
  await store().hydrate(T0);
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
