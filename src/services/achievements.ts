// The one place a newly earned achievement goes (PHASES 7.4). Called once per key, ever.
// It hands the key to the cosmetics service (`src/services/cosmetics.ts`), which reports it to the kit when no focus
// round is running (PHASES 8.5). Keys earned before that service starts wait here.
import type { AchievementKey } from '../core/achievements';

type Sink = (key: AchievementKey) => void;
const waiting: AchievementKey[] = [];
let sink: Sink | null = null;

export function onAchievement(key: AchievementKey) {
  if (__DEV__) console.log(`[achievement] ${key}`);
  if (sink) sink(key);
  else waiting.push(key);
}

export function setAchievementSink(next: Sink) {
  sink = next;
  waiting.splice(0).forEach(next);
}
