/* Whole-site starting points: which sections Home gets, and the look. */
const site = (label, note, home, pages, goal, style) => ({ label, note, home, pages, goal, style });
const on = (services, products, about, contact) => ({ services, products, about, contact });
export const STARTERS = [
  { id: 'trades', ...site('Local service', 'Trades, cleaning, care', ['hero', 'features', 'services', 'testimonials', 'cta'], on(true, false, true, true), 'calls', { palette: 'ember', font: 'studio', mood: 'light', corners: 'round', header: 'solid' }) },
  { id: 'shop', ...site('Small shop', 'Things to sell', ['photo', 'products', 'about', 'faq', 'cta'], on(false, true, true, true), 'sales', { palette: 'sunrise', font: 'friendly', mood: 'light', corners: 'pill', header: 'glass' }) },
  { id: 'maker', ...site('Maker or artist', 'Pictures first', ['centre', 'gallery', 'about', 'contact'], on(false, false, true, true), 'info', { palette: 'plum', font: 'elegant', mood: 'light', corners: 'soft', header: 'solid' }) },
  { id: 'bold', ...site('Bold and dark', 'Night colours, big type', ['centre', 'numbers', 'pricing', 'faq', 'cta'], on(true, false, true, true), 'bookings', { palette: 'ocean', font: 'tech', mood: 'dark', corners: 'round', header: 'glass' }) },
  { id: 'empty', ...site('Start empty', 'One blank section', ['blank'], on(false, false, false, false), 'info', {}) },
];
