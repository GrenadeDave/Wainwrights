/* Every picture added in this browser. Opens when a picture is needed: pick
   one, or several for a slider, or add new ones from the computer. */
import { pictureIds } from '../model/pictures.js';
import { addPicture, allPictures, dropPicture } from '../store/images.js';
import { mine, versions } from '../store/library.js';
import { esc, plural } from '../model/text.js';
import { createDialog } from './dialog.js';
import { icon } from './icons.js';
import { morph } from './morph.js';

export function createLibrary({ root, store, say }) {
  const win = createDialog(root, 'library', 'Your pictures'), input = root.querySelector('[data-picture-input]');
  let give = null, many = false, picked = [], busy = '';
  win.more.innerHTML = `<button type="button" class="bx-btn is-main" data-upload>${icon('plus')}Add from this computer</button>`;

  /* A picture still used somewhere, even in a saved version, is not deleted. */
  const inUse = () => { const ids = new Set(); for (const s of [...store.remembered(), ...versions.list().map((v) => v.state), ...mine.list()]) for (const id of pictureIds(s)) ids.add(id); return ids; };
  function draw() {
    const list = allPictures(), used = inUse();
    morph(win.body, `${busy ? `<p class="bx-note" role="status">${busy}</p>` : ''}${list.length ? `<div class="bx-shots">${list.map((p) => `<div class="bx-shot${picked.includes(p.id) ? ' is-on' : ''}" data-key="${p.id}"><button type="button" data-pick="${p.id}" aria-pressed="${picked.includes(p.id)}" aria-label="${esc(p.name || 'Picture')}"><img src="${p.url}" alt="" loading="lazy">${picked.includes(p.id) ? `<b>${picked.indexOf(p.id) + 1}</b>` : ''}</button><small>${esc(p.name || 'Picture')}</small>${used.has(p.id) ? '<small class="bx-chip">In use</small>' : `<button type="button" class="bx-icon" data-drop="${p.id}" aria-label="Delete ${esc(p.name || 'picture')}">${icon('bin')}</button>`}</div>`).join('')}</div>` : '<div class="bx-empty"><p>Nothing here yet. Add pictures from this computer, or drop them onto this window.</p></div>'}${many ? `<div class="bx-dialog-foot"><button type="button" class="bx-btn is-main" data-take${picked.length ? '' : ' disabled'}>${picked.length ? `Use ${plural(picked.length, 'picture')}` : 'Choose some pictures'}</button></div>` : ''}`);
  }
  const done = (ids) => { const fn = give; give = null; win.close(); fn?.(ids); };
  /* Takes files from anywhere. Resolves to the ids of those that could be read. */
  async function upload(files) {
    const list = [...files].filter((f) => f.type.startsWith('image/')), made = [];
    let kept = true;
    if (!list.length) { say('That file is not a picture.'); return made; }
    for (const [i, f] of list.entries()) {
      busy = `Adding ${list.length > 1 ? `${i + 1} of ${list.length}` : 'the picture'}…`; if (win.box.open) draw(); else say(busy);
      try { const p = await addPicture(f); made.push(p.id); kept &&= p.saved; } catch { say(`${f.name} could not be opened. Try a JPG or PNG.`); }
    }
    busy = '';
    if (made.length && !kept) say('Added, but this browser will not store pictures. Save your design file before you close this page.');
    return made;
  }
  async function take(files) { const made = await upload(files); if (!made.length) { draw(); return; } if (many) { picked.push(...made); draw(); } else if (give) done(made.slice(0, 1)); else draw(); }
  win.box.addEventListener('click', (e) => {
    const at = (k) => e.target.closest(`[data-${k}]`), id = at('pick')?.dataset.pick;
    if (at('upload')) { input.multiple = many; input.click(); }
    if (at('take')) done(picked);
    if (at('drop')) dropPicture(at('drop').dataset.drop).then(draw);
    if (id && many) { picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]; draw(); } else if (id && give) done([id]);
  });
  input.addEventListener('change', () => { const files = [...input.files]; input.value = ''; if (files.length) take(files); });
  win.box.addEventListener('dragover', (e) => e.preventDefault());
  win.box.addEventListener('drop', (e) => { e.preventDefault(); take(e.dataTransfer.files); });
  return {
    upload,
    /* fn gets a list of ids. */
    choose(fn, { several = false, title = 'Your pictures' } = {}) { give = fn; many = several; picked = []; win.title(title); draw(); win.open(() => { give = null; }); },
  };
}
