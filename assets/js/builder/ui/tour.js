/* A short walk round the editor: one spot at a time, with a line about it. */
const STOPS = [
  ['[data-page-view]', 'This is your website', 'Click anything to choose it, and drag it where you want it. Click words twice to type.'],
  ['[data-tab="add"]', 'Add things', 'Drag in buttons, pictures, sliders and whole sections. Your own pieces and pictures are here too.'],
  ['[data-tab="effects"]', 'Make it move', 'Drag an effect onto anything. Or choose something and press the orange Effects button.'],
  ['[data-device="phone"]', 'Check it on a phone', 'The phone layout is worked out for you. Switch here to see it, and move things if you like.'],
  ['[data-find]', 'Can’t find something?', 'Search every piece, effect, theme and setting. Ctrl + K opens it too.'],
  ['[data-mode]', 'See it for real', 'Preview shows the page the way a visitor gets it, with everything moving.'],
];
const KEY = 'ww-site-builder-tour';
export function createTour({ root, session }) {
  const box = Object.assign(document.createElement('div'), { className: 'bx-tour', hidden: true });
  box.innerHTML = '<div class="bx-tour-hole"></div><div class="bx-tour-card" role="dialog" aria-modal="true" aria-labelledby="bx-tour-t" tabindex="-1"><h2 id="bx-tour-t"></h2><p></p><div class="bx-dialog-foot"><small></small><button type="button" class="bx-btn" data-t="end">Close</button><button type="button" class="bx-btn is-main" data-t="next"></button></div></div>';
  root.append(box);
  const [hole, card] = box.children, stops = () => STOPS.filter(([sel]) => root.querySelector(sel)?.offsetParent);
  let at = 0;
  const seen = () => { try { return localStorage.getItem(KEY); } catch { return 'yes'; } };
  function place() {
    if (box.hidden) return;
    const list = stops(), [sel, title, text] = list[at], r = root.querySelector(sel).getBoundingClientRect(), c = card.getBoundingClientRect(), big = r.width > innerWidth * 0.4, gap = 14;
    hole.style.cssText = `left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px`;
    card.querySelector('h2').textContent = title; card.querySelector('p').textContent = text; card.querySelector('small').textContent = `${at + 1} of ${list.length}`; card.querySelector('[data-t="next"]').textContent = at < list.length - 1 ? 'Next' : 'Start';
    const beside = !big && r.right + gap + c.width < innerWidth && r.top > 90, x = big ? r.left + (r.width - c.width) / 2 : beside ? r.right + gap : r.left + r.width / 2 - c.width / 2, y = big ? r.top + (r.height - c.height) / 2 : beside ? r.top : r.bottom + gap + c.height < innerHeight ? r.bottom + gap : r.top - gap - c.height;
    card.style.left = `${Math.max(10, Math.min(x, innerWidth - c.width - 10))}px`; card.style.top = `${Math.max(10, Math.min(y, innerHeight - c.height - 10))}px`;
  }
  /* The bar moves a little as its words change; the light stays on the right button. */
  const watch = () => { if (box.hidden) return; place(); setTimeout(watch, 200); };
  const end = () => { box.hidden = true; try { localStorage.setItem(KEY, 'yes'); } catch { /* private mode */ } root.querySelector(stops()[0]?.[0])?.focus?.({ preventScroll: true }); };
  const next = () => { if (at < stops().length - 1) { at += 1; place(); } else end(); };
  box.addEventListener('click', (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (t === 'next') next(); if (t === 'end') end(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); end(); } if (e.key === 'Tab') { const b = [...card.querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
  addEventListener('resize', place);
  const open = () => { session.set({ mode: 'edit', ids: [], sec: null, panel: 'add' }); at = 0; box.hidden = false; place(); place(); watch(); card.querySelector('[data-t="next"]').focus(); };
  return { open, first() { if (!seen()) open(); } };
}
