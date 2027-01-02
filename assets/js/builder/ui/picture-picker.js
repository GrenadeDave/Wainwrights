/* Choosing pictures: from a file window, or dropped onto the page. */
import { addPicture } from '../store/images.js';
import { findEl, getAt, setAt } from '../model/paths.js';

export function createPictures({ root, canvas, store, session, actions, say }) {
  const input = root.querySelector('[data-picture-input]');
  let spot = null;
  async function place(file, path) {
    if (!file?.type.startsWith('image/')) { say('That file is not a picture.'); return; }
    say('Adding the picture…');
    let p;
    try { p = await addPicture(file); } catch { say('That picture could not be opened. Try a JPG or PNG.'); return; }
    store.change('add a picture', (d) => setAt(d, path, { id: p.id, alt: getAt(d, path)?.alt || '' }));
    say(p.saved ? 'Done. Now describe it in the panel, for people who cannot see it.' : 'Added, but this browser will not store pictures. Save your design file before you close this page.');
  }
  input.addEventListener('change', () => { if (spot && input.files.length) place(input.files[0], spot); input.value = ''; });
  /* Dropped on a picture it replaces that one; anywhere else it becomes a new one. */
  const files = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  canvas.host.addEventListener('dragover', (e) => { if (files(e)) e.preventDefault(); });
  canvas.host.addEventListener('drop', async (e) => {
    if (!files(e)) return;
    e.preventDefault();
    if (session.get().mode !== 'edit') return;
    const path = e.composedPath(), id = path.find((n) => n.dataset?.el)?.dataset.el, sec = path.find((n) => n.dataset?.sec)?.dataset.sec, el = id && findEl(store.get(), id).el, [file] = e.dataTransfer.files;
    if (el?.type === 'image') { actions.choose([id]); place(file, `el.${id}.pic`); return; }
    if (sec) { actions.addPart('image', actions.spotAt(sec, e.clientX, e.clientY)); place(file, `el.${session.get().ids[0]}.pic`); }
  });
  return { choose(path) { spot = path; input.click(); } };
}
