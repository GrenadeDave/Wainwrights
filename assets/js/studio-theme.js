/* ==========================================================================
   Studio theme: which of the sixteen looks is on. Loaded in the <head> of every
   Studio page, before the stylesheets, so the page never flashes its own look.

   The choice is kept on this device only. Colours live in studio-rooms.css,
   the picker in studio-rooms.js, the moving background in studio-scenes.js.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'ww-studio-theme', root = document.documentElement;
  var FONTS = {
    hacker: 'JetBrains+Mono:wght@700', nature: 'Bitter:wght@700', tokyo: 'M+PLUS+Rounded+1c:wght@800',
    citrus: 'DM+Serif+Display', meadow: 'Nunito:wght@800', racing: 'Saira+Condensed:wght@800',
    glass: '', barn: 'Zilla+Slab:wght@700', steel: '', starry: 'Josefin+Sans:wght@700',
    goldrush: 'Rye', desktop: 'Pixelify+Sans:wght@600',
    marble: 'Cinzel:wght@700', anime: 'Kiwi+Maru:wght@500', sakura: 'Shippori+Mincho:wght@800', brick: 'Alfa+Slab+One'
  };
  var now = '', mode = window.WWTheme ? window.WWTheme.get() : '';

  function font(id) {
    if (!FONTS[id] || document.getElementById('room-font-' + id)) return;
    var l = document.createElement('link');
    l.id = 'room-font-' + id; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + FONTS[id] + '&display=swap';
    document.head.appendChild(l);
  }
  function apply(id) {
    now = id;
    if (id) { root.setAttribute('data-room', id); root.removeAttribute('data-theme'); font(id); }
    else root.removeAttribute('data-room');
    document.dispatchEvent(new CustomEvent('studio-theme', { detail: id }));
  }
  function read() {
    try { var v = window.localStorage.getItem(KEY); return v in FONTS ? v : ''; } catch (e) { return ''; }
  }

  window.StudioTheme = {
    get: function () { return now; },
    fonts: function () { Object.keys(FONTS).forEach(font); },   // for the picker's cards
    set: function (id) {
      id = id in FONTS ? id : '';
      try { if (id) window.localStorage.setItem(KEY, id); else window.localStorage.removeItem(KEY); } catch (e) { /* private mode */ }
      apply(id);
      if (!id && window.WWTheme) window.WWTheme.set(window.WWTheme.get());   // hand back to light or dark
    }
  };

  /* A theme brings its own colours, so light/dark waits. Choosing light or dark
     by hand puts the theme away. */
  document.addEventListener('ww-theme', function (e) {
    var changed = e.detail !== mode;
    mode = e.detail;
    if (!now) return;
    if (changed) { window.StudioTheme.set(''); return; }
    root.removeAttribute('data-theme');
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) apply(read()); });

  apply(read());
})();
