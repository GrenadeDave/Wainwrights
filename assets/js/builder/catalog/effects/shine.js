import { num, color, pick, secs } from './_field.js';
/* A streak of light runs across. */
export default {
  id: 'shine', label: 'Shine', group: 'loop', for: ['button', 'image', 'shape'],
  fields: { color: color('Colour', '#ffffff'), width: num('Width', 5, 80, 30, { unit: '%' }), when: pick('When', [['loop', 'Again and again'], ['hover', 'On hover']]), time: secs('Every', 3.5, 0.6, 12), power: num('Strength', 10, 100, 65, { unit: '%' }) },
  vars: (p, paint) => ({ '--sc': paint(p.color), '--sw': `${p.width}%`, '--st': `${p.time}s`, '--so': p.power / 100 }),
  mark: (p) => `sh-${p.when}`,
  layer: '<i class="fxl shine"></i>',
  css: '.shine::before{content:"";position:absolute;inset:-20% auto -20% 0;width:var(--sw);opacity:var(--so);background:linear-gradient(90deg,transparent,var(--sc),transparent);transform:translateX(-160%) skewX(-20deg)}@keyframes fx-shine{0%{left:0;transform:translateX(-160%) skewX(-20deg)}35%,to{left:100%;transform:translateX(60%) skewX(-20deg)}}.sh-loop .shine::before{animation:fx-shine var(--st) ease-in-out infinite}.sh-hover:hover .shine::before{animation:fx-shine 1.6s ease-in-out}',
};
