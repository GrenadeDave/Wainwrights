import { num } from './_field.js';
/* Runs across in a loop, like a news ticker. */
export default {
  id: 'ticker', label: 'Running line', group: 'loop', for: ['text'],
  fields: { speed: num('Speed', 10, 300, 60, { unit: 'px/s' }) },
  css: '.fx-ticker.is-run .txt{overflow:hidden;white-space:nowrap!important;display:flex}.fx-ticker .tk{flex:none;padding-right:2em;animation:fx-tick var(--tt) linear infinite}@keyframes fx-tick{to{transform:translateX(-100%)}}',
  run(el, p, env) {
    var box = env.skin, was = box.innerHTML, first = document.createElement('span');
    first.className = 'tk'; first.innerHTML = was; box.replaceChildren(first); el.classList.add('is-run');
    var wide = first.offsetWidth || 1, n = Math.min(12, Math.ceil(box.offsetWidth / wide) + 1);
    for (var i = 0; i < n; i += 1) { var c = first.cloneNode(true); c.setAttribute('aria-hidden', 'true'); box.append(c); }
    box.style.setProperty('--tt', wide / p.speed + 's');
    return function () { el.classList.remove('is-run'); box.style.removeProperty('--tt'); box.innerHTML = was; };
  },
};
