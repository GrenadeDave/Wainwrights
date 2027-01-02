/* Tabs. Without a script every part is simply shown, one below the other. */
export default {
  run(el) {
    var tabs = [].slice.call(el.querySelectorAll('[role="tab"]')), parts = [].slice.call(el.querySelectorAll('[role="tabpanel"]'));
    function open(i, focus) { tabs.forEach(function (t, n) { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; parts[n].classList.toggle('is-open', n === i); parts[n].inert = n !== i; }); if (focus) tabs[i].focus(); }
    function click(e) { var i = tabs.indexOf(e.target.closest('[role="tab"]')); if (i >= 0) open(i); }
    function key(e) { var i = tabs.indexOf(e.target.closest('[role="tab"]')), by = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i }[e.key]; if (i < 0 || by === undefined) return; e.preventDefault(); open((i + by + tabs.length) % tabs.length, true); }
    el.addEventListener('click', click); el.addEventListener('keydown', key); el.classList.add('is-on'); open(0);
    return function () { el.removeEventListener('click', click); el.removeEventListener('keydown', key); el.classList.remove('is-on'); parts.forEach(function (p) { p.inert = false; }); };
  },
};
