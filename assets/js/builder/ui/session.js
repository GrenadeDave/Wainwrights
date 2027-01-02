/* What the person is looking at. None of this is part of the design, so none of
   it is saved, exported or undone.
   ids     the chosen elements          sec    the chosen section
   typing  address of the words being typed right now
   arm     an effect waiting for a click on what should get it
   brush   a look waiting for a click on what should get it
   crop    the picture being moved inside its frame
   line    the timeline is open
   after   a new section goes below this one */
export function createSession() {
  const view = { page: 'home', panel: 'add', ids: [], sec: null, typing: null, tab: 'look', add: 'parts', pagesTab: 'pages', after: null, arm: null, brush: null, crop: null, line: false, grid: true, full: false, device: matchMedia('(max-width: 600px)').matches ? 'phone' : 'computer', mode: 'edit' };
  const listeners = new Set();
  return {
    get: () => view,
    /* Which set of places is being edited: f computer, p phone. */
    key: () => (view.device === 'phone' ? 'p' : 'f'),
    set(change) {
      const before = { ...view };
      Object.assign(view, change);
      if (Object.keys(change).some((k) => (Array.isArray(change[k]) ? change[k].join() !== before[k].join() : before[k] !== view[k]))) listeners.forEach((fn) => fn(view, before));
    },
    subscribe(fn) { listeners.add(fn); },
  };
}
