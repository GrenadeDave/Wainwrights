/* Fills in the writing help's lines for one business. */
import { PHRASES } from '../catalog/phrases.js';
import { tradeOf } from '../catalog/trades.js';

const low = (v) => (/^[A-Z][a-z]/.test(v) ? v[0].toLowerCase() + v.slice(1) : v);
/* "24 Main St, Groveland, CA 95321" is no good in a sentence: keep the town. */
export function townOf(address) {
  const parts = address.split(',').map((x) => x.trim()).filter(Boolean), town = parts.filter((x) => !/\d/.test(x) && !/^(CA|[A-Z]{2})$/.test(x));
  return town[0] || '';
}
export function ideasFor(s, role, tone) {
  const b = s.business, t = tradeOf(b.trade), known = b.trade && b.trade !== 'other', service = known ? t.does[0][0] : '';
  const words = { name: b.name.trim(), area: townOf(b.address), work: known ? t.work : '', get: known ? t.get : '', service }, out = [];
  for (const line of PHRASES[role][tone]) {
    let gap = false;
    const text = line.replace(/\{(\w+)(\.low)?\}/g, (m, k, small) => { if (!words[k]) gap = true; return small ? low(words[k]) : words[k]; });
    if (!gap) out.push(text);
  }
  return out;
}
