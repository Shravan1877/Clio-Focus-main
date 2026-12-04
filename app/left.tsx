// T5 you left, and its gave-up variant (CLAUDE.md 17, mockup T5). Phase 2: the stack area is the 330 shelf
// with Clio standing on it; the toppled books and the topple timeline come with BookStack in Phase 3.
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { STACK_AREA_LEFT } from '../src/config';
import { copy, fill } from '../src/copy';
import { now } from '../src/core/debugTime';
import { clock as clockText, mins, ordinal } from '../src/core/format';
import { ClioStage, feetInset } from '../src/clio/ClioStage';
import { warning } from '../src/services/haptics';
import { useTimer } from '../src/store/timer';
import { border, clioSize, usePalette } from '../src/theme';
import { AppTopBar } from '../src/ui/AppTopBar';
import { Button } from '../src/ui/Button';
import { ClockIcon } from '../src/ui/icons';
import { InfoChip } from '../src/ui/InfoChip';
import { QuietLink } from '../src/ui/QuietLink';
import { Screen } from '../src/ui/Screen';
import { T } from '../src/ui/T';
import { useClock } from '../src/ui/useClock';

const SHELF_INSET = 30;   // mockup: shelf left/right 30, bottom 10
const SHELF_BOTTOM = 10;

export default function Left() {
  const router = useRouter();
  const palette = usePalette();
  const pending = useTimer((s) => s.t.pending);
  const clock = useClock(false);
  const p = pending?.screen === 'left' ? pending : null;
  const [kept, setKept] = useState(p);

  useEffect(() => { if (p) setKept(p); }, [p]);
  useEffect(() => { warning(); }, []); // PHASE 3: light per falling book first, then this when Clio pops in

  const r = p ?? kept;
  if (!r) return <Screen><AppTopBar now={clock} /></Screen>;

  const goAgain = async () => {
    await useTimer.getState().clearPending(now());
    await useTimer.getState().start(now());
    router.replace('/');
  };
  const excuse = async () => {
    await useTimer.getState().excuse(now());
    router.replace('/');
  };

  const chip = r.leavesToday <= 1
    ? fill(copy.left.chipFirst, { time: clockText(r.leftAt) })
    : fill(copy.left.chip, { time: clockText(r.leftAt), nth: ordinal(r.leavesToday) });

  return (
    <Screen>
      <AppTopBar now={clock} />
      <View style={{ height: STACK_AREA_LEFT }}>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: SHELF_BOTTOM + border - feetInset(clioSize.left, 'unimpressed'), alignItems: 'center' }}>
          <ClioStage mood="unimpressed" width={clioSize.left} tier="ambient" intro />
        </View>
        <View style={{
          position: 'absolute', left: SHELF_INSET, right: SHELF_INSET, bottom: SHELF_BOTTOM, height: border, borderRadius: 1,
          backgroundColor: palette.line,
        }} />
      </View>

      <View style={{ paddingTop: 20, paddingHorizontal: 24, gap: 10, alignItems: 'center' }}>
        <T v="h1" center>{fill(copy.left.headline, { mins: mins(r.minutes) })}</T>
        {r.line ? <T v="clioLine" center>{r.line}</T> : null}
        {r.gaveUp ? null : (
          <View style={{ marginTop: 6 }}>
            <InfoChip icon={ClockIcon} text={chip} v="chip" />
          </View>
        )}
      </View>

      <View style={{ flex: 1 }} />
      <View style={{ paddingHorizontal: 24, paddingBottom: 30, alignItems: 'center', gap: 16 }}>
        <View style={{ alignSelf: 'stretch' }}>
          <Button label={copy.left.goAgain} onPress={goAgain} />
        </View>
        {r.excuseAvailable ? (
          <View style={{ alignItems: 'center', gap: 8 }}>
            <QuietLink label={copy.left.excuse} onPress={excuse} />
            <T v="note" color="inkMuted">{copy.left.excuseNote}</T>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
