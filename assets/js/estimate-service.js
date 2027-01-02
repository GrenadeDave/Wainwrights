/* Contact page: a link ending ?service=tech arrives with "Tech help" already
   chosen. It only picks an option the form already has; what is sent, and how,
   is unchanged. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('service') !== 'tech') return;
  var select = document.getElementById('f-service');
  var option = select && select.querySelector('option[value^="Tech help"]');
  if (!option) return;
  select.value = option.value;
  var details = document.getElementById('f-details');
  if (details) details.placeholder = 'For example: the laptop takes four minutes to start, or I need a one-page website by spring. Please leave passwords out.';
})();
