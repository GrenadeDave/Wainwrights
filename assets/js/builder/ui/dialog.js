/* A window over the editor. Closes on Escape, on its Close button and on a
   click outside it. */
import { icon } from './icons.js';

export function createDialog(root, name, title) {
  const box = Object.assign(document.createElement('dialog'), { className: `bx-dialog is-${name}` });
  box.setAttribute('aria-label', title);
  box.innerHTML = `<div class="bx-dialog-head"><h2>${title}</h2><div class="bx-dialog-more"></div><button type="button" class="bx-icon" data-close aria-label="Close">${icon('close')}</button></div><div class="bx-dialog-body"></div>`;
  root.append(box);
  const body = box.querySelector('.bx-dialog-body');
  let after = null;
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('[data-close]')) box.close(); });
  box.addEventListener('close', () => { const fn = after; after = null; fn?.(); });
  return {
    box, body, more: box.querySelector('.bx-dialog-more'),
    title(text) { box.querySelector('h2').textContent = text; box.setAttribute('aria-label', text); },
    open(onClose = null) { after = onClose; if (!box.open) box.showModal(); },
    close: () => box.close(),
  };
}
