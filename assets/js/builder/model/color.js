/* Colour arithmetic: mixing and WCAG contrast. */
export function normalizeHex(value, fallback = '#334155') {
  let raw = String(value || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(raw)) raw = raw.replace(/./g, '$&$&');
  return /^[0-9a-f]{6}$/i.test(raw) ? `#${raw.toLowerCase()}` : fallback;
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(normalizeHex(hex, '#000000').slice(i, i + 2), 16));
const channel = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

export function mix(a, b, weightB) {
  const A = rgb(a), B = rgb(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * weightB).toString(16).padStart(2, '0')).join('')}`;
}
export function luminance(hex) {
  const [r, g, b] = rgb(hex).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/* Move a colour toward black or white until it reads on every ground given. */
export function readable(fg, grounds, min, toward) {
  let out = normalizeHex(fg);
  for (let i = 0; i < 60 && grounds.some((g) => contrast(out, g) < min); i += 1) out = mix(out, toward, 0.09);
  return out;
}
export const onColor = (bg) => (contrast('#ffffff', bg) >= contrast('#111111', bg) ? '#ffffff' : '#111111');
