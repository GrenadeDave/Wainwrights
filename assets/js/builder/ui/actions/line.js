/* What the buttons on the timeline do. */
import { startingEffect } from '../../catalog/effects/index.js';
import { findEl, findSection } from '../../model/paths.js';

export const lineActions = ({ store, session, get }) => ({
  /* Opens on the section in question, or closes. */
  line() {
    const v = session.get();
    if (v.line) { session.set({ line: false }); return; }
    const sec = v.sec || (v.ids.length ? findEl(store.get(), v.ids[0]).sec.id : get().canvas.middle());
    session.set({ line: true, ...(v.sec || v.ids.length ? {} : { sec }) });
  },
  playLine() { get().timeline.play(); },
  resetLine() { const { id } = get().timeline.home(); store.change('reset the timeline', (d) => findSection(d, id).sec.els.forEach((e) => { e.at = null; e.len = null; })); },
  lineStart() { const { id } = get().timeline.home(); store.change('slide everything in', (d) => { findSection(d, id).sec.enter = startingEffect('move'); }); get().timeline.play(); },
});
