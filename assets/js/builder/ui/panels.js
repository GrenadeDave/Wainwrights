/* The side panel. Draws whichever panel is open, or the settings of whatever is
   chosen on the page, and lets effects be tried by pointing at them. */
import { startingEffect } from '../catalog/effects/index.js';
import { PARTS } from '../catalog/parts.js';
import { SECTIONS } from '../catalog/sections/index.js';
import { boxOf } from '../model/grid.js';
import { findEl, findSection } from '../model/paths.js';
import { mine, versions } from '../store/library.js';
import { getPicture } from '../store/images.js';
import { createDemos } from './demos.js';
import { morph } from './morph.js';
import { makeSortable } from './sortable.js';
import { addPanel } from './panels/add.js';
import { businessPanel } from './panels/business.js';
import { effectsPanel } from './panels/effects.js';
import { elementPanel } from './panels/element.js';
import { estimatePanel } from './panels/estimate.js';
import { finishPanel } from './panels/finish.js';
import { layersPanel } from './panels/layers.js';
import { pagesPanel } from './panels/pages.js';
import { sectionPanel } from './panels/section.js';
import { versionsPanel } from './panels/versions.js';
import { stylePanel } from './panels/style.js';

const PANELS = { add: addPanel, effects: effectsPanel, layers: layersPanel, pages: pagesPanel, business: businessPanel, style: stylePanel, estimate: estimatePanel, finish: finishPanel, versions: versionsPanel };

export function createPanels({ root, store, session, actions, canvas, gesture, files, rate }) {
  const panel = root.querySelector('[data-panel]'), demos = createDemos({ panel, store });
  let shown = '', timer = 0, worn = 0;

  function draw({ jump = false } = {}) {
    const v = session.get(), layers = v.panel === 'layers' && !v.sec, chosen = !layers && (v.ids.length ? elementPanel : v.sec ? sectionPanel : null);
    const now = chosen ? `${v.ids.join() || v.sec}:${v.tab}` : `${v.panel}:${v.add}:${v.pagesTab}`;
    morph(panel, (chosen || PANELS[v.panel])({ state: store.get(), view: v, picture: getPicture, rate }), jump ? null : document.activeElement);
    /* A new effect opens its settings and folds the others away. */
    const fx = [...panel.querySelectorAll('.bx-fxon')];
    if (now === shown && fx.length > worn) fx.forEach((d, i) => { d.open = i === fx.length - 1; });
    worn = fx.length;
    if (now !== shown) { panel.scrollTop = 0; shown = now; }
    root.querySelectorAll('[data-tab]').forEach((t) => { const on = t.dataset.tab === (chosen && v.tab === 'effects' ? 'effects' : chosen && v.panel === 'effects' ? 'add' : v.panel); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on) panel.setAttribute('aria-labelledby', t.id); });
    demos.draw();
  }
  panel.addEventListener('click', (e) => {
    const file = e.target.closest('[data-file]'), go = e.target.closest('[data-goto]');
    if (file) files[file.dataset.file]();
    if (go) goTo(JSON.parse(go.dataset.goto));
  });
  /* Tiles drag with a mouse; on touch the list must scroll, and a tap adds. */
  panel.addEventListener('pointerdown', (e) => {
    const tile = e.target.closest('[data-part],[data-section],[data-give],[data-mine]');
    if (!tile || e.pointerType === 'touch') return;
    if (tile.dataset.give) { gesture.lend(e, tile.dataset.give); return; }
    const own = tile.dataset.mine && mine.get(tile.dataset.mine), { part, section } = tile.dataset;
    if (own) { gesture.bring(e, { mine: own.id, section: own.kind === 'section', label: own.name, box: own.els && boxOf(own.els.map((x) => x.f)) }); return; }
    gesture.bring(e, { part, section, label: part ? PARTS[part].label : SECTIONS[section].label, box: part && boxOf(PARTS[part].make().map((x) => x.f)) });
  });
  /* Point at an effect to see it on the thing itself. */
  panel.addEventListener('change', (e) => { const { version } = e.target.dataset; if (version && e.target.value.trim()) versions.rename(version, e.target.value.trim()); });
  for (const shelf of [mine, versions]) shelf.subscribe(() => { if (root.dataset.ready !== undefined) draw(); });
  const calm = () => { clearTimeout(timer); canvas.tryOn(null); };
  panel.addEventListener('pointerover', (e) => {
    const small = e.target.closest('[data-try],[data-give]');
    if (small && !small.contains(e.relatedTarget)) demos.play(small.querySelector('[data-demo]'));
    const look = e.target.closest('[data-look]'), tile = e.target.closest('[data-try]');
    if (look && e.pointerType !== 'touch') { clearTimeout(timer); timer = setTimeout(() => canvas.tryOn(look.dataset.look === store.get().style.palette ? null : { look: look.dataset.look }), 120); return; }
    if (!tile || e.pointerType === 'touch') return;
    clearTimeout(timer);
    timer = setTimeout(() => { const v = session.get(); if (tile.getAttribute('aria-pressed') === 'true') canvas.tryOn(null); else canvas.tryOn({ ids: v.ids, sec: 'trySec' in tile.dataset ? v.sec : null, fx: startingEffect(tile.dataset.try) }); }, 140);
  });
  panel.addEventListener('pointerout', (e) => { if (e.target.closest('[data-try],[data-look]') && !e.relatedTarget?.closest?.('[data-try],[data-look]')) calm(); });
  panel.addEventListener('pointerdown', () => clearTimeout(timer));
  makeSortable(panel, (list, from, to) => actions.stack(list.slice(7), from, to));

  function goTo({ el, sec, panel: name, focus, page }) {
    const at = el ? findEl(store.get(), el) : sec ? findSection(store.get(), sec) : null;
    session.set({ mode: 'edit' });
    if (page) { actions.page(page); return; }
    if (!at) { actions.panel(name); panel.querySelector(`[data-bind="${focus}"]`)?.focus(); return; }
    actions.page(at.page);
    if (el) { actions.choose([el]); actions.tab('look'); } else actions.section(sec);
    canvas.show(el ? canvas.elOf(el) : canvas.secOf(sec));
  }
  return { draw, panel, calm };
}
