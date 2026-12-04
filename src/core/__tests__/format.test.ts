import { dur, hour12, mmss, ordinal } from '../format';

describe('format', () => {
  test('mmss', () => {
    expect(mmss(1500)).toBe('25:00');
    expect(mmss(678)).toBe('11:18');
  });

  test('dur', () => {
    expect(dur(0)).toBe('0m');
    expect(dur(2400)).toBe('40m');
    expect(dur(3900)).toBe('1h 05m');
  });

  test('hour12', () => {
    expect(hour12(0)).toBe('12 am');
    expect(hour12(21)).toBe('9 pm');
  });

  test('ordinal', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal))
      .toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd']);
  });
});
