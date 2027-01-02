/* Keeps the design in this browser. Says so when the browser will not. */
const KEY = 'ww-site-builder';
export function readDraft() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
export function writeDraft(state) { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; } }
