import {
  advance, booksAt, elapsedAt, endSession, failRound, initialState, isPaused, phaseEndAt, plannedBooks, remainingAt,
  wantsCountdown,
} from '../engine';
import type { EngineSettings, TimerState } from '../types';

const S: EngineSettings = { focusMin: 25, restMin: 5, longRestMin: 15, roundsBeforeLong: 4 };
const MIN = 60_000;

const focusAt0 = (over: Partial<TimerState> = {}): TimerState =>
  ({ ...initialState(S), phase: 'focus', phaseStartedAt: 0, phasePlannedS: 1500, sessionId: 7, ...over });

describe('engine', () => {
  test('running focus started at 0: elapsedAt at 61.5s is 61', () => {
    expect(elapsedAt(focusAt0(), 61_500)).toBe(61);
  });

  test('paused with elapsedBeforeS 120', () => {
    const t = focusAt0({ phaseStartedAt: null, elapsedBeforeS: 120 });
    expect(elapsedAt(t, 0)).toBe(120);
    expect(elapsedAt(t, 99 * MIN)).toBe(120);
    expect(isPaused(t)).toBe(true);
    expect(phaseEndAt(t)).toBeNull();
  });

  test('remainingAt is 0, never negative, after the end', () => {
    expect(remainingAt(focusAt0(), 25 * MIN)).toBe(0);
    expect(remainingAt(focusAt0(), 60 * MIN)).toBe(0);
  });

  test('focus ends → one focusCompleted, phase rest', () => {
    const { state, events } = advance(focusAt0(), 1_500_000, S);
    expect(events).toEqual([{ type: 'focusCompleted', sessionId: 7, endedAt: 1_500_000, focusedS: 1500 }]);
    expect(state.phase).toBe('rest');
    expect(state.phaseStartedAt).toBe(1_500_000);
    expect(state.roundsDone).toBe(1);
  });

  test('31 min later → focusCompleted + restEnded, phase idle', () => {
    const { state, events } = advance(focusAt0(), 31 * MIN, S);
    expect(events.map((e) => e.type)).toEqual(['focusCompleted', 'restEnded']);
    expect(state.phase).toBe('idle');
  });

  test('4th round → long rest, roundsDone 0, 15 min', () => {
    const { state } = advance(focusAt0({ roundsDone: 3 }), 25 * MIN, S);
    expect(state.phase).toBe('long_rest');
    expect(state.roundsDone).toBe(0);
    expect(state.phasePlannedS).toBe(15 * 60);
  });

  test('leftAt set → no events, same state', () => {
    const t = focusAt0({ leftAt: 10 * MIN });
    const { state, events } = advance(t, 60 * MIN, S);
    expect(events).toEqual([]);
    expect(state).toBe(t);
  });

  test('booksAt: book 1 on start, then at 5, 10, 15, 20 (25 min → 5 books)', () => {
    expect([0, 4.99, 5, 10, 15, 20, 24.99, 25].map((m) => booksAt(focusAt0(), m * MIN)))
      .toEqual([1, 1, 2, 3, 4, 5, 5, 5]);
    expect(booksAt(focusAt0(), 13 * MIN)).toBe(3);
    expect(plannedBooks(25 * 60)).toBe(5);
    expect(plannedBooks(60 * 60)).toBe(12);
    expect(booksAt(initialState(S), 13 * MIN)).toBe(0); // idle
  });

  test('focus ends → lastRoundEndAt is the end; roundStartedAt is kept for the stack', () => {
    const { state } = advance(focusAt0({ roundStartedAt: 0 }), 26 * MIN, S);
    expect(state.lastRoundEndAt).toBe(25 * MIN);
    expect(state.roundStartedAt).toBe(0);
  });

  test('session ends 2 h after the last round: roundsDone 0, excuse pass back', () => {
    const t = { ...initialState(S), roundsDone: 2, lastRoundEndAt: 0, excusePassUsed: true };
    expect(advance(t, 2 * 60 * MIN - 1000, S).state).toBe(t);
    const { state, events } = advance(t, 2 * 60 * MIN, S);
    expect(events).toEqual([{ type: 'sessionEnded' }]);
    expect(state.roundsDone).toBe(0);
    expect(state.excusePassUsed).toBe(false);
    expect(state.lastRoundEndAt).toBeNull();
  });

  test('a rest that ended long ago: rest ends, then the session ends', () => {
    const { state, events } = advance(focusAt0({ roundsDone: 1 }), 5 * 60 * MIN, S);
    expect(events.map((e) => e.type)).toEqual(['focusCompleted', 'restEnded', 'sessionEnded']);
    expect(state.roundsDone).toBe(0);
  });

  test('failRound: idle, roundsDone unchanged, lastRoundEndAt = at, pending kept', () => {
    const t = focusAt0({ roundsDone: 2, leftAt: 3 * MIN, pending: { screen: 'goal-won' } });
    const f = failRound(t, 3 * MIN, S);
    expect(f.phase).toBe('idle');
    expect(f.roundsDone).toBe(2);
    expect(f.sessionId).toBeNull();
    expect(f.leftAt).toBeNull();
    expect(f.lastRoundEndAt).toBe(3 * MIN);
    expect(f.phasePlannedS).toBe(1500);
    expect(f.pending).toEqual({ screen: 'goal-won' });
  });

  test('endSession ("done for now") from rest: idle, round 1, excuse pass back', () => {
    const t = focusAt0({ phase: 'rest', roundsDone: 3, excusePassUsed: true, lastRoundEndAt: 0 });
    const e = endSession(t, S);
    expect(e.phase).toBe('idle');
    expect(e.phaseStartedAt).toBeNull();
    expect(e.roundsDone).toBe(0);
    expect(e.excusePassUsed).toBe(false);
  });
});

// Editing the cycle mid-session (Sravan, 6 Dec 2026): lowering "long rest after" below the rounds already done
// must not skip the long rest.
test('long rest after lowered to 3 with 3 rounds done: this (4th) round ends in a long rest', () => {
  const { state } = advance(focusAt0({ roundsDone: 3 }), 25 * MIN, { ...S, roundsBeforeLong: 3 });
  expect(state.phase).toBe('long_rest');
  expect(state.roundsDone).toBe(0);
});

test('long rest after raised: no early long rest', () => {
  const { state } = advance(focusAt0({ roundsDone: 3 }), 25 * MIN, { ...S, roundsBeforeLong: 6 });
  expect(state.phase).toBe('rest');
  expect(state.roundsDone).toBe(4);
});

test('START_COUNTDOWN: every start, only after "go again", or never', () => {
  expect([wantsCountdown('every_start', false), wantsCountdown('every_start', true)]).toEqual([true, true]);
  expect([wantsCountdown('after_fail', false), wantsCountdown('after_fail', true)]).toEqual([false, true]);
  expect([wantsCountdown('off', false), wantsCountdown('off', true)]).toEqual([false, false]);
});
