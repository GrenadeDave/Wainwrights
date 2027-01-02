/* A whole page: header, blocks, footer. The editor and every download use this
   same function, so what you see is what you get. */
import { LEGAL } from '../catalog/pages.js';
import { BLOCKS } from '../catalog/blocks.js';
import { digits, esc, initials, paragraphs } from '../model/text.js';
import { pagesOn, siteName } from '../model/state.js';
import { layout } from './layout.js';
import { legalText } from './legal.js';
import { words } from './parts.js';

export function markSvg(s, theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${theme.accent}"/><text x="32" y="42" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="${theme.onAccent}">${esc(initials(siteName(s)))}</text></svg>`;
}
export const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/* A site with only a Home page gets a menu that jumps to its blocks. */
function navItems(ctx) {
  const others = pagesOn(ctx.state).filter((p) => p.id !== 'home');
  if (others.length) return others.map((p) => ({ label: p.label || 'Page', href: ctx.href(p.id), on: p.id === ctx.page }));
  const wanted = ['services', 'products', 'gallery', 'pricing', 'about', 'testimonials', 'faq', 'contact'];
  return wanted.filter((t) => ctx.state.layouts.home.some((b) => b.type === t)).map((t) => ({ label: BLOCKS[t].label, href: ctx.homeAnchor(t) }));
}

function siteHeader(ctx) {
  const s = ctx.state, logo = s.business.logo && ctx.picture(s.business.logo.id), nav = navItems(ctx);
  const contact = s.pages.contact.on ? ctx.href('contact') : s.business.phone.trim() ? `tel:${digits(s.business.phone)}` : '';
  const name = ctx.edit ? words(ctx, 'span', '', { value: s.business.name, path: 'business.name', label: 'Your business name' }) : esc(siteName(s));
  return `<header class="site-head"><div class="site-wrap site-head__in">
    <a class="brand" href="${esc(ctx.href('home'))}"><img src="${esc(logo ? logo.src : ctx.mark)}" alt="" width="40" height="40">${name}</a>
    ${nav.length ? `<button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <nav class="site-nav" id="site-nav" data-nav aria-label="Main">${nav.map((i) => `<a href="${esc(i.href)}"${i.on ? ' aria-current="page"' : ''}>${esc(i.label)}</a>`).join('')}${contact.startsWith('tel:') ? `<a class="btn btn--small" href="${esc(contact)}">Call</a>` : ''}</nav>` : ''}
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
  if (!legal) return layout(ctx);
  const text = { value: legalText(ctx.state, legal.id), path: `legal.${legal.id}`, multi: true, label: legal.title };
  return `<section class="band t-panel b-pagehead"><div class="site-wrap"><h1 class="t-page">${legal.title}</h1></div></section><section class="band t-plain"><div class="site-wrap"><div class="prose">${ctx.edit ? words(ctx, 'div', 'body', text) : paragraphs(text.value)}</div></div></section>`;
}
/* The element every style hangs from. */
export function siteTag(s) {
  const st = s.style;
  return `data-buttons="${st.buttons}" data-tiles="${st.tiles}" data-corners="${st.corners}" data-reveal="${st.reveal}"`;
}
export const pageHtml = (ctx) => `${siteHeader(ctx)}<main id="main">${pageMain(ctx)}</main>${siteFooter(ctx)}`;
export { siteHeader, siteFooter };
