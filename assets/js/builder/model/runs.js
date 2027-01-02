/* Words with parts that look different: [[text, marks], ...]. Marks are a few
   letters, then settings, separated by spaces, as in "bu s:1.5 c:t:accent".
     b bold  n normal weight  i italic  u underline  a accent colour  h highlight
     s:1.5 size against the rest   c:#ff0000 colour   f:lora font */
import { FACES } from '../catalog/fonts.js';
import { cleanColor } from './paint.js';
import { esc } from './text.js';

const LETTERS = 'bniuah', KINDS = { s: (v) => (Number(v) > 0 && Number(v) !== 1 ? String(Math.min(12, Math.max(0.1, Math.round(Number(v) * 1000) / 1000))) : ''), c: (v) => cleanColor(v), f: (v) => (Object.hasOwn(FACES, v) ? v : '') };
export function readMarks(m) {
  const out = { letters: '' };
  for (const t of String(m || '').split(' ')) { const k = t[1] === ':' ? t[0] : ''; if (k) { const v = KINDS[k]?.(t.slice(2)); if (v) out[k] = v; } else out.letters += t; }
  out.letters = [...LETTERS].filter((c) => out.letters.includes(c)).join('');
  return out;
}
const writeMarks = (m) => [m.letters, ...Object.keys(KINDS).filter((k) => m[k]).map((k) => `${k}:${m[k]}`)].filter(Boolean).join(' ');
const tidy = (m) => (m ? writeMarks(readMarks(m)) : '');

export function cleanRuns(v, max = 4000) {
  const out = [];
  let left = max;
  for (const r of Array.isArray(v) ? v : [[String(v ?? ''), '']]) {
    const t = String((Array.isArray(r) ? r[0] : r) ?? '').replace(/\u0000/g, '').replace(/\r\n?/g, '\n').slice(0, left), m = tidy(Array.isArray(r) ? r[1] : '');
    if (!t) continue;
    left -= t.length;
    if (out.length && out.at(-1)[1] === m) out.at(-1)[0] += t; else out.push([t, m]);
  }
  return out;
}
export const plain = (runs) => runs.map((r) => r[0]).join('');

function cut(runs, from, to) {
  const out = [];
  let at = 0;
  for (const [t, m] of runs) {
    const a = Math.max(0, Math.min(t.length, from - at)), b = Math.max(0, Math.min(t.length, to - at));
    if (a) out.push([t.slice(0, a), m, false]);
    if (b > a) out.push([t.slice(a, b), m, true]);
    if (b < t.length) out.push([t.slice(Math.max(a, b)), m, false]);
    at += t.length;
  }
  return out;
}
const within = (runs, from, to) => cut(runs, from, to).filter((c) => c[2]).map((c) => readMarks(c[1]));
const change = (runs, from, to, fn) => cleanRuns(cut(runs, from, to).map(([t, m, inside]) => { if (!inside) return [t, m]; const k = readMarks(m); fn(k); return [t, writeMarks(k)]; }));

/* What the words between two positions have in common. */
export function marksIn(runs, from, to) {
  const all = within(runs, from, to), same = (k) => (all.length && all.every((m) => m[k] === all[0][k]) ? all[0][k] || '' : '');
  return { letters: [...LETTERS].filter((c) => all.length && all.every((m) => m.letters.includes(c))).join(''), s: same('s'), c: same('c'), f: same('f') };
}
/* Switch a letter on or off. Off only if all of it has it. */
export function toggleMark(runs, from, to, mark) {
  const on = marksIn(runs, from, to).letters.includes(mark), other = { b: 'n', n: 'b' }[mark];
  return change(runs, from, to, (m) => { m.letters = m.letters.replace(mark, '').replace(other, '') + (on ? '' : mark); if (mark === 'a' && !on) delete m.c; });
}
/* Set size, colour or font; an empty value takes it off. */
export const setMark = (runs, from, to, kind, value) => change(runs, from, to, (m) => { m[kind] = value; if (kind === 'c') m.letters = m.letters.replace('a', ''); });
export const dropMarks = (runs, kinds) => change(runs, 0, 1e6, (m) => { for (const k of kinds) { delete m[k]; m.letters = m.letters.replace(k, ''); } });

/* color(value) gives the colour to print; keep: note the marks for the editor. */
const one = ([t, m], color, keep) => {
  if (!m) return esc(t);
  const k = readMarks(m), look = [k.s && `font-size:${k.s}em`, k.c && `color:${color(k.c)};-webkit-text-fill-color:currentColor`, k.f && `font-family:${FACES[k.f].css.replace(/"/g, "'")}`].filter(Boolean).join(';');
  return `<span${k.letters ? ` class="${[...k.letters].map((c) => `m-${c}`).join(' ')}"` : ''}${look ? ` style="${look}"` : ''}${keep ? ` data-m="${esc(m)}"` : ''}>${esc(t)}</span>`;
};
export const runsHtml = (runs, color = (v) => v, keep = false) => runs.map((r) => one(r, color, keep)).join('');
export const runFaces = (runs) => runs.map((r) => readMarks(r[1]).f).filter(Boolean);
/* One list of runs for each line, for bullet lists. */
export function lines(runs) {
  const out = [[]];
  for (const [t, m] of runs) t.split('\n').forEach((part, i) => { if (i) out.push([]); if (part) out.at(-1).push([part, m]); });
  return out;
}
