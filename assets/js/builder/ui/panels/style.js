/* Style: colours, type and shapes for the whole site. */
import { CUSTOM, PALETTES } from '../../catalog/palettes.js';
import { FONTS } from '../../catalog/fonts.js';
import { STYLE_OPTIONS } from '../../catalog/options.js';
import { choice } from '../fields.js';

export function stylePanel({ state: { style: st } }) {
  const colours = [...Object.entries(PALETTES).map(([id, p]) => [id, p.label, p.accent]), [CUSTOM, 'Your own', st.accent]];
  return `<h2>Style</h2><p class="bx-note">Words stay readable whatever you pick.</p>
  <section>${choice('style.palette', 'Colours', colours, st.palette)}${st.palette === CUSTOM ? `<label class="bx-field" data-key="accent"><span>Your colour</span><input type="color" data-bind="style.accent" value="${st.accent}"></label>` : ''}${choice('style.mood', STYLE_OPTIONS.mood.label, STYLE_OPTIONS.mood.options, st.mood)}</section>
  <section>${choice('style.font', 'Fonts', Object.entries(FONTS).map(([id, f]) => [id, `${f.label}: ${f.note.toLowerCase()}`]), st.font).replace('bx-choice', 'bx-choice bx-stack')}</section>
  <section>${['buttons', 'tiles', 'corners'].map((k) => choice(`style.${k}`, STYLE_OPTIONS[k].label, STYLE_OPTIONS[k].options, st[k])).join('')}</section>
  <section>${choice('style.motion', STYLE_OPTIONS.motion.label, STYLE_OPTIONS.motion.options, st.motion)}${st.motion === 'off' ? '' : choice('style.reveal', STYLE_OPTIONS.reveal.label, STYLE_OPTIONS.reveal.options, st.reveal)}<p class="bx-note">Visitors who ask their device for less movement get none.</p></section>`;
}
