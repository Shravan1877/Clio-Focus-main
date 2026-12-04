import { BOOK_MINUTES } from '../config';
import type { EngineSettings, TimerState } from './types';

export type { Phase, TimerState, EngineSettings } from './types';

export const initialState = (s: EngineSettings): TimerState =>
  ({ phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, roundsDone: 0, leftAt: null, pending: null });

export const elapsedAt = (t: TimerState, at: number) =>
  t.elapsedBeforeS + (t.phaseStartedAt === null ? 0 : Math.max(0, Math.floor((at - t.phaseStartedAt) / 1000)));
export const remainingAt = (t: TimerState, at: number) => Math.max(0, t.phasePlannedS - elapsedAt(t, at));
export const isPaused = (t: TimerState) => t.phase !== 'idle' && t.phaseStartedAt === null;
export const phaseEndAt = (t: TimerState) =>
  t.phaseStartedAt === null ? null : t.phaseStartedAt + (t.phasePlannedS - t.elapsedBeforeS) * 1000;
export const booksAt = (t: TimerState, at: number) => Math.floor(elapsedAt(t, at) / (BOOK_MINUTES * 60));
export const nextRestIsLong = (t: TimerState, s: EngineSettings) => (t.roundsDone + 1) % s.roundsBeforeLong === 0;

export type EngineEvent =
  | { type: 'focusCompleted'; sessionId: number; endedAt: number; focusedS: number }
  | { type: 'restEnded'; endedAt: number };

export function advance(t: TimerState, now: number, s: EngineSettings): { state: TimerState; events: EngineEvent[] } {
  const events: EngineEvent[] = [];
  let cur = t;
  while (cur.phase !== 'idle' && cur.phaseStartedAt !== null && cur.leftAt === null) {
    const end = phaseEndAt(cur)!;
    if (end > now) break;
    if (cur.phase === 'focus') {
      events.push({ type: 'focusCompleted', sessionId: cur.sessionId!, endedAt: end, focusedS: cur.phasePlannedS });
      const long = nextRestIsLong(cur, s);
      cur = { ...cur, phase: long ? 'long_rest' : 'rest', phaseStartedAt: end,
              phasePlannedS: (long ? s.longRestMin : s.restMin) * 60, elapsedBeforeS: 0,
              sessionId: null, roundsDone: long ? 0 : cur.roundsDone + 1 };
    } else {
      events.push({ type: 'restEnded', endedAt: end });
      cur = { ...cur, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0 };
    }
  }
  return { state: cur, events };
}
