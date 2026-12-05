// The one place a newly earned achievement goes (PHASES 7.4). Called once per key, ever.
import type { AchievementKey } from '../core/achievements';

export function onAchievement(key: AchievementKey) {
  // PHASE 8: reportAchievement(key, { title, description }) through the cosmetics kit (clean description unless
  // the user picked spicy), which grants the prize and queues the unlock reveal.
  if (__DEV__) console.log(`[achievement] ${key}`);
}
