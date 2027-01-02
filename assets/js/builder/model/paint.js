/* Colours by name ("t:accent" follows the theme) or as a hex the person chose.
   Theme colours used for words are nudged until they can be read. */
import { holds } from './grid.js';
import { contrast, mix, normalizeHex, onColor, readable } from './color.js';

export const SWATCHES = [['t:accent', 'Main colour'], ['t:accent2', 'Second colour'], ['t:ink', 'Headings'], ['t:body', 'Text'], ['t:bg', 'Page'], ['t:surface', 'Cards'], ['t:soft', 'Soft tint'], ['t:line', 'Line']];
const NAMES = SWATCHES.map(([v]) => v);
export const cleanColor = (v, fallback = '') => (v === '' || NAMES.includes(v) ? v : typeof v === 'string' && /^#[0-9a-f]{3,6}$/i.test(v) ? normalizeHex(v, fallback) : fallback);
export const paint = (theme, v) => (!v ? '' : v.startsWith('t:') ? theme[v.slice(2)] : v);

/* What an element sits on: the nearest shape or picture behind it that is big
   enough, else the section. */
export function groundOf(theme, sec, el) {
  const mine = sec.els.indexOf(el), section = sec.image ? '#22262d' : paint(theme, sec.fill) || theme.bg;
  for (let i = mine - 1; i >= 0; i -= 1) {
    const b = sec.els[i];
    if (!holds(b.f, el.f)) continue;
    if (b.type === 'image' && b.pic) return '#22262d';
    if (b.type === 'shape' && b.st.shape !== 'line' && b.st.fill && (b.op ?? 100) > 45) { const a = paint(theme, b.st.fill), c = paint(theme, b.st.fill2); return c ? mix(a, c, 0.5) : a; }
  }
  return section;
}
export function wordColor(theme, ground, v, usual = 'body') {
  if (v && !v.startsWith('t:')) return v;
  const want = paint(theme, v) || theme[usual];
  /* Picked by hand for the whole site: used as picked where it was meant to go. */
  if (theme.own?.[v ? v.slice(2) : usual] && [theme.bg, theme.surface].includes(ground) && want !== ground) return want;
  return contrast(want, ground) >= 4.5 ? want : v ? readable(want, [ground], 4.5, onColor(ground)) : onColor(ground);
}
