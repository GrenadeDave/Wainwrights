/* Everything a button, a key or a drag can do, by name. The page toolbar, the
   panels and the keyboard all call these, so they can never disagree. */
import { EFFECTS, fitsType, startingEffect } from '../catalog/effects/index.js';
import { ELEMENTS } from '../catalog/elements.js';
import { PAGES } from '../catalog/pages.js';
import { PALETTES } from '../catalog/palettes.js';
import { PARTS } from '../catalog/parts.js';
import { PROPS } from '../catalog/props.js';
import { SECTIONS, makeSection } from '../catalog/sections/index.js';
import { STARTERS } from '../catalog/starters.js';
import * as els from '../model/els.js';
import * as secs from '../model/secs.js';
import { putTheme } from '../model/look.js';
import { boxOf } from '../model/grid.js';
import { findEl, findSection, getAt, setAt } from '../model/paths.js';
import { placesOf } from '../model/phone.js';
import { clone, freshState, idMaker } from '../model/state.js';
import { keepActions } from './actions/keep.js';
import { lineActions } from './actions/line.js';
import { lookActions } from './actions/looks.js';
import { windowActions } from './actions/windows.js';
import { siteActions } from './actions/site.js';
import { colAt, rowAt, tracksOf } from './geometry.js';

export function createActions({ store, session, say, get }) {
  const view = session.get, s = () => store.get(), key = () => session.key(), undoable = (text) => say(text, { undo: true });
  const many = (ids = view().ids) => (ids.length > 1 ? `${ids.length} items` : ELEMENTS[findEl(s(), ids[0])?.el.type]?.label.toLowerCase() || 'item');
  let copied = null;
  const onSec = (fn) => (...a) => { const id = view().sec; if (id) fn(id, ...a); };
  /* The section to add to: the chosen one, the one holding what is chosen, or the one in the middle of the screen. */
  const homeSec = () => { const v = view(); if (v.sec) return v.sec; if (v.ids.length) return findEl(s(), v.ids[0]).sec.id; return get().canvas.middle(); };
  /* The first clear spot in view. */
  function clearSpot(secId, h) {
    const { sec } = findSection(s(), secId), { canvas } = get(), t = tracksOf(canvas.secOf(secId)), view0 = canvas.host.getBoundingClientRect(), { places, rows } = placesOf(sec, key());
    const top = Math.max(1, rowAt(t, Math.max(t.box.top, view0.top + 70))), taken = [...places.values()].filter((f) => f.h < rows * 0.9);
    for (let y = top; y < rows + 1; y += 1) if (!taken.some((f) => f.y < y + h + 1 && y < f.y + f.h + 1)) return y;
    return Math.max(0, ...[...places.values()].map((f) => f.y + f.h)) + 2;
  }

  const a = {
    homeSec, clearSpot,
    /* Where a new section goes: after the chosen one, else last. */
    nextSection() { const v = view(), list = s().sections[s().sections[v.page] ? v.page : 'home']; return findSection(s(), v.after || v.sec)?.index + 1 || list.length; },
    undo() { const what = store.undo(); if (what) say(`Undone: ${what}`); },
    redo() { const what = store.redo(); if (what) say(`Redone: ${what}`); },
    /* After a change the chosen things or page may be gone. */
    tidy() {
      const v = view(), d = s(), ids = v.ids.filter((id) => findEl(d, id)?.page === v.page);
      if (ids.length !== v.ids.length) session.set({ ids, typing: null });
      if (v.sec && findSection(d, v.sec)?.page !== v.page) session.set({ sec: null });
      if ((d.pages[v.page] && !d.pages[v.page].on) || (!d.pages[v.page] && !d.legal.on)) session.set({ page: 'home', ids: [], sec: null });
    },

    choose(ids) { session.set({ ids, sec: null, typing: null, after: null, arm: null, crop: null }); },
    section(id) { session.set({ ids: [], sec: id, typing: null, after: null, arm: null, crop: null }); },
    nothing() { session.set({ ids: [], sec: null, typing: null, crop: null, brush: null, line: false }); },
    page(id) { session.set({ page: id, ids: [], sec: null, typing: null }); },
    panel(id) {
      const v = view();
      /* Effects stays with whatever is chosen. */
      if (id === 'effects' && (v.ids.length || v.sec)) { session.set({ panel: id, tab: id, typing: null }); return; }
      session.set({ panel: id, ids: [], sec: null, typing: null, after: null, arm: null, ...(id === 'effects' ? { tab: id } : {}) });
    },
    tab(id) { session.set({ tab: id }); },
    addTab(id) { session.set({ add: id }); },
    device(id) { session.set({ device: id, typing: null }); },
    mode(id) { session.set({ mode: id, ids: [], sec: null, typing: null, crop: null, brush: null, line: false }); },

    /* ---- elements ---- */
    addPart(id, at = null) {
      const made = PARTS[id].make(), box = boxOf(made.map((e) => e.f)), secId = at?.sec || homeSec();
      if (!secId) { a.addSection('blank', 0); a.addPart(id); return; }
      const spot = at || { x: Math.round((96 - box.w) / 2), y: clearSpot(secId, box.h) };
      const ids = store.change(`add ${PARTS[id].label.toLowerCase()}`, (d) => els.addEls(d, secId, made, spot, key()));
      if (!ids) { say('That section is full.'); return; }
      session.set({ ids, sec: null, typing: null, tab: 'look' });
      get().canvas.show(get().canvas.elOf(ids[0]));
    },
    move(ids, secId, dx, dy) { if (dx || dy || findEl(s(), ids[0])?.sec.id !== secId) store.change(`move ${many(ids)}`, (d) => els.moveEls(d, ids, secId, dx, dy, key())); },
    nudge(dx, dy) { const { ids } = view(); if (ids.length) store.change(`move ${many()}`, (d) => els.moveEls(d, ids, null, dx, dy, key()), { key: `nudge:${ids.join()}` }); },
    frame(id, f, st) { store.change(`resize ${many([id])}`, (d) => { els.setFrame(d, id, f, key()); if (st) Object.assign(findEl(d, id).el.st, st); }); },
    stretch(dw, dh) { const [id] = view().ids; if (!id || view().ids.length > 1) return; const at = findEl(s(), id), f = placesOf(at.sec, key()).places.get(id); store.change(`resize ${many()}`, (d) => els.setFrame(d, id, { ...f, w: f.w + dw, h: f.h + dh }, key()), { key: `size:${id}` }); },
    remove() { const { ids, sec } = view(); if (!ids.length) { if (sec) a.secRemove(); return; } const what = many(); store.change(`delete ${what}`, (d) => els.removeEls(d, ids)); undoable(`Deleted ${what}.`); },
    duplicate() { const { ids, sec } = view(); if (!ids.length) { if (sec) a.secCopy(); return; } const made = store.change(`duplicate ${many()}`, (d) => els.duplicateEls(d, ids)); if (made) session.set({ ids: made }); },
    copy() { const at = view().ids.map((id) => findEl(s(), id)?.el).filter(Boolean); if (at.length) { copied = clone(at); say('Copied.'); } },
    cut() { a.copy(); a.remove(); },
    paste() { const sec = homeSec(); if (!copied || !sec) return; const b = boxOf(copied.map((e) => e.f)), ids = store.change('paste', (d) => els.addEls(d, sec, copied, { x: Math.min(b.x + 2, 96 - b.w), y: clearSpot(sec, b.h) }, key())); if (ids) { session.set({ ids, sec: null }); get().canvas.show(get().canvas.elOf(ids[0])); } },
    layer(how) { const { ids } = view(); store.change('change the layer order', (d) => els.layerEls(d, ids, how)); },
    group() { const { ids } = view(); if (ids.length > 1) store.change('group', (d) => els.groupEls(d, ids, true)); },
    ungroup() { const { ids } = view(); store.change('ungroup', (d) => els.groupEls(d, ids, false)); },
    align(how) { const { ids } = view(); store.change('line up', (d) => els.alignEls(d, ids, how, key())); },
    spread(axis) { const { ids } = view(); store.change('space out', (d) => els.spreadEls(d, ids, axis, key())); },
    lock() { const { ids } = view(), on = !findEl(s(), ids[0]).el.lock; store.change(on ? 'lock' : 'unlock', (d) => ids.forEach((id) => { findEl(d, id).el.lock = on; })); },
    all() { const sec = homeSec(); if (sec) session.set({ ids: findSection(s(), sec).sec.els.filter((e) => !e.lock).map((e) => e.id), sec: null }); },
    cycle(name) { const { ids } = view(); store.change('line up the words', (d) => ids.forEach((id) => { const { el } = findEl(d, id), list = PROPS[el.type][name]?.options.map(([v]) => v); if (list) el.st[name] = list[(list.indexOf(el.st[name]) + 1) % 3]; })); },
    mark(m) { get().edit.mark(m); },
    /* The same look on everything of this kind in the section. */
    sameLook() { const { el, sec } = findEl(s(), view().ids[0]); store.change('copy this look', (d) => { const { text, ...rest } = el.st; findSection(d, sec.id).sec.els.forEach((e) => { if (e.type === el.type && (e.type !== 'text' || e.st.role === el.st.role)) { e.st = { ...e.st, ...clone(rest) }; e.fx = clone(el.fx); } }); }); undoable('Everything like it in this section now matches.'); },

    /* From the layers list, where the first row is the front. */
    stack(secId, from, to) { store.change('change the layer order', (d) => { const { els: list } = findSection(d, secId).sec, n = list.length - 1; list.splice(n - to, 0, list.splice(n - from, 1)[0]); }); },
    spotAt(sec, x, y) { const t = tracksOf(get().canvas.secOf(sec)); return { sec, x: Math.max(0, colAt(t, x) - 18), y: Math.max(0, rowAt(t, y) - 16) }; },

    /* ---- effects ---- */
    effect(id) {
      const { ids, sec } = view(), e = EFFECTS[id], name = e.label.toLowerCase();
      if (sec) {
        const key = e.group === 'enter' ? 'enter' : 'back', had = findSection(s(), sec).sec[key]?.id === id;
        store.change(had ? `remove ${name}` : name, (d) => { findSection(d, sec).sec[key] = had ? null : startingEffect(id); });
        if (!had && key === 'enter') a.playSection();
        return;
      }
      const fit = ids.filter((x) => fitsType(e, findEl(s(), x).el.type)), had = fit.every((x) => findEl(s(), x).el.fx.some((p) => p.id === id));
      if (!fit.length) return;
      store.change(had ? `remove ${name}` : name, (d) => fit.forEach((x) => { const { el } = findEl(d, x); el.fx = el.fx.filter((p) => p.id !== id); if (!had) el.fx.push(startingEffect(id)); }));
      if (!had) a.play(id);
    },
    /* From the Effects list: wait for a click on the page, or a drop. */
    arm(id) { const on = view().arm !== id; session.set({ arm: on ? id : null }); if (on) say(EFFECTS[id].group === 'back' ? 'Now click the section that should get it.' : 'Now click what should get it.'); },
    /* to: { el } or { sec }. Gives it, and opens its settings. */
    give(id, to) {
      const { ids: mine, sec } = to, e = EFFECTS[id], has = sec ? findSection(s(), sec).sec[e.group === 'enter' ? 'enter' : 'back']?.id === id : mine.every((x) => !fitsType(e, findEl(s(), x).el.type) || findEl(s(), x).el.fx.some((p) => p.id === id));
      session.set({ ids: mine || [], sec: sec || null, typing: null, tab: 'effects', panel: 'effects', arm: null, after: null });
      if (!has) a.effect(id);
    },
    playSection: onSec((id) => get().canvas.playSection(id)),
    play(id) { get().canvas.play(view().ids, id); if (EFFECTS[id].group === 'scroll') say('Press Preview and scroll to see it.'); },

    /* ---- sections ---- */
    addSection(id, index = null) {
      const v = view(), page = s().sections[v.page] ? v.page : 'home', at = index ?? a.nextSection();
      const made = store.change(`add ${SECTIONS[id].label.toLowerCase()}`, (d) => secs.addSection(d, page, id, at));
      if (!made) { say('This page cannot hold any more sections.'); return; }
      session.set({ page, ids: [], sec: made, typing: null, after: null });
      get().canvas.show(get().canvas.secOf(made));
    },
    secBelow: onSec((id) => session.set({ panel: 'add', add: 'sections', sec: null, ids: [], after: id })),
    secRemove: onSec((id) => { const { name } = findSection(s(), id).sec; store.change(`delete ${name}`, (d) => secs.removeSection(d, id)); undoable(`${name} deleted.`); }),
    secCopy: onSec((id) => { const made = store.change('duplicate the section', (d) => secs.duplicateSection(d, id)); if (made) { session.set({ sec: made }); get().canvas.show(get().canvas.secOf(made)); } }),
    secMove: onSec((id, by) => { store.change('move the section', (d) => secs.moveSection(d, id, findSection(d, id).index + by)); get().canvas.show(get().canvas.secOf(id)); }),
    secTo(id, index) { store.change('move the section', (d) => secs.moveSection(d, id, index)); },
    rows(id, rows) { store.change('change the height', (d) => secs.setRows(d, id, rows, key())); },
    phoneAuto: onSec((id) => { store.change('arrange for phones', (d) => els.freePhone(findSection(d, id).sec)); undoable('Arranged for phones again.'); }),

    /* ---- pictures, questions, the whole design ---- */
    picture(path) { get().pictures.choose(path); },
    removePicture(path) { store.change('remove a picture', (d) => setAt(d, path, null)); undoable('Picture removed.'); },
    addItem(path) { store.change('add a question', (d) => getAt(d, path).push({ q: 'Another question?', a: 'Its answer.' })); },
    removeItem(path, i) { store.change('delete a question', (d) => getAt(d, path).splice(i, 1)); undoable('Question deleted.'); },
    theme(id) { store.change(`the ${PALETTES[id].label} theme`, (d) => putTheme(d, id)); },
    themeColours() { store.change('the theme colours', (d) => { for (const k of Object.keys(d.style.own)) d.style.own[k] = ''; }); },
    starter(id) {
      const kit = STARTERS.find((k) => k.id === id);
      a.safety(`starting from ${kit.label}`);
      store.change(`start from ${kit.label}`, (d) => {
        const next = idMaker(d);
        for (const p of PAGES) { if (!p.fixed) d.pages[p.id].on = kit.pages[p.id]; d.sections[p.id] = (p.id === 'home' ? kit.home : p.start).map((x) => makeSection(x, next, { page: p.label })); }
        d.business.goal = kit.goal;
        if (kit.style.palette) putTheme(d, kit.style.palette);
        Object.assign(d.style, kit.style);
      });
      session.set({ page: 'home', ids: [], sec: null, typing: null, panel: 'add' });
      get().canvas.toTop();
      undoable(`${kit.label} is on. Your business details were kept.`);
    },
    startOver() { a.safety('starting over'); store.change('start over', (d) => { Object.assign(d, freshState()); }); session.set({ page: 'home', ids: [], sec: null, panel: 'add' }); undoable('Started over.'); },
    replace(design, done = 'Design opened.') { store.change('open a saved design', (d) => { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, design); }); session.set({ page: 'home', ids: [], sec: null }); undoable(done); },
  };
  const kit = { store, session, say, get, a };
  return Object.assign(a, keepActions(kit), lookActions(kit), siteActions(kit), lineActions(kit), windowActions(kit));
}
