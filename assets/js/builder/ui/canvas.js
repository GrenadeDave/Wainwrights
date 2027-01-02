/* Draws the customer's page inside its own sealed area (a shadow root), at the
   width of the chosen device, and passes clicks on to the actions. */
import { getPicture } from '../store/images.js';
import { editorContext } from '../render/context.js';
import { pageHtml, siteTag } from '../render/page.js';
import { siteCss } from '../render/css/index.js';
import { CANVAS_CSS } from './canvas-css.js';
import { BLOCKS } from '../catalog/blocks.js';
import { findBlock } from '../model/paths.js';
import { morph } from './morph.js';

const WIDTH = { computer: 1100, tablet: 768, phone: 390 };
const plainOnly = (() => { const d = document.createElement('div'); d.setAttribute('contenteditable', 'plaintext-only'); return d.contentEditable === 'plaintext-only'; })();

export function createCanvas({ root, store, session, actions, pictures }) {
  const stage = root.querySelector('[data-stage]'), host = root.querySelector('[data-page-view]');
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = '<style></style><div class="site js"></div>';
  const [css, site] = shadow.children, watchers = new Set();
  const find = (id) => { const p = getPicture(id); return p && { src: p.url, w: p.w, h: p.h }; };
  const editing = () => session.get().mode === 'edit';
  let menuOpen = false, lastMotion = '', timer = 0, seen = null;

  function fit() {
    const { device } = session.get(), room = stage.clientWidth - 24, width = device === 'computer' ? Math.max(room, WIDTH.computer) : WIDTH[device];
    const zoom = Math.min(1, room / width);
    host.style.width = `${width}px`;
    host.style.zoom = zoom;
    host.style.height = `${(stage.clientHeight - 24) / zoom}px`;
    watchers.forEach((fn) => fn());
  }

  function draw({ jump = false } = {}) {
    const s = store.get(), v = session.get(), edit = editing();
    const ctx = editorContext(s, v.page, find, { edit, editable: plainOnly ? 'plaintext-only' : 'true' });
    const sheet = siteCss(s, ctx.theme) + CANVAS_CSS;
    if (css.textContent !== sheet) css.textContent = sheet;
    const tag = document.createElement('template');
    tag.innerHTML = `<div class="site js${edit ? ' is-edit' : ''}" ${siteTag(s)}></div>`;
    for (const { name, value } of tag.content.firstChild.attributes) site.setAttribute(name, value);
    morph(site, pageHtml(ctx), jump ? null : shadow.activeElement);
    for (const el of site.querySelectorAll('[data-block]')) {
      const on = el.dataset.block === v.selected, name = BLOCKS[findBlock(s, el.dataset.block).block.type].label;
      el.classList.toggle('is-sel', on);
      el.tabIndex = 0;
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', `${name} block${on ? ', selected' : ''}`);
    }
    setMenu(menuOpen);
    if (!edit) reveal(); else if (lastMotion && lastMotion !== s.style.motion + s.style.reveal) replay();
    lastMotion = s.style.motion + s.style.reveal;
    watchers.forEach((fn) => fn());
  }

  function setMenu(open) {
    menuOpen = open;
    site.querySelector('[data-nav]')?.classList.toggle('is-open', open);
    site.querySelector('[data-nav-toggle]')?.setAttribute('aria-expanded', String(open));
  }
  function reveal() {
    seen?.disconnect();
    seen = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) x.target.classList.add('is-in'); }), { root: host });
    site.querySelectorAll('.reveal').forEach((el) => seen.observe(el));
  }
  /* Play the movement once, so a change to it can be seen while editing. */
  function replay() {
    const bands = site.querySelectorAll('.band');
    bands.forEach((el) => { el.classList.remove('reveal', 'is-in'); void el.offsetWidth; el.classList.add('reveal', 'is-in'); });
    clearTimeout(timer);
    timer = setTimeout(() => { if (editing()) bands.forEach((el) => el.classList.remove('reveal', 'is-in')); }, 1500);
  }

  const blockEl = (id) => site.querySelector(`[data-block="${id}"]`);
  function show(id) {
    const el = blockEl(id);
    if (!el) return;
    const a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
    if (a.top < b.top + 60 || a.top > b.bottom - 120) el.scrollIntoView({ block: a.height > b.height ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  site.addEventListener('click', (e) => {
    const at = (sel) => e.target.closest(sel), link = at('a');
    if (link) {
      e.preventDefault();
      const href = link.getAttribute('href');
      if (href.startsWith('#page:')) {
        if (editing() && link.closest('.brand')) return;
        setMenu(false); actions.page(href.slice(6)); return;
      }
      if (href.startsWith('#')) { site.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }); setMenu(false); }
      if (!editing() || !at('[data-block]')) return;
    }
    if (at('[data-nav-toggle]')) { setMenu(!menuOpen); return; }
    if (!editing()) return;
    const gap = at('[data-gap]'), pic = at('[data-picture]'), many = at('[data-pictures]');
    if (gap) { actions.addHere(gap.dataset.gap, gap.dataset.span); return; }
    if (many) { pictures.choose(many.dataset.pictures, { many: true }); return; }
    if (pic) { pictures.choose(pic.dataset.picture); return; }
    if (!at('[data-block]')) { if (at('.site-head, .site-foot') && !at('[data-edit]')) actions.panel('business'); else if (!at('[data-edit]')) actions.select(null); }
  });
  /* Choosing a block shows its empty lines, which can nudge the page. So a press
     waits until it is finished, or the click would land on something else. */
  let pressed = false;
  const blockAt = (e) => editing() && e.target.closest('[data-block]');
  site.addEventListener('pointerdown', (e) => {
    const b = blockAt(e);
    pressed = true;
    addEventListener('pointerup', () => setTimeout(() => { pressed = false; if (b && b.isConnected) actions.select(b.dataset.block); }), { once: true });
    addEventListener('pointercancel', () => { pressed = false; }, { once: true });
  });
  site.addEventListener('focusin', (e) => { const b = blockAt(e); if (b && !pressed) actions.select(b.dataset.block); });
  site.addEventListener('submit', (e) => e.preventDefault());
  host.addEventListener('scroll', () => watchers.forEach((fn) => fn()), { passive: true });
  new ResizeObserver(fit).observe(stage);

  return {
    draw, fit, show, blockEl, host, site, shadow,
    replay: () => { if (editing()) replay(); else { site.querySelectorAll('.is-in').forEach((el) => el.classList.remove('is-in')); void site.offsetWidth; reveal(); } },
    toTop: () => { host.scrollTop = 0; setMenu(false); },
    onMove: (fn) => watchers.add(fn),
  };
}
