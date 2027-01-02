/* The planning estimate. Hours per piece are the Studio's; the rate comes from
   rates.js and the payment terms from plan-terms.js. */
import { PAGES, pageDef } from '../catalog/pages.js';
import { PLAN_TERMS } from '../catalog/plan-terms.js';
import { effectsUsed } from '../render/used.js';
import { plural } from './text.js';
import { split } from './money.js';

const PAGE_HOURS = { home: 2.5, services: 2, products: 2.5, about: 1, contact: 1.5 };
const LEGAL_HOURS = 1, SECTION_HOURS = 0.5, EFFECT_HOURS = 0.25, FREE_EFFECTS = 8;
const half = (h) => Math.round(h * 2) / 2;

/* Sections beyond the ones a page's own hours already cover: four on Home. */
export function extraSections(s) {
  return PAGES.filter((p) => s.pages[p.id].on).reduce((n, p) => n + Math.max(0, s.sections[p.id].filter((x) => x.els.length).length - (p.id === 'home' ? 4 : pageDef(p.id).start.length)), 0);
}

export function estimate(s, rate) {
  const lines = [], add = (label, hours) => { if (hours > 0) lines.push({ label, hours }); };
  for (const p of PAGES) if (s.pages[p.id].on) add(p.id === 'home' ? 'Home page' : p.id === 'contact' ? 'Contact page and form' : `${s.pages[p.id].label || p.label} page`, PAGE_HOURS[p.id]);
  if (s.legal.on) add('Privacy and terms pages', LEGAL_HOURS);
  const extra = extraSections(s), fancy = Math.max(0, effectsUsed(s).length - FREE_EFFECTS);
  add(plural(extra, 'extra section'), extra * SECTION_HOURS);
  add(plural(fancy, 'extra kind of effect', 'extra kinds of effect'), fancy * EFFECT_HOURS);
  if (Object.values(s.style.own).some(Boolean)) add('Your own colours', 0.5);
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
