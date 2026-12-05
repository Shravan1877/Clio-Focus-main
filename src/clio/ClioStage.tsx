// ClioStage (DESIGN §12.3): every Lottie Clio renders inside one. It adds the hover, the shadow
// (oval on teal, contact on paper/night), the teal glow, optional motion lines, and 120 ms mood crossfades.
// The stage's box is Clio's canvas (width × width·ratio); glow, shadow and lines overflow it.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, Easing, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Defs, Ellipse, Circle, Path, RadialGradient, Stop } from 'react-native-svg';
import { brand, HoverTier, hover, motion, shadow, usePalette } from '../theme';
import { ClioAnim, Pose } from './ClioAnim';
import { clio, Mood } from './registry';
import { useReduceMotion } from './useReduceMotion';

export const FEET_Y = 0.91; // feet line, as a share of canvas height (§3.4)
// distance from the bottom of the canvas up to Clio's feet: place the stage `feetInset` below the surface
export const feetInset = (width: number, mood: Mood = 'neutral') => width * clio[mood].ratio * (1 - FEET_Y);

type Props = {
  mood: Mood;
  width: number;
  tier: HoverTier;
  surface?: 'paper' | 'teal';
  intro?: boolean;          // play the mood's `in` when it appears
  pose?: Pose;              // excited: lean on the stack (T3)
  hopKey?: number;          // change it to hop (focused, new book)
  hold?: boolean;           // the parent is moving Clio: settle the hover
  glow?: number;            // teal: glow diameter
  motionLines?: number;     // teal: top of the motion lines as a share of canvas height (O1 .40, O4 .36)
  decorative?: boolean;     // repeats get no accessibility label
  style?: StyleProp<ViewStyle>;
};

const ND = { useNativeDriver: true } as const;
const COS = Array.from({ length: 17 }, (_, i) => i / 16);
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export function ClioStage({
  mood, width, tier, surface = 'paper', intro = false, pose = 'stand', hopKey = 0, hold = false,
  glow, motionLines, decorative, style,
}: Props) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const height = width * clio[mood].ratio;
  const t = hover[tier];

  // ---- app inactive: pause the clock and the Lottie (§12.3.6)
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);

  // ---- hover clock: phase is integrated, so a tier change never makes Clio jump (§12.3.3)
  const phase = useRef(new Animated.Value(0)).current;
  const phase2 = useRef(new Animated.Value(0)).current;
  const amp = useRef(new Animated.Value(0)).current;
  const tiltAmp = useRef(new Animated.Value(0)).current;
  const hopY = useRef(new Animated.Value(0)).current;

  const runLoop = (v: Animated.Value, period: number) => {
    v.stopAnimation((from) => {
      Animated.timing(v, { toValue: 1, duration: Math.max(0, (1 - from) * period), easing: Easing.linear, ...ND })
        .start(({ finished }) => {
          if (!finished) return;
          v.setValue(0);
          Animated.loop(Animated.timing(v, { toValue: 1, duration: period, easing: Easing.linear, ...ND })).start();
        });
    });
  };

  const still = reduceMotion || !active;
  useEffect(() => {
    if (still) { phase.stopAnimation(); phase2.stopAnimation(); return; }
    runLoop(phase, t.period);
    runLoop(phase2, t.period * 2);
  }, [still, t.period]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { phase.stopAnimation(); phase2.stopAnimation(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- amplitude: eases in over 800 ms on first appearance, then 400 ms; 0 during one-shots and moves (§12.3.5)
  const [oneShot, setOneShot] = useState<'hop' | 'other' | null>(null);
  const first = useRef(true);
  const target = reduceMotion || hold || oneShot ? 0 : t.rise;
  useEffect(() => {
    const duration = first.current ? 800 : oneShot === 'hop' ? 0 : 400;
    first.current = false;
    Animated.timing(amp, { toValue: target, duration, easing: ease(motion.easeInOut), ...ND }).start();
    Animated.timing(tiltAmp, { toValue: reduceMotion ? 0 : t.tilt, duration: 400, easing: ease(motion.easeInOut), ...ND }).start();
  }, [target, t.tilt, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const lift = useMemo(() => Animated.multiply(amp, phase.interpolate({
    inputRange: COS, outputRange: COS.map((p) => 0.5 - 0.5 * Math.cos(2 * Math.PI * p)),
  })), [amp, phase]);
  const tiltDeg = useMemo(() => Animated.multiply(tiltAmp, phase2.interpolate({
    inputRange: COS, outputRange: COS.map((p) => Math.sin(2 * Math.PI * p)),
  })).interpolate({ inputRange: [-10, 10], outputRange: ['-10deg', '10deg'] }), [tiltAmp, phase2]);
  const clioY = useMemo(() => Animated.add(Animated.multiply(lift, -1), hopY), [lift, hopY]);
  // made once: new nodes on every render would be re-attached to the native driver each time
  const { shadowScale, shadowOpacity, glowScale, linesY } = useMemo(() => ({
    shadowScale: lift.interpolate({ inputRange: [0, 10], outputRange: [1, 0.8] }),
    shadowOpacity: lift.interpolate({ inputRange: [0, 10], outputRange: [1, 0.65] }),
    glowScale: lift.interpolate({ inputRange: [0, 10], outputRange: [1, 1.04] }),
    linesY: Animated.multiply(lift, -0.6),
  }), [lift]);

  // ---- hop arc: up 14 and back down over hop_air (the parent moves Clio to the new top)
  const onHopAir = (ms: number) => {
    Animated.sequence([
      Animated.timing(hopY, { toValue: -14, duration: ms / 2, easing: ease(motion.easeOut), ...ND }),
      Animated.timing(hopY, { toValue: 0, duration: ms / 2, easing: ease(motion.easeIn), ...ND }),
    ]).start();
  };

  // ---- mood crossfade, 120 ms, both inside this stage so the hover never breaks (§13.6)
  const [layers, setLayers] = useState([{ mood, key: 0 }]);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (layers[layers.length - 1].mood === mood) return;
    const key = layers[layers.length - 1].key + 1;
    setLayers((l) => [l[l.length - 1], { mood, key }]);
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: reduceMotion ? 0 : 120, ...ND })
      .start(() => setLayers((l) => l.slice(-1)));
  }, [mood]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- motion lines: opacity 1 → .6 → 1 every 2.4 s, fade in after Clio lands (§12.5)
  const linesOpacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (motionLines === undefined) return;
    if (reduceMotion) { linesOpacity.setValue(1); return; }
    const pulse = Animated.loop(Animated.sequence([
      Animated.timing(linesOpacity, { toValue: 0.6, duration: 1200, easing: ease(motion.easeInOut), ...ND }),
      Animated.timing(linesOpacity, { toValue: 1, duration: 1200, easing: ease(motion.easeInOut), ...ND }),
    ]));
    Animated.sequence([Animated.delay(360), Animated.timing(linesOpacity, { toValue: 1, duration: motion.base, ...ND })])
      .start(({ finished }) => finished && pulse.start());
    return () => { pulse.stop(); linesOpacity.stopAnimation(); };
  }, [motionLines, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const teal = surface === 'teal';
  const shadowW = width * (teal ? 0.6 : 0.45);
  const shadowH = teal ? 16 : 6;
  const shadowTop = teal ? height + 14 : height * FEET_Y - shadowH / 2;
  const shadowColor = teal ? brand.oval : palette.contactShadow;

  return (
    <View style={[{ width, height }, style]} pointerEvents="box-none">
      {teal && glow ? (
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', width: glow, height: glow, left: (width - glow) / 2, top: (height - glow) / 2,
          transform: [{ scale: glowScale }],
        }}>
          <Svg width={glow} height={glow}>
            <Defs>
              <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={brand.tealGlow} />
                <Stop offset="0.45" stopColor={brand.glowMid} />
                <Stop offset="1" stopColor={brand.tealGlow} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={glow / 2} cy={glow / 2} r={glow / 2} fill="url(#glow)" />
          </Svg>
        </Animated.View>
      ) : null}

      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: (width - shadowW) / 2, top: shadowTop, width: shadowW, height: shadowH,
        opacity: shadowOpacity, transform: [{ scale: shadowScale }],
      }}>
        <Svg width={shadowW} height={shadowH}>
          <Defs>
            <RadialGradient id="shadow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={shadowColor} />
              <Stop offset={teal ? '0.55' : '0.6'} stopColor={shadowColor} />
              <Stop offset="1" stopColor={shadowColor} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={shadowW / 2} cy={shadowH / 2} rx={shadowW / 2} ry={shadowH / 2} fill="url(#shadow)" />
        </Svg>
      </Animated.View>

      {teal && motionLines !== undefined ? (
        <>
          <MotionLines left={-40 - 28} top={height * motionLines} opacity={linesOpacity} y={linesY} mirror />
          <MotionLines left={width + 40} top={height * motionLines} opacity={linesOpacity} y={linesY} />
        </>
      ) : null}

      <Animated.View
        accessible={!decorative}
        accessibilityRole="image"
        accessibilityLabel={decorative ? undefined : `clio, ${mood}`}
        style={{
          width, height,
          transform: [{ translateY: clioY }, { rotate: tiltDeg }],
          filter: teal ? shadow.clioDrop : undefined,
        }}
      >
        {layers.map((l, i) => (
          <Animated.View
            key={l.key}
            style={{
              position: 'absolute', left: 0, top: 0,
              opacity: layers.length === 1 ? 1 : i === layers.length - 1 ? fade : Animated.subtract(1, fade),
            }}
          >
            <ClioAnim
              mood={l.mood}
              width={width}
              intro={intro}
              pose={pose}
              hopKey={hopKey}
              paused={!active}
              reduceMotion={reduceMotion}
              onOneShot={i === layers.length - 1 ? setOneShot : () => {}}
              onHopAir={onHopAir}
            />
          </Animated.View>
        ))}
      </Animated.View>
    </View>
  );
}

// Two concentric arcs in a 28 × 40 box, 3.5 stroke, round caps (§10.27). Not interactive, hidden from a11y.
function MotionLines({ left, top, opacity, y, mirror }: {
  left: number; top: number; opacity: Animated.Value; y: Animated.AnimatedMultiplication; mirror?: boolean;
}) {
  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ position: 'absolute', left, top, width: 28, height: 40, opacity,
               transform: [{ translateY: y }, { scaleX: mirror ? -1 : 1 }] }}
    >
      <Svg width={28} height={40} viewBox="0 0 28 40">
        <Path d="M5 10 Q13 20 5 30" stroke={brand.decoLine} strokeWidth={3.5} strokeLinecap="round" fill="none" />
        <Path d="M13 3 Q27 20 13 37" stroke={brand.decoLine} strokeWidth={3.5} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}
