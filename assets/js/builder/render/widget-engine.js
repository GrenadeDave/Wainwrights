/* Starts and stops them, in the editor's preview and in every download.
   opts.demo is true in the preview: nothing may be sent or remembered. */
/* global window */
export function widgetEngine(root, runs, opts) {
  var live = new Map(), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    sync: function () {
      live.forEach(function (stop, el) { if (!el.isConnected) { stop(); live.delete(el); } });
      root.querySelectorAll('[data-w]').forEach(function (el) { var id = el.getAttribute('data-w'); if (!live.has(el) && runs[id]) live.set(el, runs[id](el, { root: root, calm: calm, demo: !!opts.demo })); });
    },
    stop: function () { live.forEach(function (stop) { stop(); }); live.clear(); },
  };
}
