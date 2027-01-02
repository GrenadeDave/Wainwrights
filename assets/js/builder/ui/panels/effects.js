/* Effects: the tiles, the settings of the ones in use, and the full list that
   shows when nothing is chosen. */
import { ELEMENTS } from '../../catalog/elements.js';
import { BACKS, EFFECTS, EFFECT_GROUPS, effectsFor, SECTION_ENTERS } from '../../catalog/effects/index.js';
import { act, setting, slider } from '../fields.js';
import { icon } from '../icons.js';

const demo = (id) => `<span class="bx-demo is-fx" data-demo="fx:${id}" data-key="d-${id}" aria-hidden="true"></span>`;
export function effectTiles(list, on, { sec = false, drag = false } = {}) {
  return `<div class="bx-fx">${list.map((e) => act(drag ? 'arm' : 'effect', `${demo(e.id)}<b>${e.label}</b>`, [e.id], `bx-fxt${on.includes(e.id) ? ' is-on' : ''}`, `${drag ? `data-give="${e.id}"` : `data-try="${e.id}"`}${sec ? ' data-try-sec' : ''} aria-pressed="${on.includes(e.id)}"`)).join('')}</div>`;
}
const settings = (theme, path, p) => Object.entries(EFFECTS[p.id].fields).map(([k, f]) => setting(theme, `${path}.${k}`, f, p[k])).join('');
const groups = (list, on, more) => EFFECT_GROUPS.map(([g, name]) => { const some = list.filter((e) => e.group === g); return some.length ? `<section data-key="g-${g}"><h3>${name}</h3>${effectTiles(some, on, more)}</section>` : ''; }).join('');

export function elementEffects(theme, el) {
  const on = el.fx.map((p) => p.id), what = ELEMENTS[el.type].label.toLowerCase();
  return `${el.fx.length ? `<section data-key="on"><h3>On this ${what}</h3>${el.fx.map((p, i) => `<details class="bx-more bx-fxon" data-key="x-${p.id}"${i === el.fx.length - 1 ? ' open' : ''}><summary>${EFFECTS[p.id].label}</summary>${settings(theme, `el.${el.id}.fx.${i}`, p)}<div class="bx-actions">${act('play', `${icon('play')} Play`, [p.id])}${act('effect', 'Remove', [p.id])}</div></details>`).join('')}</section>` : ''}
  <p class="bx-note">Point at one to try it on your ${what}. Click to keep it. They can be combined.</p>${groups(effectsFor(el.type), on)}`;
}
export function sectionEffects(theme, sec) {
  const at = `sec.${sec.id}`, { enter, back } = sec;
  return `<p class="bx-note">Point at one to try it on this section. Click to keep it.</p>
  <section data-key="enter"><h3>When it scrolls into view</h3>${effectTiles(SECTION_ENTERS, enter ? [enter.id] : [], { sec: true })}${enter ? `<div data-key="n-${enter.id}" class="bx-fxset">${settings(theme, `${at}.enter`, enter)}${slider(`${at}.gap`, 'Gap between pieces', sec.gap, { min: 0, max: 0.6, step: 0.02, unit: 's' })}<div class="bx-actions">${act('playSection', `${icon('play')} Play`)}${act('effect', 'Remove', [enter.id])}</div></div>` : ''}</section>
  <section data-key="back"><h3>Moving background</h3>${effectTiles(BACKS, back ? [back.id] : [], { sec: true })}${back ? `<div data-key="b-${back.id}" class="bx-fxset">${settings(theme, `${at}.back`, back)}${act('effect', 'Remove', [back.id])}</div>` : ''}</section>
  <p class="bx-note">For glow, shine, magnetic pull and the rest, click a button or any other piece in the section.</p>`;
}
export function effectsPanel({ state: s, view: v }) {
  if (!s.sections[v.page]) return `<h2>Effects</h2><p>This page is words only.</p>${act('page', 'Go to Home', ['home'])}`;
  return `<div data-key="effects"><h2>Effects</h2><p class="bx-note">Drag one onto a button, words, a picture or a section. Or click one here, then click what should get it.</p>${groups(Object.values(EFFECTS), [v.arm], { drag: true })}<section data-key="g-back"><h3>Moving backgrounds for sections</h3>${effectTiles(BACKS, [v.arm], { drag: true })}</section></div>`;
}
