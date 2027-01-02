/* Accepts anything (an old draft, a file someone edited by hand) and returns a
   design that is safe to draw: known choices, sane lengths, unique ids. */
import { PAGES } from '../catalog/pages.js';
import { LISTS, LIST_IDS } from '../catalog/items.js';
import { BLOCKS, BLOCK_LIMIT } from '../catalog/blocks.js';
import { PALETTES, CUSTOM } from '../catalog/palettes.js';
import { FONTS } from '../catalog/fonts.js';
import { ALIGN, CONTENT, GOALS, LINKS, PICTURE_PLACE, PICTURE_SIDE, SITE_KIND, SPANS, STYLE_OPTIONS, TONES, values } from '../catalog/options.js';
import { clip } from './text.js';
import { normalizeHex } from './color.js';
import { freshState, newBlock, VERSION } from './state.js';
import { migrate } from './migrate.js';

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const pick = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);
const picture = (v) => (v && /^img-[a-z0-9-]{4,60}$/.test(v.id) ? { id: v.id, alt: clip(v.alt, 160) } : null);

function block(raw, id, type) {
  const def = BLOCKS[type], out = newBlock(id, type);
  out.span = pick(Number(raw.span), values(SPANS), 12);
  out.tone = pick(raw.tone, values(TONES), 'auto');
  out.align = pick(raw.align, values(ALIGN), 'left');
  const text = obj(raw.text);
  for (const f of def.fields) if (!f.bind && typeof text[f.key] === 'string') out.text[f.key] = clip(text[f.key], f.max);
  if (def.picture) out.picture = picture(raw.picture);
  if (def.pictures) out.pictures = (Array.isArray(raw.pictures) ? raw.pictures : []).map(picture).filter(Boolean).slice(0, def.pictures);
  if (def.place) out.place = pick(raw.place, values(PICTURE_PLACE), 'beside');
  if (def.side) out.side = pick(raw.side, values(PICTURE_SIDE), 'right');
  if (def.link) {
    out.link = pick(raw.link, [...values(LINKS), ...PAGES.map((p) => `page:${p.id}`)], 'auto');
    out.url = clip(raw.url, 300);
  }
  return out;
}

export function normalize(input) {
  const d = freshState(), raw = obj(migrate(obj(input)));
  const b = obj(raw.business), pages = obj(raw.pages), legal = obj(raw.legal), layouts = obj(raw.layouts);
  const items = obj(raw.items), st = obj(raw.style), n = obj(raw.notes);

  const seen = new Set();
  const nextId = () => { let i = 1; while (seen.has(`b${i}`)) i += 1; return `b${i}`; };
  const given = PAGES.flatMap((p) => (Array.isArray(layouts[p.id]) ? layouts[p.id] : [])).map((x) => obj(x).id).filter((id) => /^b\d{1,5}$/.test(id));
  const layout = (p) => {
    const list = Array.isArray(layouts[p.id]) ? layouts[p.id] : d.layouts[p.id].map((x) => ({ ...x, id: '' }));
    return list.map(obj).filter((x) => Object.hasOwn(BLOCKS, x.type)).slice(0, BLOCK_LIMIT).map((x) => {
      let id = /^b\d{1,5}$/.test(x.id) && !seen.has(x.id) ? x.id : '';
      if (!id) { given.forEach((g) => seen.add(g)); id = nextId(); }
      seen.add(id);
      return block(x, id, x.type);
    });
  };

  return {
    version: VERSION,
    business: {
      name: clip(b.name, 80), tagline: clip(b.tagline, 120), about: clip(b.about, 900), phone: clip(b.phone, 40), email: clip(b.email, 160),
      address: clip(b.address, 140), hours: clip(b.hours, 140), goal: pick(b.goal, values(GOALS), d.business.goal), logo: picture(b.logo),
    },
    pages: Object.fromEntries(PAGES.map((p) => {
      const r = obj(pages[p.id]);
      return [p.id, { on: p.fixed || (typeof r.on === 'boolean' ? r.on : p.on), label: typeof r.label === 'string' ? clip(r.label, 24) : p.label }];
    })),
    legal: { on: typeof legal.on === 'boolean' ? legal.on : true, privacy: clip(legal.privacy, 6000), terms: clip(legal.terms, 6000) },
    layouts: Object.fromEntries(PAGES.map((p) => [p.id, layout(p)])),
    items: Object.fromEntries(LIST_IDS.map((k) => {
      const rows = Array.isArray(items[k]) ? items[k] : d.items[k];
      return [k, rows.slice(0, LISTS[k].max).map(obj).map((row) => {
        const out = Object.fromEntries(LISTS[k].fields.map((f) => [f.key, clip(row[f.key], f.max)]));
        if (LISTS[k].picture) out.picture = picture(row.picture);
        return out;
      })];
    })),
    style: {
      palette: pick(st.palette, [...Object.keys(PALETTES), CUSTOM], d.style.palette),
      accent: normalizeHex(st.accent, d.style.accent),
      font: pick(st.font, Object.keys(FONTS), d.style.font),
      ...Object.fromEntries(Object.entries(STYLE_OPTIONS).map(([k, o]) => [k, pick(st[k], values(o.options), o.options[0][0])])),
    },
    content: pick(raw.content, values(CONTENT), d.content),
    notes: { kind: pick(n.kind, values(SITE_KIND), 'new'), url: clip(n.url, 200), changes: clip(n.changes, 1500) },
  };
}
