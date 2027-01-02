/* Wraps a drawn page in a complete HTML document: what Google shows, and what
   shows when someone shares the link. */
import { LEGAL } from '../catalog/pages.js';
import { esc, safeUrl } from '../model/text.js';
import { siteName } from '../model/state.js';
import { siteTag } from '../render/page.js';

/* The first picture on a page, for a page that has none chosen. */
const firstPicture = (s, id) => (s.sections[id] || []).flatMap((sec) => sec.els).map((e) => e.pic || e.items?.find((r) => r.pic)?.pic).find(Boolean) || null;
export function pageMeta(s, id) {
  const name = siteName(s), b = s.business, page = s.pages[id], label = page?.label || LEGAL.find((p) => p.id === id)?.title || '';
  const about = b.about.trim().split(/\n/)[0] || b.tagline.trim() || name;
  return {
    title: page?.title.trim() || (id === 'home' ? (b.tagline.trim() ? `${name} | ${b.tagline.trim()}` : name) : `${label} | ${name}`),
    description: page?.desc.trim() || about.slice(0, 160), picture: page?.pic || firstPicture(s, id) || firstPicture(s, 'home') || b.logo,
  };
}
/* Where the site will live, with a slash at the end; '' until it is known. */
export const siteUrl = (s) => { const u = safeUrl(s.site.url); return u && `${u.replace(/[?#].*$/, '').replace(/\/[^/]*\.html?$/, '/').replace(/\/+$/, '')}/`; };

/* file: this page's name; image: its picture's file, both for full addresses. */
export function htmlDocument(s, { body, meta, head, tail = '', file = '', image = '' }) {
  const at = siteUrl(s), here = at && at + (file === 'index.html' ? '' : file);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(siteName(s))}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
${here ? `<link rel="canonical" href="${esc(here)}">\n<meta property="og:url" content="${esc(here)}">\n` : ''}${at && image ? `<meta property="og:image" content="${esc(at + image)}">\n<meta name="twitter:card" content="summary_large_image">\n` : ''}${head}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="site" ${siteTag(s)}>
${body}
</div>
${tail}</body>
</html>
`;
}
