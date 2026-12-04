// The Lottie player for one mood. Only ClioStage mounts it (DESIGN §3.5: every Lottie Clio hovers).
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import LottieView from 'lottie-react-native';
import type { AnimationObject } from 'lottie-react-native';
import { HOP_AIR_FALLBACK_MS } from '../config';
import { clio, Mood } from './registry';
import { SegmentName, segmentMs } from './segments';

export type Pose = 'stand' | 'lean';

type Props = {
  mood: Mood;
  width: number;
  intro: boolean;                       // play `in` first, if the file has it
  pose: Pose;
  hopKey: number;                       // a change starts a hop
  paused: boolean;                      // app inactive
  reduceMotion: boolean;
  onOneShot: (kind: 'hop' | 'other' | null) => void; // ClioStage holds the hover during one-shots
  onHopAir: (ms: number) => void;       // ClioStage moves the canvas during hop_air
};

const ONE_SHOTS: SegmentName[] = ['in', 'out', 'hop_crouch', 'hop_air', 'hop_land', 'lean_in', 'lean_out'];
const HOPS: SegmentName[] = ['hop_crouch', 'hop_air', 'hop_land'];

export function ClioAnim({ mood, width, intro, pose, hopKey, paused, reduceMotion, onOneShot, onHopAir }: Props) {
  const { anim, segments, ratio } = clio[mood];
  const seg = segments.seg;
  const base = (p: Pose): SegmentName => (p === 'lean' && seg.lean_loop ? 'lean_loop' : 'loop');

  const ref = useRef<LottieView>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [cur, setCur] = useState<SegmentName>(() =>
    intro && seg.in ? 'in' : pose === 'lean' && seg.lean_in ? 'lean_in' : base(pose));
  const loops = useRef({ done: 0, target: 1 + Math.round(Math.random()) });

  // pose changes: lean_in / lean_out when the file has them
  const lastPose = useRef(pose);
  useEffect(() => {
    if (lastPose.current === pose) return;
    lastPose.current = pose;
    if (pose === 'lean') setCur(seg.lean_in ? 'lean_in' : base('lean'));
    else setCur(seg.lean_out ? 'lean_out' : 'loop');
  }, [pose]); // eslint-disable-line react-hooks/exhaustive-deps

  // hop: crouch → air → land, or a code-only hop when the file has no hop markers
  const lastHop = useRef(hopKey);
  useEffect(() => {
    if (lastHop.current === hopKey) return;
    lastHop.current = hopKey;
    if (reduceMotion) return;
    if (seg.hop_crouch && seg.hop_air && seg.hop_land) setCur('hop_crouch');
    else onHopAir(segmentMs(segments, 'hop_air') ?? HOP_AIR_FALLBACK_MS);
  }, [hopKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    onOneShot(ONE_SHOTS.includes(cur) ? (HOPS.includes(cur) ? 'hop' : 'other') : null);
    if (cur === 'hop_air') onHopAir(segmentMs(segments, 'hop_air')!);
  }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps

  // A loop with a loop_alt is chained by hand (1–2 loops, then one loop_alt); other loops loop natively.
  const nativeLoop = (cur === 'loop' && !seg.loop_alt) || cur === 'lean_loop';

  useEffect(() => {
    if (!loaded || failed || reduceMotion) return;
    const s = seg[cur] ?? seg.loop!;
    ref.current?.play(s[0], s[1]);
    if (paused) ref.current?.pause();
  }, [cur, loaded, failed, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loaded || failed || reduceMotion) return;
    if (paused) ref.current?.pause();
    else ref.current?.resume();
  }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFinish = (cancelled: boolean) => {
    if (cancelled) return;
    const next: Partial<Record<SegmentName, SegmentName>> = {
      in: base(pose), out: 'loop', lean_in: base('lean'), lean_out: 'loop',
      hop_crouch: 'hop_air', hop_air: 'hop_land', hop_land: base(pose), loop_alt: 'loop',
    };
    if (cur === 'loop') {
      const l = loops.current;
      l.done += 1;
      if (seg.loop_alt && l.done >= l.target) {
        loops.current = { done: 0, target: 1 + Math.round(Math.random()) };
        setCur('loop_alt');
      } else {
        const s = seg.loop!;
        ref.current?.play(s[0], s[1]);
      }
      return;
    }
    const n = next[cur];
    if (n) setCur(n);
  };

  const height = width * ratio;
  // No PNG fallback (Sravan, 5 Dec 2026): a file that fails to load leaves the canvas empty (logged on the Review list).
  if (failed) return <View style={{ width, height }} />;

  // Reduce motion: hold the first frame of the resting loop (one-shots jump to their end pose, which is that frame).
  const [ip, op] = segments.total;
  const still = (seg[base(pose)] ?? seg.loop!)[0];
  return (
    <LottieView
      ref={ref}
      source={anim as unknown as AnimationObject}
      autoPlay={false}
      loop={nativeLoop}
      progress={reduceMotion ? (still - ip) / (op - ip) : undefined}
      onAnimationFinish={onFinish}
      onAnimationLoaded={() => setLoaded(true)}
      onAnimationFailure={() => setFailed(true)}
      style={{ width, height }}
      resizeMode="contain"
    />
  );
}
