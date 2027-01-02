/* A whole page: header, sections, footer. The editor and every download use this
   same function, so what you see is what you get. */
import { LEGAL } from '../catalog/pages.js';
import { esc, initials, paragraphs } from '../model/text.js';
import { siteName } from '../model/state.js';
import { drawSections } from './section.js';
import { legalText } from './legal.js';
import { siteFooter, siteHeader } from './frame.js';

export function markSvg(s, theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${theme.accent}"/><text x="32" y="42" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="${theme.onAccent}">${esc(initials(siteName(s)))}</text></svg>`;
}
export const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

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
