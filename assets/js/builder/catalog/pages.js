/* The pages a site can have, and the ready-made sections each one starts with. */
export const PAGES = [
  { id: 'home',     file: 'index.html',    label: 'Home',     on: true,  fixed: true, start: ['hero', 'features', 'services', 'about', 'cta'] },
  { id: 'services', file: 'services.html', label: 'Services', on: true,  start: ['title', 'services', 'cta'] },
  { id: 'products', file: 'products.html', label: 'Products', on: false, start: ['title', 'products', 'cta'] },
  { id: 'about',    file: 'about.html',    label: 'About',    on: true,  start: ['title', 'about', 'cta'] },
  { id: 'contact',  file: 'contact.html',  label: 'Contact',  on: true,  start: ['title', 'contact'] },
];
/* Pages people add themselves have ids x1, x2 and so on. */
export const MAX_EXTRA = 15;
export const isExtra = (id) => /^x\d{1,3}$/.test(id);
export const EXTRA_START = ['title', 'words', 'cta'];
export const PAGE_IDS = PAGES.map((p) => p.id);
export const pageDef = (id) => PAGES.find((p) => p.id === id);

/* Privacy and terms are words only. One switch turns both on. */
export const LEGAL = [
  { id: 'privacy', file: 'privacy.html', label: 'Privacy', title: 'Privacy notice' },
  { id: 'terms',   file: 'terms.html',   label: 'Terms',   title: 'Terms of use' },
];
