// T4 round done (CLAUDE.md 17, mockup T4): the finished stack (same seed as T2) with clio_excited on top.
// v1.1 (Tasks mockup T4a/T4b): the round's task under Clio's line (TaskLine); on the round that strikes it, the line
// fades up after the strike.
// Deadlines (Sravan, 6 Dec 2026): the goal card is the goal the round counted toward (the second goal's card is
// labelled with its kind), and under its hours a line with the deadline in plain words ("by 3 mar · 12 days left",
// "no deadline"), in the label type, inkMuted like the card's label.
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, Pressable, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { CLIONA_URL, SHELF_W, STACK_AREA_DONE } from '../src/config';
import { copy, fill } from '../src/copy';
import { now } from '../src/core/debugTime';
import { dur, mins } from '../src/core/format';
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
import { deadlineText } from '../src/ui/goalText';
import { TaskLine } from '../src/ui/TaskLine';
import { useClock } from '../src/ui/useClock';

const fmtH = (h: number) => String(Math.round(h * 10) / 10);

export default function Done() {
  const router = useRouter();
  const pending = useTimer((s) => s.t.pending);
  const todayS = useTimer((s) => s.todayS);
  const clock = useClock(false);
  const p = pending?.screen === 'done' ? pending : null;
  const [kept, setKept] = useState(p); // keep showing the round while the screen leaves
  const leaving = useRef(false);

  useEffect(() => { if (p) setKept(p); }, [p]);
  useEffect(() => { success(); }, []); // round done (DESIGN §14)

  // Android back (button or gesture) = "next round" (backActionFor): it resolves the record (to G2 on a win) and
  // starts nothing, so the timer screen doesn't show T4 again.
  const onBack = useRef<() => void>(() => router.dismissTo('/')); // no record left: just the timer
  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { onBack.current(); return true; });
    return () => sub.remove();
  }, []));

  const r = p ?? kept;
  if (!r) return <Screen><AppTopBar now={clock} /></Screen>;

  const goal = r.goal ?? null;
  const struck = !!r.task?.struck;   // the goal check's numbers (CLAUDE.md 13); none with no win goal

  const next = async () => {
    if (r.goalJustWon) {
      // the root layout leaves goal-won to this screen while it is open
      await useTimer.getState().clearPending(now(), 'goal-won');
      router.replace('/goal-won');
      return;
    }
    await useTimer.getState().clearPending(now());
    router.dismissTo('/');
  };
  onBack.current = () => { if (!leaving.current) { leaving.current = true; next().catch(() => { leaving.current = false; }); } };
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
        {r.line ? (
          // T4b: Clio's line waits for the strike (fades up 600–840 ms)
          <FadeIn delay={struck ? 600 : 0} duration={struck ? 240 : undefined} appear={struck}>
            <T v="body" color="inkSoft" center>{r.line}</T>
          </FadeIn>
        ) : null}
      </FadeIn>
      {r.task ? <FadeIn delay={200}><TaskLine task={r.task} /></FadeIn> : null}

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
              <T v="label" color="inkMuted">
                {goal.isWin === false && goal.kind ? copy.goalKinds[goal.kind] : copy.done.winGoal}
              </T>
              <ProgressBar value={goal.afterH / goal.targetH} from={goal.beforeH / goal.targetH} animate />
              <T v="label">{fill(copy.done.goalProgress, { done: fmtH(goal.afterH), target: fmtH(goal.targetH) })}</T>
              {goal.deadline !== undefined ? (
                <T v="label" color="inkMuted">
                  {deadlineText(goal.deadline, goal.afterH >= goal.targetH ? 'won' : null, now())}
                </T>
              ) : null}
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
