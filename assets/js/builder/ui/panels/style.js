/* Theme: ready-made looks, every site colour, fonts and shapes. */
import { FONTS, FACES } from '../../catalog/fonts.js';
import { STYLE_OPTIONS } from '../../catalog/options.js';
import { PALETTES, SITE_COLORS } from '../../catalog/palettes.js';
import { THEMES } from '../../catalog/themes.js';
import { themeLook, themeTokens } from '../../model/theme.js';
import { icon } from '../icons.js';
import { act, choice, toggle } from '../fields.js';

/* A theme as a tiny page: its heading font, its colours, its corners. */
export function themeTile(theme, on) {
  const c = themeLook(theme.id), f = FONTS[theme.style.font], r = { round: 7, soft: 4, sharp: 0, pill: 12 }[theme.style.corners];
  return act('theme', `<span class="bx-look" style="background:${c.bg};border-color:${c.line}"><em style="color:${c.ink};font-family:${FACES[f.head].css.replace(/"/g, "'")};font-weight:${f.weight}">Aa</em><i style="background:${c.accent};border-radius:${r}px"></i><i style="background:${c.accent2};border-radius:${r}px"></i></span><b>${PALETTES[theme.id].label}</b>`, [theme.id], `bx-theme${on ? ' is-on' : ''}`, `data-look="${theme.id}" aria-pressed="${on}"`);
}
export function stylePanel({ state: s }) {
  const st = s.style, t = themeTokens(s), mine = Object.values(st.own).some(Boolean);
  return `<h2>Theme</h2><p class="bx-note">Point at one to see it on your page. Click to keep it.</p>
  <section data-key="themes"><div class="bx-themes">${THEMES.map((x) => themeTile(x, x.id === st.palette)).join('')}</div></section>
  <section data-key="logo"><h3>From your logo</h3><p class="bx-note">Colours picked out of your logo, or any picture.</p>${act('logoTheme', `${icon('spark')}Make a theme from a picture`, [], 'bx-btn bx-wide')}</section>
  <section data-key="colours"><h3>Site colours</h3><p class="bx-note">Change one and it changes everywhere.</p><div class="bx-cols">${SITE_COLORS.map(([k, name]) => `<label data-key="own-${k}"><input type="color" data-bind="style.own.${k}" value="${t[k]}"><span>${name}</span></label>`).join('')}</div>${mine ? act('themeColours', 'Back to the theme colours', [], 'bx-btn bx-wide') : ''}${PALETTES[st.palette].dark ? '' : toggle('style.mood', 'Dark version', st.mood === 'dark').replace('data-bind', 'data-on="dark" data-off="light" data-bind')}</section>
  <section data-key="fonts">${choice('style.font', 'Fonts', Object.entries(FONTS).map(([id, f]) => [id, f.label]), st.font).replace(/value="(\w+)"([^>]*)><span>/g, (m, id, rest) => `value="${id}"${rest}><span style="font-family:${FACES[FONTS[id].head].css.replace(/"/g, "'")};font-weight:${FONTS[id].weight}">`)}</section>
  <section data-key="shape">${['corners', 'header', 'enter'].map((k) => choice(`style.${k}`, STYLE_OPTIONS[k].label, STYLE_OPTIONS[k].options, st[k])).join('')}<p class="bx-note">Visitors who ask their device for less movement get none.</p></section>`;
}
