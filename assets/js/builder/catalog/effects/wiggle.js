import { num, secs } from './_field.js';
/* A quick shake now and then, to catch the eye. */
export default {
  id: 'wiggle', label: 'Wiggle', group: 'loop',
  fields: { turn: num('How much', 1, 20, 4, { unit: '°' }), time: secs('Every', 4, 0.5, 15) },
  vars: (p) => ({ '--wt': `${p.time}s`, '--wa': `${p.turn}deg` }),
  css: '@keyframes fx-wiggle{0%,80%,to{rotate:0deg}84%,92%{rotate:var(--wa)}88%,96%{rotate:calc(var(--wa)*-1)}}.fx-wiggle>.a>.b>.c{--an3:fx-wiggle var(--wt) ease-in-out infinite}',
};
