import { secs, num, pick } from './_field.js';
/* Slides into place the first time it is seen. */
export default {
  id: 'move', label: 'Slide in', group: 'enter',
  fields: { time: secs('How long', 0.7, 0.1, 4), delay: secs('Wait first', 0, 0, 5), from: pick('From', [['up', 'Below'], ['down', 'Above'], ['left', 'The right'], ['right', 'The left']]), far: num('How far', 8, 400, 40, { unit: 'px' }) },
  vars: (p) => ({ '--t': `${p.time}s`, '--d': `${p.delay}s`, '--mx': `${{ left: 1, right: -1 }[p.from] * p.far || 0}px`, '--my': `${{ up: 1, down: -1 }[p.from] * p.far || 0}px` }),
  css: '@keyframes fx-move{from{opacity:0;transform:translate(var(--mx),var(--my))}}.fx-move.is-in>.a{animation:fx-move var(--t) cubic-bezier(.2,.7,.2,1) var(--d) both}',
};
