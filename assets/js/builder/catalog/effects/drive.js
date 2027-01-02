import { flag, num, pick } from './field.js';
/* Moves, turns, grows or fades in step with the scroll bar. In a section that
   stays on screen it follows that section's own stretch of scrolling. */
export default {
  id: 'drive', label: 'Follow the scroll', group: 'scroll',
  fields: {
    from: pick('Comes from', [['left', 'The left'], ['right', 'The right'], ['down', 'Below'], ['up', 'Above'], ['', 'Stays in place']]), far: num('How far', 0, 1200, 260, { unit: 'px' }),
    size: num('Size at the start', 10, 300, 100, { unit: '%' }), turn: num('Turned at the start', -360, 360, 0, { step: 5, unit: '°' }), fade: flag('Fades in', true), start: num('Starts at', 0, 95, 5, { unit: '%' }), end: num('Arrives at', 5, 100, 45, { unit: '%' }), out: flag('Leaves again at the end', false),
  },
  css: '.fx-drive{will-change:transform}',
  run(el, p, env) {
    var raf = 0, box = env.scroller, inner = el.querySelector('.a'), pin = el.closest('.pin'), x = { left: -1, right: 1 }[p.from] || 0, y = { up: -1, down: 1 }[p.from] || 0;
    function seen() {
      var gr = el.parentElement, g = gr.getBoundingClientRect(), z = g.width / (gr.offsetWidth || 1) || 1, h = box ? box.getBoundingClientRect() : { top: 0, height: window.innerHeight };
      if (pin) { var r = pin.getBoundingClientRect(), s = pin.firstElementChild, room = r.height - s.getBoundingClientRect().height; if (room > 20) return (h.top + (parseFloat(s.style.top) || 0) * z - r.top) / room; }
      return (h.top + h.height - g.top - el.offsetTop * z) / (h.height + el.offsetHeight * z);
    }
    function place() {
      raf = 0;
      var at = seen() * 100, left = Math.max(0, Math.min(1, 1 - (at - p.start) / Math.max(1, p.end - p.start))), back = p.out ? Math.max(0, Math.min(1, (at - 75) / 20)) : 0, k = left * left * (3 - 2 * left) - back, a = Math.abs(k);
      if (env.held()) { k = 0; a = 0; }
      el.style.transform = a < 0.001 ? '' : 'translate(' + (x * p.far * k).toFixed(1) + 'px,' + (y * p.far * k).toFixed(1) + 'px) scale(' + (1 + (p.size / 100 - 1) * a).toFixed(3) + ') rotate(' + (p.turn * k).toFixed(1) + 'deg)';
      inner.style.opacity = p.fade ? (1 - a).toFixed(3) : '';
    }
    function on() { if (!raf) raf = requestAnimationFrame(place); }
    (box || window).addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); on();
    return function () { (box || window).removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); el.style.transform = ''; inner.style.opacity = ''; };
  },
};
