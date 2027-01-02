import { num } from './field.js';
/* Words light up one by one as the page is scrolled. */
export default {
  id: 'read', label: 'Words light up', group: 'scroll', for: ['text'],
  fields: { dim: num('Before that', 5, 60, 18, { unit: '%' }), start: num('Starts at', 0, 90, 20, { unit: '%' }), end: num('All lit at', 10, 100, 60, { unit: '%' }) },
  css: '.fx-read .lt{transition:opacity .25s}',
  run(el, p, env) {
    var box = env.skin, was = box.innerHTML, list = [], words = [], walk = document.createTreeWalker(box, 4), raf = 0, view = env.scroller, pin = el.closest('.pin');
    while (walk.nextNode()) list.push(walk.currentNode);
    list.forEach(function (t) { var f = document.createDocumentFragment(); t.nodeValue.split(/(\s+)/).forEach(function (w) { if (!w.trim()) { f.append(w); return; } var s = document.createElement('span'); s.className = 'lt'; s.textContent = w; words.push(s); f.append(s); }); t.replaceWith(f); });
    function seen() {
      var h = view ? view.getBoundingClientRect() : { top: 0, height: window.innerHeight }, e = el.getBoundingClientRect();
      if (pin) { var r = pin.getBoundingClientRect(), s = pin.firstElementChild, b = s.getBoundingClientRect(), room = r.height - b.height; if (room > 20) return (h.top + (parseFloat(s.style.top) || 0) * (b.width / (s.offsetWidth || 1)) - r.top) / room; }
      return (h.top + h.height - e.top) / (h.height + e.height);
    }
    function place() { raf = 0; var k = (seen() * 100 - p.start) / Math.max(1, p.end - p.start) * words.length; words.forEach(function (w, i) { w.style.opacity = Math.max(p.dim / 100, Math.min(1, k - i)); }); }
    function on() { if (!raf) raf = requestAnimationFrame(place); }
    (view || window).addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); on();
    return function () { (view || window).removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); box.innerHTML = was; };
  },
};
