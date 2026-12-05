// Locked items show as a silhouette: the real shape, filled with one flat colour.
// "Show the prize first" (CLAUDE.md 10.1).

const PAINT = /(fill|stroke|stop-color)\s*=\s*"(?!none")[^"]*"/gi;
const STYLE_PAINT = /(fill|stroke|stop-color)\s*:\s*(?!none)[^;"]+/gi;

/** The same SVG with every colour replaced by `color` (gradients and strokes included). */
export function silhouette(xml: string, color: string): string {
  return xml.replace(PAINT, `$1="${color}"`).replace(STYLE_PAINT, `$1:${color}`).replace(/url\(#[^)]+\)/g, color);
}
