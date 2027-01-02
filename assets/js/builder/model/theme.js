/* Turns the style choices into the colours the site uses. Text colours are
   pushed until they pass AA, so no choice can make the words unreadable. */
import { PALETTES, CUSTOM, CUSTOM_BASE } from '../catalog/palettes.js';
import { mix, normalizeHex, onColor, readable } from './color.js';

const NIGHT = { bg: '#0E141B', surface: '#16202B', ink: '#F2F5F8', body: '#D3DCE5', muted: '#AEBAC7', line: '#2B3746' };

export function themeTokens({ style }) {
  const custom = style.palette === CUSTOM;
  const preset = PALETTES[custom ? CUSTOM_BASE : style.palette];
  const raw = custom ? normalizeHex(style.accent, preset.accent) : preset.accent;
  const dark = style.mood === 'dark';
  const base = dark ? NIGHT : preset;
  const toward = dark ? '#ffffff' : '#000000';
  const grounds = [base.bg, base.surface];
  const accent = readable(raw, grounds, 4.5, toward);
  const soft = mix(accent, base.bg, 0.86);
  return {
    dark, raw, accent, soft,
    bg: base.bg, surface: base.surface, line: base.line,
    ink: readable(base.ink, [...grounds, soft], 7, toward),
    body: readable(base.body, [...grounds, soft], 4.5, toward),
    muted: readable(base.muted, [...grounds, soft], 4.5, toward),
    accentOnSoft: readable(accent, [soft], 4.5, toward),
    onAccent: onColor(accent),
    footBg: dark ? '#080C11' : '#101C2B', footInk: '#EDF1F6', footMuted: '#B6C2D0',
  };
}
