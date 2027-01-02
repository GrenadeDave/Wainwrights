/* The saved design: everything needed to carry on editing, pictures included. */
const KIND = 'wainwrights-website-design';
export const writeDesign = (state, pictures) => JSON.stringify({ kind: KIND, state, pictures }, null, 1);
/* Also accepts project.json from the first editor. */
export function readDesign(text) {
  const raw = JSON.parse(text), state = raw?.kind === KIND ? raw.state : raw;
  if (!state || typeof state !== 'object' || !(state.business || state.state?.business)) throw new Error('not a design');
  return { state, pictures: raw.kind === KIND ? raw.pictures : {} };
}
