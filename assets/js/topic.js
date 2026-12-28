/* Topic pages: turns the written questions into playable cards. Without JavaScript they stay readable. */
(function () {
  var S = window.SLsite, B = {}; (window.BANK || []).forEach(function (q) { B[q.id] = q; });
  document.querySelectorAll('[data-q]').forEach(function (el, k) { var q = B[el.getAttribute('data-q')]; if (q) { el.innerHTML = S.cardHTML(q, 'Question ' + (k + 1)); S.wire(el, q); } });
})();
