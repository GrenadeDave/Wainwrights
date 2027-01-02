import { num, color, secs } from './_field.js';
/* A light travels round the border. */
export default {
  id: 'beam', label: 'Border light', group: 'loop', for: ['button', 'image', 'shape'],
  fields: { color: color('Colour', '#ffffff'), size: num('Thickness', 1, 12, 3, { unit: 'px' }), time: secs('Once round', 3, 0.6, 12) },
  vars: (p, paint) => ({ '--bc': paint(p.color), '--bz': `${p.size}px`, '--bt': `${p.time}s` }),
  layer: '<i class="fxl beam"></i>',
  css: '@property --fx-a{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes fx-beam{to{--fx-a:360deg}}.beam{padding:var(--bz);background:conic-gradient(from var(--fx-a),transparent 0 65%,var(--bc) 85%,transparent 95%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:fx-beam var(--bt) linear infinite}',
};
