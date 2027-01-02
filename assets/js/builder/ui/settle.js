/* Words that no longer fit their frame get a taller one, and what is below
   moves down by as much. Without this the grid rows would stretch, and a round
   picture beside the words would stretch with them. */
import { growEl } from '../model/els.js';
import { ROW } from '../model/grid.js';
import { findEl } from '../model/paths.js';

const WORDS = new Set(['text', 'button', 'faq', 'tabs', 'form', 'details']);
export function createSettle({ canvas, store, session }) {
  const natural = (el) => { const was = el.style.alignSelf; el.style.alignSelf = 'start'; const h = el.offsetHeight; el.style.alignSelf = was; return h; };
  return () => {
    const v = session.get(), s = store.get();
    if (v.mode !== 'edit' || v.device !== 'computer' || v.typing) return;
    const more = v.ids.map((id) => findEl(s, id)?.el).filter((e) => e && WORDS.has(e.type) && canvas.elOf(e.id)).map((e) => [e.id, Math.ceil((natural(canvas.elOf(e.id)) - 2) / ROW)]).filter(([id, h]) => h > findEl(s, id).el.f.h);
    if (more.length) store.amend((d) => more.forEach(([id, h]) => growEl(d, id, h)));
  };
}
