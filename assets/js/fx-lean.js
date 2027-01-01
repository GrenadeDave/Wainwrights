/* Velocity tilt: the figures lean with the speed of the scroll and settle
   upright when it stops. Works with touch, wheel and keyboard scrolling. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.querySelector('.studio');
  if (!root) return;
  var MAX = 3.5;                                 // degrees
  var lean = 0, lastY = window.scrollY, lastT = 0, running = false;

  function frame(t) {
    var y = window.scrollY;
    var dt = Math.max(8, Math.min(50, t - lastT));
    var speed = (y - lastY) / dt;                // pixels per millisecond
    lastY = y; lastT = t;
    var goal = Math.max(-MAX, Math.min(MAX, speed * 2.6));
    lean += (goal - lean) * Math.min(1, dt / 110);
    if (Math.abs(lean) < .02 && !speed) { lean = 0; running = false; }
    root.style.setProperty('--lean', lean.toFixed(2) + 'deg');
    if (running) window.requestAnimationFrame(frame);
  }
  window.addEventListener('scroll', function () {
    if (running) return;
    running = true;
    lastT = performance.now();
    window.requestAnimationFrame(frame);
  }, { passive: true });
})();
