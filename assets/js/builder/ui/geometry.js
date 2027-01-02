/* Screen position <-> grid cell. Reads the real tracks from the browser, so it
   stays right when words have stretched a row. */
import { clampTo, GRID, ROW } from '../model/grid.js';

export function tracksOf(secEl) {
  const gr = secEl.querySelector('.gr'), box = gr.getBoundingClientRect(), look = getComputedStyle(gr), zoom = box.width / gr.offsetWidth || 1;
  const sum = (list, from) => { const out = [from]; for (const v of list.split(' ')) { const n = parseFloat(v); if (Number.isFinite(n)) out.push(out.at(-1) + n * zoom); } return out; };
  return { cols: sum(look.gridTemplateColumns, box.left), rows: sum(look.gridTemplateRows, box.top), zoom, box };
}
const nearest = (lines, v) => { let best = 0; for (let i = 1; i < lines.length; i += 1) if (Math.abs(lines[i] - v) < Math.abs(lines[best] - v)) best = i; return best; };
/* Column lines start at the margin, which is column -1. */
export const colAt = (t, x) => nearest(t.cols, x) - 1;
export function rowAt(t, y) { const end = t.rows.at(-1); return y > end ? t.rows.length - 1 + Math.round((y - end) / (ROW * t.zoom)) : nearest(t.rows, y); }
export function rectOf(t, f) {
  const col = (i) => t.cols[clampTo(i + 1, 0, t.cols.length - 1)], row = (i) => (i < t.rows.length ? t.rows[Math.max(0, i)] : t.rows.at(-1) + (i - t.rows.length + 1) * ROW * t.zoom);
  return { left: col(f.x), top: row(f.y), right: col(f.x + f.w), bottom: row(f.y + f.h) };
}

/* Pulls a box toward the edges and middles of its neighbours, else the grid.
   edges: which sides may move, as in { l: 1, r: 1 } for a whole move. */
export function snap(box, others, rows, key, { free = false, edges = { l: 1, r: 1, t: 1, b: 1 } } = {}) {
  const { cols, snap: step } = GRID[key], out = { ...box }, guides = [], whole = edges.l && edges.r && edges.t && edges.b;
  const lines = (a, s, end) => [0, end / 2, end, ...others.flatMap((o) => [o[a], o[a] + o[s], o[a] + o[s] / 2])];
  const settle = (a, s, end, sides, grid) => {
    const spots = whole ? [[box[a], 0], [box[a] + box[s], box[s]], [box[a] + box[s] / 2, box[s] / 2]] : sides[0] ? [[box[a], 0]] : sides[1] ? [[box[a] + box[s], 0]] : [];
    let hit = null;
    for (const line of lines(a, s, end)) for (const [v, off] of spots) { const d = Math.abs(line - v), to = line - off; if (Number.isInteger(to) && d <= (a === 'x' ? 1.5 : 2) && (!hit || d < hit.d)) hit = { d, line, to }; }
    if (free) hit = null;
    const at = hit ? hit.to : grid * Math.round(spots[0]?.[0] / grid);
    if (whole) out[a] = at; else if (sides[0]) { out[s] = box[a] + box[s] - at; out[a] = at; } else if (sides[1]) out[s] = at - box[a];
    if (hit) guides.push({ axis: a, at: hit.line });
  };
  settle('x', 'w', cols, [edges.l, edges.r], free ? 1 : step);
  settle('y', 'h', rows, [edges.t, edges.b], 1);
  return { box: out, guides };
}
