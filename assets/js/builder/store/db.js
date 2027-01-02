/* This browser's own database. Three shelves: pictures, saved versions of the
   design, and the person's own pieces. */
const DB = 'ww-site-builder', SHELVES = ['pictures', 'versions', 'mine'];
let opened = null;
const open = () => (opened ||= new Promise((ok, no) => {
  const r = indexedDB.open(DB, 2);
  r.onupgradeneeded = () => { for (const name of SHELVES) if (!r.result.objectStoreNames.contains(name)) r.result.createObjectStore(name); };
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); opened = null; }; ok(r.result); };
  r.onerror = () => { opened = null; no(r.error); };
  r.onblocked = () => no(new Error('The builder is open in another tab.'));
}));
async function run(shelf, mode, work) {
  const db = await open();
  return new Promise((ok, no) => {
    const tx = db.transaction(shelf, mode), r = work(tx.objectStore(shelf));
    tx.oncomplete = () => ok(r?.result);
    tx.onerror = tx.onabort = () => no(tx.error);
  });
}
export const put = (shelf, id, value) => run(shelf, 'readwrite', (s) => s.put(value, id));
export const drop = (shelf, id) => run(shelf, 'readwrite', (s) => s.delete(id));
export const keys = (shelf) => run(shelf, 'readonly', (s) => s.getAllKeys());
export const all = (shelf) => run(shelf, 'readonly', (s) => s.getAll());
