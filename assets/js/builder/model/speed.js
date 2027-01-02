/* How heavy the finished site will be, and what weighs it down. size(id) gives
   a picture's bytes. The times assume a middling phone connection. */
import { facesUsed } from '../render/used.js';
import { pictureList } from './pictures.js';
import { pagesOn } from './pages.js';
import { plural } from './text.js';

const KB = 1024, CODE = 26 * KB, FONT = 45 * KB, LINE = 1.1 * KB * KB;        // bytes a second, about 9 Mbit
const MOVING = new Set(['glow', 'beam', 'float', 'pulse', 'spin', 'wiggle', 'flow', 'shine', 'ticker']);
export const weigh = (bytes) => (bytes >= KB * KB ? `${(bytes / KB / KB).toFixed(1)} MB` : `${Math.round(bytes / KB)} KB`);

export function speedOf(s, size) {
  const fonts = facesUsed(s).length, notes = [], logo = s.business.logo ? size(s.business.logo.id) : 0;
  const pages = pagesOn(s).map((p) => {
    const secs = s.sections[p.id], pics = [...new Set(secs.flatMap(pictureList))], outside = secs.flatMap((x) => x.els).filter((e) => e.type === 'embed' || e.type === 'map').length;
    return { id: p.id, label: p.label, pics, outside, bytes: CODE + fonts * FONT + logo + pics.reduce((n, id) => n + size(id), 0), moving: secs.flatMap((x) => x.els.flatMap((e) => e.fx)).filter((f) => MOVING.has(f.id)).length, backs: secs.filter((x) => x.back && !x.pop).length };
  });
  for (const p of pages) {
    const heavy = p.pics.filter((id) => size(id) > 260 * KB);
    if (heavy.length) notes.push({ text: `${p.label}: ${plural(heavy.length, 'heavy picture')}, ${weigh(heavy.reduce((n, id) => n + size(id), 0))} together.`, pics: heavy });
    if (p.bytes > 2.5 * KB * KB) notes.push({ text: `${p.label} is ${weigh(p.bytes)}. Fewer pictures would help people on phones.`, page: p.id });
    if (p.moving > 14) notes.push({ text: `${p.label}: ${p.moving} effects run all the time. Keep the best few, so older phones stay smooth.`, page: p.id });
    if (p.backs > 3) notes.push({ text: `${p.label}: ${p.backs} moving backgrounds. One or two stand out more.`, page: p.id });
    if (p.outside > 2) notes.push({ text: `${p.label}: ${p.outside} videos and maps load from other sites.`, page: p.id });
  }
  if (fonts > 4) notes.push({ text: `${fonts} fonts are in use. Three or four load faster and look tidier.`, panel: 'style' });
  const worst = pages.reduce((a, b) => (b.bytes > a.bytes ? b : a)), secs = worst.bytes / LINE + 0.5;
  return { pages, notes, fonts, worst, secs, grade: secs < 1.6 && !notes.length ? 'fast' : secs < 3 ? 'good' : 'slow' };
}
