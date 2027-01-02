/* Reads and writes one value by its address, so the page, the panels and undo
   all talk about the same thing. "block.b3.text.title" finds block b3 on
   whichever page holds it. */
export function findBlock(s, id) {
  for (const [page, list] of Object.entries(s.layouts)) {
    const index = list.findIndex((b) => b.id === id);
    if (index >= 0) return { page, list, index, block: list[index] };
  }
  return null;
}
function walk(s, path) {
  const keys = path.split('.');
  let at = s;
  if (keys[0] === 'block') { at = findBlock(s, keys[1])?.block; keys.splice(0, 2); }
  const last = keys.pop();
  for (const k of keys) at = at?.[k];
  return [at, last];
}
export const getAt = (s, path) => { const [at, key] = walk(s, path); return at?.[key]; };
export function setAt(s, path, value) { const [at, key] = walk(s, path); if (at) at[key] = value; }
