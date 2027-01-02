/* A section that stays put while the page scrolls past it. Sits under the
   header, or, when it is taller than the screen, stops once all of it was seen. */
export default {
  run(el) {
    var sec = el.firstElementChild, box = el.getRootNode().host, watch = null;
    function place() { var view = box ? box.clientHeight : window.innerHeight, head = el.closest('.site').querySelector('.site-head'), top = head && getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0; sec.style.top = Math.min(top, view - sec.offsetHeight) + 'px'; }
    if ('ResizeObserver' in window) { watch = new ResizeObserver(place); watch.observe(sec); }
    window.addEventListener('resize', place); place();
    return function () { if (watch) watch.disconnect(); window.removeEventListener('resize', place); sec.style.top = ''; };
  },
};
