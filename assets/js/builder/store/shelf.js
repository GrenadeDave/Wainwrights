/* A named list kept in this browser: saved versions, and the person's own
   pieces. Held in memory, so the panels can draw without waiting. */
import { all, drop, put } from './db.js';

export function createShelf(name, clean, limit = 60) {
  let rows = [];
  const listeners = new Set(), tell = () => listeners.forEach((fn) => fn(rows)), newest = (list) => list.sort((a, b) => b.at - a.at);
  return {
    list: () => rows,
    get: (id) => rows.find((r) => r.id === id),
    async load() { try { rows = newest((await all(name)).map(clean).filter(Boolean)); } catch { rows = []; } tell(); },
    /* Resolves to false when this browser will not keep it. */
    async add(row) {
      const made = clean({ ...row, id: `${name}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: Date.now() });
      rows = [made, ...rows];
      const extra = rows.slice(limit); rows = rows.slice(0, limit); tell();
      try { await put(name, made.id, made); for (const r of extra) await drop(name, r.id); return true; } catch { return false; }
    },
    async rename(id, label) { const r = rows.find((x) => x.id === id); if (!r) return; r.name = label; tell(); try { await put(name, id, r); } catch { /* lasts until the tab closes */ } },
    async remove(id) { rows = rows.filter((r) => r.id !== id); tell(); try { await drop(name, id); } catch { /* already gone */ } },
    async restore(row) { rows = newest([row, ...rows]); tell(); try { await put(name, row.id, row); } catch { /* lasts until the tab closes */ } },
    subscribe(fn) { listeners.add(fn); },
  };
}
