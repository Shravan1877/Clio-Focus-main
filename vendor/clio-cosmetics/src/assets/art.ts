// Where the renderer gets art from (internal).
// Starts with the bundled starter pack. Downloaded art (phase 6) is added with addArt(),
// and every <Clio /> redraws when new art arrives.

import { useSyncExternalStore } from 'react';
import { BASE_SVG, LOTTIE_ART, SVG_ART } from './bundledArt.generated';

const svgs = new Map<string, string>(Object.entries(SVG_ART));
const lotties = new Map<string, object>(Object.entries(LOTTIE_ART));
let baseSvg: string | null = BASE_SVG;

let version = 0;
const listeners = new Set<() => void>();

export function getSvg(file: string): string | null {
  return svgs.get(file) ?? null;
}

export function getLottie(file: string): object | null {
  return lotties.get(file) ?? null;
}

/** Clio's base art, or null while it isn't made yet (a placeholder is drawn). */
export function getBaseSvg(): string | null {
  return baseSvg;
}

export function addArt(art: { svg?: Record<string, string>; lottie?: Record<string, object>; base?: string | null }) {
  for (const [file, xml] of Object.entries(art.svg ?? {})) svgs.set(file, xml);
  for (const [file, json] of Object.entries(art.lottie ?? {})) lotties.set(file, json);
  if (art.base) baseSvg = art.base;
  version += 1;
  listeners.forEach((l) => l());
}

/** Tests only: forget a file, as if the app had just started. */
export function forgetArtForTests(file: string) {
  svgs.delete(file);
  lotties.delete(file);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Changes whenever art is added, so components re-render and pick it up. */
export function useArtVersion(): number {
  return useSyncExternalStore(subscribe, () => version, () => version);
}
