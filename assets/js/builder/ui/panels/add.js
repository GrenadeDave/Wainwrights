/* Add: single pieces, whole sections, or a complete starting layout. Each tile
   holds a small live copy, drawn by ui/demos.js. */
import { PARTS, PART_GROUPS } from '../../catalog/parts.js';
import { SECTIONS, SECTION_GROUPS } from '../../catalog/sections/index.js';
import { STARTERS } from '../../catalog/starters.js';
import { THEMES } from '../../catalog/themes.js';
import { themeTile } from './style.js';
import { act } from '../fields.js';

const demo = (kind, id) => `<span class="bx-demo is-${kind}" data-demo="${kind}:${id}" data-key="d-${kind}-${id}" aria-hidden="true"></span>`;
export function addPanel({ state: s, view: v }) {
  if (!s.sections[v.page]) return `<h2>Add</h2><p>The privacy and terms pages are words only. Click the words on the page to change them.</p>${act('page', 'Go to Home', ['home'])}`;
  const tabs = `<div class="bx-seg" role="group" aria-label="What to add">${[['parts', 'Pieces'], ['sections', 'Sections'], ['starters', 'Layouts']].map(([id, name]) => act('addTab', name, [id], '', `aria-pressed="${v.add === id}"`)).join('')}</div>`;
  const parts = () => PART_GROUPS.map(([name, ids]) => `<section data-key="g-${name}"><h3>${name}</h3><div class="bx-tiles">${ids.map((id) => act('addPart', `${demo('part', id)}<b>${PARTS[id].label}</b>`, [id], 'bx-tile', `data-part="${id}"`)).join('')}</div></section>`).join('');
  const sections = () => SECTION_GROUPS.map(([name, ids]) => `<section data-key="g-${name}"><h3>${name}</h3><div class="bx-tiles is-wide">${ids.map((id) => act('addSection', `${demo('section', id)}<b>${SECTIONS[id].label}</b><small>${SECTIONS[id].note}</small>`, [id], 'bx-tile', `data-section="${id}"`)).join('')}</div></section>`).join('');
  const starters = () => `<p class="bx-note">A whole set of pages to change as you like. Your business details stay.</p><div class="bx-tiles">${STARTERS.map((k) => act('starter', `<b>${k.label}</b><small>${k.note}</small>`, [k.id], 'bx-tile')).join('')}</div>`;
  const looks = `<section class="bx-strip" data-key="looks"><div class="bx-head-row"><h2>Theme</h2>${act('panel', 'All themes and colours', ['style'], 'bx-link')}</div><div class="bx-themes">${THEMES.slice(0, 8).map((x) => themeTile(x, x.id === s.style.palette)).join('')}</div></section>`;
  return `${looks}<div data-key="add-${v.add}"><h2>Add to your page</h2>${tabs}${v.add === 'starters' ? '' : '<p class="bx-note">Drag one onto the page, or click it.</p>'}${{ parts, sections, starters }[v.add]()}</div>`;
}
