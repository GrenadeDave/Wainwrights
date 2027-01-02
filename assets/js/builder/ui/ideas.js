/* Help with writing: lines made from the business's own details, in three
   tones. Nothing is sent anywhere, unless the writing service in config.js is on
   and the person asks it for new ones. */
import { TONES } from '../catalog/phrases.js';
import { ideasFor, townOf } from '../model/phrases.js';
import { findEl } from '../model/paths.js';
import { plain } from '../model/runs.js';
import { tradeOf } from '../catalog/trades.js';
import { canWrite, writeWords } from '../store/remote.js';
import { esc } from '../model/text.js';
import { createDialog } from './dialog.js';

const roleOf = (el) => (el.type === 'button' ? 'button' : el.st.role === 'h3' ? 'h2' : el.st.role);
const WHAT = { h1: 'a headline', h2: 'a heading', p: 'a few sentences', button: 'button words' };
export function createIdeas({ root, store, actions, say }) {
  const win = createDialog(root, 'ideas', 'Help me write this');
  let id = '', tone = 'plain', fresh = null, notes = '', busy = false;
  function draw() {
    const s = store.get(), { el } = findEl(s, id), role = roleOf(el), list = fresh || ideasFor(s, role, tone), b = s.business, gaps = [!b.trade && 'kind of work', !b.name.trim() && 'name', !b.address.trim() && 'town'].filter(Boolean);
    win.title(`Ideas for ${WHAT[role]}`);
    win.body.innerHTML = `<p class="bx-note">Now: “${esc((el.type === 'button' ? el.label : plain(el.text)).slice(0, 120))}”</p><div class="bx-seg" role="group" aria-label="Tone">${TONES.map(([t, name]) => `<button type="button" data-tone="${t}" aria-pressed="${t === tone}">${name}</button>`).join('')}</div><div class="bx-ideas">${list.map((x, i) => `<button type="button" data-idea="${i}">${esc(x)}</button>`).join('')}</div>${canWrite() ? `<label class="bx-field"><span>Anything it should mention</span><input type="text" maxlength="300" data-notes value="${esc(notes)}" placeholder="Open on Sundays, kids welcome"></label><button type="button" class="bx-btn bx-wide" data-write${busy ? ' disabled' : ''}>${busy ? 'Writing…' : 'Write new ones for me'}</button><p class="bx-note">An AI writes these from your business name, kind of work, town and the line above. Check that they are true.</p>` : ''}${gaps.length && role !== 'button' ? `<p class="bx-note">Add your ${gaps.join(', ').replace(/, ([^,]*)$/, ' and $1')} under Business for ideas that fit you better.</p><button type="button" class="bx-btn" data-business>Open Business</button>` : ''}`;
  }
  async function write() {
    const s = store.get(), { el } = findEl(s, id), b = s.business, mine = id;
    busy = true; draw();
    try { const made = await writeWords({ role: roleOf(el), tone, name: b.name, work: b.trade ? tradeOf(b.trade).label : '', town: townOf(b.address), now: el.type === 'button' ? el.label : plain(el.text), notes }); if (mine === id && made.length) fresh = made; else if (!made.length) say('Nothing came back. Try again.'); } catch (err) { say(err.message); }
    busy = false; if (win.box.open) draw();
  }
  win.body.addEventListener('input', (e) => { if ('notes' in e.target.dataset) notes = e.target.value; });
  win.body.addEventListener('click', (e) => {
    const at = (k) => e.target.closest(`[data-${k}]`);
    if (at('tone')) { tone = at('tone').dataset.tone; fresh = null; draw(); win.body.querySelector(`[data-tone="${tone}"]`).focus(); }
    if (at('write')) write();
    if (at('business')) { win.close(); actions.panel('business'); }
    if (at('idea')) { const words = at('idea').textContent; store.change('new words', (d) => { const { el } = findEl(d, id); if (el.type === 'button') el.label = words; else el.text = [[words, '']]; }); win.close(); say('Done. Change it until it sounds like you.', { undo: true }); }
  });
  return { open(x) { id = x; fresh = null; draw(); win.open(); } };
}
