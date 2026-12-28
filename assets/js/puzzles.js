/* 805 Score Lab: the playable version of each film. One entry per puzzle:
   init() gives the state, draw(c, w, h, s) paints one frame, read(s) is the text under the picture,
   controls(ui, s) adds buttons and sliders. Every number shown comes from the model functions in PZ.math,
   which tools/verify.mjs checks. */
(function () {
  var TAU = Math.PI * 2;
  var INK = { night: '#010d08', deep: '#012517', forest: '#013923', emerald: '#01774D', mint: '#BFFBD1', paper: '#F6F8F4', white: '#fff', muted: '#9fc9b0', copper: '#d98a5b', brass: '#e3c27a', red: '#ff8a6b' };
  var FONT = 'Montserrat, system-ui, sans-serif';
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var money = function (cents) { return '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  var M = {
    pennyCents: function (d) { return Math.pow(2, d) - 1; },
    gearTurns: function (k) { return k + 1; },
    tri: function (n) { return n * (n + 1) / 2; },
    overhang: function (n) { var s = 0; for (var i = 1; i <= n; i++) s += 1 / (2 * i); return s; },
    shuffle: function (deck) { var h = deck.length / 2, o = []; for (var i = 0; i < h; i++) o.push(deck[i], deck[i + h]); return o; },
    home: function (deck) { return deck.filter(function (c, i) { return c === i; }).length; }
  };

  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
  function text(c, s, x, y, size, color, align, weight) { c.font = (weight || 800) + ' ' + size + 'px ' + FONT; c.fillStyle = color; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }

  /* ---- Gears ---- */
  function gear(c, x, y, r, teeth, rot, fill, edge) {
    var m = TAU * r / teeth * .30, step = TAU / teeth;
    c.save(); c.translate(x, y); c.rotate(rot - Math.PI / 2); c.beginPath();
    for (var i = 0; i < teeth; i++) {
      var a = i * step, o = r + m, d = r - m * 1.15;
      [[-.30, d], [-.15, o], [.15, o], [.30, d]].forEach(function (p, j) {
        var t = a + p[0] * step; c[i + j ? 'lineTo' : 'moveTo'](Math.cos(t) * p[1], Math.sin(t) * p[1]);
      });
    }
    c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = edge; c.lineWidth = Math.max(1, r * .02); c.stroke();
    circle(c, 0, 0, r * .74); c.strokeStyle = 'rgba(1,13,8,.28)'; c.lineWidth = Math.max(1, r * .03); c.stroke();
    c.restore();
  }
  var gears = {
    label: 'A small gear rolling around a fixed gear, with a counter of its turns',
    init: function () { return { k: 1, t: 0 }; }, still: { k: 1, t: .36 },
    draw: function (c, w, h, s, bare) {
      var r = Math.min(w, h) * .47 / (s.k + 2.2), R = r * s.k, x = w / 2, y = h / 2, th = s.t * TAU, psi = th * (R + r) / r;
      var at = function (a) { var p = a * (R + r) / r, gx = x + Math.sin(a) * (R + r), gy = y - Math.cos(a) * (R + r); return [gx + Math.sin(p) * r, gy - Math.cos(p) * r]; };
      circle(c, x, y, R + r); c.setLineDash([3, 9]); c.strokeStyle = 'rgba(191,251,209,.38)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
      if (s.t > 0) {
        c.beginPath(); for (var a = 0; a <= th + 1e-6; a += .02) { var p = at(a); c.lineTo(p[0], p[1]); }
        var e = at(th); c.lineTo(e[0], e[1]); c.strokeStyle = INK.mint; c.lineWidth = Math.max(2, r * .045); c.lineJoin = 'round'; c.stroke();
      }
      gear(c, x, y, R, 15 * s.k, 0, '#8fa79a', '#d5e3da');
      circle(c, x, y, r * .16); c.fillStyle = INK.deep; c.fill();
      var gx = x + Math.sin(th) * (R + r), gy = y - Math.cos(th) * (R + r);
      gear(c, gx, gy, r, 15, psi, INK.brass, '#fff0c8');
      var tip = at(th); c.beginPath(); c.moveTo(gx, gy); c.lineTo(tip[0], tip[1]); c.strokeStyle = '#a02d1c'; c.lineWidth = Math.max(3, r * .11); c.lineCap = 'round'; c.stroke();
      circle(c, gx, gy, r * .13); c.fillStyle = '#a02d1c'; c.fill();
      circle(c, tip[0], tip[1], r * .09); c.fillStyle = INK.white; c.fill();
      if (!bare && s.k > 1) text(c, (s.t * M.gearTurns(s.k)).toFixed(1), x, y + R * .45, Math.min(R * .34, 40), INK.forest);
    },
    read: function (s) {
      var n = s.t * M.gearTurns(s.k), size = s.k === 1 ? 'an identical gear' : 'a gear ' + s.k + ' times bigger';
      return s.t === 0 ? 'Ready to roll around ' + size + '.' : '<b>' + (Math.round(n * 10) / 10).toFixed(1) + ' turns</b> after ' + Math.round(s.t * 100) + '% of a lap around ' + size + '.';
    },
    controls: function (ui, s) {
      ui.play('Roll one lap', function () { ui.tween(4200 + s.k * 1200, function (t) { s.t = t; }, true); });
      ui.pick('Fixed gear', [['1', 'Same size'], ['2', '2 times bigger'], ['3', '3 times bigger']], '1', function (v) { ui.stop(); s.k = +v; s.t = 0; });
      ui.slide('Position on the lap', 0, 100, 0, function (v) { ui.stop(); s.t = v / 100; }, function () { return Math.round(s.t * 100); }, '%');
    }
  };

  /* ---- Penny ---- */
  var penny = {
    label: 'Two circles whose areas are the pennies saved so far and one million dollars',
    init: function () { return { d: 1 }; }, still: { d: 24.6 },
    draw: function (c, w, h, s) {
      var mil = 1e8, v = M.pennyCents(s.d), big = Math.max(mil, v), R = Math.min(w, h) * .46, x = w / 2, y = h / 2;
      var rm = R * Math.sqrt(mil / big), rp = R * Math.sqrt(v / big);
      var paint = function (r, a, b, edge) { var g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); circle(c, x, y, r); c.fillStyle = g; c.fill(); c.strokeStyle = edge; c.lineWidth = 2; c.stroke(); };
      var a = function () { paint(rm, '#02905e', INK.emerald, INK.mint); for (var i = 1; i < 5; i++) { circle(c, x, y, rm * (1 - i * .035)); c.strokeStyle = 'rgba(191,251,209,.16)'; c.lineWidth = 1; c.stroke(); } };
      var b = function () { paint(Math.max(rp, 1.5), '#f0b48c', '#b9653a', '#ffd9bf'); };
      if (rm > rp) { a(); b(); if (rm - rp > 60) text(c, '$1,000,000', x, y - (rm + rp) / 2, clamp(rm * .13, 13, 30), INK.white); }
      else { b(); a(); if (rm > 50) text(c, '$1,000,000', x, y, clamp(rm * .26, 12, 26), INK.white); if (rp - rm > 26) text(c, 'pennies', x, y - (rm + rp) / 2, clamp(rp * .1, 13, 24), '#3a1604'); }
    },
    read: function (s) {
      var d = Math.round(s.d), v = M.pennyCents(d), r = v / 1e8;
      return 'Day ' + d + ': you hold <b>' + money(v) + '</b>, ' + (r < .0001 ? 'far less than 0.01%' : r < 1 ? (r * 100).toFixed(r < .01 ? 2 : 1) + '%' : r.toFixed(2) + ' times') + (r < 1 ? ' of' : '') + ' the million.';
    },
    controls: function (ui, s) {
      ui.play('Run 30 days', function () { ui.tween(10000, function (t) { s.d = 1 + 29 * t; }); });
      ui.slide('Day', 1, 30, 1, function (v) { ui.stop(); s.d = v; }, function () { return Math.round(s.d); }, '');
    }
  };

  /* ---- Buffon ---- */
  var rng = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  function toss(s, n) {
    for (var i = 0; i < n; i++) {
      var y = s.r(), a = s.r() * Math.PI, half = Math.sin(a) / 2, hit = y - half < 0 || y + half > 1;
      s.n++; if (hit) s.x++;
      s.m.push([s.r(), Math.floor(s.r() * 5) + y, a, hit]);
    }
    if (s.m.length > 420) s.m.splice(0, s.m.length - 420);
  }
  var buffon = {
    label: 'Matches scattered on floorboards; the ones that cross a line are lit',
    init: function (seed) { var s = { n: 0, x: 0, m: [], r: rng(seed || (Date.now() & 0xffffff)) }; toss(s, 12); return s; },
    still: function () { var s = buffon.init(805); toss(s, 90); return s; },
    draw: function (c, w, h, s) {
      var b = h / 5, i;
      for (i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#0a2c1d' : '#0d3524'; c.fillRect(0, i * b, w, b); }
      c.fillStyle = 'rgba(191,251,209,.35)'; for (i = 1; i < 5; i++) c.fillRect(0, i * b - 1, w, 2);
      c.lineCap = 'round';
      s.m.forEach(function (m) {
        var x = m[0] * w, y = m[1] * b, dx = Math.cos(m[2]) * b / 2, dy = Math.sin(m[2]) * b / 2;
        c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x + dx, y + dy); c.strokeStyle = m[3] ? INK.brass : 'rgba(246,248,244,.42)'; c.lineWidth = m[3] ? 4 : 3; c.stroke();
        circle(c, x + dx, y + dy, 4); c.fillStyle = INK.red; c.fill();
      });
    },
    read: function (s) { return fmt(s.n) + ' throws, ' + fmt(s.x) + ' crossings. 2 &times; throws &divide; crossings = <b>' + (s.x ? (2 * s.n / s.x).toFixed(4) : 'no crossings yet') + '</b>'; },
    controls: function (ui, s) {
      ui.button('Throw 10', function () { toss(s, 10); }, true);
      ui.button('Throw 1,000', function () { toss(s, 1000); });
      ui.button('Throw 100,000', function () { toss(s, 100000); });
      ui.button('Sweep the floor', function () { s.n = s.x = 0; s.m = []; });
    }
  };

  /* ---- Cubes ---- */
  var SHADE = ['#F6F8F4', '#BFFBD1', '#7fd9a4', '#e3c27a', '#d98a5b', '#8fb8ff', '#c9b6ff', '#ff9d85'];
  var cubes = {
    label: 'A square built from L-shaped borders, one border per cube',
    init: function () { return { n: 4 }; }, still: { n: 5 },
    draw: function (c, w, h, s) {
      var T = M.tri(s.n), S = Math.min(w, h) * .92, u = S / T, x0 = (w - S) / 2, y0 = (h - S) / 2;
      for (var n = 1; n <= s.n; n++) {
        var a = M.tri(n - 1), b = M.tri(n), R = [], q;
        c.fillStyle = SHADE[(n - 1) % 8];
        for (q = b; q > 0; q -= n) R.push([a, Math.max(0, q - n), n, Math.min(n, q)]);
        for (q = a; q > 0; q -= n) R.push([Math.max(0, q - n), a, Math.min(n, q), n]);
        R.forEach(function (r) {
          c.fillStyle = SHADE[(n - 1) % 8]; c.fillRect(x0 + r[0] * u, y0 + r[1] * u, r[2] * u, r[3] * u);
          c.strokeStyle = 'rgba(1,13,8,.14)'; c.lineWidth = 1; c.beginPath();
          if (u > 7) { for (var i = 1; i < r[2]; i++) { c.moveTo(x0 + (r[0] + i) * u, y0 + r[1] * u); c.lineTo(x0 + (r[0] + i) * u, y0 + (r[1] + r[3]) * u); } for (i = 1; i < r[3]; i++) { c.moveTo(x0 + r[0] * u, y0 + (r[1] + i) * u); c.lineTo(x0 + (r[0] + r[2]) * u, y0 + (r[1] + i) * u); } c.stroke(); }
          c.strokeStyle = INK.night; c.lineWidth = 2.5; c.strokeRect(x0 + r[0] * u, y0 + r[1] * u, r[2] * u, r[3] * u);
        });
        if (n * u > 22) text(c, n + '³', x0 + (a + n / 2) * u, y0 + (a + n / 2) * u, clamp(n * u * .32, 12, 34), '#0b1a13');
      }
    },
    read: function (s) { var p = [], sum = 0; for (var i = 1; i <= s.n; i++) { p.push(fmt(i * i * i)); sum += i * i * i; } var T = M.tri(s.n); return p.join(' + ') + ' = <b>' + fmt(sum) + ' = ' + T + '<sup>2</sup></b>'; },
    controls: function (ui, s) { ui.slide('Cubes', 1, 8, 4, function (v) { s.n = v; }, function () { return s.n; }, ''); }
  };

  /* ---- Overhang ---- */
  var overhang = {
    label: 'A stack of blocks leaning past the edge of a table',
    init: function () { return { n: 1 }; }, still: { n: 6 },
    draw: function (c, w, h, s) {
      var over = M.overhang(s.n), L = Math.min(w * .30, w * .56 / Math.max(over, 1)), t = Math.min(L * .22, h * .66 / s.n), edge = w * .40, top = h * .82, gap = Math.min(2, t * .15);
      c.fillStyle = INK.emerald; c.fillRect(0, top, edge, h - top);
      c.fillStyle = '#02905e'; c.fillRect(0, top, edge, 8);
      for (var j = s.n; j >= 1; j--) {
        var right = edge + (M.overhang(s.n) - M.overhang(j - 1)) * L, y = top - (s.n - j + 1) * t, clear = right - L > edge;
        c.fillStyle = clear ? INK.mint : INK.brass; c.fillRect(right - L, y + gap, L, t - gap);
        c.fillStyle = 'rgba(1,13,8,.16)'; c.fillRect(right - L, y + t * .72, L, t * .28);
      }
      c.setLineDash([6, 7]); c.strokeStyle = 'rgba(246,248,244,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(edge, h * .05); c.lineTo(edge, top); c.stroke(); c.setLineDash([]);
      var e2 = edge + over * L, ym = top + (h - top) * .45;
      c.strokeStyle = INK.mint; c.lineWidth = 2; c.beginPath(); c.moveTo(edge + 2, ym); c.lineTo(e2, ym); c.moveTo(edge + 2, ym - 6); c.lineTo(edge + 2, ym + 6); c.moveTo(e2, ym - 6); c.lineTo(e2, ym + 6); c.stroke();
    },
    read: function (s) { var o = M.overhang(s.n); return s.n + (s.n === 1 ? ' block reaches ' : ' blocks reach ') + '<b>' + o.toFixed(3) + ' block lengths</b> past the edge.' + (o > 1 ? ' The top block clears the table.' : ''); },
    controls: function (ui, s) {
      ui.button('Add a block', function () { s.n = Math.min(40, s.n + 1); ui.sync(); }, true);
      ui.slide('Blocks', 1, 40, 1, function (v) { s.n = v; }, function () { return s.n; }, '');
    }
  };

  /* ---- Hotel ---- */
  var hotel = {
    label: 'The first ten rooms of an endless corridor, with a numbered guest in every room',
    init: function () { return { mode: 0, t: 0 }; }, still: { mode: 2, t: 1 },
    draw: function (c, w, h, s) {
      var N = 10, pad = w * .03, cw = (w - pad * 2) / N, dh = Math.min(h * .62, cw * 4.6), y = h * .55 - dh * .5, t = ease(s.t), i;
      for (i = 1; i <= N; i++) {
        var x = pad + (i - 1) * cw;
        c.fillStyle = INK.emerald; c.beginPath(); c.moveTo(x + cw * .1, y + dh); c.lineTo(x + cw * .1, y + cw * .4); c.arc(x + cw / 2, y + cw * .4, cw * .4, Math.PI, 0); c.lineTo(x + cw * .9, y + dh); c.closePath(); c.fill();
        text(c, i, x + cw / 2, y + cw * .36, clamp(cw * .3, 10, 22), INK.mint);
      }
      c.fillStyle = INK.brass; c.fillRect(0, y + dh, w, 4);
      var r = cw * .37, guest = function (pos, lift, id, fresh) { var gx = pad + (pos - .5) * cw, gy = y + dh - r * 1.15 - lift; circle(c, gx, gy, r); c.fillStyle = fresh ? INK.mint : INK.paper; c.fill(); text(c, id, gx, gy + 1, r * (String(id).length > 2 ? .7 : .95), INK.forest); };
      for (i = N * 2; i >= 1; i--) { var to = s.mode === 1 ? i + 1 : s.mode === 2 ? 2 * i : i, p = i + (to - i) * t; if (p <= N + 1) guest(p, Math.sin(t * Math.PI) * dh * .75, i); }
      if (s.mode && s.t > .72) { var q = (s.t - .72) / .28, up = (1 - q) * -dh * .5; if (s.mode === 1) guest(1, up, 'new', 1); else for (i = 1; i <= N; i += 2) guest(i, up, 'new', 1); }
    },
    read: function (s) { return !s.mode ? 'Every room is taken, and there is no last room.' : s.t < 1 ? 'Everyone moves at the same moment.' : s.mode === 1 ? 'Guest n moved to room <b>n + 1</b>. Room 1 opened for one new guest.' : 'Guest n moved to room <b>2n</b>. Every odd room opened: space for an endless coach.'; },
    controls: function (ui, s) {
      var go = function (m) { return function () { s.mode = m; ui.tween(3400, function (t) { s.t = t; }); }; };
      ui.button('One new guest', go(1), true, true); ui.button('An endless coach', go(2), false, true);
      ui.button('Back to the start', function () { ui.stop(); s.mode = 0; s.t = 0; });
    }
  };

  /* ---- Shuffle ---- */
  var fresh = function () { var d = []; for (var i = 0; i < 52; i++) d.push(i); return d; };
  var shuffle = {
    label: 'Fifty-two cards coloured by their starting position',
    init: function () { return { d: fresh(), from: null, t: 1, n: 0 }; },
    still: function () { var d = fresh(); for (var i = 0; i < 2; i++) d = M.shuffle(d); return { d: d, from: null, t: 1, n: 2 }; },
    draw: function (c, w, h, s) {
      var cols = w > 520 ? 13 : 9, rows = Math.ceil(52 / cols), g = Math.max(4, w * .010), pad = w * .03, cw = Math.min((w - 2 * pad - g * (cols - 1)) / cols, ((h * .94 - g * (rows - 1)) / rows) / 1.36), ch = cw * 1.36;
      var x0 = (w - cols * cw - (cols - 1) * g) / 2, y0 = (h - rows * ch - (rows - 1) * g) / 2, t = ease(s.t);
      var at = function (p) { return [x0 + (p % cols) * (cw + g), y0 + Math.floor(p / cols) * (ch + g)]; };
      s.d.forEach(function (card, i) {
        var b = at(i), a = s.from && s.t < 1 ? at(s.from.indexOf(card)) : b, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, home = card === i && s.t >= 1;
        c.fillStyle = 'hsl(' + (card / 52 * 300) + ' 62% 66%)'; c.beginPath(); if (c.roundRect) c.roundRect(x, y, cw, ch, cw * .14); else c.rect(x, y, cw, ch); c.fill();
        if (home) { c.strokeStyle = INK.white; c.lineWidth = Math.max(2, cw * .07); c.stroke(); }
        text(c, card + 1, x + cw / 2, y + ch / 2, cw * .40, '#0b1a13');
      });
    },
    read: function (s) { return s.n === 0 ? 'A fresh deck, in order. White outlines mark cards in their starting place.' : 'After ' + s.n + (s.n === 1 ? ' perfect shuffle: ' : ' perfect shuffles: ') + '<b>' + M.home(s.d) + ' of 52</b> cards are in their starting place.'; },
    controls: function (ui, s) {
      ui.button('Shuffle once', function () { if (s.from && s.t < 1) return; s.from = s.d; s.d = M.shuffle(s.d); s.n++; ui.tween(3000, function (t) { s.t = t; }); }, true, true);
      ui.button('New deck', function () { ui.stop(); s.d = fresh(); s.t = 1; s.n = 0; s.from = null; });
    }
  };

  var ALL = { gears: gears, penny: penny, buffon: buffon, cubes: cubes, overhang: overhang, hotel: hotel, shuffle: shuffle };
  var PZ = { math: M, all: ALL, toss: toss, rng: rng };
  if (typeof module !== 'undefined') { module.exports = PZ; return; }
  window.PZ = PZ;

  var reduce = document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(host) {
    var P = ALL[host.getAttribute('data-puzzle')], small = host.hasAttribute('data-still');
    var cv = host.querySelector('canvas'), c = cv.getContext('2d'), out = host.querySelector('.pz-read'), box = host.querySelector('.pz-ctl');
    var s = small ? (typeof P.still === 'function' ? P.still() : P.still) : P.init(), raf = 0, syncs = [], tapped = -1e4; // tapped: a button works at most every 0.7 s, so that fast tapping cannot make the picture flicker
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', P.label);
    function paint() {
      var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); P.draw(c, w, h, s, small);
      if (out) out.innerHTML = P.read(s);
    }
    if (!small && box) {
      var ui = {
        stop: function () { cancelAnimationFrame(raf); raf = 0; },
        sync: function () { syncs.forEach(function (f) { f(); }); },
        tween: function (ms, f, soft) {
          ui.stop(); if (reduce) { f(1); ui.sync(); paint(); return; }
          var t0 = performance.now();
          (function step(now) { var t = clamp((now - t0) / ms, 0, 1); f(soft ? t * t * (3 - 2 * t) : t); ui.sync(); paint(); if (t < 1) raf = requestAnimationFrame(step); })(t0);
        },
        button: function (label, fn, main, own) { var b = document.createElement('button'); b.type = 'button'; b.className = main ? 'btn' : 'btn ghost'; b.textContent = label; b.addEventListener('click', function () { var t = performance.now(); if (t - tapped < 700) return; tapped = t; fn(); if (!own) paint(); }); box.appendChild(b); return b; },
        play: function (label, fn) { host.pzPlay = fn; return ui.button(label, fn, true, true); },
        pick: function (label, opts, val, fn) {
          var g = document.createElement('div'); g.className = 'pz-pick'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
          opts.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', o[0] === val); b.addEventListener('click', function () { g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); fn(o[0]); ui.sync(); paint(); }); g.appendChild(b); });
          box.appendChild(g);
        },
        slide: function (label, a, b, v, fn, get, unit) {
          var l = document.createElement('label'); l.className = 'pz-slide'; l.innerHTML = '<span>' + label + ' <b></b></span><input type="range" min="' + a + '" max="' + b + '" value="' + v + '">';
          var i = l.querySelector('input'), n = l.querySelector('b'), sy = function () { i.value = get(); n.textContent = get() + unit; };
          i.addEventListener('input', function () { fn(+i.value); sy(); paint(); }); syncs.push(sy); sy(); box.appendChild(l);
        }
      };
      P.controls(ui, s);
    }
    if (window.ResizeObserver) { var ro = new ResizeObserver(paint); ro.observe(cv); } else addEventListener('resize', paint);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
    paint();
  }
  document.querySelectorAll('[data-puzzle]').forEach(mount);

  /* The guess: pick a bubble, see if you were right, and the answer opens. */
  document.querySelectorAll('[data-guess]').forEach(function (g) {
    var right = g.getAttribute('data-guess'), ans = document.getElementById(g.getAttribute('data-opens')), v = g.querySelector('.verdict');
    g.querySelectorAll('.choice').forEach(function (b) {
      b.addEventListener('click', function () {
        var pick = b.getAttribute('data-l');
        g.querySelectorAll('.choice').forEach(function (x) { x.disabled = true; var L = x.getAttribute('data-l'); if (L === right) x.classList.add('right'); else if (L === pick) x.classList.add('wrong'); });
        v.textContent = pick === right ? g.getAttribute('data-yes') : g.getAttribute('data-no');
        if (ans) ans.open = true;
        var pz = document.querySelector('[data-puzzle="gears"]:not([data-still])'); if (pz && pz.pzPlay) pz.pzPlay();
      });
    });
  });
})();
