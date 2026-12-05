// Reading art files at build time: sizes, hashes and Lottie animations.
import { createHash } from 'node:crypto';
import { unzip } from './unzip';

export function sha256(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex');
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Width and height of an SVG, from its width/height attributes (or its viewBox). */
export function svgSize(svg: string): { w: number; h: number } {
  const tag = svg.match(/<svg\b[^>]*>/i)?.[0];
  if (!tag) throw new Error('no <svg> tag');
  const attr = (name: string) => tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']+)["']`, 'i'))?.[1];
  let w = parseFloat(attr('width') ?? '');
  let h = parseFloat(attr('height') ?? '');
  if (!(w > 0 && h > 0)) {
    const vb = attr('viewBox')?.trim().split(/[\s,]+/).map(Number);
    if (vb && vb.length === 4) [w, h] = [vb[2], vb[3]];
  }
  if (!(w > 0 && h > 0)) throw new Error('SVG has no usable width/height or viewBox');
  if (/%/.test(attr('width') ?? '') || /%/.test(attr('height') ?? '')) throw new Error('SVG size is in %, needs pixels');
  return { w: round2(w), h: round2(h) };
}

/**
 * The animation inside a .lottie file (dotLottie v1 "animations/" or v2 "a/" folder).
 * Backgrounds have exactly one animation.
 */
export function lottieAnimation(buf: Buffer): { json: Record<string, unknown>; w: number; h: number } {
  const files = unzip(buf);
  const names = [...files.keys()].filter((n) => /^(a|animations)\/[^/]+\.json$/.test(n));
  if (names.length !== 1) throw new Error(`expected 1 animation inside the .lottie, found ${names.length}`);
  const json = JSON.parse(files.get(names[0])!.toString('utf8'));
  const assets = Array.isArray(json.assets) ? json.assets : [];
  if (assets.some((a: { p?: unknown; e?: unknown }) => typeof a.p === 'string' && a.e !== 1)) {
    throw new Error('the animation uses image files; only images embedded in the JSON are supported');
  }
  if (!(json.w > 0 && json.h > 0)) throw new Error('animation has no width/height');
  return { json, w: json.w, h: json.h };
}
