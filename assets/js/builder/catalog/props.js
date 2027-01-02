/* Everything about an element that can be adjusted: its kind, its limits and
   the value it starts with. normalize.js enforces this; the panel draws from it. */
import { FACES } from './fonts.js';
import { ICONS } from './icons.js';

const num = (label, min, max, def, { step = 1, unit = '' } = {}) => ({ kind: 'num', label, min, max, step, def, unit });
const pick = (label, options, def = options[0][0]) => ({ kind: 'pick', label, options, def });
const flag = (label, def = false) => ({ kind: 'flag', label, def });
const color = (label, def = '') => ({ kind: 'color', label, def });
const words = (label, def = '', max = 300) => ({ kind: 'words', label, def, max });

const FONT = pick('Font', [['', 'From the theme'], ...Object.entries(FACES).map(([id, f]) => [id, f.label])]);
const WEIGHT = pick('Weight', [['', 'Automatic'], ['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Extra bold'], ['900', 'Black']]);
const SHADOW = pick('Shadow', [['', 'None'], ['soft', 'Soft'], ['deep', 'Deep'], ['hard', 'Hard']]);
const EDGE = { bw: num('Border', 0, 20, 0, { unit: 'px' }), bcolor: color('Border colour', 't:line') };

export const PROPS = {
  text: {
    role: pick('What it is', [['p', 'Text'], ['h1', 'Main heading'], ['h2', 'Heading'], ['h3', 'Small heading']]),
    font: FONT, size: num('Size', 8, 220, 18, { unit: 'px' }), psize: num('Size on phones', 0, 120, 0, { unit: 'px' }), weight: WEIGHT,
    italic: flag('Italic'), under: flag('Underline'), caps: flag('Capitals'),
    align: pick('Align', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right'], ['justify', 'Justified']]), valign: pick('In its box', [['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']]),
    lh: num('Line spacing', 0.7, 3, 0, { step: 0.05 }), ls: num('Letter spacing', -0.1, 0.6, 0, { step: 0.005, unit: 'em' }),
    color: color('Colour'), color2: color('Second colour (gradient)'), angle: num('Gradient angle', 0, 360, 90, { step: 5, unit: '°' }),
    shadow: pick('Shadow', [['', 'None'], ['soft', 'Soft'], ['hard', 'Hard'], ['neon', 'Neon'], ['outline', 'Outline only']]), list: pick('List', [['', 'None'], ['dots', 'Dots'], ['ticks', 'Ticks'], ['numbers', 'Numbers']]),
  },
  button: {
    look: pick('Look', [['solid', 'Solid'], ['outline', 'Outline'], ['soft', 'Soft'], ['glass', 'Glass'], ['link', 'Words only']]),
    fill: color('Colour', 't:accent'), fill2: color('Second colour (gradient)'), angle: num('Gradient angle', 0, 360, 120, { step: 5, unit: '°' }), ink: color('Word colour'),
    font: FONT, size: num('Word size', 10, 60, 17, { unit: 'px' }), weight: WEIGHT, italic: flag('Italic'), under: flag('Underline'), caps: flag('Capitals'), ls: num('Letter spacing', -0.1, 0.6, 0, { step: 0.005, unit: 'em' }),
    radius: num('Corners', -1, 120, -1, { unit: 'px' }), bw: num('Border', 0, 12, 2, { unit: 'px' }), shadow: SHADOW,
    icon: pick('Icon', [['', 'None'], ...Object.keys(ICONS).map((k) => [k, k[0].toUpperCase() + k.slice(1)])]), iconside: pick('Icon side', [['right', 'After'], ['left', 'Before']]),
  },
  image: {
    fit: pick('Fit', [['cover', 'Fill the frame'], ['contain', 'Show it all']]), px: num('Focus across', 0, 100, 50, { unit: '%' }), py: num('Focus down', 0, 100, 50, { unit: '%' }),
    mask: pick('Shape', [['', 'Box'], ['circle', 'Circle'], ['arch', 'Arch'], ['blob', 'Blob'], ['hex', 'Hexagon'], ['slant', 'Slant'], ['fade', 'Fade out']]), radius: num('Corners', -1, 200, -1, { unit: 'px' }),
    zoom: num('Zoom', 100, 300, 100, { unit: '%' }), bright: num('Brightness', 20, 200, 100, { unit: '%' }), contrast: num('Contrast', 20, 200, 100, { unit: '%' }), sat: num('Colour strength', 0, 200, 100, { unit: '%' }), blur: num('Blur', 0, 40, 0, { unit: 'px' }),
    tint: color('Tint'), tintop: num('Tint strength', 0, 100, 40, { unit: '%' }), ...EDGE, shadow: SHADOW,
  },
  shape: {
    shape: pick('Shape', [['box', 'Box'], ['circle', 'Circle'], ['blob', 'Blob'], ['arch', 'Arch'], ['hex', 'Hexagon'], ['star', 'Star'], ['tri', 'Triangle'], ['line', 'Line'], ['wave', 'Wave']]),
    fill: color('Colour', 't:soft'), fill2: color('Second colour (gradient)'), angle: num('Gradient angle', 0, 360, 135, { step: 5, unit: '°' }), radius: num('Corners', -1, 200, -1, { unit: 'px' }),
    ...EDGE, shadow: SHADOW, glass: num('Frosted glass', 0, 40, 0, { unit: 'px' }),
  },
  icon: { icon: pick('Icon', Object.keys(ICONS).map((k) => [k, k[0].toUpperCase() + k.slice(1)]), 'star'), color: color('Colour', 't:accent'), stroke: num('Line thickness', 0.5, 4, 1.8, { step: 0.1 }) },
  form: { button: words('Button words', 'Send message', 40), radius: num('Corners', -1, 60, -1, { unit: 'px' }), panel: flag('On a card', true) },
  faq: { radius: num('Corners', -1, 60, -1, { unit: 'px' }), look: pick('Look', [['cards', 'Cards'], ['lines', 'Lines']]) },
  details: { size: num('Size', 12, 40, 17, { unit: 'px' }), look: pick('Look', [['list', 'List'], ['row', 'In a row']]), color: color('Colour') },
  slides: { auto: num('Change by itself', 0, 20, 0, { unit: 's' }), fit: pick('Fit', [['cover', 'Fill the frame'], ['contain', 'Show it all']]), radius: num('Corners', -1, 200, -1, { unit: 'px' }), shadow: SHADOW },
  compare: { start: num('Starts at', 5, 95, 50, { unit: '%' }), left: words('Left label', 'Before', 30), right: words('Right label', 'After', 30), radius: num('Corners', -1, 200, -1, { unit: 'px' }), shadow: SHADOW },
  tabs: { radius: num('Corners', -1, 60, -1, { unit: 'px' }) },
  map: { zoom: num('How close', 3, 19, 13), radius: num('Corners', -1, 200, -1, { unit: 'px' }), shadow: SHADOW },
  embed: { radius: num('Corners', -1, 200, -1, { unit: 'px' }) },
};
/* These belong to every element. */
export const SHARED = { rot: num('Turn', -180, 180, 0, { unit: '°' }), op: num('See-through', 5, 100, 100, { unit: '%' }) };
export const starting = (type, over = {}) => ({ ...Object.fromEntries(Object.entries(PROPS[type]).map(([k, p]) => [k, p.def])), ...over });
