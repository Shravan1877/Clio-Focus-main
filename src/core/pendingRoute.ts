// Where the root layout sends the app for a pending screen (CLAUDE.md 11: "watches t.pending and shows that screen").
// Each pending record is shown once. A page opened from it (menu → wardrobe, stats, goals, settings; the today chip)
// must not be covered by the same T4/T5 again: it comes back with that page's back button. The timer screen ('/')
// always gets it back (e.g. after Android's back button on T5): its "start" does nothing while a record is pending.
import type { Pending } from './types';

export const PENDING_ROUTES = { done: '/done', left: '/left', 'goal-won': '/goal-won' } as const;

/** A key for one pending record (the same record reloaded from the database gets the same key). */
export const pendingKey = (p: Pending | null): string | null =>
  p === null ? null
  : p.screen === 'goal-won' ? 'goal-won'
  : p.screen === 'left' ? `left|${p.sessionId}|${p.leftAt}`   // "it was a call" can let the same round fail again
  : `done|${p.sessionId}`;

export type PendingRoute = (typeof PENDING_ROUTES)[keyof typeof PENDING_ROUTES];

/** The route to push now, or null. `shownKey` is the key of the record last pushed. */
export function pendingRouteFor(p: Pending | null, pathname: string, shownKey: string | null): PendingRoute | null {
  if (p === null) return null;
  // T4 opens G2 itself when "next round" is tapped
  if (p.screen === 'goal-won' && pathname === '/done') return null;
  const route = PENDING_ROUTES[p.screen];
  if (pathname === route) return null;
  if (pathname !== '/' && pendingKey(p) === shownKey) return null;
  return route;
}
