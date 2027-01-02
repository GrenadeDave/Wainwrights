/* What is drawn over the page while something is dragged: where it will land,
   what it lines up with, and its size. */
import { rectOf } from './geometry.js';

export function createMarks({ root, onPlace }) {
  const layer = root.querySelector('[data-overlay]'), stage = root.querySelector('[data-stage]'), host = root.querySelector('[data-page-view]');
  const wrap = Object.assign(document.createElement('div'), { className: 'bx-marks' });
  layer.append(wrap);
  const at = (l, t, w, h) => { const f = stage.getBoundingClientRect(); return `left:${l - f.left}px;top:${t - f.top}px;width:${w}px;height:${h}px`; };
  return {
    clear: () => { wrap.innerHTML = ''; },
    show(t, box, guides, label = '') {
      const r = rectOf(t, box), top = t.box.top, bottom = Math.max(t.rows.at(-1), r.bottom);
      const lines = guides.map((g) => { if (g.axis === 'x') { const c = rectOf(t, { x: Math.floor(g.at), y: 0, w: 1, h: 1 }), x = c.left + (g.at % 1) * (c.right - c.left); return `<i class="bx-guide" style="${at(x - 0.5, top, 1, bottom - top)}"></i>`; } const c = rectOf(t, { x: 0, y: Math.floor(g.at), w: 1, h: 1 }), y = c.top + (g.at % 1) * (c.bottom - c.top); return `<i class="bx-guide" style="${at(t.cols[0], y - 0.5, t.cols.at(-1) - t.cols[0], 1)}"></i>`; }).join('');
      wrap.innerHTML = `<i class="bx-land" style="${at(r.left, r.top, r.right - r.left, r.bottom - r.top)}"></i>${lines}${label ? `<b class="bx-size" style="${at(r.left, r.bottom + 6, 0, 0)};width:auto;height:auto">${label}</b>` : ''}`;
    },
    line(y) { const h = host.getBoundingClientRect(); wrap.innerHTML = `<i class="bx-drop" style="${at(h.left, y - 3, h.width, 6)}"></i>`; },
    box(b) { wrap.innerHTML = `<i class="bx-lasso" style="${at(b.left, b.top, b.right - b.left, b.bottom - b.top)}"></i>`; },
    place: () => onPlace(),
  };
}
