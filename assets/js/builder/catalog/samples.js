/* The starting words of every ready-made piece, so the Finish panel can tell
   what has not been replaced yet. Short labels people may well keep are not
   counted. */
import { SECTIONS } from './sections/index.js';
import { PARTS } from './parts.js';
const KEEP = /^(Welcome|Get in touch|What we do|Why choose us|Common questions|Our work|A little about us|What customers say|Ready to get started\?|In the shop|Simple prices|Starter|Most popular|The lot)$/;
let made = null;
export function SAMPLES() {
  if (made) return made;
  const els = [...Object.values(SECTIONS).flatMap((x) => x.make({}).els.flat()), ...Object.values(PARTS).flatMap((x) => x.make())];
  made = new Set(els.flatMap((e) => [e.text?.[0]?.[0], ...(e.items || []).map((r) => r.a)]).filter((t) => t && !KEEP.test(t)));
  return made;
}
