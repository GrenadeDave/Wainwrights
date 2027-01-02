/* What a design actually uses, so a download carries nothing else. */
import { FACES, FONTS } from '../catalog/fonts.js';
import { EFFECTS } from '../catalog/effects/index.js';
import { runFaces } from '../model/runs.js';
import { pagesOn } from '../model/pages.js';

const shown = (s) => pagesOn(s).flatMap((p) => s.sections[p.id]);
export function facesUsed(s) {
  const ids = new Set([FONTS[s.style.font].head, FONTS[s.style.font].body, ...shown(s).flatMap((sec) => sec.els.flatMap((e) => [e.st.font, ...(e.text ? runFaces(e.text) : [])])).filter(Boolean)]);
  return [...ids].map((id) => FACES[id]).filter((f) => f.file);
}
export function effectsUsed(s) {
  const ids = new Set([s.style.enter, ...shown(s).flatMap((sec) => [sec.back?.id, sec.enter?.id, ...sec.els.flatMap((e) => e.fx.map((p) => p.id))])].filter(Boolean));
  return [...ids].map((id) => EFFECTS[id]);
}
