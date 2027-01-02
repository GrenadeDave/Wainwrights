/* ==========================================================================
   Light or dark. Loaded in the <head>, before the stylesheets, so the page
   never flashes the wrong theme.

   Choice is 'auto' (follow the device), 'light' or 'dark', kept on this device
   only. The buttons live in theme-control.js.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'ww-theme', root = document.documentElement;
  var device = window.matchMedia('(prefers-color-scheme: dark)');
  var choice = read();

  function clean(v) { return v === 'light' || v === 'dark' ? v : 'auto'; }
  function read() { try { return clean(window.localStorage.getItem(KEY)); } catch (e) { return 'auto'; } }

  function apply() {
    var dark = choice === 'dark' || (choice === 'auto' && device.matches);
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    document.dispatchEvent(new CustomEvent('ww-theme', { detail: choice }));
  }

  window.WWTheme = {
    get: function () { return choice; },
    set: function (v) {
      choice = clean(v);
      try {
        if (choice === 'auto') window.localStorage.removeItem(KEY);
        else window.localStorage.setItem(KEY, choice);
      } catch (e) { /* private mode: lasts for this page only */ }
      apply();
    }
  };

  if (device.addEventListener) device.addEventListener('change', apply);
  /* Another tab changed it, or the browser brought this page back from memory */
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) { choice = read(); apply(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { choice = read(); apply(); } });
  /* Paper is always light */
  window.addEventListener('beforeprint', function () { root.removeAttribute('data-theme'); });
  window.addEventListener('afterprint', apply);

  apply();
})();
