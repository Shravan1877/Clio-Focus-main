// S1 shelf row (DESIGN §10.25, mockup S1): a horizontal scroll, one column per day (48 wide, gap 16, bottoms
// aligned): MiniStack → 48×2 `line` shelf → day label (12/800 inkMuted), gap 6. Oldest left; opens scrolled so today
// sits at the right edge. Columns fade up, 30 ms stagger: only the last screenful staggers, older ones are just there.
import { useRef } from 'react';
import { ScrollView, ScrollViewInstance, View } from 'react-native';
import { SHELF_COL_W } from '../config';
import { copy } from '../copy';
import { usePalette } from '../theme';
import { FadeIn } from './FadeIn';
import { MiniStack } from './MiniStack';
import { T } from './T';

export interface ShelfDay { day: string; weekday: number; stacks: number }

const GAP = 16;
const STAGGER = 30;
const STAGGERED = 8;   // columns that fit the card on a 390-wide phone
const DAY_MS = 86_400_000;
const dayIndex = (day: string) => Math.round(Date.parse(day) / DAY_MS);

export function ShelfRow({ days }: { days: ShelfDay[] }) {
  const palette = usePalette();
  const ref = useRef<ScrollViewInstance>(null);
  const first = days.length - STAGGERED;
  return (
    <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false}
      onContentSizeChange={() => ref.current?.scrollToEnd({ animated: false })}
      contentContainerStyle={{ gap: GAP, alignItems: 'flex-end' }}>
      {days.map((d, i) => (
        <FadeIn key={d.day} delay={Math.max(0, i - first) * STAGGER} appear={i >= first}
          style={{ width: SHELF_COL_W, alignItems: 'center', gap: 6 }}>
          <MiniStack count={d.stacks} day={dayIndex(d.day)} />
          <View style={{ width: SHELF_COL_W, height: 2, backgroundColor: palette.line }} />
          <T v="shelfDay" color="inkMuted">{copy.days[d.weekday]}</T>
        </FadeIn>
      ))}
    </ScrollView>
  );
}
