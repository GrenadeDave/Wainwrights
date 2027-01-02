import { color, secs, num } from './_field.js';
/* Soft colours drift behind the section. */
export default {
  id: 'aurora', label: 'Drifting colour', group: 'back',
  fields: { one: color('First colour'), two: color('Second colour', 't:accent2'), three: color('Third colour', '#3b82f6'), power: num('Strength', 5, 100, 35, { unit: '%' }), time: secs('How long', 18, 4, 60) },
  vars: (p, paint) => ({ '--a1': paint(p.one), '--a2': paint(p.two), '--a3': paint(p.three), '--ao': p.power / 100, '--at': `${p.time}s` }),
  layer: '<i class="bk aurora"></i>',
  css: '.aurora{opacity:var(--ao);background:radial-gradient(40% 60% at 20% 30%,var(--a1),transparent 70%),radial-gradient(45% 55% at 80% 20%,var(--a2),transparent 70%),radial-gradient(50% 60% at 55% 90%,var(--a3),transparent 70%);background-size:170% 170%;animation:fx-aurora var(--at) ease-in-out infinite alternate}@keyframes fx-aurora{from{background-position:0 0,100% 0,40% 100%}to{background-position:90% 60%,10% 80%,80% 10%}}',
};
