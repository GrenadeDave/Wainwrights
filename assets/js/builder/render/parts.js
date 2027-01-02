/* The small pieces every block is drawn from. In the editor the same pieces
   carry an address (data-edit), which is what makes the words on the page
   typeable. Downloads never carry it. */
import { digits, esc, paragraphs, safeUrl } from '../model/text.js';

/* words: { value, path, multi, label } from model/words.js */
export function words(ctx, tag, cls, w) {
  if (!w) return '';
  const c = cls ? ` class="${cls}"` : '';
  if (ctx.edit) {
    const t = w.multi ? 'div' : tag;
    return `<${t}${c} data-edit="${esc(w.path)}"${w.multi ? ' data-multi' : ''} data-ph="${esc(w.label)}" role="textbox" aria-label="${esc(w.label)}" contenteditable="${ctx.editable}" spellcheck="true">${esc(w.value)}</${t}>`;
  }
  if (!String(w.value).trim()) return '';
  return w.multi ? `<div${c}>${paragraphs(w.value)}</div>` : `<${tag}${c}>${esc(w.value)}</${tag}>`;
}
export const itemWords = (list, index, field, row) => ({ value: row[field.key], path: `items.${list}.${index}.${field.key}`, multi: field.multi, label: field.label });

/* One h1 to a page: the hero or page title if there is one. */
export function headline(ctx, block, w, cls) {
  return words(ctx, ctx.h1 === block.id ? 'h1' : 'h2', cls, w);
}
export function head(ctx, block, w) {
  const inner = words(ctx, 'p', 'kicker', w.kicker) + headline(ctx, block, w.title, 't-sec') + words(ctx, 'div', 'sec-lede', w.lede);
  return inner && `<div class="sec-head">${inner}</div>`;
}

export function linkTarget(ctx, block) {
  const b = ctx.state.business, tel = b.phone.trim() && `tel:${digits(b.phone)}`, mail = b.email.trim() && `mailto:${b.email.trim()}`;
  const link = block.link || 'auto';
  if (link === 'url') return safeUrl(block.url) || '#';
  if (link === 'phone' && tel) return tel;
  if (link === 'email' && mail) return mail;
  if (link.startsWith('page:')) { const id = link.slice(5); if (ctx.state.pages[id].on) return ctx.href(id); }
  if (ctx.state.pages.contact.on) return ctx.href('contact');
  return ctx.state.layouts.home.some((x) => x.type === 'contact') ? ctx.homeAnchor('contact') : tel || mail || ctx.href('home');
}
export function button(ctx, block, w, cls = 'btn', href = null) {
  if (!w || (!ctx.edit && !w.value.trim())) return '';
  if (ctx.edit) return `<span class="${cls}${w.value.trim() ? '' : ' is-blank'}">${words(ctx, 'span', '', w)}</span>`;
  return `<a class="${cls}" href="${esc(href || linkTarget(ctx, block))}">${esc(w.value)}</a>`;
}

export function picture(ctx, pic, path, { cls = '', eager = false } = {}) {
  const file = pic && ctx.picture(pic.id);
  if (file) return `<img${cls ? ` class="${cls}"` : ''} src="${esc(file.src)}" alt="${esc(pic.alt)}" width="${file.w}" height="${file.h}"${ctx.edit ? ` data-picture="${esc(path)}"` : eager ? '' : ' loading="lazy"'}>`;
  return ctx.edit ? `<button type="button" class="add-pic ${cls}" data-picture="${esc(path)}">${pic ? 'Picture missing. Choose it again' : 'Add a picture'}</button>` : '';
}
