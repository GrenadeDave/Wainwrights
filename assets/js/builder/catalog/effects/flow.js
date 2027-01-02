import { color, secs } from './_field.js';
/* Colours flow through the words or the shape. */
export default {
  id: 'flow', label: 'Flowing colour', group: 'loop', for: ['text', 'button', 'shape'],
  fields: { one: color('First colour'), two: color('Second colour', 't:accent2'), three: color('Third colour', '#ec4899'), time: secs('How long', 6, 1, 30) },
  vars: (p, paint) => ({ '--f1': paint(p.one), '--f2': paint(p.two), '--f3': paint(p.three), '--fw': `${p.time}s` }),
  css: '@keyframes fx-flow{to{background-position:300% 0}}.fx-flow .skin{background-image:linear-gradient(90deg,var(--f1),var(--f2),var(--f3),var(--f1))!important;background-size:300% 100%!important;animation:fx-flow var(--fw) linear infinite}.fx-flow .txt{-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent}',
};
