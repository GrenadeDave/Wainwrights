/* The shape of a design, and a fresh one. */
import { PAGES } from '../catalog/pages.js';
import { LISTS, LIST_IDS } from '../catalog/items.js';
import { STYLE_OPTIONS } from '../catalog/options.js';

export const VERSION = 3;
export const clone = (v) => structuredClone(v);
export const siteName = (s) => s.business.name.trim() || 'Your Business';

export const newBlock = (id, type, extra = {}) => ({ id, type, span: 12, tone: 'auto', align: 'left', text: {}, ...extra });

export function freshState() {
  let n = 0;
  return {
    version: VERSION,
    business: { name: '', tagline: '', about: '', phone: '', email: '', address: '', hours: '', goal: 'calls', logo: null },
    pages: Object.fromEntries(PAGES.map((p) => [p.id, { on: p.on, label: p.label }])),
    legal: { on: true, privacy: '', terms: '' },
    layouts: Object.fromEntries(PAGES.map((p) => [p.id, p.start.map((type) => newBlock(`b${n += 1}`, type))])),
    items: Object.fromEntries(LIST_IDS.map((k) => [k, clone(LISTS[k].sample)])),
    style: { palette: 'ember', accent: '#c2410c', font: 'studio', ...Object.fromEntries(Object.entries(STYLE_OPTIONS).map(([k, o]) => [k, o.options[0][0]])) },
    content: 'some',
    notes: { kind: 'new', url: '', changes: '' },
  };
}

/* The pages that are on, in order. */
export const pagesOn = (s) => PAGES.filter((p) => p.fixed || s.pages[p.id].on).map((p) => ({ ...p, label: s.pages[p.id].label }));
