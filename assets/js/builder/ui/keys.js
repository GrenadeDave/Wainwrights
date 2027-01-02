/* The keyboard. SHORTCUTS is also what the help window lists. */
export const SHORTCUTS = [
  ['Ctrl + Z', 'Undo'], ['Ctrl + Shift + Z', 'Redo'], ['Arrow keys', 'Move what is chosen'], ['Shift + arrows', 'Move it further'], ['Alt + arrows', 'Make it bigger or smaller'],
  ['Enter', 'Type in it'], ['Escape', 'Stop typing, then let go'], ['Shift + click', 'Choose more than one'], ['Alt while dragging', 'Place it without snapping'], ['Shift while resizing', 'Keep the proportions'],
  ['Ctrl + D', 'Duplicate'], ['Ctrl + C, X, V', 'Copy, cut, paste'], ['Ctrl + G', 'Group'], ['Ctrl + Shift + G', 'Ungroup'], ['Ctrl + ]', 'Bring forward'], ['Ctrl + [', 'Send back'], ['Ctrl + A', 'Choose everything in the section'],
  ['Ctrl + B, I, U', 'Bold, italic, underline'], ['Ctrl + K', 'Search everything'], ['Ctrl + Alt + C, V', 'Copy and paste a look'], ['Delete', 'Delete'],
];
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
export function bindKeys({ root, canvas, session, actions, edit, menu, say }) {
  document.addEventListener('keydown', (e) => {
    const path = e.composedPath(), el = path[0], inside = path.includes(root);
    if ((!inside && el !== document.body) || document.querySelector('dialog[open]') || e.defaultPrevented) return;
    const cmd = e.ctrlKey || e.metaKey, key = e.key.toLowerCase(), typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.nodeName), v = session.get();
    const run = (name, ...args) => { e.preventDefault(); actions[name](...args); };
    if (cmd && key === 'z') return run(e.shiftKey ? 'redo' : 'undo');
    if (cmd && key === 'y') return run('redo');
    if (cmd && key === 'k') return run('find');
    if (cmd && e.altKey && /^Key[CV]$/.test(e.code)) return run(e.code === 'KeyC' ? 'copyLook' : 'pasteLook');
    if (cmd && key === 's') { e.preventDefault(); say('Your design saves by itself in this browser.'); return; }
    if (v.mode !== 'edit') { if (e.key === 'Escape') run('mode', 'edit'); return; }
    const some = v.ids.length > 0, mark = cmd && { b: 'b', i: 'i', u: 'u' }[key];
    if (mark && (el.isContentEditable || (some && !(typing && path.includes(root.querySelector('[data-panel]')))))) { e.preventDefault(); edit.mark(mark); return; }
    if (e.key === 'Escape') { if (menu.close()) return; if (v.crop || v.brush || v.arm) { session.set({ crop: null, brush: null, arm: null }); return; } if (v.typing) { e.preventDefault(); edit.end(); } else if (!typing && (some || v.sec)) run('nothing'); else if (!typing && v.full) session.set({ full: false }); return; }
    if (typing || !(path.includes(canvas.host) || path.includes(root.querySelector('[data-overlay]')) || el === document.body)) return;
    if (cmd) {
      const what = { d: ['duplicate'], c: ['copy'], x: ['cut'], v: ['paste'], a: ['all'], g: [e.shiftKey ? 'ungroup' : 'group'], ']': ['layer', e.shiftKey ? 'front' : 'up'], '[': ['layer', e.shiftKey ? 'back' : 'down'], '}': ['layer', 'front'], '{': ['layer', 'back'] }[key];
      if (what && (some || /[vad]/.test(key) || (key === 'c' && some))) run(...what);
      return;
    }
    const by = ARROWS[e.key];
    if (by && some) { const far = e.shiftKey ? 4 : 1; if (e.altKey) run('stretch', by[0] * far, by[1] * far); else run('nudge', by[0] * far, by[1] * far); return; }
    if (el.closest?.('button,a') && path.includes(root.querySelector('[data-overlay]'))) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && (some || v.sec)) { run('remove'); return; }
    if (e.key === 'Enter' && v.ids.length === 1) { e.preventDefault(); const t = canvas.elOf(v.ids[0])?.querySelector('[data-edit]'); if (t) edit.begin(t.dataset.edit); }
  });
}
