/* Accepts anything (an old draft, a file someone edited by hand) and returns a
   design that is safe to draw: known choices, sane sizes, unique ids. */
import { PAGES } from '../catalog/pages.js';
import { ELEMENTS } from '../catalog/elements.js';
import { PROPS, SHARED } from '../catalog/props.js';
import { BACKS, EFFECTS, fitsType, SECTION_ENTERS } from '../catalog/effects/index.js';
import { PALETTES, SITE_COLORS } from '../catalog/palettes.js';
import { FONTS } from '../catalog/fonts.js';
import { CONTENT, GOALS, LINKS, SITE_KIND, STYLE_OPTIONS, values } from '../catalog/options.js';
import { clip } from './text.js';
import { normalizeHex } from './color.js';
import { cleanColor } from './paint.js';
import { clampTo, cleanFrame, LIMIT } from './grid.js';
import { cleanRuns } from './runs.js';
import { freshState, VERSION } from './state.js';
import { migrate } from './migrate.js';

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const pick = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);
const flag = (v, fallback) => (typeof v === 'boolean' ? v : fallback);
const picture = (v) => (v && /^img-[a-z0-9-]{4,60}$/.test(v.id) ? { id: v.id, alt: clip(v.alt, 160) } : null);

export function cleanProp(p, v) {
  if (p.kind === 'num') { const n = v === '' || v === null || v === undefined ? NaN : Number(v); return n === p.def ? n : Number.isFinite(n) ? clampTo(Math.round(n * 1000) / 1000, p.min, p.max) : p.def; }
  if (p.kind === 'pick') return pick(v, values(p.options), p.def);
  if (p.kind === 'flag') return flag(v, p.def);
  if (p.kind === 'color') return cleanColor(v, p.def);
  return typeof v === 'string' ? clip(v, p.max) : p.def;
}
const props = (defs, raw) => Object.fromEntries(Object.entries(defs).map(([k, p]) => [k, cleanProp(p, raw[k])]));
const effect = (raw) => (Object.hasOwn(EFFECTS, obj(raw).id) ? { id: raw.id, ...props(EFFECTS[raw.id].fields, raw) } : null);

const LINK_IDS = [...values(LINKS), ...PAGES.map((p) => `page:${p.id}`)];
function element(raw, id) {
  const { type } = raw, seen = new Set(), out = {
    id, type, f: cleanFrame(raw.f) || cleanFrame({}), p: cleanFrame(raw.p, 'p'), g: /^g\d{1,6}$/.test(raw.g) ? raw.g : '',
    hide: pick(raw.hide, ['', 'phone', 'computer'], ''), lock: flag(raw.lock, false), rot: cleanProp(SHARED.rot, raw.rot), op: cleanProp(SHARED.op, raw.op),
    st: props(PROPS[type], obj(raw.st)),
    fx: arr(raw.fx).map(effect).filter((e) => e && fitsType(EFFECTS[e.id], type) && !seen.has(e.id) && seen.add(e.id)),
  };
  /* One way in is enough: the last one chosen wins. */
  const ways = out.fx.filter((e) => EFFECTS[e.id].group === 'enter');
  if (ways.length > 1) out.fx = out.fx.filter((e) => EFFECTS[e.id].group !== 'enter' || e === ways.at(-1));
  if (ELEMENTS[type].link) { out.link = pick(raw.link, LINK_IDS, type === 'button' ? 'auto' : ''); out.url = clip(raw.url, 300); }
  if (type === 'text') out.text = cleanRuns(raw.text);
  if (type === 'button') out.label = clip(raw.label, 80).replace(/\n/g, ' ');
  if (type === 'image') out.pic = picture(raw.pic);
  if (type === 'faq') out.items = arr(raw.items).slice(0, 30).map((r) => ({ q: clip(obj(r).q, 200), a: clip(obj(r).a, 1200) }));
  if (type === 'embed') out.video = clip(raw.video, 300);
  return out;
}

export function normalize(input) {
  const raw = obj(migrate(obj(input))), d = freshState();
  const b = obj(raw.business), pages = obj(raw.pages), legal = obj(raw.legal), given = obj(raw.sections), st = obj(raw.style), n = obj(raw.notes);
  const own0 = st.palette === 'custom' ? { accent: st.accent } : obj(st.own);

  const seen = new Set(), ids = JSON.stringify(given).match(/"[se]\d{1,6}"/g) || [];
  let top = Math.max(0, ...ids.map((x) => Number(x.slice(2, -1))));
  const own = (id, letter) => { const ok = typeof id === 'string' && new RegExp(`^${letter}\\d{1,6}$`).test(id) && !seen.has(id) ? id : `${letter}${top += 1}`; seen.add(ok); return ok; };
  const section = (r) => {
    const els = arr(r.els).map(obj).filter((e) => Object.hasOwn(ELEMENTS, e.type)).slice(0, LIMIT.els).map((e) => element(e, own(e.id, 'e')));
    const low = Math.max(0, ...els.map((e) => e.f.y + e.f.h)), phoneLow = Math.max(0, ...els.map((e) => (e.p ? e.p.y + e.p.h : 0)));
    const back = effect(r.back), enter = effect(r.enter);
    return {
      id: own(r.id, 's'), name: clip(r.name, 40) || 'Section', rows: clampTo(Math.round(Number(r.rows)) || 50, Math.max(3, low), LIMIT.rows * 2), prows: r.own ? clampTo(Math.round(Number(r.prows)) || 0, phoneLow, LIMIT.rows * 4) : 0,
      fill: cleanColor(r.fill, 't:bg') || 't:bg', image: picture(r.image), shade: clampTo(Number.isFinite(Number(r.shade)) ? Math.round(Number(r.shade)) : 50, 0, 95), back: back && BACKS.includes(EFFECTS[back.id]) ? back : null,
      enter: enter && SECTION_ENTERS.includes(EFFECTS[enter.id]) ? enter : null, gap: Number.isFinite(Number(r.gap ?? 0.08)) ? clampTo(Number(r.gap ?? 0.08), 0, 0.6) : 0.08, own: flag(r.own, false), els,
    };
  };

  return {
    version: VERSION,
    business: {
      name: clip(b.name, 80), tagline: clip(b.tagline, 120), about: clip(b.about, 900), phone: clip(b.phone, 40), email: clip(b.email, 160),
      address: clip(b.address, 140), hours: clip(b.hours, 140), goal: pick(b.goal, values(GOALS), d.business.goal), logo: picture(b.logo),
    },
    pages: Object.fromEntries(PAGES.map((p) => {
      const r = obj(pages[p.id]);
      return [p.id, { on: p.fixed || flag(r.on, p.on), label: typeof r.label === 'string' ? clip(r.label, 24) : p.label }];
    })),
    legal: { on: flag(legal.on, true), privacy: clip(legal.privacy, 6000), terms: clip(legal.terms, 6000) },
    sections: Object.fromEntries(PAGES.map((p) => [p.id, (Array.isArray(given[p.id]) ? given[p.id] : d.sections[p.id].map((x) => ({ ...x, id: '', els: x.els.map((e) => ({ ...e, id: '' })) }))).map(obj).slice(0, LIMIT.sections).map(section)])),
    style: {
      palette: pick(st.palette === 'custom' ? 'slate' : st.palette, Object.keys(PALETTES), d.style.palette), own: Object.fromEntries(SITE_COLORS.map(([k]) => [k, /^#[0-9a-f]{3,6}$/i.test(own0[k]) ? normalizeHex(own0[k], '') : ''])), font: pick(st.font, Object.keys(FONTS), d.style.font),
      ...Object.fromEntries(Object.entries(STYLE_OPTIONS).map(([k, o]) => [k, pick(st[k], values(o.options), o.options[0][0])])),
    },
    content: pick(raw.content, values(CONTENT), d.content),
    notes: { kind: pick(n.kind, values(SITE_KIND), 'new'), url: clip(n.url, 200), changes: clip(n.changes, 1500) },
  };
}
