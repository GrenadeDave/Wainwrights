/* A section and the elements on its grid. Elements are written in reading
   order, so screen readers and the keyboard follow the page; z-index keeps
   the layers the person chose. */
import { EFFECTS, startingEffect } from '../catalog/effects/index.js';
import { ELEMENTS } from '../catalog/elements.js';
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
export function effectsOf(s, el, order = 0, sec = null) {
  if (sec?.enter && !el.fx.some((p) => EFFECTS[p.id].group === 'enter')) return [...el.fx, { ...sec.enter, delay: Math.min(5, (sec.enter.delay || 0) + order * sec.gap) }];
  if (!s.style.enter || el.fx.some((p) => EFFECTS[p.id].group === 'enter')) return el.fx;
  return [...el.fx, { ...startingEffect(s.style.enter), delay: Math.min(0.5, order * 0.05) }];
}

export function drawSection(ctx, sec, index) {
  const wide = placesOf(sec, 'f'), phone = placesOf(sec, 'p'), photo = sec.image && ctx.picture(sec.image.id), t = ctx.theme, fill = paint(t, sec.fill) || t.bg;
  const read = [...sec.els].sort((a, b) => a.f.y - b.f.y || a.f.x - b.f.x), deck = new Map(sec.els.map((e, i) => [e.id, i + 1]));
  const els = read.map((el, i) => {
    const fx = effectParts(t, effectsOf(ctx.state, el, i, sec)), skin = DRAW[el.type](ctx, sec, el, fx.layers);
    if (!skin) return '';
    const p = phone.places.get(el.id) || { x: 0, y: 0, w: 24, h: 4 };
    const look = `--c:${colOf(el.f)};--r:${rowOf(el.f)};--pc:${colOf(p)};--pr:${rowOf(p)};z-index:${deck.get(el.id)}${el.rot ? `;rotate:${el.rot}deg` : ''}${el.op < 100 ? `;opacity:${el.op / 100}` : ''}${fx.css}`;
    return `<div class="el is-${el.type}${el.hide ? ` no-${el.hide}` : ''} ${fx.cls}" style="${esc(look)}"${fx.data}${ctx.edit ? ` data-el="${el.id}" data-key="${el.id}" tabindex="0" role="group" aria-label="${ELEMENTS[el.type].label}"` : ''}><div class="a"><div class="b"><div class="c">${skin}</div></div></div></div>`;
  }).join('');
  const back = sec.back ? effectParts(t, [sec.back]) : { cls: '', css: '', layers: '', data: '' };
  const name = `${ctx.prefix || ''}${slugify(sec.name)}-${index + 1}`, dark = luminance(photo ? '#22262d' : fill) < 0.25;
  const look = `--rows:${wide.rows};--prows:${phone.rows};background-color:${fill}${photo ? `;background-image:linear-gradient(rgba(12,16,22,${sec.shade / 100}),rgba(12,16,22,${sec.shade / 100})),url(&quot;${esc(photo.src)}&quot;)` : ''}${esc(back.css)}`;
  return `<section id="${name}" class="sec${dark ? ' is-dark' : ''} ${back.cls}" style="${look}"${back.data}${ctx.edit ? ` data-sec="${sec.id}" data-key="${sec.id}"` : ''}>${back.layers}<div class="gr">${els}</div></section>`;
}
export function drawSections(ctx) {
  const list = ctx.state.sections[ctx.page], all = list.flatMap((sec) => sec.els);
  ctx.h1 = (all.find((e) => e.type === 'text' && e.st.role === 'h1') || {}).id;
  const first = new Set((list[0]?.els || []).map((e) => e.id));
  ctx.eager = (el) => first.has(el.id);
  return list.map((sec, i) => drawSection(ctx, sec, i)).join('') || (ctx.edit ? '<div class="bare">This page is empty. Add a section from the panel.</div>' : '');
}
