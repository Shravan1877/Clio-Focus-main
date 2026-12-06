// Timer: T1 ready, T2 focusing (running / paused), T3 rest (CLAUDE.md 17, mockup T1–T3).
// One stack area for every phase, so the book stack carries through: T1 → T2 (book 1 + hop), new books every
// 5 min, T3's rest panel fading in behind the same stack, and T3 → T1 filing the books off to the right.
import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Pressable, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { border, clioSize, motion, pad, radius, usePalette } from '../src/theme';
import { copy, fill } from '../src/copy';
import { SHELF_W } from '../src/config';
import { booksAt, elapsedAt, isPaused, plannedBooks, remainingAt } from '../src/core/engine';
import { stackAreaFor } from '../src/core/books';
import { now } from '../src/core/debugTime';
import { mmss } from '../src/core/format';
import { useReduceMotion } from '../src/clio/useReduceMotion';
import { light } from '../src/services/haptics';
import { line } from '../src/services/lineService';
import { pop } from '../src/services/sound';
import { useProgress } from '../src/store/progress';
import { useSettings } from '../src/store/settings';
import { useTimer } from '../src/store/timer';
import { AppTopBar } from '../src/ui/AppTopBar';
import { BookStack } from '../src/ui/BookStack';
import { Button } from '../src/ui/Button';
import { FadeIn } from '../src/ui/FadeIn';
import { PauseIcon, PlayIcon } from '../src/ui/icons';
import { ProgressBar } from '../src/ui/ProgressBar';
import { QuietLink } from '../src/ui/QuietLink';
import { RoundIconButton } from '../src/ui/RoundIconButton';
import { Screen } from '../src/ui/Screen';
import { GiveUpSheet } from '../src/ui/sheets/GiveUpSheet';
import { TimerSheet } from '../src/ui/sheets/TimerSheet';
import { SpeechChip } from '../src/ui/SpeechChip';
import { T } from '../src/ui/T';
import { TimerDigits } from '../src/ui/TimerDigits';
import { useClock } from '../src/ui/useClock';

const BAR_W = 250;
const KEEP_AWAKE_TAG = 'focus';
const LIVE_AFTER_MS = 1500;     // back in the app for this long before a new book counts as "seen live"
const REST_CHIP_H = 44;         // until measured: 9 + 2 + 22 + 2 + 9
const REST_PAD = 18;            // rest panel: content at the bottom, gap 16, 18 bottom padding (mockup T3)
const REST_GAP = 16;

// T1's 3-2-1 (not in the mockup; Sravan, 6 Dec 2026): each number in the timer digits' slot and type, scaling in
// (springPop from .6) and fading in, then fading out before the next. Reduce motion: the numbers just swap.
function CountdownNumber({ n, reduceMotion }: { n: number; reduceMotion: boolean }) {
  const op = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const scale = useRef(new Animated.Value(reduceMotion ? 1 : 0.6)).current;
  useEffect(() => {
    if (reduceMotion) return;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, ...motion.springPop, useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(op, { toValue: 1, duration: motion.fast, useNativeDriver: true }),
        Animated.timing(op, { toValue: 0, duration: motion.base, delay: 1000 - motion.fast - motion.base, useNativeDriver: true }),
      ]),
    ]).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Animated.View style={{ opacity: op, transform: [{ scale }] }}>
      <TimerDigits text={String(n)} />
    </Animated.View>
  );
}

// The countdown's current number (3, 2, 1), or null; at its end the round starts (the store's finishCountdown).
function useCountdown(endsAt: number | null) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    if (endsAt === null) { setN(null); return; }
    let id: ReturnType<typeof setTimeout> | undefined;
    const step = () => {
      const left = endsAt - now();
      if (left <= 0) { useTimer.getState().finishCountdown(now()); return; }
      const k = Math.ceil(left / 1000);
      setN(k);
      id = setTimeout(step, left - (k - 1) * 1000);
    };
    step();
    return () => { if (id !== undefined) clearTimeout(id); };
  }, [endsAt]);
  useEffect(() => { if (n !== null) light(); }, [n]);  // a light tick per number (the vibration setting applies)
  return n;
}

// When the app last became active: books earned while away land without the slide or the pop (CLAUDE.md 21.5).
function useActiveSince() {
  const since = useRef(Date.now());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') since.current = Date.now(); });
    return () => sub.remove();
  }, []);
  return since;
}

export default function Timer() {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  const activeSince = useActiveSince();
  const t = useTimer((s) => s.t);
  const chipLine = useTimer((s) => s.chipLine);
  const excuseLine = useTimer((s) => s.excuseLine);
  const settings = useSettings((s) => s.settings);
  const streak = useProgress((s) => s.streak);
  const countdownEndsAt = useTimer((s) => s.countdownEndsAt);
  const count = useCountdown(countdownEndsAt);
  const counting = countdownEndsAt !== null;
  // the give-up sheet belongs to one round: it holds that round's id, and closes when the round is over
  const [giveUpFor, setGiveUpFor] = useState<number | null>(null);
  const giveUpOpen = giveUpFor !== null;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);   // T1's timer sheet (idle only)
  const firstRender = useRef(true);
  useEffect(() => { firstRender.current = false; }, []);

  const paused = isPaused(t);
  const focusing = t.phase === 'focus';
  const resting = t.phase === 'rest' || t.phase === 'long_rest';
  const running = (focusing && !paused) || resting;
  useEffect(() => { if (giveUpFor !== null && giveUpFor !== t.sessionId) setGiveUpFor(null); }, [t.sessionId, giveUpFor]);
  const clock = useClock(running, (n) => useTimer.getState().tick(n, true));

  // keep the screen awake while focusing, when the setting is on
  const awake = focusing && settings.keepAwake;
  useEffect(() => {
    if (!awake) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => { deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {}); };
  }, [awake]);

  // T3's line: a `rest` line picked once on entering rest; long rest uses DESIGN's line
  const [restLine, setRestLine] = useState('');
  const restKey = resting ? `${t.phase}|${t.phaseStartedAt}` : '';
  useEffect(() => {
    if (t.phase === 'rest') setRestLine(line('rest'));
  }, [restKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // rest panel: fades in behind the stack (600), out when rest ends (400)
  const showPanel = resting && focused;
  const panel = useRef(new Animated.Value(showPanel ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(panel, {
      toValue: showPanel ? 1 : 0, duration: reduceMotion ? 0 : showPanel ? motion.slow : 400, useNativeDriver: true,
    }).start();
  }, [showPanel]); // eslint-disable-line react-hooks/exhaustive-deps
  const [chipH, setChipH] = useState(REST_CHIP_H);

  const area = stackAreaFor(height);
  const total = settings.roundsBeforeLong;
  const n = Math.min(t.roundsDone + 1, total);   // "long rest after" lowered mid-session: never "round 4 of 3"
  const label =
    t.phase === 'rest' ? fill(copy.timer.restLabel, { n })
    : t.phase === 'long_rest' ? copy.timer.longRestLabel
    : fill(paused ? copy.timer.pausedLabel : copy.timer.focusLabel, { n, total })
      // T1 only: the quiet streak count (Phase 7; not in the mockup, see the Decisions log)
      + (t.phase === 'idle' && streak > 0 ? fill(copy.timer.streak, { n: streak }) : '');
  const remaining = t.phase === 'idle' ? t.phasePlannedS : remainingAt(t, clock);
  const progress = t.phase === 'idle' ? 0 : Math.min(1, elapsedAt(t, clock) / t.phasePlannedS);
  const timerA11y = fill(copy.a11y.timer, { label, m: Math.floor(remaining / 60), s: remaining % 60 });
  const chip = excuseLine ?? (t.phase === 'idle' ? chipLine : null);

  // the stack: T2 grows it, T3 shows the finished round's full stack (same seed), T1 an empty shelf
  const planned = plannedBooks(resting ? settings.focusMin * 60 : t.phasePlannedS);
  const books = focusing ? booksAt(t, clock) : resting ? planned : 0;
  const live = focused && focusing && Date.now() - activeSince.current > LIVE_AFTER_MS;
  const mood = focusing ? (paused ? 'neutral' : 'focused') : resting ? 'excited' : 'neutral';
  const tier = sheetOpen || giveUpOpen || timerOpen ? 'ambient' : focusing && !paused ? 'focus' : resting ? 'focus' : 'ambient';
  const appear = !firstRender.current;
  const idle = t.phase === 'idle';
  const editable = idle && !counting;     // the timer sheet: idle only, never during the countdown
  useEffect(() => { if (!editable) setTimerOpen(false); }, [editable]);

  // announce each new book and phase changes, never every second
  const [announce, setAnnounce] = useState('');
  const lastBooks = useRef(books);
  useEffect(() => {
    if (focusing && books > lastBooks.current) setAnnounce(fill(copy.a11y.book, { n: books, total: planned }));
    lastBooks.current = books;
  }, [books]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (count !== null) setAnnounce(fill(copy.a11y.countdown, { n: count })); }, [count]);

  return (
    <Screen>
      <AppTopBar now={clock} onSheet={setSheetOpen} />

      <View style={{ height: area, marginTop: 8 }}>
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', top: 0, bottom: 0, left: pad.screen, right: pad.screen, opacity: panel,
          borderRadius: radius.lg, backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
        }} />
        <BookStack
          mode={resting ? 'rest' : 'stack'}
          books={books}
          plannedBooks={planned}
          seed={t.roundStartedAt ?? 0}
          clioMood={mood}
          clioWidth={t.phase === 'idle' ? clioSize.timer : clioSize.focus}
          tier={tier}
          area={area}
          shelfW={resting ? SHELF_W.rest : SHELF_W.timer}
          shelfColor={resting ? 'bookBorder' : 'line'}
          shelfBottom={resting ? REST_PAD + chipH + REST_GAP : 0}
          live={live}
          onNewBook={books > 1 ? pop : undefined}
        />
        {resting ? (
          <FadeIn show={showPanel} delay={400} appear={appear}
            style={{ position: 'absolute', left: pad.screen, right: pad.screen, bottom: REST_PAD, alignItems: 'center' }}
            onLayout={(e) => setChipH(Math.round(e.nativeEvent.layout.height))}>
            <SpeechChip text={t.phase === 'long_rest' ? copy.timer.longRestLine : restLine} face="bg" />
          </FadeIn>
        ) : null}
        {chip ? (
          <View style={{ position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center' }}>
            <SpeechChip text={chip} />
          </View>
        ) : null}
      </View>

      <View style={{ alignItems: 'center', gap: 8, paddingTop: 22 }} accessible accessibilityLabel={timerA11y}>
        {/* idle: a tap on the digits opens the timer sheet too */}
        {count !== null ? (
          <CountdownNumber key={count} n={count} reduceMotion={reduceMotion} />
        ) : (
          <Pressable disabled={!editable} onPress={() => setTimerOpen(true)}>
            <TimerDigits text={mmss(remaining)} />
          </Pressable>
        )}
        <T v="label" color="inkMuted">{label}</T>
        <View style={{ marginTop: 10 }}>
          <ProgressBar value={progress} width={BAR_W} />
        </View>
      </View>
      {/* T1 only: the quiet link to the timer sheet, under the round label's group (Decisions log, 6 Dec 2026) */}
      {editable ? (
        <FadeIn key="edit" rise={false} duration={200} delay={300} appear={appear} style={{ marginTop: 16, alignItems: 'center' }}>
          <QuietLink label={copy.timer.edit} onPress={() => setTimerOpen(true)} />
        </FadeIn>
      ) : null}
      <View accessibilityLiveRegion="polite" style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}>
        <T v="note">{announce}</T>
      </View>

      <View style={{ flex: 1 }} />

      {counting ? (
        // the countdown's quiet "cancel", placed like T3's "skip rest" (a lone link, 52 from the bottom)
        <FadeIn key="countdown" rise={false} duration={200} appear={appear}
          style={{ paddingHorizontal: 24, paddingBottom: 52, alignItems: 'center' }}>
          <QuietLink label={copy.timer.cancel} onPress={() => useTimer.getState().cancelCountdown()} />
        </FadeIn>
      ) : t.phase === 'idle' ? (
        <FadeIn key="idle" rise={false} duration={200} delay={300} appear={appear}
          style={{ paddingHorizontal: 24, paddingBottom: pad.ctaBottom }}>
          <Button label={copy.timer.start} onPress={() => useTimer.getState().beginStart(now())} />
        </FadeIn>
      ) : focusing ? (
        <FadeIn key="focus" rise={false} duration={200} delay={200} appear={appear}
          style={{ paddingHorizontal: 24, paddingBottom: pad.ctaBottom, alignItems: 'center', gap: 16 }}>
          <RoundIconButton
            icon={paused ? PlayIcon : PauseIcon}
            label={paused ? copy.a11y.resume : copy.a11y.pause}
            onPress={() => (paused ? useTimer.getState().resume(now()) : useTimer.getState().pause(now()))}
          />
          <QuietLink label={copy.timer.giveUp} onPress={() => setGiveUpFor(t.sessionId)} />
        </FadeIn>
      ) : (
        <FadeIn key="rest" rise={false} duration={200} delay={200} appear={appear}
          style={{ paddingHorizontal: 24, paddingBottom: 52, alignItems: 'center' }}>
          <QuietLink label={copy.timer.skipRest} onPress={() => useTimer.getState().skipRest(now())} />
        </FadeIn>
      )}

      <TimerSheet visible={timerOpen && editable} onClose={() => setTimerOpen(false)} />
      <GiveUpSheet
        visible={giveUpOpen}
        onClose={() => setGiveUpFor(null)}
        onConfirm={() => {
          const id = giveUpFor;
          setGiveUpFor(null);
          if (id !== null) useTimer.getState().giveUp(now(), id);
        }}
      />
    </Screen>
  );
}
