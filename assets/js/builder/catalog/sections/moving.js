/* Sections that do something: sliders, tabs, pop-ups, and scenes that play as
   the page is scrolled. */
import { button, compare, embed, image, map, shape, slides, tabs, text } from '../elements.js';
import { startingEffect as fx } from '../effects/index.js';

const or = (v, d) => (v === undefined || v === null || v === '' ? d : v);
const empty = (n) => Array.from({ length: n }, () => ({ pic: null, text: '' }));
/* Everything in a scene waits for the scroll bar, so nothing has an entrance. */
const drive = (from, start, end, more = {}) => ({ ...fx('drive'), from, start, end, ...more });

export const MOVING = {
  slider: { label: 'Picture slider', note: 'Swipe, or press the arrows', make: (d) => ({ els: [
    text('h2', or(d.title, 'Our work'), [0, 8, 60, 6]), slides(empty(3), [0, 18, 96, 62]),
  ] }) },
  beforeafter: { label: 'Before and after', note: 'Drag the line across two pictures', make: (d) => ({ fill: 't:soft', els: [
    compare([0, 9, 56, 50]),
    text('h2', or(d.title, 'See the difference'), [62, 18, 34, 11]),
    text('p', or(d.text, 'Say what was wrong, what you did and how long it took.'), [62, 32, 32, 8]),
    button(or(d.cta, 'Ask about yours'), [62, 44, 20, 7], {}, [fx('magnetic')]),
  ] }) },
  tabbed: { label: 'Tabs', note: 'Several answers in one place', make: (d) => ({ els: [
    text('h2', or(d.title, 'Everything you need to know'), [0, 8, 70, 6]),
    tabs([{ q: 'How it works', a: 'Explain the first step, the second step and what happens at the end.' }, { q: 'What is included', a: 'List what the customer gets, and what costs extra.' }, { q: 'Where we work', a: 'Name the towns or the distance you cover.' }], [0, 18, 96, 28]),
  ] }) },
  findus: { label: 'Map and directions', note: 'Where you are', make: (d) => ({ fill: 't:soft', els: [
    text('h2', or(d.title, 'Find us'), [0, 10, 34, 6]), text('p', or(d.text, 'Say where to park, which door to use and what is next door.'), [0, 19, 32, 10]),
    button('Get in touch', [0, 33, 18, 7], { look: 'outline' }, [fx('lift')]), map([40, 9, 56, 48]),
  ] }) },
  film: { label: 'Video', note: 'From YouTube or Vimeo', make: (d) => ({ fill: 't:ink', els: [
    text('h2', or(d.title, 'Watch how we work'), [12, 8, 72, 6], { align: 'center' }), embed([12, 18, 72, 62]),
  ] }) },
  popup: { label: 'Pop-up', note: 'Opens over the page', make: (d) => ({ pop: 'click', popsize: 'small', fill: 't:surface', rows: 44, els: [
    text('h2', or(d.title, 'Before you go'), [6, 9, 84, 6], { align: 'center' }),
    text('p', or(d.text, 'Say the one thing worth stopping for: an offer, a closing date or a free first visit.'), [12, 18, 72, 9], { align: 'center' }),
    button(or(d.cta, 'Get in touch'), [28, 30, 40, 7], {}, [fx('shine')]),
  ] }) },
  scene: { label: 'Scroll story', note: 'Stays put while things arrive', make: (d) => ({ fill: 't:ink', rows: 82, pin: 2, els: [
    shape([24, 9, 48, 68], { shape: 'circle', fill: 't:accent', fill2: 't:accent2' }, [drive('', 0, 90, { size: 30, turn: -90, fade: false })], { op: 28 }),
    text('h2', or(d.title, 'First, say what is wrong'), [0, 12, 50, 12], { size: 54 }, [drive('left', 0, 14)]),
    { ...image([56, 12, 40, 58], { radius: 24, shadow: 'deep' }, [drive('right', 18, 52, { turn: 10 })]), pic: d.picture || null },
    text('p', or(d.text, 'Then say what you do about it, step by step, while the page waits.'), [0, 30, 46, 12], { size: 24 }, [{ ...fx('read'), start: 30, end: 72 }]),
    button(or(d.cta, 'Get in touch'), [0, 50, 20, 8], {}, [drive('down', 68, 90, { far: 120 })]),
  ] }) },
  bigwords: { label: 'Words that light up', note: 'One thought, lit as you scroll', make: (d) => ({ rows: 76, pin: 1.5, els: [
    text('h2', or(d.title, 'Write one honest sentence about why you do this work, and let people read it a word at a time.'), [6, 20, 84, 38], { size: 58, align: 'center' }, [{ ...fx('read'), start: 5, end: 85 }]),
  ] }) },
};
