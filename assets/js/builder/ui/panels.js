/* The side panel. Draws whichever panel is open and saves what is typed in it. */
import { setAt, getAt } from '../model/paths.js';
import { getPicture } from '../store/images.js';
import { morph } from './morph.js';
import { makeSortable } from './sortable.js';
import { blocksPanel } from './panels/blocks.js';
import { blockPanel } from './panels/block.js';
import { pagesPanel } from './panels/pages.js';
import { businessPanel } from './panels/business.js';
import { stylePanel } from './panels/style.js';
import { estimatePanel } from './panels/estimate.js';
import { finishPanel } from './panels/finish.js';

const PANELS = { blocks: blocksPanel, pages: pagesPanel, business: businessPanel, style: stylePanel, estimate: estimatePanel, finish: finishPanel };

export function createPanels({ root, store, session, actions, pictures, drag, files, rate }) {
  const panel = root.querySelector('[data-panel]');
  let shown = '';

  function draw({ jump = false } = {}) {
    const view = session.get(), now = view.selected ? `block:${view.selected}` : `${view.panel}:${view.addAt ? 'add' : ''}`;
    const html = (view.selected ? blockPanel : PANELS[view.panel])({ state: store.get(), view, picture: getPicture, rate });
    morph(panel, html, jump ? null : document.activeElement);
    if (now !== shown) { panel.scrollTop = 0; shown = now; }
    root.querySelectorAll('[data-tab]').forEach((t) => { const on = t.dataset.tab === view.panel; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on) panel.setAttribute('aria-labelledby', t.id); });
  }

  panel.addEventListener('input', (e) => {
    const el = e.target.closest('[data-bind]');
    if (!el) return;
    const path = el.dataset.bind, value = el.type === 'checkbox' ? el.checked : path.endsWith('.span') ? null : el.value;
    if (value === null) { actions.resize(path.split('.')[1], el.value); return; }
    if (value === getAt(store.get(), path)) return;
    const name = el.closest('label,fieldset')?.querySelector('span,legend')?.textContent.trim().toLowerCase() || 'setting';
    store.change(`change ${name}`, (d) => setAt(d, path, value), { key: /^(text|tel|email|url|color|textarea)$/.test(el.type) ? `text:${path}` : null, from: 'panel' });
  });
  panel.addEventListener('click', (e) => {
    const at = (sel) => e.target.closest(sel), run = at('[data-do]'), one = at('[data-choose]'), many = at('[data-choose-many]'), file = at('[data-file]'), go = at('[data-goto]');
    if (run?.dataset.do === 'addItem') { run.blur(); const list = JSON.parse(run.dataset.args)[0]; actions.addItem(list); const last = panel.querySelector(`[data-list="items:${list}"]`).lastElementChild.querySelector('details'); last.open = true; last.querySelector('input,textarea').focus(); } else if (run) actions[run.dataset.do](...JSON.parse(run.dataset.args).map((v) => v ?? undefined));
    else if (one) pictures.choose(one.dataset.choose);
    else if (many) pictures.choose(many.dataset.chooseMany, { many: true });
    else if (file) files[file.dataset.file]();
    else if (go) goTo(JSON.parse(go.dataset.goto));
  });
  panel.addEventListener('submit', (e) => e.preventDefault());
  panel.addEventListener('pointerdown', (e) => {             // tiles drag with a mouse; on touch the list must scroll
    const tile = e.target.closest('[data-add]');
    if (tile && e.pointerType !== 'touch' && session.get().mode === 'edit') drag.start(e, { add: tile.dataset.add, label: tile.querySelector('b').textContent });
  });
  makeSortable(panel, (list, from, to) => {
    if (list.startsWith('items:')) { actions.moveItem(list.slice(6), from, to); return; }
    const blocks = store.get().layouts[session.get().page];
    actions.moveTo(blocks[from].id, to > from ? to + 1 : to);
  });

  function goTo({ block, panel: name, focus }) {
    session.set({ mode: 'edit' });
    if (block) {
      const page = Object.entries(store.get().layouts).find(([, l]) => l.some((b) => b.id === block))[0];
      actions.page(page); actions.select(block);
      root.dispatchEvent(new CustomEvent('bx-show', { detail: block }));
      panel.querySelector('button')?.focus();
    } else { actions.panel(name); panel.querySelector(`[data-bind="${focus}"]`)?.focus(); }
  }
  return { draw };
}
