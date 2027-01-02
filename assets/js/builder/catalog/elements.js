/* What can be put on a page. Looks are in props.js, effects in effects/. */
import { starting } from './props.js';

export const ELEMENTS = {
  text:    { label: 'Text',          link: true },
  button:  { label: 'Button',        link: true },
  image:   { label: 'Picture',       link: true },
  shape:   { label: 'Shape',         link: true },
  icon:    { label: 'Icon',          link: true },
  form:    { label: 'Message form' },
  faq:     { label: 'Questions' },
  details: { label: 'Contact details' },
  embed:   { label: 'Video' },
  slides:  { label: 'Picture slider' },
  compare: { label: 'Before and after' },
  tabs:    { label: 'Tabs' },
  map:     { label: 'Map' },
};
export const SIZES = { h1: 68, h2: 42, h3: 23, p: 18 };
const at = ([x, y, w, h]) => ({ x, y, w, h });
const el = (type, frame, st, more = {}) => ({ type, f: at(frame), st: starting(type, st), fx: [], ...more });

/* Short hands for writing ready-made pieces. Frames are [x, y, w, h]. */
export const text = (role, words, frame, st = {}, fx = []) => el('text', frame, { role, size: SIZES[role], ...st }, { text: Array.isArray(words) ? words : [[words, '']], fx });
export const button = (label, frame, st = {}, fx = [], link = 'auto') => el('button', frame, st, { label, link, fx });
export const image = (frame, st = {}, fx = [], more = {}) => el('image', frame, st, { pic: null, fx, ...more });
export const shape = (frame, st = {}, fx = [], more = {}) => el('shape', frame, st, { fx, ...more });
export const icon = (name, frame, st = {}, fx = []) => el('icon', frame, { icon: name, ...st }, { fx });
export const form = (frame, st = {}) => el('form', frame, st);
export const faq = (items, frame, st = {}) => el('faq', frame, st, { items });
export const details = (frame, st = {}) => el('details', frame, st);
export const embed = (frame, st = {}) => el('embed', frame, st, { video: '' });
export const slides = (items, frame, st = {}) => el('slides', frame, st, { items });
export const compare = (frame, st = {}) => el('compare', frame, st, { before: null, after: null });
export const tabs = (items, frame, st = {}) => el('tabs', frame, st, { items });
export const map = (frame, st = {}) => el('map', frame, st, { place: '' });
/* Pieces that move together. */
export const group = (g, ...els) => els.map((e) => ({ ...e, g }));
