/* One drawing per kind of block. Each gets (ctx, block, words) and returns the
   inside of a band; render/layout.js adds the band itself. */
import { LISTS } from '../catalog/items.js';
import { PAGES } from '../catalog/pages.js';
import { digits, esc, isEmail } from '../model/text.js';
import { button, head, headline, itemWords, linkTarget, picture, words } from './parts.js';

const wrap = (inner) => `<div class="site-wrap">${inner}</div>`;
export const HOME_SHOWS = 3;

/* ---- card lists ---- */
function cards(ctx, list, draw, { limit = Infinity, cls = 'cards' } = {}) {
  const fields = Object.fromEntries(LISTS[list].fields.map((f) => [f.key, f]));
  const rows = ctx.state.items[list].slice(0, limit);
  return rows.length ? `<div class="${cls}">${rows.map((row, i) => draw((key) => itemWords(list, i, fields[key], row), row, i)).join('')}</div>` : '';
}
const card = (i, inner, cls = '') => `<article class="card${cls}" style="--i:${i}">${inner}</article>`;

function offers(ctx, block, w, list, draw) {
  const page = ctx.page !== list && ctx.state.pages[list].on ? list : null, many = ctx.state.items[list].length > HOME_SHOWS;
  const label = PAGES.find((p) => p.id === list).label.toLowerCase();
  const more = page ? `<p class="more"><a class="btn btn--ghost" href="${esc(ctx.href(page))}">All ${label}</a></p>` : '';
  return wrap(head(ctx, block, w) + cards(ctx, list, draw, { limit: page && many ? HOME_SHOWS : Infinity }) + more);
}

/* ---- contact ---- */
function facts(ctx, cls) {
  const b = ctx.state.business;
  const rows = [['Phone', b.phone, `tel:${digits(b.phone)}`], ['Email', b.email, `mailto:${b.email.trim()}`], ['Address', b.address], ['Hours', b.hours]].filter(([, v]) => v.trim());
  if (!rows.length) return ctx.edit ? `<p class="hint-box">Your phone, email, address and hours show here once you add them under Business.</p>` : '';
  return `<ul class="${cls}" role="list">${rows.map(([k, v, href]) => `<li><b>${k}</b>${href ? `<a href="${esc(href)}">${esc(v)}</a>` : esc(v)}</li>`).join('')}</ul>`;
}
function form(ctx, block) {
  const email = ctx.state.business.email.trim(), id = `cf-${block.id}`;
  if (!isEmail(email)) return ctx.edit ? '<p class="hint-box">Add your email address under Business to show a message form here.</p>' : '';
  const field = (key, label, input) => `<div class="field"><label for="${id}-${key}">${label}</label>${input(`id="${id}-${key}" name="${key}" required`)}</div>`;
  return `<form class="contact-form" data-contact-form data-email="${esc(email)}">
    ${field('name', 'Your name', (a) => `<input ${a} type="text" maxlength="80" autocomplete="name">`)}
    ${field('email', 'Your email', (a) => `<input ${a} type="email" maxlength="160" autocomplete="email">`)}
    ${field('message', 'Message', (a) => `<textarea ${a} rows="5" maxlength="1500"></textarea>`)}
    <button class="btn" type="submit">Send message</button>
    <p class="form-note">This opens your email app with the message ready to send.</p>
  </form>`;
}

export const DRAW = {
  hero(ctx, b, w) {
    const behind = b.place === 'behind', pic = behind || !b.picture ? '' : picture(ctx, b.picture, `block.${b.id}.picture`, { cls: 'pic', eager: true });
    const second = ctx.state.pages.services.on ? 'services' : ctx.state.pages.about.on ? 'about' : 'home';
    const copy = `<div class="hero-copy">${words(ctx, 'p', 'kicker', w.kicker)}${headline(ctx, b, w.title, 't-hero')}${words(ctx, 'div', 'lede', w.lede)}<div class="actions">${button(ctx, b, w.cta)}${button(ctx, b, w.second, 'btn btn--ghost', ctx.href(second))}</div></div>`;
    return wrap(`<div class="${pic ? 'duo' : ''}">${copy}${pic}</div>`);
  },
  pagehead: (ctx, b, w) => wrap(words(ctx, 'p', 'kicker', w.kicker) + headline(ctx, b, w.title, 't-page') + words(ctx, 'div', 'lede', w.lede)),
  announce(ctx, b, w) {
    const more = ctx.edit ? `<span class="announce__link${w.cta.value.trim() ? '' : ' is-blank'}">${words(ctx, 'span', '', w.cta)}</span>` : w.cta.value.trim() ? `<a class="announce__link" href="${esc(linkTarget(ctx, b))}">${esc(w.cta.value)}</a>` : '';
    return wrap(`<div class="announce__in">${words(ctx, 'p', 'announce__text', w.title)}${more}</div>`);
  },
  text: (ctx, b, w) => wrap(`<div class="prose">${words(ctx, 'p', 'kicker', w.kicker)}${headline(ctx, b, w.title, 't-sec')}${words(ctx, 'div', 'body', w.body)}</div>`),
  media(ctx, b, w) {
    const pic = picture(ctx, b.picture, `block.${b.id}.picture`, { cls: 'pic' });
    return wrap(`<div class="${pic ? `duo duo--${b.side}` : ''}"><div>${words(ctx, 'p', 'kicker', w.kicker)}${headline(ctx, b, w.title, 't-sec')}${words(ctx, 'div', 'body', w.body)}<div class="actions">${button(ctx, b, w.cta)}</div></div>${pic}</div>`);
  },
  gallery(ctx, b, w) {
    const pics = b.pictures.map((p, i) => `<figure style="--i:${i}">${picture(ctx, p, `block.${b.id}.pictures.${i}`)}</figure>`).join('');
    const add = ctx.edit && b.pictures.length < 8 ? `<button type="button" class="add-pic" data-pictures="block.${b.id}.pictures">Add pictures</button>` : '';
    return pics || add ? wrap(`${head(ctx, b, w)}<div class="gallery">${pics}${add}</div>`) : '';
  },
  features: (ctx, b, w) => wrap(head(ctx, b, w) + cards(ctx, 'features', (f, row, i) => card(i, words(ctx, 'h3', '', f('title')) + words(ctx, 'div', 'body', f('text'))))),
  about(ctx, b, w) {
    const pic = b.picture ? picture(ctx, b.picture, `block.${b.id}.picture`, { cls: 'pic' }) : '', list = facts(ctx, 'facts');
    const more = ctx.page !== 'about' && ctx.state.pages.about.on ? `<p class="more"><a class="btn btn--ghost" href="${esc(ctx.href('about'))}">More about us</a></p>` : '';
    return wrap(`<div class="${pic || list ? 'duo' : ''}"><div>${head(ctx, b, w)}${words(ctx, 'div', 'body', w.body)}${more}</div>${pic || list ? `<div class="stack">${pic}${list}</div>` : ''}</div>`);
  },
  testimonials: (ctx, b, w) => wrap(head(ctx, b, w) + cards(ctx, 'testimonials', (f, row, i) => card(i, `<blockquote>${words(ctx, 'p', 'quote', f('quote'))}</blockquote>${words(ctx, 'p', 'who', f('who'))}`))),
  contact: (ctx, b, w) => wrap(`${head(ctx, b, w)}<div class="duo duo--top"><div>${facts(ctx, 'contact-list')}</div>${form(ctx, b)}</div>`),
  services: (ctx, b, w) => offers(ctx, b, w, 'services', (f, row, i) => card(i, words(ctx, 'h3', '', f('name')) + words(ctx, 'div', 'body', f('desc')) + words(ctx, 'p', 'price', f('price')))),
  products: (ctx, b, w) => offers(ctx, b, w, 'products', (f, row, i) => card(i,
    (row.picture ? picture(ctx, row.picture, `items.products.${i}.picture`, { cls: 'card-pic' }) : '') + words(ctx, 'p', 'tag', f('tag')) + words(ctx, 'h3', '', f('name')) + words(ctx, 'div', 'body', f('desc')) + words(ctx, 'p', 'price', f('price')))),
  pricing: (ctx, b, w) => wrap(head(ctx, b, w) + cards(ctx, 'services', (f) => `<div class="price-row"><div>${words(ctx, 'h3', '', f('name'))}${words(ctx, 'div', 'body', f('desc'))}</div>${words(ctx, 'p', 'price', f('price')) || '<p class="price">Ask for a quote</p>'}</div>`, { cls: 'price-list' })),
  faq: (ctx, b, w) => wrap(head(ctx, b, w) + cards(ctx, 'faqs', (f) => (ctx.edit
    ? `<div class="qa"><div class="qa-q">${words(ctx, 'span', '', f('q'))}</div>${words(ctx, 'div', 'qa-a', f('a'))}</div>`
    : `<details class="qa"><summary class="qa-q">${esc(f('q').value)}</summary>${words(ctx, 'div', 'qa-a', f('a'))}</details>`), { cls: 'faq' })),
  promo: (ctx, b, w) => wrap(`<div class="promo__in"><div class="promo__copy">${words(ctx, 'p', 'kicker', w.kicker)}${headline(ctx, b, w.title, 't-sec')}${words(ctx, 'div', 'body', w.lede)}</div>${button(ctx, b, w.cta)}</div>`),
  cta(ctx, b, w) {
    const phone = ctx.state.business.phone.trim(), href = linkTarget(ctx, b);
    const call = phone && !href.startsWith('tel:') ? `<a class="btn btn--ghost" href="tel:${esc(digits(phone))}">Call ${esc(phone)}</a>` : '';
    return wrap(`${words(ctx, 'p', 'kicker', w.kicker)}${headline(ctx, b, w.title, 't-sec')}${words(ctx, 'div', 'body', w.lede)}<div class="actions">${button(ctx, b, w.cta)}${call}</div>`);
  },
};
