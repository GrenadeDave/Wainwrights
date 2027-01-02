/* Picture slider: scrolls by finger or arrows, and by itself if asked to. */
export default {
  run(el, env) {
    var track = el.querySelector('.sl-t'), all = track.children, dots = el.querySelectorAll('.sl-d button'), hold = el.querySelector('.sl-p'), auto = Number(el.getAttribute('data-auto')) * 1000, at = 0, timer = 0, paused = env.calm || !auto, over = false, raf = 0;
    function mark() { raf = 0; at = Math.round(track.scrollLeft / (track.clientWidth || 1)); dots.forEach(function (d, i) { if (i === at) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); for (var i = 0; i < all.length; i += 1) all[i].inert = i !== at; }
    function go(i) { var to = (i + all.length) % all.length; track.scrollTo({ left: to * track.clientWidth, behavior: env.calm ? 'auto' : 'smooth' }); }
    function tick() { clearInterval(timer); if (!paused && !over) timer = setInterval(function () { go(at + 1); }, auto); if (hold) { hold.setAttribute('aria-pressed', String(paused)); hold.setAttribute('aria-label', paused ? 'Start the slides' : 'Stop the slides'); } }
    function click(e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b === hold) { paused = !paused; tick(); return; }
      if (b.hasAttribute('data-by')) go(at + Number(b.getAttribute('data-by')));
      else go([].indexOf.call(dots, b));
      tick();
    }
    function inn() { over = true; tick(); } function out() { over = false; tick(); }
    function scroll() { if (!raf) raf = requestAnimationFrame(mark); }
    el.addEventListener('click', click); track.addEventListener('scroll', scroll, { passive: true });
    el.addEventListener('pointerenter', inn); el.addEventListener('pointerleave', out); el.addEventListener('focusin', inn); el.addEventListener('focusout', out);
    mark(); tick();
    return function () { clearInterval(timer); cancelAnimationFrame(raf); el.removeEventListener('click', click); track.removeEventListener('scroll', scroll); el.removeEventListener('pointerenter', inn); el.removeEventListener('pointerleave', out); el.removeEventListener('focusin', inn); el.removeEventListener('focusout', out); for (var i = 0; i < all.length; i += 1) all[i].inert = false; };
  },
};
