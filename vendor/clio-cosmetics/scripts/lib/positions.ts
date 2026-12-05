// Reads Sravan's hand-measured positions from Cosmetics-Positions.md.

export interface Position {
  x: number | null;
  y: number | null;
  /** undefined = "n/a" (no back part), null = back part not measured yet. */
  back: { x: number; y: number } | null | undefined;
}

const num = (s: string): number | null => (/^-?\d+(\.\d+)?$/.test(s.trim()) ? Number(s.trim()) : null);
const cells = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

/** Every table row with a `backticked_id` outside the Background section, keyed by id. */
export function parsePositions(md: string): Map<string, Position> {
  const out = new Map<string, Position>();
  let header: string[] | null = null;
  let inBackground = false;

  for (const line of md.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      inBackground = /^##\s+Background/i.test(line);
      header = null;
      continue;
    }
    if (!line.trim().startsWith('|')) {
      header = null;
      continue;
    }
    const row = cells(line);
    if (row[0] === 'ID') {
      header = row.map((h) => h.toLowerCase());
      continue;
    }
    const id = row[0].match(/^`([a-z0-9_]+)`$/)?.[1];
    if (!id || !header || inBackground) continue;

    const col = (name: string) => row[header!.findIndex((h) => h.startsWith(name))] ?? '';
    const backCell = col('back part');
    let back: Position['back'];
    if (/^n\/?a$/i.test(backCell)) back = undefined;
    else {
      const m = backCell.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      back = m ? { x: Number(m[1]), y: Number(m[2]) } : null;
    }
    out.set(id, { x: num(col('x')), y: num(col('y')), back });
  }
  return out;
}
