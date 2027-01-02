/* Dragging a block to a new place, or a new block in from the Add list. A line
   shows where it will land; Escape calls it off. */
import { rowsOf } from '../model/blocks.js';

export function createDrag({ root, canvas, store, session, actions }) {
  const layer = root.querySelector('[data-overlay]'), stage = root.querySelector('[data-stage]');
  const line = Object.assign(document.createElement('div'), { className: 'bx-line', hidden: true });
  const ghost = Object.assign(document.createElement('div'), { className: 'bx-ghost', hidden: true });
  layer.append(line); document.body.append(ghost);

  function target(x, y) {
    const h = canvas.host.getBoundingClientRect();
    if (x < h.left || x > h.right || y < h.top - 30 || y > h.bottom + 30) return null;
    const list = store.get().layouts[session.get().page];
    if (!list) return null;
    if (!list.length) return { index: 0, rect: canvas.site.querySelector('.gap').getBoundingClientRect(), side: 'top' };
    let best = null;
    for (const row of rowsOf(list)) {
      row.blocks.forEach((b, i) => {
        const r = canvas.blockEl(b.id)?.getBoundingClientRect();
        if (!r) return;
        const across = row.blocks.length > 1 && r.width < h.width * 0.9;
        const inside = y >= r.top && y <= r.bottom && (!across || (x >= r.left && x <= r.right));
        const away = inside ? 0 : Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) + 1;
        if (best && away >= best.away) return;
        const after = across ? x > r.left + r.width / 2 : y > r.top + r.height / 2;
        best = { away, index: row.start + i + (after ? 1 : 0), rect: r, side: across ? (after ? 'right' : 'left') : after ? 'bottom' : 'top' };
      });
    }
    return best;
  }
  function mark(to) {
    line.hidden = !to;
    if (!to) return;
    const f = stage.getBoundingClientRect(), h = canvas.host.getBoundingClientRect(), { rect: r, side } = to, upright = side === 'left' || side === 'right';
    const top = Math.max(h.top, Math.min(h.bottom - 4, side === 'bottom' ? r.bottom : r.top));
    Object.assign(line.style, {
      left: `${(side === 'right' ? r.right : r.left) - f.left - (upright ? 2 : 0)}px`, top: `${top - f.top - (upright ? 0 : 2)}px`,
      width: upright ? '4px' : `${r.width}px`, height: upright ? `${Math.min(h.bottom, r.bottom) - top}px` : '4px',
    });
  }

  /* what: { move: id } or { add: type }, plus a label */
  function start(e, what) {
    if (e.button) return;
    const from = { x: e.clientX, y: e.clientY };
    let on = false, to = null, last = from, raf = 0;
    const roll = () => {                                     // keep scrolling while held near an edge
      const h = canvas.host.getBoundingClientRect(), pull = last.y < h.top + 60 ? last.y - h.top - 60 : last.y > h.bottom - 60 ? last.y - h.bottom + 60 : 0;
      if (pull && last.x > h.left && last.x < h.right) { canvas.host.scrollTop += Math.max(-18, Math.min(18, pull / 3)); to = target(last.x, last.y); mark(to); }
      raf = requestAnimationFrame(roll);
    };
    const move = (m) => {
      last = { x: m.clientX, y: m.clientY };
      if (!on) {
        if (Math.hypot(last.x - from.x, last.y - from.y) < 6) return;
        on = true; ghost.textContent = what.label; ghost.hidden = false; root.classList.add('is-dragging'); roll();
      }
      m.preventDefault();
      ghost.style.transform = `translate(${last.x + 12}px,${last.y + 12}px)`;
      to = target(last.x, last.y);
      mark(to);
    };
    const finish = (drop) => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); removeEventListener('keydown', esc, true);
      ghost.hidden = line.hidden = true; root.classList.remove('is-dragging');
      if (!on) return;
      addEventListener('click', stop, true); setTimeout(() => removeEventListener('click', stop, true));
      if (drop && to) { if (what.move) actions.moveTo(what.move, to.index); else actions.add(what.add, to.index, 12); }
    };
    const stop = (c) => { c.stopPropagation(); c.preventDefault(); }, up = () => finish(true), cancel = () => finish(false);
    const esc = (k) => { if (k.key === 'Escape') { k.stopPropagation(); k.preventDefault(); finish(false); } };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); addEventListener('keydown', esc, true);
  }
  return { start };
}
