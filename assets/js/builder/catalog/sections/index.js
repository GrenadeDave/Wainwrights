/* Ready-made sections. Each is only a starting point: once it is on the page
   it is ordinary elements that can be moved, restyled or deleted. */
import { HEROES } from './heroes.js';
import { LISTS } from './lists.js';
import { STORIES } from './stories.js';
import { REACH } from './reach.js';
import { MOVING } from './moving.js';
import { boxOf } from '../../model/grid.js';

export const SECTIONS = { ...HEROES, ...LISTS, ...STORIES, ...REACH, ...MOVING };
export const SECTION_GROUPS = [['Openers', Object.keys(HEROES)], ['What you offer', Object.keys(LISTS)], ['About you', Object.keys(STORIES)], ['Get in touch', Object.keys(REACH)], ['Sliders, pop-ups and scroll scenes', Object.keys(MOVING)]];

export function makeSection(id, next, data = {}) {
  const made = SECTIONS[id].make(data), els = made.els.flat(), groups = new Map();
  const bottom = els.length ? boxOf(els.map((e) => e.f)) : { y: 0, h: 0 };
  return {
    id: next('s'), name: SECTIONS[id].label, rows: made.rows || bottom.y + bottom.h + 10, prows: 0, fill: made.fill || 't:bg', image: null, shade: 50, back: made.back || null, enter: null, gap: 0.08, pop: made.pop || '', popwait: 8, popsize: made.popsize || 'medium', pin: made.pin || 0, own: false,
    els: els.map((e) => {
      if (e.g && !groups.has(e.g)) groups.set(e.g, next('g'));
      return { ...structuredClone(e), id: next('e'), g: groups.get(e.g) || '' };
    }),
  };
}
