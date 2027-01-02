import { secs, num } from './_field.js';
/* Grows into place. */
export default {
  id: 'zoom', label: 'Grow in', group: 'enter',
  fields: { time: secs('How long', 0.7, 0.1, 4), delay: secs('Wait first', 0, 0, 5), size: num('Starting size', 10, 200, 80, { unit: '%' }) },
  vars: (p) => ({ '--t': `${p.time}s`, '--d': `${p.delay}s`, '--zs': p.size / 100 }),
  css: '@keyframes fx-zoom{from{opacity:0;transform:scale(var(--zs))}}.fx-zoom.is-in>.a{animation:fx-zoom var(--t) cubic-bezier(.2,1.2,.3,1) var(--d) both}',
};
