/* Moving a picture inside its frame: drag it, and zoom with the slider or the
   wheel. The part outside the frame shows faintly meanwhile. */
import { findEl } from '../model/paths.js';
import { getPicture } from '../store/images.js';
import { icon } from './icons.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export function createCrop({ root, canvas, store, session, actions }) {
  const stage = root.querySelector('[data-stage]'), box = Object.assign(document.createElement('div'), { className: 'bx-crop', hidden: true });
  box.innerHTML = `<img alt="" draggable="false"><i></i><div class="bx-cropbar" role="toolbar" aria-label="Move the picture"><label>Zoom<input type="range" min="100" max="300" step="1" aria-label="Zoom"></label><button type="button" class="bx-t" data-c="middle">Centre</button><button type="button" class="bx-t" data-c="other">Another picture</button><button type="button" class="bx-t is-fx" data-c="done">${icon('finish')}Done</button></div>`;
  stage.append(box);
  const [ghost, frame, bar] = box.children, range = bar.querySelector('input');
  let st = null, drag = null;
  const id = () => session.get().crop, el = () => id() && findEl(store.get(), id())?.el;
  /* The size of the whole picture, and where its corner is from the frame's. */
  function sizes() {
    const e = el(), pic = getPicture(e.pic.id), r = canvas.elOf(e.id).querySelector('.skin').getBoundingClientRect(), k = Math.max(r.width / pic.w, r.height / pic.h) * (st.zoom / 100), w = pic.w * k, h = pic.h * k;
    return { r, w, h, x: (r.width - w) * st.px / 100, y: (r.height - h) * st.py / 100, src: pic.url };
  }
  function place() {
    const e = el();
    if (!e?.pic || !getPicture(e.pic.id) || !canvas.elOf(e.id)) { box.hidden = true; if (id()) session.set({ crop: null }); return; }
    if (!drag) st = { px: e.st.px, py: e.st.py, zoom: e.st.zoom };
    const f = stage.getBoundingClientRect(), { r, w, h, x, y, src } = sizes(), put = (n, l, t, ww, hh) => { n.style.cssText = `left:${l}px;top:${t}px;width:${ww}px;height:${hh}px`; };
    box.hidden = false;
    if (ghost.getAttribute('src') !== src) ghost.src = src;
    put(ghost, r.left - f.left + x, r.top - f.top + y, w, h); ghost.style.opacity = e.rot ? 0 : ''; put(frame, r.left - f.left, r.top - f.top, r.width, r.height);
    range.value = st.zoom;
    const b = bar.getBoundingClientRect(), under = r.bottom - f.top + 12;
    bar.style.left = `${clamp(r.left - f.left + (r.width - b.width) / 2, 4, f.width - b.width - 4)}px`; bar.style.top = `${under + b.height < f.height ? under : Math.max(6, r.top - f.top - b.height - 12)}px`;
    const img = canvas.elOf(e.id).querySelector('img');
    img.style.objectPosition = img.style.transformOrigin = `${st.px}% ${st.py}%`; img.style.transform = st.zoom > 100 ? `scale(${st.zoom / 100})` : '';
  }
  const keep = (key) => { const next = { ...st }; store.change('move the picture in its frame', (d) => Object.assign(findEl(d, id()).el.st, next, { fit: 'cover' }), { key }); };
  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.bx-cropbar')) return;
    if (e.target !== ghost && e.target !== frame) { session.set({ crop: null }); return; }
    e.preventDefault(); box.setPointerCapture(e.pointerId);
    const { r, w, h } = sizes(); drag = { x: e.clientX, y: e.clientY, px: st.px, py: st.py, rw: r.width - w, rh: r.height - h, moved: false };
  });
  box.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const by = (d, room, was) => (Math.abs(room) < 1 ? was : clamp(was + (d / room) * 100, 0, 100));
    drag.moved = true; st.px = Math.round(by(e.clientX - drag.x, drag.rw, drag.px)); st.py = Math.round(by(e.clientY - drag.y, drag.rh, drag.py)); place();
  });
  for (const name of ['pointerup', 'pointercancel']) box.addEventListener(name, () => { const was = drag; if (!was) return; if (was.moved) keep(); drag = null; place(); });
  const zoom = (v) => { st.zoom = clamp(Math.round(v), 100, 300); keep(`zoom:${id()}`); };
  range.addEventListener('input', () => zoom(Number(range.value)));
  box.addEventListener('wheel', (e) => { e.preventDefault(); zoom(st.zoom - e.deltaY / 8); }, { passive: false });
  bar.addEventListener('click', (e) => {
    const what = e.target.closest('[data-c]')?.dataset.c;
    if (what === 'done') session.set({ crop: null });
    if (what === 'middle') { Object.assign(st, { px: 50, py: 50, zoom: 100 }); keep(); }
    if (what === 'other') { const path = `el.${id()}.pic`; session.set({ crop: null }); actions.picture(path); }
  });
  canvas.onMove(() => { if (id()) place(); else box.hidden = true; });
}
