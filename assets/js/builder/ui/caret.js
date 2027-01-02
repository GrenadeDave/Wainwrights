/* Words on the page <-> runs, and where the cursor is, counted in letters. */
import { cleanRuns } from '../model/runs.js';

export function readRuns(el) {
  const out = [], marks = (n) => { const p = n.parentElement?.closest('[data-m]'); return p && el.contains(p) ? p.dataset.m : ''; };
  const walk = (n) => n.childNodes.forEach((c, i) => {
    if (c.nodeType === 3) out.push([c.nodeValue.replace(/\u00a0/g, ' '), marks(c)]);
    else if (c.nodeName === 'BR') { if (n.nodeName !== 'LI' || n.textContent) out.push(['\n', marks(c)]); } else { if (/^(DIV|LI|P)$/.test(c.nodeName) && i) out.push(['\n', '']); walk(c); }
  });
  walk(el);
  return cleanRuns(out);
}
function range(shadow) {
  const sel = shadow.getSelection ? shadow.getSelection() : document.getSelection();
  if (!sel) return null;
  if (sel.getComposedRanges) { const r = sel.getComposedRanges({ shadowRoots: [shadow] })[0] || sel.getComposedRanges(shadow)[0]; if (r) return r; }
  return sel.rangeCount ? sel.getRangeAt(0) : null;
}
/* A list item starts a new line, which counts as one letter. */
function spots(el) {
  const out = [];
  let at = 0;
  const walk = (n) => n.childNodes.forEach((c, i) => { if (c.nodeType === 3) { out.push({ node: c, at, end: at + c.length }); at += c.length; } else { if (/^(DIV|LI|P)$/.test(c.nodeName) && i) at += 1; if (c.nodeName === 'LI' && !c.textContent) out.push({ node: c, at, end: at }); walk(c); } });
  walk(el);
  return out;
}
export function getCaret(shadow, el) {
  const r = range(shadow);
  if (!r || !el.contains(r.startContainer)) return null;
  const list = spots(el), find = (node, off) => {
    const s = list.find((x) => x.node === node);
    if (s) return s.at + off;
    const child = node.childNodes[off], next = child && list.find((x) => child === x.node || child.contains(x.node));
    return next ? next.at : (list.filter((x) => node.contains(x.node)).at(-1) || { end: 0 }).end;
  };
  return [find(r.startContainer, r.startOffset), find(r.endContainer, r.endOffset)];
}
/* A stretch of words as a range, to keep them marked while a menu is open. */
export function rangeOf(el, [a, b]) {
  const list = spots(el), s = [...list].reverse().find((x) => a >= x.at), e = list.find((x) => b <= x.end);
  if (!s || !e) return null;
  const r = new Range();
  r.setStart(s.node, Math.min(a - s.at, s.end - s.at)); r.setEnd(e.node, Math.max(0, b - e.at));
  return r;
}
export function setCaret(shadow, el, [a, b]) {
  const list = spots(el), sel = shadow.getSelection ? shadow.getSelection() : document.getSelection();
  if (!list.length) { el.focus(); return; }
  const spot = (v, last) => { const s = (last ? list.find((x) => v <= x.end) : [...list].reverse().find((x) => v >= x.at)) || list.at(-1); return [s.node, Math.max(0, Math.min(s.end - s.at, v - s.at))]; };
  sel.setBaseAndExtent(...spot(a, a === b), ...spot(b, true));
}
