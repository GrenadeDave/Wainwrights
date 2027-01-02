/* Site colours from a picture's own colours. Takes the pixels as r,g,b,a
   numbers, so it can be checked without a browser. */
import { contrast, mix, onColor, readable } from './color.js';

const hex = (r, g, b) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
function hsl(r, g, b) {
  const [R, G, B] = [r / 255, g / 255, b / 255], hi = Math.max(R, G, B), lo = Math.min(R, G, B), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === R ? ((G - B) / d + 6) % 6 : hi === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return { h: h * 60, s: d ? d / (1 - Math.abs(2 * l - 1)) : 0, l };
}
const apart = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
/* The picture's strongest colours: [{ hex, h, s, l, share }], best first. */
export function coloursIn(data) {
  const bins = new Map();
  let seen = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    seen += 1;
    const k = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4), b = bins.get(k) || [0, 0, 0, 0];
    b[0] += data[i]; b[1] += data[i + 1]; b[2] += data[i + 2]; b[3] += 1; bins.set(k, b);
  }
  const all = [...bins.values()].map(([r, g, b, n]) => ({ hex: hex(r / n, g / n, b / n), ...hsl(r / n, g / n, b / n), share: n / seen })).filter((c) => c.share > 0.002);
  /* A strong colour counts for more than a large pale area. */
  const score = (c) => Math.sqrt(c.share) * (0.12 + c.s) * (1 - Math.abs(c.l - 0.48) * 1.3), out = [];
  for (const c of all.sort((a, b) => score(b) - score(a))) if (!out.some((o) => (o.s < 0.15 && c.s < 0.15 ? Math.abs(o.l - c.l) < 0.25 : apart(o.h, c.h) < 26 && Math.abs(o.l - c.l) < 0.28))) out.push(c);
  return out.slice(0, 6);
}
/* Three looks made from them: light, tinted and dark. */
export function looksFrom(data) {
  const found = coloursIn(data), strong = found.filter((c) => c.s > 0.16 && c.l > 0.1 && c.l < 0.92), main = strong[0]?.hex || found[0]?.hex || '#334155', other = strong[1]?.hex || mix(main, onColor(main), 0.35);
  const build = (label, bg, surface, dark) => {
    const toward = dark ? '#ffffff' : '#000000', accent = readable(main, [bg, surface], 4.5, toward), ink = readable(mix(main, toward, 0.84), [bg, surface], 9, toward);
    return { label, dark, own: { accent, accent2: contrast(other, bg) < 1.3 ? mix(other, toward, 0.3) : other, bg, surface, ink, body: readable(mix(ink, bg, 0.2), [bg, surface, mix(accent, bg, 0.86)], 5, toward), line: mix(bg, ink, 0.16) } };
  };
  return [build('Light', mix(main, '#ffffff', 0.95), '#ffffff', false), build('Tinted', mix(main, '#ffffff', 0.84), mix(main, '#ffffff', 0.94), false), build('Dark', mix(main, '#07090d', 0.9), mix(main, '#10141b', 0.84), true)];
}
