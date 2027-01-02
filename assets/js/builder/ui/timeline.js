/* The timeline of one section: a bar for each piece that arrives. Drag a bar
   to change when, its end to change how long. Arrow keys do the same. */
import { findEl, findSection } from '../model/paths.js';
import { setTiming, timeline } from '../model/timing.js';
import { esc } from '../model/text.js';
import { act } from './fields.js';
import { icon } from './icons.js';
import { morph } from './morph.js';
import { nameOf } from './panels/layers.js';

const round = (v) => Math.round(v * 20) / 20;
export function createTimeline({ root, canvas, store, session, actions }) {
  const dock = Object.assign(document.createElement('section'), { className: 'bx-line', hidden: true });
  dock.setAttribute('aria-label', 'Timeline'); dock.dataset.timeline = '';
  root.querySelector('[data-stage]').after(dock);
  let drag = null, raf = 0;
  /* The section in question: the chosen one, or the one holding what is chosen. */
  const home = () => { const v = session.get(), s = store.get(); return v.sec ? findSection(s, v.sec)?.sec : v.ids.length ? findEl(s, v.ids[0])?.sec : null; };
  const span = (rows) => Math.max(2, Math.ceil(Math.max(0, ...rows.map((r) => r.at + r.len)) + 0.5));

  function draw() {
    const v = session.get(), sec = v.line && v.mode === 'edit' && home();
    root.classList.toggle('has-line', Boolean(sec)); dock.hidden = !sec;
    if (!sec || drag) return;
    const rows = timeline(store.get(), sec), end = span(rows), pc = (x) => `${(x / end) * 100}%`;
    morph(dock, `<div class="bx-line-head"><b>Timeline: ${esc(sec.name)}</b>${act('playLine', `${icon('play')}Play`, [], 'bx-btn')}${sec.els.some((e) => e.at !== null || e.len) ? act('resetLine', 'Back to one after another', [], 'bx-btn') : ''}<span class="bx-note">${rows.length ? 'Drag a bar to change when it arrives, or its end for how long.' : ''}</span>${act('line', icon('close'), [], 'bx-icon', 'aria-label="Close the timeline"')}</div>
      ${rows.length ? `<div class="bx-line-rows" style="--end:${end}"><div class="bx-line-scale" aria-hidden="true">${Array.from({ length: end + 1 }, (_, i) => `<i style="left:${pc(i)}">${i}s</i>`).join('')}</div>${rows.map((r) => `<div class="bx-line-row${v.ids.includes(r.el.id) ? ' is-on' : ''}" data-key="tl-${r.el.id}"><button type="button" class="bx-line-name" data-line-el="${r.el.id}">${esc(nameOf(r.el))}<small>${r.name}</small></button><div class="bx-line-track"><button type="button" class="bx-line-bar" data-line-bar="${r.el.id}" style="left:${pc(r.at)};width:${pc(r.len)}" aria-label="${esc(nameOf(r.el))}: arrives at ${r.at.toFixed(2)} seconds, takes ${r.len.toFixed(2)}">${r.at.toFixed(2)}s<i data-line-end></i></button></div></div>`).join('')}<div class="bx-line-head-mark" hidden></div></div>` : `<div class="bx-empty"><p>Nothing in this section has an entrance yet.</p>${act('lineStart', 'Let everything slide in', [], 'bx-btn is-main')}</div>`}`);
  }
  const set = (id, next, key) => store.change('change the timing', (d) => setTiming(findEl(d, id).el, next), { key });
  dock.addEventListener('pointerdown', (e) => {
    const bar = e.target.closest('[data-line-bar]');
    if (!bar || e.button) return;
    const id = bar.dataset.lineBar, rows = timeline(store.get(), home()), me = rows.find((r) => r.el.id === id), wide = bar.parentElement.clientWidth, end = span(rows);
    drag = { id, bar, me, x: e.clientX, one: end / wide, end, size: 'lineEnd' in e.target.dataset, next: null }; bar.setPointerCapture(e.pointerId);
  });
  dock.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const by = (e.clientX - drag.x) * drag.one;
    if (Math.abs(e.clientX - drag.x) < 3 && !drag.next) return;
    if (drag.size) { drag.next = { len: Math.max(0.1, Math.min(4, round(drag.me.len + by))) }; drag.bar.style.width = `${(drag.next.len / drag.end) * 100}%`; } else { drag.next = { at: Math.max(0, Math.min(5, round(drag.me.at + by))) }; drag.bar.style.left = `${(drag.next.at / drag.end) * 100}%`; drag.bar.firstChild.nodeValue = `${drag.next.at.toFixed(2)}s`; }
  });
  const drop = (ok) => { const was = drag; if (!was) return; drag = null; if (ok && was.next) set(was.id, was.next); else if (ok) choose(was.id); draw(); };
  const choose = (id) => { actions.choose([id]); canvas.show(canvas.elOf(id)); };
  dock.addEventListener('pointerup', () => drop(true)); dock.addEventListener('pointercancel', () => drop(false));
  dock.addEventListener('keydown', (e) => {
    const bar = e.target.closest('[data-line-bar]'), by = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key];
    if (!bar || !by) return;
    e.preventDefault();
    const me = timeline(store.get(), home()).find((r) => r.el.id === bar.dataset.lineBar);
    set(me.el.id, e.shiftKey ? { len: Math.max(0.1, Math.min(4, round(me.len + by))) } : { at: Math.max(0, Math.min(5, round(me.at + by))) }, `time:${me.el.id}`);
  });
  dock.addEventListener('click', (e) => { const n = e.target.closest('[data-line-el]'); if (n) choose(n.dataset.lineEl); });

  function play() {
    const sec = home(), rows = timeline(store.get(), sec), mark = dock.querySelector('.bx-line-head-mark'), end = span(rows), t0 = performance.now(), track = dock.querySelector('.bx-line-track');
    if (!rows.length || !track) return;
    canvas.playSection(sec.id);
    cancelAnimationFrame(raf); mark.hidden = false;
    const step = (now) => { const at = Math.min(end, (now - t0) / 1000); mark.style.left = `${track.offsetLeft + (at / end) * track.offsetWidth}px`; if (at < end && dock.isConnected && !dock.hidden) raf = requestAnimationFrame(step); else mark.hidden = true; };
    raf = requestAnimationFrame(step);
  }
  return { draw, play, home, dock };
}
