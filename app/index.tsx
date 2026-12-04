// Timer: T1 ready, T2 focusing (running / paused), T3 rest (CLAUDE.md 17, mockup T1–T3).
// Phase 2: the stack area is the shelf with Clio on it; BookStack and the motion timelines come in Phase 3.
import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { clioSize, pad, radius, border, usePalette } from '../src/theme';
import { copy, fill } from '../src/copy';
import { SHELF_W } from '../src/config';
import { elapsedAt, isPaused, remainingAt } from '../src/core/engine';
import { stackAreaFor } from '../src/core/books';
import { now } from '../src/core/debugTime';
import { mmss } from '../src/core/format';
import { line } from '../src/services/lineService';
import { useSettings } from '../src/store/settings';
import { useTimer } from '../src/store/timer';
import { AppTopBar } from '../src/ui/AppTopBar';
import { Button } from '../src/ui/Button';
import { ClioOnShelf } from '../src/ui/ClioOnShelf';
import { PauseIcon, PlayIcon } from '../src/ui/icons';
import { ProgressBar } from '../src/ui/ProgressBar';
import { QuietLink } from '../src/ui/QuietLink';
import { RoundIconButton } from '../src/ui/RoundIconButton';
import { Screen } from '../src/ui/Screen';
import { GiveUpSheet } from '../src/ui/sheets/GiveUpSheet';
import { SpeechChip } from '../src/ui/SpeechChip';
import { T } from '../src/ui/T';
import { TimerDigits } from '../src/ui/TimerDigits';
import { useClock } from '../src/ui/useClock';

const BAR_W = 250;

export default function Timer() {
  const palette = usePalette();
  const { height } = useWindowDimensions();
  const t = useTimer((s) => s.t);
  const chipLine = useTimer((s) => s.chipLine);
  const excuseLine = useTimer((s) => s.excuseLine);
  const settings = useSettings((s) => s.settings);
  const [giveUpOpen, setGiveUpOpen] = useState(false);

  const paused = isPaused(t);
  const resting = t.phase === 'rest' || t.phase === 'long_rest';
  const running = (t.phase === 'focus' && !paused) || resting;
  const clock = useClock(running, (n) => useTimer.getState().tick(n, true));

  // T3's line: a `rest` line picked once on entering rest; long rest uses DESIGN's line
  const [restLine, setRestLine] = useState('');
  const restKey = resting ? `${t.phase}|${t.phaseStartedAt}` : '';
  useEffect(() => {
    if (t.phase === 'rest') setRestLine(line('rest'));
  }, [restKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const area = stackAreaFor(height);
  const n = t.roundsDone + 1;
  const total = settings.roundsBeforeLong;
  const label =
    t.phase === 'rest' ? fill(copy.timer.restLabel, { n })
    : t.phase === 'long_rest' ? copy.timer.longRestLabel
    : fill(paused ? copy.timer.pausedLabel : copy.timer.focusLabel, { n, total });
  const remaining = t.phase === 'idle' ? t.phasePlannedS : remainingAt(t, clock);
  const progress = t.phase === 'idle' ? 0 : Math.min(1, elapsedAt(t, clock) / t.phasePlannedS);
  const timerA11y = fill(copy.a11y.timer, { label, m: Math.floor(remaining / 60), s: remaining % 60 });
  const chip = excuseLine ?? (t.phase === 'idle' ? chipLine : null);

  return (
    <Screen>
      <AppTopBar now={clock} />

      {resting ? (
        <View style={{
          height: area, marginTop: 8, marginHorizontal: pad.screen, borderRadius: radius.lg, backgroundColor: palette.bookFace,
          borderWidth: border, borderColor: palette.bookBorder, alignItems: 'center', justifyContent: 'flex-end', gap: 16,
          paddingBottom: 18,
        }}>
          <ClioOnShelf mood="excited" width={clioSize.focus} tier="focus" shelfW={SHELF_W.rest} shelfColor="bookBorder" />
          <SpeechChip text={t.phase === 'long_rest' ? copy.timer.longRestLine : restLine} face="bg" />
        </View>
      ) : (
        <View style={{ height: area, marginTop: 8, alignItems: 'center', justifyContent: 'flex-end' }}>
          {chip ? (
            <View style={{ position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center' }}>
              <SpeechChip text={chip} />
            </View>
          ) : null}
          <ClioOnShelf
            mood={t.phase === 'focus' && !paused ? 'focused' : 'neutral'}
            width={t.phase === 'focus' ? clioSize.focus : clioSize.timer}
            tier={t.phase === 'focus' && !paused ? 'focus' : 'ambient'}
            shelfW={SHELF_W.timer}
          />
        </View>
      )}

      <View style={{ alignItems: 'center', gap: 8, paddingTop: 22 }} accessible accessibilityLabel={timerA11y}>
        <TimerDigits text={mmss(remaining)} />
        <T v="label" color="inkMuted">{label}</T>
        <View style={{ marginTop: 10 }}>
          <ProgressBar value={progress} width={BAR_W} />
        </View>
      </View>

      <View style={{ flex: 1 }} />

      {t.phase === 'idle' ? (
        <View style={{ paddingHorizontal: 24, paddingBottom: pad.ctaBottom }}>
          <Button label={copy.timer.start} onPress={() => useTimer.getState().start(now())} />
        </View>
      ) : t.phase === 'focus' ? (
        <View style={{ paddingHorizontal: 24, paddingBottom: pad.ctaBottom, alignItems: 'center', gap: 16 }}>
          <RoundIconButton
            icon={paused ? PlayIcon : PauseIcon}
            label={paused ? copy.a11y.resume : copy.a11y.pause}
            onPress={() => (paused ? useTimer.getState().resume(now()) : useTimer.getState().pause(now()))}
          />
          <QuietLink label={copy.timer.giveUp} onPress={() => setGiveUpOpen(true)} />
        </View>
      ) : (
        <View style={{ paddingHorizontal: 24, paddingBottom: 52, alignItems: 'center' }}>
          <QuietLink label={copy.timer.skipRest} onPress={() => useTimer.getState().skipRest(now())} />
        </View>
      )}

      <GiveUpSheet
        visible={giveUpOpen}
        onClose={() => setGiveUpOpen(false)}
        onConfirm={() => { setGiveUpOpen(false); useTimer.getState().giveUp(now()); }}
      />
    </Screen>
  );
}
