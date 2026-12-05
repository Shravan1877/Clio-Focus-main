// Opens the wardrobe the way a real app would: a button, then <Wardrobe /> full screen.
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Clio, Wardrobe, type Goal } from 'clio-cosmetics';

/** Example goals, as Cliocus would pass them (text and progress come from the app). */
export const DEMO_GOALS: Record<string, Goal> = {
  cliocus_streak_7: { text: 'Focus 7 days in a row', current: 4, target: 7 },
  cliocus_sessions_10: { text: 'Finish 10 focus sessions', current: 6, target: 10 },
  cliocus_hours_1: { text: 'Focus for 1 hour in total', current: 35, target: 60 },
  cliocus_first_freeze: { text: 'Use your first streak freeze' },
};

export default function WardrobeScreen() {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <Clio size={220} />
      <Pressable onPress={() => setOpen(true)} style={styles.btn} testID="open-wardrobe">
        <Text style={styles.btnText}>Open wardrobe</Text>
      </Pressable>
      <Text style={styles.hint}>Fire achievements in the Achievements tab: each new item plays its reveal over any screen.</Text>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, paddingTop: 36 }}>
          <Wardrobe onClose={() => setOpen(false)} goals={DEMO_GOALS} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', padding: 24, gap: 16 },
  btn: { backgroundColor: '#F5821F', borderRadius: 24, paddingVertical: 12, paddingHorizontal: 24 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  hint: { color: '#777', textAlign: 'center' },
});
