/* The little script inside every customer's site: menu, gentle reveal, message
   form, and page switching for the single-file version. Written as a normal
   function so it can be read and checked, then turned into text. */
/* global document, window, location, IntersectionObserver */
function siteScript() {
  var site = document.querySelector('.site');
  if (!site) return;
  site.classList.add('js');

  var toggle = site.querySelector('[data-nav-toggle]'), nav = site.querySelector('[data-nav]');
  function menu(open) { nav.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { menu(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { menu(false); toggle.focus(); } });
  }

  var pages = [].slice.call(site.querySelectorAll('[data-page]'));
  function route() {
    var id = decodeURIComponent(location.hash.slice(1)) || 'home', spot = null;
    var page = pages.filter(function (p) { return p.getAttribute('data-page') === id; })[0];
    if (!page) { spot = document.getElementById(id); page = (spot && spot.closest('[data-page]')) || pages[0]; }
    pages.forEach(function (p) { p.hidden = p !== page; });
    document.title = page.getAttribute('data-title');
    site.querySelectorAll('[data-nav] a').forEach(function (a) {
      if (a.getAttribute('href') === '#' + page.getAttribute('data-page')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (spot) spot.scrollIntoView(); else window.scrollTo(0, 0);
  }
  if (pages.length) { window.addEventListener('hashchange', route); route(); }

  var items = [].slice.call(site.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); seen.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { seen.observe(el); });
  } else items.forEach(function (el) { el.classList.add('is-in'); });

  site.querySelectorAll('[data-contact-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return form.elements[n].value.trim(); };
      window.location.href = 'mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent('Message from ' + v('name')) +
        '&body=' + encodeURIComponent(v('message') + '\n\nFrom: ' + v('name') + ' <' + v('email') + '>');
    });
  });
}
export const SITE_SCRIPT = `(${siteScript})();\n`;
