/* Contact page: a plan sent over from the website builder is put in the
   description box, where the person can read and change it. Nothing is sent
   until they press the form's own button, and the form works as before. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('from') !== 'builder') return;
  var box = document.getElementById('f-details'), plan = '';
  try { plan = window.sessionStorage.getItem('ww-builder-brief') || ''; } catch (e) { /* private mode */ }
  if (!box || !plan || box.value.trim()) return;
  box.value = plan;
  box.rows = 14;
})();
