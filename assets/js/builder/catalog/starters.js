/* Ready-made starting points. Each one only changes what is listed here. */
export const STARTERS = [
  { id: 'services', label: 'Service business', note: 'Trades, cleaning, pet care',
    pages: { services: true, products: false, about: true, contact: true }, goal: 'calls', style: { palette: 'ember', font: 'studio' },
    home: ['hero', 'features', 'services', 'about', 'cta'] },
  { id: 'shop', label: 'Small shop', note: 'Makers, food, gifts',
    pages: { services: false, products: true, about: true, contact: true }, goal: 'sales', style: { palette: 'sunrise', font: 'classic' },
    home: ['announce', 'hero', 'products', 'media', 'cta'] },
  { id: 'portfolio', label: 'Show my work', note: 'Photos first, then contact',
    pages: { services: true, products: false, about: true, contact: true }, goal: 'info', style: { palette: 'slate', font: 'modern' },
    home: ['hero', 'gallery', 'services', 'testimonials', 'cta'] },
  { id: 'onepage', label: 'One page', note: 'Everything on a single page',
    pages: { services: false, products: false, about: false, contact: false }, goal: 'calls', style: { palette: 'ocean', font: 'industrial' },
    home: ['hero', 'services', 'about', 'faq', 'contact'] },
];
