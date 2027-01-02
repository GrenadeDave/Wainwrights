import { secs, num } from './_field.js';
/* Comes into focus. */
export default {
  id: 'blur', label: 'Come into focus', group: 'enter',
  fields: { time: secs('How long', 0.9, 0.1, 4), delay: secs('Wait first', 0, 0, 5), amount: num('Blur', 2, 60, 18, { unit: 'px' }) },
  vars: (p) => ({ '--t': `${p.time}s`, '--d': `${p.delay}s`, '--ba': `${p.amount}px` }),
  css: '@keyframes fx-blur{from{opacity:0;filter:blur(var(--ba))}}.fx-blur.is-in>.a{animation:fx-blur var(--t) ease var(--d) both}',
};
