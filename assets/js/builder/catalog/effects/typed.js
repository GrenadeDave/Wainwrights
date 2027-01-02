import { num, secs } from './_field.js';
/* Types itself out. */
export default {
  id: 'typed', label: 'Typed out', group: 'enter', for: ['text'],
  fields: { speed: num('Letters a second', 4, 60, 22), delay: secs('Wait first', 0, 0, 5) },
  css: '@keyframes fx-caret{50%{opacity:0}}.fx-typed .cr{display:inline-block;width:.08em;height:.9em;margin-right:-.08em;background:currentColor;vertical-align:-.08em;animation:fx-caret .8s steps(1) infinite}.fx-typed .un{opacity:0}',
  run(el, p, env) {
    var box = env.skin, was = box.innerHTML, list = [], marks = [], walk = document.createTreeWalker(box, 4), i = 0, timer = 0;
    while (walk.nextNode()) list.push(walk.currentNode);
    list.forEach(function (t) { var f = document.createDocumentFragment(); Array.from(t.nodeValue).forEach(function (c) { var s = document.createElement('span'); s.className = 'un'; s.textContent = c; marks.push(s); f.append(s); }); t.replaceWith(f); });
    var caret = document.createElement('i'); caret.className = 'cr';
    function step() { if (i >= marks.length) { timer = setTimeout(function () { box.innerHTML = was; }, 1200); return; } marks[i].className = ''; marks[i].after(caret); i += 1; timer = setTimeout(step, 1000 / p.speed); }
    timer = setTimeout(step, p.delay * 1000);
    return function () { clearTimeout(timer); box.innerHTML = was; };
  },
};
