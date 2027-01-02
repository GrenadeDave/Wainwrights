/* Drag to reorder inside a side-panel list. onMove(list, from, to). */
export function makeSortable(panel, onMove) {
  panel.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('[data-sort]'), row = grip?.closest('[data-row]');
    if (!row || e.button) return;
    e.preventDefault();
    const list = row.parentElement, rows = [...list.querySelectorAll(':scope>[data-row]')], from = rows.indexOf(row);
    let to = from;
    grip.setPointerCapture(e.pointerId);
    row.classList.add('is-held');
    const move = (m) => {
      to = rows.filter((r) => r !== row).filter((r) => { const b = r.getBoundingClientRect(); return m.clientY > b.top + b.height / 2; }).length;
      rows.forEach((r) => r.classList.remove('drop-before', 'drop-after'));
      const rest = rows.filter((r) => r !== row);
      if (to !== from) (rest[to] || rest.at(-1))?.classList.add(rest[to] ? 'drop-before' : 'drop-after');
    };
    const done = (m) => {
      grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', done); grip.removeEventListener('pointercancel', done);
      rows.forEach((r) => r.classList.remove('drop-before', 'drop-after', 'is-held'));
      if (m.type === 'pointerup' && to !== from) onMove(list.dataset.list, from, to);
    };
    grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', done); grip.addEventListener('pointercancel', done);
  });
}
