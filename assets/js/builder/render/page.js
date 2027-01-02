/* A whole page: header, sections, footer. The editor and every download use this
   same function, so what you see is what you get. */
import { LEGAL } from '../catalog/pages.js';
import { digits, esc, initials, paragraphs, slugify } from '../model/text.js';
import { pagesOn, siteName } from '../model/state.js';
import { plain } from '../model/runs.js';
import { drawSections } from './section.js';
import { legalText } from './legal.js';

export function markSvg(s, theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${theme.accent}"/><text x="32" y="42" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="${theme.onAccent}">${esc(initials(siteName(s)))}</text></svg>`;
}
export const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/* A section nobody named goes by its first heading. */
const navName = (sec) => (/^Blank section$/.test(sec.name) ? plain(sec.els.find((e) => e.type === 'text' && /^h[12]$/.test(e.st.role))?.text || []).slice(0, 24) : sec.name);
/* A site with only a Home page gets a menu that jumps to its sections. */
function navItems(ctx) {
  const others = pagesOn(ctx.state).filter((p) => p.id !== 'home');
  if (others.length) return others.map((p) => ({ label: p.label || 'Page', href: ctx.href(p.id), on: p.id === ctx.page }));
  return ctx.state.sections.home.map((sec, i) => ({ label: navName(sec), href: ctx.homeAnchor(`${slugify(sec.name)}-${i + 1}`), skip: !i || !navName(sec) || !sec.els.length })).filter((x) => !x.skip).slice(0, 6);
}

function siteHeader(ctx) {
  const s = ctx.state, logo = s.business.logo && ctx.picture(s.business.logo.id), nav = navItems(ctx);
  const contact = s.pages.contact.on ? ctx.href('contact') : s.business.phone.trim() ? `tel:${digits(s.business.phone)}` : '';
  const name = ctx.edit ? `<span data-edit="business.name" data-ph="Your business name">${esc(s.business.name)}</span>` : esc(siteName(s));
  return `<header class="site-head"><div class="site-wrap site-head__in">
    <a class="brand" href="${esc(ctx.href('home'))}"><img src="${esc(logo ? logo.src : ctx.mark)}" alt="" width="40" height="40">${name}</a>
    ${nav.length ? `<button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <nav class="site-nav" id="site-nav" data-nav aria-label="Main">${nav.map((i) => `<a href="${esc(i.href)}"${i.on ? ' aria-current="page"' : ''}>${esc(i.label)}</a>`).join('')}${contact.startsWith('tel:') ? `<a class="btn call" href="${esc(contact)}">Call</a>` : ''}</nav>` : ''}
  </div></header>`;
}

function siteFooter(ctx) {
  const s = ctx.state, b = s.business, li = (inner) => `<li>${inner}</li>`, link = (href, label) => li(`<a href="${esc(href)}">${esc(label)}</a>`);
  const pages = pagesOn(s).map((p) => link(ctx.href(p.id), p.label || 'Page')).join('') + (s.legal.on ? LEGAL.map((p) => link(ctx.href(p.id), p.label)).join('') : '');
  const reach = [b.phone.trim() && link(`tel:${digits(b.phone)}`, b.phone), b.email.trim() && link(`mailto:${b.email.trim()}`, b.email), b.address.trim() && li(esc(b.address)), b.hours.trim() && li(esc(b.hours))].filter(Boolean).join('');
  return `<footer class="site-foot"><div class="site-wrap"><div class="foot-grid">
    <div><p class="foot-name">${esc(siteName(s))}</p>${b.tagline.trim() ? `<p class="foot-blurb">${esc(b.tagline)}</p>` : ''}</div>
    <div><h2>Pages</h2><ul role="list">${pages}</ul></div>${reach ? `<div><h2>Contact</h2><ul role="list">${reach}</ul></div>` : ''}
  </div><p class="foot-base">&copy; ${ctx.year} ${esc(siteName(s))}</p></div></footer>`;
}

export function pageMain(ctx) {
  const legal = LEGAL.find((p) => p.id === ctx.page);
  if (!legal) return drawSections(ctx);
  const text = legalText(ctx.state, legal.id);
  return `<section class="legal"><h1>${legal.title}</h1><div class="prose">${ctx.edit ? `<div data-edit="legal.${legal.id}" data-multi data-ph="${legal.title}">${esc(text)}</div>` : paragraphs(text)}</div></section>`;
}
/* The element every style hangs from. */
export const siteTag = (s) => `data-header="${s.style.header}"`;
export const pageHtml = (ctx) => `${siteHeader(ctx)}<main id="main">${pageMain(ctx)}</main>${siteFooter(ctx)}`;
export { siteHeader, siteFooter };
