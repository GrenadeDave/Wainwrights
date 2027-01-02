/* The grid everything sits on: 96 fine columns on a computer, 24 on a phone,
   and rows of 8 px that stretch when words need more room. Column -1 is the
   margin, so something can run to the edge of the screen. */
export const ROW = 8, WIDE = 1200, GUTTER = 22, PHONE_MAX = 719, LIMIT = { els: 120, sections: 40, rows: 400 };
export const GRID = { f: { cols: 96, snap: 2 }, p: { cols: 24, snap: 1 } };

const int = (v, d) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
export const clampTo = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function cleanFrame(raw, key = 'f') {
  if (!raw || typeof raw !== 'object') return null;
  const { cols } = GRID[key], x = clampTo(int(raw.x, 0), -1, cols), w = clampTo(int(raw.w, 24), 1, cols + 1 - x);
  return { x, y: clampTo(int(raw.y, 0), 0, LIMIT.rows), w, h: clampTo(int(raw.h, 4), 1, LIMIT.rows) };
}
export function boxOf(frames) {
  const x = Math.min(...frames.map((f) => f.x)), y = Math.min(...frames.map((f) => f.y));
  return { x, y, w: Math.max(...frames.map((f) => f.x + f.w)) - x, h: Math.max(...frames.map((f) => f.y + f.h)) - y };
}
/* Is b inside a, give or take a cell? */
export const holds = (a, b) => b.x >= a.x - 1 && b.y >= a.y - 1 && b.x + b.w <= a.x + a.w + 1 && b.y + b.h <= a.y + a.h + 1;
export const touches = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/* grid-column and grid-row for a frame */
export const colOf = (f) => `${f.x + 2}/${f.x + f.w + 2}`;
export const rowOf = (f) => `${f.y + 1}/${f.y + f.h + 1}`;
