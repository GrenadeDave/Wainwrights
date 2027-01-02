/* Layers: everything on the page, front to back. Drag to change the order. */
import { ELEMENTS } from '../../catalog/elements.js';
import { plain } from '../../model/runs.js';
import { esc } from '../../model/text.js';
import { act } from '../fields.js';
import { icon } from '../icons.js';

export const nameOf = (e) => ((e.type === 'text' ? plain(e.text) : e.type === 'button' ? e.label : e.type === 'image' ? e.pic?.alt : e.type === 'icon' || e.type === 'shape' ? `${ELEMENTS[e.type].label}: ${e.st.icon || e.st.shape}` : '') || '').trim().slice(0, 40) || ELEMENTS[e.type].label;
export function layersPanel({ state: s, view: v }) {
  const list = s.sections[v.page];
  if (!list) return '<h2>Layers</h2><p>This page is words only.</p>';
  const open = v.sec || (v.ids.length && list.find((x) => x.els.some((e) => e.id === v.ids[0]))?.id);
  return `<div data-key="layers"><h2>Layers</h2><p class="bx-note">The top of each list is in front.</p>${list.map((sec) => `<details class="bx-layer" data-key="l-${sec.id}"${sec.id === open || list.length === 1 ? ' open' : ''}><summary>${esc(sec.name)}<small>${sec.els.length}</small></summary>${act('section', 'Section settings', [sec.id], 'bx-btn bx-wide')}
    <ol class="bx-list" data-list="layers:${sec.id}">${[...sec.els].reverse().map((e) => `<li data-row data-key="r-${e.id}"${v.ids.includes(e.id) ? ' class="is-on"' : ''}><button type="button" class="bx-icon" data-sort aria-hidden="true" tabindex="-1" title="Drag to reorder">${icon('grip')}</button>${act('choose', `<b>${esc(nameOf(e))}</b>`, [[e.id]], 'bx-row')}${e.hide ? `<small class="bx-chip">${e.hide === 'phone' ? 'Not on phones' : 'Phones only'}</small>` : ''}${e.lock ? `<span class="bx-chip" title="Locked">${icon('lock')}</span>` : ''}</li>`).join('')}</ol></details>`).join('')}</div>`;
}
