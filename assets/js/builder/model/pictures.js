/* The ids of every picture inside a piece of a design, wherever it sits. */
export function pictureIds(part) {
  const found = new Set(), look = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.id === 'string' && v.id.startsWith('img-')) found.add(v.id);
    Object.values(v).forEach(look);
  };
  look(part);
  return found;
}
export const pictureList = (part) => [...pictureIds(part)];
