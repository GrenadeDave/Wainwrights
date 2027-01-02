/* A section and the elements on its grid. Elements are written in reading
   order, so screen readers and the keyboard follow the page; z-index keeps
   the layers the person chose. */
import { EFFECTS } from '../catalog/effects/index.js';
import { ELEMENTS } from '../catalog/elements.js';
import { POP_WIDTH } from '../catalog/options.js';
import { entranceOf, readingOrder } from '../model/timing.js';
import { popId } from './links.js';
import { colOf, rowOf } from '../model/grid.js';
import { luminance } from '../model/color.js';
import { paint } from '../model/paint.js';
import { placesOf } from '../model/phone.js';
import { esc, slugify } from '../model/text.js';
import { DRAW } from './draw.js';

/* Classes, CSS values, layers and script settings for a list of effects. */
export function effectParts(theme, list) {
  const color = (v) => paint(theme, v) || 'transparent', cls = [], vars = {}, run = {};
  let layers = '';
  for (const p of list) {
    const e = EFFECTS[p.id];
    cls.push(`fx-${p.id}`);
    if (e.mark) cls.push(e.mark(p));
    if (e.group === 'enter') cls.push('en');
    Object.assign(vars, e.vars?.(p, color));
    layers += e.layer || '';
    if (e.run) { const { id, ...rest } = p; run[id] = rest; }
  }
  return { cls: cls.join(' '), css: Object.entries(vars).map(([k, v]) => `;${k}:${v}`).join(''), layers, data: Object.keys(run).length ? ` data-fx="${esc(JSON.stringify(run))}"` : '' };
}
/* Elements with no entrance of their own use their section's, else the site's. */
export function effectsOf(s, el, order, sec) {
  const way = entranceOf(s, sec, el, order);
  return !way || el.fx.includes(way) ? el.fx : [...el.fx, way];
}

export function drawSection(ctx, sec, index) {
  const wide = placesOf(sec, 'f'), phone = placesOf(sec, 'p'), photo = sec.image && ctx.picture(sec.image.id), t = ctx.theme, fill = paint(t, sec.fill) || t.bg;
  const read = readingOrder(sec), deck = new Map(sec.els.map((e, i) => [e.id, i + 1]));
  const els = read.map((el, i) => {
    const fx = effectParts(t, effectsOf(ctx.state, el, i, sec)), skin = DRAW[el.type](ctx, sec, el, fx.layers);
    if (!skin) return '';
    const p = phone.places.get(el.id) || { x: 0, y: 0, w: 24, h: 4 };
    const look = `--c:${colOf(el.f)};--r:${rowOf(el.f)};--pc:${colOf(p)};--pr:${rowOf(p)};z-index:${deck.get(el.id)}${el.rot ? `;rotate:${el.rot}deg` : ''}${el.op < 100 ? `;opacity:${el.op / 100}` : ''}${fx.css}`;
    return `<div class="el is-${el.type}${el.hide ? ` no-${el.hide}` : ''} ${fx.cls}" style="${esc(look)}"${fx.data}${ctx.edit ? ` data-el="${el.id}" data-key="${el.id}" tabindex="0" role="group" aria-label="${ELEMENTS[el.type].label}"` : ''}><div class="a"><div class="b"><div class="c">${skin}</div></div></div></div>`;
  }).join('');
  const back = sec.back ? effectParts(t, [sec.back]) : { cls: '', css: '', layers: '', data: '' };
  const name = `${ctx.prefix || ''}${slugify(sec.name)}-${index + 1}`, dark = luminance(photo ? '#22262d' : fill) < 0.25;
  const look = `--rows:${wide.rows};--prows:${phone.rows};background-color:${fill}${photo ? `;background-image:linear-gradient(rgba(12,16,22,${sec.shade / 100}),rgba(12,16,22,${sec.shade / 100})),url(&quot;${esc(photo.src)}&quot;)` : ''}${esc(back.css)}${sec.pop ? `;--pw:${POP_WIDTH[sec.popsize]}px` : ''}`;
  const html = `<section id="${name}" class="sec${dark ? ' is-dark' : ''}${sec.pop ? ' is-pop' : ''} ${back.cls}" style="${look}"${back.data}${ctx.edit ? ` data-sec="${sec.id}" data-key="${sec.id}"` : ''}>${back.layers}<div class="gr">${els}</div></section>`;
  if (ctx.edit) return html;
  if (sec.pin) return `<div class="pin" data-w="pin" style="--len:${sec.pin}">${html}</div>`;
  return sec.pop ? `<dialog class="pop" id="${popId(sec)}" data-w="popup" data-when="${sec.pop}" data-wait="${sec.popwait}" aria-label="${esc(sec.name)}" style="--pw:${POP_WIDTH[sec.popsize]}px"><button type="button" class="pop-x" data-close aria-label="Close">&times;</button>${html}</dialog>` : html;
}
export function drawSections(ctx) {
  const list = ctx.state.sections[ctx.page], all = list.filter((sec) => !sec.pop).flatMap((sec) => sec.els);
  ctx.h1 = (all.find((e) => e.type === 'text' && e.st.role === 'h1') || {}).id;
  const first = new Set((list.find((sec) => !sec.pop)?.els || []).map((e) => e.id));
  ctx.eager = (el) => first.has(el.id);
  return list.map((sec, i) => drawSection(ctx, sec, i)).join('') || (ctx.edit ? '<div class="bare">This page is empty. Add a section from the panel.</div>' : '');
}
