/* The toolbar and width handle that float over the chosen block. They sit on
   top of the page view, not inside it, so they cannot end up in a download. */
import { BLOCKS } from '../catalog/blocks.js';
import { SPANS } from '../catalog/options.js';
import { snapSpan } from '../model/blocks.js';
import { findBlock } from '../model/paths.js';
import { icon } from './icons.js';

export function createOverlay({ root, canvas, store, session, actions, drag }) {
  const layer = root.querySelector('[data-overlay]'), frame = root.querySelector('[data-stage]');
  layer.insertAdjacentHTML('beforeend', `<div class="bx-tools" role="toolbar" aria-label="Chosen block" hidden>
    <button type="button" class="bx-grip" data-grip title="Drag to move" aria-hidden="true" tabindex="-1">${icon('grip')}<span data-name></span></button>
    <button type="button" data-do="up" aria-label="Move up" title="Move up (Alt + Up)">${icon('up')}</button>
    <button type="button" data-do="down" aria-label="Move down" title="Move down (Alt + Down)">${icon('down')}</button>
    <select data-width aria-label="Width" title="Width">${SPANS.map(([n, name]) => `<option value="${n}">${name}</option>`).join('')}</select>
    <button type="button" data-do="duplicate" aria-label="Duplicate" title="Duplicate (Ctrl + D)">${icon('copy')}</button>
    <button type="button" data-do="addBelow" aria-label="Add a block below" title="Add a block below">${icon('plus')}</button>
    <button type="button" data-do="remove" aria-label="Delete" title="Delete">${icon('bin')}</button>
  </div><div class="bx-width" data-handle title="Drag to change the width" hidden></div>`);
  const tools = layer.querySelector('.bx-tools'), handle = layer.querySelector('[data-handle]'), width = layer.querySelector('[data-width]');

  function place() {
    const v = session.get(), at = v.mode === 'edit' && v.selected && findBlock(store.get(), v.selected), el = at && canvas.blockEl(v.selected);
    tools.hidden = handle.hidden = !el;
    if (!el) return;
    tools.querySelector('[data-name]').textContent = BLOCKS[at.block.type].label;
    width.value = at.block.span;
    tools.querySelector('[data-do="up"]').disabled = at.index === 0;
    tools.querySelector('[data-do="down"]').disabled = at.index === at.list.length - 1;
    const f = frame.getBoundingClientRect(), b = el.getBoundingClientRect(), h = canvas.host.getBoundingClientRect(), size = tools.getBoundingClientRect();
    const above = b.top - size.height - 4, inside = Math.max(b.top, h.top) + 6;
    const gone = b.bottom < h.top + 20 || b.top > h.bottom - 20;
    tools.style.visibility = gone ? 'hidden' : '';
    /* Above the block when there is room. Otherwise below it, so it never covers words being typed if it can help it. */
    const top = above > h.top + 2 ? above : b.bottom < h.bottom - size.height - 4 ? b.bottom + 4 : inside;
    tools.style.transform = `translate(${Math.round(Math.max(4, Math.min(b.left - f.left + 6, f.width - size.width - 4)))}px,${Math.round(top - f.top)}px)`;
    const y = Math.max(b.top, h.top) + (Math.min(b.bottom, h.bottom) - Math.max(b.top, h.top)) / 2;
    handle.style.visibility = gone ? 'hidden' : '';
    handle.style.transform = `translate(${Math.round(Math.min(b.right, h.right) - f.left - 11)}px,${Math.round(y - f.top - 26)}px)`;
  }

  width.addEventListener('change', () => actions.resize(session.get().selected, width.value));
  layer.querySelector('[data-grip]').addEventListener('pointerdown', (e) => drag.start(e, { move: session.get().selected, label: tools.querySelector('[data-name]').textContent }));

  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const id = session.get().selected, el = canvas.blockEl(id), grid = el.parentElement.getBoundingClientRect(), left = el.getBoundingClientRect().left;
    handle.setPointerCapture(e.pointerId);
    let span = Number(el.dataset.span);
    const before = span, move = (m) => { span = snapSpan((m.clientX - left) / (grid.width / 12)); el.dataset.span = span; width.value = span; place(); };
    const stop = (m) => {
      handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', stop); handle.removeEventListener('pointercancel', stop);
      el.dataset.span = before;
      if (m.type === 'pointerup') actions.resize(id, span);
      place();
    };
    handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', stop); handle.addEventListener('pointercancel', stop);
  });
  canvas.onMove(place);
  return { place };
}
