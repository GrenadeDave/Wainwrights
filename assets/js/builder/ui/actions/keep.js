/* Things kept in this browser: versions of the design and pieces to use again. */
import { mine, versions } from '../../store/library.js';
import { clone } from '../../model/state.js';
import { boxOf } from '../../model/grid.js';
import { addEls } from '../../model/els.js';
import { putSection } from '../../model/secs.js';
import { findEl, findSection } from '../../model/paths.js';
import { nameOf } from '../panels/layers.js';

export const keepActions = ({ store, session, say, get, a }) => {
  const s = () => store.get(), view = session.get;
  const clock = () => new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return {
    async keepVersion(name = '') { const ok = await versions.add({ name: name || `Version from ${clock()}`, state: clone(s()) }); say(ok ? 'Saved. You can come back to it any time.' : 'This browser will not store it. Use Save the design file instead.'); },
    /* Before anything that replaces the whole design. */
    safety(why) { versions.add({ name: `Before ${why}`, auto: true, state: clone(s()) }); },
    openVersion(id) { const v = versions.get(id); if (!v) return; a.safety(`opening ${v.name}`.slice(0, 50)); a.replace(clone(v.state), `${v.name} is open.`); },
    dropVersion(id) { versions.remove(id); say('Version deleted.'); },

    keepPiece() {
      const { ids, sec } = view(), list = ids.map((id) => findEl(s(), id)?.el).filter(Boolean), section = sec && findSection(s(), sec).sec;
      if (!list.length && !section) return;
      const named = list.find((e) => e.type === 'text') || list[0];
      mine.add(section ? { name: section.name, section: clone(section) } : { name: nameOf(named), els: clone(list) }).then((ok) => say(ok ? 'Saved under Add, My pieces.' : 'Saved until you close this page. This browser will not store it.'));
    },
    addMine(id, at = null) {
      const p = mine.get(id);
      if (!p) return;
      if (p.kind === 'section') {
        const page = s().sections[view().page] ? view().page : 'home', made = store.change(`add ${p.name}`, (d) => putSection(d, page, p.section, at?.index ?? a.nextSection()));
        if (made) { session.set({ page, ids: [], sec: made, typing: null, after: null }); get().canvas.show(get().canvas.secOf(made)); } else say('This page cannot hold any more sections.');
        return;
      }
      const box = boxOf(p.els.map((e) => e.f)), sec = at?.sec || a.homeSec();
      if (!sec) return;
      const ids = store.change(`add ${p.name}`, (d) => addEls(d, sec, p.els, at || { x: Math.round((96 - box.w) / 2), y: a.clearSpot(sec, box.h) }, session.key()));
      if (!ids) { say('That section is full.'); return; }
      session.set({ ids, sec: null, typing: null, tab: 'look' }); get().canvas.show(get().canvas.elOf(ids[0]));
    },
    dropMine(id) { mine.remove(id); say('Piece deleted. Pages that use it keep theirs.'); },
  };
};
