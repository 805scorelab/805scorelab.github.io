/* Puzzle pages: the matching GMAT question and the copy-link button. */
(function () {
  var S = window.SLsite, el = document.getElementById('match'), b = document.getElementById('copy');
  var q = (window.BANK || []).filter(function (x) { return x.id === el.getAttribute('data-q'); })[0];
  if (q) { el.innerHTML = S.cardHTML(q, ''); S.wire(el, q); }
  b.addEventListener('click', function () {
    var u = location.href.split('#')[0].replace(/index\.html$/, ''), no = function () { b.textContent = 'Copy it from the address bar'; };
    try { navigator.clipboard.writeText(u).then(function () { b.textContent = 'Copied'; }, no); } catch (e) { no(); }
  });
})();
