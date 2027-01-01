/* Links to a "What each job includes" heading open it as well as scroll to it. */
(function () {
  'use strict';
  function open() {
    var id = location.hash.slice(1);
    var d = id && document.getElementById(id);
    if (d && d.tagName === 'DETAILS') d.open = true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#included-"]');
    var d = a && document.getElementById(a.getAttribute('href').slice(1));
    if (d) d.open = true;
  });
  window.addEventListener('hashchange', open);
  open();
})();
