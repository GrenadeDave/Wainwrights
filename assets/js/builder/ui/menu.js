/* The right-click menu on the page. */
import { findEl } from '../model/paths.js';
import { act } from './fields.js';

export function createMenu({ root, canvas, store, session, actions }) {
  const box = Object.assign(document.createElement('div'), { className: 'bx-menu', hidden: true });
  box.setAttribute('role', 'menu');
  root.append(box);
  const close = () => { const was = !box.hidden; box.hidden = true; return was; };
  canvas.site.addEventListener('contextmenu', (e) => {
    const v = session.get();
    if (v.mode !== 'edit' || v.typing) return;
    e.preventDefault();
    const id = e.target.closest('[data-el]')?.dataset.el, sec = e.target.closest('[data-sec]')?.dataset.sec;
    if (!sec) return;
    if (id && !v.ids.includes(id)) actions.choose([id]); else if (!id) actions.section(sec);
    const el = id && findEl(store.get(), id).el, many = session.get().ids.length > 1, rows = id ? [['panel', 'Effects and animations', ['effects']], null, ['duplicate', 'Duplicate'], ['copy', 'Copy'], ['cut', 'Cut'], ['paste', 'Paste'], null, ['copyLook', 'Copy look'], ['pasteLook', 'Paste look'], ['keepPiece', 'Save to My pieces'], null, ['layer', 'Bring to the front', ['front']], ['layer', 'Bring forward', ['up']], ['layer', 'Send back', ['down']], ['layer', 'Send to the back', ['back']], null, ...(many ? [['group', 'Group']] : []), ...(el.g ? [['ungroup', 'Ungroup']] : []), ['lock', el.lock ? 'Unlock' : 'Lock in place'], ['remove', 'Delete']]
      : [['panel', 'Effects and animations', ['effects']], null, ['paste', 'Paste here'], ['all', 'Choose everything in it'], null, ['copyLook', 'Copy look'], ['pasteLook', 'Paste look'], ['keepPiece', 'Save to My pieces'], ['line', 'Timeline'], null, ['secCopy', 'Duplicate section'], ['secRemove', 'Delete section']];
    box.innerHTML = rows.map((r) => (r ? act(r[0], r[1], r[2] || [], '', 'role="menuitem"') : '<hr>')).join('');
    box.hidden = false;
    const s = box.getBoundingClientRect();
    box.style.left = `${Math.min(e.clientX, innerWidth - s.width - 8)}px`; box.style.top = `${Math.max(8, Math.min(e.clientY, innerHeight - s.height - 8))}px`;
    box.querySelector('button').focus({ preventScroll: true });
  });
  box.addEventListener('click', close);
  box.addEventListener('keydown', (e) => { const all = [...box.querySelectorAll('button')], by = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); all[(all.indexOf(document.activeElement) + by + all.length) % all.length].focus(); } });
  addEventListener('pointerdown', (e) => { if (!e.composedPath().includes(box)) close(); }, true);
  addEventListener('scroll', close, true);
  return { close, box };
}
