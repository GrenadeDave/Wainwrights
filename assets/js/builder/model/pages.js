/* The pages of one design: the ready-made ones and any that were added, in the
   order they appear in the menu, each with its file name. */
import { EXTRA_START, isExtra, LEGAL, MAX_EXTRA, pageDef } from '../catalog/pages.js';
import { slugify } from './text.js';

const TAKEN = new Set(['index', 'services', 'products', 'about', 'contact', 'privacy', 'terms', 'single-file']);
/* Every page, on or off: { id, file, label, fixed, on, menu, extra }. */
export function allPages(s) {
  const used = new Set(TAKEN);
  return s.order.map((id) => {
    const mine = s.pages[id], def = pageDef(id);
    if (def) return { ...def, on: def.fixed || mine.on, label: mine.label, menu: mine.menu };
    const base = slugify(mine.label || 'page');
    let name = base;
    for (let n = 2; used.has(name); n += 1) name = `${base}-${n}`;
    used.add(name);
    return { id, file: `${name}.html`, label: mine.label, on: mine.on, menu: mine.menu, extra: true, start: EXTRA_START };
  });
}
export const pagesOn = (s) => allPages(s).filter((p) => p.on);
export const fileOf = (s, id) => (LEGAL.find((p) => p.id === id) || allPages(s).find((p) => p.id === id)).file;
export const blankPage = (label, on = true) => ({ on, label, menu: true, title: '', desc: '', pic: null });
export const canAddPage = (s) => s.order.filter(isExtra).length < MAX_EXTRA;
export function nextPageId(s) { let n = 1; while (s.pages[`x${n}`]) n += 1; return `x${n}`; }
/* A page's big heading follows its name until someone writes their own. */
export function renameHeading(d, id, name) {
  const was = d.pages[id].label;
  for (const sec of d.sections[id]) for (const e of sec.els) if (e.type === 'text' && e.st.role === 'h1' && e.text.length === 1 && e.text[0][0] === was) e.text = [[name, '']];
}
