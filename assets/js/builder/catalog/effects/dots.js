import { color, num } from './_field.js';
/* A dotted grid that lights up near the pointer. */
export default {
  id: 'dots', label: 'Dot grid', group: 'back',
  fields: { color: color('Colour'), gap: num('Spacing', 10, 80, 26, { unit: 'px' }), size: num('Light', 60, 600, 260, { unit: 'px' }) },
  vars: (p, paint) => ({ '--cc': paint(p.color), '--dg': `${p.gap}px`, '--dl': `${p.size}px` }),
  layer: '<i class="bk dotg"></i>',
  css: '.dotg,.dotg::after{background:radial-gradient(circle,var(--cc) 1.4px,transparent 1.6px) 0 0/var(--dg) var(--dg)}.dotg{opacity:.9}.dotg::after{content:"";position:absolute;inset:0;background-image:radial-gradient(circle,var(--cc) 2.4px,transparent 2.7px);-webkit-mask:radial-gradient(circle var(--dl) at var(--sx,50%) var(--sy,40%),#000,transparent);mask:radial-gradient(circle var(--dl) at var(--sx,50%) var(--sy,40%),#000,transparent)}.dotg::before{content:"";position:absolute;inset:0}',
  run(el, p, env) {
    function move(e) { var r = el.getBoundingClientRect(); el.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); }
    el.addEventListener('pointermove', move, { passive: true });
    return function () { el.removeEventListener('pointermove', move); };
  },
};
