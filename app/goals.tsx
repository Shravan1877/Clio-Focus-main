// G1 goals (CLAUDE.md 17, mockup G1). BackHeader → padding 20/20/0, gap 22: win goal card (tint, 2 tintBorder,
// 5 tintEdge, radius 18, padding 18/16, gap 6; bar 10 more above, progress label 2 more) → Clio reply (still 24 +
// "clio", then a line picked once per open) → other goals as info cards → daily goal card (Phase 7: opens P1's pull-down list). Primary "change goals" → goal editor.
// Deadlines (Sravan, 6 Dec 2026): each goal says its target and deadline ("50 hours by 3 mar · 12 days left" or
// "50 hours · no deadline") and its state. The second goal's card, once it has a target, carries the win card's lines
// (target, orange bar, progress, won note) inside the info card. Opening G1 checks every goal (evaluateGoals).
// Failed (deadline day over, short of the target): " · date passed", the goal_missed line, "set the next one" and a
// quiet "try again" under it (the editor's O3 steps without O2; the failed goal starts again from now). Opening G1 in
// that state sets missed_seen. Won: "done. you won this one." under the bar and "set the next one".
// Dev builds: long-press the title → addDays(1) (PHASES 4.6), then the goals are checked again.
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ClioStill } from '../src/clio/ClioStill';
import { DAILY_GOAL_OPTIONS } from '../src/config';
import { copy, fill } from '../src/copy';
import { addDays, now } from '../src/core/debugTime';
import { daysLeft, GoalStatus } from '../src/core/goals';
import type { GoalRow } from '../src/core/types';
import { evaluateGoals, setMissedSeen } from '../src/db/goals';
import { line } from '../src/services/lineService';
import { useProgress } from '../src/store/progress';
import { useSettings } from '../src/store/settings';
import { border, clioSize, edge, pad, radius, usePalette } from '../src/theme';
import { BackHeader } from '../src/ui/BackHeader';
import { Button } from '../src/ui/Button';
import { Card } from '../src/ui/Card';
import { targetText } from '../src/ui/goalText';
import { ChevronRightIcon } from '../src/ui/icons';
import { ProgressBar } from '../src/ui/ProgressBar';
import { QuietLink } from '../src/ui/QuietLink';
import { Screen } from '../src/ui/Screen';
import { OptionsSheet } from '../src/ui/SelectRow';
import { T } from '../src/ui/T';

const fmtH = (h: number) => String(Math.round(h * 10) / 10);

type Item = { goal: GoalRow; hours: number; status: GoalStatus };
type View_ = { win: Item | null; others: Item[]; reply: string; at: number };

// Clio's one reply: a failed goal first (goal_missed), then a won one (goal_win), else the win goal's progress
function replyFor(items: Item[], at: number) {
  const failed = items.find((x) => x.status === 'failed');
  if (failed) return line('goal_missed', { slots: { hours_done: fmtH(failed.hours), goal_target: String(failed.goal.targetHours) } });
  const won = items.find((x) => x.status === 'won');
  if (won) return line('goal_win', { slots: { goal_target: String(won.goal.targetHours) } });
  const g = items.find((x) => x.status === 'active');
  if (!g || !g.goal.targetHours) return '';
  const slots: Record<string, string> = {
    percent: String(Math.floor(g.hours / g.goal.targetHours * 100)),
    hours_left: String(Math.max(0, Math.ceil(g.goal.targetHours - g.hours))),
  };
  if (g.goal.deadline) slots.days_left = String(Math.max(0, daysLeft(g.goal.deadline, at)));
  return line('goal_progress', { slots });
}

export default function Goals() {
  const router = useRouter();
  const palette = usePalette();
  const [v, setV] = useState<View_ | null>(null);
  const dailyGoalMin = useSettings((s) => s.settings.dailyGoalMin);
  const [dailyOpen, setDailyOpen] = useState(false);

  const load = useCallback(async () => {
    const t = now();
    // opening G1 checks every goal: a deadline that passed is recorded as failed, a reached target as won
    const items = await evaluateGoals(t);
    for (const x of items) if (x.status === 'failed' && !x.goal.missedSeen) await setMissedSeen(x.goal.id);
    const win = items.find((x) => x.goal.isWin && x.goal.targetHours !== null) ?? null;
    setV({ win, others: items.filter((x) => x !== win), reply: replyFor(items, t), at: t });
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const devSkip = __DEV__ ? () => { addDays(1); load(); useProgress.getState().check(now()); } : undefined;
  const items = v ? [v.win, ...v.others].filter((x): x is Item => x !== null) : [];
  const finished = items.some((x) => x.status === 'won' || x.status === 'failed');
  const failed = items.some((x) => x.status === 'failed');
  const kinds = items.map((x) => x.goal.kind).join(',');

  // target line, orange bar, progress label, won note: the win card's lines, also inside the second goal's card
  const lines = (x: Item, targetV: 'sub' | 'noteLg') => (
    <>
      <T v={targetV} color={targetV === 'sub' ? 'inkSoft' : 'inkMuted'}>{targetText(x.goal, x.status, v!.at)}</T>
      <View style={{ marginTop: 10 }}>
        <ProgressBar variant="orange" value={x.hours / x.goal.targetHours!} animate />
      </View>
      <T v="label" style={{ marginTop: 2 }}>
        {fill(copy.goals.progress, { done: fmtH(x.hours), target: x.goal.targetHours! })}
      </T>
      {x.status === 'won' ? <T v="label">{copy.goals.wonNote}</T> : null}
    </>
  );

  return (
    <Screen>
      <BackHeader title={copy.goals.title} onTitleLongPress={devSkip} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {v ? (
          <View style={{ paddingTop: 20, paddingHorizontal: pad.screen, gap: 22 }}>
            {v.win ? (
              <View style={{
                backgroundColor: palette.tint, borderWidth: border, borderColor: palette.tintBorder,
                borderBottomWidth: edge.card, borderBottomColor: palette.tintEdge, borderRadius: radius.lg,
                paddingVertical: 18, paddingHorizontal: 16, gap: 6,
              }}>
                <T v="label" color="inkSoft">{copy.goals.winLabel}</T>
                <T v="cardTitle">{copy.goalKinds[v.win.goal.kind]}</T>
                {lines(v.win, 'sub')}
              </View>
            ) : null}

            {v.reply ? (
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <ClioStill mood="neutral" width={clioSize.reply} decorative />
                  <T v="label" color="inkMuted">{copy.goals.clio}</T>
                </View>
                <T v="clioReply">{v.reply}</T>
              </View>
            ) : null}

            {v.others.map((x) => (
              <Card key={x.goal.id}>
                <T v="row">{copy.goalKinds[x.goal.kind]}</T>
                {x.goal.targetHours === null
                  // tracked only (a second goal from before deadlines): its hours come from its tasks (13.T)
                  ? <T v="noteLg" color="inkMuted">{fill(copy.goals.trackedHours, { h: fmtH(x.hours) })}</T>
                  : lines(x, 'noteLg')}
              </Card>
            ))}

            {/* daily goal (Phase 7): an info card like the goals above; tap → the pull-down list, as on P1 */}
            <Pressable accessibilityRole="button" onPress={() => setDailyOpen(true)}
              accessibilityLabel={`${copy.goals.daily}, ${fill(copy.goals.dailyValue, { v: dailyGoalMin })}`}>
              {({ pressed }) => (
                <Card style={[{ flexDirection: 'row', alignItems: 'center', gap: 6 }, pressed && { backgroundColor: palette.line }]}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <T v="row">{copy.goals.daily}</T>
                    <T v="noteLg" color="inkMuted">{fill(copy.goals.dailyValue, { v: dailyGoalMin })}</T>
                  </View>
                  <ChevronRightIcon size={18} color={palette.iconMuted} stroke={2.4} />
                </Card>
              )}
            </Pressable>
          </View>
        ) : null}
        <View style={{ flex: 1 }} />
        <View style={{ paddingTop: 22, paddingHorizontal: 24, paddingBottom: pad.ctaBottom, alignItems: 'center', gap: 16 }}>
          <View style={{ alignSelf: 'stretch' }}>
            <Button label={finished ? copy.goals.setNext : copy.goals.change}
              onPress={() => router.push('/onboarding/goals?edit=1')} />
          </View>
          {/* a failed goal: the same goals again with a new deadline (T4's button + quiet link spacing) */}
          {failed ? (
            <QuietLink label={copy.goals.tryAgain}
              onPress={() => router.push({ pathname: '/onboarding/win', params: { kinds, retry: '1' } })} />
          ) : null}
        </View>
      </ScrollView>
      <OptionsSheet visible={dailyOpen} onClose={() => setDailyOpen(false)} title={copy.goals.daily}
        options={DAILY_GOAL_OPTIONS.map((m) => ({ key: m, label: fill(copy.settings.minFmt, { v: m }) }))}
        value={dailyGoalMin} onChange={(m) => { useSettings.getState().update('dailyGoalMin', m); }} />
    </Screen>
  );
}
