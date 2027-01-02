/* Finish: what is missing, sending the plan, and taking the files away. */
import { checkDesign } from '../../model/checks.js';
import { esc } from '../../model/text.js';
import { speedOf, weigh } from '../../model/speed.js';
import { canSendDesign } from '../../store/remote.js';
import { act } from '../fields.js';
import { icon } from '../icons.js';

const GRADE = { fast: 'Fast', good: 'Good', slow: 'Slow' };
function speedPart(s, picture) {
  const r = speedOf(s, (id) => picture(id)?.blob.size || 0);
  return `<section data-key="speed"><h3>Speed</h3><div class="bx-sum"><b>${GRADE[r.grade]}</b><span>About ${Math.max(0.6, r.secs).toFixed(1)} seconds for ${esc(r.worst.label)}, the heaviest page (${weigh(r.worst.bytes)}), on a middling phone connection.</span></div>${r.notes.length ? `<ul class="bx-todo">${r.notes.map((n) => `<li>${n.pics ? `<p>${esc(n.text)}</p>${act('lighten', 'Make them lighter', [n.pics])}` : `<button type="button" data-goto="${esc(JSON.stringify(n.page ? { page: n.page } : { panel: n.panel, focus: 'style.font' }))}">${esc(n.text)}</button>`}</li>`).join('')}</ul>` : ''}</section>`;
}
export function finishPanel({ state: s, picture }) {
  const left = checkDesign(s), file = (what, label, main) => `<button type="button" class="bx-btn bx-wide${main ? ' is-main' : ''}" data-file="${what}">${label}</button>`;
  return `<h2>Finish</h2>
  <section data-key="left">${left.length ? `<h3>Still to do (${left.length})</h3><ul class="bx-todo">${left.map((n) => `<li><button type="button" data-goto="${esc(JSON.stringify(n.go))}">${esc(n.text)}</button></li>`).join('')}</ul>` : '<p class="bx-good">Nothing is missing. It is ready to show people.</p>'}</section>
  ${speedPart(s, picture)}
  <section data-key="send"><h3>Have us build it</h3><p>Your plan opens in our estimate form. You can read it, change it and add your details before anything is sent.</p>${file('send', 'Ask for an estimate', true)}${canSendDesign() ? '<label class="bx-toggle"><input type="checkbox" data-send-design checked><span>Send the design too<small>We keep a private copy, pictures included, to open it exactly as you made it. Anyone with its link can see it.</small></span></label>' : '<p class="bx-note">The form sends the written plan, not the design itself. Save the design file below too, and email it to us so we can open exactly what you made.</p>'}</section>
  <section data-key="keep"><h3>Keep your design</h3>${file('design', 'Save the design file')}${file('open', 'Open a design file')}<p class="bx-note">Your work is kept in this browser only. The file is your backup, and moves it to another computer.</p></section>
  <section data-key="files"><h3>Take the website</h3>${file('zip', 'Download the website (.zip)')}${file('single', 'Download as one file (.html)')}<p class="bx-note">These are finished pages that work on any web host.</p></section>
  <section data-key="vers"><h3>Versions</h3>${act('panel', `${icon('clock')}Saved versions`, ['versions'], 'bx-btn bx-wide')}</section>
  <section data-key="over">${act('startOver', 'Start over', [], 'bx-btn bx-wide')}</section>`;
}
