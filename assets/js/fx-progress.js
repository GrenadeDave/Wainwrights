/* Button to progress: the tech estimate buttons lead to the Studio's own site,
   which can take a moment. The button says so and shows movement meanwhile.
   It never delays or blocks the link. */
(function () {
  'use strict';
  var GIVE_UP = 6000;
  var links = document.querySelectorAll('a.btn[href$="/start"]');

  function reset(a) {
    if (!a.dataset.label) return;
    clearTimeout(a._opening);
    a.textContent = a.dataset.label;
    delete a.dataset.label;
    a.style.minWidth = '';
    a.classList.remove('is-opening');
  }

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;   // opening in a new tab
      if (a.dataset.label) return;
      a.style.minWidth = a.offsetWidth + 'px';
      a.dataset.label = a.textContent;
      a.textContent = 'Opening…';
      a.classList.add('is-opening');
      a._opening = setTimeout(function () { reset(a); }, GIVE_UP);
    });
  });
  // Coming back with the Back button can restore the page mid-animation.
  window.addEventListener('pageshow', function () { links.forEach(reset); });
})();
