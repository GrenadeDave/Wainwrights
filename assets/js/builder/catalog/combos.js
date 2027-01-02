/* Several effects that go well together, as one click. Settings left out keep
   their usual value. section ones set an entrance and a moving background. */
import { startingEffect } from './effects/index.js';

const fx = (id, more) => ({ ...startingEffect(id), ...more });
const on = (id, label, note, types, list) => ({ id, label, note, for: types, fx: list });
export const COMBOS = [
  on('premium', 'Premium button', 'Glow, shine and a magnetic pull', ['button'], [fx('magnetic'), fx('glow', { when: 'breathe' }), fx('shine')]),
  on('send', 'Send button', 'Presses in, loads, then confirms', ['button'], [fx('press'), fx('confirm'), fx('lift')]),
  on('party', 'Celebration', 'Confetti and a ripple', ['button'], [fx('press'), fx('ripple'), fx('confetti')]),
  on('neon', 'Neon edge', 'A light runs round the border', ['button', 'shape', 'image'], [fx('beam'), fx('glow')]),
  on('calm', 'Calm entrance', 'Comes into focus, lifts a little', null, [fx('blur', { time: 1.1 }), fx('lift')]),
  on('headline', 'Big headline', 'Word by word, in flowing colour', ['text'], [fx('words'), fx('flow')]),
  on('card', 'Living card', 'Tilts, with a light under the pointer', ['shape', 'image'], [fx('tilt'), fx('spot'), fx('zoom')]),
  on('showpiece', 'Show piece', 'Grows in, then floats', ['image', 'icon', 'shape'], [fx('zoom', { time: 0.9 }), fx('float'), fx('tilt')]),
  on('story', 'Scroll story', 'Travels in as you scroll', null, [fx('drive')]),
];
export const SECTION_COMBOS = [
  { id: 'soft', label: 'Soft arrival', note: 'Comes into focus over drifting colour', enter: fx('blur'), back: fx('aurora'), gap: 0.08 },
  { id: 'night', label: 'Night sky', note: 'Pieces rise in front of stars', enter: fx('move'), back: fx('stars'), gap: 0.12 },
  { id: 'playful', label: 'Playful', note: 'Flips in over bubbles', enter: fx('flip'), back: fx('bubbles'), gap: 0.1 },
  { id: 'crisp', label: 'Clean and quick', note: 'A fast wipe, nothing behind', enter: fx('wipe'), back: null, gap: 0.05 },
];
export const combosFor = (type) => COMBOS.filter((c) => !c.for || c.for.includes(type));
