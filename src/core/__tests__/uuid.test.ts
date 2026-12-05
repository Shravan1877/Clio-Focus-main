import { ID_NAMESPACE } from '../../config';
import { sha1, uuidv4, uuidv5 } from '../uuid';

const bytes = (s: string) => [...s].map((c) => c.charCodeAt(0));
const hex = (b: number[]) => b.map((x) => x.toString(16).padStart(2, '0')).join('');

describe('uuid', () => {
  test('sha1 test vectors', () => {
    expect(hex(sha1(bytes('abc')))).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(hex(sha1([]))).toBe('da39a3ee5e6b4b0d3255bfef95601890afd80709');
    expect(hex(sha1(bytes('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'))))
      .toBe('84983e441c3bd26ebaae4aa1f95129e5e54670f1');
  });

  test('uuidv5 matches RFC 4122 (DNS namespace, "www.example.com")', () => {
    expect(uuidv5('www.example.com', '6ba7b810-9dad-11d1-80b4-00c04fd430c8')).toBe('2ed6657d-e927-568b-95e1-2665a8aea6a2');
  });

  test('achievement ids are deterministic under the kit namespace', () => {
    const a = uuidv5('achievement:cliocus_streak_7', ID_NAMESPACE);
    expect(a).toBe(uuidv5('achievement:cliocus_streak_7', ID_NAMESPACE));
    expect(a).not.toBe(uuidv5('achievement:cliocus_hours_1', ID_NAMESPACE));
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  test('uuidv4 shape', () => {
    expect(uuidv4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
