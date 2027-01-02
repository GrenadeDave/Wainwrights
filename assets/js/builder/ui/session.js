/* What the person is looking at. None of this is part of the design, so none of
   it is saved, exported or undone. */
export function createSession() {
  const view = { page: 'home', selected: null, panel: 'blocks', device: matchMedia('(max-width: 600px)').matches ? 'phone' : 'computer', mode: 'edit', addAt: null };
  const listeners = new Set();
  return {
    get: () => view,
    set(change) {
      const before = { ...view };
      Object.assign(view, change);
      if (Object.keys(change).some((k) => before[k] !== view[k])) listeners.forEach((fn) => fn(view, before));
    },
    subscribe(fn) { listeners.add(fn); },
  };
}
