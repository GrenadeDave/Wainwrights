/* Single pieces for the Add panel. Each makes one element, or a small group,
   placed from 0,0; the editor puts it where it is dropped. */
import { button, compare, details, embed, faq, form, icon, image, map, shape, slides, tabs, text } from './elements.js';
import { startingEffect as fx } from './effects/index.js';

const part = (label, demo, make) => ({ label, demo, make: () => [].concat(make()) });
const card = (els) => els.map((e) => ({ ...e, g: 'c' }));

export const PARTS = {
  h1: part('Big heading', 'text', () => text('h1', 'Big heading', [0, 0, 60, 10])),
  h2: part('Heading', 'text', () => text('h2', 'Heading', [0, 0, 44, 6])),
  p: part('Text', 'text', () => text('p', 'Click to write your own words here.', [0, 0, 36, 7])),
  list: part('List', 'text', () => text('p', 'First thing\nSecond thing\nThird thing', [0, 0, 32, 12], { list: 'ticks' })),
  read: part('Words light up', 'text', () => text('h2', 'Words that light up as you scroll', [0, 0, 60, 12], { size: 48 }, [fx('read')])),
  count: part('Number that counts', 'text', () => text('h2', '250', [0, 0, 20, 9], { size: 72, color: 't:accent' }, [fx('count')])),
  gradient: part('Colour-flow text', 'text', () => text('h2', 'Colour-flow words', [0, 0, 52, 8], { size: 56 }, [fx('flow')])),
  button: part('Plain button', 'button', () => button('Press me', [0, 0, 17, 7])),
  magnetic: part('Magnetic', 'button', () => button('Magnetic', [0, 0, 17, 7], {}, [fx('magnetic')])),
  glow: part('Glow', 'button', () => button('Glowing', [0, 0, 17, 7], {}, [{ ...fx('glow'), when: 'breathe' }])),
  shine: part('Shine', 'button', () => button('Shining', [0, 0, 17, 7], {}, [fx('shine')])),
  confirm: part('Loading, then done', 'button', () => button('Send request', [0, 0, 20, 7], {}, [fx('confirm')])),
  glass: part('Glass', 'button', () => button('Glass', [0, 0, 17, 7], { look: 'glass' }, [fx('spot')])),
  sweep: part('Colour sweep', 'button', () => button('Sweep', [0, 0, 17, 7], { look: 'outline' }, [fx('fill')])),
  border: part('Border light', 'button', () => button('Border light', [0, 0, 19, 7], { fill: 't:ink' }, [{ ...fx('beam'), color: 't:accent' }])),
  party: part('Confetti', 'button', () => button('Celebrate', [0, 0, 17, 7], { radius: 99 }, [fx('confetti'), fx('press')])),
  book: part('Book a time', 'button', () => button('Book a time', [0, 0, 20, 7], { icon: 'calendar', iconside: 'left' }, [fx('lift')], 'book')),
  pay: part('Pay now', 'button', () => button('Pay now', [0, 0, 18, 7], { icon: 'card', iconside: 'left' }, [fx('shine')], 'pay')),
  image: part('Picture', 'image', () => image([0, 0, 36, 32])),
  round: part('Round picture', 'image', () => image([0, 0, 24, 38], { mask: 'circle' })),
  blobpic: part('Blob picture', 'image', () => image([0, 0, 34, 50], { mask: 'blob' })),
  box: part('Box', 'shape', () => shape([0, 0, 30, 26], { fill: 't:accent' })),
  glassbox: part('Frosted box', 'shape', () => shape([0, 0, 34, 26], { fill: 't:surface', glass: 14, bw: 1, shadow: 'soft' }, [], { op: 90 })),
  circle: part('Circle', 'shape', () => shape([0, 0, 20, 31], { shape: 'circle', fill: 't:accent' })),
  blob: part('Blob', 'shape', () => shape([0, 0, 34, 50], { shape: 'blob', fill: 't:accent', fill2: 't:accent2' })),
  line: part('Line', 'shape', () => shape([0, 0, 40, 1], { shape: 'line', fill: 't:accent' })),
  wave: part('Wave', 'shape', () => shape([0, 0, 96, 10], { shape: 'wave', fill: 't:accent' })),
  icon: part('Icon', 'icon', () => icon('star', [0, 0, 6, 9])),
  card: part('Card', 'card', () => card([shape([0, 0, 30, 30], { fill: 't:surface', bw: 1, shadow: 'soft' }, [fx('lift')]), icon('star', [2, 3, 4, 6]), text('h3', 'Card heading', [2, 11, 26, 4]), text('p', 'A sentence or two.', [2, 16, 26, 7], { size: 17 })])),
  form: part('Message form', 'form', () => form([0, 0, 44, 50])),
  faq: part('Questions', 'faq', () => faq([{ q: 'A question?', a: 'Its answer.' }, { q: 'Another question?', a: 'Its answer.' }], [0, 0, 52, 20])),
  details: part('Contact details', 'details', () => details([0, 0, 34, 24])),
  slides: part('Picture slider', 'slides', () => slides([1, 2, 3].map(() => ({ pic: null, text: '' })), [0, 0, 60, 46])),
  compare: part('Before and after', 'compare', () => compare([0, 0, 52, 44])),
  tabs: part('Tabs', 'tabs', () => tabs([{ q: 'First', a: 'What goes under the first tab.' }, { q: 'Second', a: 'What goes under the second tab.' }, { q: 'Third', a: 'What goes under the third tab.' }], [0, 0, 60, 22])),
  map: part('Map', 'map', () => map([0, 0, 52, 42])),
  embed: part('Video', 'embed', () => embed([0, 0, 52, 46])),
};
export const PART_GROUPS = [['Words', ['h1', 'h2', 'p', 'list', 'gradient', 'read', 'count']], ['Buttons', ['button', 'magnetic', 'glow', 'shine', 'confirm', 'glass', 'sweep', 'border', 'party', 'book', 'pay']], ['Pictures', ['image', 'round', 'blobpic', 'slides', 'compare', 'embed']], ['Shapes and icons', ['box', 'glassbox', 'circle', 'blob', 'line', 'wave', 'icon']], ['Ready-made', ['card', 'form', 'faq', 'tabs', 'details', 'map']]];
