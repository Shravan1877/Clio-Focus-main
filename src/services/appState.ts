// Leave detection wiring (CLAUDE.md 12.3). Rest and paused focus never count as leaving; a phone lock never does.
import { AppState, AppStateStatus, Platform } from 'react-native';
import { isInteractive, lastScreenOffAt } from '../../modules/screen-state';
import { LEAVE_CHECK_DELAY_MS } from '../config';
import { isPaused } from '../core/engine';
import { isLock } from '../core/leave';
import { now } from '../core/debugTime';
import { useTimer } from '../store/timer';

let started = false;

export function startAppStateListener() {
  if (started) return;
  started = true;
  let pendingCheck: ReturnType<typeof setTimeout> | null = null;
  AppState.addEventListener('change', (state: AppStateStatus) => {
    // leaving the app or locking the phone during T1's countdown cancels it quietly (not a leave, no round)
    if (state !== 'active') useTimer.getState().cancelCountdown();
    if (state === 'background') {
      const { t } = useTimer.getState();
      if (t.phase !== 'focus' || isPaused(t)) return;
      const bgAt = now();
      const realBgAt = Date.now(); // the native screen-off time is real time, without the dev clock offset
      pendingCheck = setTimeout(() => {
        pendingCheck = null;
        if (!isLock({ platform: Platform.OS, interactive: isInteractive(), screenOffAt: lastScreenOffAt(), bgAt: realBgAt })) {
          useTimer.getState().markLeft(bgAt);
        }
      }, LEAVE_CHECK_DELAY_MS);
    } else if (state === 'active') {
      if (pendingCheck) clearTimeout(pendingCheck);
      pendingCheck = null;
      useTimer.getState().handleReturn(now());
    }
  });
}
