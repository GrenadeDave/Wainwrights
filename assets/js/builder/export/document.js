/* Wraps a drawn page in a complete HTML document. */
import { LEGAL } from '../catalog/pages.js';
import { esc } from '../model/text.js';
import { siteName } from '../model/state.js';
import { siteTag } from '../render/page.js';

export function pageMeta(s, id) {
  const name = siteName(s), b = s.business, label = s.pages[id]?.label || LEGAL.find((p) => p.id === id)?.title || '';
  const about = b.about.trim().split(/\n/)[0] || b.tagline.trim() || name;
  return { title: id === 'home' ? (b.tagline.trim() ? `${name} | ${b.tagline.trim()}` : name) : `${label} | ${name}`, description: about.slice(0, 160) };
}
export function htmlDocument(s, { body, meta, head, tail = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
${head}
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
