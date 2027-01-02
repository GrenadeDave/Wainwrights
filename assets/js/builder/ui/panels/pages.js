/* Pages: switch them on, name them, open them. */
import { LEGAL, PAGES } from '../../catalog/pages.js';
import { act, textField, toggle } from '../fields.js';

export function pagesPanel({ state: s, view: v }) {
  const open = (id, label) => act('page', v.page === id ? 'Showing' : 'Show', [id], 'bx-btn', `aria-label="Show ${label}"${v.page === id ? ' disabled' : ''}`);
  return `<h2>Pages</h2><p class="bx-note">Every page can be arranged, the same way as Home. Menus and links follow along.</p>
  ${PAGES.map((p) => { const on = s.pages[p.id].on; return `<section class="bx-page" data-key="pg-${p.id}"><div class="bx-split">${p.fixed ? `<b>${p.label}</b>` : toggle(`pages.${p.id}.on`, p.label, on)}${on ? open(p.id, p.label) : ''}</div>${on ? textField(`pages.${p.id}.label`, 'Name in the menu', s.pages[p.id].label, { max: 24 }) : ''}</section>`; }).join('')}
  <section class="bx-page" data-key="legal">${toggle('legal.on', 'Privacy and terms', s.legal.on, 'Starting words you can change, not legal advice')}${s.legal.on ? `<div class="bx-actions">${LEGAL.map((p) => open(p.id, p.label).replace('>Show<', `>${p.label}<`)).join('')}</div>` : ''}</section>`;
}
