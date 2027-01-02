/* Every effect, one file each. To add one: copy a file, give it an id, and list
   it here. It then shows in the panel, works in the editor and is packed into
   downloads, which only carry the effects they use.

   fields  settings, drawn by the panel       vars   settings as CSS values
   css     its styles                         layer  a piece added inside the element
   run     optional script. It is copied into downloads as text, so it may only
           use what it is given and must return a function that undoes it. */
import move from './move.js';
import fade from './fade.js';
import zoom from './zoom.js';
import blur from './blur.js';
import flip from './flip.js';
import wipe from './wipe.js';
import words from './words.js';
import typed from './typed.js';
import count from './count.js';
import glow from './glow.js';
import shine from './shine.js';
import beam from './beam.js';
import float from './float.js';
import pulse from './pulse.js';
import spin from './spin.js';
import wiggle from './wiggle.js';
import flow from './flow.js';
import ticker from './ticker.js';
import magnetic from './magnetic.js';
import tilt from './tilt.js';
import lift from './lift.js';
import grow from './grow.js';
import fill from './fill.js';
import spot from './spot.js';
import zoomin from './zoomin.js';
import confirm from './confirm.js';
import ripple from './ripple.js';
import confetti from './confetti.js';
import press from './press.js';
import parallax from './parallax.js';
import drive from './drive.js';
import read from './read.js';
import aurora from './aurora.js';
import stars from './stars.js';
import bubbles from './bubbles.js';
import dots from './dots.js';

export const EFFECTS = Object.fromEntries([move, fade, zoom, blur, flip, wipe, words, typed, count, glow, shine, beam, float, pulse, spin, wiggle, flow, ticker, magnetic, tilt, lift, grow, fill, spot, zoomin, confirm, ripple, confetti, press, parallax, drive, read, aurora, stars, bubbles, dots].map((e) => [e.id, e]));
export const EFFECT_GROUPS = [['hover', 'Under the pointer'], ['click', 'When pressed'], ['loop', 'All the time'], ['enter', 'First time it is seen'], ['scroll', 'While scrolling']];
export const fitsType = (e, type) => e.group !== 'back' && (!e.for || e.for.includes(type));
export const effectsFor = (type) => Object.values(EFFECTS).filter((e) => fitsType(e, type));
export const BACKS = Object.values(EFFECTS).filter((e) => e.group === 'back');
/* Entrances that suit a whole section, not only words. */
export const SECTION_ENTERS = Object.values(EFFECTS).filter((e) => e.group === 'enter' && !e.for);
export const startingEffect = (id) => ({ id, ...Object.fromEntries(Object.entries(EFFECTS[id].fields).map(([k, f]) => [k, f.def])) });
