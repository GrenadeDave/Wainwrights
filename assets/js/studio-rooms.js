/* ==========================================================================
   The theme picker. Fills [data-room-picker] on studios.html with sixteen
   cards, and shows a small bar on the other Studio pages while a theme is on.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.StudioTheme;
  if (!T) return;
  var ROOMS = [
    ['marble', 'Black Marble', 'Gold veins and gold buttons'],
    ['anime', 'Anime', 'A painted summer picnic'],
    ['sakura', 'Cherry Blossom', 'Mount Fuji in spring'],
    ['brick', 'Brick and Mortar', 'Downtown after dark'],
    ['glass', 'Liquid Glass', 'Clear, soft and minimal'],
    ['barn', 'Barn Wood', 'Rough boards and cream paint'],
    ['steel', 'Stainless Steel', 'Brushed, polished, riveted'],
    ['starry', 'Sierra Night', 'Stars, pines and firelight'],
    ['goldrush', 'Gold Rush', 'A notice from 1849'],
    ['desktop', '90s Desktop', 'Gray windows, chunky pixels'],
    ['hacker', 'Hacker', 'Green code on black'],
    ['nature', 'Nature', 'Moss, leaves and daylight'],
    ['tokyo', 'Rainy Lofi Tokyo', 'Neon through a wet window'],
    ['citrus', 'Orange Trees', 'A warm grove at noon'],
    ['meadow', 'Meadow', 'Petals and pale sky'],
    ['racing', 'Street Racing', 'Night asphalt and speed lines']
  ];
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function pick(id) {
    var go = function () { T.set(id); };
    if (document.startViewTransition && !still.matches) document.startViewTransition(go); else go();
  }
  function button(text, run) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.addEventListener('click', run);
    return b;
  }
  function name(id) { for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i][0] === id) return ROOMS[i][1]; return ''; }

  var box = document.querySelector('[data-room-picker]');
  if (box) {
    var grid = document.createElement('div');
    grid.className = 'room-grid'; grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Themes');
    ROOMS.forEach(function (r) {
      var c = button('', function () { pick(T.get() === r[0] ? '' : r[0]); });
      c.className = 'room-card'; c.setAttribute('data-room', r[0]);
      c.innerHTML = '<b>' + r[1] + '</b><span>' + r[2] + '</span>';
      grid.appendChild(c);
    });
    var tools = document.createElement('div'), say = document.createElement('p');
    tools.className = 'room-tools'; say.setAttribute('role', 'status');
    var back = button('Back to our own look', function () { pick(''); });
    var hold = button('Pause motion', function () {
      var off = document.documentElement.toggleAttribute('data-room-still');
      hold.textContent = off ? 'Play motion' : 'Pause motion';
      document.dispatchEvent(new CustomEvent('studio-motion'));
    });
    tools.append(say, hold, back);
    box.append(grid, tools);
    if (window.IntersectionObserver) {   // each card in its own lettering, fetched only when the picker is near
      var near = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { T.fonts(); near.disconnect(); } }, { rootMargin: '400px' });
      near.observe(box);
    }
    var mark = function () {
      var id = T.get();
      grid.querySelectorAll('.room-card').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-room') === id)); });
      say.textContent = id ? name(id) + ' is on. It stays on across the Studio pages until you change it.' : 'You are looking at our own look.';
      back.hidden = !id; hold.hidden = !id || still.matches;
    };
    document.addEventListener('studio-theme', mark);
    mark();
    return;
  }

  var main = document.querySelector('main.studio');
  if (!main) return;
  var wrap = document.createElement('div'), bar = document.createElement('div'), p = document.createElement('p'), a = document.createElement('a');
  wrap.className = 'wrap'; bar.className = 'room-bar';
  a.href = 'studios.html#studio-showcase'; a.textContent = 'Change theme';
  bar.append(p, a, button('Back to our own look', function () { pick(''); }));
  wrap.appendChild(bar); main.appendChild(wrap);
  var show = function () { wrap.hidden = !T.get(); p.textContent = 'Theme: ' + name(T.get()); };
  document.addEventListener('studio-theme', show);
  show();
})();
