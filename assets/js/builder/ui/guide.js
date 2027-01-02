/* The guided start: a few questions, a picture of the site that follows the
   answers, and then the real thing to edit. */
import { PAGES } from '../catalog/pages.js';
import { THEMES } from '../catalog/themes.js';
import { TRADES, tradeOf } from '../catalog/trades.js';
import { buildFrom } from '../model/guided.js';
import { normalize } from '../model/normalize.js';
import { clone, freshState } from '../model/state.js';
import { esc } from '../model/text.js';
import { getPicture } from '../store/images.js';
import { createDialog } from './dialog.js';
import { icon } from './icons.js';
import { looksOf, lookTile } from './logo-theme.js';
import { miniPage } from './mini-page.js';
import { morph } from './morph.js';
import { themeTile } from './panels/style.js';

const STEPS = ['Your work', 'Reaching you', 'Your look'], LIKED = ['ember', 'midnight', 'mono', 'glass', 'nature', 'ocean', 'sunrise', 'marble'];
export function createGuide({ root, store, session, actions, library, say, keptBefore, onDone }) {
  const win = createDialog(root, 'guide', 'Let’s start your website');
  let step = 0, a = null, looks = [], timer = 0;
  const opts = PAGES.filter((p) => !p.fixed);
  const field = (k, label, type, more = '') => `<label class="bx-field" data-key="${k}"><span>${label}</span><input type="${type}" name="${k}" value="${esc(a[k])}" ${more}></label>`;
  const parts = [
    () => `${field('name', 'Name of the business', 'text', 'maxlength="80" autocomplete="organization" placeholder="Pine Mountain Dog Walks"')}<fieldset class="bx-choice" data-key="trade"><legend>What kind of work is it?</legend><div>${TRADES.map((t) => `<label><input type="radio" name="trade" value="${t.id}"${a.trade === t.id ? ' checked' : ''}><span>${t.label}</span></label>`).join('')}</div></fieldset>`,
    () => `${field('area', 'Town or area', 'text', 'maxlength="140" placeholder="Groveland, CA"')}${field('phone', 'Phone', 'tel', 'maxlength="40" autocomplete="tel" placeholder="(209) 555-0123"')}${field('email', 'Email', 'email', 'maxlength="160" autocomplete="email" placeholder="you@example.com"')}<fieldset class="bx-choice" data-key="pages"><legend>Pages besides Home</legend><div>${opts.map((p) => `<label><input type="checkbox" name="pages" value="${p.id}"${a.pages.includes(p.id) ? ' checked' : ''}><span>${p.label}</span></label>`).join('')}</div></fieldset>`,
    () => { const pic = a.logo && getPicture(a.logo), list = [...new Set([tradeOf(a.trade).theme, ...LIKED])].slice(0, 8).map((id) => THEMES.find((t) => t.id === id)); return `<div class="bx-pic-row" data-key="logo">${pic ? `<img src="${pic.url}" alt="Your logo" style="object-fit:contain">` : ''}<div><button type="button" class="bx-btn" data-logo>${icon('plus')}${pic ? 'Another logo' : 'Add your logo'}</button></div></div>${looks.length ? `<h3>From your logo</h3><div class="bx-themes is-three">${looks.map((l, i) => lookTile(l, i, a.look === l)).join('')}</div>` : ''}<h3>${looks.length ? 'Or a ready-made theme' : 'Pick a theme'}</h3><div class="bx-themes">${list.map((t) => themeTile(t, !a.look && a.theme === t.id)).join('')}</div><p class="bx-note" style="margin-top:14px">Change it any time. There are ${THEMES.length} themes, and you can mix your own colours.</p>`; },
  ];
  const made = () => { const d = freshState(); buildFrom(d, a); return normalize(d); };
  function draw() {
    const last = step === STEPS.length - 1;
    morph(win.body, `<div class="bx-start"><form class="bx-start-ask"><ol class="bx-steps">${STEPS.map((n, i) => `<li${i === step ? ' aria-current="step"' : ''}${i < step ? ' class="is-done"' : ''}>${n}</li>`).join('')}</ol><div data-key="step${step}">${parts[step]()}</div><div class="bx-dialog-foot">${step ? '<button type="button" class="bx-btn" data-back>Back</button>' : '<button type="button" class="bx-btn" data-skip>Start without this</button>'}<button type="submit" class="bx-btn is-main">${last ? 'Make my website' : 'Next'}</button></div></form><div class="bx-start-view" data-key="view" aria-hidden="true"><div data-mini data-key="mini"></div></div></div>`, document.activeElement);
    clearTimeout(timer);
    timer = setTimeout(() => { const spot = win.body.querySelector('[data-mini]'); if (spot?.clientWidth) miniPage(spot, made()); }, 60);
  }
  win.body.addEventListener('input', (e) => {
    const { name, value, checked } = e.target;
    if (name === 'pages') a.pages = opts.map((p) => p.id).filter((id) => (id === value ? checked : a.pages.includes(id)));
    else if (name === 'trade') { a.trade = value; const t = tradeOf(value); if (!a.look) a.theme = t.theme; a.pages = opts.map((p) => p.id).filter((id) => (id === 'products' ? t.home.includes('products') : a.pages.includes(id))); } else if (name) a[name] = value;
    draw();
  });
  win.body.addEventListener('submit', (e) => { e.preventDefault(); if (step < STEPS.length - 1) { step += 1; draw(); win.body.querySelector('input')?.focus(); } else finish(); });
  win.body.addEventListener('click', (e) => {
    const at = (s) => e.target.closest(s);
    if (at('[data-back]')) { step -= 1; draw(); }
    if (at('[data-skip]')) win.close();
    if (at('[data-look]')) { a.theme = at('[data-look]').dataset.look; a.look = null; draw(); }
    if (at('[data-made]')) { a.look = looks[Number(at('[data-made]').dataset.made)]; draw(); }
    if (at('[data-logo]')) library.choose(async ([id]) => { if (!id) return; a.logo = id; try { looks = await looksOf(id); [a.look] = looks; } catch { looks = []; } draw(); }, { title: 'Choose your logo' });
  });
  function finish() {
    if (store.canUndo() || keptBefore) actions.safety('the guided start');
    store.change('the guided start', (d) => { const keep = clone(d.style); buildFrom(d, a); if (!a.theme) d.style = keep; });
    session.set({ page: 'home', ids: [], sec: null, typing: null, panel: 'add', mode: 'edit' });
    win.close();
    say('Your site is ready to edit. Change any words that are not true for you.');
  }
  return {
    open() {
      const b = store.get().business;
      step = 0; looks = []; a = { trade: b.trade || 'handyman', name: b.name, area: b.address, phone: b.phone, email: b.email, logo: b.logo?.id || '', look: null, theme: tradeOf(b.trade || 'handyman').theme, pages: opts.filter((p) => store.get().pages[p.id].on).map((p) => p.id) };
      draw(); win.open(() => onDone?.()); win.body.querySelector('input')?.focus();
    },
  };
}
