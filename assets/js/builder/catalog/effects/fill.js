import { color, pick } from './_field.js';
/* A second colour sweeps in on hover. */
export default {
  id: 'fill', label: 'Colour sweep', group: 'hover', for: ['button', 'shape'],
  fields: { color: color('Colour', 't:ink'), ink: color('Word colour', 't:bg'), from: pick('From', [['left', 'The left'], ['bottom', 'Below'], ['center', 'The middle']]) },
  vars: (p, paint) => ({ '--fc': paint(p.color), '--fi': paint(p.ink), '--fo': p.from, '--fs0': p.from === 'bottom' ? '1 0' : '0 1' }),
  layer: '<i class="fxl sweep"></i>',
  css: '.sweep::before{content:"";position:absolute;inset:0;background:var(--fc);scale:var(--fs0);transform-origin:var(--fo);transition:scale .35s cubic-bezier(.3,.7,.2,1)}.fx-fill:hover .sweep::before{scale:1 1}.fx-fill .lb{transition:color .3s}.fx-fill:hover .lb{color:var(--fi)}',
};
