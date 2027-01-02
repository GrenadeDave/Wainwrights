/* Copying a look, and putting several effects on at once. */
import { COMBOS, SECTION_COMBOS } from '../../catalog/combos.js';
import { EFFECTS, fitsType } from '../../catalog/effects/index.js';
import { lookOf, paintLook, paintSection, sectionLook } from '../../model/brush.js';
import { clone } from '../../model/state.js';
import { findEl, findSection } from '../../model/paths.js';

export const lookActions = ({ store, session, say, a }) => {
  const s = () => store.get(), view = session.get;
  let held = null;
  const take = () => { const { ids, sec } = view(); return ids.length ? lookOf(findEl(s(), ids[0]).el) : sec ? sectionLook(findSection(s(), sec).sec) : null; };
  const apply = (look, { ids = [], sec = null }) => {
    if (look.sec && sec) { store.change('copy the look', (d) => paintSection(findSection(d, sec).sec, look)); return true; }
    if (look.sec || !ids.length) return false;
    store.change('copy the look', (d) => ids.forEach((id) => paintLook(findEl(d, id).el, look)));
    return true;
  };
  return {
    copyLook() { const look = take(); if (look) { held = look; say('Look copied. Choose something and press Ctrl + Alt + V.'); } },
    pasteLook() { if (!held) { say('Copy a look first, with Ctrl + Alt + C.'); return; } const v = view(); say(apply(held, v) ? 'Look applied.' : held.sec ? 'That look came from a section. Choose a section.' : 'That look came from a piece. Choose a piece.'); },
    /* The brush: the next click on the page gets this look. */
    brush() { if (view().brush) { session.set({ brush: null }); return; } const look = take(); if (!look) return; session.set({ brush: look, arm: null }); say(look.sec ? 'Now click the section that should look like it.' : 'Now click what should look like it.'); },
    paintOn(to) { const { brush } = view(); if (!brush) return; if (!apply(brush, to)) { say(brush.sec ? 'Click an empty part of a section.' : 'Click a piece, such as a button or some words.'); return; } session.set({ brush: null, ids: to.ids || [], sec: to.ids?.length ? null : to.sec }); },

    combo(id) {
      const { ids, sec } = view();
      if (sec) { const c = SECTION_COMBOS.find((x) => x.id === id); store.change(c.label.toLowerCase(), (d) => Object.assign(findSection(d, sec).sec, clone({ enter: c.enter, back: c.back, gap: c.gap }))); a.playSection(); return; }
      const c = COMBOS.find((x) => x.id === id), fit = ids.filter((x) => c.fx.some((p) => fitsType(EFFECTS[p.id], findEl(s(), x).el.type)));
      if (!fit.length) return;
      store.change(c.label.toLowerCase(), (d) => fit.forEach((x) => { const { el } = findEl(d, x), mine = c.fx.filter((p) => fitsType(EFFECTS[p.id], el.type)); el.fx = [...el.fx.filter((p) => !mine.some((m) => m.id === p.id) && !(EFFECTS[p.id].group === 'enter' && mine.some((m) => EFFECTS[m.id].group === 'enter'))), ...clone(mine)]; }));
      a.play((c.fx.find((p) => EFFECTS[p.id].group === 'enter') || c.fx[0]).id);
    },
    noEffects() { const { ids } = view(); store.change('remove all effects', (d) => ids.forEach((id) => { findEl(d, id).el.fx = []; })); say('All effects removed.', { undo: true }); },
  };
};
