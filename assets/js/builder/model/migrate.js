/* Opens designs made with the first editor (versions 1 and 2), which knew one
   arrangeable page, fixed headings and no pictures. */
const SECTIONS = ['hero', 'features', 'services', 'products', 'about', 'testimonials', 'pricing', 'faq', 'cta'];
const USUAL = { features: true, services: true, about: true, cta: true };
const TONE = { accent: 'accent', ink: 'ink', soft: 'soft' };

export function migrate(s) {
  if (s.state && s.builder) return migrate(s.state);         // a project.json from a download
  if (!s.business || s.layouts || Number(s.version) >= 3) return s;
  const old = s.layout || {}, banners = old.banners || [], on = s.sections || {}, pages = s.pages || {}, st = s.style || {}, n = s.notes || {};
  const order = Array.isArray(old.order) ? old.order : SECTIONS.filter((k) => k === 'hero' || (k in on ? on[k] : USUAL[k]));
  const home = order.map((token) => {
    const span = (old.spans || {})[token];
    const b = banners.find((x) => x.id === token);
    if (!b) return { type: token, span };
    const text = b.kind === 'announce' ? { title: b.text, cta: b.cta } : { kicker: b.kicker, title: b.title, lede: b.text, cta: b.cta };
    return { type: b.kind, span, tone: TONE[b.style], text };
  });
  return {
    version: 3, business: s.business, items: s.items, content: s.content,
    pages: Object.fromEntries(['services', 'products', 'about', 'contact'].filter((k) => k in pages).map((k) => [k, { on: pages[k] }])),
    legal: { on: pages.policies !== false },
    layouts: { home },
    style: { ...st, motion: st.anim_level, reveal: st.anim_type },
    notes: { kind: n.mode, url: n.existing_url, changes: n.changes },
  };
}
