/* Pictures. Each one is shrunk in the browser, which also strips the location a
   phone hides inside a photo, and kept in this browser's own database. The
   design only holds the picture's id. */
import { pictureIds } from '../model/pictures.js';
import { all, drop, keys, put } from './db.js';

const LONGEST = 1600;
const pictures = new Map();                                 // id -> { blob, url, w, h, ext, name, at }

const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
function hold(id, blob, w, h, name = '', at = 0) {
  const old = pictures.get(id);
  if (old) URL.revokeObjectURL(old.url);
  pictures.set(id, { blob, w, h, name, at, url: URL.createObjectURL(blob), ext: EXT[blob.type] || 'jpg' });
}
const toBlob = (canvas, type, q) => new Promise((ok) => canvas.toBlob(ok, type, q));

async function shrink(file, longest = LONGEST, quality = 0.84) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(bitmap.width * scale)), height: Math.max(1, Math.round(bitmap.height * scale)) });
  const pen = canvas.getContext('2d');
  pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let blob = await toBlob(canvas, 'image/webp', quality);
  if (!blob || blob.type !== 'image/webp') {                // Safari cannot write WebP
    pen.globalCompositeOperation = 'destination-over'; pen.fillStyle = '#fff'; pen.fillRect(0, 0, canvas.width, canvas.height);
    blob = await toBlob(canvas, 'image/jpeg', 0.85);
  }
  return { blob, w: canvas.width, h: canvas.height };
}

/* Returns { id, saved }. Throws when the file is not a picture we can read. */
export async function addPicture(file) {
  const { blob, w, h } = await shrink(file);
  const id = `img-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`;
  hold(id, blob, w, h, file.name || '', Date.now());
  return { id, saved: await keep(id) };
}
async function keep(id) {
  const { blob, w, h, name, at } = pictures.get(id);
  try { await put('pictures', id, { blob, w, h, name, at }); return true; } catch { return false; }
}
/* Makes one picture lighter in place. Returns the bytes saved. */
export async function lighten(id) {
  const was = pictures.get(id), { blob, w, h } = await shrink(was.blob, 1200, 0.72);
  if (blob.size >= was.blob.size) return 0;
  hold(id, blob, w, h, was.name, was.at);
  await keep(id);
  return was.blob.size - blob.size;
}
/* Everything ever added here, newest first. */
export const allPictures = () => [...pictures].map(([id, p]) => ({ id, ...p })).sort((a, b) => b.at - a.at);
export async function dropPicture(id) { const p = pictures.get(id); if (!p) return; pictures.delete(id); URL.revokeObjectURL(p.url); try { await drop('pictures', id); } catch { /* it was never kept */ } }
export const getPicture = (id) => pictures.get(id) || null;

/* On opening the editor. Pictures no design uses stay in the library. */
export async function loadPictures() {
  try {
    const [ids, rows] = await Promise.all([keys('pictures'), all('pictures')]);
    ids.forEach((id, i) => hold(id, rows[i].blob, rows[i].w, rows[i].h, rows[i].name, rows[i].at));
  } catch { /* no database: pictures last until the tab closes */ }
}

const asDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
/* For the design file: pictures written out as text, and read back in. */
export async function packPictures(s) {
  const out = {};
  for (const id of pictureIds(s)) { const p = pictures.get(id); if (p) out[id] = await asDataUrl(p.blob); }
  return out;
}
export async function unpackPictures(pack) {
  for (const [id, data] of Object.entries(pack || {})) {
    if (!/^img-[a-z0-9-]{4,60}$/.test(id) || !/^data:image\/(webp|jpeg|png);base64,/.test(data)) continue;
    try {
      const { blob, w, h } = await shrink(await (await fetch(data)).blob());
      hold(id, blob, w, h);
      await keep(id);
    } catch { /* one bad picture should not stop the rest */ }
  }
}
export { asDataUrl };
