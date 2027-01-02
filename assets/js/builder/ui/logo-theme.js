/* Makes a theme from the logo or any picture, and shows three to choose from. */
import { looksFrom } from '../model/from-logo.js';
import { getPicture } from '../store/images.js';
import { createDialog } from './dialog.js';

/* A small copy is plenty to find the colours in. */
export async function pixelsOf(id) {
  const bitmap = await createImageBitmap(getPicture(id).blob), k = Math.min(1, 120 / Math.max(bitmap.width, bitmap.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bitmap.width * k)); c.height = Math.max(1, Math.round(bitmap.height * k));
  const pen = c.getContext('2d', { willReadFrequently: true });
  pen.drawImage(bitmap, 0, 0, c.width, c.height); bitmap.close();
  return pen.getImageData(0, 0, c.width, c.height).data;
}
export const looksOf = async (id) => looksFrom(await pixelsOf(id));
export const lookTile = (look, i, on = false) => `<button type="button" class="bx-theme${on ? ' is-on' : ''}" data-made="${i}" aria-pressed="${on}"><span class="bx-look" style="background:${look.own.bg};border-color:${look.own.line}"><em style="color:${look.own.ink};font-weight:800">Aa</em><i style="background:${look.own.accent};border-radius:5px"></i><i style="background:${look.own.accent2};border-radius:5px"></i></span><b>${look.label}</b></button>`;
/* Puts one on a design. */
export function wear(d, look) { d.style.own = { ...look.own }; d.style.mood = 'light'; }

export function createLogoTheme({ root, store, library, say }) {
  const win = createDialog(root, 'logo', 'A theme from your picture');
  let looks = [], pic = '';
  const draw = (at = -1) => { win.body.innerHTML = `<div class="bx-logo-row"><img src="${getPicture(pic).url}" alt=""><p>Pick one. You can still change every colour afterwards.</p></div><div class="bx-themes is-three">${looks.map((l, i) => lookTile(l, i, i === at)).join('')}</div><div class="bx-dialog-foot"><button type="button" class="bx-btn" data-again>Use another picture</button></div>`; };
  async function show(id) { pic = id; try { looks = await looksOf(id); } catch { say('The colours in that picture could not be read.'); return; } draw(); win.open(); }
  const ask = () => library.choose(([id]) => id && show(id), { title: 'Which picture has your colours?' });
  win.body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-made]');
    if (b) { const i = Number(b.dataset.made); store.change('the colours from a picture', (d) => wear(d, looks[i])); draw(i); win.close(); say('Your colours are on.', { undo: true }); }
    if (e.target.closest('[data-again]')) { win.close(); ask(); }
  });
  return { open() { const logo = store.get().business.logo; if (logo && getPicture(logo.id)) show(logo.id); else ask(); } };
}
