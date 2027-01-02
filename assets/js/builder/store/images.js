/* Pictures. Each one is shrunk in the browser, which also strips the location a
   phone hides inside a photo, and kept in this browser's own database. The
   design only holds the picture's id. */
const DB = 'ww-site-builder', STORE = 'pictures', LONGEST = 1600;
const pictures = new Map();                                 // id -> { blob, url, w, h, ext }

function open() {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
async function run(mode, work) {
  const db = await open();
  try {
    return await new Promise((ok, no) => {
      const tx = db.transaction(STORE, mode), r = work(tx.objectStore(STORE));
      tx.oncomplete = () => ok(r?.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  } finally { db.close(); }
}

const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
function hold(id, blob, w, h) {
  const old = pictures.get(id);
  if (old) URL.revokeObjectURL(old.url);
  pictures.set(id, { blob, w, h, url: URL.createObjectURL(blob), ext: EXT[blob.type] || 'jpg' });
}
const toBlob = (canvas, type, q) => new Promise((ok) => canvas.toBlob(ok, type, q));

async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(bitmap.width * scale)), height: Math.max(1, Math.round(bitmap.height * scale)) });
  const pen = canvas.getContext('2d');
  pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let blob = await toBlob(canvas, 'image/webp', 0.84);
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
  hold(id, blob, w, h);
  return { id, saved: await keep(id) };
}
async function keep(id) {
  const { blob, w, h } = pictures.get(id);
  try { await run('readwrite', (s) => s.put({ blob, w, h }, id)); return true; } catch { return false; }
}
export const getPicture = (id) => pictures.get(id) || null;

export function pictureIds(s) {
  const found = new Set(), look = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.id === 'string' && v.id.startsWith('img-')) found.add(v.id);
    Object.values(v).forEach(look);
  };
  look(s);
  return found;
}
/* On opening the editor: load what the design uses, drop what nothing uses. */
export async function loadPictures(s) {
  const used = pictureIds(s);
  try {
    const keys = await run('readonly', (st) => st.getAllKeys());
    for (const id of keys) {
      if (!used.has(id)) { await run('readwrite', (st) => st.delete(id)); continue; }
      const row = await run('readonly', (st) => st.get(id));
      if (row) hold(id, row.blob, row.w, row.h);
    }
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
