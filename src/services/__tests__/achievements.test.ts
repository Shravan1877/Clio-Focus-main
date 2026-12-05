// onAchievement hands keys to the cosmetics service once it's listening; earlier keys wait and arrive in order.
import { onAchievement, setAchievementSink } from '../achievements';

test('keys earned before the sink is set wait for it, later ones go straight through', () => {
  const got: string[] = [];
  onAchievement('cliocus_hours_1');
  onAchievement('cliocus_sessions_10');
  expect(got).toEqual([]);
  setAchievementSink((k) => got.push(k));
  expect(got).toEqual(['cliocus_hours_1', 'cliocus_sessions_10']);
  onAchievement('cliocus_streak_7');
  expect(got).toEqual(['cliocus_hours_1', 'cliocus_sessions_10', 'cliocus_streak_7']);
});
