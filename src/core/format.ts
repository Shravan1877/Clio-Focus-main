import { copy } from '../copy';

const pad2 = (n: number) => String(n).padStart(2, '0');

// 1500 → "25:00"
export const mmss = (s: number) => `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;

// "0m", "40m", "1h 05m"
export function dur(s: number) {
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${pad2(m % 60)}m`;
}

// 0 → "12 am", 21 → "9 pm"
export const hour12 = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

// local time, 12-hour, no am/pm: "11:42"
export function clock(ms: number) {
  const d = new Date(ms);
  return `${d.getHours() % 12 || 12}:${pad2(d.getMinutes())}`;
}

export function ordinal(n: number) {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
}

// "2026-12-12" → "12 dec"
export function dmmm(dateStr: string) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${d} ${copy.months[m - 1]}`;
}

// local "YYYY-MM-DD"
export function localDay(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
