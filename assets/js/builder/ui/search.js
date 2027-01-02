/* Search everything: pieces, sections, effects, themes, pages, settings of
   what is chosen, and things the editor can do. */
import { ELEMENTS } from '../catalog/elements.js';
import { COMBOS } from '../catalog/combos.js';
import { EFFECTS, fitsType, SECTION_ENTERS } from '../catalog/effects/index.js';
import { PALETTES } from '../catalog/palettes.js';
import { PARTS } from '../catalog/parts.js';
import { PROPS } from '../catalog/props.js';
import { SECTIONS } from '../catalog/sections/index.js';
import { STARTERS } from '../catalog/starters.js';
import { THEMES } from '../catalog/themes.js';
import { findIn } from '../model/find.js';
import { pagesOn } from '../model/pages.js';
import { findEl } from '../model/paths.js';
import { esc } from '../model/text.js';
import { mine } from '../store/library.js';
import { createDialog } from './dialog.js';

/* Other words people use for the same thing. */
const ALSO = { glow: 'light neon', magnetic: 'magnet pull attract', confirm: 'loading spinner submit done', drive: 'scroll animation move', move: 'slide animation', fade: 'animation appear', embed: 'youtube vimeo', compare: 'before after', slides: 'carousel gallery slideshow', map: 'google location directions address', book: 'calendar appointment calendly', pay: 'stripe square paypal money buy', popup: 'modal window dialog offer', faq: 'accordion', tabs: 'panels', form: 'contact email', image: 'photo', h1: 'title', story: 'pin sticky scroll' };
export function createSearch({ root, store, session, actions }) {
  const win = createDialog(root, 'search', 'Search'), field = (sel) => win.body.querySelector(sel);
  win.body.innerHTML = '<input type="search" aria-label="Search" placeholder="Try glow, slider, font, footer…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="bx-found" aria-autocomplete="list"><ul id="bx-found" role="listbox" aria-label="Results"></ul>';
  let found = [], at = 0;

  function everything() {
    const s = store.get(), v = session.get(), el = v.ids.length ? findEl(s, v.ids[0])?.el : null, one = (label, group, run, words = '') => ({ label, group, run, words });
    const focus = (bind) => requestAnimationFrame(() => { const f = root.querySelector(`[data-panel] [data-bind="${bind}"]`); f?.closest('details')?.setAttribute('open', ''); f?.scrollIntoView({ block: 'center' }); f?.focus(); });
    const panel = (id, tab) => () => { actions.panel(id); if (tab) session.set(tab); };
    return [
      ...(el ? Object.entries(PROPS[el.type]).map(([k, p]) => one(p.label, `This ${ELEMENTS[el.type].label.toLowerCase()}`, () => { actions.tab('look'); focus(`el.${el.id}.st.${k}`); }, 'setting')) : []),
      ...Object.entries(PARTS).map(([id, p]) => one(p.label, 'Add a piece', () => actions.addPart(id), ALSO[id])),
      ...Object.entries(SECTIONS).map(([id, p]) => one(p.label, 'Add a section', () => actions.addSection(id), `${p.note} ${ALSO[id] || ''}`)),
      ...mine.list().map((p) => one(p.name, 'My pieces', () => actions.addMine(p.id))),
      ...Object.values(EFFECTS).map((e) => one(e.label, el && fitsType(e, el.type) ? `Put on this ${ELEMENTS[el.type].label.toLowerCase()}` : 'Effect', () => { const ok = (el && fitsType(e, el.type)) || (v.sec && (e.group === 'back' || SECTION_ENTERS.includes(e))); if (ok) { actions.tab('effects'); actions.effect(e.id); } else { actions.panel('effects'); actions.arm(e.id); } }, `effect animation ${ALSO[e.id] || ''}`)).map((x) => ({ ...x, near: x.group.startsWith('Put on') })),
      ...COMBOS.filter((c) => el && (!c.for || c.for.includes(el.type))).map((c) => one(c.label, 'Ready-made set', () => actions.combo(c.id), `${c.note} effect`)),
      ...THEMES.map((t) => one(PALETTES[t.id].label, 'Theme', () => actions.theme(t.id), 'colours color look style')),
      ...STARTERS.map((k) => one(k.label, 'Layout', () => actions.starter(k.id), k.note)),
      ...pagesOn(s).map((p) => one(p.label || 'Unnamed', 'Go to page', () => actions.page(p.id))),
      one('Fonts', 'Settings', () => { actions.panel('style'); requestAnimationFrame(() => root.querySelector('[data-key="fonts"]')?.scrollIntoView()); }, 'typeface text letters'), one('Site colours', 'Settings', () => { actions.panel('style'); requestAnimationFrame(() => root.querySelector('[data-key="colours"]')?.scrollIntoView()); }, 'colors background'), one('Theme from your logo', 'Do', () => actions.logoTheme(), 'colors brand picture'),
      one('Menu', 'Settings', panel('pages', { pagesTab: 'menu' }), 'navigation header links button'), one('Footer', 'Settings', panel('pages', { pagesTab: 'footer' }), 'social facebook instagram bottom'), one('Google and sharing', 'Settings', panel('pages', { pagesTab: 'pages' }), 'seo title description preview facebook picture'),
      one('Logo', 'Settings', () => { actions.panel('business'); focus('business.logo'); }, 'brand'), one('Booking and payment links', 'Settings', () => { actions.panel('business'); focus('business.booking'); }, ALSO.book + ALSO.pay), one('Where messages go', 'Settings', () => { actions.panel('business'); focus('business.formTo'); }, 'form email contact web3forms formspree'), one('Phone and email', 'Settings', () => { actions.panel('business'); focus('business.phone'); }, 'contact hours address'),
      one('Add a page', 'Do', () => { actions.panel('pages'); actions.addPage(); }, 'new'), one('My pictures', 'Do', () => actions.library(), 'photos images library upload'), one('Save a version', 'Do', () => { actions.panel('versions'); actions.keepVersion(); }, 'backup history'), one('Saved versions', 'Do', panel('versions'), 'history restore go back'), one('Timeline', 'Do', () => actions.line(), 'animation order timing delay'), one('Guided start', 'Do', () => actions.guide(), 'questions wizard begin'), one('Show me round', 'Do', () => actions.tour(), 'help tour tutorial'), one('Speed', 'Do', panel('finish'), 'performance slow heavy'), one('Download the website', 'Do', panel('finish'), 'export zip html publish'), one('Ask for an estimate', 'Do', panel('finish'), 'price quote send'), one('Preview', 'Do', () => actions.mode('preview'), 'see test try'), one('Phone view', 'Do', () => actions.device('phone'), 'mobile responsive'), one('Undo', 'Do', () => actions.undo()), one('Start over', 'Do', panel('finish'), 'reset clear new'),
    ];
  }
  const list = field('ul'), input = field('input');
  function draw() {
    const typed = input.value.trim();
    found = typed ? findIn(everything(), typed) : []; at = Math.min(at, Math.max(0, found.length - 1));
    list.innerHTML = found.map((x, i) => `<li role="option" id="bx-f${i}" data-i="${i}" aria-selected="${i === at}"><b>${esc(x.label)}</b><small>${esc(x.group)}</small></li>`).join('') || (typed ? `<li class="bx-note">Nothing called “${esc(typed)}”. Try another word.</li>` : '');
    input.setAttribute('aria-activedescendant', found.length ? `bx-f${at}` : ''); list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }
  const go = (i) => { const x = found[i]; if (!x) return; win.close(); if (session.get().mode !== 'edit' && x.label !== 'Preview') session.set({ mode: 'edit' }); x.run(); };
  input.addEventListener('input', () => { at = 0; draw(); });
  input.addEventListener('keydown', (e) => { const by = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (by && found.length) { e.preventDefault(); at = (at + by + found.length) % found.length; draw(); } if (e.key === 'Escape') { e.preventDefault(); win.close(); } if (e.key === 'Enter') { e.preventDefault(); go(at); } });
  list.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) go(Number(li.dataset.i)); });
  return { open() { input.value = ''; at = 0; draw(); win.open(); input.focus(); } };
}
