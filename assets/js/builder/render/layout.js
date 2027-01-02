/* Puts a page's blocks on the twelve-column grid. */
import { BLOCKS } from '../catalog/blocks.js';
import { rowsOf } from '../model/blocks.js';
import { wordsOf } from '../model/words.js';
import { esc } from '../model/text.js';
import { DRAW } from './blocks.js';

/* "Automatic" gives a block its usual colour, and alternates the rest. */
function toneOf(block, flip) {
  if (block.tone !== 'auto') return block.tone;
  return BLOCKS[block.type].tone || (block.type === 'hero' ? 'plain' : flip ? 'panel' : 'plain');
}

export function layout(ctx) {
  const list = ctx.state.layouts[ctx.page], named = new Set();
  const main = list.find((b) => b.type === 'hero' || b.type === 'pagehead') || list.find((b) => b.type !== 'announce') || list[0];
  ctx.h1 = main?.id;
  let flip = false;
  const out = [];
  for (const row of rowsOf(list)) {
    let drawn = 0;
    for (const block of row.blocks) {
      const inner = DRAW[block.type](ctx, block, wordsOf(ctx.state, block, ctx.page));
      if (!inner) continue;
      drawn += 1;
      const tone = toneOf(block, flip), photo = block.place === 'behind' && block.picture && ctx.picture(block.picture.id);
      const id = named.has(block.type) ? '' : ` id="${ctx.prefix || ''}s-${block.type}"`;
      named.add(block.type);
      out.push(`<div class="gblock" data-span="${block.span}"${ctx.edit ? ` data-block="${block.id}"` : ''}><section${id} class="band b-${block.type} ${photo ? 't-photo' : `t-${tone}`} a-${block.align}${ctx.edit ? '' : ' reveal'}"${photo ? ` style="--photo:url(&quot;${esc(photo.src)}&quot;)"` : ''}>${inner}</section></div>`);
    }
    if (drawn) flip = !flip;
    /* A row that is not full keeps its gap. The editor offers to fill it. */
    if (ctx.edit && row.used < 12) out.push(`<button type="button" class="gap" data-span="${12 - row.used}" data-gap="${row.start + row.blocks.length}">Fill this space</button>`);
  }
  if (ctx.edit && !list.length) out.push('<button type="button" class="gap" data-span="12" data-gap="0">This page is empty. Add a block</button>');
  return `<div class="site-grid">${out.join('')}</div>`;
}
