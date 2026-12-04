import { ReactNode } from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import { brand, ColorKey, light, type, TypeVariant, usePalette } from '../theme';

type Props = {
  v: TypeVariant;
  color?: ColorKey;
  center?: boolean;
  numberOfLines?: number;
  fixed?: boolean;   // brand teal screens: always the paper value of every token (DESIGN §4.1)
  white?: boolean;   // display headings on brand teal only
  style?: StyleProp<TextStyle>;
  children: ReactNode;
};

// timer, hero and display don't scale with the system font size (DESIGN §6)
const FIXED_SIZE: TypeVariant[] = ['timer', 'hero', 'display'];

export function T({ v, color = 'ink', center, numberOfLines, fixed, white, style, children }: Props) {
  const themed = usePalette();
  const palette = fixed ? light : themed;
  const [fontFamily, fontSize, lineHeight, letterSpacing] = type[v];
  return (
    <Text
      numberOfLines={numberOfLines}
      allowFontScaling={!FIXED_SIZE.includes(v)}
      style={[{
        fontFamily, fontSize, lineHeight: lineHeight ?? undefined, letterSpacing,
        color: white ? brand.white : palette[color], textAlign: center ? 'center' : undefined,
      }, style]}
    >
      {children}
    </Text>
  );
}
