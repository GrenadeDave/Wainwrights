import { num } from './_field.js';
/* Rises on hover, with a shadow underneath. */
export default {
  id: 'lift', label: 'Lift', group: 'hover',
  fields: { far: num('How high', 2, 40, 8, { unit: 'px' }) },
  vars: (p) => ({ '--lf': `-${p.far}px` }),
  css: '.fx-lift:hover>.a>.b>.c{translate:0 var(--lf);filter:drop-shadow(0 calc(var(--lf)*-1.2) calc(var(--lf)*-1.5) rgba(0,0,0,.35))}',
};
