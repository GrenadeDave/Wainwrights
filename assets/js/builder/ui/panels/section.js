/* The chosen section: its background, its height and its place on the page. */
import { BACKS, EFFECTS } from '../../catalog/effects/index.js';
import { findSection } from '../../model/paths.js';
import { themeTokens } from '../../model/theme.js';
import { act, colour, pictureField, slider, textField } from '../fields.js';
import { icon } from '../icons.js';
import { effectSettings, effectTiles } from './element.js';

export function sectionPanel({ state: s, view: v, picture }) {
  const { sec } = findSection(s, v.sec), theme = themeTokens(s), at = `sec.${sec.id}`;
  return `<div data-key="sec-${sec.id}"><div class="bx-head">${act('nothing', icon('back'), [], 'bx-icon', 'aria-label="Back"')}<h2>Section</h2></div>
  <section>${textField(`${at}.name`, 'Name', sec.name, { max: 40, hint: 'Used in the menu of a one-page site.' })}${colour(theme, `${at}.fill`, 'Background', sec.fill)}${pictureField(`${at}.image`, 'Background picture', sec.image, picture(sec.image?.id))}${sec.image ? slider(`${at}.shade`, 'Darken the picture', sec.shade, { min: 0, max: 95, step: 1, unit: '%' }) : ''}</section>
  <section data-key="back"><h3>Moving background</h3>${effectTiles(BACKS, sec.back ? [sec.back.id] : [], true)}${sec.back ? `<div data-key="b-${sec.back.id}"><h3>${EFFECTS[sec.back.id].label}</h3>${effectSettings(theme, `${at}.back`, sec.back)}</div>` : ''}</section>
  <section data-key="size">${slider(v.device === 'phone' && sec.own ? `${at}.prows` : `${at}.rows`, 'Height', v.device === 'phone' && sec.own ? sec.prows : sec.rows, { min: 3, max: 200, step: 1 })}</section>
  <section data-key="phone"><h3>On phones</h3><p class="bx-note">${sec.own ? 'You arranged this section for phones yourself.' : 'Arranged for you, from the computer layout. Switch to the phone view and drag anything to take over.'}</p>${sec.own ? act('phoneAuto', 'Arrange it for me again', [], 'bx-btn bx-wide') : v.device === 'phone' ? '' : act('device', 'See it on a phone', ['phone'], 'bx-btn bx-wide')}</section>
  <div class="bx-actions">${act('secCopy', 'Duplicate')}${act('secRemove', 'Delete')}</div></div>`;
}
