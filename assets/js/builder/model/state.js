/* The shape of a design, and a fresh one.

   section  { id, name, rows, prows, fill, image, shade, back, own, els }
   element  { id, type, f, p, g, hide, lock, rot, op, st, fx, link, url, ... }
            f and p are its place on a computer and on a phone ({x,y,w,h} in
            grid cells). Later in els means further forward.
   pop, pin a section can be a pop-up, or stay put while the page scrolls
   at, len  an element's own start and length on the timeline, in seconds
   own      the phone places were set by hand; otherwise model/phone.js works
            them out. */
import { SITE_COLORS } from '../catalog/palettes.js';
import { PAGES } from '../catalog/pages.js';
import { STYLE_OPTIONS } from '../catalog/options.js';
import { blankPage } from './pages.js';
import { makeSection } from '../catalog/sections/index.js';

export const VERSION = 4;
export const clone = (v) => structuredClone(v);
export const siteName = (s) => s.business.name.trim() || 'Your Business';

/* The next free number for ids, which are never reused inside one design. */
export const allSections = (s) => Object.values(s.sections).flat();
export function idMaker(s) {
  let n = Math.max(0, ...allSections(s).flatMap((sec) => [sec.id, ...sec.els.flatMap((e) => [e.id, e.g])]).map((id) => Number(String(id || '').slice(1)) || 0));
  return (letter) => `${letter}${n += 1}`;
}
export function freshState() {
  const s = {
    version: VERSION,
    business: { trade: '', name: '', tagline: '', about: '', phone: '', email: '', address: '', hours: '', goal: 'calls', logo: null, booking: '', payment: '', formTo: '' },
    pages: Object.fromEntries(PAGES.map((p) => [p.id, blankPage(p.label, p.on)])),
    order: PAGES.map((p) => p.id),
    menu: { links: [], button: { label: '', link: 'auto', url: '' } },
    footer: { look: 'columns', about: '', pages: true, contact: true, social: [], small: '' },
    site: { url: '' },
    legal: { on: true, privacy: '', terms: '' },
    sections: Object.fromEntries(PAGES.map((p) => [p.id, []])),
    style: { palette: 'ember', own: Object.fromEntries(SITE_COLORS.map(([k]) => [k, ''])), font: 'studio', ...Object.fromEntries(Object.entries(STYLE_OPTIONS).map(([k, o]) => [k, o.options[0][0]])) },
    content: 'some',
    notes: { kind: 'new', url: '', changes: '' },
  };
  const next = idMaker(s);
  for (const p of PAGES) s.sections[p.id] = p.start.map((id) => makeSection(id, next, { page: p.label }));
  return s;
}
