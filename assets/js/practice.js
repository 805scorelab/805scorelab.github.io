/* Practice bank: section, topic, level and progress filters. The topic lives in the address (#topic), so filters can be linked. */
(function () {
  var S = window.SLsite, C = window.SL, doc = document, B = window.BANK || [], PAGE = 12;
  var $ = function (id) { return doc.getElementById(id); };
  var TK = Object.keys(S.TOPICS), sec = 'all', topic = 'all', level = 0, state = 'all', shown = 0, list = [], k = 0;
  // questions that share a passage stay together; the rest follows the order of the topics
  B = B.map(function (q, i) { return { q: q, i: i, t: TK.indexOf(q.topic) }; }).sort(function (a, b) { return a.t - b.t || (a.q.set || b.q.set ? 0 : (a.q.d || 1) - (b.q.d || 1)) || a.i - b.i; }).map(function (x) { return x.q; });
  function stats() {
    var done = 0, right = 0;
    B.forEach(function (q) { var p = S.progress[q.id]; if (p) { done++; if (p === q.a) right++; } });
    $('p-done').textContent = done; $('p-right').textContent = right; $('p-acc').textContent = done ? Math.round(right / done * 100) + '%' : '0%';
  }
  var OFFERS = [
    { h: '876 more, with a lesson for each topic.', p: 'The Whole Test: 22 chapters on Quant, Data Insights and Verbal, 10 full mock tests, and a solution for every question.', b: '<a class="btn" href="../guide/index.html">' + (C.ON_SALE ? 'Get the book, ' + C.PRICE : 'See the book') + '</a>' },
    { h: 'Ready for the whole thing?', p: 'Take a full mock test, free: 64 questions on the clock, with a report and a study plan.', b: '<a class="btn" href="../mocks/free/index.html#free">Open the free test</a>' },
    { h: 'Not sure where you stand?', p: 'Take the 10-question Quant diagnostic at real GMAT pace and see your weakest topic.', b: '<a class="btn" href="../diagnostic/index.html">Start the diagnostic</a>' },
    { h: 'Three a day keeps it easy.', p: 'The Daily 3 takes a few minutes and keeps your streak.', b: '<a class="btn" href="../daily/index.html">Play today&rsquo;s three</a>' },
    { h: 'Need a break from the GMAT?', p: 'Seven puzzles to guess, play with and argue about, and a book with 150.', b: '<a class="btn" href="../puzzles/index.html">Open the puzzles</a>' }
  ];
  function offer(n) { if (n % 8) return ''; var o = OFFERS[(n / 8 - 1) % OFFERS.length]; return '<aside class="pup"><div><h2 class="h3">' + o.h + '</h2><p>' + o.p + '</p></div>' + o.b + '</aside>'; }
  function match(q, s, t, l, st) {
    var p = S.progress[q.id];
    return (s === 'all' || S.TOPICS[q.topic].sec === s) && (t === 'all' || q.topic === t) && (!l || q.d === l) && (st === 'all' || (st === 'new' ? !p : p && p !== q.a));
  }
  function count(s, t, l, st) { return B.filter(function (q) { return match(q, s, t, l, st); }).length; }
  function chips(id, items, cur, go) {
    $(id).innerHTML = items.map(function (x) { return '<button type="button" class="chip" data-v="' + x[0] + '" aria-pressed="' + (String(x[0]) === String(cur)) + '">' + x[1] + (x[2] === undefined ? '' : ' <b>' + x[2] + '</b>') + '</button>'; }).join('');
    $(id).querySelectorAll('.chip').forEach(function (c) { c.addEventListener('click', function () { go(c.getAttribute('data-v')); }); });
    var on = $(id).querySelector('[aria-pressed="true"]'); if (on) $(id).scrollLeft = Math.max(0, on.offsetLeft - $(id).offsetLeft - 60);
  }
  function filters() {
    chips('p-sec', [['all', 'All', count('all', 'all', 0, 'all')]].concat(Object.keys(S.SECTIONS).map(function (s) { return [s, S.SECTIONS[s], count(s, 'all', 0, 'all')]; })), sec, function (v) { set(v); });
    var ts = TK.filter(function (t) { return sec !== 'all' && S.TOPICS[t].sec === sec; });
    $('p-topics').hidden = !ts.length;
    chips('p-topics', [['all', 'All topics']].concat(ts.map(function (t) { return [t, S.TOPICS[t].name, count(sec, t, 0, 'all')]; })), topic, function (v) { set(v === 'all' ? sec : v); });
    chips('p-level', [[0, 'Any level'], [1, S.LEVELS[1]], [2, S.LEVELS[2]], [3, S.LEVELS[3]]], level, function (v) { level = +v; draw(); });
    chips('p-state', [['all', 'All questions'], ['new', 'Not answered'], ['miss', 'Missed']], state, function (v) { state = v; draw(); });
  }
  function set(v) { if ((location.hash || '#all').slice(1) === v) return; location.hash = v; }
  function more() {
    var end = Math.min(list.length, shown + PAGE); while (end < list.length && list[end].set && list[end].set === list[end - 1].set) end++;
    k = S.drawList($('p-list'), list.slice(shown, end), stats, offer, k); shown = end;
    $('p-more').hidden = shown >= list.length; $('p-count').textContent = list.length ? 'Showing ' + shown + ' of ' + list.length + '.' : (state === 'miss' ? 'Nothing missed here. ' : '') + 'No question fits these filters.';
  }
  function draw() { filters(); list = B.filter(function (q) { return match(q, sec, topic, level, state); }); shown = 0; k = 0; $('p-list').innerHTML = ''; more(); stats(); }
  function read() { var h = (location.hash || '#all').slice(1); topic = S.TOPICS[h] ? h : 'all'; sec = topic !== 'all' ? S.TOPICS[h].sec : S.SECTIONS[h] ? h : 'all'; draw(); }
  window.addEventListener('hashchange', read);
  $('p-more').addEventListener('click', more);
  $('p-reset').addEventListener('click', function () { S.progress = {}; S.saveProgress(); draw(); });
  read();
})();
