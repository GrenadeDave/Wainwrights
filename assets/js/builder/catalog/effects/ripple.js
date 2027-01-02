import { color } from './_field.js';
/* A ring spreads from where it is pressed. */
export default {
  id: 'ripple', label: 'Ripple', group: 'click', for: ['button', 'image', 'shape'],
  fields: { color: color('Colour', '#ffffff') },
  vars: (p, paint) => ({ '--rc': paint(p.color) }),
  layer: '<i class="fxl rip"></i>',
  css: '.rip b{position:absolute;width:20px;height:20px;margin:-10px;border-radius:50%;background:var(--rc);animation:fx-rip .7s ease-out both}@keyframes fx-rip{from{scale:0;opacity:.55}to{scale:30;opacity:0}}',
  run(el, p, env) {
    var box = el.querySelector('.rip');
    function go(e) {
      if (env.off()) return;
      var r = box.getBoundingClientRect(), z = r.width / (box.offsetWidth || 1) || 1, b = document.createElement('b'), mid = !e.clientX && !e.clientY;
      b.style.left = (mid ? r.width / 2 : e.clientX - r.left) / z + 'px'; b.style.top = (mid ? r.height / 2 : e.clientY - r.top) / z + 'px';
      box.append(b); setTimeout(function () { b.remove(); }, 720);
    }
    el.addEventListener('click', go);
    return function () { el.removeEventListener('click', go); box.replaceChildren(); };
  },
};
