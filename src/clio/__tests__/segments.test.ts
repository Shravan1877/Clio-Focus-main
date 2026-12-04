/// <reference types="node" />
// Checks the Clio Lottie files against DESIGN §13 and the JSON copies the app plays.
import { readFileSync } from 'fs';
import { join } from 'path';
import { inflateRawSync } from 'zlib';
import { LottieJson, missingSegments, readSegments, SegmentName } from '../segments';

type Mood = 'neutral' | 'focused' | 'excited' | 'flustered' | 'unimpressed' | 'peek';
const MOODS: Mood[] = ['neutral', 'focused', 'excited', 'flustered', 'unimpressed', 'peek'];
const ROOT = join(__dirname, '../../../assets/lottie');

// Minimal zip reader (central directory), enough for a .lottie.
function unzip(buf: Buffer): Map<string, Buffer> {
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const out = new Map<string, Buffer>();
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const skip = nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    out.set(name, method === 8 ? inflateRawSync(data) : Buffer.from(data));
    p += 46 + skip;
  }
  return out;
}

const lottie = (m: Mood) => unzip(readFileSync(join(ROOT, `clio_${m}.lottie`)));
const json = (m: Mood): LottieJson => JSON.parse(readFileSync(join(ROOT, 'json', `clio_${m}.json`), 'utf8'));

// Markers DESIGN §13.3 asks for, and the ones the delivered files lack (logged in PHASES.md, Waiting on Sravan).
const REQUIRED: Record<Mood, SegmentName[]> = {
  neutral: ['loop', 'loop_alt'],
  focused: ['loop', 'loop_alt', 'hop_crouch', 'hop_air', 'hop_land'],
  excited: ['in', 'loop', 'lean_in', 'lean_loop', 'lean_out'],
  flustered: ['in', 'loop', 'loop_alt'],
  unimpressed: ['in', 'loop', 'loop_alt'],
  peek: ['in', 'loop'],
};
const MISSING: Record<Mood, SegmentName[]> = {
  neutral: ['loop', 'loop_alt'],
  focused: ['loop_alt', 'hop_crouch', 'hop_air', 'hop_land'],
  excited: ['lean_in', 'lean_loop', 'lean_out'],
  flustered: ['loop_alt'],
  unimpressed: ['loop_alt'],
  peek: ['in', 'loop'],
};

describe('clio lottie files', () => {
  test.each(MOODS)('%s: the played JSON is the .lottie animation, unchanged', (m) => {
    const files = lottie(m);
    const anim = [...files.keys()].find((n) => /^(a|animations)\/.+\.json$/.test(n))!;
    expect(JSON.parse(files.get(anim)!.toString('utf8'))).toEqual(json(m));
  });

  test.each(MOODS)('%s: 60 fps, 16:15 canvas, under 80 KB', (m) => {
    const a = json(m);
    expect(a.fr).toBe(60);
    expect(a.h / a.w).toBeCloseTo(15 / 16, 2);
    expect(readFileSync(join(ROOT, `clio_${m}.lottie`)).length).toBeLessThanOrEqual(80 * 1024);
  });

  test.each(MOODS)('%s: missing markers are the known list', (m) => {
    const a = json(m);
    expect(missingSegments(readSegments(a), REQUIRED[m], a)).toEqual(MISSING[m]);
  });

  test('segments read from the files (intro → in, idle → loop; no loop marker → whole file)', () => {
    const seg = (m: Mood) => readSegments(json(m)).seg;
    expect(seg('neutral')).toEqual({ loop: [0, 140] });
    expect(seg('focused')).toEqual({ in: [0, 90], loop: [90, 360] });
    expect(seg('excited')).toEqual({ in: [0, 91], loop: [91, 127] });
    expect(seg('flustered')).toEqual({ in: [0, 78], loop: [78, 130] });
    expect(seg('unimpressed')).toEqual({ in: [0, 156], loop: [156, 342] });
    expect(seg('peek').loop![0]).toBe(0);
    expect(seg('peek').in).toBeUndefined();
  });

  test('a file with full §13.3 markers maps every segment', () => {
    const a: LottieJson = {
      fr: 60, ip: 0, op: 564, w: 640, h: 600,
      markers: [
        { cm: 'loop', tm: 0, dr: 264 }, { cm: 'loop_alt', tm: 264, dr: 264 },
        { cm: 'hop_crouch', tm: 528, dr: 9 }, { cm: 'hop_air', tm: 537, dr: 18 }, { cm: 'hop_land', tm: 555, dr: 9 },
      ],
    };
    const s = readSegments(a);
    expect(s.seg.hop_air).toEqual([537, 555]);
    expect(missingSegments(s, REQUIRED.focused, a)).toEqual([]);
  });
});
