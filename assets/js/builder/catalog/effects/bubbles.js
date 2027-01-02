import { color, num } from './_field.js';
/* Bubbles rise slowly. */
export default {
  id: 'bubbles', label: 'Bubbles', group: 'back',
  fields: { color: color('Colour'), count: num('How many', 4, 80, 24), size: num('Size', 4, 80, 26, { unit: 'px' }), speed: num('Speed', 1, 20, 5) },
  vars: (p, paint) => ({ '--cc': paint(p.color) }),
  layer: '<i class="bk"><canvas></canvas></i>',
  css: '.bk canvas{width:100%;height:100%;color:var(--cc)}',

  run(el, p, env) {
    var c = el.querySelector('.bk canvas'), g = c.getContext('2d'), list = [], raf = 0, W = 0, H = 0, color = getComputedStyle(c).color;
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = c.offsetWidth; H = c.offsetHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); list = []; for (var i = 0; i < p.count; i += 1) list.push({ x: Math.random() * W, y: Math.random() * H, r: p.size * (.3 + Math.random() * .7), v: .3 + Math.random() * .7, s: Math.random() * 6 }); }
    function draw(now) {
      g.clearRect(0, 0, W, H); g.fillStyle = color;
      list.forEach(function (o) { o.y -= o.v * p.speed / 10; if (o.y < -o.r) { o.y = H + o.r; o.x = Math.random() * W; } g.globalAlpha = .16; g.beginPath(); g.arc(o.x + Math.sin(now / 1800 + o.s) * 10, o.y, o.r, 0, 7); g.fill(); });
      g.globalAlpha = 1; if (!env.calm) raf = requestAnimationFrame(draw);
    }
    var ro = new ResizeObserver(function () { size(); cancelAnimationFrame(raf); draw(0); }); ro.observe(c);
    return function () { ro.disconnect(); cancelAnimationFrame(raf); g.clearRect(0, 0, W, H); };
  },
};
