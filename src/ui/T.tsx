import { ReactNode } from 'react';
import { Text } from 'react-native';
import { ColorKey, light, type, TypeVariant, usePalette } from '../theme';

type Props = {
  v: TypeVariant;
  color?: ColorKey;
  center?: boolean;
  numberOfLines?: number;
  fixed?: boolean;   // brand teal screens: always the paper value of every token (DESIGN §4.1)
  children: ReactNode;
};

export function T({ v, color = 'ink', center, numberOfLines, fixed, children }: Props) {
  const themed = usePalette();
  const palette = fixed ? light : themed;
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
