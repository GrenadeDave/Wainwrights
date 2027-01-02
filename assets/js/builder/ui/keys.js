/* The keyboard. SHORTCUTS is also what the help window lists. */
export const SHORTCUTS = [
  ['Ctrl + Z', 'Undo'], ['Ctrl + Shift + Z', 'Redo'], ['Up / Down', 'Choose the block above or below'], ['Enter', 'Type in the chosen block'],
  ['Escape', 'Stop typing, then let go of the block'], ['Alt + Up / Down', 'Move the block'], ['Alt + Left / Right', 'Narrower or wider'], ['Ctrl + D', 'Duplicate the block'], ['Delete', 'Delete the block'],
];
export function bindKeys({ root, canvas, session, actions, say }) {
  document.addEventListener('keydown', (e) => {
    const path = e.composedPath(), el = path[0], inside = path.includes(root);
    if (!inside && el !== document.body) return;
    if (document.querySelector('dialog[open]')) return;
    const cmd = e.ctrlKey || e.metaKey, key = e.key.toLowerCase(), typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.nodeName), v = session.get();
    const run = (name, ...args) => { e.preventDefault(); actions[name](...args); };
    if (cmd && key === 'z') return run(e.shiftKey ? 'redo' : 'undo');
    if (cmd && key === 'y') return run('redo');
    if (cmd && key === 's') { e.preventDefault(); say('Your design saves by itself in this browser.'); return; }
    if (v.mode !== 'edit') return;
    const onPage = path.includes(canvas.host) || el === document.body;
    if (e.key === 'Escape') {
      if (el.isContentEditable) { e.preventDefault(); const b = el.closest('[data-block]'); if (b) b.focus({ preventScroll: true }); else el.blur(); } else if (v.selected && !typing) run('select', null);
      return;
    }
    if (typing && el.isContentEditable && e.key === 'Enter' && !('multi' in el.dataset)) { e.preventDefault(); el.closest('[data-block]')?.focus({ preventScroll: true }); return; }
    if (typing || !v.selected || !onPage) return;
    const follow = () => { const b = canvas.blockEl(session.get().selected); if (b) { b.focus({ preventScroll: true }); canvas.show(session.get().selected); } };
    if (cmd && key === 'd') { run('duplicate'); follow(); return; }
    if (e.altKey && { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'narrower', ArrowRight: 'wider' }[e.key]) { run({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'narrower', ArrowRight: 'wider' }[e.key]); follow(); return; }
    if (cmd || e.altKey) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { run('step', e.key === 'ArrowUp' ? -1 : 1); follow(); return; }
    if (el.closest?.('button,a')) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { run('remove'); follow(); return; }
    if (e.key === 'Enter') { e.preventDefault(); const t = canvas.blockEl(v.selected)?.querySelector('[data-edit]'); if (t) { t.focus(); getSelection().selectAllChildren(t); } }
  });
}
