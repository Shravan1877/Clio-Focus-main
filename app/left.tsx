// T5 you left, and its gave-up variant (CLAUDE.md 17, mockup T5). The frozen stack topples (light haptic per book),
// clio_unimpressed pops in (warning haptic), then the headline and line fade up, the chip and the buttons fade in
// (DESIGN §12.8 T2 → T5). "it was a call" stands the books back up first, then resumes the round.
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SHELF_W, STACK_AREA_LEFT } from '../src/config';
import { copy, fill } from '../src/copy';
import { now } from '../src/core/debugTime';
import { clock as clockText, mins, ordinal } from '../src/core/format';
import { light, warning } from '../src/services/haptics';
import { useTimer } from '../src/store/timer';
import { AppTopBar } from '../src/ui/AppTopBar';
import { BookStack } from '../src/ui/BookStack';
import { Button } from '../src/ui/Button';
import { FadeIn } from '../src/ui/FadeIn';
import { ClockIcon } from '../src/ui/icons';
import { InfoChip } from '../src/ui/InfoChip';
import { QuietLink } from '../src/ui/QuietLink';
import { Screen } from '../src/ui/Screen';
import { T } from '../src/ui/T';
import { useClock } from '../src/ui/useClock';

const SHELF_BOTTOM = 10; // mockup: the shelf sits 10 above the area's bottom

export default function Left() {
  const router = useRouter();
  const pending = useTimer((s) => s.t.pending);
  const clock = useClock(false);
  const p = pending?.screen === 'left' ? pending : null;
  const [kept, setKept] = useState(p);
  const [toppled, setToppled] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const leaving = useRef(false);

  useEffect(() => { if (p) setKept(p); }, [p]);

  // Android back (button or gesture) = "go again" (backActionFor): the record is resolved first, so the timer
  // screen doesn't show T5 again. Ignored while "it was a call" is standing the books back up.
  const restoringRef = useRef(false);
  restoringRef.current = restoring;
  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!restoringRef.current && !leaving.current) {
        leaving.current = true;
        useTimer.getState().goAgain(now()).finally(() => router.dismissTo('/'));
      }
      return true;
    });
    return () => sub.remove();
  }, [router]));

  const r = p ?? kept;
  if (!r) return <Screen><AppTopBar now={clock} /></Screen>;

  // "go again": T1 idle with the same task and session (round count, excuse pass); the user taps start
  const goAgain = async () => {
    await useTimer.getState().goAgain(now());
    router.dismissTo('/');
  };
  // "cancel": the session ends (T4's "done for now" flow); a fresh T1
  const cancel = async () => {
    await useTimer.getState().clearPending(now());
    await useTimer.getState().doneForNow(now());
    router.dismissTo('/');
  };
  // restore timeline: text and buttons fade out, the books stand back up, Clio hops on top; then the round resumes
  const excuse = () => { if (!restoring) setRestoring(true); };
  const onRestored = async () => {
    await useTimer.getState().excuse(now());
    router.dismissTo('/');
  };

  const chip = r.leavesToday <= 1
    ? fill(copy.left.chipFirst, { time: clockText(r.leftAt) })
    : fill(copy.left.chip, { time: clockText(r.leftAt), nth: ordinal(r.leavesToday) });
  const shown = toppled && !restoring;

  return (
    <Screen>
      <AppTopBar now={clock} />
      <BookStack
        mode="toppled"
        books={r.books}
        plannedBooks={r.books}
        seed={r.seed}
        clioMood="unimpressed"
        area={STACK_AREA_LEFT}
        shelfW={SHELF_W.left}
        shelfBottom={SHELF_BOTTOM}
        restore={restoring}
        onBookFall={light}
        onClioPop={warning}
        onToppled={() => setToppled(true)}
        onRestored={onRestored}
      />

      <View style={{ paddingTop: 20, paddingHorizontal: 24, gap: 10, alignItems: 'center' }}>
        <FadeIn show={shown} delay={240} style={{ gap: 10, alignItems: 'center' }}>
          <T v="h1" center>{fill(copy.left.headline, { mins: mins(r.minutes) })}</T>
          {r.line ? <T v="clioLine" center>{r.line}</T> : null}
        </FadeIn>
        {r.gaveUp ? null : (
          <FadeIn show={shown} delay={400} duration={200} rise={false} style={{ marginTop: 6 }}>
            <InfoChip icon={ClockIcon} text={chip} v="chip" />
          </FadeIn>
        )}
      </View>

      <View style={{ flex: 1 }} />
      <FadeIn show={shown} delay={500} duration={200} rise={false}
        style={{ paddingHorizontal: 24, paddingBottom: 30, alignItems: 'center', gap: 16 }}>
        <View style={{ alignSelf: 'stretch' }}>
          <Button label={copy.left.goAgain} onPress={goAgain} />
        </View>
        {r.excuseAvailable ? (
          <View style={{ alignItems: 'center', gap: 8 }}>
            <QuietLink label={copy.left.excuse} onPress={excuse} />
            <T v="note" color="inkMuted">{copy.left.excuseNote}</T>
          </View>
        ) : null}
        <QuietLink label={copy.left.cancel} onPress={cancel} />
      </FadeIn>
    </Screen>
  );
}
