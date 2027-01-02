import { color, num } from './field.js';
/* A twinkling night sky. */
export default {
  id: 'stars', label: 'Stars', group: 'back',
  fields: { color: color('Colour', 't:accent2'), count: num('How many', 10, 300, 110), speed: num('Twinkle', 1, 10, 3) },
  vars: (p, paint) => ({ '--cc': paint(p.color) }),
  layer: '<i class="bk"><canvas></canvas></i>',
  css: '.bk canvas{width:100%;height:100%;color:var(--cc)}',

  run(el, p, env) {
    var c = el.querySelector('.bk canvas'), g = c.getContext('2d'), list = [], raf = 0, W = 0, H = 0, color = getComputedStyle(c).color;
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = c.offsetWidth; H = c.offsetHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); list = []; for (var i = 0; i < p.count; i += 1) list.push({ x: Math.random() * W, y: Math.random() * H, r: .5 + Math.random() * 1.4, v: .3 + Math.random() * .7, s: Math.random() * 6 }); }
    function draw(now) {
      g.clearRect(0, 0, W, H); g.fillStyle = color;
      list.forEach(function (o) { g.globalAlpha = .25 + .75 * Math.abs(Math.sin(now / 4000 * p.speed * o.v + o.s)); g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.fill(); });
      g.globalAlpha = 1; if (!env.calm) raf = requestAnimationFrame(draw);
    }
    var ro = new ResizeObserver(function () { size(); cancelAnimationFrame(raf); draw(0); }); ro.observe(c);
    return function () { ro.disconnect(); cancelAnimationFrame(raf); g.clearRect(0, 0, W, H); };
  },
};
