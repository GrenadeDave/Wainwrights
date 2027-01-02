/* Undo and redo. Keeps whole designs, which are small. Quick changes to the
   same thing (typing a word, dragging a colour) count as one step. */
export function createHistory({ limit = 100, pause = 900, now = () => Date.now() } = {}) {
  let past = [], future = [], last = { key: null, at: 0 };
  return {
    record(before, label, key = null) {
      const joined = key && key === last.key && now() - last.at < pause && past.length;
      if (!joined) { past.push({ state: before, label }); if (past.length > limit) past.shift(); }
      future = [];
      last = { key, at: now() };
    },
    undo(current) { const step = past.pop(); if (!step) return null; future.push({ state: current, label: step.label }); last.key = null; return step; },
    redo(current) { const step = future.pop(); if (!step) return null; past.push({ state: current, label: step.label }); last.key = null; return step; },
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    states: () => [...past, ...future].map((x) => x.state),
  };
}
