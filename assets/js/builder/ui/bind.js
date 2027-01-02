/* Saves what is changed in any control and runs what any button asks for. Used
   by the side panel and by the toolbar on the page. */
import { renameHeading } from '../model/pages.js';
import { findEl, getAt, setAt } from '../model/paths.js';

export function bind(area, { store, session, actions }) {
  /* A change to one of several chosen things is made to all that have it. */
  function change(path, value, options) {
    const ids = session.get().ids, part = /^el\.(e\d+)\.(st\..+|op|rot|hide|fx\.\d+\..+)$/.exec(path);
    store.change(options.label, (d) => {
      const page = /^pages\.(x\d+)\.label$/.exec(path);
      if (page) renameHeading(d, page[1], value);
      setAt(d, path, value);
      if (!part || ids.length < 2) return;
      const fx = /^fx\.(\d+)\.(.+)$/.exec(part[2]), id = fx && findEl(d, part[1]).el.fx[fx[1]].id;
      for (const x of ids) { const { el } = findEl(d, x); if (fx) { const e = el.fx.find((p) => p.id === id); if (e) e[fx[2]] = value; } else if (part[2].startsWith('st.')) { if (part[2].slice(3) in el.st) el.st[part[2].slice(3)] = value; } else el[part[2]] = value; }
    }, options);
  }
  area.addEventListener('input', (e) => {
    const el = e.target.closest('[data-bind]');
    if (!el || (el.type === 'number' && !(el.value === '' && el.dataset.auto) && (el.value === '' || Number(el.value) < Number(el.min)))) return;
    const path = el.dataset.bind, value = el.type === 'checkbox' ? ('on' in el.dataset ? el.dataset[el.checked ? 'on' : 'off'] : el.checked) : 'num' in el.dataset ? Number(el.value === '' ? el.dataset.auto : el.value) : el.value;
    if (value === getAt(store.get(), path)) return;
    const name = el.closest('label,fieldset,.bx-slide')?.querySelector('span,legend')?.textContent.trim().toLowerCase() || el.getAttribute('aria-label')?.toLowerCase() || 'setting';
    change(path, value, { label: `change ${name}`, key: /^(text|tel|email|url|color|textarea|range|number)$/.test(el.type) ? `text:${path}` : null, from: 'panel' });
  });
  area.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b && area.contains(b)) actions[b.dataset.do](...JSON.parse(b.dataset.args || '[]').map((v) => v ?? undefined)); });
  area.addEventListener('submit', (e) => e.preventDefault());
}
