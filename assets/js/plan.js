/* Study plan: spreads the Quant chapters over the weeks left, weakest topics first, with the Data Insights and
   Verbal chapters beside them. Used by the diagnostic. */
(function () {
  var MAP = { 'arithmetic-and-percents': [3, 4, 14], 'number-properties': [1, 2, 5], 'algebra': [6, 7, 8, 9], 'word-problems': [10, 11], 'counting-and-probability': [12, 13] };
  var SIDE = [20, 21, 22, 15, 16, 17, 18, 19];
  function make(rank, weeks, chapters) {
    var short = weeks <= 2, use = short ? rank.slice(0, 2) : rank, list = [], out = [], n = weeks - 1, total = 0, acc = 0;
    use.forEach(function (t) { MAP[t].forEach(function (c) { list.push({ c: c, t: t }); }); });
    list.forEach(function (x) { total += chapters[x.c - 1].p; });
    for (var i = 0; i < n; i++) out.push({ ch: [], side: [], topics: [] });
    list.forEach(function (x) { var w = Math.min(n - 1, Math.floor((acc + chapters[x.c - 1].p / 2) / total * n)); acc += chapters[x.c - 1].p; out[w].ch.push(x.c); if (out[w].topics.indexOf(x.t) < 0) out[w].topics.push(x.t); });
    if (!short) SIDE.forEach(function (c, k) { out[Math.min(n - 1, Math.floor((k + .5) / SIDE.length * n))].side.push(c); });
    out.push({ last: true, ch: [], side: [], topics: [rank[0]] }); return out;
  }
  if (typeof module !== 'undefined') { module.exports = { make: make, MAP: MAP }; return; }
  window.SLplan = { make: make, MAP: MAP };
})();
