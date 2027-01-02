/* ==========================================================================
   The website builder on studio-builder.html. This file only connects the
   parts; each part does one job.

   catalog/  what exists: blocks, palettes, fonts, pages, lists, choices
   model/    the design itself and everything that can be worked out from it
   render/   design -> HTML and CSS, used by the editor and by downloads alike
   export/   ZIP, single file, design file, the written plan
   store/    the one copy of the design, undo, saving, pictures
   ui/       the editor: page view, toolbar, drag, typing, keys, panels

   catalog, model, render and export/build never touch the screen.
   Add a block: an entry in catalog/blocks.js and a drawing in render/blocks.js.
   ========================================================================== */
import { createStore } from './store/store.js';
import { readDraft, writeDraft } from './store/draft.js';
import { loadPictures } from './store/images.js';
import { normalize } from './model/normalize.js';
import { createSession } from './ui/session.js';
import { createToast } from './ui/toast.js';
import { createActions } from './ui/actions.js';
import { createCanvas } from './ui/canvas.js';
import { createInlineEdit } from './ui/inline-edit.js';
import { createDrag } from './ui/drag.js';
import { createOverlay } from './ui/overlay.js';
import { createPictures } from './ui/picture-picker.js';
import { createPanels } from './ui/panels.js';
import { createTopbar } from './ui/topbar.js';
import { createFiles } from './ui/files.js';
import { bindKeys } from './ui/keys.js';

async function start(root) {
  const RATES = window.WAINWRIGHTS_RATES, projectRate = RATES.studio.project.from, rate = RATES.showPrices ? projectRate : 0;
  const kept = readDraft(), draft = normalize(kept);
  await loadPictures(draft);

  const store = createStore(draft), session = createSession();
  const say = createToast(root, () => actions.undo());
  const actions = createActions({ store, session, say });
  const pictures = createPictures({ root, store, session, say });
  const canvas = createCanvas({ root, store, session, actions, pictures });
  const drag = createDrag({ root, canvas, store, session, actions });
  const overlay = createOverlay({ root, canvas, store, session, actions, drag });
  createInlineEdit({ canvas, store, say });
  pictures.watch(canvas);

  const saved = root.querySelector('[data-saved]');
  saved.textContent = kept ? 'Saved in this browser' : '';
  let timer = 0;
  const save = () => { clearTimeout(timer); timer = 0; saved.textContent = writeDraft(store.get()) ? 'Saved in this browser' : 'Not saved. This browser blocks storage'; };
  const files = createFiles({ root, store, actions, rate, projectRate, say, save });
  const panels = createPanels({ root, store, session, actions, pictures, drag, files, rate });
  const topbar = createTopbar({ root, store, session, actions, canvas });
  bindKeys({ root, canvas, session, actions, say });

  root.querySelector('.bx-tools').addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) actions[b.dataset.do](); });
  root.addEventListener('bx-show', (e) => canvas.show(e.detail));

  store.subscribe((state, why) => {
    /* A page that was just switched off cannot stay on screen. */
    actions.tidy();
    canvas.draw(why); panels.draw(why); topbar.draw(); overlay.place();
    saved.textContent = 'Saving…';
    clearTimeout(timer);
    timer = setTimeout(save, 400);
  });
  session.subscribe((v, before) => {
    canvas.draw(); panels.draw(); topbar.draw();
    if (v.page !== before.page || v.mode !== before.mode) canvas.toTop();
    if (v.device !== before.device || v.mode !== before.mode) canvas.fit();
    if (v.selected && v.selected !== before.selected && !canvas.shadow.activeElement) canvas.show(v.selected);
    overlay.place();
  });
  addEventListener('pagehide', () => { if (timer) save(); });

  canvas.draw(); panels.draw(); topbar.draw(); canvas.fit();
  root.dataset.ready = '';
}

const root = document.querySelector('[data-builder]');
start(root).catch((err) => { console.error(err); root.querySelector('[data-loading]').textContent = 'The builder could not start. Please reload the page, or call us and we will plan it with you.'; });
