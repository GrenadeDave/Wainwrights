import { num } from './_field.js';
/* Gets bigger on hover. */
export default {
  id: 'grow', label: 'Grow', group: 'hover',
  fields: { size: num('Size', 101, 160, 106, { unit: '%' }) },
  vars: (p) => ({ '--gw': p.size / 100 }),
  css: '.fx-grow:hover>.a>.b>.c{scale:var(--gw)}',
};
