/* Shows a hover effect without a mouse: an imaginary pointer circles the thing.
   Returns a function that stops it. */
export function pretend(els, ms) {
  const t0 = performance.now(), send = (to, name, at = {}) => to.dispatchEvent(new PointerEvent(name, { ...at, pointerType: 'mouse' }));
  let raf = 0, live = true;
  const stop = () => { if (!live) return; live = false; cancelAnimationFrame(raf); for (const el of els) { el.classList.remove('is-demo'); send(el, 'pointerleave'); } send(window, 'pointermove', { clientX: -9999, clientY: -9999 }); };
  const turn = (now) => {
    const a = (now - t0) / 420;
    for (const el of els) { el.classList.add('is-demo'); const r = el.getBoundingClientRect(), at = { clientX: r.left + r.width * (0.5 + 0.42 * Math.sin(a)), clientY: r.top + r.height * (0.5 + 0.38 * Math.sin(a * 1.7)) }; send(el, 'pointermove', at); send(window, 'pointermove', at); }
    if (now - t0 < ms) raf = requestAnimationFrame(turn); else stop();
  };
  raf = requestAnimationFrame(turn);
  return stop;
}
/* In the editor, hover styles also answer to that pointer. */
export const pretendCss = (sheet) => sheet.replace(/(\.fx-\w+):hover/g, '$1:is(:hover,.is-demo)');
