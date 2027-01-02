import { num } from './_field.js';
/* The picture zooms inside its frame on hover. */
export default {
  id: 'zoomin', label: 'Zoom inside', group: 'hover', for: ['image'],
  fields: { size: num('Zoom', 102, 200, 112, { unit: '%' }) },
  vars: (p) => ({ '--zi': p.size / 100 }),
  css: '.fx-zoomin img{transition:scale .6s cubic-bezier(.2,.7,.2,1)}.fx-zoomin:hover img{scale:var(--zi)}',
};
