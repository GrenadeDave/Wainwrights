import { color, num } from './_field.js';
/* A soft light follows the pointer across it. */
export default {
  id: 'spot', label: 'Spotlight', group: 'hover', for: ['button', 'image', 'shape'],
  fields: { color: color('Colour', '#ffffff'), size: num('Size', 40, 600, 220, { unit: 'px' }), power: num('Strength', 5, 100, 35, { unit: '%' }) },
  vars: (p, paint) => ({ '--pc': paint(p.color), '--pz': `${p.size}px`, '--po': p.power / 100 }),
  layer: '<i class="fxl spot"></i>',
  css: '.spot{opacity:0;transition:opacity .25s;background:radial-gradient(circle var(--pz) at var(--sx,50%) var(--sy,50%),var(--pc),transparent)}.fx-spot:hover .spot{opacity:var(--po)}',
  run(el, p, env) {
    if (!env.mouse) return null;
    function move(e) { var r = el.getBoundingClientRect(); el.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); }
    el.addEventListener('pointermove', move);
    return function () { el.removeEventListener('pointermove', move); };
  },
};
