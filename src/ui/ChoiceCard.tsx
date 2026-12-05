// Choice card (DESIGN §10.9, mockup O2). h120, radius 18, padding 14/16; icon tile top-left, title bottom-left.
// Default: bg face, 2 line, 5 line edge, teal tile. Selected: tint, 2 tint-border, 5 tint-edge, orange tile, check badge
// top-right 12 inset. Pressed: edge collapses, moves down 5. On teal every state adds the card shadow.
// Select: colours and tile crossfade 160; badge springPop from .6 with a fade. `shake` (a counter): refusal shake, 240.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { border, edge, light, motion, radius, shadow } from '../theme';
import { CheckBadge } from './CheckBadge';
import { IconTile } from './IconTile';
import type { IconComponent } from './icons';
import { T } from './T';

type Props = { title: string; icon: IconComponent; selected: boolean; onPress: () => void; shake?: number };

const H = 120;
const EDGE = edge.card;
const SHAKE = [0, -4, 4, -3, 3, 0];

export function ChoiceCard({ title, icon, selected, onPress, shake = 0 }: Props) {
  const reduceMotion = useReduceMotion();
  const sel = useRef(new Animated.Value(selected ? 1 : 0)).current;      // colours (JS driver)
  const tile = useRef(new Animated.Value(selected ? 1 : 0)).current;     // tile crossfade + badge (native)
  const badge = useRef(new Animated.Value(selected ? 1 : 0)).current;
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const to = selected ? 1 : 0;
    if (reduceMotion) { sel.setValue(to); tile.setValue(to); badge.setValue(to); return; }
    const ease = Easing.linear;
    Animated.timing(sel, { toValue: to, duration: motion.fast, easing: ease, useNativeDriver: false }).start();
    Animated.timing(tile, { toValue: to, duration: motion.fast, easing: ease, useNativeDriver: true }).start();
    if (selected) Animated.spring(badge, { toValue: 1, ...motion.springPop, useNativeDriver: true }).start();
    else Animated.timing(badge, { toValue: 0, duration: motion.fast, useNativeDriver: true }).start();
  }, [selected, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!shake || reduceMotion) return;
    x.setValue(0);
    Animated.sequence(SHAKE.slice(1).map((v) =>
      Animated.timing(x, { toValue: v, duration: 240 / (SHAKE.length - 1), easing: Easing.linear, useNativeDriver: true }),
    )).start();
  }, [shake]); // eslint-disable-line react-hooks/exhaustive-deps

  const c = (a: string, b: string) => sel.interpolate({ inputRange: [0, 1], outputRange: [a, b] });

  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: x }] }}>
      <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: selected }}
        accessibilityLabel={title} style={{ height: H }}>
        {({ pressed }) => (
          <Animated.View style={{
            height: pressed ? H - EDGE : H, marginTop: pressed ? EDGE : 0, borderRadius: radius.lg,
            paddingVertical: 14, paddingHorizontal: 16, justifyContent: 'space-between',
            borderWidth: border, borderBottomWidth: pressed ? border : EDGE,
            backgroundColor: c(light.bg, light.tint), borderColor: c(light.line, light.tintBorder),
            borderBottomColor: c(light.line, light.tintEdge), boxShadow: shadow.card,
          }}>
            <View style={{ width: 44, height: 44 }}>
              <IconTile icon={icon} fixed />
              <Animated.View style={{ position: 'absolute', top: 0, left: 0, opacity: tile }}>
                <IconTile icon={icon} tone="orange" fixed />
              </Animated.View>
            </View>
            <T v="choice" fixed>{title}</T>
            <Animated.View pointerEvents="none" style={{
              position: 'absolute', top: 12, right: 12, opacity: badge,
              transform: [{ scale: badge.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
            }}>
              <CheckBadge fixed />
            </Animated.View>
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
}
