/* The words in a block: what was typed, or the starting words until then. */
import { BLOCKS } from '../catalog/blocks.js';
import { getAt } from './paths.js';

export function fieldPath(block, field) { return field.bind || `block.${block.id}.text.${field.key}`; }

export function wordsOf(s, block, page) {
  return Object.fromEntries(BLOCKS[block.type].fields.map((f) => {
    const typed = f.bind ? getAt(s, f.bind) || undefined : block.text[f.key];
    const value = typed !== undefined ? typed : typeof f.text === 'function' ? f.text(s, page) : f.text;
    return [f.key, { value, path: fieldPath(block, f), typed: typed !== undefined, multi: Boolean(f.multi), label: f.label }];
  }));
}
