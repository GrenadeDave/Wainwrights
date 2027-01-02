/* The header with its menu, and the footer: the same on every page. */
import { LEGAL } from '../catalog/pages.js';
import { labelOf, SOCIAL } from '../catalog/options.js';
import { digits, esc, safeUrl, slugify } from '../model/text.js';
import { siteName } from '../model/state.js';
import { pagesOn } from '../model/pages.js';
import { plain } from '../model/runs.js';
import { linkTarget } from './links.js';

const out = (href) => (/^https?:/.test(href) ? ' rel="noopener"' : '');
/* A section nobody named goes by its first heading. */
const navName = (sec) => (/^Blank section$/.test(sec.name) ? plain(sec.els.find((e) => e.type === 'text' && /^h[12]$/.test(e.st.role))?.text || []).slice(0, 24) : sec.name);
/* A site with only a Home page gets a menu that jumps to its sections. The
   person's own links come last. */
function navItems(ctx) {
  const others = pagesOn(ctx.state).filter((p) => p.id !== 'home'), mine = ctx.state.menu.links.map((l) => ({ label: l.label, href: safeUrl(l.url) })).filter((l) => l.label.trim() && l.href);
  if (others.length) return [...others.filter((p) => p.menu).map((p) => ({ label: p.label || 'Page', href: ctx.href(p.id), on: p.id === ctx.page })), ...mine];
  return [...ctx.state.sections.home.map((sec, i) => ({ label: navName(sec), href: ctx.homeAnchor(`${slugify(sec.name)}-${i + 1}`), skip: !i || sec.pop || !navName(sec) || !sec.els.length })).filter((x) => !x.skip).slice(0, 6), ...mine];
}

export function siteHeader(ctx) {
  const s = ctx.state, logo = s.business.logo && ctx.picture(s.business.logo.id), nav = navItems(ctx), { button } = s.menu;
  const call = button.label.trim() ? { label: button.label, href: linkTarget(ctx, button) } : !s.pages.contact.on && s.business.phone.trim() ? { label: 'Call', href: `tel:${digits(s.business.phone)}` } : null;
  const name = ctx.edit ? `<span data-edit="business.name" data-ph="Your business name">${esc(s.business.name)}</span>` : esc(siteName(s));
  return `<header class="site-head"><div class="site-wrap site-head__in">
    <a class="brand" href="${esc(ctx.href('home'))}"><img src="${esc(logo ? logo.src : ctx.mark)}" alt="" width="40" height="40">${name}</a>
    ${nav.length || call ? `<button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <nav class="site-nav" id="site-nav" data-nav aria-label="Main">${nav.map((i) => `<a href="${esc(i.href)}"${i.on ? ' aria-current="page"' : ''}${out(i.href)}>${esc(i.label)}</a>`).join('')}${call?.href ? `<a class="btn call" href="${esc(call.href)}"${out(call.href)}>${esc(call.label)}</a>` : ''}</nav>` : ''}
  </div></header>`;
}

export function siteFooter(ctx) {
  const s = ctx.state, b = s.business, f = s.footer, li = (inner) => `<li>${inner}</li>`, link = (href, label) => li(`<a href="${esc(href)}"${out(href)}>${esc(label)}</a>`), list = (items) => `<ul role="list">${items}</ul>`;
  const legal = s.legal.on ? LEGAL.map((p) => link(ctx.href(p.id), p.label)).join('') : '';
  const pages = f.pages ? pagesOn(s).map((p) => link(ctx.href(p.id), p.label || 'Page')).join('') + s.menu.links.filter((l) => l.label.trim() && safeUrl(l.url)).map((l) => link(safeUrl(l.url), l.label)).join('') : '';
  const reach = f.contact ? [b.phone.trim() && link(`tel:${digits(b.phone)}`, b.phone), b.email.trim() && link(`mailto:${b.email.trim()}`, b.email), b.address.trim() && li(esc(b.address)), b.hours.trim() && li(esc(b.hours))].filter(Boolean).join('') : '';
  const social = f.social.filter((x) => safeUrl(x.url)).map((x) => link(safeUrl(x.url), labelOf(SOCIAL, x.kind))).join(''), about = f.about.trim() || b.tagline.trim();
  const who = `<div><p class="foot-name">${esc(siteName(s))}</p>${about ? `<p class="foot-blurb">${esc(about)}</p>` : ''}</div>`, base = `<p class="foot-base">&copy; ${ctx.year} ${esc(siteName(s))}${f.small.trim() ? `. ${esc(f.small)}` : ''}</p>`;
  const part = (title, items) => (items ? `<div><h2>${title}</h2>${list(items)}</div>` : '');
  const inner = f.look === 'columns' ? `<div class="foot-grid">${who}${part('Pages', pages + legal)}${part('Contact', reach)}${part('Find us on', social)}</div>` : `<div class="foot-${f.look}">${who}${pages || legal ? list(pages + legal) : ''}${reach ? list(reach) : ''}${social ? list(social) : ''}</div>`;
  return `<footer class="site-foot"><div class="site-wrap">${inner}${base}</div></footer>`;
}
