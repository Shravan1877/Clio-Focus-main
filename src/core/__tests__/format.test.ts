import { dur, hour12, mins, mmss, ordinal } from '../format';

describe('format', () => {
  test('mmss', () => {
    expect(mmss(1500)).toBe('25:00');
    expect(mmss(678)).toBe('11:18');
  });

  test('dur', () => {
    expect(dur(0)).toBe('0 min');
    expect(dur(3120)).toBe('52 min');
    expect(dur(3900)).toBe('1h 05m');
    expect(dur(6000)).toBe('1h 40m');
  });

  test('mins: singular at 1, digits always', () => {
    expect(mins(1)).toBe('1 minute');
    expect(mins(11)).toBe('11 minutes');
    expect(mins(0)).toBe('0 minutes');
  });

  test('mmss: 60 min shows 60:00', () => {
    expect(mmss(3600)).toBe('60:00');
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
