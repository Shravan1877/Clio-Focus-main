// All stored times are UTC. Events also keep the user's local date (YYYY-MM-DD),
// because "today" follows the user's local midnight.

export const utc = (d: Date) => d.toISOString();

export function localDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
