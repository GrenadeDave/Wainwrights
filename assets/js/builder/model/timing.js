/* When each piece of a section arrives. Pieces with an entrance of their own
   keep its settings; the others take the section's, or the site's, and wait
   their turn. A place on the timeline set by hand wins over the turn. */
import { EFFECTS, startingEffect } from '../catalog/effects/index.js';

const enterOf = (el) => el.fx.find((p) => EFFECTS[p.id].group === 'enter');
export const readingOrder = (sec) => [...sec.els].sort((a, b) => a.f.y - b.f.y || a.f.x - b.f.x);

/* The entrance one piece uses, or null. */
export function entranceOf(s, sec, el, order) {
  const mine = enterOf(el);
  if (mine) return mine;
  const shared = sec.enter || (s.style.enter ? startingEffect(s.style.enter) : null);
  if (!shared) return null;
  const turn = sec.enter ? Math.min(5, (shared.delay || 0) + order * sec.gap) : Math.min(0.5, order * 0.05);
  return { ...shared, delay: el.at ?? turn, ...(el.len ? { time: el.len } : {}) };
}
/* Every moving piece of a section: [{ el, own, at, len, name }], in order of arrival. */
export function timeline(s, sec) {
  return readingOrder(sec).map((el, i) => { const e = entranceOf(s, sec, el, i); return e && { el, own: Boolean(enterOf(el)), at: e.delay || 0, len: e.time || 1, name: EFFECTS[e.id].label }; }).filter(Boolean).sort((a, b) => a.at - b.at);
}
/* Put a piece somewhere else on it. */
export function setTiming(el, { at, len }) {
  const mine = enterOf(el);
  if (!mine) { if (at !== undefined) el.at = at; if (len !== undefined) el.len = len; return; }
  if (at !== undefined) mine.delay = at;
  if (len !== undefined && 'time' in mine) mine.time = len;
}
