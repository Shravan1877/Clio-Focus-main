// Brand-teal screen (DESIGN §4.1, §10.27, §12.4): brand.tealBg in every theme, dark status bar content, and the
// bubble layer under all content. Bubbles: homes per screen (§12.4.2, x anchored to its edge, y scaled by
// height ÷ 844), a seeded drift loop (§12.4.3), entrances and glides to new homes (§12.4.4). Decoration only:
// no touches, hidden from accessibility. Reduce motion: still at home, no entrances (§12.4.7).
import { ReactNode, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleProp, useWindowDimensions, View, ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReduceMotion } from '../clio/useReduceMotion';
import { border, brand, motion } from '../theme';

export type BubbleSet = 'o1' | 'o2' | 'o3' | 'o4' | 'g2';
type Home = { side: 'L' | 'R'; x: number; edge: 'T' | 'B'; y: number; d: number };

const h = (side: 'L' | 'R', x: number, edge: 'T' | 'B', y: number, d: number): Home => ({ side, x, edge, y, d });
// DESIGN §12.4.2 (⌀ includes the ring). The goal editor reuses o2 and o3.
const HOMES: Record<BubbleSet, Home[]> = {
  o1: [h('L', 30, 'T', 96, 28), h('L', 66, 'T', 146, 15), h('R', 44, 'T', 84, 34), h('R', 22, 'T', 300, 18), h('L', 20, 'T', 330, 22)],
  o2: [h('L', 26, 'T', 150, 24), h('R', 34, 'T', 186, 16), h('L', 34, 'B', 170, 30), h('R', 40, 'B', 150, 20)],
  o3: [h('L', 40, 'T', 128, 26), h('L', 78, 'T', 212, 15), h('R', 48, 'T', 132, 20), h('R', 26, 'T', 196, 30)],
  o4: [h('L', 28, 'T', 150, 30), h('L', 62, 'T', 206, 16), h('R', 36, 'T', 140, 22), h('R', 24, 'T', 330, 26), h('L', 22, 'T', 352, 14)],
  g2: [h('L', 26, 'T', 84, 32), h('L', 64, 'T', 136, 16), h('R', 40, 'T', 76, 22), h('R', 18, 'T', 250, 28), h('L', 16, 'T', 270, 18)],
};
const SLOTS = 6;
const FRAME_H = 844;

// first appearance (§12.4.4): O1 starts 200 after the screen, 400 each, 80 stagger; G2's ambient set from 600
export type Entrance = { delay: number; stagger: number; duration: number };
export const ENTER_O1: Entrance = { delay: 200, stagger: 80, duration: 400 };
export const ENTER_G2: Entrance = { delay: 600, stagger: 80, duration: 400 };

const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

// seeded random per slot (mulberry32), so the layer looks the same every time
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const N = 24;
const INPUT = Array.from({ length: N + 1 }, (_, i) => i / N);
const wave = (f: (u: number) => number) => INPUT.map(f);
const TAU = Math.PI * 2;

function driftFor(slot: number) {
  const r = rng(0x9e37 + slot * 7919);
  const between = (a: number, b: number) => a + (b - a) * r();
  return {
    rise: between(12, 20), risePeriod: between(6000, 10000),
    sway: between(3, 5), swayPeriod: between(7000, 11000),
    breathPeriod: between(4000, 6000),
    p1: r(), p2: r(), p3: r(),
  };
}

function place(home: Home, w: number, hgt: number) {
  const top = (home.edge === 'T' ? home.y : FRAME_H - home.y - home.d) * (hgt / FRAME_H);
  const left = home.side === 'L' ? home.x : w - home.x - home.d;
  return { left, top, d: home.d };
}

function Bubble({ slot, home, entrance, order }: { slot: number; home: Home | null; entrance?: Entrance; order: number }) {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const at = home ? place(home, width, height) : null;
  // outer box: left, top, size (JS driver; glides between homes)
  const left = useRef(new Animated.Value(at?.left ?? 0)).current;
  const top = useRef(new Animated.Value(at?.top ?? 0)).current;
  const size = useRef(new Animated.Value(at?.d ?? 0)).current;
  // shown: scale .6 → 1 and fade (native)
  const shown = useRef(new Animated.Value(home && !entrance ? 1 : 0)).current;
  const was = useRef<Home | null>(null);
  const first = useRef(true);

  const drift = useMemo(() => driftFor(slot), [slot]);
  const riseClock = useRef(new Animated.Value(0)).current;
  const swayClock = useRef(new Animated.Value(0)).current;
  const breathClock = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) return;
    const loop = (v: Animated.Value, period: number) =>
      Animated.loop(Animated.timing(v, { toValue: 1, duration: period, easing: Easing.linear, useNativeDriver: true }));
    const loops = [loop(riseClock, drift.risePeriod), loop(swayClock, drift.swayPeriod), loop(breathClock, drift.breathPeriod)];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const prev = was.current;
    was.current = home;
    const isFirst = first.current;
    first.current = false;
    if (!at) {
      if (!prev) return;
      if (reduceMotion) { shown.setValue(0); return; }
      Animated.timing(shown, { toValue: 0, duration: 300, easing: ease(motion.easeIn), useNativeDriver: true }).start();
      return;
    }
    if (!prev || reduceMotion) {
      left.setValue(at.left); top.setValue(at.top); size.setValue(at.d);
      if (reduceMotion) { shown.setValue(1); return; }
      if (isFirst && !entrance) return;   // already shown
      const e = isFirst && entrance ? entrance : { delay: 0, stagger: 60, duration: 300 };
      shown.setValue(0);
      Animated.timing(shown, {
        toValue: 1, duration: e.duration, delay: e.delay + order * e.stagger, easing: ease(motion.easeOut), useNativeDriver: true,
      }).start();
      return;
    }
    const glide = (v: Animated.Value, to: number) =>
      Animated.timing(v, { toValue: to, duration: motion.slower, easing: ease(motion.easeInOut), useNativeDriver: false });
    Animated.parallel([glide(left, at.left), glide(top, at.top), glide(size, at.d)]).start();
    Animated.timing(shown, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [home, width, height, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const depth = (home?.d ?? 20) < 18 ? 0.7 : 1;
  const { rise, sway, p1, p2, p3 } = drift;
  const driftStyle = reduceMotion ? null : {
    opacity: breathClock.interpolate({ inputRange: INPUT, outputRange: wave((u) => 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(TAU * (u + p3)))) }),
    transform: [
      { translateY: riseClock.interpolate({ inputRange: INPUT, outputRange: wave((u) => -depth * rise * (0.5 - 0.5 * Math.cos(TAU * (u + p1)))) }) },
      { translateX: swayClock.interpolate({ inputRange: INPUT, outputRange: wave((u) => depth * sway * Math.sin(TAU * (u + p2))) }) },
      { scale: breathClock.interpolate({ inputRange: INPUT, outputRange: wave((u) => 1 + 0.03 * Math.sin(TAU * (u + p3 + 0.25))) }) },
    ],
  };

  return (
    <Animated.View style={{ position: 'absolute', left, top, width: size, height: size }}>
      <Animated.View style={{
        flex: 1, opacity: shown, transform: [{ scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
      }}>
        <Animated.View style={[{
          flex: 1, borderRadius: 999, backgroundColor: brand.decoFill, borderWidth: border, borderColor: brand.decoRing,
        }, driftStyle]} />
      </Animated.View>
    </Animated.View>
  );
}

export function Bubbles({ set, entrance }: { set: BubbleSet; entrance?: Entrance }) {
  const homes = HOMES[set];
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {Array.from({ length: SLOTS }, (_, i) => (
        <Bubble key={i} slot={i} home={homes[i] ?? null} entrance={entrance} order={i} />
      ))}
    </View>
  );
}

export function TealScreen({ bubbles, entrance, children, style }: {
  bubbles?: BubbleSet; entrance?: Entrance; children?: ReactNode; style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[{ flex: 1, backgroundColor: brand.tealBg }, style]}>
      <StatusBar style="dark" />
      {bubbles ? <Bubbles set={bubbles} entrance={entrance} /> : null}
      <View style={{ flex: 1, paddingTop: insets.top }}>{children}</View>
    </View>
  );
}
