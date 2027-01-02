/* Choosing pictures: from a file window, or dropped onto the page. */
import { addPicture } from '../store/images.js';
import { findBlock, getAt, setAt } from '../model/paths.js';
import { LISTS } from '../catalog/items.js';
import { BLOCKS } from '../catalog/blocks.js';

export function createPictures({ root, store, session, say }) {
  const input = root.querySelector('[data-picture-input]');
  let spot = null;

  async function place(files, path, many) {
    const list = [...files].filter((f) => f.type.startsWith('image/'));
    if (!list.length) { say('That file is not a picture.'); return; }
    say(list.length > 1 ? 'Adding pictures…' : 'Adding the picture…');
    const made = [];
    let saved = true;
    for (const file of many ? list.slice(0, 8) : list.slice(0, 1)) {
      try { const p = await addPicture(file); made.push({ id: p.id, alt: '' }); saved = saved && p.saved; } catch { /* counted below */ }
    }
    if (!made.length) { say('That picture could not be opened. Try a JPG or PNG.'); return; }
    store.change(made.length > 1 ? 'add pictures' : 'add a picture', (d) => { if (many) getAt(d, path)?.push(...made); else setAt(d, path, { ...made[0], alt: getAt(d, path)?.alt || '' }); });
    say(saved ? 'Done. Now describe it in the panel, for people who cannot see it.' : 'Added, but this browser will not store pictures. Save your design file before you close this page.');
  }

  input.addEventListener('change', () => { if (spot && input.files.length) place(input.files, spot.path, spot.many); input.value = ''; });
  return {
    choose(path, { many = false } = {}) { spot = { path, many }; input.multiple = many; input.click(); },
    /* A picture dropped on a block goes wherever that block keeps pictures. */
    watch(canvas) {
      const files = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
      canvas.host.addEventListener('dragover', (e) => { if (files(e)) e.preventDefault(); });
      canvas.host.addEventListener('drop', (e) => {
        if (!files(e)) return;
        e.preventDefault();
        if (session.get().mode !== 'edit') return;
        const at = e.composedPath().find((n) => n.dataset?.block), block = at && findBlock(store.get(), at.dataset.block)?.block, def = block && BLOCKS[block.type];
        if (def?.pictures) place(e.dataTransfer.files, `block.${block.id}.pictures`, true);
        else if (def?.picture) place(e.dataTransfer.files, `block.${block.id}.picture`, false);
        else say(def && LISTS[def.list]?.picture ? 'Add product pictures from the list in the panel.' : 'Drop pictures on a Hero, About, Gallery or “Picture and words” block.');
      });
    },
  };
}
