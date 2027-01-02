import { num, secs } from './_field.js';
/* Grows and shrinks gently. */
export default {
  id: 'pulse', label: 'Pulse', group: 'loop',
  fields: { size: num('Size', 101, 140, 106, { unit: '%' }), time: secs('How long', 2, 0.3, 10) },
  vars: (p) => ({ '--ps': p.size / 100, '--pt': `${p.time}s` }),
  css: '@keyframes fx-pulse{50%{scale:var(--ps)}}.fx-pulse>.a>.b>.c{--an2:fx-pulse var(--pt) ease-in-out infinite}',
};
