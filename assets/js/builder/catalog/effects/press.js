import { num } from './_field.js';
/* Squashes under the finger. */
export default {
  id: 'press', label: 'Press down', group: 'click',
  fields: { size: num('Size when pressed', 70, 99, 94, { unit: '%' }) },
  vars: (p) => ({ '--pr': p.size / 100 }),
  css: '.fx-press>.a{transition:scale .12s}.fx-press:active>.a{scale:var(--pr)}',
};
