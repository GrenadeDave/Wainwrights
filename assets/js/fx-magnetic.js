/* Magnetic button: the main buttons drift a few pixels toward a mouse pointer.
   Mouse only, and off when the visitor asks for less motion. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var MAX = 9;
  document.querySelectorAll('.studio .btn-primary').forEach(function (btn) {
    var box = null;                              // measured once, before the button moves
    btn.addEventListener('pointerenter', function () { box = btn.getBoundingClientRect(); });
    btn.addEventListener('pointermove', function (e) {
      if (!box) box = btn.getBoundingClientRect();
      var x = (e.clientX - box.left) / box.width - .5;
      var y = (e.clientY - box.top) / box.height - .5;
      var clamp = function (n) { return Math.max(-1, Math.min(1, n * 2)) * MAX; };
      btn.style.setProperty('--pull-x', clamp(x).toFixed(1) + 'px');
      btn.style.setProperty('--pull-y', clamp(y).toFixed(1) + 'px');
      btn.classList.add('is-pulled');
    });
    btn.addEventListener('pointerleave', function () { box = null; btn.classList.remove('is-pulled'); });
  });
})();
