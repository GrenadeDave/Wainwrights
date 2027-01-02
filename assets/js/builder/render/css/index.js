/* The complete stylesheet of a customer's site. */
import { FONTS } from '../../catalog/fonts.js';
import { baseCss } from './base.js';
import { chromeCss } from './chrome.js';
import { blocksCss } from './blocks.js';
import { motionCss } from './motion.js';

/* fontSrc(file) returns the address of a font file, or '' to leave it out. */
export function siteCss(s, theme, fontSrc = () => '') {
  const font = FONTS[s.style.font];
  const faces = font.faces.map((f) => [f, fontSrc(f.file)]).filter(([, src]) => src)
    .map(([f, src]) => `@font-face{font-family:"${f.family}";src:url("${src}") format("woff2");font-weight:${f.weight};font-display:swap}`).join('\n');
  return `${faces}${baseCss(theme, font)}${chromeCss(theme)}${blocksCss()}${motionCss(s)}`;
}
/* Only for a real page: the editor must not restyle the page it sits in. */
export const documentCss = (theme) => `html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:84px}body{margin:0;background:${theme.bg}}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}\n`;
