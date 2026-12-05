// The shapes of every motion (CLAUDE.md 5.5), as plain functions of time.
// t goes from 0 to 1 over one loop. Distances are in canvas pixels (scaled by k later).
// Brand rule: slow and calm. Small distances, long loops, no pops.
// These run on the UI thread inside Reanimated, hence the 'worklet' lines.

import type { MotionPreset } from '../catalog/types';

export interface Pose {
  x: number;
  y: number;
  rotate: number; // degrees
  scaleX: number;
  scaleY: number;
}

/** How long one loop takes, in milliseconds. */
export const LOOP_MS: Record<MotionPreset | 'idle', number> = {
  idle: 3600,
  bob: 3000,
  wobble: 3200,
  shift: 5000,
  orbit: 7000,
};

const TAU = Math.PI * 2;

/** Clio's idle: a slow bob with a slight squash at the bottom of each breath. */
export function idlePose(t: number): Pose {
  'worklet';
  const wave = Math.sin(TAU * t); // -1..1
  const down = (1 - Math.cos(TAU * t)) / 2; // 0..1, 1 at the lowest point
  return { x: 0, y: 3 * wave, rotate: 0, scaleX: 1 + 0.008 * down, scaleY: 1 - 0.012 * down };
}

export function presetPose(preset: MotionPreset, t: number): Pose {
  'worklet';
  const still = { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 };
  if (preset === 'bob') return { ...still, y: -4 * Math.sin(TAU * t) };
  if (preset === 'wobble') return { ...still, rotate: 3 * Math.sin(TAU * t) };
  if (preset === 'shift') {
    // Rests for most of the loop, then a small slow nudge sideways and back.
    const start = 0.7;
    const nudge = t < start ? 0 : Math.sin((Math.PI * (t - start)) / (1 - start));
    return { ...still, x: 6 * nudge };
  }
  // orbit: a small flat circle, so the moons drift around and come back.
  return { ...still, x: 6 * Math.cos(TAU * t) - 6, y: 3 * Math.sin(TAU * t) };
}
