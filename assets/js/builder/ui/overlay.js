/* The frame, handles and small toolbar around what is chosen. They float over
   the page view, not inside it, so they cannot end up in a download. */
import { FACES } from '../catalog/fonts.js';
import { ELEMENTS } from '../catalog/elements.js';
import { findEl, findSection } from '../model/paths.js';
import { paint } from '../model/paint.js';
import { themeTokens } from '../model/theme.js';
import { esc } from '../model/text.js';
import { act } from './fields.js';
import { icon } from './icons.js';
import { morph } from './morph.js';

const SIDES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
const tool = (name, pic, label, args = [], on = false, off = false) => act(name, icon(pic), args, `bx-t${on ? ' is-on' : ''}`, `aria-label="${label}" title="${label}"${on ? ' aria-pressed="true"' : ''}${off ? ' disabled' : ''}`);

export function createOverlay({ root, canvas, store, session, edit, gesture }) {
  const layer = root.querySelector('[data-overlay]'), stage = root.querySelector('[data-stage]');
  layer.insertAdjacentHTML('beforeend', `<div class="bx-frames"></div><div class="bx-sel" hidden>${SIDES.map((s) => `<i data-side="${s}"></i>`).join('')}</div><div class="bx-secbar" hidden></div><div class="bx-tools" role="toolbar" aria-label="Chosen item" hidden></div>`);
  const frames = layer.querySelector('.bx-frames'), sel = layer.querySelector('.bx-sel'), tools = layer.querySelector('.bx-tools'), secbar = layer.querySelector('.bx-secbar');

  const hex = (c) => { const n = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return `#${n.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`; };
  const inkOnPage = (id) => { const el = canvas.elOf(id)?.querySelector('.txt,.btn'); return el ? hex(getComputedStyle(el).color) : '#000000'; };
  let drawn = '';
  function toolbar(s, v) {
    const all = v.ids.map((id) => findEl(s, id)?.el).filter(Boolean), [el] = all, one = all.length === 1, many = all.length > 1, grouped = many && el.g && all.every((e) => e.g === el.g), words = all.every((e) => e.type === 'text' || e.type === 'button'), { st } = el;
    const w = el.type === 'text' ? edit.words() : null, k = w?.marks, has = (c) => (k ? k.letters.includes(c) : false), theme = themeTokens(s);
    const px = Math.round(edit.sizeOf ? (words ? edit.sizeOf(el.id) * (k?.s ? Number(k.s) : 1) : 0) : 0), font = k?.f || st.font, colour = paint(theme, k?.c || (has('a') ? 't:accent' : st[el.type === 'button' ? 'ink' : 'color'])) || inkOnPage(el.id);
    const bold = k ? (edit.heavy(el) ? !has('n') : has('b')) : edit.heavy(el);
    const text = words ? `<select data-words="font" aria-label="Font"><option value="">Theme font</option>${Object.entries(FACES).map(([id, f]) => `<option value="${id}"${font === id ? ' selected' : ''}>${f.label}</option>`).join('')}</select>
      <span class="bx-step"><button type="button" class="bx-t" data-step="-1" aria-label="Smaller" title="Smaller">&minus;</button><input type="number" data-words="size" value="${px}" min="8" max="220" aria-label="Size"><button type="button" class="bx-t" data-step="1" aria-label="Bigger" title="Bigger">+</button></span>
      ${act('mark', '<b>B</b>', ['b'], `bx-t${bold ? ' is-on' : ''}`, `aria-label="Bold" title="Bold (Ctrl + B)" aria-pressed="${bold}"`)}${act('mark', '<i>I</i>', ['i'], `bx-t${st.italic || has('i') ? ' is-on' : ''}`, `aria-label="Italic" title="Italic (Ctrl + I)" aria-pressed="${st.italic || has('i')}"`)}${act('mark', '<u>U</u>', ['u'], `bx-t${st.under || has('u') ? ' is-on' : ''}`, `aria-label="Underline" title="Underline (Ctrl + U)" aria-pressed="${st.under || has('u')}"`)}
      <label class="bx-dot is-words" title="Word colour"><b style="border-color:${colour}">A</b><input type="color" data-words="color" aria-label="Word colour" value="${colour}"></label>
      ${el.type === 'text' ? `${act('mark', '<span class="bx-mk-h">A</span>', ['h'], `bx-t${has('h') ? ' is-on' : ''}`, 'aria-label="Highlight" title="Highlight"')}${tool('cycle', { center: 'acenter', right: 'aright' }[st.align] || 'aleft', `Align: ${st.align}`, ['align'])}` : ''}` : '';
    const tint = one && ('fill' in st || el.type === 'icon') ? `<label class="bx-dot" title="Colour"><input type="color" data-bind="el.${el.id}.st.${'fill' in st ? 'fill' : 'color'}" aria-label="Colour" value="${paint(theme, st['fill' in st ? 'fill' : 'color']) || theme.ink}"></label>` : '';
    return `<span class="bx-who">${esc(many ? (grouped ? 'Group' : `${all.length} items`) : ELEMENTS[el.type].label)}</span>${text}${tint}
      ${act('panel', `${icon('spark')}Effects`, ['effects'], 'bx-t is-fx', 'aria-label="Effects" title="Effects and animations"')}${many ? tool(grouped ? 'ungroup' : 'group', grouped ? 'ungroup' : 'group', grouped ? 'Ungroup' : 'Group') : ''}
      ${one ? tool('brush', 'brush', 'Copy this look onto something', [], Boolean(v.brush)) : ''}${one && el.type === 'image' && el.pic ? tool('crop', 'crop', 'Move or zoom the picture', [el.id]) : ''}${tool('layer', 'front', 'Bring forward', ['up'])}${tool('layer', 'behind', 'Send back', ['down'])}${tool('duplicate', 'copy', 'Duplicate')}${tool('remove', 'bin', 'Delete')}`;
  }
  const put = (el, l, t, w, h) => { el.style.transform = `translate(${Math.round(l)}px,${Math.round(t)}px)`; if (w !== undefined) { el.style.width = `${w}px`; el.style.height = `${h}px`; } };

  function place() {
    const v = session.get(), s = store.get(), f = stage.getBoundingClientRect(), h = canvas.host.getBoundingClientRect();
    const nodes = v.mode === 'edit' ? v.ids.map(canvas.elOf).filter(Boolean) : [], rects = nodes.map((n) => n.getBoundingClientRect()).filter((r) => r.width);
    sel.hidden = tools.hidden = !rects.length || Boolean(v.crop);
    frames.innerHTML = rects.length > 1 ? rects.map((r) => `<i style="left:${r.left - f.left}px;top:${r.top - f.top}px;width:${r.width}px;height:${r.height}px"></i>`).join('') : '';
    const at = v.mode === 'edit' && v.sec && findSection(s, v.sec), secEl = at && canvas.secOf(v.sec);
    secbar.hidden = !secEl;
    if (secEl) {
      const r = secEl.getBoundingClientRect();
      put(secbar, h.left - f.left, r.top - f.top, r.width, r.height);
      morph(secbar, `<div class="bx-sectools">${esc(at.sec.name)}${act('panel', `${icon('spark')}Effects`, ['effects'], 'bx-t is-fx', 'aria-label="Section effects" title="Effects and animations for this section"')}${tool('line', 'clock', 'Timeline', [], v.line)}${tool('secMove', 'up', 'Move section up', [-1], false, !at.index)}${tool('secMove', 'down', 'Move section down', [1], false, at.index === at.list.length - 1)}${tool('secCopy', 'copy', 'Duplicate section')}${tool('secRemove', 'bin', 'Delete section')}</div>${act('secBelow', `${icon('plus')} Add a section here`, [], 'bx-below')}<i class="bx-stretch" data-stretch title="Drag to change the height"></i>`);
      secbar.firstElementChild.style.top = `${Math.max(6, h.top - r.top + 6)}px`;
    }
    if (!rects.length) return;
    const b = { left: Math.min(...rects.map((r) => r.left)), top: Math.min(...rects.map((r) => r.top)), right: Math.max(...rects.map((r) => r.right)), bottom: Math.max(...rects.map((r) => r.bottom)) };
    put(sel, b.left - f.left, b.top - f.top, b.right - b.left, b.bottom - b.top);
    sel.classList.toggle('is-many', rects.length > 1 || Boolean(findEl(s, v.ids[0])?.el.lock));
    sel.classList.toggle('is-thin', b.bottom - b.top < 34);
    const html = toolbar(s, v);
    if (html !== drawn) { morph(tools, html, document.activeElement); drawn = html; }
    const size = tools.getBoundingClientRect(), gone = b.bottom < h.top + 8 || b.top > h.bottom - 8, above = b.top - size.height - 12, below = b.bottom + 12;
    tools.style.visibility = gone ? 'hidden' : '';
    put(tools, Math.max(4, Math.min(b.left - f.left + (b.right - b.left - size.width) / 2, f.width - size.width - 4)), (above > f.top + 2 ? above : below + size.height < f.bottom ? below : Math.max(f.top, h.top) + 6) - f.top);
  }
  layer.addEventListener('wheel', (e) => { canvas.host.scrollTop += e.deltaY / canvas.zoom(); }, { passive: true });
  layer.addEventListener('pointerdown', (e) => { const { side } = e.target.dataset; if (e.button) return; if (side) gesture.resize(e, side); else if ('stretch' in e.target.dataset) gesture.stretch(e); });
  /* Pressing a toolbar button must not take the cursor out of the words. */
  tools.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  /* Font, size and colour go to the chosen words, or to all of them. */
  tools.addEventListener('input', (e) => { const { words } = e.target.dataset, v = e.target.value; if (!words || (words === 'size' && !(Number(v) >= 8 && Number(v) <= 220))) return; edit.format(words, words === 'size' ? Number(v) : v); });
  tools.addEventListener('click', (e) => { const b = e.target.closest('[data-step]'); if (!b) return; const now = Number(tools.querySelector('[data-words="size"]').value); edit.format('size', Math.max(8, Math.min(220, now + Number(b.dataset.step) * (now >= 40 ? 4 : now >= 24 ? 2 : 1)))); });
  canvas.onMove(place);
  return { place, tools, layer };
}
