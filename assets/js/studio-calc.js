/* The payment calculator on studio-plans.html. The rate comes from rates.js.
   Each payment is rounded down to the cent and the last one makes up the rest. */
(function () {
  'use strict';
  var form = document.querySelector('[data-plan-calc]');
  var R = window.WAINWRIGHTS_RATES;
  if (!form) return;
  if (!R || !R.showPrices || !R.studio) { form.hidden = true; return; }

  var $ = function (id) { return document.getElementById(id); };
  var hours = $('pc-hours'), tiles = $('pc-tiles');
  var ways = Array.prototype.slice.call(form.querySelectorAll('[name="way"]'));
  var planFrom = Number(form.dataset.planFrom) * 100;
  var wanted = 12;                       // the plan they picked, kept while the slider is too low for one

  function money(cents) { return R.money(cents).replace(/\.00$/, ''); }

  function draw() {
    var h = Number(hours.value), total = h * R.studio.project.from * 100;
    var n = total >= planFrom ? wanted : 1;
    ways.forEach(function (w) {
      w.disabled = Number(w.value) > 1 && total < planFrom;
      w.checked = Number(w.value) === n;
    });
    var size = h + (h === 1 ? ' hour' : ' hours');
    $('pc-size').textContent = size;
    hours.setAttribute('aria-valuetext', size);
    hours.style.setProperty('--fill', (h - hours.min) / (hours.max - hours.min));

    if (n === 1) {
      var off = Math.round(total / 10);
      $('pc-amount').textContent = money(total - off);
      $('pc-unit').textContent = 'once';
      $('pc-sum').textContent = 'Paid before the first day of work. You save ' + money(off) + ' on ' + money(total) + '.' +
        (total < planFrom ? ' Monthly plans start at ' + money(planFrom) + '.' : '');
      $('pc-head').textContent = '1 payment';
    } else {
      var each = Math.floor(total / n), last = total - each * (n - 1);
      $('pc-amount').textContent = money(each);
      $('pc-unit').textContent = 'a month';
      $('pc-sum').textContent = n + ' payments, ' + money(total) + ' in total. No interest.' +
        (last !== each ? ' The last payment is ' + money(last) + '.' : '');
      $('pc-head').textContent = n + ' payments';
    }
    if (Number(tiles.dataset.n) !== n) {
      tiles.dataset.n = n;
      tiles.innerHTML = '';
      for (var i = 1; i <= n; i++) {
        var li = document.createElement('li');
        li.textContent = n === 1 ? '10% off' : i;
        li.style.setProperty('--i', i);
        tiles.appendChild(li);
      }
    }
  }

  hours.addEventListener('input', draw);
  ways.forEach(function (w) { w.addEventListener('change', function () { wanted = Number(w.value); draw(); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  draw();
})();
