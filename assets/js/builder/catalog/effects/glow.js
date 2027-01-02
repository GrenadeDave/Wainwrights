import { num, color, pick, secs } from './_field.js';
/* A light around the edge. Follows the real outline, even of a cut-out picture. */
export default {
  id: 'glow', label: 'Glow', group: 'loop',
  fields: { color: color('Colour'), size: num('Size', 4, 80, 22, { unit: 'px' }), when: pick('When', [['always', 'Always'], ['breathe', 'Breathing'], ['hover', 'On hover']]), time: secs('Breath', 2.4, 0.4, 8) },
  vars: (p, paint) => ({ '--gc': paint(p.color), '--gs': `${p.size}px`, '--gt': `${p.time}s` }),
  mark: (p) => `gl-${p.when}`,
  css: '.fx-glow{--gf:drop-shadow(0 0 calc(var(--gs)*.35) var(--gc)) drop-shadow(0 0 var(--gs) var(--gc))}.gl-always>.a>.b>.c{filter:var(--gf)}.gl-hover:hover>.a>.b>.c{filter:var(--gf)}@keyframes fx-breathe{from,to{filter:drop-shadow(0 0 0 var(--gc))}50%{filter:var(--gf)}}.gl-breathe>.a>.b>.c{--an1:fx-breathe var(--gt) ease-in-out infinite}',
};
