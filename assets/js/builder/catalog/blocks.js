/* Every kind of block: what it is called, which words it holds and which
   choices it offers. The Add panel, the block editor, the page and the brief
   all read this, so a new block needs an entry here and a drawing in
   render/blocks. Nothing else.

   text:  the starting words. A function receives the whole design.
   bind:  the words live in the business details and are shared.           */
const name = (s) => s.business.name.trim() || 'us';
const firstPara = (s) => s.business.about.trim().split(/\n{2,}/)[0];
const kicker = (text) => ({ key: 'kicker', label: 'Small line above', max: 40, text });
const title = (text, more) => ({ key: 'title', label: 'Headline', max: 120, text, ...more });
const lede = (text, label = 'Introduction') => ({ key: 'lede', label, max: 400, multi: true, text });
const button = (text) => ({ key: 'cta', label: 'Button words', max: 40, text });

const contactWords = (s) => (s.pages.contact.on
  ? { calls: 'Get a quote', bookings: 'Book now', sales: 'Ask about an order', info: 'Get in touch' }[s.business.goal]
  : s.business.phone.trim() ? 'Call us' : s.business.email.trim() ? 'Email us' : 'Get in touch');

export const BLOCKS = {
  hero: {
    label: 'Hero', note: 'The big opening', group: 'Openings', picture: true, place: true, align: true, link: true,
    fields: [
      kicker((s) => s.business.address.trim() || 'Welcome'),
      title((s) => (s.business.name.trim() ? `Welcome to ${s.business.name.trim()}` : 'Your headline goes here'), { bind: 'business.tagline' }),
      lede((s) => firstPara(s) || 'Say what you do and who it is for, in one or two plain sentences.'),
      button(contactWords),
      { key: 'second', label: 'Second button (optional)', max: 40, text: (s) => (s.pages.services.on || s.pages.about.on ? 'Learn more' : '') },
    ],
  },
  pagehead: {
    label: 'Page title', note: 'Opens an inside page', group: 'Openings', align: true,
    fields: [kicker(''), title((s, page) => (page === 'about' ? `About ${name(s)}` : page === 'contact' ? 'Get in touch' : page === 'home' ? (s.business.name.trim() ? `Welcome to ${name(s)}` : 'Welcome') : s.pages[page].label)), lede('')],
  },
  announce: {
    label: 'Announcement', note: 'A thin strip of news', group: 'Openings', tone: 'accent', link: true,
    fields: [title('Add a short announcement here.'), { ...button(''), label: 'Link words (optional)' }],
  },
  text: {
    label: 'Words', note: 'A heading and paragraphs', group: 'Words and pictures', align: true,
    fields: [kicker(''), title('A heading'), { key: 'body', label: 'Text', max: 3000, multi: true, text: 'Write as much as you need. Leave an empty line to start a new paragraph.' }],
  },
  media: {
    label: 'Picture and words', note: 'Side by side', group: 'Words and pictures', picture: true, side: true, link: true,
    fields: [kicker(''), title('Show what you do'), { key: 'body', label: 'Text', max: 1200, multi: true, text: 'Say what is in the picture and why it matters to a customer.' }, { ...button(''), label: 'Button words (optional)' }],
  },
  gallery: {
    label: 'Gallery', note: 'Up to 8 pictures', group: 'Words and pictures', pictures: 8,
    fields: [kicker('Gallery'), title('A look at our work'), lede('')],
  },
  features: {
    label: 'Highlights', note: 'Reasons to choose you', group: 'About you', list: 'features',
    fields: [kicker('Highlights'), title((s) => `Why choose ${name(s)}`), lede('')],
  },
  about: {
    label: 'About', note: 'Your story and details', group: 'About you', picture: true,
    fields: [kicker('About'), title('A little about us'),
      { key: 'body', label: 'Your story', max: 900, multi: true, bind: 'business.about', text: 'Say who you are, how long you have done this and what customers can expect.' }],
  },
  testimonials: {
    label: 'Reviews', note: 'Real customer words', group: 'About you', list: 'testimonials',
    fields: [kicker('Reviews'), title('What customers say'), lede('')],
  },
  contact: {
    label: 'Contact', note: 'Details and a message form', group: 'About you',
    fields: [kicker('Contact'), title((s, page) => (page === 'contact' ? '' : 'Get in touch')), lede('Call, email or send a message.')],
  },
  services: {
    label: 'Services', note: 'What you offer', group: 'What you sell', list: 'services', more: 'services',
    fields: [kicker('Services'), title('What we do'), lede('')],
  },
  products: {
    label: 'Products', note: 'With pictures and prices', group: 'What you sell', list: 'products', more: 'products',
    fields: [kicker('Products'), title('What we sell'), lede('')],
  },
  pricing: {
    label: 'Prices', note: 'A price list of services', group: 'What you sell', list: 'services',
    fields: [kicker('Prices'), title('Simple prices'), lede('')],
  },
  faq: {
    label: 'Questions', note: 'Open and close answers', group: 'What you sell', list: 'faqs',
    fields: [kicker('Questions'), title('Often asked'), lede('')],
  },
  promo: {
    label: 'Promo banner', note: 'An offer with a button', group: 'Calls to action', tone: 'accent', link: true,
    fields: [kicker('Offer'), title('A clear offer goes here'), lede('One or two plain sentences about the offer or the deadline.', 'Text'), button('Get in touch')],
  },
  cta: {
    label: 'Closing call', note: 'One last nudge', group: 'Calls to action', tone: 'ink', align: true, link: true,
    fields: [kicker('Next step'), title('Ready to get started?'), lede((s) => `Get in touch with ${name(s)}.`, 'Text'), button(contactWords)],
  },
};
export const BLOCK_TYPES = Object.keys(BLOCKS);
export const BLOCK_LIMIT = 24;
export const BLOCK_GROUPS = [...new Set(BLOCK_TYPES.map((t) => BLOCKS[t].group))];
