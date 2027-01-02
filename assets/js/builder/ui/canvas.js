/* Draws the customer's page inside its own sealed area (a shadow root), at the
   width of the chosen device, and keeps the effects running. */
import { getPicture } from '../store/images.js';
import { FACES } from '../catalog/fonts.js';
import { EFFECTS } from '../catalog/effects/index.js';
import { editorContext } from '../render/context.js';
import { fxEngine } from '../render/fx-engine.js';
import { pageHtml, siteTag } from '../render/page.js';
import { siteCss } from '../render/css/index.js';
import { CANVAS_CSS } from './canvas-css.js';
import { putTheme } from '../model/look.js';
import { clone } from '../model/state.js';
import { findEl, findSection } from '../model/paths.js';
import { morph } from './morph.js';

const WIDTH = { computer: 1280, tablet: 820, phone: 390 };
const RUNS = Object.fromEntries(Object.values(EFFECTS).filter((e) => e.run).map((e) => [e.id, e.run]));
const PLAIN = (() => { const d = document.createElement('div'); d.setAttribute('contenteditable', 'plaintext-only'); return d.contentEditable === 'plaintext-only' ? 'plaintext-only' : 'true'; })();
export const findPicture = (id) => { const p = getPicture(id); return p && { src: p.url, w: p.w, h: p.h }; };

export function createCanvas({ root, store, session }) {
  const stage = root.querySelector('[data-stage]'), host = root.querySelector('[data-page-view]');
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = '<style></style><div class="site js"></div>';
  const [css, site] = shadow.children, watchers = new Set(), editing = () => session.get().mode === 'edit';
  let menuOpen = false, busy = false, trying = false, engine = null, engineMode = '', trial = null, zoom = 1;
  /* Fonts only load for the whole document, never from inside a shadow root. */
  const at = new URL('../../../fonts/', import.meta.url);
  for (const f of Object.values(FACES)) if (f.file) document.fonts.add(new FontFace(f.family, `url(${new URL(f.file, at)})`, { weight: f.weight }));
  try { CSS.registerProperty({ name: '--fx-a', syntax: '<angle>', inherits: false, initialValue: '0deg' }); } catch { /* already there */ }

  function fit() {
    const { device } = session.get(), room = stage.clientWidth - 24, width = device === 'computer' ? Math.max(room, WIDTH.computer) : WIDTH[device];
    zoom = Math.min(1, room / width);
    host.style.width = `${width}px`; host.style.zoom = zoom; host.style.height = `${(stage.clientHeight - 24) / zoom}px`;
    watchers.forEach((fn) => fn());
  }
  /* A design with one more effect on the chosen things, to try it on. */
  function tried() {
    const s = store.get();
    if (!trial) return s;
    const d = clone(s);
    if (trial.look) { putTheme(d, trial.look); return d; }
    for (const id of trial.ids) { const at = findEl(d, id); if (at) at.el.fx = [...at.el.fx.filter((p) => p.id !== trial.fx.id && !(EFFECTS[p.id].group === 'enter' && EFFECTS[trial.fx.id].group === 'enter')), trial.fx]; }
    if (trial.sec) { const at = findSection(d, trial.sec); if (at) at.sec.back = trial.fx; }
    return d;
  }
  function draw({ jump = false, redraw = false } = {}) {
    const s = tried(), v = session.get(), edit = editing(), ctx = editorContext(s, v.page, findPicture, { edit });
    let sheet = siteCss(s, ctx.theme, undefined, true) + CANVAS_CSS;
    sheet = sheet.replace(/(\.fx-\w+):hover/g, '$1:is(:hover,.is-demo)');
    if (css.textContent !== sheet) css.textContent = sheet;
    const tag = document.createElement('template');
    tag.innerHTML = `<div class="site js${edit ? ' is-edit' : ''}${busy ? ' is-busy' : ''}${v.grid ? ' has-grid' : ''}" ${siteTag(s)}></div>`;
    for (const { name, value } of tag.content.firstChild.attributes) if (site.getAttribute(name) !== value) site.setAttribute(name, value);
    const mode = edit ? 'edit' : 'preview';
    if (engineMode !== mode || jump) { engine?.stop(); engine = fxEngine(site, RUNS, { scroller: host, edit, enter: !edit, stay: true, held: () => busy || Boolean(session.get().typing), off: () => edit && !trying }); engineMode = mode; }
    const html = pageHtml(ctx), typed = `data-edit="${v.typing}"`;
    morph(site, v.typing ? html.replace(typed, `${typed} contenteditable="${PLAIN}" role="textbox" spellcheck="true"`) : html, jump || redraw ? null : shadow.activeElement);
    if (edit) {
      for (const el of site.querySelectorAll('[data-el]')) { const at = findEl(s, el.dataset.el)?.el; el.classList.toggle('is-sel', v.ids.includes(el.dataset.el)); el.classList.toggle('is-lock', Boolean(at?.lock)); el.classList.toggle('is-typing', Boolean(v.typing?.startsWith(`el.${el.dataset.el}.`))); }
      for (const el of site.querySelectorAll('[data-sec]')) el.classList.toggle('is-on', el.dataset.sec === v.sec);
    }
    setMenu(menuOpen);
    engine.sync();
    watchers.forEach((fn) => fn());
  }
  function setMenu(open) {
    menuOpen = open;
    site.querySelector('[data-nav]')?.classList.toggle('is-open', open);
    site.querySelector('[data-nav-toggle]')?.setAttribute('aria-expanded', String(open));
  }
  const elOf = (id) => site.querySelector(`[data-el="${id}"]`), secOf = (id) => site.querySelector(`[data-sec="${id}"]`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(el) {
    if (!el) return;
    const a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
/* Only the page view scrolls, never the page around it. */
    if (a.top < b.top + 50 || a.bottom > b.bottom - 30) host.scrollTo({ top: host.scrollTop + (a.height > b.height - 90 ? a.top - b.top - 64 * zoom : a.top + a.height / 2 - b.top - b.height / 2) / zoom, behavior: calm ? 'auto' : 'smooth' });
  }
  /* Show what an effect does, once. */
  let quiet = 0, still = () => {};
  /* Hover effects are shown by an imaginary pointer that circles the thing. */
  function hover(ids, ms) {
    still();
    const els = ids.map(elOf).filter(Boolean), t0 = performance.now();
    let raf = 0;
    const turn = (now) => {
      const a = (now - t0) / 420;
      for (const el of els) { el.classList.add('is-demo'); const r = el.getBoundingClientRect(), to = { clientX: r.left + r.width * (0.5 + 0.42 * Math.sin(a)), clientY: r.top + r.height * (0.5 + 0.38 * Math.sin(a * 1.7)) }; el.dispatchEvent(new PointerEvent('pointermove', { ...to, pointerType: 'mouse' })); dispatchEvent(new PointerEvent('pointermove', { ...to, pointerType: 'mouse' })); }
      if (now - t0 < ms) raf = requestAnimationFrame(turn); else still();
    };
    still = () => { cancelAnimationFrame(raf); for (const el of els) { el.classList.remove('is-demo'); el.dispatchEvent(new PointerEvent('pointerleave')); } dispatchEvent(new PointerEvent('pointermove', { clientX: -9999, clientY: -9999 })); still = () => {}; };
    raf = requestAnimationFrame(turn);
  }
  function play(ids, fxId) {
    const e = EFFECTS[fxId];
    clearTimeout(quiet); still();
    if (e.group === 'hover') { hover(ids, 2600); return; }
    for (const id of ids) {
      const el = elOf(id);
      if (!el) continue;
      if (e.group === 'enter') engine.play(el);
      else if (e.group === 'click') { trying = true; el.querySelector('.skin').click(); trying = false; if (fxId === 'press') el.animate([{ scale: 1 }, { scale: 0.94 }, { scale: 1 }], 260); } else if (fxId === 'ticker') { const stop = engine.run(el, 'ticker'); setTimeout(stop, 5000); }
    }
    if (e.group === 'enter') quiet = setTimeout(() => { for (const id of ids) { const el = elOf(id); if (el) { engine.stop(el); el.classList.remove('is-in'); } } draw({ redraw: true }); }, 4500);
  }

  site.addEventListener('click', (e) => {
    const at = (sel) => e.target.closest?.(sel), link = at('a');
    if (link) {
      const href = link.getAttribute('href') || '';
      if (!e.defaultPrevented || href.startsWith('#')) e.preventDefault();
      if (editing() && link.closest('.brand')) return;
      if (href.startsWith('#page:')) { setMenu(false); session.set({ page: href.slice(6), ids: [], sec: null, typing: null }); } else if (/^#./.test(href)) { const to = site.querySelector(href); if (to) host.scrollTo({ top: host.scrollTop + (to.getBoundingClientRect().top - host.getBoundingClientRect().top) / zoom - 64, behavior: calm ? 'auto' : 'smooth' }); setMenu(false); }
    }
    if (at('[data-nav-toggle]')) setMenu(!menuOpen);
  });
  site.addEventListener('submit', (e) => e.preventDefault());
  host.addEventListener('scroll', () => watchers.forEach((fn) => fn()), { passive: true });
  new ResizeObserver(fit).observe(stage);

  return {
    draw, fit, show, play, elOf, secOf, host, site, shadow, zoom: () => zoom,
    setBusy(on) { busy = on; site.classList.toggle('is-busy', on); },
    tryOn(next) { if (!next && !trial) return; still(); trial = next; draw(); if (next?.ids?.length && ['enter', 'click', 'hover'].includes(EFFECTS[next.fx.id].group)) play(next.ids, next.fx.id); },
    replay: () => { engine?.stop(); engineMode = ''; draw(); host.scrollTop = 0; },
    toTop: () => { host.scrollTop = 0; setMenu(false); },
    /* The section in the middle of the screen. */
    middle: () => { const h = host.getBoundingClientRect(), y = h.top + h.height / 2; return [...site.querySelectorAll('[data-sec]')].map((el) => { const r = el.getBoundingClientRect(); return [el.dataset.sec, r.top > y ? r.top - y : r.bottom < y ? y - r.bottom : 0]; }).sort((a, b) => a[1] - b[1])[0]?.[0] || null; },
    moved: () => watchers.forEach((fn) => fn()),
    onMove: (fn) => watchers.add(fn),
  };
}
