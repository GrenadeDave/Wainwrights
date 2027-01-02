/* Pill glide. Add data-pill to a row of links: the highlight glides to the
   current one. data-pill="hover" also follows the pointer and keyboard focus,
   then returns to the current link. */
(function () {
  'use strict';
  document.querySelectorAll('[data-pill]').forEach(function (row) {
    var follows = row.getAttribute('data-pill') === 'hover';
    var pill = document.createElement('span');
    pill.className = 'fx-pill';
    pill.setAttribute('aria-hidden', 'true');
    row.appendChild(pill);                       // last, so the first child is still a link
    row.classList.add('has-pill');

    function current() { return row.querySelector('a.is-active, a[aria-current="page"]'); }

    function glide(link) {
      if (!link || !link.offsetWidth) { pill.classList.remove('is-on'); return; }
      pill.style.width = link.offsetWidth + 'px';
      pill.style.height = link.offsetHeight + 'px';
      pill.style.transform = 'translate(' + link.offsetLeft + 'px,' + link.offsetTop + 'px)';
      pill.classList.add('is-on');
      // The first placement is instant; only later moves glide.
      if (!pill.classList.contains('is-ready')) { void pill.offsetWidth; pill.classList.add('is-ready'); }
    }
    function home() { glide(current()); }

    // Watch the links only. Watching the whole row would include the pill, whose
    // own class changes would set this off again without end.
    var watcher = new MutationObserver(home);
    row.querySelectorAll('a').forEach(function (a) {
      watcher.observe(a, { attributes: true, attributeFilter: ['class', 'aria-current'] });
    });
    window.addEventListener('resize', home, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(home);

    if (follows) {
      row.addEventListener('pointerover', function (e) {
        var a = e.pointerType !== 'touch' && e.target.closest('a');
        if (a) glide(a);
      });
      row.addEventListener('focusin', function (e) { glide(e.target.closest('a')); });
      row.addEventListener('pointerleave', home);
      row.addEventListener('focusout', home);
    }
    home();
  });
})();
