/* Pages: add, name, order and copy them; the menu; the footer; and what shows
   in Google and when a link is shared. */
import { LEGAL } from '../../catalog/pages.js';
import { FOOTERS, LINKS, SOCIAL } from '../../catalog/options.js';
import { allPages } from '../../model/pages.js';
import { esc } from '../../model/text.js';
import { pageMeta, siteUrl } from '../../export/document.js';
import { act, choice, pictureField, select, textField, toggle } from '../fields.js';
import { icon } from '../icons.js';

const TABS = [['pages', 'Pages'], ['menu', 'Menu'], ['footer', 'Footer']];
/* Where a link may lead, for this design. */
export const linkChoices = (s, page = null) => [...LINKS, ...allPages(s).filter((p) => p.on).map((p) => [`page:${p.id}`, `${p.label || 'Unnamed'} page`]), ...(page ? (s.sections[page] || []).filter((sec) => sec.pop).map((sec) => [`pop:${sec.id}`, `Pop-up: ${sec.name}`]) : [])];

/* How the page looks in search results and in a shared link. */
function sharing(s, p, picture) {
  const meta = pageMeta(s, p.id), pic = meta.picture && picture(meta.picture.id), at = siteUrl(s);
  return `<details class="bx-more" data-key="seo-${p.id}"><summary>Google and sharing</summary>
    <div class="bx-share">${pic ? `<img src="${pic.url}" alt="">` : ''}<small>${esc(at ? new URL(at).hostname : 'your-website.com')}</small><b>${esc(meta.title)}</b><p>${esc(meta.description)}</p></div>
    ${textField(`pages.${p.id}.title`, 'Title', s.pages[p.id].title, { max: 90, placeholder: meta.title, hint: `${meta.title.length} letters. Google shows about 60.` })}${textField(`pages.${p.id}.desc`, 'Description', s.pages[p.id].desc, { max: 200, multi: true, placeholder: meta.description, hint: `${meta.description.length} letters. Google shows about 155.` })}
    ${pictureField(`pages.${p.id}.pic`, 'Picture when shared', s.pages[p.id].pic, picture(s.pages[p.id].pic?.id))}${s.pages[p.id].pic ? '' : '<p class="bx-note">Without one, the first picture on the page is used.</p>'}</details>`;
}
function pagesTab(s, v, picture) {
  const show = (id, label) => act('page', v.page === id ? 'Showing' : 'Show', [id], 'bx-btn', `aria-label="Show ${esc(label)}"${v.page === id ? ' disabled' : ''}`), list = allPages(s);
  return `<p class="bx-note">Menus and links follow along.</p>
  ${list.map((p, i) => `<section class="bx-page" data-key="pg-${p.id}"><div class="bx-split">${p.fixed ? `<b>${esc(p.label)}</b>` : toggle(`pages.${p.id}.on`, p.extra ? p.label || 'Unnamed page' : p.label || p.id, p.on)}${p.on ? show(p.id, p.label) : ''}</div>${p.on ? `${textField(`pages.${p.id}.label`, 'Name in the menu', p.label, { max: 24, hint: p.extra ? `Its address ends in ${p.file}` : '' })}
    <div class="bx-actions">${p.fixed ? '' : `${act('movePage', icon('up'), [p.id, -1], 'bx-icon', `aria-label="Move ${esc(p.label)} up"${i < 2 ? ' disabled' : ''}`)}${act('movePage', icon('down'), [p.id, 1], 'bx-icon', `aria-label="Move ${esc(p.label)} down"${i === list.length - 1 ? ' disabled' : ''}`)}`}${act('copyPage', `${icon('copy')}Copy`, [p.id])}${p.extra ? act('removePage', `${icon('bin')}Delete`, [p.id]) : ''}</div>${sharing(s, p, picture)}` : ''}</section>`).join('')}
  ${act('addPage', `${icon('plus')}Add a page`, [], 'bx-btn bx-wide is-main')}
  <section class="bx-page" data-key="legal">${toggle('legal.on', 'Privacy and terms', s.legal.on, 'Starting words you can change, not legal advice')}${s.legal.on ? `<div class="bx-actions">${LEGAL.map((p) => show(p.id, p.label).replace('>Show<', `>${p.label}<`)).join('')}</div>` : ''}</section>
  <section data-key="address">${textField('site.url', 'Web address of the site', s.site.url, { max: 200, type: 'url', placeholder: 'https://', hint: 'Fill this in once you have one. Shared links then show their picture, and Google gets a list of your pages.' })}</section>`;
}
function menuTab(s) {
  const pages = allPages(s).filter((p) => p.on && !p.fixed), { links, button } = s.menu;
  return `<section data-key="in"><h3>Pages in the menu</h3>${pages.map((p) => toggle(`pages.${p.id}.menu`, p.label || 'Unnamed page', p.menu)).join('') || '<p class="bx-note">With only a Home page, the menu jumps to its sections.</p>'}</section>
  <section data-key="links"><h3>Other links</h3>${links.map((l, i) => `<div class="bx-box" data-key="ml${i}">${textField(`menu.links.${i}.label`, 'Words', l.label, { max: 24 })}${textField(`menu.links.${i}.url`, 'Web address', l.url, { max: 300, type: 'url', placeholder: 'https://' })}${act('removeLink', 'Remove', [i])}</div>`).join('')}${links.length < 6 ? act('addLink', `${icon('plus')}Add a link`, [], 'bx-btn bx-wide') : ''}</section>
  <section data-key="button"><h3>Button at the end</h3>${textField('menu.button.label', 'Words', button.label, { max: 24, placeholder: 'Book now', hint: 'Leave empty for no button.' })}${button.label.trim() ? `${select('menu.button.link', 'Leads to', linkChoices(s), button.link)}${button.link === 'url' ? textField('menu.button.url', 'Web address', button.url, { max: 300, type: 'url', placeholder: 'https://' }) : ''}` : ''}</section>`;
}
function footerTab(s) {
  const f = s.footer;
  return `<section data-key="look">${choice('footer.look', 'Layout', FOOTERS, f.look)}${textField('footer.about', 'A line about you', f.about, { max: 300, multi: true, placeholder: s.business.tagline || 'Who you are, in a sentence' })}${toggle('footer.pages', 'List the pages', f.pages)}${toggle('footer.contact', 'Show contact details', f.contact)}${textField('footer.small', 'Small print', f.small, { max: 200, placeholder: 'Licence number, for example' })}</section>
  <section data-key="social"><h3>Find us on</h3>${f.social.map((x, i) => `<div class="bx-box" data-key="so${i}">${select(`footer.social.${i}.kind`, 'Where', SOCIAL, x.kind)}${textField(`footer.social.${i}.url`, 'Web address', x.url, { max: 300, type: 'url', placeholder: 'https://' })}${act('removeSocial', 'Remove', [i])}</div>`).join('')}${f.social.length < 10 ? act('addSocial', `${icon('plus')}Add a link`, [], 'bx-btn bx-wide') : ''}</section>`;
}
export function pagesPanel({ state: s, view: v, picture }) {
  const tab = TABS.some(([id]) => id === v.pagesTab) ? v.pagesTab : 'pages';
  return `<div data-key="pages-${tab}"><h2>Pages</h2><div class="bx-seg" role="group" aria-label="Pages, menu or footer">${TABS.map(([id, name]) => act('pagesTab', name, [id], '', `aria-pressed="${tab === id}"`)).join('')}</div>${{ pages: () => pagesTab(s, v, picture), menu: () => menuTab(s), footer: () => footerTab(s) }[tab]()}</div>`;
}
