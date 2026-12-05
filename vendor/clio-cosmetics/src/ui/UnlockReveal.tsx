// The unlock reveal (CLAUDE.md 10.2): Clio wearing the new item, the app's title and
// description, and "Equip" / "Later". Plays once per new grant, one after another.
// This is the moment people screen-record: it should look good, but slow and calm.
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { getLottie, getSvg, useArtVersion } from '../assets/art';
import type { CatalogItem } from '../catalog/types';
import { Clio } from '../render/Clio';
import { cosmetics, useCosmeticsState } from '../runtime/phone';
import type { PendingReveal } from '../unlock/unlock';
import { display, RADIUS, RARITY_LABEL, usePalette } from '../theme';
import { Button } from './Button';

const artReady = (item: CatalogItem) => (item.format === 'svg' ? getSvg(item.file) !== null : getLottie(item.file) !== null);

/** The next reveal to play: the oldest whose item is known and whose art is on the phone. */
export function useNextReveal(): { reveal: PendingReveal; item: CatalogItem } | null {
  useArtVersion();
  const state = useCosmeticsState();
  for (const reveal of state.reveals) {
    const item = state.catalog.byId.get(reveal.cosmeticId);
    if (item && artReady(item)) return { reveal, item };
  }
  return null;
}

export function UnlockReveal() {
  const next = useNextReveal();
  return (
    <Modal visible={next !== null} transparent animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      {next ? <RevealCard key={next.reveal.grantId} reveal={next.reveal} item={next.item} /> : null}
    </Modal>
  );
}

function RevealCard({ reveal, item }: { reveal: PendingReveal; item: CatalogItem }) {
  const p = usePalette();
  const state = useCosmeticsState();
  const { width } = useWindowDimensions();
  const [busy, setBusy] = useState(false);

  // A slow rise and fade, like a notebook page settling.
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [shown]);
  const enter = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateY: (1 - shown.value) * 16 }] }));

  const finish = async (wear: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      if (wear) await cosmetics.equip(item.slot, item.id);
    } catch (e) {
      console.warn(`clio-cosmetics: ${(e as Error).message}`);
    }
    await cosmetics.markRevealShown(reveal.grantId).catch(() => {});
  };

  const preview = { ...state.loadout, [item.slot]: item.id };
  const clioSize = Math.min(width - 96, 260);

  return (
    <View style={[styles.backdrop, { backgroundColor: p.overlay }]}>
      <Animated.View style={[styles.card, { backgroundColor: p.background, borderColor: p.border }, enter]} testID="unlock-reveal">
        <Text style={[styles.kicker, { color: p.teal }]}>New for Clio · {RARITY_LABEL[item.rarity]}</Text>
        <View style={[styles.stage, { backgroundColor: p.card, borderColor: p.border }]}>
          <Clio size={clioSize} loadout={preview} />
        </View>
        <Text style={[styles.title, display, { color: p.text }]}>{reveal.title ?? item.name}</Text>
        {reveal.description ? <Text style={[styles.description, { color: p.muted }]}>{reveal.description}</Text> : null}
        <Text style={[styles.itemName, { color: p.text }]}>{item.name}</Text>
        <View style={styles.buttons}>
          <Button label="Later" kind="secondary" onPress={() => finish(false)} disabled={busy} testID="reveal-later" />
          <Button label="Equip" onPress={() => finish(true)} disabled={busy} testID="reveal-equip" />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 420, borderRadius: RADIUS.card, borderWidth: 1.5, padding: 22, alignItems: 'center' },
  kicker: { fontSize: 13, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 14 },
  stage: { borderRadius: RADIUS.card, borderWidth: 1.5, overflow: 'hidden', marginBottom: 18 },
  title: { fontSize: 26, textAlign: 'center' },
  description: { fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 21 },
  itemName: { fontSize: 14, fontWeight: '700', marginTop: 12 },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 20 },
});
