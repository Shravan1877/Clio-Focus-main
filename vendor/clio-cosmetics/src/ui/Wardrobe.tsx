// <Wardrobe onClose /> (CLAUDE.md 10.1): big Clio on top, a tab per slot, tap an owned
// item to wear it and tap again to take it off (background always keeps one). Locked items
// show too, as silhouettes with their goal: show the prize first.
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SLOTS, type CatalogItem, type Slot } from '../catalog/types';
import { Clio } from '../render/Clio';
import { cosmetics, useCosmeticsState } from '../runtime/phone';
import { display, RADIUS, SHADOW_OFFSET, usePalette, type Palette } from '../theme';
import { ItemThumb } from './ItemThumb';

/** What the app tells the wardrobe about a locked item's goal, keyed by its achievement key. */
export interface Goal {
  /** e.g. "Focus 7 days in a row". */
  text: string;
  /** Progress so far, e.g. 4 of 7. Leave out if the goal has no steps. */
  current?: number;
  target?: number;
}

export interface WardrobeProps {
  onClose: () => void;
  /** Optional goal text and progress for locked items, by achievement key. */
  goals?: Record<string, Goal>;
}

const TAB_LABEL: Record<Slot, string> = {
  headwear: 'Headwear',
  outfit: 'Outfit',
  prop: 'Prop',
  pet: 'Pet',
  background: 'Background',
};
const APP_NAME: Record<string, string> = { cliocus: 'Cliocus', chat: 'Clio chat' };
const COLUMNS = 3;

export function Wardrobe({ onClose, goals }: WardrobeProps) {
  const p = usePalette();
  const state = useCosmeticsState();
  const { width } = useWindowDimensions();
  const [slot, setSlot] = useState<Slot>('headwear');
  const items = useMemo(() => state.catalog.bySlot.get(slot) ?? [], [state.catalog, slot]);

  // Fetch the art for this tab (owned and locked), so silhouettes show real shapes.
  useEffect(() => {
    if (state.ready) cosmetics.fetchArtFor(items).catch(() => {});
  }, [items, state.ready]);

  const clioSize = Math.min(width - 48, 300);
  const tile = (width - 32 - (COLUMNS - 1) * 12) / COLUMNS;

  // Owned first, then locked; each in catalog order.
  const sorted = useMemo(
    () => [...items.filter((i) => state.ownedIds.has(i.id)), ...items.filter((i) => !state.ownedIds.has(i.id))],
    [items, state.ownedIds],
  );

  const onTap = (item: CatalogItem) => {
    if (!state.ownedIds.has(item.id)) return;
    const wearing = state.loadout[item.slot] === item.id;
    if (wearing && item.slot === 'background') return; // Clio always has a background
    cosmetics.equip(item.slot, wearing ? null : item.id).catch((e: Error) => console.warn(`clio-cosmetics: ${e.message}`));
  };

  const header = (
    <View>
      <View style={styles.titleRow}>
        <Text style={[styles.title, display, { color: p.text }]}>Wardrobe</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close wardrobe" hitSlop={12} style={[styles.close, { backgroundColor: p.card, borderColor: p.border }]}>
          <Text style={[display, { color: p.text, fontSize: 18 }]}>✕</Text>
        </Pressable>
      </View>

      <View style={[styles.stage, { backgroundColor: p.card, borderColor: p.border }]}>
        <Clio size={clioSize} />
      </View>

      <View style={styles.tabs} accessibilityRole="tablist">
        {SLOTS.map((s) => {
          const on = s === slot;
          const all = state.catalog.bySlot.get(s) ?? [];
          const owned = all.filter((i) => state.ownedIds.has(i.id)).length;
          return (
            <Pressable
              key={s}
              onPress={() => setSlot(s)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={[styles.tab, { backgroundColor: on ? p.teal : p.card, borderColor: on ? p.tealShadow : p.border }]}
            >
              <Text style={[styles.tabText, { color: on ? p.onAccent : p.text }]}>{TAB_LABEL[s]}</Text>
              <Text style={[styles.tabCount, { color: on ? p.onAccent : p.muted }]}>
                {owned}/{all.length}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: p.background }]}>
      <FlatList
        data={sorted}
        key={slot}
        keyExtractor={(i) => i.id}
        numColumns={COLUMNS}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.columns}
        renderItem={({ item }) => (
          <Tile
            item={item}
            size={tile}
            owned={state.ownedIds.has(item.id)}
            wearing={state.loadout[item.slot] === item.id}
            goal={item.unlock ? goals?.[item.unlock] : undefined}
            palette={p}
            onPress={() => onTap(item)}
          />
        )}
      />
    </View>
  );
}

function Tile(props: {
  item: CatalogItem;
  size: number;
  owned: boolean;
  wearing: boolean;
  goal?: Goal;
  palette: Palette;
  onPress: () => void;
}) {
  const { item, size, owned, wearing, goal, palette: p, onPress } = props;
  const progress = goal?.target ? Math.max(0, Math.min(1, (goal.current ?? 0) / goal.target)) : null;
  const lockedText = goal?.text ?? `Earn it in ${APP_NAME[item.app] ?? 'a Clio app'}`;

  return (
    <Pressable
      onPress={onPress}
      disabled={!owned}
      testID={`tile-${item.id}`}
      accessibilityRole="button"
      accessibilityState={{ selected: wearing, disabled: !owned }}
      accessibilityLabel={owned ? `${item.name}${wearing ? ', wearing' : ''}` : `${item.name}, locked. ${lockedText}`}
      style={{ width: size }}
    >
      <View
        style={[
          styles.tile,
          {
            backgroundColor: p.card,
            borderColor: wearing ? p.teal : p.border,
            borderWidth: wearing ? 3 : 1.5,
          },
        ]}
      >
        <ItemThumb item={item} locked={!owned} size={size - 24} />
        {wearing ? (
          <View style={[styles.badge, { backgroundColor: p.teal }]}>
            <Text style={[display, { color: p.onAccent, fontSize: 13 }]}>✓</Text>
          </View>
        ) : null}
        {!owned ? (
          <View style={[styles.badge, { backgroundColor: p.locked }]}>
            <Text style={{ fontSize: 11 }}>🔒</Text>
          </View>
        ) : null}
      </View>
      <Text numberOfLines={1} style={[styles.name, { color: owned ? p.text : p.muted }]}>
        {item.name}
      </Text>
      {!owned ? (
        <>
          <Text numberOfLines={2} style={[styles.goal, { color: p.muted }]}>
            {lockedText}
          </Text>
          {progress !== null ? (
            <View style={[styles.bar, { backgroundColor: p.border }]}>
              <View style={[styles.barFill, { width: `${progress * 100}%`, backgroundColor: p.orange }]} />
            </View>
          ) : null}
          {progress !== null ? (
            <Text style={[styles.goal, { color: p.muted }]}>
              {goal!.current ?? 0} of {goal!.target}
            </Text>
          ) : null}
        </>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 16, paddingBottom: 40 },
  columns: { gap: 12, marginBottom: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 30 },
  close: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  stage: { alignSelf: 'center', borderRadius: RADIUS.card, borderWidth: 1.5, overflow: 'hidden', marginBottom: 16 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tab: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    marginBottom: SHADOW_OFFSET / 2,
  },
  tabText: { fontWeight: '700', fontSize: 14 },
  tabCount: { fontSize: 12 },
  tile: { borderRadius: RADIUS.tile, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  name: { marginTop: 6, fontSize: 13, fontWeight: '600' },
  goal: { fontSize: 11, marginTop: 2 },
  bar: { height: 6, borderRadius: 3, marginTop: 4, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
});
