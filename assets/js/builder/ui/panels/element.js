/* The chosen element: how it looks, what it does, where it sits. */
import { ELEMENTS } from '../../catalog/elements.js';
import { PROPS, SHARED } from '../../catalog/props.js';
import { findEl } from '../../model/paths.js';
import { placesOf } from '../../model/phone.js';
import { themeTokens } from '../../model/theme.js';
import { esc } from '../../model/text.js';
import { act, choice, pictureField, select, setting, textField } from '../fields.js';
import { linkChoices } from './pages.js';
import { elementEffects } from './effects.js';
import { icon } from '../icons.js';

/* Settings in the order people look for them; the second list folds away. */
const ORDER = {
  text: [['role', 'font', 'size', 'psize', 'weight', 'color', 'align', 'lh', 'ls'], ['italic', 'under', 'caps', 'list', 'valign', 'shadow', 'color2', 'angle']],
  button: [['look', 'fill', 'ink', 'size', 'radius', 'icon', 'iconside'], ['font', 'weight', 'caps', 'ls', 'bw', 'shadow', 'fill2', 'angle']],
  image: [['mask', 'fit', 'radius', 'zoom', 'px', 'py', 'shadow'], ['bright', 'contrast', 'sat', 'blur', 'tint', 'tintop', 'bw', 'bcolor']],
  shape: [['shape', 'fill', 'fill2', 'angle', 'radius', 'shadow'], ['glass', 'bw', 'bcolor']],
};
const needs = { angle: (st) => st.fill2 || st.color2, iconside: (st) => st.icon, tintop: (st) => st.tint, bcolor: (st) => st.bw, px: (st) => st.fit === 'cover', py: (st) => st.fit === 'cover', radius: (st) => !(st.shape && st.shape !== 'box') && !st.mask };
const AUTO = { lh: 'auto', radius: 'auto', psize: 'auto' };

/* Lists inside an element: move one up or down, or take it out. */
const itemTools = (at, i, n) => `<div class="bx-actions">${act('moveItem', icon('up'), [`${at}.items`, i, -1], 'bx-icon', `aria-label="Move up"${i ? '' : ' disabled'}`)}${act('moveItem', icon('down'), [`${at}.items`, i, 1], 'bx-icon', `aria-label="Move down"${i < n - 1 ? '' : ' disabled'}`)}${act('removeItem', 'Delete', [`${at}.items`, i])}</div>`;
const INSIDE = {
  slides: (at, el, picture) => `<section><h3>Pictures</h3>${el.items.map((r, i) => { const p = picture(r.pic?.id); return `<div class="bx-box" data-key="sl${i}"><div class="bx-pic-row">${p ? `<img src="${p.url}" alt="">` : ''}${act('picture', p ? 'Change' : 'Choose', [`${at}.items.${i}.pic`])}</div>${r.pic ? textField(`${at}.items.${i}.pic.alt`, 'What it shows', r.pic.alt, { max: 160 }) : ''}${textField(`${at}.items.${i}.text`, 'Words on it', r.text, { max: 200 })}${itemTools(at, i, el.items.length)}</div>`; }).join('')}${act('addSlides', `${icon('plus')}Add pictures`, [el.id], 'bx-btn bx-wide is-main')}</section>`,
  compare: (at, el, picture) => `${pictureField(`${at}.before`, 'Before', el.before, picture(el.before?.id))}${pictureField(`${at}.after`, 'After', el.after, picture(el.after?.id))}<p class="bx-note">Two photos taken from the same spot work best.</p>`,
  tabs: (at, el) => `<section><h3>Tabs</h3>${el.items.map((r, i) => `<details class="bx-more" data-key="t${i}"><summary>${esc(r.q || 'Tab')}</summary>${textField(`${at}.items.${i}.q`, 'Name', r.q)}${textField(`${at}.items.${i}.a`, 'Words', r.a, { max: 1200, multi: true })}${itemTools(at, i, el.items.length)}</details>`).join('')}${act('addTabPart', 'Add a tab', [el.id], 'bx-btn bx-wide')}</section>`,
  map: (at, el, picture, s) => textField(`${at}.place`, 'Address or place', el.place, { max: 200, placeholder: s.business.address || 'Groveland, CA', hint: 'Empty uses the address under Business. The map comes from Google when someone opens the page.' }),
};
function look(theme, s, el, picture, page) {
  const at = `el.${el.id}`, [main, more = []] = ORDER[el.type] || [Object.keys(PROPS[el.type])], draw = (k) => (needs[k] && !needs[k](el.st) ? '' : setting(theme, `${at}.st.${k}`, { ...PROPS[el.type][k], auto: AUTO[k] }, el.st[k]));
  const links = linkChoices(s, page), need = { book: ['booking', 'booking'], pay: ['payment', 'payment'] }[el.link];
  return `${el.type === 'button' ? textField(`${at}.label`, 'Words', el.label, { max: 80 }) : ''}${el.type === 'image' ? pictureField(`${at}.pic`, 'Picture', el.pic, picture(el.pic?.id)) : ''}
  ${el.type === 'embed' ? textField(`${at}.video`, 'Video address', el.video, { max: 300, type: 'url', placeholder: 'https://youtube.com/…', hint: 'YouTube or Vimeo. It loads from them when someone opens the page.' }) : ''}
  ${el.type === 'faq' ? `<section><h3>Questions</h3>${el.items.map((r, i) => `<details class="bx-more" data-key="q${i}"><summary>${esc(r.q || 'Question')}</summary>${textField(`${at}.items.${i}.q`, 'Question', r.q)}${textField(`${at}.items.${i}.a`, 'Answer', r.a, { max: 1200, multi: true })}${act('removeItem', 'Delete', [`${at}.items`, i])}</details>`).join('')}${act('addItem', 'Add a question', [`${at}.items`], 'bx-btn bx-wide')}</section>` : ''}
  ${el.type === 'details' || el.type === 'form' ? act('panel', 'Edit your phone, email and hours', ['business'], 'bx-btn bx-wide') : ''}
  ${INSIDE[el.type]?.(at, el, picture, s) || ''}
  ${el.type === 'image' && el.pic ? act('crop', `${icon('crop')}Move or zoom the picture`, [el.id], 'bx-btn bx-wide') : ''}${/text|button/.test(el.type) ? act('ideas', `${icon('bulb')}Help me write this`, [el.id], 'bx-btn bx-wide') : ''}
  <section>${main.map(draw).join('')}</section>
  ${ELEMENTS[el.type].link ? `<section>${select(`${at}.link`, 'Leads to', links, el.link)}${el.link === 'url' ? textField(`${at}.url`, 'Web address', el.url, { max: 300, type: 'url', placeholder: 'https://' }) : ''}${need && !s.business[need[0]].trim() ? `<p class="bx-note">Add the address of your ${need[1]} page first.</p>${act('panel', 'Open Business', ['business'])}` : ''}</section>` : ''}
  <details class="bx-more" data-key="more"><summary>More settings</summary>${more.map(draw).join('')}${setting(theme, `${at}.op`, SHARED.op, el.op)}</details>
  <div class="bx-actions bx-pair">${act('copyLook', 'Copy this look')}${act('pasteLook', 'Paste a look')}</div>
  ${act('sameLook', `Use this look for every ${ELEMENTS[el.type].label.toLowerCase()} like it here`, [], 'bx-btn bx-wide')}`;
}
function spot(theme, s, v, el, sec) {
  const key = v.device === 'phone' ? 'p' : 'f', f = placesOf(sec, key).places.get(el.id) || el.f, b = (how, name) => act('align', name, [how]);
  return `<section><h3>Line up</h3><div class="bx-actions">${b('left', 'Left')}${b('center', 'Centre')}${b('right', 'Right')}${b('top', 'Top')}${b('middle', 'Middle')}${b('bottom', 'Bottom')}</div>${v.ids.length > 2 ? `<div class="bx-actions" style="margin-top:8px">${act('spread', 'Equal gaps across', ['x'])}${act('spread', 'Equal gaps down', ['y'])}</div>` : ''}</section>
  <section><h3>Layer</h3><div class="bx-actions">${act('layer', 'To the front', ['front'])}${act('layer', 'Forward', ['up'])}${act('layer', 'Back', ['down'])}${act('layer', 'To the back', ['back'])}</div></section>
  <section>${setting(theme, `el.${el.id}.rot`, SHARED.rot, el.rot)}<p class="bx-note">${key === 'p' ? 'Phone' : 'Computer'} grid: column ${f.x}, row ${f.y}, ${f.w} wide, ${f.h} tall.</p></section>
  <section>${choice(`el.${el.id}.hide`, 'Show on', [['', 'Everything'], ['phone', 'Computers only'], ['computer', 'Phones only']], el.hide)}${act('lock', el.lock ? `${icon('unlock')} Unlock` : `${icon('lock')} Lock in place`, [], 'bx-btn bx-wide')}</section>`;
}
export function elementPanel({ state: s, view: v, picture }) {
  const { el, sec, page } = findEl(s, v.ids[0]), theme = themeTokens(s), n = v.ids.length, same = v.ids.every((id) => findEl(s, id).el.type === el.type), tab = n > 1 && !same && v.tab === 'look' ? 'place' : v.tab;
  const tabs = `<div class="bx-seg" role="group" aria-label="Settings">${[['look', 'Look'], ['effects', 'Effects'], ['place', 'Place']].map(([id, name]) => act('tab', name, [id], '', `aria-pressed="${tab === id}"${id === 'look' && !same ? ' disabled' : ''}`)).join('')}</div>`;
  return `<div data-key="el-${tab}-${el.id}"><div class="bx-head">${act('nothing', icon('back'), [], 'bx-icon', 'aria-label="Back"')}<h2>${n > 1 ? `${n} items` : ELEMENTS[el.type].label}</h2></div>${tabs}${{ look: () => look(theme, s, el, picture, page), effects: () => elementEffects(theme, el), place: () => spot(theme, s, v, el, sec) }[tab]()}</div>`;
}
