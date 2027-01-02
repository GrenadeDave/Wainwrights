/* What each kind of element looks like inside its frame. Each returns the
   "skin": one tag, with any layers its effects add. */
import { iconSvg } from '../catalog/icons.js';
import { digits, esc, isEmail, paragraphs } from '../model/text.js';
import { lines, plain, runsHtml } from '../model/runs.js';
import { paint } from '../model/paint.js';
import { linkTarget, videoUrl } from './links.js';
import { buttonLook, css, frameLook, inkOf, photoLook, roundOf, shapeLook, textClass, textLook, tintLook } from './looks.js';

/* Typing on the page needs an address on the words. Downloads never carry it. */
const typed = (ctx, path, label) => (ctx.edit ? ` data-edit="${path}" data-ph="${esc(label)}"` : '');
/* A linked element is an <a>; in the editor it must not lead anywhere. */
function tag(ctx, el, usual, cls, look, inner, more = '') {
  const to = ctx.edit ? '' : linkTarget(ctx, el), out = /^https?:/.test(to) ? ' rel="noopener"' : '';
  return to ? `<a class="skin ${cls}" href="${esc(to)}"${out} style="${look}"${more}>${inner}</a>` : `<${usual} class="skin ${cls}" style="${look}"${more}>${inner}</${usual}>`;
}

export const DRAW = {
  text(ctx, sec, el) {
    const { st } = el, role = st.role === 'h1' && ctx.h1 !== el.id ? 'h2' : st.role, words = typed(ctx, `el.${el.id}.text`, 'Write here'), html = (r) => runsHtml(r, (v) => paint(ctx.theme, v), ctx.edit);
    if (!ctx.edit && !plain(el.text).trim()) return '';
    const inner = st.list ? lines(el.text).filter((l) => l.length || ctx.edit).map((l) => `<li>${html(l) || '<br>'}</li>`).join('') : html(el.text), to = ctx.edit ? '' : linkTarget(ctx, el);
    const name = st.list ? (st.list === 'numbers' ? 'ol' : 'ul') : role;
    return `<${name} class="skin ${textClass(st)}${st.list ? ` li-${st.list}` : ''}" style="${textLook(ctx, sec, el)}"${words}${st.list ? ' role="list"' : ''}>${to ? `<a href="${esc(to)}">${inner}</a>` : inner}</${name}>`;
  },
  button(ctx, sec, el, layers) {
    const { st } = el, pic = st.icon ? iconSvg(st.icon, 2) : '', words = `<span class="lw"${typed(ctx, `el.${el.id}.label`, 'Button words')}>${esc(el.label)}</span>`;
    return tag(ctx, el, 'span', 'btn', buttonLook(ctx, sec, el), `${layers}<span class="lb">${st.iconside === 'left' ? pic + words : words + pic}</span>`);
  },
  image(ctx, sec, el, layers) {
    const file = el.pic && ctx.picture(el.pic.id), round = el.st.mask === 'circle' ? ' m-circle' : '';
    if (!file) return ctx.edit ? `<div class="skin pic${round} is-empty" style="${frameLook(ctx, el)}">${layers}<span>${el.pic ? 'Picture missing' : 'Double-click to add a picture'}</span></div>` : '';
    return tag(ctx, el, 'div', `pic${round}`, frameLook(ctx, el), `<img src="${esc(file.src)}" alt="${esc(el.pic.alt)}" width="${file.w}" height="${file.h}" style="${photoLook(el)}" draggable="false"${ctx.edit || ctx.eager?.(el) ? '' : ' loading="lazy"'}>${el.st.tint ? `<i class="fxl" style="${tintLook(ctx, el.st)}"></i>` : ''}${layers}`);
  },
  shape: (ctx, sec, el, layers) => tag(ctx, el, 'div', `shp s-${el.st.shape}`, shapeLook(ctx, el), layers),
  icon: (ctx, sec, el) => tag(ctx, el, 'div', 'ico', `color:${inkOf(ctx, sec, el, el.st.color, 'ink')}`, iconSvg(el.st.icon, el.st.stroke)),
  form(ctx, sec, el) {
    const email = ctx.state.business.email.trim(), ready = isEmail(email), id = el.id, off = ctx.edit ? ' tabindex="-1"' : '';
    if (!ready && !ctx.edit) return '';
    const field = (key, label, input) => `<div class="field"><label for="${id}-${key}">${label}</label>${input(`id="${id}-${key}" name="${key}" required${off}`)}</div>`;
    const look = css({ '--r': roundOf(ctx, el.st), color: el.st.panel ? ctx.theme.ink : inkOf(ctx, sec, el, '', 'ink') });
    return `<form class="skin frm${el.st.panel ? ' is-card' : ''}" style="${look}" data-contact-form data-email="${esc(email)}">${ready ? '' : '<p class="hint">Add your email under Business and this form will work.</p>'}
      ${field('name', 'Your name', (a) => `<input ${a} type="text" maxlength="80" autocomplete="name">`)}${field('email', 'Your email', (a) => `<input ${a} type="email" maxlength="160" autocomplete="email">`)}${field('message', 'Message', (a) => `<textarea ${a} rows="5" maxlength="1500"></textarea>`)}
      <button class="btn" type="submit"${off}>${esc(el.st.button || 'Send message')}</button><p class="note">This opens your own email app with the message written.</p></form>`;
  },
  faq(ctx, sec, el) {
    const one = (r, i) => (ctx.edit ? `<div class="qa is-open"><div class="q"${typed(ctx, `el.${el.id}.items.${i}.q`, 'Question')}>${esc(r.q)}</div><div class="a-"${typed(ctx, `el.${el.id}.items.${i}.a`, 'Answer')} data-multi>${esc(r.a)}</div></div>` : r.q.trim() ? `<details class="qa"><summary class="q">${esc(r.q)}</summary><div class="a-">${paragraphs(r.a)}</div></details>` : '');
    return `<div class="skin faq l-${el.st.look}" style="--r:${roundOf(ctx, el.st)};color:${el.st.look === 'cards' ? ctx.theme.ink : inkOf(ctx, sec, el, '', 'ink')}">${el.items.map(one).join('')}</div>`;
  },
  details(ctx, sec, el) {
    const b = ctx.state.business, rows = [['Phone', b.phone, `tel:${digits(b.phone)}`], ['Email', b.email, `mailto:${b.email.trim()}`], ['Address', b.address], ['Hours', b.hours]].filter(([, v]) => v.trim());
    if (!rows.length) return ctx.edit ? '<div class="skin hint">Your phone, email, address and hours show here once you add them under Business.</div>' : '';
    return `<ul class="skin dts l-${el.st.look}" role="list" style="font-size:${el.st.size}px;color:${inkOf(ctx, sec, el, el.st.color, 'ink')}">${rows.map(([k, v, to]) => `<li><b>${k}</b>${to && !ctx.edit ? `<a href="${esc(to)}">${esc(v)}</a>` : `<span>${esc(v)}</span>`}</li>`).join('')}</ul>`;
  },
  embed(ctx, sec, el) {
    const src = videoUrl(el.video), look = `border-radius:${roundOf(ctx, el.st)}`;
    if (ctx.edit || !src) return ctx.edit ? `<div class="skin pic is-empty" style="${look}"><span>${src ? 'Your video plays here' : 'Paste a YouTube or Vimeo address in the panel'}</span></div>` : '';
    return `<iframe class="skin vid" style="${look}" src="${esc(src)}" title="Video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  },
};
