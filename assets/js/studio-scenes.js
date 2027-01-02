/* ==========================================================================
   The moving background behind a Studio theme. One canvas, fixed behind the
   page, at most 24 frames a second. It stops when the tab is hidden or motion
   is paused, and draws a single still frame for people who ask for less motion.
   Each theme is one entry in SCENES: how many pieces, how one starts, and how
   one is moved and drawn.
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement, T = window.StudioTheme;
  if (!T || !document.createElement('canvas').getContext) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), g = cv.getContext('2d');
  var W = 0, H = 0, bits = [], scene = null, timer = 0, last = 0;
  cv.className = 'room-scene'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);

  function r(a, b) { return a + Math.random() * (b - a); }
  function one(list) { return list[Math.floor(Math.random() * list.length)]; }

  function falling(count, colours, draw) {
    return {
      n: count,
      make: function () { return { x: r(0, W), y: r(0, H), s: r(5, 11), v: r(18, 42), a: r(0, 6.3), w: r(-1, 1), c: one(colours) }; },
      step: function (p, t) {
        p.y += p.v * t; p.a += p.w * t; p.x += Math.sin(p.a) * 16 * t;
        if (p.y > H + 20) { p.y = -20; p.x = r(0, W); }
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = .6; g.fillStyle = p.c; draw(p.s); g.restore();
      }
    };
  }
  function leaf(s) { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s, s, 0); g.quadraticCurveTo(0, s, -s, 0); g.fill(); }
  function petal(s) { g.beginPath(); g.ellipse(0, 0, s * .8, s * .5, 0, 0, 6.3); g.fill(); }
  function blossom(s) { for (var i = 0; i < 5; i++) { g.rotate(1.257); g.beginPath(); g.ellipse(s * .5, 0, s * .45, s * .28, 0, 0, 6.3); g.fill(); } }
  function glow(count, colour, size, rise) {
    return {
      n: count,
      make: function () { return { x: r(0, W), y: r(0, H), s: r(size * .5, size), v: r(rise * .5, rise), a: r(0, 6.3) }; },
      step: function (p, t) {
        p.y -= p.v * t; p.a += t; p.x += Math.sin(p.a * .7) * 9 * t;
        if (p.y < -10) { p.y = H + 10; p.x = r(0, W); }
        g.globalAlpha = .28 + .28 * Math.sin(p.a * 1.6); g.fillStyle = colour;
        g.beginPath(); g.arc(p.x, p.y, p.s, 0, 6.3); g.fill();
      }
    };
  }
  function streaks(count, colours, slant, speed, long) {   // slant 1 = rain, 0 = speed lines
    return {
      n: count,
      make: function () { return { x: r(-60, W), y: r(0, H), l: r(long * .5, long), v: r(speed * .6, speed), c: one(colours) }; },
      step: function (p, t) {
        var dx = slant ? -.18 : 1, dy = slant ? 1 : 0;
        p.x += p.v * dx * t; p.y += p.v * dy * t;
        if (p.y > H + long) { p.y = -long; p.x = r(0, W * 1.15); }
        if (p.x > W + long) { p.x = -long; p.y = r(0, H); }
        g.globalAlpha = .34; g.strokeStyle = p.c; g.lineWidth = slant ? 1.3 : 2;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.l * dx, p.y - p.l * dy); g.stroke();
      }
    };
  }

  function twinkle(count, colours, size, drift) {   // four-pointed sparkles
    return {
      n: count,
      make: function () { return { x: r(0, W), y: r(0, H), s: r(size * .4, size), a: r(0, 6.3), v: r(.7, 1.6), c: one(colours) }; },
      step: function (p, t) {
        p.a += p.v * t; p.y -= drift * t;
        if (p.a > 6.3) { p.a = 0; p.x = r(0, W); p.y = r(0, H); }
        var k = Math.max(0, Math.sin(p.a)), s = p.s * k; if (!s) return;
        g.globalAlpha = .9 * k; g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x, p.y - s);
        g.quadraticCurveTo(p.x, p.y, p.x + s, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y + s);
        g.quadraticCurveTo(p.x, p.y, p.x - s, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y - s); g.fill();
      }
    };
  }

  var SCENES = {
    marble: [glow(30, '#E9BE5C', 1.8, 9), twinkle(12, ['#FFF3C9', '#F0CB74'], 13, 0)],
    sakura: [falling(34, ['#F7A9C0', '#FBC6D4', '#F08FAE', '#FFFFFF'], function (s) {   // a petal with its notch
      g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * .2, -s * .8, s * .9, -s * .34); g.lineTo(s * .62, 0);
      g.lineTo(s * .9, s * .34); g.quadraticCurveTo(-s * .2, s * .8, -s, 0); g.fill();
    })],
    anime: [falling(9, ['#7FA944', '#A9C45A', '#5E8E42'], leaf), {
      n: 26,   // dandelion seeds on the wind
      make: function () { return { x: r(0, W), y: r(0, H), s: r(2, 4.5), v: r(14, 34), a: r(0, 6.3) }; },
      step: function (p, t) {
        p.a += t; p.x += p.v * t; p.y -= (5 + Math.sin(p.a) * 9) * t;
        if (p.x > W + 10) { p.x = -10; p.y = r(H * .2, H); } if (p.y < -10) p.y = H;
        g.globalAlpha = .85; g.strokeStyle = g.fillStyle = '#FFFDF2'; g.lineWidth = 1; g.beginPath();
        for (var i = 0; i < 6; i++) { g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(i * 1.05 + p.a * .3) * p.s, p.y + Math.sin(i * 1.05 + p.a * .3) * p.s); }
        g.stroke(); g.beginPath(); g.arc(p.x, p.y, p.s * .35, 0, 6.3); g.fill();
      }
    }, {
      n: 12,   // steam from the ramen and the tea, placed to match anime-picnic.webp
      make: function (i) { return { k: i / 12, tea: i % 4 === 0, d: r(-1, 1) }; },
      step: function (p, t) {
        p.k += .16 * t; if (p.k > 1) { p.k = 0; p.d = r(-1, 1); }
        var w = W <= 700 ? 800 : Math.max(W, 1100), left = (W - w) * (W <= 700 ? .52 : .5), low = W <= 700 ? 64 : 0;
        var x = left + w * (p.tea ? .847 : .452) + p.d * w * (p.tea ? .008 : .05) + Math.sin(p.k * 7 + p.d * 3) * 9;
        var y = H - low - w * (p.tea ? .062 : .1) - p.k * w * .085, s = w * (.012 + .02 * p.k), f = g.createRadialGradient(x, y, 0, x, y, s);
        f.addColorStop(0, 'rgba(255,255,255,.55)'); f.addColorStop(1, 'rgba(255,255,255,0)');
        g.globalAlpha = Math.sin(p.k * 3.14); g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2);
      }
    }],
    brick: [{
      n: 1,   // a string of warm bulbs, swaying a little
      make: function () { return { a: 0 }; },
      step: function (p, t) {
        p.a += t;
        var span = W < 700 ? W / 2 : W / 4, top = W < 700 ? 70 : 80, x, i;
        for (x = 0; x < W; x += span) {
          var sway = Math.sin(p.a * .9 + x) * 5, sag = W < 700 ? 12 : 34;
          g.globalAlpha = .9; g.strokeStyle = '#120D0B'; g.lineWidth = 2.5;
          g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x + span / 2 + sway, top + sag * 2, x + span, top); g.stroke();
          for (i = 1; i < 8; i++) {
            var k = i / 8, bx = x + span * k + sway * 2 * k * (1 - k), by = top + 4 * sag * k * (1 - k) + 9;
            var on = .82 + .18 * Math.sin(p.a * 1.7 + i * 2.1 + x), f = g.createRadialGradient(bx, by, 0, bx, by, 34);
            f.addColorStop(0, 'rgba(255,205,120,.75)'); f.addColorStop(.25, 'rgba(255,180,84,.3)'); f.addColorStop(1, 'rgba(255,170,70,0)');
            g.globalAlpha = on; g.fillStyle = f; g.fillRect(bx - 34, by - 34, 68, 68);
            g.fillStyle = '#120D0B'; g.fillRect(bx - 2.5, by - 9, 5, 5);
            g.fillStyle = '#FFE9B8'; g.beginPath(); g.ellipse(bx, by + 1, 4.5, 6, 0, 0, 6.3); g.fill();
          }
        }
      }
    }, glow(14, '#FFC773', 2, 8)],
    nature: [falling(16, ['#5B8C4A', '#8AA653', '#B98A3E'], leaf), glow(14, '#E9C93C', 3, 10)],
    citrus: [falling(14, ['#FFFFFF', '#FFF3DA', '#F4A640'], blossom), glow(16, '#F2A324', 3, 8)],
    meadow: [falling(24, ['#EE8FB8', '#F6C453', '#FFFFFF', '#9CC7EF'], petal)],
    tokyo: [streaks(70, ['#5FE8FF', '#FF8BE5', '#9FB0FF'], 1, 620, 42)],
    racing: [streaks(20, ['#00D5EE', '#00D5EE', '#FF2DB7'], 0, 900, 260)],
    barn: [glow(34, '#FFD89A', 2.4, 7)],
    goldrush: [glow(24, '#C98A12', 2.6, 9)],
    hacker: [{
      n: 34,
      make: function () { return { x: Math.floor(r(0, W / 18)) * 18, y: r(-H, H), v: r(60, 150), k: Math.floor(r(8, 20)) }; },
      step: function (p, t) {
        p.y += p.v * t; if (p.y - p.k * 18 > H) { p.y = 0; p.x = Math.floor(r(0, W / 18)) * 18; }
        g.font = '15px monospace'; g.fillStyle = '#27D968';
        for (var i = 0; i < p.k; i++) {
          g.globalAlpha = .36 * (1 - i / p.k);
          g.fillText('01<>/{}=+*$#;:'.charAt((Math.floor(p.y / 18) + i * 7 + p.k) % 14 | 0), p.x, Math.floor(p.y / 18) * 18 - i * 18);
        }
      }
    }],
    starry: [{
      n: 130,
      make: function () { return { x: r(0, W), y: r(0, H * .9), s: r(.5, 1.7), a: r(0, 6.3), v: r(.5, 2) }; },
      step: function (p, t) {
        p.a += p.v * t; g.globalAlpha = .35 + .3 * Math.sin(p.a); g.fillStyle = '#FFF7E0';
        g.beginPath(); g.arc(p.x, p.y, p.s, 0, 6.3); g.fill();
      }
    }, {
      n: 1,   // one shooting star now and then
      make: function () { return { x: -999, y: 0, wait: r(2, 6) }; },
      step: function (p, t) {
        if (p.wait > 0) { p.wait -= t; if (p.wait <= 0) { p.x = r(0, W * .6); p.y = r(0, H * .35); p.life = .9; } return; }
        p.x += 700 * t; p.y += 250 * t; p.life -= t;
        if (p.life <= 0) { p.wait = r(5, 12); return; }
        g.globalAlpha = p.life * .8; g.strokeStyle = '#FFF7E0'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 110, p.y - 39); g.stroke();
      }
    }, glow(16, '#FF9A4A', 2.2, 24)],
    steel: [{
      n: 26,   // grinder sparks, in short bursts from the top right
      make: function () { return { life: 0 }; },
      step: function (p, t) {
        if (p.life <= 0) {
          if (Math.sin(Date.now() / 1900) < .55) return;
          p.x = W * .97; p.y = H * .16; p.vx = -r(120, 620); p.vy = r(-170, 90); p.life = r(.4, 1.1);
        }
        p.vy += 620 * t; p.x += p.vx * t; p.y += p.vy * t; p.life -= t;
        g.globalAlpha = Math.max(0, Math.min(.9, p.life * 1.4)); g.strokeStyle = '#D9620A'; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke();
      }
    }],
    glass: [{
      n: 4,
      make: function (i) { return { c: ['112,190,255', '201,150,255', '255,160,196', '120,232,212'][i], a: i * 1.7, v: r(.12, .2), s: r(.2, .3) }; },
      step: function (p, t) {
        p.a += p.v * t;
        var x = W * (.5 + .42 * Math.cos(p.a)), y = H * (.5 + .4 * Math.sin(p.a * 1.3)), s = Math.max(W, H) * p.s;
        var f = g.createRadialGradient(x, y, 0, x, y, s);
        f.addColorStop(0, 'rgba(' + p.c + ',.6)'); f.addColorStop(1, 'rgba(' + p.c + ',0)');
        g.globalAlpha = 1; g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2);
      }
    }],
    desktop: [{
      n: 46,   // the old starfield screensaver
      make: function () { return { a: r(0, 6.3), d: r(.02, 1), v: r(.12, .3) }; },
      step: function (p, t) {
        p.d += p.v * p.d * 1.6 * t + .01 * t; if (p.d > 1) { p.d = .03; p.a = r(0, 6.3); }
        var s = Math.ceil(p.d * 4) + 1; g.globalAlpha = .5; g.fillStyle = '#9FE3E3';
        g.fillRect(Math.round(W / 2 + Math.cos(p.a) * p.d * W * .7), Math.round(H / 2 + Math.sin(p.a) * p.d * W * .7), s, s);
      }
    }]
  };

  function size() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  function draw(t) {
    g.clearRect(0, 0, W, H);
    scene.forEach(function (layer, i) { bits[i].forEach(function (p) { layer.step(p, t); }); });
    g.globalAlpha = 1;
  }
  function tick(now) {
    timer = window.requestAnimationFrame(tick);
    if (now - last < 41) return;
    draw(Math.min(.06, (now - last) / 1000)); last = now;
  }
  function start() {
    window.cancelAnimationFrame(timer); timer = 0;
    scene = SCENES[T.get()] || null;
    if (!scene) { bits = []; g.clearRect(0, 0, W, H); return; }
    size();
    bits = scene.map(function (layer) { var a = []; for (var i = 0; i < layer.n; i++) a.push(layer.make(i)); return a; });
    draw(0); go();
  }
  function go() {
    window.cancelAnimationFrame(timer); timer = 0;
    if (scene && !still.matches && !document.hidden && !root.hasAttribute('data-room-still')) timer = window.requestAnimationFrame(tick);
  }
  var wait;
  window.addEventListener('resize', function () {
    if (!scene || (window.innerWidth === W && Math.abs(window.innerHeight - H) < 120)) return;   // a phone's address bar hiding
    clearTimeout(wait); wait = setTimeout(start, 150);
  });
  document.addEventListener('visibilitychange', go);
  document.addEventListener('studio-motion', go);
  document.addEventListener('studio-theme', start);
  start();
})();
