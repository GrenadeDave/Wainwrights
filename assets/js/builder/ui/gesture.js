/* The pointer on the page: choose, drag to move, drag to resize, draw a box to
   choose several, and drop something new in from the panel. Everything lands on
   the grid; hold Alt for the finest steps. */
import { EFFECTS, fitsType, SECTION_ENTERS } from '../catalog/effects/index.js';
import { boxOf, cleanFrame, GRID } from '../model/grid.js';
import { withGroup } from '../model/els.js';
import { findEl, findSection } from '../model/paths.js';
import { placesOf } from '../model/phone.js';
import { colAt, rectOf, rowAt, snap, tracksOf } from './geometry.js';

export function createGesture({ root, canvas, store, session, actions, edit, marks }) {
  const { site, host } = canvas, key = () => session.key();
  const ghost = Object.assign(document.createElement('div'), { className: 'bx-ghost', hidden: true });
  root.append(ghost);
  const places = (sec) => placesOf(sec, key()).places;
  const rowsIn = (sec) => placesOf(sec, key()).rows;
  const secUnder = (y) => { const all = [...site.querySelectorAll('[data-sec]')]; return all.find((el) => { const r = el.getBoundingClientRect(); return y >= r.top && y < r.bottom; }) || (y < (all[0]?.getBoundingClientRect().top ?? 0) ? all[0] : all.at(-1)); };
  const others = (sec, ids) => [...places(sec)].filter(([id]) => !ids.includes(id)).map(([, f]) => f);

  /* Follow the pointer until it lets go. Scrolls when held near an edge. */
  function follow(e, { start, move, drop, stop = () => {}, far = 4, scroll = true }) {
    const from = { x: e.clientX, y: e.clientY };
    let on = false, last = e, raf = 0;
    const roll = () => { const h = host.getBoundingClientRect(), y = last.clientY, pull = y < h.top + 40 ? y - h.top - 40 : y > h.bottom - 40 ? y - h.bottom + 40 : 0; if (pull && scroll && last.clientX > h.left) { const was = host.scrollTop; host.scrollTop += Math.max(-16, Math.min(16, pull / 3)); if (host.scrollTop !== was) move(last, from); } raf = requestAnimationFrame(roll); };
    const go = (m) => { last = m; if (!on) { if (Math.hypot(m.clientX - from.x, m.clientY - from.y) < far) return; on = true; start?.(); canvas.setBusy(true); root.classList.add('is-busy'); roll(); } m.preventDefault(); move(m, from); };
    const finish = (ok) => { cancelAnimationFrame(raf); removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); removeEventListener('keydown', esc, true); canvas.setBusy(false); root.classList.remove('is-busy'); marks.clear(); stop(); if (on && ok) drop?.(last); if (!on && ok) return e.tapped?.(); if (on) { addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true)); } };
    const eat = (c) => { c.stopPropagation(); c.preventDefault(); }, up = () => finish(true), cancel = () => finish(false), esc = (k) => { if (k.key === 'Escape') { k.stopPropagation(); k.preventDefault(); finish(false); } };
    addEventListener('pointermove', go, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); addEventListener('keydown', esc, true);
  }

  /* ---- move ---- */
  function moving(ids) {
    const s = store.get(), all = ids.map((id) => findEl(s, id)).filter((a) => a && !a.el.lock && places(a.sec).has(a.el.id)), mine = all.map((a) => a.el.id);
    if (!all.length) return null;
    const { sec } = all[0], box = boxOf(all.map((a) => places(a.sec).get(a.el.id))), els = mine.map(canvas.elOf), t0 = tracksOf(canvas.secOf(sec.id)), r0 = rectOf(t0, box), scroll0 = host.scrollTop;
    let to = null;
    return {
      start: () => els.forEach((el) => el.classList.add('is-moving')),
      move(m, from) {
        const z = canvas.zoom(), dx = m.clientX - from.x, dy = m.clientY - from.y, left = r0.left + dx, top = r0.top + dy;
        els.forEach((el) => { el.style.translate = `${dx / z}px ${(dy / z) + host.scrollTop - scroll0}px`; });
        const secEl = secUnder(Math.max(top + 4, Math.min(m.clientY, top + 60))), target = findSection(s, secEl.dataset.sec).sec, t = tracksOf(secEl);
        const raw = { ...box, x: box.x < 0 && Math.abs(left - t.cols[0]) < 20 ? -1 : Math.max(box.w > GRID[key()].cols ? -1 : 0, Math.min(GRID[key()].cols - Math.min(box.w, GRID[key()].cols), colAt(t, left))), y: Math.max(0, rowAt(t, top)) };
        const near = raw.x < 0 ? { box: raw, guides: [] } : snap(raw, others(target, mine), rowsIn(target), key(), { free: m.altKey });
        near.box.y = Math.max(0, near.box.y);
        to = { sec: target.id, x: near.box.x, y: near.box.y };
        marks.show(t, near.box, near.guides, `${near.box.x}, ${near.box.y}`);
      },
      drop: () => { if (to) actions.move(mine, to.sec, to.x - box.x, to.y - box.y); },
      stop: () => els.forEach((el) => { el.classList.remove('is-moving'); el.style.translate = ''; }),
    };
  }

  /* ---- resize, from one of eight handles such as "se" ---- */
  function resize(e, side) {
    e.preventDefault(); e.stopPropagation();
    const id = session.get().ids[0], s = store.get(), { el, sec } = findEl(s, id), node = canvas.elOf(id), t = tracksOf(canvas.secOf(sec.id)), f0 = places(sec).get(id), k = key(), cols = GRID[k].cols;
    const has = (c) => side.includes(c), corner = side.length === 2, words = el.type === 'text' && corner, ratio = corner && (el.type === 'icon' || el.st.shape === 'circle' || el.st.mask === 'circle');
    const r0 = rectOf(t, f0), sizeKey = k === 'p' ? 'psize' : 'size', size0 = words ? parseFloat(getComputedStyle(node.querySelector('.txt')).fontSize) : 0;
    let f = f0, size = size0;
    follow(e, {
      far: 2,
      move(m, from) {
        const dx = m.clientX - from.x, dy = m.clientY - from.y, x1 = has('w') ? colAt(t, r0.left + dx) : f0.x, x2 = has('e') ? colAt(t, r0.right + dx) : f0.x + f0.w, y1 = has('n') ? rowAt(t, r0.top + dy) : f0.y, y2 = has('s') ? rowAt(t, r0.bottom + dy) : f0.y + f0.h;
        let box = { x: Math.max(-1, Math.min(x1, f0.x + f0.w - 1)), y: Math.max(0, Math.min(y1, f0.y + f0.h - 1)) };
        box.w = Math.max(1, Math.min(cols + 1, x2) - box.x); box.h = Math.max(1, y2 - box.y);
        const flat = (has('w') && box.x < 0) || (has('e') && box.x + box.w > cols), near = flat ? { box, guides: [] } : snap(box, others(sec, [id]), rowsIn(sec), k, { free: m.altKey || words, edges: { l: has('w'), r: has('e'), t: has('n'), b: has('s') } });
        box = near.box;
        if ((ratio || (m.shiftKey && corner)) && !words) { const px = (r0.right - r0.left) / (r0.bottom - r0.top), h = Math.max(1, Math.round((box.w * ((r0.right - r0.left) / f0.w)) / px / (8 * t.zoom))); if (has('n')) box.y = Math.max(0, f0.y + f0.h - h); box.h = h; }
        if (words) { const grow = box.w / f0.w; size = Math.max(8, Math.min(220, Math.round(size0 * grow))); box.h = Math.max(1, Math.round(f0.h * grow)); box.y = has('n') ? Math.max(0, f0.y + f0.h - box.h) : f0.y; node.querySelector('.txt').style.fontSize = `${size}px`; }
        f = cleanFrame(box, k);
        node.style.setProperty(k === 'p' ? '--pc' : '--c', `${f.x + 2}/${f.x + f.w + 2}`); node.style.setProperty(k === 'p' ? '--pr' : '--r', `${f.y + 1}/${f.y + f.h + 1}`);
        const r = rectOf(t, f); marks.show(t, f, near.guides, words ? `${size}px` : `${Math.round((r.right - r.left) / t.zoom)} × ${Math.round((r.bottom - r.top) / t.zoom)}`);
      },
      drop: () => actions.frame(id, f, words ? { [sizeKey]: size } : null),
      stop: () => { const txt = node.querySelector('.txt'); if (txt) txt.style.fontSize = ''; canvas.draw({ redraw: true }); },
    });
  }

  /* ---- a section's height ---- */
  function stretch(e) {
    e.preventDefault(); e.stopPropagation();
    const id = session.get().sec, el = canvas.secOf(id), rows0 = rowsIn(findSection(store.get(), id).sec), z = canvas.zoom();
    let rows = rows0;
    follow(e, { far: 2, move: (m, from) => { rows = Math.max(3, rows0 + Math.round((m.clientY - from.y) / z / 8)); el.style.setProperty(key() === 'p' ? '--prows' : '--rows', rows); marks.place(); }, drop: () => actions.rows(id, rows), stop: () => canvas.draw() });
  }

  /* What an effect would land on: the topmost piece under the pointer that can
     have it, else the section for backgrounds and entrances. */
  function takes(id, x, y) {
    const e = EFFECTS[id], s = store.get(), h = host.getBoundingClientRect();
    if (x < h.left || x > h.right || y < h.top || y > h.bottom) return null;
    const secEl = [...site.querySelectorAll('[data-sec]')].find((el) => { const r = el.getBoundingClientRect(); return y >= r.top && y < r.bottom; });
    if (!secEl) return null;
    const hit = [...secEl.querySelectorAll('[data-el]')].filter((el) => { const r = el.getBoundingClientRect(), at = findEl(s, el.dataset.el).el; return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && !at.lock && fitsType(e, at.type); }).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    return hit ? { ids: [hit.dataset.el], node: hit } : e.group === 'back' || SECTION_ENTERS.includes(e) ? { sec: secEl.dataset.sec, node: secEl } : null;
  }
  function lend(e, id) {
    if (e.button) return;
    let to = null;
    follow(e, {
      far: 6, start: () => { ghost.textContent = EFFECTS[id].label; ghost.hidden = false; root.classList.add('is-dragging'); },
      move(m) { ghost.style.transform = `translate(${m.clientX + 12}px,${m.clientY + 12}px)`; to = takes(id, m.clientX, m.clientY); marks.clear(); if (to) marks.box(to.node.getBoundingClientRect()); },
      drop: () => { if (to) actions.give(id, to); },
      stop: () => { ghost.hidden = true; root.classList.remove('is-dragging'); },
    });
  }

  /* ---- new things from the panel. what: { part } or { section }, and a label ---- */
  function bring(e, what) {
    if (e.button) return;
    let to = null;
    follow(e, {
      far: 6, start: () => { ghost.textContent = what.label; ghost.hidden = false; root.classList.add('is-dragging'); },
      move(m) {
        ghost.style.transform = `translate(${m.clientX + 12}px,${m.clientY + 12}px)`;
        const h = host.getBoundingClientRect(), inside = m.clientX > h.left && m.clientX < h.right && m.clientY > h.top && m.clientY < h.bottom;
        to = null; marks.clear();
        if (!inside) return;
        const secEl = secUnder(m.clientY);
        if (what.section) { const r = secEl?.getBoundingClientRect(), after = r && m.clientY > r.top + r.height / 2; to = { index: secEl ? findSection(store.get(), secEl.dataset.sec).index + (after ? 1 : 0) : 0 }; if (r) marks.line(after ? r.bottom : r.top); return; }
        if (!secEl) return;
        const sec = findSection(store.get(), secEl.dataset.sec).sec, t = tracksOf(secEl), b = what.box, w = key() === 'p' ? Math.min(24, Math.max(4, Math.round(b.w / 2.4))) : b.w, unit = (t.cols[5] - t.cols[4]) * w / 2;
        const near = snap({ x: Math.max(0, Math.min(GRID[key()].cols - w, colAt(t, m.clientX - unit))), y: Math.max(0, rowAt(t, m.clientY - b.h * 4 * t.zoom)), w, h: b.h }, others(sec, []), rowsIn(sec), key(), { free: m.altKey });
        near.box.y = Math.max(0, near.box.y);
        to = { sec: sec.id, x: near.box.x, y: near.box.y }; marks.show(t, near.box, near.guides);
      },
      drop: () => { if (to) { if (what.mine) actions.addMine(what.mine, what.section ? { index: to.index } : to); else if (what.section) actions.addSection(what.section, to.index); else actions.addPart(what.part, to); } },
      stop: () => { ghost.hidden = true; root.classList.remove('is-dragging'); },
    });
  }

  /* ---- a box drawn on empty space chooses what it touches ---- */
  function lasso(e, secId) {
    const sec = findSection(store.get(), secId).sec;
    let ids = [];
    e.tapped = () => actions.section(secId);
    follow(e, {
      scroll: false,
      move(m, from) {
        const box = { left: Math.min(from.x, m.clientX), right: Math.max(from.x, m.clientX), top: Math.min(from.y, m.clientY), bottom: Math.max(from.y, m.clientY) };
        marks.box(box);
        ids = sec.els.filter((el) => { const n = canvas.elOf(el.id), r = n?.getBoundingClientRect(); return r && !el.lock && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top && !(r.left <= box.left && r.right >= box.right && r.top <= box.top && r.bottom >= box.bottom); }).map((el) => el.id);
      },
      drop: () => actions.choose([...new Set(ids.flatMap((id) => withGroup(store.get(), id)))]),
    });
  }

  const wordsIn = (node, target) => target.closest?.('[data-edit]') || node.querySelector('[data-edit]');
  site.addEventListener('pointerdown', (e) => {
    if (session.get().mode !== 'edit' || e.button) return;
    if (session.get().brush) { e.preventDefault(); const id = e.target.closest('[data-el]')?.dataset.el, sec = e.target.closest('[data-sec]')?.dataset.sec; if (sec) actions.paintOn(id && !session.get().brush.sec ? { ids: [id], sec } : { sec }); return; }
    if (session.get().arm) { e.preventDefault(); const { arm } = session.get(), to = takes(arm, e.clientX, e.clientY); if (to) actions.give(arm, to); return; }
    const v = session.get(), head = e.target.closest('.site-head, .site-foot, .legal');
    if (head) { const w = e.target.closest('[data-edit]'); if (w && v.typing !== w.dataset.edit) { e.preventDefault(); edit.begin(w.dataset.edit, { x: e.clientX, y: e.clientY }); } else if (!w) { edit.end(); actions.panel(head.classList.contains('legal') ? 'pages' : 'business'); } return; }
    const node = e.target.closest('[data-el]'), secEl = e.target.closest('[data-sec]');
    if (!secEl) return;
    if (node && v.typing?.startsWith(`el.${node.dataset.el}.`) && e.target.closest('[contenteditable]')) return;
    if (v.typing) edit.end();
    e.preventDefault(); host.focus?.({ preventScroll: true });
    const s = store.get(), id = node?.dataset.el, at = id && findEl(s, id);
    if (!at || at.el.lock) { if (e.pointerType === 'touch') { const from = e.clientY; addEventListener('pointerup', (u) => { if (Math.abs(u.clientY - from) < 6) { if (at) actions.choose([id]); else actions.section(secEl.dataset.sec); } }, { once: true }); return; } if (at) { actions.choose([id]); return; } lasso(e, secEl.dataset.sec); return; }
    const was = v.ids, mine = withGroup(s, id), held = was.includes(id);
    if (e.shiftKey) { actions.choose(held ? was.filter((x) => !mine.includes(x)) : [...was, ...mine]); return; }
    const alone = held && was.length === 1, words = wordsIn(node, e.target);
    /* A second click on words that are already chosen starts typing. */
    e.tapped = () => { if (alone && at.el.type === 'image' && !at.el.pic) actions.picture(`el.${id}.pic`); else if (alone && words && /text|button|faq|tabs/.test(at.el.type)) edit.begin(words.dataset.edit, { x: e.clientX, y: e.clientY }); else if (held && at.el.g && was.length > 1 && was.length === mine.length) actions.choose([id]); else if (!held || was.length > 1) actions.choose(mine); };
    if (e.pointerType === 'touch' && !held) { const from = e.clientY; addEventListener('pointerup', (u) => { if (Math.abs(u.clientY - from) < 6) actions.choose(mine); }, { once: true }); return; }
    if (!held) actions.choose(mine);
    const job = moving(held ? was : mine);
    if (job) follow(e, job);
  });
  site.addEventListener('dblclick', (e) => {
    const node = e.target.closest('[data-el]'), v = session.get();
    if (v.mode !== 'edit' || !node || v.typing) return;
    const { el } = findEl(store.get(), node.dataset.el), words = wordsIn(node, e.target);
    if (el.lock) return;
    actions.choose([el.id]);
    if (words) edit.begin(words.dataset.edit, { x: e.clientX, y: e.clientY }); else if (el.type === 'image') { if (el.pic) session.set({ crop: el.id }); else actions.picture(`el.${el.id}.pic`); } else if (el.type === 'slides') actions.addSlides(el.id);
  });
  site.addEventListener('focusin', (e) => { const node = e.target.closest('[data-el]'); if (node && e.target === node && session.get().mode === 'edit' && !session.get().ids.includes(node.dataset.el) && node.matches(':focus-visible')) actions.choose([node.dataset.el]); });
  return { bring, lend, resize, stretch };
}
