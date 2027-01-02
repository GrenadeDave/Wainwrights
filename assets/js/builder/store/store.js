/* The one copy of the design. Every change goes through change(), which is what
   makes undo, saving and drawing impossible to forget. */
import { clone } from '../model/state.js';
import { normalize } from '../model/normalize.js';
import { createHistory } from './history.js';

export function createStore(initial) {
  let state = normalize(initial);
  const history = createHistory(), listeners = new Set();
  const tell = (why) => listeners.forEach((fn) => fn(state, why));
  const jump = (step) => { if (!step) return null; state = step.state; tell({ jump: true }); return step.label; };
  return {
    get: () => state,
    /* edit(draft) may return a value, which change() hands back. */
    change(label, edit, { key = null, from = null } = {}) {
      const draft = clone(state), result = edit(draft), next = normalize(draft);
      if (JSON.stringify(next) === JSON.stringify(state)) return result;
      history.record(state, label, key);
      state = next;
      tell({ from });
      return result;
    },
    /* Tidying that follows from the last change, so it is not a step of its own. */
    amend(edit) { const draft = clone(state); edit(draft); const next = normalize(draft); if (JSON.stringify(next) === JSON.stringify(state)) return; state = next; tell({ from: null }); },
    undo: () => jump(history.undo(state)),
    redo: () => jump(history.redo(state)),
    canUndo: () => history.canUndo,
    canRedo: () => history.canRedo,
    remembered: () => [state, ...history.states()],
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
