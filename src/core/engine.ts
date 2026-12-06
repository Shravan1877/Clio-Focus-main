import { BOOK_MINUTES, SESSION_GAP_MS } from '../config';
import type { EngineSettings, TimerState } from './types';

export type { Phase, TimerState, EngineSettings } from './types';

export const initialState = (s: EngineSettings): TimerState =>
  ({ phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, roundsDone: 0, leftAt: null, pending: null,
     roundStartedAt: null, lastRoundEndAt: null, excusePassUsed: false });

export const elapsedAt = (t: TimerState, at: number) =>
  t.elapsedBeforeS + (t.phaseStartedAt === null ? 0 : Math.max(0, Math.floor((at - t.phaseStartedAt) / 1000)));
export const remainingAt = (t: TimerState, at: number) => Math.max(0, t.phasePlannedS - elapsedAt(t, at));
export const isPaused = (t: TimerState) => t.phase !== 'idle' && t.phaseStartedAt === null;
export const phaseEndAt = (t: TimerState) =>
  t.phaseStartedAt === null ? null : t.phaseStartedAt + (t.phasePlannedS - t.elapsedBeforeS) * 1000;
// `>=`, not `% === 0`: "long rest after" may be lowered mid-session below the rounds already done
export const nextRestIsLong = (t: TimerState, s: EngineSettings) => t.roundsDone + 1 >= s.roundsBeforeLong;

// books in a full round: ceil(focus ÷ 5)
export const plannedBooks = (plannedS: number) => Math.ceil(plannedS / (BOOK_MINUTES * 60));
// books from focused seconds: book 1 lands on start, then one every 5 min (25 min → 0, 5, 10, 15, 20)
export const booksFor = (focusedS: number, plannedS: number) =>
  Math.min(plannedBooks(plannedS), Math.floor(focusedS / (BOOK_MINUTES * 60)) + 1);
export const booksAt = (t: TimerState, at: number) =>
  t.phase === 'focus' ? booksFor(elapsedAt(t, at), t.phasePlannedS) : 0;

// whether a start from T1 counts down first (START_COUNTDOWN in config)
export const wantsCountdown = (mode: 'every_start' | 'after_fail' | 'off', afterFail: boolean) =>
  mode === 'every_start' || (mode === 'after_fail' && afterFail);

export const sessionExpired = (t: TimerState, now: number) =>
  t.phase === 'idle' && t.lastRoundEndAt !== null && now - t.lastRoundEndAt >= SESSION_GAP_MS;

// "done for now", or 2 h after the last round: back to ready, round 1; the "it was a call" pass resets
export const endSession = (t: TimerState, s: EngineSettings): TimerState =>
  ({ ...t, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, leftAt: null, roundsDone: 0, lastRoundEndAt: null, excusePassUsed: false });

// a round that failed (left past grace, or given up) at `at`: back to ready; roundsDone unchanged
export const failRound = (t: TimerState, at: number, s: EngineSettings): TimerState =>
  ({ ...t, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, leftAt: null, lastRoundEndAt: at });

export type EngineEvent =
  | { type: 'focusCompleted'; sessionId: number; endedAt: number; focusedS: number }
  | { type: 'restEnded'; endedAt: number }
  | { type: 'sessionEnded' };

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
              sessionId: null, roundsDone: long ? 0 : cur.roundsDone + 1, lastRoundEndAt: end };
    } else {
      events.push({ type: 'restEnded', endedAt: end });
      cur = { ...cur, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0 };
    }
  }
  if (sessionExpired(cur, now)) {
    events.push({ type: 'sessionEnded' });
    cur = endSession(cur, s);
  }
  return { state: cur, events };
}
