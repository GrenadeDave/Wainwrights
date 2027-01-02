/* The chosen section: its effects, its background, its height and its place on the page. */
import { findSection } from '../../model/paths.js';
import { themeTokens } from '../../model/theme.js';
import { POPS, POP_SIZES } from '../../catalog/options.js';
import { act, choice, colour, pictureField, select, slider, textField } from '../fields.js';
import { icon } from '../icons.js';
import { sectionEffects } from './effects.js';

export function sectionPanel({ state: s, view: v, picture }) {
  const { sec, page } = findSection(s, v.sec), opened = s.sections[page].some((x) => x.els.some((e) => e.link === `pop:${sec.id}`)), theme = themeTokens(s), at = `sec.${sec.id}`;
  const fx = v.tab === 'effects', tabs = `<div class="bx-seg" role="group" aria-label="Settings">${[['look', 'Look', !fx], ['effects', 'Effects', fx]].map(([id, name, on]) => act('tab', name, [id], '', `aria-pressed="${on}"`)).join('')}</div>`;
  return `<div data-key="sec-${fx ? 'fx-' : ''}${sec.id}"><div class="bx-head">${act('nothing', icon('back'), [], 'bx-icon', 'aria-label="Back"')}<h2>Section</h2></div>${tabs}
  ${fx ? `${sectionEffects(theme, sec)}</div>` : `<section>${textField(`${at}.name`, 'Name', sec.name, { max: 40, hint: 'Used in the menu of a one-page site.' })}${colour(theme, `${at}.fill`, 'Background', sec.fill)}${pictureField(`${at}.image`, 'Background picture', sec.image, picture(sec.image?.id))}${sec.image ? slider(`${at}.shade`, 'Darken the picture', sec.shade, { min: 0, max: 95, step: 1, unit: '%' }) : ''}</section>
  <section data-key="pop"><h3>Pop-up</h3>${select(`${at}.pop`, 'This section is', POPS, sec.pop)}${sec.pop ? `${choice(`${at}.popsize`, 'Size', POP_SIZES, sec.popsize)}${sec.pop === 'time' ? slider(`${at}.popwait`, 'Opens after', sec.popwait, { min: 1, max: 120, step: 1, unit: 's' }) : ''}<p class="bx-note">${sec.pop === 'click' ? 'To open it, choose a button on this page and set Leads to.' : 'It opens once in a visit. Buttons on this page can open it too.'} Press Preview to try it.</p>${sec.pop === 'click' && !opened ? act('popOpener', `${icon('plus')}Add a button that opens it`, [sec.id], 'bx-btn bx-wide') : ''}` : ''}</section>
  <section data-key="size">${slider(v.device === 'phone' && sec.own ? `${at}.prows` : `${at}.rows`, 'Height', v.device === 'phone' && sec.own ? sec.prows : sec.rows, { min: 3, max: 200, step: 1 })}</section>
  <section data-key="phone"><h3>On phones</h3><p class="bx-note">${sec.own ? 'You arranged this section for phones yourself.' : 'Arranged for you, from the computer layout. Switch to the phone view and drag anything to take over.'}</p>${sec.own ? act('phoneAuto', 'Arrange it for me again', [], 'bx-btn bx-wide') : v.device === 'phone' ? '' : act('device', 'See it on a phone', ['phone'], 'bx-btn bx-wide')}</section>
  <div class="bx-actions">${act('keepPiece', `${icon('star')}Save to My pieces`)}${act('copyLook', 'Copy look')}${act('pasteLook', 'Paste look')}${act('secCopy', 'Duplicate')}${act('secRemove', 'Delete')}</div></div>`}`;
}
