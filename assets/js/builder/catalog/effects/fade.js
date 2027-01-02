import { secs } from './_field.js';
/* Fades in the first time it is seen. */
export default {
  id: 'fade', label: 'Fade in', group: 'enter',
  fields: { time: secs('How long', 0.9, 0.1, 4), delay: secs('Wait first', 0, 0, 5) },
  vars: (p) => ({ '--t': `${p.time}s`, '--d': `${p.delay}s` }),
  css: '@keyframes fx-fade{from{opacity:0}}.fx-fade.is-in>.a{animation:fx-fade var(--t) ease var(--d) both}',
};
