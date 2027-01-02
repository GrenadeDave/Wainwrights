import { secs } from './_field.js';
/* Words arrive one after another. */
export default {
  id: 'words', label: 'Word by word', group: 'enter', for: ['text'],
  fields: { time: secs('Each word', 0.5, 0.1, 2), gap: secs('Between words', 0.1, 0.02, 1), delay: secs('Wait first', 0, 0, 5) },
  vars: (p) => ({ '--t': `${p.time}s`, '--g': `${p.gap}s`, '--d': `${p.delay}s` }),
  css: '@keyframes fx-word{from{opacity:0;transform:translateY(.5em)}}.fx-words .wd{display:inline-block;animation:fx-word var(--t) cubic-bezier(.2,.7,.2,1) calc(var(--d) + var(--i)*var(--g)) both}',
  run(el, p, env) {
    var box = env.skin, was = box.innerHTML, n = 0, list = [], walk = document.createTreeWalker(box, 4);
    while (walk.nextNode()) list.push(walk.currentNode);
    list.forEach(function (t) {
      var f = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (w) {
        if (!w.trim()) { f.append(w); return; }
        var s = document.createElement('span'); s.className = 'wd'; s.style.setProperty('--i', n); n += 1; s.textContent = w; f.append(s);
      });
      t.replaceWith(f);
    });
    return function () { box.innerHTML = was; };
  },
};
