/* Sections made of matching cards. rows in data come from an older design. */
import { button, icon, image, shape, text } from '../elements.js';
import { startingEffect as fx } from '../effects/index.js';

const or = (v, d) => (v === undefined || v === null || v === '' ? d : v);
const group = (g, els) => els.filter(Boolean).map((e) => ({ ...e, g }));
const head = (d, title, lede) => [text('h2', or(d.title, title), [0, 9, 64, 6]), text('p', or(d.text, lede), [0, 17, 56, 4])];
/* Lays cards out three to a line. draw(row, x, y, width, index) */
const cards = (rows, top, tall, draw, per = 3) => rows.flatMap((r, i) => { const gap = 3, w = (96 - gap * (per - 1)) / per; return group(`c${i}`, draw(r, (i % per) * (w + gap), top + Math.floor(i / per) * (tall + 4), w, i)); });
const sell = (d, sample) => (d.rows?.length ? d.rows : sample);

export const LISTS = {
  features: { label: 'Highlights', note: 'Three reasons, with icons', make: (d) => ({ els: [
    ...head(d, 'Why choose us', 'Three short reasons people pick you over the next option.'),
    ...cards(sell(d, [{ name: 'Your first reason', desc: 'A short reason to choose you over the next option.' }, { name: 'Your second reason', desc: 'Something customers often thank you for.' }, { name: 'Easy to reach', desc: 'One clear way to call, message or book.' }]), 27, 26, (r, x, y, w, i) => [
      shape([x, y, w, 26], { fill: 't:surface', bw: 1, shadow: 'soft' }, [fx('lift')]),
      icon(['star', 'heart', 'phone', 'check', 'bolt', 'shield'][i % 6], [x + 2, y + 3, 4, 6]),
      text('h3', or(r.name, 'Reason'), [x + 2, y + 11, w - 4, 4]),
      text('p', or(r.desc, ''), [x + 2, y + 16, w - 4, 7], { size: 17 }),
    ]),
  ] }) },
  services: { label: 'Services', note: 'Cards with prices', make: (d) => ({ fill: 't:surface', els: [
    ...head(d, 'What we do', 'Your main services, in plain words.'),
    ...cards(sell(d, [{ name: 'Main service', desc: 'What you do, who it is for and what the customer gets.', price: 'From $0' }, { name: 'Second service', desc: 'A second way you help, and what makes it different.', price: 'From $0' }, { name: 'Third service', desc: 'A third offer, or the one people ask for most.', price: 'From $0' }]), 27, 27, (r, x, y, w) => [
      shape([x, y, w, 27], { fill: 't:bg', bw: 1 }, [fx('spot')]),
      text('h3', or(r.name, 'Service'), [x + 2, y + 3, w - 4, 4]),
      text('p', or(r.desc, ''), [x + 2, y + 8, w - 4, 10], { size: 17 }),
      r.price && text('p', r.price, [x + 2, y + 21, w - 4, 4], { weight: '700', color: 't:accent' }),
    ]),
  ] }) },
  products: { label: 'Products', note: 'Picture cards', make: (d) => ({ els: [
    ...head(d, 'In the shop', 'What people can buy from you.'),
    ...cards(sell(d, [{ name: 'First product', desc: 'What it is and why people like it.', price: '$0' }, { name: 'Second product', desc: 'What it is and why people like it.', price: '$0' }, { name: 'Third product', desc: 'What it is and why people like it.', price: '$0' }]), 27, 46, (r, x, y, w) => [
      shape([x, y, w, 46], { fill: 't:surface', bw: 1 }, [fx('lift')]),
      { ...image([x + 1, y + 1, w - 2, 25], { radius: 12 }, [fx('zoomin')]), pic: r.picture || null },
      text('h3', or(r.name, 'Product'), [x + 2, y + 28, w - 4, 4]),
      text('p', or(r.desc, ''), [x + 2, y + 33, w - 4, 6], { size: 17 }),
      text('p', or(r.price, ''), [x + 2, y + 40, w - 4, 4], { weight: '700', color: 't:accent' }),
    ]),
  ] }) },
  pricing: { label: 'Prices', note: 'Three plans, one standing out', make: (d) => ({ els: [
    ...head(d, 'Simple prices', 'No surprises. Pick the one that fits.'),
    ...cards(sell(d, [{ name: 'Starter', desc: 'First thing\nSecond thing\nThird thing', price: '$0' }, { name: 'Most popular', desc: 'Everything in Starter\nOne more thing\nAnd another', price: '$0' }, { name: 'The lot', desc: 'Everything included\nPriority help\nAnything else', price: '$0' }]), 27, 46, (r, x, y, w, i) => [
      shape([x, y, w, 46], i % 3 === 1 ? { fill: 't:ink', shadow: 'deep' } : { fill: 't:surface', bw: 1 }, i % 3 === 1 ? [{ ...fx('beam'), color: 't:accent' }] : []),
      text('h3', or(r.name, 'Plan'), [x + 2, y + 3, w - 4, 4]),
      text('p', or(r.price, ''), [x + 2, y + 8, w - 4, 7], { size: 46, weight: '800', font: '' }),
      text('p', or(r.desc, ''), [x + 2, y + 17, w - 4, 16], { size: 17, list: 'ticks' }),
      button('Choose this', [x + 2, y + 37, w - 4, 6], i % 3 === 1 ? {} : { look: 'outline' }, i % 3 === 1 ? [fx('shine')] : []),
    ]),
  ] }) },
  gallery: { label: 'Gallery', note: 'Pictures in a lively grid', make: (d) => {
    const spots = [[0, 27, 46, 42], [48, 27, 23, 20], [73, 27, 23, 20], [48, 49, 48, 20], [0, 71, 31, 24], [33, 71, 31, 24], [66, 71, 30, 24], [0, 97, 96, 40]], pics = d.pictures || [];
    return { els: [...head(d, 'Our work', 'A few pictures say more than a paragraph.'), ...spots.slice(0, Math.max(4, pics.length)).map((f, i) => ({ ...image(f, {}, [fx('zoomin')]), pic: pics[i] || null }))] };
  } },
};
