/* Typing straight onto the page. The words go to the address on the element. */
import { findEl, getAt, setAt } from '../model/paths.js';
import { phoneSize } from '../model/phone.js';
import { cleanRuns, dropMarks, marksIn, plain, setMark, toggleMark } from '../model/runs.js';
import { getCaret, rangeOf, readRuns, setCaret } from './caret.js';

const LIMITS = { 'business.name': 80, 'legal.privacy': 6000, 'legal.terms': 6000 };
const limitOf = (path) => LIMITS[path] || { text: 4000, label: 80, q: 200, a: 1200 }[path.split('.').pop()] || 400;
const isRuns = (path) => path.startsWith('el.') && path.endsWith('.text');

export function createInlineEdit({ canvas, store, session, say }) {
  const { site, shadow } = canvas, now = () => session.get().typing, field = () => now() && site.querySelector(`[data-edit="${now()}"]`);
  const oneLine = (path) => !isRuns(path) && !/(\.a|legal\.\w+)$/.test(path);

  /* Start typing. at: { x, y } puts the cursor there; otherwise all is chosen. */
  function begin(path, at = null) {
    kept = null;
    session.set({ typing: path });
    const el = field();
    if (!el) return;
    el.focus({ preventScroll: true });
    const spot = at && (document.caretPositionFromPoint?.(at.x, at.y, { shadowRoots: [shadow] }) || shadow.caretRangeFromPoint?.(at.x, at.y) || null), node = spot?.offsetNode || spot?.startContainer;
    if (node && el.contains(node)) (shadow.getSelection ? shadow.getSelection() : document.getSelection()).collapse(node, spot.offset ?? spot.startOffset);
    else setCaret(shadow, el, at ? [1e6, 1e6] : [0, 1e6]);
  }
  function end() { if (now()) { const el = field(); kept = null; paintKept(); session.set({ typing: null }); el?.blur(); } }

  function save(el) {
    const path = el.dataset.edit, runs = readRuns(el);
    let value = isRuns(path) ? cleanRuns(runs) : plain(runs);
    if (oneLine(path)) value = value.replace(/\n/g, ' ');
    if (!plain(runs).trim() && el.childNodes.length && !el.querySelector('li')) el.textContent = '';
    if (JSON.stringify(value) === JSON.stringify(getAt(store.get(), path))) return;
    store.change('typing', (d) => setAt(d, path, value), { key: `text:${path}`, from: 'page' });
  }
  site.addEventListener('input', (e) => { const el = e.target.closest?.('[data-edit]'); if (el && !e.isComposing) save(el); });
  site.addEventListener('compositionend', (e) => { const el = e.target.closest?.('[data-edit]'); if (el) save(el); });
  site.addEventListener('focusout', (e) => { const el = e.target.closest?.('[data-edit]'); if (!el || el.dataset.edit !== now()) return; save(el); setTimeout(() => { if (shadow.activeElement !== el && el.dataset.edit === now() && !document.querySelector('.bx-tools:focus-within')) { kept = null; paintKept(); session.set({ typing: null }); } }); });
  const put = (text) => document.execCommand('insertText', false, text);
  site.addEventListener('beforeinput', (e) => {
    const el = e.target.closest?.('[data-edit]');
    if (!el || !e.inputType.startsWith('insert')) return;
    const path = el.dataset.edit, newLine = /insert(Paragraph|LineBreak)/.test(e.inputType);
    if (newLine && oneLine(path)) { e.preventDefault(); return; }
    /* A list shows its new line at once. */
    if (newLine && el.querySelector('li')) {
      e.preventDefault();
      const at = getCaret(shadow, el), t = getAt(store.get(), path), cut = (from, to) => { let n = 0; return t.flatMap(([w, m]) => { const a = Math.max(0, from - n), b = Math.max(0, Math.min(w.length, to - n)); n += w.length; return b > a ? [[w.slice(a, b), m]] : []; }); };
      store.change('typing', (d) => setAt(d, path, cleanRuns([...cut(0, at[0]), ['\n', ''], ...cut(at[1], 1e6)])), { key: `text:${path}` });
      canvas.draw({ redraw: true }); field().focus({ preventScroll: true }); setCaret(shadow, field(), [at[0] + 1, at[0] + 1]);
      return;
    }
    const added = e.data ?? '', max = limitOf(path);
    if (added && !e.isComposing && plain(readRuns(el)).length + added.length > max) { e.preventDefault(); say(`That holds ${max} characters at most.`); }
  });
  site.addEventListener('paste', (e) => {                    // words only, never someone else's formatting
    const el = e.target.closest?.('[data-edit]');
    if (!el) return;
    e.preventDefault();
    let text = e.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n');
    if (oneLine(el.dataset.edit)) text = text.replace(/\s*\n\s*/g, ' ');
    put(text.slice(0, Math.max(0, limitOf(el.dataset.edit) - plain(readRuns(el)).length)));
  });
  site.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---- how the words look: the chosen words, or all of them ---- */
  let kept = null;                                           // the last words chosen, while the toolbar has the cursor
  const own = (path) => isRuns(path || '');
  const paintKept = () => { if (!globalThis.Highlight) return; const el = field(), r = kept && shadow.activeElement !== el && el && rangeOf(el, kept); if (r) CSS.highlights.set('bx-kept', new Highlight(r)); else CSS.highlights.delete('bx-kept'); };
  document.addEventListener('selectionchange', () => {
    const el = own(now()) && field();
    if (!el) { if (kept) { kept = null; paintKept(); } return; }
    if (shadow.activeElement !== el) { paintKept(); return; }
    const at = getCaret(shadow, el), next = at && at[0] !== at[1] ? at : null;
    if (next?.join() === kept?.join()) return;
    kept = next; paintKept(); canvas.moved();
  });
  /* The words being styled: { path, from, to, marks }, or null for all of them. */
  function words() {
    const path = now();
    if (!own(path) || !kept) return null;
    return { path, from: kept[0], to: kept[1], marks: marksIn(getAt(store.get(), path), ...kept) };
  }
  const texts = () => session.get().ids.filter((id) => /text|button/.test(findEl(store.get(), id)?.el.type));
  const heavy = (el) => Number(el.st.weight || (el.type === 'text' && el.st.role === 'p' ? 400 : 800)) >= 600;
  const again = (typing) => { canvas.draw({ redraw: true }); if (typing && kept) { field().focus({ preventScroll: true }); setCaret(shadow, field(), kept); } else paintKept(); };
  /* b, i, u, a (main colour) and h (highlight) */
  function mark(m) {
    const w = words();
    if (w) {
      store.change('style some words', (d) => {
        const { el } = findEl(d, w.path.split('.')[1]), all = { i: 'italic', u: 'under' }[m];
        /* Already on for everything: hand it to the words, then switch it there. */
        if (all && el.st[all]) { el.st[all] = false; el.text = toggleMark(dropMarks(el.text, [m]), 0, 1e6, m); }
        el.text = toggleMark(el.text, w.from, w.to, m === 'b' && heavy(el) ? 'n' : m);
      });
      again(true);
      return;
    }
    const ids = texts(), typing = Boolean(now()) && shadow.activeElement === field();
    if (!ids.length) return;
    const caret = typing && getCaret(shadow, field()), first = findEl(store.get(), ids[0]).el;
    store.change('style the words', (d) => ids.forEach((id) => {
      const { el } = findEl(d, id), key = { i: 'italic', u: 'under' }[m];
      if (key) { el.st[key] = !first.st[key]; if (el.text) el.text = dropMarks(el.text, [m]); } else if (m === 'b') { el.st.weight = heavy(first) ? '400' : '800'; if (el.text) el.text = dropMarks(el.text, ['b', 'n']); } else if (el.text) el.text = toggleMark(el.text, 0, 1e6, m);
    }));
    if (caret) { canvas.draw({ redraw: true }); field().focus({ preventScroll: true }); setCaret(shadow, field(), caret); }
  }
  /* kind: size (in px), color, font */
  function format(kind, value) {
    const w = words(), ids = texts(), size = session.key() === 'p' ? 'psize' : 'size', k = { size: 's', color: 'c', font: 'f' }[kind];
    if (w) {
      store.change(`change the ${kind}`, (d) => { const { el } = findEl(d, w.path.split('.')[1]); el.text = setMark(el.text, w.from, w.to, k, kind === 'size' ? value / sizeOf(el.id) : value); }, { key: `words:${kind}:${w.from}`, from: 'page' });
      again(false);
      return;
    }
    store.change(`change the ${kind}`, (d) => ids.forEach((id) => {
      const { el } = findEl(d, id), key = kind === 'size' ? (el.type === 'text' ? size : 'size') : kind === 'color' ? (el.type === 'button' ? 'ink' : 'color') : 'font';
      el.st[key] = value;
      if (el.text) el.text = dropMarks(el.text, kind === 'color' ? ['c', 'a'] : [k]);
    }), { key: `words:${kind}:${ids.join()}`, from: 'panel' });
  }
  /* The size on the screen size being edited. */
  function sizeOf(id) { const { el } = findEl(store.get(), id); if (el.type !== 'text' || session.key() === 'f') return el.st.size; return el.st.psize || phoneSize(el.st.size); }
  return { begin, end, mark, format, words, sizeOf, heavy };
}
