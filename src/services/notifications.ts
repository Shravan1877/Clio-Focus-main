// Local notifications only (CLAUDE.md 15). syncNotifications runs after every timer action, so opening
// the app cancels anything pending. Lines are always clean. At most one pending notification per type.
import * as Notifications from 'expo-notifications';
import { APP_NAME, NOTIF_CHANNEL } from '../config';
import { elapsedAt, isPaused, nextRestIsLong, phaseEndAt } from '../core/engine';
import type { TimerState } from '../core/types';
import { useSettings } from '../store/settings';
import { line } from './lineService';

export async function setupNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () =>
      ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
  });
  try {
    await Notifications.setNotificationChannelAsync(NOTIF_CHANNEL, {
      name: 'timer', importance: Notifications.AndroidImportance.HIGH,
    });
  } catch { /* not Android */ }
}

export async function notificationsGranted() {
  try { return (await Notifications.getPermissionsAsync()).granted; } catch { return false; }
}

export async function requestNotifications() {
  try { return (await Notifications.requestPermissionsAsync()).granted; } catch { return false; }
}

// One line per moment, picked once and reused, so pause/resume doesn't use up the bag.
const picked = new Map<string, string>();
function lineFor(key: string, pick: () => string) {
  if (!picked.has(key)) picked.set(key, pick());
  return picked.get(key)!;
}

async function schedule(ms: number, body: string) {
  if (!body) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: APP_NAME, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(ms), channelId: NOTIF_CHANNEL },
  });
}

let chain: Promise<void> = Promise.resolve();

export function syncNotifications(t: TimerState, now: number) {
  chain = chain.then(() => doSync(t, now)).catch(() => {});
  return chain;
}

async function doSync(t: TimerState, now: number) {
  const s = useSettings.getState().settings;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (t.leftAt !== null) {
    const minutes = String(Math.round(elapsedAt(t, t.leftAt) / 60));
    const body = lineFor(`nudge|${t.leftAt}`, () => line('nudge', { clean: true, slots: { minutes } }));
    await schedule(Math.max(t.leftAt + s.graceS * 1000, now + 1000), body);
    return;
  }
  if (t.phase === 'idle' || isPaused(t)) return;
  const end = phaseEndAt(t)!;
  if (t.phase === 'focus') {
    const minutes = String(Math.round(t.phasePlannedS / 60));
    await schedule(end, lineFor(`rest|${t.sessionId}`, () => line('notif_rest', { clean: true, slots: { minutes } })));
    const restMs = (nextRestIsLong(t, s) ? s.longRestMin : s.restMin) * 60_000;
    await schedule(end + restMs, lineFor(`back|${t.sessionId}`, () => line('notif_back', { clean: true })));
  } else {
    await schedule(end, lineFor(`back|${t.roundStartedAt}`, () => line('notif_back', { clean: true })));
  }
}
