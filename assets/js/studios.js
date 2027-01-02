/* Studio rates on studios.html, read from rates.js so a price lives in one place. */
(function () {
  'use strict';
  var R = window.WAINWRIGHTS_RATES;
  if (!R || !R.showPrices || !R.studio) return;
  document.querySelectorAll('[data-studio-rate]').forEach(function (el) {
    var s = R.studio[el.dataset.studioRate];
    if (s) el.textContent = R.from(s.from) + ' ' + s.unit;
  });
  var min = document.querySelector('[data-studio-minimum]');
  var simple = R.studio.simple;
  if (min && simple) {
    min.textContent = ' ' + R.from(simple.minimum) + ' covers the first ' + simple.minimumMinutes +
      ' minutes, then it runs in ' + simple.stepMinutes + '-minute steps.';
  }
})();
