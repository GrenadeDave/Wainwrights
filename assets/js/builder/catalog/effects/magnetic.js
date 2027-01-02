import { num } from './_field.js';
/* Pulls toward the pointer, then springs back. */
export default {
  id: 'magnetic', label: 'Magnetic pull', group: 'hover',
  fields: { pull: num('Pull', 5, 100, 35, { unit: '%' }), reach: num('Reach', 0, 200, 40, { unit: 'px' }) },
  css: '.fx-magnetic.is-near>.a>.b>.c{transition-duration:.12s}',
  run(el, p, env) {
    if (!env.mouse) return null;
    var near = false;
    function move(e) {
      var r = el.getBoundingClientRect(), z = r.width / (el.offsetWidth || 1) || 1, x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      var inside = !env.held() && Math.abs(x) < r.width / 2 + p.reach * z && Math.abs(y) < r.height / 2 + p.reach * z;
      if (inside) { env.move.style.setProperty('--x', (x / z * p.pull / 100).toFixed(1) + 'px'); env.move.style.setProperty('--y', (y / z * p.pull / 100).toFixed(1) + 'px'); }
      else if (near) { env.move.style.removeProperty('--x'); env.move.style.removeProperty('--y'); }
      if (inside !== near) { near = inside; el.classList.toggle('is-near', near); }
    }
    window.addEventListener('pointermove', move, { passive: true });
    return function () { window.removeEventListener('pointermove', move); el.classList.remove('is-near'); env.move.style.removeProperty('--x'); env.move.style.removeProperty('--y'); };
  },
};
