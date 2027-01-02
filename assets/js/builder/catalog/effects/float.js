import { num, secs } from './_field.js';
/* Drifts up and down. */
export default {
  id: 'float', label: 'Float', group: 'loop',
  fields: { far: num('How far', 2, 80, 12, { unit: 'px' }), time: secs('How long', 4, 0.5, 15) },
  vars: (p) => ({ '--ff': `${p.far}px`, '--ft': `${p.time}s` }),
  css: '@keyframes fx-float{from,to{translate:0 calc(var(--ff)*.5)}50%{translate:0 calc(var(--ff)*-.5)}}.fx-float>.a>.b{--an4:fx-float var(--ft) ease-in-out infinite}',
};
