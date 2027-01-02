import { pick, secs } from './_field.js';
/* Turns round and round. */
export default {
  id: 'spin', label: 'Spin', group: 'loop',
  fields: { time: secs('Once round', 12, 0.5, 60), way: pick('Direction', [['normal', 'Clockwise'], ['reverse', 'The other way']]) },
  vars: (p) => ({ '--rt': `${p.time}s`, '--rw': p.way }),
  css: '@keyframes fx-spin{to{rotate:360deg}}.fx-spin>.a>.b{--an5:fx-spin var(--rt) linear infinite var(--rw)}',
};
