/* Where a link goes: a page, a pop-up, a phone number, an email or a web
   address. A link that no longer has anywhere to go falls back to contact. */
import { digits, safeUrl } from '../model/text.js';
import { findSection } from '../model/paths.js';

export function linkTarget(ctx, el) {
  const b = ctx.state.business, tel = b.phone.trim() && `tel:${digits(b.phone)}`, mail = b.email.trim() && `mailto:${b.email.trim()}`, { link } = el;
  if (!link) return '';
  if (link === 'url') return safeUrl(el.url);
  if (link === 'top') return '#main';
  if (link === 'phone' && tel) return tel;
  if (link === 'email' && mail) return mail;
  if (link === 'book' && safeUrl(b.booking)) return safeUrl(b.booking);
  if (link === 'pay' && safeUrl(b.payment)) return safeUrl(b.payment);
  if (link.startsWith('pop:')) { const at = findSection(ctx.state, link.slice(4)); if (at?.sec.pop && at.page === ctx.page) return `#${popId(at.sec)}`; }
  if (link.startsWith('page:')) { const id = link.slice(5); if (ctx.state.pages[id]?.on) return ctx.href(id); }
  if (ctx.state.pages.contact.on) return ctx.href('contact');
  return tel || mail || ctx.href('home');
}
export const popId = (sec) => `pop-${sec.id}`;
/* YouTube and Vimeo addresses, turned into their private player address. */
export function videoUrl(v) {
  const url = safeUrl(v), yt = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,20})/.exec(url), vm = /vimeo\.com\/(?:video\/)?(\d{5,12})/.exec(url);
  return yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : vm ? `https://player.vimeo.com/video/${vm[1]}?dnt=1` : '';
}
/* A Google map of a place, and the address that opens it in the maps app. */
export const mapUrl = (place, zoom) => (place.trim() ? `https://maps.google.com/maps?q=${encodeURIComponent(place.trim())}&z=${zoom}&output=embed` : '');
export const mapLink = (place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.trim())}`;
/* Where the message form sends to: a Web3Forms key, or the address of any form
   service that takes JSON, such as Formspree. Nothing set: the email app. */
export function formTarget(v) {
  const raw = String(v || '').trim();
  if (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(raw)) return { to: 'https://api.web3forms.com/submit', key: raw };
  const url = raw && safeUrl(raw);
  return { to: url.startsWith('https:') && /\./.test(new URL(url).hostname) ? url : '', key: '' };
}
