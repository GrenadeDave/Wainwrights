/* Where a link goes: a page, a phone number, an email or a web address. */
import { digits, safeUrl } from '../model/text.js';

export function linkTarget(ctx, el) {
  const b = ctx.state.business, tel = b.phone.trim() && `tel:${digits(b.phone)}`, mail = b.email.trim() && `mailto:${b.email.trim()}`, { link } = el;
  if (!link) return '';
  if (link === 'url') return safeUrl(el.url);
  if (link === 'top') return '#main';
  if (link === 'phone' && tel) return tel;
  if (link === 'email' && mail) return mail;
  if (link.startsWith('page:')) { const id = link.slice(5); if (ctx.state.pages[id].on) return ctx.href(id); }
  if (ctx.state.pages.contact.on) return ctx.href('contact');
  return tel || mail || ctx.href('home');
}
/* YouTube and Vimeo addresses, turned into their private player address. */
export function videoUrl(v) {
  const url = safeUrl(v), yt = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,20})/.exec(url), vm = /vimeo\.com\/(?:video\/)?(\d{5,12})/.exec(url);
  return yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : vm ? `https://player.vimeo.com/video/${vm[1]}?dnt=1` : '';
}
