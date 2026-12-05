// Speech card (DESIGN §10.8, mockup O1/O3/O4). Teal only: bg face, 2 line, radius 18, padding 18/22, card shadow,
// centred text. Optional tail: a 16 square rotated 45°, bordered on its two outer sides, at top −10, pointing at Clio.
// O3 puts controls inside (children) with padding 20/18/18 and gap 14 (`form`).
import { ReactNode } from 'react';
import { View } from 'react-native';
import { border, light, radius, shadow, TypeVariant } from '../theme';
import { T } from './T';

type Props = {
  title?: string;
  sub?: string;
  subV?: TypeVariant;     // O1 onbSub; O3/O4 cardSub (mockup)
  gap?: number;           // between title and sub: O1 6, O4 8 (mockup)
  tail?: boolean;
  form?: boolean;         // O3: padding 20/18/18, gap 14 between the text block and the controls
  children?: ReactNode;
};

const TAIL = 16;

export function SpeechCard({ title, sub, subV = 'cardSub', gap = 6, tail, form, children }: Props) {
  const text = title || sub ? (
    <View style={{ gap }}>
      {title ? <T v="h1card" center fixed>{title}</T> : null}
      {sub ? <T v={subV} color="inkSoft" center fixed>{sub}</T> : null}
    </View>
  ) : null;
  return (
    <View style={{
      alignSelf: 'stretch', backgroundColor: light.bg, borderWidth: border, borderColor: light.line,
      borderRadius: radius.lg, boxShadow: shadow.card,
      ...(form ? { paddingTop: 20, paddingHorizontal: 18, paddingBottom: 18, gap: 14 } : { paddingVertical: 18, paddingHorizontal: 22 }),
    }}>
      {tail ? (
        <View pointerEvents="none" style={{
          position: 'absolute', top: -10, left: '50%', marginLeft: -9, width: TAIL, height: TAIL,
          backgroundColor: light.bg, borderTopWidth: border, borderLeftWidth: border, borderColor: light.line,
          borderTopLeftRadius: 4, transform: [{ rotate: '45deg' }],
        }} />
      ) : null}
      {text}
      {children}
    </View>
  );
}
