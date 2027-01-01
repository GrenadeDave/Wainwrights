// File: assets/js/studio-rooms.js
// Studios "rooms" showcase. Progressive enhancement: the stage shows one
// room with no JS; this file enables switching, builds the scene motion,
// and honours reduced-motion + a pause toggle. No network, no backend.
(function () {
  var stage = document.querySelector('.st-stage');
  var pick = document.querySelector('.st-room-pick');
  if (!stage || !pick) return;

  var ROOMS = {
    hacker: { name: 'Hacker', accent: '#1fd65f',
      desc: 'Terminal green on near-black, scanlines and hard edges, monospaced headings. For the client who wants it to look like the command line.' },
    nature: { name: 'Nature', accent: '#2f8f6a',
      desc: 'Moss and bark with dappled daylight on warm paper, soft rounded corners. A calm, outdoor feel.' },
    tokyo:  { name: 'Rainy Lofi Tokyo', accent: '#38e8ff',
      desc: 'Midnight blue with neon pink and cyan edges against a rain-window backdrop. A late-night, lo-fi mood.' },
    citrus: { name: 'Orange Trees', accent: '#e4852f',
      desc: 'Sun-warmed cream, clay orange and grove green, a serif display like a crate label. Bright and grounded.' },
    meadow: { name: 'Meadow', accent: '#3f9e5a',
      desc: 'Airy greens and pale blue light with wildflower specks. Light, open and friendly.' },
    racing: { name: 'Street Racing', accent: '#00e5ff',
      desc: 'Near-black panels, cyan speed lines and neon magenta edges. Fast and high-contrast.' }
  };

  var titleEl = stage.querySelector('.st-stage-title');
  var descEl = stage.querySelector('.st-stage-desc');
  var scene = stage.querySelector('.st-scene');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rand(a, b) { return a + Math.random() * (b - a); }

  // Build the animated scene for a room into .st-scene
  function buildScene(room) {
    scene.innerHTML = '';
    if (reduce) return; // static look only; CSS still paints palette + swatches
    var accent = ROOMS[room].accent;
    var add = function (cls, style) { var s = document.createElement('span'); s.className = cls; s.setAttribute('style', style); scene.appendChild(s); };

    if (room === 'hacker') {
      var glyphs = '01<>/{}=+*$#01';
      for (var i = 0; i < 16; i++) {
        var col = document.createElement('span');
        col.className = 'p-col';
        var str = ''; for (var j = 0; j < 14; j++) str += glyphs[Math.floor(rand(0, glyphs.length))];
        col.textContent = str;
        col.setAttribute('style', 'left:' + rand(2, 96).toFixed(1) + '%;animation-duration:' + rand(3.5, 7).toFixed(1) + 's;animation-delay:' + (-rand(0, 6)).toFixed(1) + 's;opacity:' + rand(.25, .6).toFixed(2));
        scene.appendChild(col);
      }
    } else if (room === 'tokyo') {
      for (var r = 0; r < 42; r++) add('p-rain', 'left:' + rand(-5, 100).toFixed(1) + '%;height:' + rand(40, 90).toFixed(0) + 'px;--accent:' + accent + ';animation-duration:' + rand(.8, 1.6).toFixed(2) + 's;animation-delay:' + (-rand(0, 2)).toFixed(2) + 's;opacity:' + rand(.25, .6).toFixed(2));
    } else if (room === 'racing') {
      for (var s2 = 0; s2 < 20; s2++) add('p-speed', 'top:' + rand(4, 96).toFixed(1) + '%;width:' + rand(90, 220).toFixed(0) + 'px;--accent:' + (Math.random() < .3 ? '#ff2db7' : accent) + ';animation-duration:' + rand(.7, 1.5).toFixed(2) + 's;animation-delay:' + (-rand(0, 2)).toFixed(2) + 's');
    } else if (room === 'nature' || room === 'citrus') {
      var leafC = room === 'nature' ? ['#3f8f5a', '#5a8f3a', '#2f8f7a'] : ['#e4852f', '#3c7a43', '#f0a24a'];
      for (var l = 0; l < 13; l++) add('p-leaf', 'left:' + rand(2, 96).toFixed(1) + '%;--c:' + leafC[l % 3] + ';animation-duration:' + rand(5, 9).toFixed(1) + 's;animation-delay:' + (-rand(0, 8)).toFixed(1) + 's');
      var mC = room === 'nature' ? '#fff3a6' : '#ffd27a';
      var mCls = room === 'nature' ? 'p-fly' : 'p-mote';
      for (var m = 0; m < 9; m++) add(mCls, 'left:' + rand(4, 94).toFixed(1) + '%;top:' + rand(20, 85).toFixed(0) + '%;--c:' + mC + ';animation-duration:' + rand(2, 4).toFixed(1) + 's;animation-delay:' + (-rand(0, 3)).toFixed(1) + 's');
    } else if (room === 'meadow') {
      var petC = ['#e86aa0', '#7cc36b', '#74b7e8', '#f4c64a'];
      for (var p = 0; p < 18; p++) add('p-petal', 'left:' + rand(2, 96).toFixed(1) + '%;--c:' + petC[p % 4] + ';animation-duration:' + rand(5, 9).toFixed(1) + 's;animation-delay:' + (-rand(0, 8)).toFixed(1) + 's');
    }
  }

  function setRoom(room) {
    if (!ROOMS[room]) return;
    stage.setAttribute('data-room', room);
    titleEl.textContent = ROOMS[room].name;
    descEl.textContent = ROOMS[room].desc;
    buildScene(room);
    var cards = pick.querySelectorAll('.st-room-card');
    for (var i = 0; i < cards.length; i++) {
      cards[i].setAttribute('aria-pressed', cards[i].getAttribute('data-pick') === room ? 'true' : 'false');
    }
  }

  pick.addEventListener('click', function (e) {
    var card = e.target.closest('.st-room-card');
    if (card) setRoom(card.getAttribute('data-pick'));
  });

  // Pause / play motion
  var toggle = stage.querySelector('.st-motion-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var paused = stage.classList.toggle('is-paused');
      toggle.textContent = paused ? 'Play motion' : 'Pause motion';
      toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
    });
    if (reduce) { toggle.hidden = true; }
  }

  // Initialise on the room the markup shipped with
  setRoom(stage.getAttribute('data-room') || 'hacker');
})();
