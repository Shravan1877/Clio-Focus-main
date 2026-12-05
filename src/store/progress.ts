// Streak and achievements (CLAUDE.md 21.4, PHASES 7.4). check(now) runs after every round that ends, fails or is
// given up, on app open, and when the daily goal changes: it records newly hit days and freezes earned / used,
// then records each newly earned achievement and hands it to onAchievement(). The screens read streak and freezes.
import { create } from 'zustand';
import { earnedAchievements, newAchievements } from '../core/achievements';
import { localDay } from '../core/format';
import { computeStreak, newHitDays } from '../core/streak';
import { addAchievement, addStreakEvent, listAchievementKeys, listStreakEvents } from '../db/progress';
import { listSessions } from '../db/sessions';
import { onAchievement } from '../services/achievements';
import { useSettings } from './settings';

interface ProgressStore {
  streak: number;    // current streak in days (quiet count on T1 and S1)
  freezes: number;   // freezes held
  check(now: number): Promise<void>;
}

let queue: Promise<unknown> = Promise.resolve();

export const useProgress = create<ProgressStore>((set) => ({
  streak: 0,
  freezes: 0,
  check: (now) => {
    const p = queue.then(async () => {
      const { dailyGoalMin, deviceId } = useSettings.getState().settings;
      const today = localDay(now);
      const sessions = await listSessions(0, now + 1);
      const events = await listStreakEvents();
      const has = (kind: string) => new Set(events.filter((e) => e.kind === kind).map((e) => e.day));
      const hit = has('day_hit');

      for (const day of newHitDays({ sessions, goalMin: dailyGoalMin, recorded: hit, today })) {
        await addStreakEvent({ kind: 'day_hit', day, at: now, deviceId, goalMin: dailyGoalMin });
        hit.add(day);
      }
      const streak = computeStreak(hit, today);
      const earned = has('freeze_earned');
      const used = has('freeze_used');
      for (const day of streak.earned) if (!earned.has(day)) await addStreakEvent({ kind: 'freeze_earned', day, at: now, deviceId });
      for (const day of streak.used) if (!used.has(day)) await addStreakEvent({ kind: 'freeze_used', day, at: now, deviceId });
      set({ streak: streak.current, freezes: streak.freezes });

      const have = await listAchievementKeys();
      for (const key of newAchievements(earnedAchievements({ sessions, hitDays: hit.size, streak }), have)) {
        await addAchievement({ key, day: today, at: now, deviceId });
        onAchievement(key);
      }
    });
    queue = p.catch(() => {});
    return p;
  },
}));
