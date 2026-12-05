// T4 round done (CLAUDE.md 17, mockup T4): the finished stack (same seed as T2) with clio_excited on top.
import { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CLIONA_URL, SHELF_W, STACK_AREA_DONE } from '../src/config';
import { copy, fill } from '../src/copy';
import { now } from '../src/core/debugTime';
import { dur, mins } from '../src/core/format';
import { progressHours } from '../src/core/goals';
import { winGoal } from '../src/db/goals';
import { listSessions } from '../src/db/sessions';
import { success } from '../src/services/haptics';
import { useTimer } from '../src/store/timer';
import { clioSize, pad } from '../src/theme';
import { AppTopBar } from '../src/ui/AppTopBar';
import { Button } from '../src/ui/Button';
import { Card } from '../src/ui/Card';
import { FadeIn } from '../src/ui/FadeIn';
import { BookStack } from '../src/ui/BookStack';
import { ProgressBar } from '../src/ui/ProgressBar';
import { QuietLink } from '../src/ui/QuietLink';
import { Screen } from '../src/ui/Screen';
import { T } from '../src/ui/T';
import { useClock } from '../src/ui/useClock';

const fmtH = (h: number) => String(Math.round(h * 10) / 10);

export default function Done() {
  const router = useRouter();
  const pending = useTimer((s) => s.t.pending);
  const todayS = useTimer((s) => s.todayS);
  const clock = useClock(false);
  const p = pending?.screen === 'done' ? pending : null;
  const [kept, setKept] = useState(p); // keep showing the round while the screen leaves
  const [goal, setGoal] = useState<{ done: number; target: number } | null>(null);

  useEffect(() => { if (p) setKept(p); }, [p]);
  useEffect(() => {
    success(); // round done (DESIGN §14)
    (async () => {
      const g = await winGoal();
      if (!g?.targetHours) return;
      // PHASE 4: the goal check gives the numbers; until then, focused hours since the goal was set
      setGoal({ done: progressHours(g, await listSessions(g.createdAt, now() + 1)), target: g.targetHours });
    })();
  }, []);

  const r = p ?? kept;
  if (!r) return <Screen><AppTopBar now={clock} /></Screen>;

  const next = async () => {
    await useTimer.getState().clearPending(now(), r.goalJustWon ? 'goal-won' : undefined);
    router.dismissTo('/');
  };
  const doneForNow = async () => {
    await useTimer.getState().clearPending(now());
    await useTimer.getState().doneForNow(now());
    router.dismissTo('/');
  };

  return (
    <Screen>
      <AppTopBar now={clock} />
      <BookStack mode="stack" books={r.books} plannedBooks={r.books} seed={r.seed} clioMood="excited"
        clioWidth={clioSize.timer} tier="ambient" intro area={STACK_AREA_DONE} shelfW={SHELF_W.timer} />

      <FadeIn delay={200} style={{ paddingTop: 18, paddingHorizontal: 24, gap: 6 }}>
        <T v="h1" center>{fill(copy.done.headline, { mins: mins(r.minutes) })}</T>
        {r.line ? <T v="body" color="inkSoft" center>{r.line}</T> : null}
      </FadeIn>

      <View style={{ flexDirection: 'row', gap: 12, paddingTop: 18, paddingHorizontal: pad.screen }}>
        <FadeIn delay={320} style={{ flex: 1 }}>
          <Card style={{ flex: 1 }}>
            <T v="label" color="inkMuted">{copy.done.today}</T>
            <T v="stat">{dur(todayS)}</T>
          </Card>
        </FadeIn>
        {goal ? (
          <FadeIn delay={380} style={{ flex: 1 }}>
            <Card style={{ flex: 1 }} gap={8}>
              <T v="label" color="inkMuted">{copy.done.winGoal}</T>
              <ProgressBar value={goal.done / goal.target} animate />
              <T v="label">{fill(copy.done.goalProgress, { done: fmtH(goal.done), target: fmtH(goal.target) })}</T>
            </Card>
          </FadeIn>
        ) : null}
      </View>

      <View style={{ flex: 1 }} />
      <FadeIn delay={600} duration={200} rise={false}
        style={{ paddingHorizontal: 24, paddingBottom: pad.ctaBottomNote, alignItems: 'center', gap: 16 }}>
        <View style={{ alignSelf: 'stretch' }}>
          <Button label={copy.done.next} onPress={next} />
        </View>
        <QuietLink label={copy.done.doneForNow} onPress={doneForNow} />
        {r.showClionaLine ? (
          <Pressable onPress={() => Linking.openURL(CLIONA_URL)} accessibilityRole="link" hitSlop={12}>
            <T v="note" color="inkMuted">{copy.done.clionaLine}</T>
          </Pressable>
        ) : null}
      </FadeIn>
    </Screen>
  );
}
