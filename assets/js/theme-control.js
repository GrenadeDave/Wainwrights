/* ==========================================================================
   The Auto / Light / Dark buttons: in the header (wide screens), in the menu
   and in the footer. Built here so that no script means no dead buttons.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.WWTheme) return;
  var NAMES = { auto: 'Auto', light: 'Light', dark: 'Dark' };
  var HALF = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';

  function buttons() {
    var box = document.createElement('div');
    box.className = 'theme-seg';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Light or dark');
    Object.keys(NAMES).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = NAMES[v];
      b.setAttribute('data-theme-set', v);
      if (v === 'auto') b.title = 'Same as your device';
      b.addEventListener('click', function () { window.WWTheme.set(v); });
      box.appendChild(b);
    });
    return box;
  }

  function mark() {
    document.querySelectorAll('[data-theme-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === window.WWTheme.get()));
    });
  }

  function header(toggle) {
    var d = document.createElement('details');
    d.className = 'theme-pop';
    d.innerHTML = '<summary aria-label="Light or dark" title="Light or dark">' + HALF + '</summary>';
    d.appendChild(buttons());
    toggle.parentNode.insertBefore(d, toggle);
    document.addEventListener('click', function (e) { if (!d.contains(e.target)) d.open = false; });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); }
    });
  }

  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobile-nav');
  var foot = document.querySelector('.footer-bottom');
  if (toggle) header(toggle);
  if (menu) menu.appendChild(buttons());
  if (foot) foot.appendChild(buttons());

  mark();
  document.addEventListener('ww-theme', mark);
})();
