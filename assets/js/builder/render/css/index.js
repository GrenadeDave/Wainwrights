/* The complete stylesheet of a customer's site. */
import { FACES, FONTS } from '../../catalog/fonts.js';
import { EFFECTS } from '../../catalog/effects/index.js';
import { RADIUS } from '../../catalog/options.js';
import { facesUsed, effectsUsed } from '../used.js';
import { baseCss } from './base.js';
import { chromeCss } from './chrome.js';
import { gridCss } from './grid.js';
import { widgetCss } from './widgets.js';

const CALM = `.site.js .en:not(.is-in)>.a{opacity:0}
@media (prefers-reduced-motion:reduce){.site *,.site *::before,.site *::after{animation:none!important;transition:none!important}.site.js .en>.a{opacity:1!important}}
@media print{.site-head{position:static!important}.nav-toggle,.site-nav{display:none!important}.site *{animation:none!important}.site.js .en>.a{opacity:1!important}}`;

/* fontSrc(file) returns the address of a font file, or '' to leave it out. */
export function siteCss(s, theme, fontSrc = () => '', all = false) {
  const font = FONTS[s.style.font];
  const faces = facesUsed(s).map((f) => [f, fontSrc(f.file)]).filter(([, src]) => src)
    .map(([f, src]) => `@font-face{font-family:"${f.family}";src:url("${src}") format("woff2");font-weight:${f.weight};font-display:swap}`).join('\n');
  const look = { head: FACES[font.head].css, body: FACES[font.body].css, weight: font.weight, radius: RADIUS[s.style.corners] };
  const fx = [...(all ? Object.values(EFFECTS) : effectsUsed(s))].map((e) => e.css || '').join('\n');
  return `${faces}${baseCss(theme, look)}${chromeCss(theme)}${gridCss()}${widgetCss()}${fx}\n${CALM}`;
}
/* Only for a real page: the editor must not restyle the page it sits in. */
export const documentCss = (theme) => `html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:84px}body{margin:0;background:${theme.bg}}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}\n`;
