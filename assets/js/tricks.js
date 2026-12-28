/* Free tricks: the long way / short way switch, two small models to drag, and the practice questions. The text is in the page, so it reads without this script. */
(function () {
  var S = window.SLsite, all = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  all('.ways').forEach(function (w) {
    var cols = all('.way', w), bar = document.createElement('div');
    bar.className = 'wsw'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Choose a way to solve it');
    cols.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c.querySelector('h4').textContent; b.addEventListener('click', function () { show(i); }); bar.appendChild(b); });
    function show(i) { w.setAttribute('data-on', i); cols.forEach(function (c, k) { c.hidden = k !== i; }); all('button', bar).forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }
    w.classList.add('live'); w.insertBefore(bar, w.firstChild); show(0);
  });

  var NS = 'http://www.w3.org/2000/svg', num = function (n) { return n.toLocaleString('en-US'); };
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function toy(host, label, min, max, start, svg, draw) {
    host.innerHTML = '<svg viewBox="0 0 480 150" aria-hidden="true">' + svg + '</svg><p class="toy-out" aria-live="polite"></p><label class="pz-slide"><span>' + label + '</span><input type="range" min="' + min + '" max="' + max + '" value="' + start + '"></label>';
    var inp = host.querySelector('input'), out = host.querySelector('.toy-out'), at = function (id, o) { var e = host.querySelector('.' + id); for (var k in o) if (k === 'text') e.textContent = o[k]; else e.setAttribute(k, o[k]); };
    function go() { out.innerHTML = draw(+inp.value, at); }
    inp.addEventListener('input', go); go();
  }
  var T = {
    /* 97 x 103: two dots at the same distance from 100 */
    middle: function (h) {
      toy(h, 'Move both numbers away from 100', 1, 20, 3,
        '<path class="ax" d="M20 84H460"/><path class="gap gl"/><path class="gap gr"/><circle class="mid" cx="240" cy="84" r="8"/><circle class="dot dl" cy="84" r="11"/><circle class="dot dr" cy="84" r="11"/><text x="240" y="122">100</text><text class="tl" y="50"></text><text class="tr" y="50"></text>',
        function (d, at) {
          var x = 28 + d * 8.6, l = 240 - x, r = 240 + x;
          at('dl', { cx: l }); at('dr', { cx: r }); at('gl', { d: 'M' + l + ' 84H232' }); at('gr', { d: 'M248 84H' + r }); at('tl', { x: l, text: 100 - d }); at('tr', { x: r, text: 100 + d });
          return '<b>' + (100 - d) + ' × ' + (100 + d) + '</b> = 100² − ' + d + '² = 10,000 − ' + num(d * d) + ' = <b>' + num(10000 - d * d) + '</b>';
        });
    },
    /* A 10% and a 30% solution: the mixture is the balance point */
    seesaw: function (h) {
      toy(h, 'Choose the strength of the mixture', 11, 29, 15,
        '<path class="ax" d="M50 88H430"/><path class="ful"/><circle class="dot wl" cx="50"/><circle class="dot wr" cx="430"/><text class="nl" x="50" y="112">10%</text><text class="nr" x="430" y="112">30%</text><text class="nm" y="140"></text>',
        function (m, at) {
          var x = 50 + (m - 10) * 19, a = 30 - m, b = m - 10, g = gcd(a, b), ra = 9 + 24 * Math.sqrt(a / 20), rb = 9 + 24 * Math.sqrt(b / 20);
          at('ful', { d: 'M' + x + ' 90l-13 24h26z' }); at('wl', { r: ra, cy: 86 - ra }); at('wr', { r: rb, cy: 86 - rb }); at('nm', { x: x, text: m + '%' });
          return m + ' is <b>' + b + '</b> away from 10 and <b>' + a + '</b> away from 30. So you need the 10% and the 30% solution in the ratio <b>' + a / g + ' : ' + b / g + '</b>.';
        });
    }
  };
  all('[data-toy]').forEach(function (h) { T[h.getAttribute('data-toy')](h); });

  var data = document.getElementById('tq');
  if (data && S) JSON.parse(data.textContent).forEach(function (q) { var el = document.querySelector('[data-q="' + q.id + '"]'); el.innerHTML = S.cardHTML(q, ''); S.wire(el, q); });
})();
