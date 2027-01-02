/* The planning estimate. Hours per piece are the Studio's; the rate comes from
   rates.js and the payment terms from plan-terms.js. */
import { PAGES, pageDef } from '../catalog/pages.js';
import { PLAN_TERMS } from '../catalog/plan-terms.js';
import { CUSTOM } from '../catalog/palettes.js';
import { plural } from './text.js';
import { split } from './money.js';

const PAGE_HOURS = { home: 2.5, services: 2, products: 2.5, about: 1, contact: 1.5 };
const LEGAL_HOURS = 1, BLOCK_HOURS = 0.5, ITEM_HOURS = 0.25, FREE_ITEMS = 3;
const HOME_INCLUDES = ['hero', 'cta'];                     // and a preview of any page that is already on
const half = (h) => Math.round(h * 2) / 2;

/* Blocks beyond the ones a page's own hours already cover. */
export function extraBlocks(s) {
  let extra = 0;
  for (const p of PAGES) {
    if (!s.pages[p.id].on) continue;
    const covered = new Set(p.id === 'home' ? [...HOME_INCLUDES, ...PAGES.filter((x) => s.pages[x.id].on).map((x) => x.id)] : pageDef(p.id).start);
    for (const b of s.layouts[p.id]) if (!covered.delete(b.type)) extra += 1;
  }
  return extra;
}

export function estimate(s, rate) {
  const lines = [], add = (label, hours) => { if (hours > 0) lines.push({ label, hours }); };
  for (const p of PAGES) if (s.pages[p.id].on) add(p.id === 'home' ? 'Home page' : p.id === 'contact' ? 'Contact page and form' : `${s.pages[p.id].label || p.label} page`, PAGE_HOURS[p.id]);
  if (s.legal.on) add('Privacy and terms pages', LEGAL_HOURS);
  const extra = extraBlocks(s);
  add(plural(extra, 'extra block'), extra * BLOCK_HOURS);
  const items = ['services', 'products'].reduce((n, k) => n + Math.max(0, s.items[k].length - FREE_ITEMS), 0);
  add(plural(items, 'extra service or product', 'extra services or products'), items * ITEM_HOURS);
  if (s.style.motion === 'lively') add('Lively movement and polish', 1);
  if (s.style.palette === CUSTOM) add('Your own colour', 0.5);
  if (s.content === 'some') add('Tidying words and photos', 2);
  if (s.content === 'help') add('Writing words and choosing photos', 4);
  if (s.notes.kind === 'existing') add('Checking and moving your old site', 2);

  const hours = half(lines.reduce((sum, l) => sum + l.hours, 0)), low = Math.max(1, half(hours * 0.85)), high = half(hours * 1.25);
  const cents = (h) => Math.round(h * rate * 100), total = cents(hours), saving = Math.round(total * PLAN_TERMS.payInFullOff);
  return {
    lines, rate, hours, low, high, total, lowCents: cents(low), highCents: cents(high), saving, inFull: total - saving,
    plans: total >= PLAN_TERMS.planFrom * 100 ? PLAN_TERMS.months.map((months) => ({ months, ...split(total, months) })) : [],
  };
}
