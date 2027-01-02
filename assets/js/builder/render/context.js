/* What a page needs to know to draw itself. Three kinds: the editor, a folder
   of pages, and one single file. They differ only in addresses. */
import { LEGAL, pageDef } from '../catalog/pages.js';
import { themeTokens } from '../model/theme.js';
import { markSvg, svgUrl } from './page.js';

const fileOf = (id) => (pageDef(id) || LEGAL.find((p) => p.id === id)).file;
function base(state, page, extra) {
  const theme = themeTokens(state);
  return { state, page, theme, edit: false, mark: svgUrl(markSvg(state, theme)), year: new Date().getFullYear(), ...extra };
}
export function folderContext(state, page, picture) {
  return base(state, page, { picture, mark: 'assets/img/mark.svg', href: fileOf, homeAnchor: (t) => `${page === 'home' ? '' : 'index.html'}#s-${t}` });
}
export function singleContext(state, page, picture) {
  const prefix = page === 'home' ? '' : `${page}-`;
  return base(state, page, { picture, prefix, href: (id) => `#${id}`, homeAnchor: (t) => `#s-${t}` });
}
export function editorContext(state, page, picture, { edit, editable }) {
  return base(state, page, { picture, edit, editable, href: (id) => `#page:${id}`, homeAnchor: (t) => `#s-${t}` });
}
