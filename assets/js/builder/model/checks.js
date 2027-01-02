/* What is still missing before a design is ready to show anyone. Each note says
   where to go, so the Finish panel can take the person straight there. */
import { LISTS } from '../catalog/items.js';
import { BLOCKS } from '../catalog/blocks.js';
import { pagesOn } from './state.js';
import { isEmail, safeUrl } from './text.js';

const same = (a, b, fields) => fields.every((f) => (a?.[f.key] || '') === (b?.[f.key] || ''));

export function checkDesign(s) {
  const notes = [], add = (text, go) => notes.push({ text, go });
  const b = s.business, used = pagesOn(s).flatMap((p) => s.layouts[p.id].map((block) => ({ block, page: p })));
  if (!b.name.trim()) add('Add your business name.', { panel: 'business', focus: 'business.name' });
  if (!b.phone.trim() && !b.email.trim()) add('Add a phone number or an email address, so people can reach you.', { panel: 'business', focus: 'business.phone' });
  if (b.email.trim() && !isEmail(b.email)) add('Check your email address. It does not look complete.', { panel: 'business', focus: 'business.email' });

  const lists = new Set();
  for (const { block, page } of used) {
    const def = BLOCKS[block.type], go = { block: block.id };
    if (def.list && !lists.has(def.list)) {
      lists.add(def.list);
      const list = LISTS[def.list], rows = s.items[def.list];
      const left = rows.filter((row) => list.sample.some((x) => same(row, x, list.fields))).length;
      if (left) add(`${list.label}: ${left === rows.length ? 'replace the sample words' : `${left} of ${rows.length} still have sample words`}.`, go);
      if (!rows.length) add(`${list.label}: the list is empty.`, go);
    }
    if (block.type === 'gallery' && !block.pictures.length) add(`The gallery on ${page.label} has no pictures, so it will be left out.`, go);
    if (block.type === 'media' && !block.picture) add(`“Picture and words” on ${page.label} has no picture.`, go);
    const pics = [block.picture, ...(block.pictures || [])].filter(Boolean).filter((p) => !p.alt.trim()).length;
    if (pics) add(`${def.label} on ${page.label}: describe the picture for people who cannot see it.`, go);
    if (block.link === 'url' && !safeUrl(block.url)) add(`${def.label} on ${page.label}: the button needs a web address.`, go);
    for (const f of def.fields) {
      if (!f.bind && typeof f.text === 'string' && ['promo', 'announce', 'text', 'media'].includes(block.type) && f.key !== 'kicker' && f.key !== 'cta' && f.text && block.text[f.key] === undefined) {
        add(`${def.label} on ${page.label} still has sample words.`, go);
        break;
      }
    }
  }
  return notes;
}
