/* The chosen block: its words, its look, its pictures and its list. */
import { BLOCKS } from '../../catalog/blocks.js';
import { LISTS } from '../../catalog/items.js';
import { PAGES } from '../../catalog/pages.js';
import { ALIGN, LINKS, PICTURE_PLACE, PICTURE_SIDE, SPANS, TONES } from '../../catalog/options.js';
import { wordsOf } from '../../model/words.js';
import { esc, plural } from '../../model/text.js';
import { findBlock } from '../../model/paths.js';
import { HOME_SHOWS } from '../../render/blocks.js';
import { act, choice, pictureField, select, textField } from '../fields.js';
import { icon } from '../icons.js';

function items(s, key, picture, page) {
  const short = page !== key && s.pages[key]?.on && s.items[key].length > HOME_SHOWS;
  const def = LISTS[key], rows = s.items[key];
  return `<section data-key="items"><h3>${def.label}</h3><p class="bx-note">${plural(rows.length, def.one)}. Shared by every block that shows ${def.label.toLowerCase()}.${short ? ` This page shows the first ${HOME_SHOWS}; the ${esc(s.pages[key].label)} page shows them all.` : ''}</p>
  <ol class="bx-list" data-list="items:${key}">${rows.map((row, i) => `<li data-row class="bx-item"><button type="button" class="bx-icon" data-sort aria-hidden="true" tabindex="-1" title="Drag to reorder">${icon('grip')}</button><details><summary>${esc(row[def.titleKey] || `New ${def.one}`)}</summary>
    ${def.fields.map((f) => textField(`items.${key}.${i}.${f.key}`, f.label, row[f.key], f)).join('')}${def.picture ? pictureField(`items.${key}.${i}.picture`, 'Picture', row.picture, picture(row.picture?.id)) : ''}
    <div class="bx-actions">${act('moveItem', icon('up'), [key, i, i - 1], 'bx-icon', `aria-label="Move up"${i ? '' : ' disabled'}`)}${act('moveItem', icon('down'), [key, i, i + 1], 'bx-icon', `aria-label="Move down"${i < rows.length - 1 ? '' : ' disabled'}`)}${act('removeItem', 'Delete', [key, i])}</div></details></li>`).join('')}</ol>
  ${rows.length < def.max ? act('addItem', `Add a ${def.one}`, [key], 'bx-btn bx-wide') : `<p class="bx-note">That is the most this list can hold.</p>`}</section>`;
}

export function blockPanel({ state: s, view: v, picture }) {
  const { block: b } = findBlock(s, v.selected), def = BLOCKS[b.type], at = `block.${b.id}`;
  const fields = Object.values(wordsOf(s, b, v.page)).map((w, i) => textField(w.path, w.label, w.value, { max: def.fields[i].max, multi: w.multi })).join('');
  const links = [...LINKS, ...PAGES.filter((p) => s.pages[p.id].on).map((p) => [`page:${p.id}`, `${s.pages[p.id].label} page`])];
  return `<div data-key="edit-${b.id}"><div class="bx-head">${act('select', icon('back'), [null], 'bx-icon', 'aria-label="Back to all blocks"')}<h2>${def.label}</h2></div>
  <section>${fields}${b.type === 'contact' ? act('panel', 'Edit phone, email and hours', ['business'], 'bx-btn bx-wide') : ''}</section>
  ${def.link ? `<section>${select(`${at}.link`, 'Where the button goes', links, b.link)}${b.link === 'url' ? textField(`${at}.url`, 'Web address', b.url, { max: 300, type: 'url', placeholder: 'https://' }) : ''}</section>` : ''}
  ${def.picture ? `<section>${pictureField(`${at}.picture`, 'Picture', b.picture, picture(b.picture?.id))}${b.picture && def.place ? choice(`${at}.place`, 'Where it sits', PICTURE_PLACE, b.place) : ''}${b.picture && def.side ? choice(`${at}.side`, 'Side', PICTURE_SIDE, b.side) : ''}</section>` : ''}
  ${def.pictures ? `<section><h3>Pictures</h3>${b.pictures.map((p, i) => pictureField(`${at}.pictures.${i}`, `Picture ${i + 1}`, p, picture(p.id))).join('')}${b.pictures.length < def.pictures ? `<button type="button" class="bx-btn bx-wide" data-choose-many="${at}.pictures">Add pictures</button>` : ''}</section>` : ''}
  ${def.list ? items(s, def.list, picture, v.page) : ''}
  <section><h3>Look</h3>${choice(`${at}.span`, 'Width', SPANS.map(([n, l]) => [String(n), l]), b.span)}${choice(`${at}.tone`, 'Background', TONES, b.tone)}${def.align ? choice(`${at}.align`, 'Line up', ALIGN, b.align) : ''}</section>
  <div class="bx-actions">${act('duplicate', 'Duplicate', [b.id])}${act('resetWords', 'Use the starting words', [b.id])}${act('remove', 'Delete', [b.id])}</div></div>`;
}
