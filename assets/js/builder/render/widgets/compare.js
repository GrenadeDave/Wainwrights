/* Before and after: the handle follows a finger, a mouse or the arrow keys. */
export default {
  run(el) {
    var bar = el.querySelector('input');
    function set() { el.style.setProperty('--at', bar.value + '%'); }
    bar.addEventListener('input', set); set();
    return function () { bar.removeEventListener('input', set); };
  },
};
