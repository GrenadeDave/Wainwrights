/* Small live copies of the pieces and sections in the Add panel. They are drawn
   by the same code as the page, in the person's own colours and fonts, and only
   once they scroll into view. */
import { button, shape, text } from '../catalog/elements.js';
import { EFFECTS, fitsType, startingEffect } from '../catalog/effects/index.js';
import { PARTS } from '../catalog/parts.js';
import { makeSection } from '../catalog/sections/index.js';
import { boxOf } from '../model/grid.js';
import { mine } from '../store/library.js';
import { normalize } from '../model/normalize.js';
import { editorContext } from '../render/context.js';
import { siteTag } from '../render/page.js';
import { drawSection } from '../render/section.js';
import { siteCss } from '../render/css/index.js';
import { CANVAS_CSS } from './canvas-css.js';
import { findPicture } from './canvas.js';
import { pretend, pretendCss } from './pretend.js';
import { fxEngine } from '../render/fx-engine.js';

const RUNS = Object.fromEntries(Object.values(EFFECTS).filter((e) => e.run).map((e) => [e.id, e.run]));
/* What an effect is shown on: a button if it can have it, else words or a picture. */
function sample(e) {
  const on = e.group === 'back' ? [] : [startingEffect(e.id)];
  if (e.group === 'back') return [shape([0, 0, 40, 18], { fill: '' })];
  if (fitsType(e, 'button')) return [button('Button', [0, 0, 16, 7], {}, on)];
  if (fitsType(e, 'text')) return [text('h3', e.id === 'count' ? '250' : 'Your words', [0, 0, 18, 5], { size: 34, align: 'center' }, on)];
  return [shape([0, 0, 16, 9], { fill: 't:accent' }, fitsType(e, 'shape') ? on : [startingEffect('grow')])];
}
const hush = (e) => e.stopPropagation();
export function createDemos({ panel, store }) {
  let look = '', sheet = new CSSStyleSheet(), still = () => {}, pressing = false;
  const drawn = new WeakMap(), engines = new WeakMap();
  const eye = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) draw(x.target); }), { root: panel, rootMargin: '200px' });

  function draw(spot) {
    if (drawn.get(spot) === look || !spot.clientWidth) return;
    drawn.set(spot, look);
    const [kind, id] = spot.dataset.demo.split(':'), s = store.get();
    if (kind === 'mine' && !mine.get(id)) return;
    let n = 0;
    const next = (l) => `${l}${(n += 1) + 900000}`, own = kind === 'mine' ? mine.get(id) : null, fx = kind === 'fx' ? EFFECTS[id] : null, els = fx ? sample(fx) : kind === 'part' ? PARTS[id].make() : own?.els || null, alone = els?.length === 1 && els[0].type === 'text', full = els && boxOf(els.map((e) => e.f)), box = alone ? { ...full, w: Math.min(34, full.w) } : full;
    const raw = els ? { id: next('s'), name: 'x', back: fx?.group === 'back' ? startingEffect(id) : null, rows: box.h + 4, fill: 't:bg', els: els.map((e) => ({ ...e, id: next('e'), f: { ...e.f, w: alone ? Math.min(e.f.w, 34) : e.f.w, x: e.f.x - box.x + 1, y: e.f.y - box.y + 2 } })) } : own ? own.section : makeSection(id, next, { page: 'Page title' });
    const clean = normalize({ version: 4, business: s.business, pages: s.pages, style: { ...s.style, enter: '' }, sections: { home: [raw] } }), sec = clean.sections.home[0];
    const ctx = editorContext(clean, 'home', findPicture, { edit: true }), zoom = els ? Math.min(0.62, (spot.clientWidth - 16) / (box.w * 12.5), (spot.clientHeight - 10) / (box.h * 8)) : spot.clientWidth / 1244;
    const shadow = spot.shadowRoot || spot.attachShadow({ mode: 'open' });
    /* A demonstration press must not press the tile it sits in. */
    shadow.addEventListener('click', hush);
    const extra = new CSSStyleSheet();
    extra.replaceSync(`:host{display:grid!important;place-items:center;overflow:hidden}:host{background:${ctx.theme.bg}!important;position:relative!important}.site{min-height:0!important;zoom:${zoom};width:1244px;flex:none;background:none;pointer-events:none;${els ? `position:absolute;left:${(spot.clientWidth / zoom - box.w * 12.5) / 2 - 34.5}px;top:${(spot.clientHeight / zoom - (box.h + 4) * 8) / 2}px` : ''}}.is-empty span{display:none}.sec{${els && fx?.group !== 'back' ? 'background:none!important' : ''}}`);
    shadow.adoptedStyleSheets = [sheet, extra];
    shadow.innerHTML = `<div class="site js is-edit" ${siteTag(clean)}>${drawSection(ctx, sec, 0).replace(/tabindex="0"/g, '')}</div>`;
    engines.get(spot)?.stop();
    const engine = fxEngine(shadow.querySelector('.site'), RUNS, { edit: true, enter: false, off: () => !pressing, stay: true });
    engine.sync(); engines.set(spot, engine);
  }
  const redraw = () => {
    const s = store.get(), now = JSON.stringify(s.style);
    if (now !== look) { look = now; sheet = new CSSStyleSheet(); sheet.replaceSync(pretendCss(siteCss({ ...s, style: { ...s.style, enter: '' } }, editorContext(s, 'home', findPicture, { edit: true }).theme, undefined, true) + CANVAS_CSS)); }
    panel.querySelectorAll('[data-demo]').forEach((el) => { eye.unobserve(el); eye.observe(el); });
  };
  /* Shows the effect in a tile once. */
  function play(spot) {
    const e = EFFECTS[spot?.dataset.demo.split(':')[1]], el = spot?.shadowRoot?.querySelector('[data-el]');
    still();
    if (!e || !el || spot.dataset.demo[0] !== 'f') return;
    if (e.group === 'hover') still = pretend([el], 2400);
    else if (e.group === 'scroll') el.querySelector('.a').animate([{ translate: '0 30px', opacity: 0.1 }, { translate: '0 0', opacity: 1 }], { duration: 1100, easing: 'ease-out' });
    else if (e.group === 'enter') engines.get(spot).play(el);
    else if (e.group === 'click') { pressing = true; el.querySelector('.skin').click(); pressing = false; if (e.id === 'press') el.animate([{ scale: 1 }, { scale: 0.9 }, { scale: 1 }], 300); } else if (e.id === 'ticker') { const stop = engines.get(spot).run(el, 'ticker'); setTimeout(stop, 4000); }
  }
  return { draw: redraw, play };
}
