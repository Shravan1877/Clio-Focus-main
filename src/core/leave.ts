import { LOCK_WINDOW_MS } from '../config';

export function isLock(o: { platform: string; interactive: boolean; screenOffAt: number | null; bgAt: number }) {
  if (o.platform !== 'android') return true;           // iOS: never roast until an iOS module exists
  if (!o.interactive) return true;
  return o.screenOffAt !== null && Math.abs(o.screenOffAt - o.bgAt) <= LOCK_WINDOW_MS;
}
