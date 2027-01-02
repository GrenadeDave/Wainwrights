import { num } from './_field.js';
/* Moves slower or faster than the page, for depth. */
export default {
  id: 'parallax', label: 'Parallax', group: 'scroll',
  fields: { speed: num('Speed', -60, 60, 20, { unit: '%' }) },
  css: '.fx-parallax{will-change:translate}',
  run(el, p, env) {
    var raf = 0, box = env.scroller;
    function place() { raf = 0; var z = el.offsetWidth ? el.parentElement.getBoundingClientRect().width / el.parentElement.offsetWidth : 1, r = el.parentElement.getBoundingClientRect(), h = box ? box.getBoundingClientRect() : { top: 0, height: window.innerHeight }, off = (r.top + r.height / 2 - h.top - h.height / 2) / (z || 1); el.style.translate = '0 ' + (env.held() ? 0 : off * p.speed / 100).toFixed(1) + 'px'; }
    function on() { if (!raf) raf = requestAnimationFrame(place); }
    (box || window).addEventListener('scroll', on, { passive: true }); place();
    return function () { (box || window).removeEventListener('scroll', on); cancelAnimationFrame(raf); el.style.translate = ''; };
  },
};
