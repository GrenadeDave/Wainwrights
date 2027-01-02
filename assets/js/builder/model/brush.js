/* Takes the look of one thing and puts it on another. Between different kinds
   only what both have is carried over, such as corners, colour and shadow. */
import { EFFECTS, fitsType } from '../catalog/effects/index.js';
import { clone } from './state.js';

const WORDS = ['text', 'button'], OWN = { icon: ['icon', 'iconside'], image: ['px', 'py'], text: ['role', 'list'], shape: [], compare: ['left', 'right'], form: ['button'] };
export const lookOf = (el) => clone({ type: el.type, st: el.st, fx: el.fx, op: el.op });
export const sectionLook = (sec) => clone({ sec: { fill: sec.fill, image: sec.image, shade: sec.shade, back: sec.back, enter: sec.enter, gap: sec.gap } });

export function paintLook(el, look) {
  const same = look.type === el.type, skip = same ? OWN[el.type] || [] : ['role', 'list', 'icon', 'iconside', 'size', 'psize', 'px', 'py', 'shape', 'look', 'color', ...(WORDS.includes(el.type) && WORDS.includes(look.type) ? [] : ['weight', 'font'])];
  for (const [k, v] of Object.entries(look.st)) if (k in el.st && !skip.includes(k)) el.st[k] = clone(v);
  el.op = look.op;
  el.fx = clone(look.fx.filter((p) => fitsType(EFFECTS[p.id], el.type)));
}
export const paintSection = (sec, look) => Object.assign(sec, clone(look.sec));
