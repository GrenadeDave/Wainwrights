/* Everything that can happen to the blocks on a page. Each function changes the
   design it is given; the store makes the copy and keeps the history. */
import { BLOCKS, BLOCK_LIMIT } from '../catalog/blocks.js';
import { SPANS, values } from '../catalog/options.js';
import { clone, newBlock } from './state.js';
import { findBlock } from './paths.js';

const WIDTHS = values(SPANS);                         // 12, 8, 6, 4
export const nextId = (s) => `b${1 + Math.max(0, ...Object.values(s.layouts).flat().map((b) => Number(b.id.slice(1))))}`;
export const isFull = (s, page) => s.layouts[page].length >= BLOCK_LIMIT;
export const snapSpan = (n) => WIDTHS.reduce((best, w) => (Math.abs(w - n) < Math.abs(best - n) ? w : best), 12);

/* Blocks packed into rows of twelve columns. */
export function rowsOf(list) {
  const rows = [];
  let row = null;
  list.forEach((block, index) => {
    if (!row || row.used + block.span > 12) { row = { used: 0, start: index, blocks: [] }; rows.push(row); }
    row.blocks.push(block);
    row.used += block.span;
  });
  return rows;
}

/* Where a new block goes when nobody said: after the chosen one, otherwise
   before the closing call. */
export function usualSpot(s, page, selected) {
  const list = s.layouts[page], at = list.findIndex((b) => b.id === selected);
  if (at >= 0) return at + 1;
  const end = list.findLastIndex((b) => b.type === 'cta');
  return end > 0 ? end : list.length;
}
export function addBlock(s, page, type, index, span = 12) {
  if (isFull(s, page) || !BLOCKS[type]) return null;
  const block = newBlock(nextId(s), type, { span });
  s.layouts[page].splice(index, 0, block);
  return block.id;
}
export function removeBlock(s, id) {
  const at = findBlock(s, id);
  if (!at) return null;
  at.list.splice(at.index, 1);
  return (at.list[at.index] || at.list[at.index - 1])?.id || null;
}
export function duplicateBlock(s, id) {
  const at = findBlock(s, id);
  if (!at || isFull(s, at.page)) return null;
  const copy = { ...clone(at.block), id: nextId(s) };
  at.list.splice(at.index + 1, 0, copy);
  return copy.id;
}
/* index counts positions in the list as it is now, before the block leaves it. */
export function moveBlock(s, id, index) {
  const at = findBlock(s, id);
  if (!at) return false;
  const to = Math.max(0, Math.min(at.list.length, index)), final = to > at.index ? to - 1 : to;
  if (final === at.index) return false;
  at.list.splice(at.index, 1);
  at.list.splice(final, 0, at.block);
  return true;
}
/* Two blocks that fill a row stay a full row: widen one and the other narrows. */
export function resizeBlock(s, id, wanted) {
  const at = findBlock(s, id);
  if (!at) return;
  const span = snapSpan(wanted), row = rowsOf(at.list).find((r) => r.blocks.includes(at.block));
  if (row.used === 12 && row.blocks.length === 2 && span !== at.block.span) {
    row.blocks.find((b) => b !== at.block).span = span === 12 ? 12 : 12 - span;
  }
  at.block.span = span;
}
export function stepSpan(span, direction) {
  const i = WIDTHS.indexOf(span) - direction;
  return WIDTHS[Math.max(0, Math.min(WIDTHS.length - 1, i))];
}
