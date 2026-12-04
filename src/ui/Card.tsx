// Info card (mockup T4): surface, 2 line, 4 line bottom edge, radius 18, padding 14/16.
import { ReactNode } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { border, edge, radius, usePalette } from '../theme';

export function Card({ children, gap = 4, compact, style }: {
  children: ReactNode; gap?: number; compact?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const palette = usePalette();
  return (
    <View style={[{
      backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line, borderBottomWidth: edge.button,
      borderRadius: radius.lg, paddingVertical: compact ? 12 : 14, paddingHorizontal: 16, gap,
    }, style]}>
      {children}
    </View>
  );
}
