// S1 stats (CLAUDE.md 17, DESIGN §11.2 S1, mockup S1). BackHeader → ScrollView (padding 14/20/0, gap 12) that scrolls
// under the pinned peek: Segmented week | month | all (h36, `chip` text) → heatmap card (padding 14/14, gap 10) →
// 2 compact info cards (longest stretch · total for the range; gap 2) → 2 more (streak · freezes held, Phase 7) → by subject (padding 14/16, gap 12; hidden when
// empty) → the shelf (bleeds off the right edge; title + "{n} stacks so far" on a baseline row).
// Peek (pinned): a 40 fade to `bg`, then on `bg` (padding 0/20/34) an 84×40 window holding clio_peek 84 (canvas
// top −6), 2 over a one-line surface card (2 line, radius 18, padding 12/16, `sub` 15/600 centred).
// The peek rises from +40 (420 easeOut) 400 ms after the page lands (the page slides in over 320).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ClioStage } from '../src/clio/ClioStage';
import { useReduceMotion } from '../src/clio/useReduceMotion';
import { copy, fill } from '../src/copy';
import { now } from '../src/core/debugTime';
import { dur } from '../src/core/format';
import { FREEZE_MAX } from '../src/core/streak';
import {
  averageHeatmap, bySubject, heatLevels, heatmap, longest, Range, rangeFrom, shelfDays, total, weakHour,
} from '../src/core/stats';
import type { SessionRow } from '../src/core/types';
import { listSessions } from '../src/db/sessions';
import { allSubjects } from '../src/db/subjects';
import { useProgress } from '../src/store/progress';
import { border, clioSize, motion, radius, usePalette } from '../src/theme';
import { BackHeader } from '../src/ui/BackHeader';
import { Card } from '../src/ui/Card';
import { Heatmap } from '../src/ui/Heatmap';
import { Screen } from '../src/ui/Screen';
import { Segmented } from '../src/ui/Segmented';
import { ShelfRow } from '../src/ui/ShelfRow';
import { SubjectBars } from '../src/ui/SubjectBars';
import { T } from '../src/ui/T';

const PAGE_IN = 320;      // the page's slide (DESIGN §12.7)
const PEEK_DELAY = 400;   // after the page lands (§12.8)
const PEEK_WIN = { w: 84, h: 40, top: -6 };
const FADE_H = 40;
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

type Data = { sessions: SessionRow[]; names: Map<number, string>; at: number };

function Peek({ line, onLayout }: { line: string; onLayout: (h: number) => void }) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const [shown, setShown] = useState(reduceMotion);
  const y = useRef(new Animated.Value(reduceMotion ? 0 : PEEK_WIN.h)).current;

  useEffect(() => {
    if (reduceMotion) { setShown(true); y.setValue(0); return; }
    const t = setTimeout(() => {
      setShown(true);
      Animated.timing(y, { toValue: 0, duration: motion.medium, easing: ease(motion.easeOut), useNativeDriver: true }).start();
    }, PAGE_IN + PEEK_DELAY);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View pointerEvents="box-none" onLayout={(e) => onLayout(e.nativeEvent.layout.height)}
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
      <Svg width="100%" height={FADE_H} style={{ alignSelf: 'stretch' }} pointerEvents="none">
        <Defs>
          <LinearGradient id="peekFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.bg} stopOpacity={0} />
            <Stop offset="1" stopColor={palette.bg} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height={FADE_H} fill="url(#peekFade)" />
      </Svg>
      <View style={{ alignSelf: 'stretch', alignItems: 'center', backgroundColor: palette.bg, paddingHorizontal: 20, paddingBottom: 34 }}>
        <View style={{ width: PEEK_WIN.w, height: PEEK_WIN.h, overflow: 'hidden', marginBottom: -2 }}>
          <Animated.View style={{ position: 'absolute', left: 0, top: PEEK_WIN.top, transform: [{ translateY: y }] }}>
            {shown ? <ClioStage mood="peek" width={clioSize.peek} tier="ambient" intro /> : null}
          </Animated.View>
        </View>
        <View style={{
          alignSelf: 'stretch', backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line,
          borderRadius: radius.lg, paddingVertical: 12, paddingHorizontal: 16,
        }}>
          <T v="sub" center>{line}</T>
        </View>
      </View>
    </View>
  );
}

export default function Stats() {
  const [range, setRange] = useState<Range>('week');
  const [data, setData] = useState<Data | null>(null);
  const [peekH, setPeekH] = useState(0);
  const streak = useProgress((s) => s.streak);
  const freezes = useProgress((s) => s.freezes);

  const load = useCallback(async () => {
    const t = now();
    const [sessions, subjects] = await Promise.all([listSessions(0, t + 1), allSubjects()]);
    setData({ sessions, names: new Map(subjects.map((s) => [s.id, s.name])), at: t });
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const view = useMemo(() => {
    if (!data) return null;
    const { sessions, names, at } = data;
    const from = rangeFrom(range, at, sessions[0]?.startedAt ?? null);
    const inRange = sessions.filter((s) => s.startedAt >= from);
    const sums = heatmap(inRange, from, at);
    const shown = range === 'week' ? sums : averageHeatmap(sums, from, at);
    const subjects = bySubject(inRange);
    const top = subjects[0]?.seconds || 1;
    return {
      levels: heatLevels(shown),
      longest: dur(longest(inRange)),
      total: dur(total(inRange)),
      bars: subjects.map((r) => ({
        key: r.subjectId === null ? 'others' : String(r.subjectId),
        name: r.subjectId === null ? copy.stats.others : names.get(r.subjectId) ?? '',
        value: dur(r.seconds),
        share: r.seconds / top,
      })),
      stacks: sessions.filter((s) => s.outcome === 'completed').length,
      shelf: shelfDays(inRange, from, at),
      weak: weakHour(sums),
    };
  }, [data, range]);

  const totalLabel = range === 'week' ? copy.stats.totalWeek : range === 'month' ? copy.stats.totalMonth : copy.stats.totalAll;

  return (
    <Screen>
      <BackHeader title={copy.stats.title} />
      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingTop: 14, paddingHorizontal: 20, paddingBottom: peekH, gap: 12 }}>
          <Segmented<Range> height={36} textV="chip" value={range} onChange={setRange} options={[
            { key: 'week', label: copy.stats.week },
            { key: 'month', label: copy.stats.month },
            { key: 'all', label: copy.stats.all },
          ]} />
          {view ? (
            <>
              <Card gap={10} style={{ paddingHorizontal: 14 }}>
                <T v="row">{copy.stats.when}</T>
                <Heatmap levels={view.levels} />
              </Card>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Card compact gap={2} style={{ flex: 1 }}>
                  <T v="label" color="inkMuted">{copy.stats.longest}</T>
                  <T v="stat">{view.longest}</T>
                </Card>
                <Card compact gap={2} style={{ flex: 1 }}>
                  <T v="label" color="inkMuted">{totalLabel}</T>
                  <T v="stat">{view.total}</T>
                </Card>
              </View>
              {/* streak (Phase 7): two more compact info cards, the same for every range */}
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Card compact gap={2} style={{ flex: 1 }}>
                  <T v="label" color="inkMuted">{copy.stats.streak}</T>
                  <T v="stat">{fill(streak === 1 ? copy.units.day : copy.units.days, { n: streak })}</T>
                </Card>
                <Card compact gap={2} style={{ flex: 1 }}>
                  <T v="label" color="inkMuted">{copy.stats.freezes}</T>
                  <T v="stat">{fill(copy.stats.freezesFmt, { n: freezes, max: FREEZE_MAX })}</T>
                </Card>
              </View>
              {view.bars.length ? (
                <Card gap={12}>
                  <T v="row">{copy.stats.bySubject}</T>
                  <SubjectBars bars={view.bars} />
                </Card>
              ) : null}
              <Card gap={12} style={{
                marginRight: -20, borderRightWidth: 0, borderTopRightRadius: 0, borderBottomRightRadius: 0,
                paddingLeft: 16, paddingRight: 0, overflow: 'hidden',
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingRight: 20 }}>
                  <T v="row">{copy.stats.shelf}</T>
                  <T v="label" color="inkMuted">{fill(copy.stats.stacksSoFar, { n: view.stacks })}</T>
                </View>
                <ShelfRow days={view.shelf} />
              </Card>
            </>
          ) : null}
        </ScrollView>
        {view ? (
          <Peek line={view.weak ? fill(copy.stats.peek, { time: view.weak }) : copy.stats.empty} onLayout={setPeekH} />
        ) : null}
      </View>
    </Screen>
  );
}
