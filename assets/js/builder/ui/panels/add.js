/* Add: single pieces, whole sections, or a complete starting layout. Each tile
   holds a small live copy, drawn by ui/demos.js. */
import { PARTS, PART_GROUPS } from '../../catalog/parts.js';
import { SECTIONS, SECTION_GROUPS } from '../../catalog/sections/index.js';
import { STARTERS } from '../../catalog/starters.js';
import { THEMES } from '../../catalog/themes.js';
import { themeTile } from './style.js';
import { allPictures } from '../../store/images.js';
import { mine } from '../../store/library.js';
import { esc } from '../../model/text.js';
import { icon } from '../icons.js';
import { act } from '../fields.js';

const demo = (kind, id) => `<span class="bx-demo is-${kind}" data-demo="${kind}:${id}" data-key="d-${kind}-${id}" aria-hidden="true"></span>`;
export function addPanel({ state: s, view: v }) {
  if (!s.sections[v.page]) return `<h2>Add</h2><p>The privacy and terms pages are words only. Click the words on the page to change them.</p>${act('page', 'Go to Home', ['home'])}`;
  const tabs = `<div class="bx-seg" role="group" aria-label="What to add">${[['parts', 'Pieces'], ['sections', 'Sections'], ['mine', 'Mine'], ['starters', 'Layouts']].map(([id, name]) => act('addTab', name, [id], '', `aria-pressed="${v.add === id}"`)).join('')}</div>`;
  const parts = () => PART_GROUPS.map(([name, ids]) => `<section data-key="g-${name}"><h3>${name}</h3><div class="bx-tiles">${ids.map((id) => act('addPart', `${demo('part', id)}<b>${PARTS[id].label}</b>`, [id], 'bx-tile', `data-part="${id}"`)).join('')}</div></section>`).join('');
  const sections = () => SECTION_GROUPS.map(([name, ids]) => `<section data-key="g-${name}"><h3>${name}</h3><div class="bx-tiles is-wide">${ids.map((id) => act('addSection', `${demo('section', id)}<b>${SECTIONS[id].label}</b><small>${SECTIONS[id].note}</small>`, [id], 'bx-tile', `data-section="${id}"`)).join('')}</div></section>`).join('');
  const own = () => { const list = mine.list(), pics = allPictures(); return `<section data-key="g-own"><h3>My pieces</h3>${list.length ? `<div class="bx-tiles">${list.map((p) => `<div class="bx-own-tile" data-key="${p.id}">${act('addMine', `${demo('mine', p.id)}<b>${esc(p.name)}</b><small>${p.kind === 'section' ? 'Section' : 'Piece'}</small>`, [p.id], 'bx-tile', `data-mine="${p.id}"`)}${act('dropMine', icon('bin'), [p.id], 'bx-icon', `aria-label="Delete ${esc(p.name)}"`)}</div>`).join('')}</div>` : '<p class="bx-note">Choose anything on the page, then right-click and pick Save to My pieces. It will wait here for every design you make in this browser.</p>'}</section>
    <section data-key="g-pics"><h3>My pictures</h3>${pics.length ? `<div class="bx-minis">${pics.slice(0, 30).map((p) => act('addPicture', `<img src="${p.url}" alt="${esc(p.name || 'Picture')}" draggable="false">`, [p.id], 'bx-mini', `data-key="${p.id}"`)).join('')}</div>` : ''}${act('library', `${icon('plus')}${pics.length ? 'All pictures' : 'Add pictures'}`, [], 'bx-btn bx-wide')}</section>`; };
  const starters = () => `${act('guide', `${icon('spark')}Answer a few questions instead`, [], 'bx-btn bx-wide is-main')}<p class="bx-note">A whole set of pages to change as you like. Your business details stay.</p><div class="bx-tiles">${STARTERS.map((k) => act('starter', `<b>${k.label}</b><small>${k.note}</small>`, [k.id], 'bx-tile')).join('')}</div>`;
  const looks = `<section class="bx-strip" data-key="looks"><div class="bx-head-row"><h2>Theme</h2>${act('panel', 'All themes and colours', ['style'], 'bx-link')}</div><div class="bx-themes">${THEMES.slice(0, 8).map((x) => themeTile(x, x.id === s.style.palette)).join('')}</div></section>`;
  return `${looks}<div data-key="add-${v.add}"><h2>Add to your page</h2>${tabs}${/starters|mine/.test(v.add) ? '' : '<p class="bx-note">Drag one onto the page, or click it.</p>'}${{ parts, sections, mine: own, starters }[v.add]()}</div>`;
}
