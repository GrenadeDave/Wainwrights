/* Small live copies of the pieces and sections in the Add panel. They are drawn
   by the same code as the page, in the person's own colours and fonts, and only
   once they scroll into view. */
import { EFFECTS } from '../catalog/effects/index.js';
import { PARTS } from '../catalog/parts.js';
import { makeSection } from '../catalog/sections/index.js';
import { boxOf } from '../model/grid.js';
import { normalize } from '../model/normalize.js';
import { editorContext } from '../render/context.js';
import { siteTag } from '../render/page.js';
import { drawSection } from '../render/section.js';
import { siteCss } from '../render/css/index.js';
import { CANVAS_CSS } from './canvas-css.js';
import { findPicture } from './canvas.js';
import { fxEngine } from '../render/fx-engine.js';

const RUNS = Object.fromEntries(Object.values(EFFECTS).filter((e) => e.run).map((e) => [e.id, e.run]));
export function createDemos({ panel, store }) {
  let look = '', sheet = '';
  const drawn = new WeakMap();
  const eye = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) draw(x.target); }), { root: panel, rootMargin: '200px' });

  function draw(spot) {
    if (drawn.get(spot) === look || !spot.clientWidth) return;
    drawn.set(spot, look);
    const [kind, id] = spot.dataset.demo.split(':'), s = store.get();
    let n = 0;
    const next = (l) => `${l}${(n += 1) + 900000}`, els = kind === 'part' ? PARTS[id].make() : null, alone = els?.length === 1 && els[0].type === 'text', full = els && boxOf(els.map((e) => e.f)), box = alone ? { ...full, w: Math.min(34, full.w) } : full;
    const raw = els ? { id: next('s'), name: 'x', rows: box.h + 4, fill: 't:bg', els: els.map((e) => ({ ...e, id: next('e'), f: { ...e.f, w: alone ? Math.min(e.f.w, 34) : e.f.w, x: e.f.x - box.x + 1, y: e.f.y - box.y + 2 } })) } : makeSection(id, next, { page: 'Page title' });
    const clean = normalize({ version: 4, business: s.business, pages: s.pages, style: { ...s.style, enter: '' }, sections: { home: [raw] } }), sec = clean.sections.home[0];
    const ctx = editorContext(clean, 'home', findPicture, { edit: true }), zoom = els ? Math.min(0.62, (spot.clientWidth - 16) / (box.w * 12.5), (spot.clientHeight - 10) / (box.h * 8)) : spot.clientWidth / 1244;
    const shadow = spot.shadowRoot || spot.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${sheet}:host{display:grid!important;place-items:center;overflow:hidden}:host{background:${ctx.theme.bg}!important;position:relative}.site{min-height:0!important;zoom:${zoom};width:1244px;flex:none;background:none;pointer-events:none;${els ? `position:absolute;left:${(spot.clientWidth / zoom - box.w * 12.5) / 2 - 34.5}px;top:${(spot.clientHeight / zoom - (box.h + 4) * 8) / 2}px` : ''}}.is-empty span{display:none}.sec{${els ? 'background:none!important' : ''}}</style><div class="site js is-edit" ${siteTag(clean)}>${drawSection(ctx, sec, 0).replace(/tabindex="0"/g, '')}</div>`;
    fxEngine(shadow.querySelector('.site'), RUNS, { edit: true, enter: false, off: () => true, stay: true }).sync();
  }
  return () => {
    const s = store.get(), now = JSON.stringify(s.style);
    if (now !== look) { look = now; sheet = siteCss({ ...s, style: { ...s.style, enter: '' } }, editorContext(s, 'home', findPicture, { edit: true }).theme, undefined, true) + CANVAS_CSS; }
    panel.querySelectorAll('[data-demo]').forEach((el) => { eye.unobserve(el); eye.observe(el); });
  };
}
