/* Sections that ask people to do something. */
import { button, details, form, image, shape, text } from '../elements.js';
import { startingEffect as fx } from '../effects/index.js';

const or = (v, d) => (v === undefined || v === null || v === '' ? d : v);

export const REACH = {
  cta: { label: 'Closing call', note: 'One line and one button', make: (d) => ({ fill: 't:ink', back: { ...fx('dots'), color: 't:accent' }, els: [
    text('h2', or(d.title, 'Ready to get started?'), [0, 11, 62, 7], { size: 48 }),
    text('p', or(d.text, 'Get in touch and we will take it from there.'), [0, 20, 54, 4], { size: 20 }),
    button(or(d.cta, 'Get in touch'), [72, 14, 24, 8], { size: 19 }, [fx('magnetic'), fx('glow')]),
  ] }) },
  promo: { label: 'Offer', note: 'A banner that stands out', make: (d) => ({ rows: 52, els: [
    shape([0, 6, 96, 40], { fill: 't:accent', fill2: 't:ink', radius: 32 }, [fx('spot')]),
    { ...image([62, 2, 30, 44], { mask: 'blob' }, [fx('float')]), pic: d.picture || null },
    text('h2', or(d.title, 'A clear offer goes here'), [5, 13, 52, 12], { size: 46 }),
    text('p', or(d.text, 'One or two plain sentences about the offer or the deadline.'), [5, 27, 48, 7]),
    button(or(d.cta, 'Get in touch'), [5, 36, 20, 7], { fill: 't:bg' }, [fx('shine')]),
  ] }) },
  contact: { label: 'Contact', note: 'Your details and a message form', make: (d) => ({ els: [
    text('h2', or(d.title, 'Get in touch'), [0, 9, 42, 6]),
    text('p', or(d.text, 'Call, email or send a message. Say when you usually reply.'), [0, 18, 38, 7]),
    details([0, 28, 38, 26]), form([48, 9, 48, 54]),
  ] }) },
};
