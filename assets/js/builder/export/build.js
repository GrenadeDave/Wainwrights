/* Makes the files of a finished site. No DOM and no network: fonts and
   pictures are handed in, which is also how the checks run it.

   fonts:    { 'inter.woff2': { bytes, url } , ... }   url = data: address
   pictures: { 'img-…': { w, h, ext, bytes, url } }                         */
import { FONT_LICENCE } from '../catalog/fonts.js';
import { LEGAL } from '../catalog/pages.js';
import { pagesOn } from '../model/pages.js';
import { themeTokens } from '../model/theme.js';
import { slugify, esc } from '../model/text.js';
import { documentCss, siteCss } from '../render/css/index.js';
import { folderContext, singleContext } from '../render/context.js';
import { markSvg, pageHtml, pageMain, siteFooter, siteHeader, svgUrl } from '../render/page.js';
import { siteScriptFor } from '../render/site-script.js';
import { facesUsed } from '../render/used.js';
import { htmlDocument, pageMeta, siteUrl } from './document.js';
import { estimateText, readmeText } from './notes.js';

const pageIds = (s) => [...pagesOn(s).map((p) => p.id), ...(s.legal.on ? LEGAL.map((p) => p.id) : [])];

export function singleFile(s, { fonts = {}, pictures = {} } = {}) {
  const theme = themeTokens(s), find = (id) => pictures[id] && { ...pictures[id], src: pictures[id].url };
  const first = singleContext(s, 'home', find);
  const pages = pageIds(s).map((id) => `<div data-page="${id}" data-title="${esc(pageMeta(s, id).title)}">${pageMain(singleContext(s, id, find))}</div>`).join('\n');
  return htmlDocument(s, {
    meta: pageMeta(s, 'home'),
    head: `<link rel="icon" href="${esc(svgUrl(markSvg(s, theme)))}">\n<style>${documentCss(theme)}${siteCss(s, theme, (f) => fonts[f]?.url || '')}</style>`,
    body: `${siteHeader(first)}<main id="main">${pages}</main>${siteFooter(first)}`,
    tail: `<script>${siteScriptFor(s)}</script>\n`,
  });
}

export function buildFiles(s, { fonts = {}, pictures = {}, estimate, design }) {
  const theme = themeTokens(s), text = (v) => new TextEncoder().encode(v), files = [], add = (name, data) => files.push({ name, data: typeof data === 'string' ? text(data) : data });
  const find = (id) => pictures[id] && { ...pictures[id], src: `assets/img/${id}.${pictures[id].ext}` };
  for (const id of pageIds(s)) {
    const ctx = folderContext(s, id, find), meta = pageMeta(s, id);
    add(ctx.href(id), htmlDocument(s, {
      meta, file: ctx.href(id), image: meta.picture && find(meta.picture.id)?.src, body: pageHtml(ctx),
      head: '<link rel="icon" href="assets/img/mark.svg" type="image/svg+xml">\n<link rel="stylesheet" href="assets/css/site.css">\n<script src="assets/js/site.js" defer></script>',
    }));
  }
  const at = siteUrl(s);
  if (at) { add('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pagesOn(s).map((p) => `<url><loc>${esc(at + (p.id === 'home' ? '' : p.file))}</loc></url>`).join('\n')}\n</urlset>\n`); add('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${at}sitemap.xml\n`); }
  add('assets/css/site.css', documentCss(theme) + siteCss(s, theme, (f) => (fonts[f] ? `../fonts/${f}` : '')));
  add('assets/js/site.js', siteScriptFor(s));
  add('assets/img/mark.svg', markSvg(s, theme));
  for (const [id, p] of Object.entries(pictures)) add(`assets/img/${id}.${p.ext}`, p.bytes);
  const faces = facesUsed(s).filter((f) => fonts[f.file]);
  for (const f of faces) add(`assets/fonts/${f.file}`, fonts[f.file].bytes);
  if (faces.length && fonts[FONT_LICENCE]) add(`assets/fonts/${FONT_LICENCE}`, fonts[FONT_LICENCE].bytes);
  add('single-file.html', singleFile(s, { fonts, pictures }));
  add('design.json', design);
  add('ESTIMATE.md', estimateText(s, estimate));
  add('README.md', readmeText(s));
  const folder = slugify(s.business.name);
  return { folder, files: files.map((f) => ({ ...f, name: `${folder}/${f.name}` })) };
}
