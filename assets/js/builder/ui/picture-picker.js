/* Puts a picture where one is wanted: chosen from the library, or dropped onto
   the page. */
import { findEl, getAt, setAt } from '../model/paths.js';

export function createPictures({ canvas, store, session, actions, library, say }) {
  const put = (path, id) => { store.change('add a picture', (d) => setAt(d, path, { id, alt: getAt(d, path)?.alt || '' })); say('Done. Now describe it in the panel, for people who cannot see it.'); };
  /* Dropped on a picture it replaces that one; anywhere else it becomes a new one. */
  const files = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  canvas.host.addEventListener('dragover', (e) => { if (files(e)) e.preventDefault(); });
  canvas.host.addEventListener('drop', async (e) => {
    if (!files(e)) return;
    e.preventDefault();
    if (session.get().mode !== 'edit') return;
    const path = e.composedPath(), id = path.find((n) => n.dataset?.el)?.dataset.el, sec = path.find((n) => n.dataset?.sec)?.dataset.sec, el = id && findEl(store.get(), id).el, spot = sec && actions.spotAt(sec, e.clientX, e.clientY);
    const made = await library.upload(e.dataTransfer.files);
    if (!made.length) return;
    if (el?.type === 'image') { actions.choose([id]); put(`el.${id}.pic`, made[0]); return; }
    if (el?.type === 'slides') { actions.choose([id]); actions.putSlides(id, made); return; }
    for (const pic of spot ? made : []) { actions.addPart('image', { ...spot }); put(`el.${session.get().ids[0]}.pic`, pic); spot.x += 3; spot.y += 3; }
  });
  return { choose: (path) => library.choose(([id]) => id && put(path, id)), put };
}
