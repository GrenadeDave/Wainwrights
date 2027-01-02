/* Every change that can be made to elements. Each takes a draft of the design
   and edits it in place. key is 'f' (computer) or 'p' (phone). */
import { boxOf, clampTo, cleanFrame, GRID, holds, LIMIT, touches } from './grid.js';
import { findEl } from './paths.js';
import { placesOf } from './phone.js';
import { clone, idMaker } from './state.js';

/* The first change made on the phone view fixes that section's phone layout. */
export function fixPhone(sec) {
  const { places, rows } = placesOf(sec, 'p');
  for (const e of sec.els) { const f = places.get(e.id); if (f) e.p = cleanFrame(f, 'p'); }
  sec.own = true; sec.prows = rows;
}
export function freePhone(sec) { sec.own = false; sec.prows = 0; for (const e of sec.els) e.p = null; }
const sec = (s, id) => Object.values(s.sections).flat().find((x) => x.id === id);
const fit = (section, key) => { const low = Math.max(0, ...section.els.filter((e) => e[key]).map((e) => e[key].y + e[key].h)); if (key === 'f') section.rows = Math.max(section.rows, low); else section.prows = Math.max(section.prows, low); };
const pickOut = (s, ids) => ids.map((id) => findEl(s, id)).filter(Boolean);

/* A whole group is chosen together. */
export function withGroup(s, id) { const at = findEl(s, id); return !at ? [] : at.el.g ? at.sec.els.filter((e) => e.g === at.el.g).map((e) => e.id) : [id]; }

/* New ids for a set of elements; groups stay groups. */
function fresh(s, els) {
  const next = idMaker(s), groups = new Map();
  return els.map((e) => { if (e.g && !groups.has(e.g)) groups.set(e.g, next('g')); return { rot: 0, op: 100, hide: '', lock: false, p: null, ...clone(e), id: next('e'), g: groups.get(e.g) || '' }; });
}
/* Put elements in a section with their top left corner at (x, y). */
export function addEls(s, secId, els, { x, y }, key = 'f') {
  const to = sec(s, secId);
  if (!to || to.els.length + els.length > LIMIT.els) return null;
  const made = fresh(s, els), box = boxOf(made.map((e) => e.f)), wide = key === 'f' ? x : 4;
  const left = clampTo(wide, Math.min(box.x, 0), Math.max(0, 96 - box.w)), top = Math.max(0, key === 'f' ? y : to.rows);
  for (const e of made) { e.f = { ...e.f, x: e.f.x - box.x + left, y: e.f.y - box.y + top }; e.p = null; }
  to.els.push(...made);
  fit(to, 'f');
  if (key === 'p') { fixPhone(to); shift(made.map((e) => e.p), 0, y - Math.min(...made.map((e) => e.p.y)), 'p'); fit(to, 'p'); }
  return made.map((e) => e.id);
}
function shift(frames, dx, dy, key) {
  const box = boxOf(frames), { cols } = GRID[key], bleeds = box.x < 0 || box.x + box.w > cols;
  const x = clampTo(box.x + dx, bleeds ? -1 : 0, Math.max(0, (bleeds ? cols + 1 : cols) - box.w)) - box.x, y = Math.max(-box.y, dy);
  for (const f of frames) { f.x += x; f.y += y; }
}
export function moveEls(s, ids, secId, dx, dy, key) {
  const all = pickOut(s, ids).filter((a) => !a.el.lock);
  if (!all.length) return false;
  const from = all[0].sec, to = sec(s, secId) || from;
  if (key === 'p') { fixPhone(from); if (to !== from) fixPhone(to); }
  shift(all.map((a) => a.el[key]).filter(Boolean), dx, dy, key);
  if (to !== from) {
    for (const a of all) { a.sec.els.splice(a.sec.els.indexOf(a.el), 1); to.els.push(a.el); if (key === 'p') a.el.f = { ...a.el.f, y: Math.min(a.el.f.y, Math.max(0, to.rows - a.el.f.h)) }; else if (to.own) a.el.p = null; }
  }
  fit(to, 'f'); fit(to, key);
  return true;
}
export function setFrame(s, id, frame, key) {
  const at = findEl(s, id);
  if (key === 'p') fixPhone(at.sec);
  at.el[key] = cleanFrame(frame, key);
  fit(at.sec, key);
}
/* Taller, and everything that started below it moves down by as much. */
export function growEl(s, id, h) {
  const { el, sec: home } = findEl(s, id), by = h - el.f.h, low = el.f.y + el.f.h;
  for (const e of home.els) if (e !== el) { if (e.f.y >= low) e.f.y += by; else if (holds(e.f, el.f) && e.f.y + e.f.h < low + by + 2) e.f.h += by; }
  el.f.h = h; home.rows += by;
  fit(home, 'f');
}
export function removeEls(s, ids) { for (const a of pickOut(s, ids)) a.sec.els.splice(a.sec.els.indexOf(a.el), 1); }
export function duplicateEls(s, ids) {
  const all = pickOut(s, ids);
  if (!all.length || all[0].sec.els.length + all.length > LIMIT.els) return null;
  const made = fresh(s, all.map((a) => a.el)), to = all[0].sec;
  /* Beside the first one if there is room, so a row of cards is a few presses. */
  const box = boxOf(all.map((a) => a.el.f)), spot = { ...box, x: box.x + box.w + 3 }, free = spot.x + spot.w <= 96 && !to.els.some((e) => !ids.includes(e.id) && touches(e.f, spot) && !holds(e.f, spot)), dx = free ? box.w + 3 : 2, dy = free ? 0 : 3;
  for (const e of made) { e.f = { ...e.f, x: clampTo(e.f.x + dx, -1, 97 - e.f.w), y: e.f.y + dy }; if (e.p) e.p = { ...e.p, y: e.p.y + 3 }; }
  to.els.push(...made);
  fit(to, 'f'); if (to.own) fit(to, 'p');
  return made.map((e) => e.id);
}
/* how: front, back, up, down */
export function layerEls(s, ids, how) {
  const all = pickOut(s, ids);
  if (!all.length) return;
  const { els } = all[0].sec, mine = els.filter((e) => ids.includes(e.id)), rest = els.filter((e) => !ids.includes(e.id));
  const at = how === 'front' ? rest.length : how === 'back' ? 0 : how === 'up' ? rest.findIndex((e, i) => i >= rest.filter((r) => els.indexOf(r) < els.indexOf(mine.at(-1))).length) + 1 || rest.length : Math.max(0, rest.filter((r) => els.indexOf(r) < els.indexOf(mine[0])).length - 1);
  els.splice(0, els.length, ...rest.slice(0, at), ...mine, ...rest.slice(at));
}
export function groupEls(s, ids, on) { const g = on ? idMaker(s)('g') : ''; for (const a of pickOut(s, ids)) a.el.g = g; }
/* how: left, center, right, top, middle, bottom. One thing lines up with the
   section; several line up with each other. */
export function alignEls(s, ids, how, key) {
  const all = pickOut(s, ids);
  if (!all.length) return;
  if (key === 'p') fixPhone(all[0].sec);
  const groups = [...new Set(all.map((a) => a.el.g || a.el.id))].map((g) => all.filter((a) => (a.el.g || a.el.id) === g).map((a) => a.el[key]).filter(Boolean)).filter((g) => g.length);
  const area = groups.length > 1 ? boxOf(groups.flat()) : { x: 0, y: 0, w: GRID[key].cols, h: key === 'f' ? all[0].sec.rows : all[0].sec.prows };
  for (const g of groups) {
    const b = boxOf(g), dx = { left: area.x - b.x, center: Math.round(area.x + (area.w - b.w) / 2) - b.x, right: area.x + area.w - b.x - b.w }[how] || 0, dy = { top: area.y - b.y, middle: Math.round(area.y + (area.h - b.h) / 2) - b.y, bottom: area.y + area.h - b.y - b.h }[how] || 0;
    for (const f of g) { f.x += dx; f.y += dy; }
  }
}
/* Equal gaps, across or down. */
export function spreadEls(s, ids, axis, key) {
  const all = pickOut(s, ids), size = axis === 'x' ? 'w' : 'h';
  if (key === 'p') fixPhone(all[0].sec);
  const groups = [...new Set(all.map((a) => a.el.g || a.el.id))].map((g) => { const frames = all.filter((a) => (a.el.g || a.el.id) === g).map((a) => a.el[key]); return { frames, box: boxOf(frames) }; }).sort((a, b) => a.box[axis] - b.box[axis]);
  if (groups.length < 3) return;
  const last = groups.at(-1).box, gap = (last[axis] + last[size] - groups[0].box[axis] - groups.reduce((n, g) => n + g.box[size], 0)) / (groups.length - 1);
  let at = groups[0].box[axis];
  for (const g of groups) { const d = Math.round(at) - g.box[axis]; g.frames.forEach((f) => { f[axis] += d; }); at += g.box[size] + gap; }
}
