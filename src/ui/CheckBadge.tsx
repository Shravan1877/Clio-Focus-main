// Check badge (DESIGN §10.13, mockup O2): 26 circle, orange-500, 3 orange-700 edge, check 14 at stroke 3.4, on-accent.
import { View } from 'react-native';
import { edge, usePalette } from '../theme';
import { CheckIcon } from './icons';

export function CheckBadge({ fixed }: { fixed?: boolean }) {
  const palette = usePalette(fixed ? 'light' : undefined);
  return (
    <View style={{
      width: 26, height: 26, borderRadius: 13, backgroundColor: palette.orange500,
      borderBottomWidth: edge.small, borderBottomColor: palette.orange700, alignItems: 'center', justifyContent: 'center',
    }}>
      <CheckIcon size={14} color={palette.onAccent} stroke={3.4} />
    </View>
  );
}
