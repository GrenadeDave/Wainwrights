/* Turns the answers of the guided start into a whole site. */
import { tradeOf } from '../catalog/trades.js';
import { PAGES } from '../catalog/pages.js';
import { makeSection } from '../catalog/sections/index.js';
import { ideasFor, townOf } from './phrases.js';
import { putTheme } from './look.js';
import { idMaker } from './state.js';

/* a: { trade, name, area, phone, email, logo, theme, look, pages } */
export function buildFrom(d, a) {
  const t = tradeOf(a.trade), b = d.business, known = t.id !== 'other';
  Object.assign(b, { trade: t.id, name: a.name.trim(), address: a.area.trim(), phone: a.phone.trim(), email: a.email.trim(), goal: t.goal, logo: a.logo ? { id: a.logo, alt: '' } : b.logo });
  const town = townOf(b.address), line = known ? (town ? `${t.work} in ${town}` : `Get ${t.get}`) : '', intro = known ? ideasFor(d, 'p', 'plain')[0] || ideasFor(d, 'p', 'plain')[1] : '';
  if (known) { b.tagline = line.slice(0, 120); b.about = intro; }
  const rows = (list) => (known ? list.map(([name, desc]) => ({ name, desc })) : undefined);
  const words = {
    hero: { title: line, text: intro, cta: t.cta }, photo: { title: line, text: intro, cta: t.cta }, centre: { title: line, text: intro, cta: t.cta },
    services: { text: known ? 'Not sure which one you need? Ask, and we will tell you.' : '', rows: rows(t.does) }, features: { title: known ? 'What you can expect' : '', text: known ? 'Three things we care about.' : '', rows: rows(t.why) }, cta: { cta: t.cta },
  };
  for (const p of PAGES) if (!p.fixed) d.pages[p.id].on = a.pages.includes(p.id);
  const next = idMaker({ sections: {} });
  for (const p of PAGES) d.sections[p.id] = (p.fixed ? t.home : p.start).map((id) => makeSection(id, next, { page: p.label, ...words[id] }));
  /* A button to a page that is off would only lead to the contact page twice. */
  if (!a.pages.includes('services')) for (const sec of d.sections.home) for (const e of sec.els) if (e.link === 'page:services') { e.link = 'auto'; e.label = 'Get in touch'; }
  if (a.theme) putTheme(d, a.theme);
  if (a.look) d.style.mood = 'light', d.style.own = { ...a.look.own };
}
