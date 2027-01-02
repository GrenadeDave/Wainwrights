import { secs, pick } from './_field.js';
/* Is uncovered from one side. */
export default {
  id: 'wipe', label: 'Wipe', group: 'enter',
  fields: { time: secs('How long', 0.9, 0.1, 4), delay: secs('Wait first', 0, 0, 5), from: pick('From', [['0 100% 0 0', 'The left'], ['0 0 0 100%', 'The right'], ['100% 0 0 0', 'Below'], ['0 0 100% 0', 'Above']]) },
  vars: (p) => ({ '--t': `${p.time}s`, '--d': `${p.delay}s`, '--wf': p.from }),
  css: '@keyframes fx-wipe{from{clip-path:inset(var(--wf))}to{clip-path:inset(-20%)}}.fx-wipe.is-in>.a{animation:fx-wipe var(--t) cubic-bezier(.6,0,.2,1) var(--d) both}',
};
