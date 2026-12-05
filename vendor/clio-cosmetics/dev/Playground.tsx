// The playground: Clio in the middle, a row per slot to cycle through every item,
// a size switcher and a motion toggle. For checking that every item sits where it was placed in Figma.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Clio } from 'clio-cosmetics';
import { addArt } from '../src/assets/art';
import { getBundledCatalog, SLOTS, type Loadout, type Slot } from '../src/catalog';
import { BASE_SVG, LOTTIE_ART, SVG_ART } from './generated/devArt';

// The preview app shows every item, not only the bundled starter pack.
addArt({ svg: SVG_ART, lottie: LOTTIE_ART, base: BASE_SVG });

const SIZES = { S: 120, M: 220, L: 0 } as const; // L = as wide as the screen allows
type SizeName = keyof typeof SIZES;

export default function Playground() {
  const { catalog, bySlot } = getBundledCatalog();
  const { width } = useWindowDimensions();
  const [sizeName, setSizeName] = useState<SizeName>('L');
  const [loadout, setLoadout] = useState<Loadout>(catalog.default_loadout);
  const [motion, setMotion] = useState(true);
  const size = SIZES[sizeName] || Math.min(width - 32, 420);

  const cycle = (slot: Slot, step: number) => {
    const items = bySlot.get(slot) ?? [];
    // Every slot except background can be empty (index -1).
    const ids: (string | undefined)[] = slot === 'background' ? items.map((i) => i.id) : [undefined, ...items.map((i) => i.id)];
    const at = ids.indexOf(loadout[slot]);
    const next = ids[(at + step + ids.length) % ids.length];
    setLoadout((l) => ({ ...l, [slot]: next }));
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.stage}>
        <Clio size={size} loadout={loadout} still={!motion} />
      </View>

      <View style={styles.row}>
        {(Object.keys(SIZES) as SizeName[]).map((name) => (
          <Pressable key={name} onPress={() => setSizeName(name)} style={[styles.chip, sizeName === name && styles.chipOn]}>
            <Text style={[styles.chipText, sizeName === name && styles.chipTextOn]}>
              {name} {SIZES[name] || size}
            </Text>
          </Pressable>
        ))}
        <Pressable onPress={() => setMotion((m) => !m)} style={[styles.chip, motion && styles.chipOn]}>
          <Text style={[styles.chipText, motion && styles.chipTextOn]}>Motion {motion ? 'on' : 'off'}</Text>
        </Pressable>
      </View>

      {SLOTS.map((slot) => {
        const item = loadout[slot] ? getBundledCatalog().byId.get(loadout[slot]!) : undefined;
        const count = bySlot.get(slot)?.length ?? 0;
        const index = item ? (bySlot.get(slot) ?? []).indexOf(item) + 1 : 0;
        return (
          <View key={slot} style={styles.slotRow}>
            <Pressable onPress={() => cycle(slot, -1)} style={styles.arrow} hitSlop={8}>
              <Text style={styles.arrowText}>‹</Text>
            </Pressable>
            <View style={styles.slotInfo}>
              <Text style={styles.slotName}>
                {slot} {index}/{count}
              </Text>
              <Text style={styles.itemName} numberOfLines={1}>
                {item ? item.name : 'none'}
                {item && item.w == null ? ' (art missing)' : ''}
              </Text>
              {item && item.slot !== 'background' ? (
                <Text style={styles.meta}>
                  x {item.x}, y {item.y} · {item.w ?? '?'}×{item.h ?? '?'}
                  {item.back_file ? ` · back ${item.back_x ?? '?'}, ${item.back_y ?? '?'}` : ''}
                </Text>
              ) : null}
            </View>
            <Pressable onPress={() => cycle(slot, 1)} style={styles.arrow} hitSlop={8}>
              <Text style={styles.arrowText}>›</Text>
            </Pressable>
          </View>
        );
      })}

      <Pressable onPress={() => setLoadout(catalog.default_loadout)} style={[styles.chip, styles.reset]}>
        <Text style={styles.chipText}>Take everything off</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, alignItems: 'center', gap: 12 },
  stage: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#EDE6D6' },
  row: { flexDirection: 'row', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#EDE6D6' },
  chipOn: { backgroundColor: '#39AAAA' },
  chipText: { color: '#444', fontWeight: '600' },
  chipTextOn: { color: '#fff' },
  reset: { marginTop: 4 },
  slotRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', backgroundColor: '#FFFDF8', borderRadius: 14, padding: 8 },
  arrow: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F5821F', alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: '#fff', fontSize: 26, lineHeight: 28, fontWeight: '700' },
  slotInfo: { flex: 1, paddingHorizontal: 12 },
  slotName: { fontSize: 12, color: '#888', textTransform: 'uppercase' },
  itemName: { fontSize: 16, color: '#222', fontWeight: '600' },
  meta: { fontSize: 12, color: '#777' },
});
