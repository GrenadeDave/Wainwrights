/* ==========================================================================
   The website builder on studio-builder.html. This file only connects the
   parts; each part does one job.

   catalog/  what exists: elements, pieces, sections, effects, fonts, colours
   model/    the design itself and everything that can be worked out from it
   render/   design -> HTML and CSS, used by the editor and by downloads alike
   export/   ZIP, single file, design file, the written plan
   store/    the one copy of the design, undo, saving, pictures
   ui/       the editor: page view, drag and resize, typing, keys, panels

   catalog, model, render and export/build never touch the screen.
   Add an effect: one file in catalog/effects/ and a line in its index.js.
   Add a piece or a section: an entry in catalog/parts.js or catalog/sections/.
   ========================================================================== */
import { createStore } from './store/store.js';
import { readDraft, writeDraft } from './store/draft.js';
import { loadPictures } from './store/images.js';
import { normalize } from './model/normalize.js';
import { createSession } from './ui/session.js';
import { createSettle } from './ui/settle.js';
import { createToast } from './ui/toast.js';
import { createActions } from './ui/actions.js';
import { bind } from './ui/bind.js';
import { createCanvas } from './ui/canvas.js';
import { createInlineEdit } from './ui/inline-edit.js';
import { createMarks } from './ui/marks.js';
import { createGesture } from './ui/gesture.js';
import { createOverlay } from './ui/overlay.js';
import { createMenu } from './ui/menu.js';
import { createPictures } from './ui/picture-picker.js';
import { createPanels } from './ui/panels.js';
import { createTopbar } from './ui/topbar.js';
import { createFiles } from './ui/files.js';
import { bindKeys } from './ui/keys.js';

async function start(root) {
  const RATES = window.WAINWRIGHTS_RATES, projectRate = RATES.studio.project.from, rate = RATES.showPrices ? projectRate : 0;
  const kept = readDraft(), draft = normalize(kept);
  await loadPictures(draft);

  const store = createStore(draft), session = createSession(), parts = {};
  const say = createToast(root, () => actions.undo());
  const actions = createActions({ store, session, say, get: () => parts });
  const canvas = parts.canvas = createCanvas({ root, store, session });
  const edit = parts.edit = createInlineEdit({ canvas, store, session, say });
  parts.pictures = createPictures({ root, canvas, store, session, actions, say });
  const marks = createMarks({ root, onPlace: () => overlay.place() });
  const gesture = createGesture({ root, canvas, store, session, actions, edit, marks });
  const overlay = createOverlay({ root, canvas, store, session, edit, gesture });
  const menu = createMenu({ root, canvas, store, session, actions });

  const saved = root.querySelector('[data-saved]');
  saved.textContent = kept ? 'Saved in this browser' : '';
  let timer = 0;
  const save = () => { clearTimeout(timer); timer = 0; saved.textContent = writeDraft(store.get()) ? 'Saved in this browser' : 'Not saved. This browser blocks storage'; };
  const settle = createSettle({ canvas, store, session });
  const files = createFiles({ root, store, actions, rate, projectRate, say, save });
  const panels = createPanels({ root, store, session, actions, canvas, gesture, files, rate });
  const topbar = createTopbar({ root, store, session, actions, canvas });
  for (const area of [panels.panel, overlay.layer, menu.box]) bind(area, { store, session, actions });
  bindKeys({ root, canvas, session, actions, edit, menu, say });

  store.subscribe((state, why) => {
    panels.calm(); actions.tidy();
    canvas.draw(why); panels.draw(why); topbar.draw();
    saved.textContent = 'Saving…';
    clearTimeout(timer);
    timer = setTimeout(save, 400);
    settle();
  });
  session.subscribe((v, before) => {
    if (v.ids !== before.ids || v.sec !== before.sec) panels.calm();
    canvas.draw(); panels.draw(); topbar.draw();
    if (before.typing && !v.typing) settle();
    if (v.page !== before.page || v.mode !== before.mode) canvas.toTop();
    if (v.device !== before.device || v.mode !== before.mode || v.full !== before.full) canvas.fit();
  });
  addEventListener('pagehide', () => { if (timer) save(); });

  canvas.draw(); panels.draw(); topbar.draw(); canvas.fit();
  root.dataset.ready = '';
}

const root = document.querySelector('[data-builder]');
start(root).catch((err) => { console.error(err); root.querySelector('[data-loading]').textContent = 'The builder could not start. Please reload the page, or call us and we will plan it with you.'; });
