/* The two lists: versions of the whole design, and pieces to use again. */
import { clip } from '../model/text.js';
import { normalize } from '../model/normalize.js';
import { createShelf } from './shelf.js';

export const versions = createShelf('versions', (r) => (r?.id && r.state ? { id: r.id, at: Number(r.at) || 0, name: clip(r.name, 60) || 'Version', auto: Boolean(r.auto), state: normalize(r.state) } : null), 40);
/* A piece is { kind: 'els', els } or { kind: 'section', section }. */
const proof = (section) => normalize({ version: 4, sections: { home: [section] } }).sections.home[0];
export const mine = createShelf('mine', (r) => {
  if (!r?.id || !(r.els || r.section)) return null;
  const sec = proof(r.section || { id: 's1', els: r.els }), base = { id: r.id, at: Number(r.at) || 0, name: clip(r.name, 40) || 'My piece' };
  return r.section ? { ...base, kind: 'section', section: sec } : { ...base, kind: 'els', els: sec.els };
}, 80);
