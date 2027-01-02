/* Sections about the people behind the business. */
import { faq, image, shape, text } from '../elements.js';
import { startingEffect as fx } from '../effects/index.js';

const or = (v, d) => (v === undefined || v === null || v === '' ? d : v);

export const STORIES = {
  about: { label: 'About', note: 'Your story beside a picture', make: (d) => ({ els: [
    shape([0, 12, 38, 46], { fill: 't:accent', radius: 24 }, []),
    { ...image([3, 9, 38, 46], { radius: 24 }, []), pic: d.picture || null },
    text('h2', or(d.title, 'A little about us'), [49, 13, 47, 6]),
    text('p', or(d.text, 'Who you are, how you started and what you care about. Write it the way you would say it to a new customer.'), [49, 22, 45, 22], { size: 19 }),
  ] }) },
  words: { label: 'Words', note: 'A heading and a few paragraphs', make: (d) => ({ els: [
    text('h2', or(d.title, 'A heading'), [14, 9, 68, 6]), text('p', or(d.text, 'A few sentences about one thing. Short paragraphs are easier to read.'), [14, 18, 68, 16], { size: 19 }),
  ] }) },
  numbers: { label: 'Numbers', note: 'Figures that count up', make: () => ({ fill: 't:ink', rows: 32, els: [['0', 'Years in business'], ['0', 'Happy customers'], ['0', 'Jobs finished']].flatMap(([n, l], i) => [
    { ...text('h2', n, [i * 33, 8, 30, 9], { size: 68, align: 'center' }, [fx('count')]), g: `n${i}` }, { ...text('p', l, [i * 33, 19, 30, 4], { align: 'center' }), g: `n${i}` }]) }) },
  testimonials: { label: 'Reviews', note: 'What customers say', make: (d) => ({ fill: 't:soft', els: [
    text('h2', or(d.title, 'What customers say'), [0, 9, 64, 6]),
    ...(d.rows?.length ? d.rows : [{ quote: 'Put a real review here, in the customer’s own words.', name: 'Customer name' }, { quote: 'A second real review goes here.', name: 'Customer name' }, { quote: 'And a third one here.', name: 'Customer name' }]).flatMap((r, i) => {
      const x = (i % 3) * 33, y = 20 + Math.floor(i / 3) * 30;
      return [shape([x, y, 30, 26], { fill: 't:surface', shadow: 'soft' }, [fx('tilt')]), text('p', `“${or(r.quote, or(r.desc, ''))}”`, [x + 2, y + 3, 26, 15], { size: 18 }), text('p', or(r.name, ''), [x + 2, y + 20, 26, 3], { size: 16, weight: '700' })].map((e) => ({ ...e, g: `r${i}` }));
    }),
  ] }) },
  faq: { label: 'Questions', note: 'Answers that open on a click', make: (d) => ({ fill: 't:surface', els: [
    text('h2', or(d.title, 'Common questions'), [14, 9, 68, 6]),
    faq(d.rows?.length ? d.rows.map((r) => ({ q: or(r.q, or(r.name, '')), a: or(r.a, or(r.desc, '')) })) : [{ q: 'What areas do you cover?', a: 'Say where you work.' }, { q: 'How do I get a price?', a: 'Say how you quote, and how long it takes.' }, { q: 'How soon can you start?', a: 'Say what people can expect.' }], [14, 19, 68, 28]),
  ] }) },
};
