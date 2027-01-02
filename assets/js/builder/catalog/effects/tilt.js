import { num } from './_field.js';
/* Leans in 3D as the pointer moves over it. */
export default {
  id: 'tilt', label: 'Tilt in 3D', group: 'hover',
  fields: { turn: num('Lean', 2, 40, 12, { unit: '°' }) },
  run(el, p, env) {
    if (!env.mouse) return null;
    function move(e) { if (env.held()) return; var r = el.getBoundingClientRect(); env.move.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 2 * p.turn).toFixed(1) + 'deg'); env.move.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 2 * p.turn).toFixed(1) + 'deg'); }
    function off() { env.move.style.removeProperty('--rx'); env.move.style.removeProperty('--ry'); }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', off);
    return function () { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', off); off(); };
  },
};
