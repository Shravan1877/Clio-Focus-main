import { advance, booksAt, elapsedAt, initialState, isPaused, phaseEndAt, remainingAt } from '../engine';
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

  test('booksAt: 13 min → 2, 25 min → 5', () => {
    expect(booksAt(focusAt0(), 13 * MIN)).toBe(2);
    expect(booksAt(focusAt0(), 25 * MIN)).toBe(5);
  });
});
