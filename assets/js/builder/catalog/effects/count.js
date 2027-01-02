import { secs } from './field.js';
/* Numbers in the words count up from zero. */
export default {
  id: 'count', label: 'Count up', group: 'enter', for: ['text'],
  fields: { time: secs('How long', 1.6, 0.3, 6), delay: secs('Wait first', 0, 0, 5) },
  css: '.fx-count .nm{font-variant-numeric:tabular-nums}',
  run(el, p, env) {
    var box = env.skin, was = box.innerHTML, list = [], walk = document.createTreeWalker(box, 4), raf = 0, start = 0;
    while (walk.nextNode()) list.push({ node: walk.currentNode, text: walk.currentNode.nodeValue });
    function frame(now) {
      start = start || now + (p.delay || 0) * 1000;
      var k = Math.max(0, Math.min(1, (now - start) / (p.time * 1000))), ease = 1 - Math.pow(1 - k, 3);
      list.forEach(function (x) { x.node.nodeValue = x.text.replace(/\d[\d,]*(\.\d+)?/g, function (m, d) { var v = Number(m.replace(/,/g, '')) * ease, s = v.toFixed(d ? d.length - 1 : 0); return m.includes(',') ? Number(s).toLocaleString('en-US') : s; }); });
      if (k < 1) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); box.innerHTML = was; };
  },
};
