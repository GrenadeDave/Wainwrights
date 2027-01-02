/* The lists that fill cards: services, products and so on. A list is shared,
   so a service edited on Home is edited on the Services page too.
   Samples are instructions, never made-up claims or reviews. */
const F = (key, label, max, multi = false) => ({ key, label, max, multi });

export const LISTS = {
  services: {
    label: 'Services', one: 'service', max: 14, titleKey: 'name',
    fields: [F('name', 'Name', 80), F('desc', 'Description', 320, true), F('price', 'Price', 40)],
    sample: [
      { name: 'Main service', desc: 'What you do, who it is for and what the customer gets. One or two plain sentences.', price: 'From $0' },
      { name: 'Second service', desc: 'A second way you help. Say what makes it different from the first.', price: 'From $0' },
      { name: 'Third service', desc: 'A third offer, or the one people ask for most. The price can be left blank.', price: '' },
    ],
  },
  products: {
    label: 'Products', one: 'product', max: 14, titleKey: 'name', picture: true,
    fields: [F('name', 'Name', 80), F('desc', 'Description', 320, true), F('price', 'Price', 40), F('tag', 'Tag', 30)],
    sample: [
      { name: 'Product one', desc: 'What it is, who it suits and one reason to buy it.', price: '$0', tag: 'Popular' },
      { name: 'Product two', desc: 'A short, clear description.', price: '$0', tag: '' },
      { name: 'Product three', desc: 'Another item people can ask about or order.', price: '$0', tag: 'New' },
    ],
  },
  features: {
    label: 'Highlights', one: 'highlight', max: 9, titleKey: 'title',
    fields: [F('title', 'Title', 80), F('text', 'Text', 240, true)],
    sample: [
      { title: 'Your first reason', text: 'A short reason to choose you over the next option.' },
      { title: 'Your second reason', text: 'Something customers often thank you for.' },
      { title: 'Easy to reach', text: 'One clear way to call, message or book.' },
    ],
  },
  testimonials: {
    label: 'Reviews', one: 'review', max: 6, titleKey: 'who',
    fields: [F('quote', 'What they said', 320, true), F('who', 'Who said it', 80)],
    sample: [
      { quote: 'Paste a real review here, in the customer’s own words.', who: 'Customer’s name' },
      { quote: 'Use only genuine reviews, and ask before using a name.', who: 'Customer’s name' },
    ],
  },
  faqs: {
    label: 'Questions', one: 'question', max: 10, titleKey: 'q',
    fields: [F('q', 'Question', 100), F('a', 'Answer', 320, true)],
    sample: [
      { q: 'How do I get started?', a: 'Say what happens after someone calls or writes.' },
      { q: 'Where do you work?', a: 'Name your towns, or say that you work remotely.' },
      { q: 'How long does it take?', a: 'Give a typical time, or say what it depends on.' },
    ],
  },
};
export const LIST_IDS = Object.keys(LISTS);
export const blankItem = (list) => Object.fromEntries(LISTS[list].fields.map((f) => [f.key, '']));
