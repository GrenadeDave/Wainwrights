/* Works out a phone layout from the computer one. The page is cut into rows
   and columns where nothing crosses the cut, then stacked in reading order.
   Things inside a box stay in the box. Things that overlap on purpose keep
   their arrangement, made smaller. */
import { boxOf, GRID, holds, touches } from './grid.js';
import { plain } from './runs.js';

const FULL = GRID.p.cols, CELL = 14.4, SCALE = CELL / 12.5;
export const phoneSize = (size) => Math.round(size <= 20 ? size : 20 + (size - 20) * (size > 90 ? 0.36 : 0.42));

const isBox = (e) => (e.type === 'shape' && e.st.shape !== 'line' && e.st.shape !== 'wave') || e.type === 'image';
function wordRows(e, w) {
  const size = e.st.psize || phoneSize(e.st.size), per = Math.max(4, (w * CELL) / (size * 0.5)), tall = size * (e.st.lh || (e.st.role === 'p' ? 1.6 : 1.12));
  return Math.max(2, Math.ceil((plain(e.text).split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / per)), 0) * tall) / 8));
}
/* The size one element wants on a phone. */
function natural(e, room) {
  const { w, h } = e.f;
  switch (e.type) {
    case 'text': return { w: room, h: wordRows(e, room) };
    case 'button': return { w: Math.min(room, Math.max(Math.ceil((e.label.length * e.st.size * 0.56 + 56) / CELL), Math.round(w * SCALE * 0.62))), h: Math.max(6, h) };
    case 'icon': return { w: Math.max(3, Math.round(w / SCALE)), h };
    case 'image': { const wide = w > 22 ? room : Math.min(room, Math.round(w * 0.9)); return { w: wide, h: Math.round(Math.min(56, Math.max(8, (h * wide * CELL) / (w * 12.5)))) }; }
    case 'shape': return e.st.shape === 'line' || e.st.shape === 'wave' ? { w: Math.min(room, Math.max(4, Math.round((w / 96) * FULL * 1.4))), h } : { w: Math.min(room, Math.max(3, Math.round(w / 2))), h: Math.round(Math.min(h, (h * Math.min(room, w / 2) * CELL) / (w * 12.5))) };
    case 'slides': case 'compare': case 'map': return { w: room, h: Math.round(Math.min(46, Math.max(24, (h * room * CELL) / (w * 12.5)))) };
    case 'embed': return { w: room, h: Math.round((room * CELL * 9) / 16 / 8) };
    default: return { w: room, h };
  }
}
/* Split where no item crosses: axis 'y' into rows, 'x' into columns. */
function cut(nodes, axis, size) {
  const sorted = [...nodes].sort((a, b) => a.f[axis] - b.f[axis]), out = [];
  let end = -Infinity;
  for (const n of sorted) { if (n.f[axis] >= end - (axis === 'y' ? 0 : 1) && end !== -Infinity) out.push([]); if (!out.length) out.push([]); out.at(-1).push(n); end = Math.max(end, n.f[axis] + n.f[size]); }
  return out;
}
const sideOf = (e) => e.st?.align || (e.f.x + e.f.w / 2 > 44 && e.f.x + e.f.w / 2 < 52 && e.f.w < 60 ? 'center' : 'left');

/* Puts nodes at (x, y) in a column `room` wide. Returns the row after them. */
function place(nodes, x, y, room, out) {
  if (!nodes.length) return y;
  if (nodes.length === 1) return single(nodes[0], x, y, room, out);
  const rows = cut(nodes, 'y', 'h');
  if (rows.length > 1) return rows.reduce((at, r, i) => { const gap = i ? Math.max(1, Math.min(5, boxOf(r.map((n) => n.f)).y - boxOf(rows[i - 1].map((n) => n.f)).y - boxOf(rows[i - 1].map((n) => n.f)).h)) : 0; return place(r, x, at + gap, room, out); }, y);
  const cols = cut(nodes, 'x', 'w');
  if (cols.length > 1) {
    /* Little things side by side stay side by side if they fit. */
    const small = nodes.every((n) => !n.kids.length && /button|icon/.test(n.e.type)) && nodes.map((n) => natural(n.e, room)), need = small ? small.reduce((a, b) => a + b.w + 1, -1) : Infinity;
    if (need <= room) { let at = x; cols.flat().forEach((n) => { const s = natural(n.e, room); out.set(n.e.id, { x: at, y, w: s.w, h: s.h }); at += s.w + 1; }); return y + Math.max(...small.map((s) => s.h)); }
    return cols.reduce((at, c, i) => place(c, x, at + (i ? 3 : 0), room, out), y);
  }
  /* Overlapping on purpose: shrink the whole arrangement. Pure background
     pieces that only reach behind others go first, then the rest on top. */
  const words = nodes.filter((n) => /text|button|form|faq|tabs|details/.test(n.e.type) || n.kids.length), art = nodes.filter((n) => !words.includes(n));
  if (words.length && art.length) return place(words, x, place(art, x, y, room, out) + 2, room, out);
  if (words.length) return [...words].sort((a, b) => a.f.y - b.f.y || a.f.x - b.f.x).reduce((at, n, i) => single(n, x, at + (i ? 2 : 0), room, out), y);
  const b = boxOf(nodes.map((n) => n.f)), k = room / b.w, tall = (k * CELL) / 12.5;
  for (const n of nodes) out.set(n.e.id, { x: x + Math.round((n.f.x - b.x) * k), y: y + Math.round((n.f.y - b.y) * tall), w: Math.max(1, Math.round(n.f.w * k)), h: Math.max(1, Math.round(n.f.h * tall)) });
  return y + Math.ceil(b.h * tall);
}
function single(n, x, y, room, out) {
  const { e, kids } = n;
  if (!kids.length) {
    const s = natural(e, room), side = sideOf(e);
    if (e.f.x < 0 && e.f.w > 90) { out.set(e.id, { x: -1, y, w: FULL + 2, h: s.h }); return y + s.h; }
    out.set(e.id, { x: x + (side === 'center' ? Math.floor((room - s.w) / 2) : side === 'right' ? room - s.w : 0), y, w: s.w, h: s.h });
    return y + s.h;
  }
  const edge = e.f.x < 0 || e.f.w >= 96, pad = edge && e.f.x < 0 ? 0 : 1, over = Math.max(2, Math.min(6, Math.min(...kids.map((k) => k.f.y)) - e.f.y)), under = Math.max(2, Math.min(6, e.f.y + e.f.h - Math.max(...kids.map((k) => k.f.y + k.f.h))));
  const end = place(kids, x + pad, y + over, room - pad * 2, out) + under;
  out.set(e.id, edge && e.f.x < 0 ? { x: -1, y, w: FULL + 2, h: end - y } : { x, y, w: room, h: end - y });
  return end;
}
export function phonePlaces(sec) {
  const shown = sec.els.filter((e) => e.hide !== 'phone'), nodes = shown.map((e) => ({ e, f: e.f, kids: [] })), top = [], out = new Map();
  nodes.forEach((n, i) => {
    const home = nodes.slice(0, i).filter((b) => isBox(b.e) && holds(b.f, n.f) && b.f.w * b.f.h > n.f.w * n.f.h).sort((a, b) => a.f.w * a.f.h - b.f.w * b.f.h)[0];
    (home ? home.kids : top).push(n);
  });
  if (!top.length) return { places: out, rows: Math.min(sec.rows, 30) };
  const first = Math.min(...top.map((n) => n.f.y)), bottom = sec.rows - Math.max(...top.map((n) => n.f.y + n.f.h));
  const start = first <= 0 ? 0 : Math.min(8, Math.max(2, first)), end = place(top, 0, start, FULL, out);
  return { places: out, rows: end + (bottom <= 0 ? 0 : Math.min(8, Math.max(2, bottom))) };
}
/* Where everything in a section is, for one screen size. */
export function placesOf(sec, key) {
  if (key === 'f') return { places: new Map(sec.els.map((e) => [e.id, e.f])), rows: sec.rows };
  const auto = phonePlaces(sec);
  if (!sec.own) return auto;
  let rows = sec.prows || auto.rows;
  const places = new Map(sec.els.filter((e) => e.p).map((e) => [e.id, e.p]));
  /* Anything added since goes underneath, until it is placed. */
  for (const e of sec.els) if (!places.has(e.id) && e.hide !== 'phone') { const a = auto.places.get(e.id), f = { ...a, y: rows - 2 }; places.set(e.id, f); rows += a.h + 2; }
  return { places, rows };
}
export { touches };
