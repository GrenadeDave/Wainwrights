import { num } from './_field.js';
/* Throws confetti when pressed. */
export default {
  id: 'confetti', label: 'Confetti', group: 'click',
  fields: { count: num('How much', 10, 120, 40) },
  css: '.conf{position:fixed;z-index:999;width:9px;height:14px;pointer-events:none;border-radius:2px}',
  run(el, p, env) {
    function go() {
      if (env.off() || env.calm) return;
      var r = el.getBoundingClientRect(), colors = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#eab308'], host = document.body;
      for (var i = 0; i < p.count; i += 1) {
        var s = document.createElement('i'), a = Math.random() * Math.PI * 2, f = 90 + Math.random() * 190; s.style.cssText = 'position:fixed;z-index:999;width:9px;height:14px;pointer-events:none;border-radius:2px;left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px;background:' + colors[i % 6];
        host.append(s);
        s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * f + 'px,' + (Math.sin(a) * f - 120) + 'px) rotate(' + a * 200 + 'deg)', opacity: 1, offset: .45, easing: 'ease-in' }, { transform: 'translate(' + Math.cos(a) * f * 1.3 + 'px,' + (Math.sin(a) * f + 300) + 'px) rotate(' + a * 500 + 'deg)', opacity: 0 }], { duration: 1100 + Math.random() * 700, easing: 'ease-out' }).onfinish = function () { this.effect.target.remove(); };
      }
    }
    el.addEventListener('click', go);
    return function () { el.removeEventListener('click', go); };
  },
};
