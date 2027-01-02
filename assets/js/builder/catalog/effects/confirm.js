import { words, secs, color } from './_field.js';
/* Shows it is working, then that it is done, then follows its link. */
export default {
  id: 'confirm', label: 'Loading, then done', group: 'click', for: ['button'],
  fields: { busy: words('While it works', 'One moment'), done: words('When it is done', 'Done'), time: secs('How long', 1.4, 0.3, 6), color: color('Done colour', '#15803d') },
  vars: (p, paint) => ({ '--dc': paint(p.color) }),
  css: '.cf{display:inline-flex;align-items:center;gap:.5em}.cf i{width:1.05em;height:1.05em;flex:none}.cf-busy i{border:.16em solid currentColor;border-right-color:transparent;border-radius:50%;animation:fx-busy .7s linear infinite}@keyframes fx-busy{to{rotate:360deg}}.cf-done i{border:solid currentColor;border-width:0 .18em .18em 0;width:.5em;height:.95em;rotate:45deg;translate:0 -.1em;animation:fx-tick2 .3s ease-out}@keyframes fx-tick2{from{scale:0}}.is-done .btn{background:var(--dc)!important;border-color:var(--dc)!important;color:#fff!important}.fx-confirm .btn{transition:background-color .3s,border-color .3s}',
  run(el, p, env) {
    var btn = env.skin, label = btn.querySelector('.lb'), was = null, t1 = 0, t2 = 0;
    function show(kind, text) { var w = document.createElement('span'), s = document.createElement('span'); w.className = 'cf cf-' + kind; w.append(document.createElement('i')); s.textContent = text; w.append(s); label.replaceChildren(w); }
    function back() { clearTimeout(t1); clearTimeout(t2); el.classList.remove('is-done'); btn.removeAttribute('aria-busy'); if (was !== null) { label.innerHTML = was; was = null; } }
    function go(e) {
      if (env.off()) return;
      e.preventDefault(); if (was !== null) return;
      was = label.innerHTML; btn.setAttribute('aria-busy', 'true'); show('busy', p.busy);
      t1 = setTimeout(function () {
        btn.removeAttribute('aria-busy'); el.classList.add('is-done'); show('done', p.done);
        t2 = setTimeout(function () { var to = btn.getAttribute('href'); back(); if (to && !env.stay) window.location.href = to; }, 1100);
      }, p.time * 1000);
    }
    label.setAttribute('aria-live', 'polite'); btn.addEventListener('click', go);
    return function () { btn.removeEventListener('click', go); back(); };
  },
};
