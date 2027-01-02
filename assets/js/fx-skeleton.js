/* Skeleton handoff: pictures still on their way show a soft placeholder, then
   fade in. Pictures already loaded are left alone. */
(function () {
  'use strict';
  document.querySelectorAll('.studio img[src*="/studios/"]').forEach(function (img) {
    if (img.complete) return;
    img.classList.add('is-waiting');
    img.addEventListener('load', function () {
      img.classList.remove('is-waiting');
      img.classList.add('is-arriving');
    }, { once: true });
    img.addEventListener('error', function () { img.classList.remove('is-waiting'); }, { once: true });
  });
})();
