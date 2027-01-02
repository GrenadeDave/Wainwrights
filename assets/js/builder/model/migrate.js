/* Opens designs from the earlier editors. Versions 1 to 3 stacked whole blocks;
   each block becomes the matching ready-made section, with its words kept. */
import { PAGES } from '../catalog/pages.js';
import { makeSection } from '../catalog/sections/index.js';

const SECTIONS = ['hero', 'features', 'services', 'products', 'about', 'testimonials', 'pricing', 'faq', 'cta'];
const USUAL = { features: true, services: true, about: true, cta: true };
const NOW = { pagehead: 'title', media: 'about', text: 'words' };
const LIST = { features: 'features', services: 'services', products: 'products', testimonials: 'testimonials', pricing: 'pricing', faq: 'faqs' };
const FILL = { accent: 't:accent', ink: 't:ink', soft: 't:soft', panel: 't:surface', plain: 't:bg' };
const FONT = { studio: 'studio', industrial: 'industrial', modern: 'modern', classic: 'classic' };

/* Versions 1 and 2: one arrangeable page. */
function blocksOf(s) {
  const old = s.layout || {}, banners = old.banners || [], on = s.sections || {};
  const order = Array.isArray(old.order) ? old.order : SECTIONS.filter((k) => k === 'hero' || (k in on ? on[k] : USUAL[k]));
  return { home: order.map((token) => {
    const b = banners.find((x) => x.id === token);
    return b ? { type: b.kind, tone: b.style, text: b.kind === 'announce' ? { title: b.text } : { title: b.title, lede: b.text, cta: b.cta } } : { type: token, text: {} };
  }) };
}
function sectionOf(block, s, next, page) {
  const id = NOW[block.type] || block.type, t = block.text || {}, b = s.business || {}, hero = id === 'hero', about = block.type === 'about';
  const rows = (s.items?.[LIST[block.type]] || []).map((r) => ({ name: r.name ?? r.title ?? r.who, desc: r.desc ?? r.text ?? r.body ?? r.details, price: r.price, picture: r.picture, quote: r.quote ?? r.text, q: r.q ?? r.question, a: r.a ?? r.answer }));
  let made;
  try { made = makeSection(id, next, { title: t.title ?? (hero ? b.tagline : undefined), text: t.lede ?? t.body ?? (hero || about ? b.about : undefined), cta: t.cta, kicker: t.kicker, page: page.label, picture: block.picture, pictures: block.pictures, rows }); } catch { return null; }
  return FILL[block.tone] ? { ...made, fill: FILL[block.tone] } : made;
}
export function migrate(s) {
  if (s.state && s.builder) return migrate(s.state);         // a project.json from a download
  if (!s.business || Number(s.version) >= 4) return s;
  const old = !s.layouts, blocks = old ? blocksOf(s) : s.layouts, pages = s.pages || {}, st = s.style || {}, n = s.notes || {};
  let c = 0;
  const next = (letter) => `${letter}${c += 1}`, sections = {};
  for (const p of PAGES) sections[p.id] = Array.isArray(blocks[p.id]) ? blocks[p.id].map((b) => sectionOf(b, s, next, p)).filter(Boolean) : p.start.map((id) => sectionOf({ type: id }, s, next, p));
  return {
    version: 4, business: s.business, content: s.content, sections,
    pages: old ? Object.fromEntries(['services', 'products', 'about', 'contact'].filter((k) => k in pages).map((k) => [k, { on: pages[k] }])) : pages,
    legal: old ? { on: pages.policies !== false } : s.legal,
    style: { ...st, font: FONT[st.font], header: 'solid', enter: { slide: 'move', stagger: 'move', fade: 'fade', scale: 'zoom' }[st.reveal ?? st.anim_type] && (st.motion ?? st.anim_level) !== 'off' ? { slide: 'move', stagger: 'move', fade: 'fade', scale: 'zoom' }[st.reveal ?? st.anim_type] : '' },
    notes: old ? { kind: n.mode, url: n.existing_url, changes: n.changes } : n,
  };
}
