// G1 goals (CLAUDE.md 17, mockup G1). BackHeader → padding 20/20/0, gap 22: win goal card (tint, 2 tintBorder,
// 5 tintEdge, radius 18, padding 18/16, gap 6; bar 10 more above, progress label 2 more) → Clio reply (still 24 +
// "clio", then a line picked once per open) → other goals as info cards → daily goal card (Phase 7: opens P1's pull-down list). Primary "change goals" → goal editor.
// Missed (exam date passed, not won): the goal_missed line and "set the next one"; opening it sets missed_seen.
// Won: "done. you won this one." under the bar and "set the next one".
// Dev builds: long-press the title → addDays(1) (PHASES 4.6).
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ClioStill } from '../src/clio/ClioStill';
import { DAILY_GOAL_OPTIONS } from '../src/config';
import { copy, fill } from '../src/copy';
import { addDays, now } from '../src/core/debugTime';
import { dmmm, localDay } from '../src/core/format';
import { daysLeft, isMissed } from '../src/core/goals';
import type { GoalRow } from '../src/core/types';
import { activeGoals, loadGoalHours, setMissedSeen } from '../src/db/goals';
import { line } from '../src/services/lineService';
import { useProgress } from '../src/store/progress';
import { useSettings } from '../src/store/settings';
import { border, clioSize, edge, pad, radius, usePalette } from '../src/theme';
import { BackHeader } from '../src/ui/BackHeader';
import { Button } from '../src/ui/Button';
import { Card } from '../src/ui/Card';
import { ChevronRightIcon } from '../src/ui/icons';
import { ProgressBar } from '../src/ui/ProgressBar';
import { Screen } from '../src/ui/Screen';
import { OptionsSheet } from '../src/ui/SelectRow';
import { T } from '../src/ui/T';

const fmtH = (h: number) => String(Math.round(h * 10) / 10);

type View_ = { win: GoalRow | null; others: { goal: GoalRow; h: number }[]; doneH: number; reply: string; missed: boolean; won: boolean; days: number | null };

// after an exam goal's date: how long is left ("· 12 days left", "· 1 day left", "· last day"), or that it passed
function deadlineNote(v: View_) {
  if (v.won || v.days === null) return '';
  if (v.missed) return copy.goals.datePassed;
  return v.days <= 0 ? copy.goals.lastDay : v.days === 1 ? copy.goals.dayLeft : fill(copy.goals.daysLeft, { d: v.days });
}

export default function Goals() {
  const router = useRouter();
  const palette = usePalette();
  const [v, setV] = useState<View_ | null>(null);
  const dailyGoalMin = useSettings((s) => s.settings.dailyGoalMin);
  const [dailyOpen, setDailyOpen] = useState(false);

  const load = useCallback(async () => {
    const t = now();
    const goals = await activeGoals();
    const win = goals.find((g) => g.isWin) ?? null;
    // the second goal has no target: its hours come from its tasks (13.T)
    const others = await Promise.all(goals.filter((g) => !g.isWin).map(async (g) => ({ goal: g, h: await loadGoalHours(g, t) })));
    if (!win || !win.targetHours) { setV({ win, others, doneH: 0, reply: '', missed: false, won: false, days: null }); return; }
    const doneH = await loadGoalHours(win, t);
    const won = win.wonAt !== null;
    const exam = win.targetKind === 'exam_date' && win.targetDate !== null;
    const missed = exam && !won && localDay(t) > win.targetDate!;
    if (isMissed(win, t)) await setMissedSeen(win.id);
    const days = exam ? daysLeft(win.targetDate!, t) : null;
    const target = String(win.targetHours);
    let reply: string;
    if (missed) reply = line('goal_missed', { slots: { hours_done: fmtH(doneH), goal_target: target } });
    else if (won) reply = line('goal_win', { slots: { goal_target: target } });
    else {
      const slots: Record<string, string> = {
        percent: String(Math.floor(doneH / win.targetHours * 100)),
        hours_left: String(Math.max(0, Math.ceil(win.targetHours - doneH))),
      };
      if (days !== null) slots.days_left = String(Math.max(0, days));
      reply = line('goal_progress', { slots });
    }
    setV({ win, others, doneH, reply, missed, won, days });
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const devSkip = __DEV__ ? () => { addDays(1); load(); useProgress.getState().check(now()); } : undefined;
  const win = v?.win ?? null;

  return (
    <Screen>
      <BackHeader title={copy.goals.title} onTitleLongPress={devSkip} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {v ? (
          <View style={{ paddingTop: 20, paddingHorizontal: pad.screen, gap: 22 }}>
            {win && win.targetHours ? (
              <View style={{
                backgroundColor: palette.tint, borderWidth: border, borderColor: palette.tintBorder,
                borderBottomWidth: edge.card, borderBottomColor: palette.tintEdge, borderRadius: radius.lg,
                paddingVertical: 18, paddingHorizontal: 16, gap: 6,
              }}>
                <T v="label" color="inkSoft">{copy.goals.winLabel}</T>
                <T v="cardTitle">{copy.goalKinds[win.kind]}</T>
                {/* what the goal is, the target and the deadline in plain words (Sravan, 6 Dec 2026) */}
                <T v="sub" color="inkSoft">
                  {win.targetKind === 'exam_date' && win.targetDate
                    ? fill(copy.goals.examTarget, { h: win.targetHours, date: dmmm(win.targetDate) }) + deadlineNote(v)
                    : fill(copy.goals.hoursTarget, { h: win.targetHours })}
                </T>
                <View style={{ marginTop: 10 }}>
                  <ProgressBar variant="orange" value={v.doneH / win.targetHours} animate />
                </View>
                <T v="label" style={{ marginTop: 2 }}>
                  {fill(copy.goals.progress, { done: fmtH(v.doneH), target: win.targetHours })}
                </T>
                {v.won ? <T v="label">{copy.goals.wonNote}</T> : null}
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

            {v.others.map(({ goal: g, h }) => (
              <Card key={g.id}>
                <T v="row">{copy.goalKinds[g.kind]}</T>
                <T v="noteLg" color="inkMuted">{fill(copy.goals.trackedHours, { h: fmtH(h) })}</T>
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
        <View style={{ paddingTop: 22, paddingHorizontal: 24, paddingBottom: pad.ctaBottom }}>
          <Button label={v?.missed || v?.won ? copy.goals.setNext : copy.goals.change}
            onPress={() => router.push('/onboarding/goals?edit=1')} />
        </View>
      </ScrollView>
      <OptionsSheet visible={dailyOpen} onClose={() => setDailyOpen(false)} title={copy.goals.daily}
        options={DAILY_GOAL_OPTIONS.map((m) => ({ key: m, label: fill(copy.settings.minFmt, { v: m }) }))}
        value={dailyGoalMin} onChange={(m) => { useSettings.getState().update('dailyGoalMin', m); }} />
    </Screen>
  );
}
