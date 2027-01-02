import { secs } from './_field.js';
/* Swings up like a page. */
export default {
  id: 'flip', label: 'Flip up', group: 'enter',
  fields: { time: secs('How long', 0.8, 0.1, 4), delay: secs('Wait first', 0, 0, 5) },
  vars: (p) => ({ '--t': `${p.time}s`, '--d': `${p.delay}s` }),
  css: '@keyframes fx-flip{from{opacity:0;transform:perspective(900px) rotateX(-70deg)}}.fx-flip.is-in>.a{transform-origin:50% 100%;animation:fx-flip var(--t) cubic-bezier(.2,.7,.2,1) var(--d) both}',
};
