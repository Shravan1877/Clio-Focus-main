// Icon tile (DESIGN §10.14, mockup T7): 44×44, radius 14, teal-500 face + 3 teal-700 bottom edge;
// tone "orange" → orange-500 / orange-700 (Clio things, selected choice cards). Icon 22 at stroke 2.4, on-accent.
import { View } from 'react-native';
import { edge, radius, usePalette } from '../theme';
import type { IconComponent } from './icons';

export function IconTile({ icon: I, tone = 'teal', fixed }: { icon: IconComponent; tone?: 'teal' | 'orange'; fixed?: boolean }) {
  const palette = usePalette(fixed ? 'light' : undefined);
  const orange = tone === 'orange';
  return (
    <View style={{
      width: 44, height: 44, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center',
      backgroundColor: orange ? palette.orange500 : palette.teal500,
      borderBottomWidth: edge.small, borderBottomColor: orange ? palette.orange700 : palette.teal700,
    }}>
      <I size={22} color={palette.onAccent} stroke={2.4} />
    </View>
  );
}
