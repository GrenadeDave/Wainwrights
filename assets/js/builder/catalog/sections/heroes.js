/* Sections that open a page. data: words carried over from an older design. */
import { button, image, shape, text } from '../elements.js';
import { startingEffect as fx } from '../effects/index.js';

const or = (v, d) => (v === undefined || v === null || v === '' ? d : v);
const kicker = (words, frame, st) => text('p', words, frame, { size: 14, caps: true, ls: 0.14, weight: '700', color: 't:accent', ...st });

export const HEROES = {
  hero: { label: 'Opening', note: 'Headline, two buttons and a picture', make: (d) => ({ fill: 't:soft', els: [
    shape([50, 8, 46, 56], { shape: 'blob', fill: 't:accent', fill2: 't:surface' }, [{ ...fx('float'), far: 18, time: 7 }]),
    { ...image([54, 12, 38, 48], { radius: 28, shadow: 'deep' }, [{ ...fx('tilt'), turn: 7 }]), pic: d.picture || null },
    kicker(or(d.kicker, 'Welcome'), [0, 14, 44, 3]),
    text('h1', or(d.title, 'Your headline goes here'), [0, 18, 48, 19], {}, []),
    text('p', or(d.text, 'Say what you do and who it is for, in one or two plain sentences.'), [0, 39, 42, 8], { size: 20 }),
    button(or(d.cta, 'Get a quote'), [0, 51, 17, 7], {}, [fx('magnetic'), { ...fx('shine'), when: 'hover' }]),
    button(or(d.cta2, 'See what we do'), [19, 51, 19, 7], { look: 'outline' }, [fx('lift')], 'page:services'),
  ] }) },
  centre: { label: 'Big and centred', note: 'One strong line on moving colour', make: (d) => ({ fill: 't:ink', back: { ...fx('aurora'), power: 55 }, rows: 78, els: [
    kicker(or(d.kicker, 'Welcome'), [16, 16, 64, 3], { align: 'center', color: '' }),
    text('h1', or(d.title, 'Your headline goes here'), [8, 21, 80, 21], { align: 'center', size: 84 }, [fx('words')]),
    text('p', or(d.text, 'Say what you do and who it is for, in one or two plain sentences.'), [22, 46, 52, 7], { align: 'center', size: 20 }),
    button(or(d.cta, 'Get a quote'), [37, 57, 22, 8], { size: 19 }, [fx('magnetic'), fx('glow'), fx('shine')]),
  ] }) },
  photo: { label: 'Words on a picture', note: 'A wide picture behind your words', make: (d) => ({ fill: '#14181f', rows: 78, els: [
    { ...image([-1, 0, 98, 78], { radius: 0, bright: 62 }, [{ ...fx('parallax'), speed: -12 }]), pic: d.picture || null },
    text('h1', or(d.title, 'Your headline goes here'), [0, 26, 62, 20], { color: '#ffffff', size: 76, shadow: 'soft' }, [fx('move')]),
    text('p', or(d.text, 'Say what you do and who it is for, in one or two plain sentences.'), [0, 49, 46, 7], { color: '#ffffff', size: 20, shadow: 'soft' }),
    button(or(d.cta, 'Get a quote'), [0, 60, 19, 7], {}, [fx('magnetic')]),
  ] }) },
  title: { label: 'Page title', note: 'For the top of an inside page', make: (d) => ({ fill: 't:soft', rows: 32, els: [
    text('h1', or(d.title, or(d.page, 'Page title')), [0, 9, 70, 9], { size: 60 }),
    text('p', or(d.text, 'One line on what this page is about.'), [0, 20, 56, 4], { size: 20 }),
  ] }) },
  announce: { label: 'Thin notice', note: 'One line across the page', make: (d) => ({ fill: 't:accent', rows: 7, els: [
    text('p', or(d.title, 'Put a short notice here: a sale, new hours or a holiday'), [0, 2, 96, 3], { align: 'center', weight: '600', size: 16 }),
  ] }) },
  blank: { label: 'Blank section', note: 'Start from nothing', make: () => ({ rows: 50, els: [] }) },
};
