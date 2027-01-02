/* Reads and writes one value by its address, so the page, the panels and undo
   all talk about the same thing. "el.e5.st.size" finds element e5 wherever it
   is; "sec.s2.fill" finds a section. */
export function findSection(s, id) {
  for (const [page, list] of Object.entries(s.sections)) {
    const index = list.findIndex((x) => x.id === id);
    if (index >= 0) return { page, list, index, sec: list[index] };
  }
  return null;
}
export function findEl(s, id) {
  for (const [page, list] of Object.entries(s.sections)) for (const sec of list) {
    const index = sec.els.findIndex((e) => e.id === id);
    if (index >= 0) return { page, sec, index, el: sec.els[index] };
  }
  return null;
}
function walk(s, path) {
  const keys = path.split('.');
  let at = s;
  if (keys[0] === 'el') { at = findEl(s, keys[1])?.el; keys.splice(0, 2); } else if (keys[0] === 'sec') { at = findSection(s, keys[1])?.sec; keys.splice(0, 2); }
  const last = keys.pop();
  for (const k of keys) at = at?.[k];
  return [at, last];
}
export const getAt = (s, path) => { const [at, key] = walk(s, path); return at?.[key]; };
export function setAt(s, path, value) { const [at, key] = walk(s, path); if (at) at[key] = value; }
