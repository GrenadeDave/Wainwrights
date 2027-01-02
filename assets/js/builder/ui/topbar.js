/* The bar across the top: undo, which page, which device, edit or preview. */
import { LEGAL } from '../catalog/pages.js';
import { pagesOn } from '../model/pages.js';
import { esc } from '../model/text.js';
import { SHORTCUTS } from './keys.js';

export function createTopbar({ root, store, session, actions, canvas }) {
  const bar = root.querySelector('[data-bar]'), pages = bar.querySelector('[data-pages]'), tabs = root.querySelector('[data-tabs]');
  const help = root.querySelector('[data-help]');
  help.querySelector('dl').innerHTML = SHORTCUTS.map(([k, what]) => `<div><dt>${k}</dt><dd>${what}</dd></div>`).join('');

  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.do) actions[b.dataset.do]();
    if (b.dataset.device) actions.device(b.dataset.device);
    if (b.dataset.mode) actions.mode(session.get().mode === 'edit' ? 'preview' : 'edit');
    if ('grid' in b.dataset) session.set({ grid: !session.get().grid });
    if ('full' in b.dataset) session.set({ full: !session.get().full });
    if ('replay' in b.dataset) canvas.replay();
    if ('keys' in b.dataset) help.showModal();
    if ('find' in b.dataset) actions.find();
    if ('versions' in b.dataset) actions.panel('versions');
  });
  help.addEventListener('click', (e) => { if (e.target === help || e.target.closest('button')) help.close(); if (e.target.closest('[data-round]')) actions.tour(); });
  pages.addEventListener('change', () => actions.page(pages.value));

  tabs.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t) actions.panel(t.dataset.tab); });
  tabs.addEventListener('keydown', (e) => {
    const all = [...tabs.querySelectorAll('[data-tab]')], i = all.indexOf(e.target), by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by || i < 0) return;
    e.preventDefault();
    const next = all[(i + by + all.length) % all.length];
    actions.panel(next.dataset.tab); next.focus();
  });

  return {
    draw() {
      const s = store.get(), v = session.get(), list = [...pagesOn(s), ...(s.legal.on ? LEGAL : [])];
      pages.innerHTML = list.map((p) => `<option value="${p.id}"${p.id === v.page ? ' selected' : ''}>${esc(p.label || 'Page')}</option>`).join('');
      bar.querySelector('[data-do="undo"]').disabled = !store.canUndo();
      bar.querySelector('[data-do="redo"]').disabled = !store.canRedo();
      bar.querySelectorAll('[data-device]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.device === v.device)));
      bar.querySelector('[data-mode]').textContent = v.mode === 'edit' ? 'Preview' : 'Back to editing';
      bar.querySelector('[data-replay]').hidden = v.mode === 'edit';
      bar.querySelector('[data-grid]').setAttribute('aria-pressed', String(v.grid)); bar.querySelector('[data-grid]').hidden = v.mode !== 'edit';
      bar.querySelector('[data-full]').setAttribute('aria-pressed', String(v.full));
      root.classList.toggle('is-full', v.full); document.documentElement.classList.toggle('bx-locked', v.full);
      root.dataset.mode = v.mode;
    },
  };
}
