/* The colours the site uses, from its theme and anything changed on top. Theme
   colours are pushed until they can be read; a colour someone picked by hand
   is used exactly as picked, and the Finish list says if it is hard to read. */
import { NIGHT, PALETTES } from '../catalog/palettes.js';
import { mix, onColor, readable } from './color.js';

export function themeTokens({ style }) {
  const preset = PALETTES[style.palette], night = style.mood === 'dark' && !preset.dark, set = { ...style.own }, own = Object.fromEntries(Object.entries(set).filter(([, v]) => v));
  const base = { ...preset, ...(night ? NIGHT : {}), ...own }, dark = onColor(base.bg) === '#ffffff', toward = dark ? '#ffffff' : '#000000';
  const accent = own.accent || readable(preset.accent, [base.bg, base.surface], 4.5, toward), soft = mix(accent, base.bg, 0.86), grounds = [base.bg, base.surface, soft];
  const word = (k, want) => own[k] || readable(base[k], grounds, want, toward);
  const ink = word('ink', 7), body = word('body', 4.5);
  return {
    dark, own, accent, accent2: base.accent2, soft, bg: base.bg, surface: base.surface, line: base.line, ink, body,
    muted: readable(mix(body, base.bg, 0.2), grounds, 4.5, toward), accentOnSoft: readable(accent, [soft], 4.5, toward), onAccent: onColor(accent),
    footBg: mix(dark ? base.bg : ink, '#000000', dark ? 0.45 : 0.25), footInk: '#f4f5f7', footMuted: '#c3c9d2',
  };
}
/* The theme as it comes, for the theme pictures. */
export const themeLook = (id) => themeTokens({ style: { palette: id, mood: 'light', own: {} } });
