/* Changes to whole sections. */
import { makeSection } from '../catalog/sections/index.js';
import { LIMIT } from './grid.js';
import { findSection } from './paths.js';
import { fixPhone } from './els.js';
import { clone, idMaker } from './state.js';

export function addSection(s, page, id, index) {
  const list = s.sections[page];
  if (list.length >= LIMIT.sections) return null;
  const made = makeSection(id, idMaker(s), { page: s.pages[page].label });
  list.splice(Math.max(0, Math.min(list.length, index ?? list.length)), 0, made);
  return made.id;
}
export function removeSection(s, id) { const at = findSection(s, id); at.list.splice(at.index, 1); }
export function moveSection(s, id, index) {
  const at = findSection(s, id), to = Math.max(0, Math.min(at.list.length - 1, index));
  if (to === at.index) return false;
  at.list.splice(to, 0, at.list.splice(at.index, 1)[0]);
  return true;
}
export function duplicateSection(s, id) {
  const at = findSection(s, id), next = idMaker(s), groups = new Map();
  if (at.list.length >= LIMIT.sections) return null;
  const copy = { ...clone(at.sec), id: next('s') };
  copy.els = copy.els.map((e) => { if (e.g && !groups.has(e.g)) groups.set(e.g, next('g')); return { ...e, id: next('e'), g: groups.get(e.g) || '' }; });
  at.list.splice(at.index + 1, 0, copy);
  return copy.id;
}
/* Cannot be shorter than what is in it. */
export function setRows(s, id, rows, key) {
  const { sec } = findSection(s, id);
  if (key === 'p') fixPhone(sec);
  const low = Math.max(4, ...sec.els.filter((e) => e[key]).map((e) => e[key].y + e[key].h));
  sec[key === 'f' ? 'rows' : 'prows'] = Math.max(low, Math.round(rows));
}
