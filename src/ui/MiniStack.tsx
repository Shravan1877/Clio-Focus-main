// S1 mini stack (DESIGN §10.22, mockup S1): one mini book per completed round, h10, radius 3, widths 34–44,
// `bookFace`, 2 `bookBorder`, 3 `bookEdge` bottom, stacked with no gap, each nudged by its offset.
import { View } from 'react-native';
import { MINI_BOOK } from '../config';
import { miniBook } from '../core/books';
import { border, edge, radius, usePalette } from '../theme';

export function MiniStack({ count, day }: { count: number; day: number }) {
  const palette = usePalette();
  return (
    <View style={{ alignItems: 'center' }}>
      {Array.from({ length: count }, (_, j) => {
        const b = miniBook(day, j);
        return (
          <View key={j} style={{
            width: b.w, height: MINI_BOOK.h, transform: [{ translateX: b.x }], borderRadius: radius.mini,
            backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
            borderBottomWidth: edge.small, borderBottomColor: palette.bookEdge,
          }} />
        );
      })}
    </View>
  );
}
