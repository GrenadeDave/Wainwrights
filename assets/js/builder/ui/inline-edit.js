/* Typing straight onto the page. The words go to the address on the element. */
import { BLOCKS } from '../catalog/blocks.js';
import { LISTS } from '../catalog/items.js';
import { findBlock, getAt, setAt } from '../model/paths.js';

const LIMITS = { 'business.name': 80, 'legal.privacy': 6000, 'legal.terms': 6000 };
function limitOf(s, path) {
  const k = path.split('.');
  if (k[0] === 'items') return LISTS[k[1]].fields.find((f) => f.key === k[3]).max;
  if (k[0] === 'block') return BLOCKS[findBlock(s, k[1]).block.type].fields.find((f) => f.key === k[3]).max;
  for (const def of Object.values(BLOCKS)) for (const f of def.fields) if (f.bind === path) return f.max;
  return LIMITS[path] || 400;
}
function read(el) {
  let out = '';
  const walk = (n) => n.childNodes.forEach((c) => { if (c.nodeType === 3) out += c.nodeValue; else if (c.nodeName === 'BR') out += '\n'; else { if (c.nodeName === 'DIV' && out && !out.endsWith('\n')) out += '\n'; walk(c); } });
  walk(el);
  return out.replace(/\u00a0/g, ' ');
}

export function createInlineEdit({ canvas, store, say }) {
  const { site } = canvas, field = (e) => e.target.closest?.('[data-edit]');
  const save = (el) => {
    const path = el.dataset.edit;
    let text = read(el);
    if (!text.trim()) { text = ''; if (el.childNodes.length) el.textContent = ''; }
    if (!('multi' in el.dataset)) text = text.replace(/\n/g, ' ');
    /* Clicking starting words without changing them must not turn them into the person's own. */
    if (el.dataset.was === text) return;
    el.dataset.was = text;
    store.change('typing', (d) => setAt(d, path, text), { key: `text:${path}`, from: 'page' });
  };
  site.addEventListener('focusin', (e) => { const el = field(e); if (el) el.dataset.was = read(el); });
  site.addEventListener('input', (e) => { const el = field(e); if (el) save(el); });
  site.addEventListener('focusout', (e) => { const el = field(e); if (!el) return; save(el); delete el.dataset.was; queueMicrotask(() => canvas.draw()); });
  site.addEventListener('beforeinput', (e) => {
    const el = field(e);
    if (!el || !e.inputType.startsWith('insert')) return;
    if (/insert(Paragraph|LineBreak)/.test(e.inputType) && !('multi' in el.dataset)) { e.preventDefault(); return; }
    const added = e.data ?? e.dataTransfer?.getData('text/plain') ?? '', max = limitOf(store.get(), el.dataset.edit);
    if (added && !e.isComposing && read(el).length + added.length > max && !String(el.getRootNode().getSelection?.() ?? getSelection())) { e.preventDefault(); say(`That line holds ${max} characters at most.`); }
  });
  site.addEventListener('paste', (e) => {                    // words only, never someone else's formatting
    const el = field(e);
    if (!el) return;
    e.preventDefault();
    let text = e.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n');
    if (!('multi' in el.dataset)) text = text.replace(/\s*\n\s*/g, ' ');
    document.execCommand('insertText', false, text.slice(0, Math.max(0, limitOf(store.get(), el.dataset.edit) - read(el).length)));
  });
  return { value: (path) => getAt(store.get(), path) };
}
