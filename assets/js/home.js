/* Home: one GMAT question that changes every day and never repeats that day's Daily 3. */
(function () {
  var S = window.SLsite, el = document.getElementById('qotd');
  if (!el) return;
  var n = new Date(), day = Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5), q = S.dailySet(day, 0, 1, true)[0];
  el.innerHTML = S.cardHTML(q, 'Today'); S.wire(el, q);
  S.timer(document.getElementById('qtimer'), 10);
})();
