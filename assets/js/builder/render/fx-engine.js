/* Starts and stops the scripted effects. The same function runs in the editor
   and, copied out as text, in every download. It may only use what it is given.

   root   the .site element
   runs   { effect id: function }
   opts   scroller  the box that scrolls, if not the window
          held()    true while something is being dragged or typed in
          off()     true when clicks must do nothing (editing)
          stay      never follow links
          edit      true while editing: leave out what would get in the way
          enter     false: leave entrances alone */
/* global document, window, IntersectionObserver */
export function fxEngine(root, runs, opts) {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !calm;
  var live = new Map(), seen = null, NO = function () { return false; };
  var ENTER = { words: 1, typed: 1, count: 1 }, LATER = { ticker: 1, parallax: 1, drive: 1, read: 1 };
  function start(el, only) {
    var list = JSON.parse(el.getAttribute('data-fx')), stops = [];
    var env = { calm: calm, mouse: mouse, scroller: opts.scroller || null, held: opts.held || NO, off: opts.off || NO, stay: !!opts.stay, skin: el.querySelector('.skin'), move: el.querySelector('.c') };
    Object.keys(list).forEach(function (id) {
      if (!runs[id] || (only ? id !== only : ENTER[id] || (opts.edit && LATER[id]))) return;
      if (calm && !/confirm|stars|dots/.test(id)) return;
      var stop = runs[id](el, list[id], env); if (stop) stops.push(stop);
    });
    return function () { stops.forEach(function (s) { s(); }); };
  }
  function arrive(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    if (calm || !el.hasAttribute('data-fx')) return;
    Object.keys(JSON.parse(el.getAttribute('data-fx'))).forEach(function (id) { if (ENTER[id]) { var stop = start(el, id), was = live.get(el); live.set(el, { key: was && was.key, stop: function () { stop(); if (was) was.stop(); } }); } });
  }
  return {
    sync: function () {
      live.forEach(function (x, el) { if (!el.isConnected || el.getAttribute('data-fx') !== x.key) { x.stop(); live.delete(el); } });
      root.querySelectorAll('[data-fx]').forEach(function (el) { if (!live.has(el)) live.set(el, { key: el.getAttribute('data-fx'), stop: start(el) }); });
      if (opts.enter === false) return;
      if (!seen) seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { seen.unobserve(x.target); arrive(x.target); } }); }, { root: opts.scroller || null, rootMargin: '0px 0px -6% 0px' }) : { observe: arrive, unobserve: NO, disconnect: NO };
      root.querySelectorAll('.en:not(.is-in)').forEach(function (el) { seen.observe(el); });
    },
    play: function (el) { el.classList.remove('is-in'); void el.offsetWidth; arrive(el); },
    run: start,
    stop: function (el) {
      if (el) { var x = live.get(el); if (x) { x.stop(); live.delete(el); } return; }
      live.forEach(function (y) { y.stop(); }); live.clear(); if (seen) seen.disconnect(); seen = null; root.querySelectorAll('.is-in').forEach(function (e) { e.classList.remove('is-in'); });
    },
  };
}
