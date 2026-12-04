import { ReactNode } from 'react';
import { Text } from 'react-native';
import { Palette, type, TypeVariant, usePalette } from '../theme';

type Props = {
  v: TypeVariant;
  color?: keyof Palette;
  center?: boolean;
  numberOfLines?: number;
  children: ReactNode;
};

export function T({ v, color = 'ink', center, numberOfLines, children }: Props) {
  const palette = usePalette();
  const [fontFamily, fontSize, lineHeight, letterSpacing] = type[v];
  return (
    <Text
      numberOfLines={numberOfLines}
      style={{ fontFamily, fontSize, lineHeight, letterSpacing, color: palette[color], textAlign: center ? 'center' : undefined }}
    >
      {children}
    </Text>
  );
}
