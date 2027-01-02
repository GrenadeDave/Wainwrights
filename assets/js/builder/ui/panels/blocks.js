/* Blocks: what can be added, and what is on this page. */
import { BLOCKS, BLOCK_GROUPS, BLOCK_TYPES } from '../../catalog/blocks.js';
import { STARTERS } from '../../catalog/starters.js';
import { SPANS, labelOf } from '../../catalog/options.js';
import { wordsOf } from '../../model/words.js';
import { esc } from '../../model/text.js';
import { act } from '../fields.js';
import { icon } from '../icons.js';

export function blocksPanel({ state: s, view: v }) {
  const list = s.layouts[v.page];
  if (!list) return `<h2>Blocks</h2><p>The privacy and terms pages are words only. Click the words on the page to change them.</p>${act('page', 'Go to Home', ['home'])}`;
  const add = BLOCK_GROUPS.map((g) => `<h3>${g}</h3><div class="bx-tiles">${BLOCK_TYPES.filter((t) => BLOCKS[t].group === g).map((t) => act('add', `<b>${BLOCKS[t].label}</b><small>${BLOCKS[t].note}</small>`, [t], 'bx-tile', `data-add="${t}"`)).join('')}</div>`).join('');
  const rows = list.map((b, i) => `<li data-row data-key="l-${b.id}">
    <button type="button" class="bx-icon" data-sort aria-hidden="true" tabindex="-1" title="Drag to reorder">${icon('grip')}</button>
    ${act('select', `<b>${BLOCKS[b.type].label}</b><small>${esc(wordsOf(s, b, v.page).title?.value || '')}</small>`, [b.id], 'bx-row')}
    ${b.span < 12 ? `<small class="bx-chip">${labelOf(SPANS, b.span)}</small>` : ''}
    ${act('moveTo', icon('up'), [b.id, i - 1], 'bx-icon', `aria-label="Move ${BLOCKS[b.type].label} up"${i ? '' : ' disabled'}`)}${act('moveTo', icon('down'), [b.id, i + 2], 'bx-icon', `aria-label="Move ${BLOCKS[b.type].label} down"${i < list.length - 1 ? '' : ' disabled'}`)}</li>`).join('');
  const onPage = `<section data-key="on"><h2>On this page</h2><ol class="bx-list" data-list="blocks">${rows}</ol></section>`;
  const adding = `<section data-key="add"><h2>${v.addAt ? 'Choose a block to put here' : 'Add a block'}</h2>${v.addAt ? act('select', 'Cancel', [null]) : '<p class="bx-note">Click one, or drag it onto the page.</p>'}${add}</section>`;
  const kits = `<details class="bx-more" data-key="kits"><summary>Start from a ready-made layout</summary><div class="bx-tiles">${STARTERS.map((k) => act('starter', `<b>${k.label}</b><small>${k.note}</small>`, [k.id], 'bx-tile')).join('')}</div></details>`;
  return v.addAt ? adding : `${kits}${onPage}${adding}`;
}
