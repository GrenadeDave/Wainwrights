/* Everything a button, a key or a drag can do, by name. The page toolbar, the
   panels and the keyboard all call these, so they can never disagree. */
import { BLOCKS, BLOCK_LIMIT } from '../catalog/blocks.js';
import { LISTS, blankItem } from '../catalog/items.js';
import { PAGES } from '../catalog/pages.js';
import { STARTERS } from '../catalog/starters.js';
import * as ops from '../model/blocks.js';
import { findBlock, getAt, setAt } from '../model/paths.js';
import { freshState, newBlock } from '../model/state.js';

export function createActions({ store, session, say }) {
  const view = session.get, label = (id) => BLOCKS[findBlock(store.get(), id)?.block.type]?.label || 'Block';
  const undoable = (text) => say(text, { undo: true });
  const onBlock = (fn) => (id = view().selected) => { if (id && findBlock(store.get(), id)) fn(id); };
  const lowest = (list) => LISTS[list].one;

  const actions = {
    undo() { const what = store.undo(); if (what) { actions.tidy(); say(`Undone: ${what}`); } },
    redo() { const what = store.redo(); if (what) { actions.tidy(); say(`Redone: ${what}`); } },
    /* After undo the chosen block or page may be gone. */
    tidy() {
      const s = store.get(), v = view();
      if (v.selected && findBlock(s, v.selected)?.page !== v.page) session.set({ selected: null });
      if ((s.pages[v.page] && !s.pages[v.page].on) || (!s.pages[v.page] && !s.legal.on)) session.set({ page: 'home', selected: null });
    },

    select(id) { session.set({ selected: id || null, panel: id ? 'blocks' : view().panel, addAt: null }); },
    page(id) { session.set({ page: id, selected: null, addAt: null }); },
    panel(id) { session.set({ panel: id, selected: null, addAt: null }); },
    device(id) { session.set({ device: id }); },
    mode(id) { session.set({ mode: id, selected: null, addAt: null }); },
    /* Opens the Add list, remembering where the new block should go. */
    addHere(index, span = 12) { session.set({ selected: null, panel: 'blocks', addAt: { index: Number(index), span: Number(span) } }); },
    addBelow: onBlock((id) => actions.addHere(findBlock(store.get(), id).index + 1)),

    add(type, index, span) {
      const s = store.get(), v = view(), page = s.layouts[v.page] ? v.page : 'home';
      if (ops.isFull(s, page)) { say(`This page has ${BLOCK_LIMIT} blocks, which is the most it can hold.`); return; }
      const at = index ?? v.addAt?.index ?? ops.usualSpot(s, page, v.selected), width = span ?? v.addAt?.span ?? 12;
      const id = store.change(`add ${BLOCKS[type].label}`, (d) => ops.addBlock(d, page, type, at, width));
      session.set({ page, selected: id, panel: 'blocks', addAt: null });
      say(`${BLOCKS[type].label} added.`);
    },
    remove: onBlock((id) => {
      const name = label(id);
      const next = store.change(`delete ${name}`, (d) => ops.removeBlock(d, id));
      session.set({ selected: next });
      undoable(`${name} deleted.`);
    }),
    duplicate: onBlock((id) => {
      const copy = store.change(`duplicate ${label(id)}`, (d) => ops.duplicateBlock(d, id));
      if (copy) { session.set({ selected: copy }); say(`${label(copy)} copied.`); } else say(`This page has ${BLOCK_LIMIT} blocks, which is the most it can hold.`);
    }),
    moveTo(id, index) { if (store.change(`move ${label(id)}`, (d) => ops.moveBlock(d, id, Number(index)))) say(`${label(id)} moved.`); },
    up: onBlock((id) => actions.moveTo(id, findBlock(store.get(), id).index - 1)),
    down: onBlock((id) => actions.moveTo(id, findBlock(store.get(), id).index + 2)),
    resize(id, span) { store.change(`resize ${label(id)}`, (d) => ops.resizeBlock(d, id, Number(span))); },
    narrower: onBlock((id) => actions.resize(id, ops.stepSpan(findBlock(store.get(), id).block.span, -1))),
    wider: onBlock((id) => actions.resize(id, ops.stepSpan(findBlock(store.get(), id).block.span, 1))),
    /* Choose the block before or after this one. */
    step(by) {
      const list = store.get().layouts[view().page] || [], i = list.findIndex((b) => b.id === view().selected);
      const to = list[i < 0 ? 0 : i + by];
      if (to) actions.select(to.id);
    },
    resetWords: onBlock((id) => { store.change(`reset the words in ${label(id)}`, (d) => { findBlock(d, id).block.text = {}; }); undoable('Starting words are back.'); }),

    addItem(list) { store.change(`add a ${lowest(list)}`, (d) => { d.items[list].push(blankItem(list)); }); },
    removeItem(list, i) { store.change(`delete a ${lowest(list)}`, (d) => { d.items[list].splice(Number(i), 1); }); undoable(`${lowest(list)[0].toUpperCase()}${lowest(list).slice(1)} deleted.`); },
    moveItem(list, from, to) {
      store.change(`move a ${lowest(list)}`, (d) => { const rows = d.items[list], [row] = rows.splice(Number(from), 1); rows.splice(Number(to), 0, row); });
    },

    removePicture(path) {
      store.change('remove a picture', (d) => {
        const spot = /^(.*\.pictures)\.(\d+)$/.exec(path);
        if (spot) getAt(d, spot[1]).splice(Number(spot[2]), 1); else setAt(d, path, null);
      });
      undoable('Picture removed.');
    },

    starter(id) {
      const kit = STARTERS.find((k) => k.id === id);
      store.change(`start from ${kit.label}`, (d) => {
        const fresh = freshState();
        for (const p of PAGES) if (!p.fixed) d.pages[p.id].on = kit.pages[p.id];
        d.layouts = fresh.layouts;
        d.layouts.home = kit.home.map((type, i) => newBlock(`b${900 + i}`, type));
        d.business.goal = kit.goal;
        Object.assign(d.style, kit.style);
      });
      session.set({ page: 'home', selected: null, addAt: null });
      undoable(`${kit.label} layout is on. Your business details were kept.`);
    },
    startOver() { store.change('start over', (d) => { Object.assign(d, freshState()); }); session.set({ page: 'home', selected: null, panel: 'blocks', addAt: null }); undoable('Started over.'); },
    replace(design) { store.change('open a saved design', (d) => { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, design); }); session.set({ page: 'home', selected: null, addAt: null }); undoable('Design opened.'); },
  };
  return actions;
}
