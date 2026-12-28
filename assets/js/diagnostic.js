/* Diagnostic: 10 questions from the public bank (2 per topic), 21:20 total, scored by topic. */
(function () {
  var S = window.SLsite, doc = document, B = window.BANK || [];
  var $ = function (id) { return doc.getElementById(id); };
  var IDS = ['2026-11-22-r1', '2026-11-21-c1', '2026-11-28-c1', '2026-11-23-r1', '2026-11-27-c1', '2026-11-29-r1', '2026-12-04-r1', '2026-12-05-c1', '2026-11-24-c1', '2026-12-01-c1'];
  var QS = IDS.map(function (id) { return B.filter(function (q) { return q.id === id; })[0]; }).filter(Boolean);
  var LIMIT = 1280, KEY = '805sl-diagnostic-v1';
  var i = 0, picks = [], times = [], tStart = 0, qStart = 0, timer = null, pick = null;
  var last = null; try { last = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (last && last.score != null) $('d-last').textContent = 'Last time: ' + last.score + '/10';
  var fmt = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  function show(id) { ['d-intro', 'd-run', 'd-res'].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo({ top: 0 }); }

  function render() {
    var q = QS[i]; pick = null; $('d-next').disabled = true;
    $('d-q').innerHTML = S.cardHTML(q, 'Question ' + (i + 1));
    $('d-q').querySelector('.qsol').remove();
    $('d-count').textContent = 'Question ' + (i + 1) + ' of ' + QS.length;
    $('d-next').innerHTML = (i === QS.length - 1 ? 'See my result' : 'Next question') + ' <svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    $('d-dots').innerHTML = QS.map(function (_, k) { return '<i class="' + (k < i ? 'done' : k === i ? 'cur' : '') + '"></i>'; }).join('');
    $('d-q').querySelectorAll('.choice').forEach(function (b) {
      b.addEventListener('click', function () {
        $('d-q').querySelectorAll('.choice').forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); pick = b.getAttribute('data-l'); $('d-next').disabled = false;
      });
    });
    qStart = performance.now();
    var f = $('d-q').querySelector('.choice'); if (f) f.focus({ preventScroll: true });
  }
  function next() {
    picks[i] = pick; times[i] = (performance.now() - qStart) / 1000; i++;
    if (i < QS.length) render(); else finish(false);
  }
  function tick() {
    var left = LIMIT - (performance.now() - tStart) / 1000;
    $('d-clock').textContent = fmt(left); $('d-clock').classList.toggle('low', left < 120);
    if (left <= 0) { for (var k = i; k < QS.length; k++) { picks[k] = k === i ? pick : null; times[k] = k === i ? (performance.now() - qStart) / 1000 : 0; } finish(true); }
  }
  function finish(timeout) {
    clearInterval(timer);
    var total = Math.min(LIMIT, (performance.now() - tStart) / 1000);
    var score = 0, by = {};
    QS.forEach(function (q, k) {
      var ok = picks[k] === q.a; if (ok) score++;
      by[q.topic] = by[q.topic] || { ok: 0, n: 0 }; by[q.topic].n++; if (ok) by[q.topic].ok++;
    });
    try { localStorage.setItem(KEY, JSON.stringify({ score: score, at: Date.now() })); } catch (e) {}
    show('d-res');
    $('d-score').textContent = score + '/10';
    $('d-time').textContent = fmt(total) + ' used' + (timeout ? ', time ran out' : '');
    setTimeout(function () { $('d-ring').style.strokeDashoffset = String(326.7 * (1 - score / 10)); }, 80);
    var avg = total / QS.length;
    $('d-sum').textContent = (score >= 9 ? 'Excellent accuracy. ' : score >= 7 ? 'Solid base, with clear gaps to close. ' : score >= 4 ? 'Real potential here, and the gaps are specific. ' : 'A clear starting point. ') +
      'You averaged ' + fmt(avg) + ' per question against a target of 2:08' + (avg > 128 ? ', so pacing is worth working on too.' : '.');
    var topics = Object.keys(by);
    $('d-bars').innerHTML = topics.map(function (t) {
      return '<div class="bar"><span>' + S.TOPICS[t].name + '</span><span class="t"><i style="width:0" data-w="' + (by[t].ok / by[t].n * 100) + '%"></i></span><span>' + by[t].ok + '/' + by[t].n + '</span></div>';
    }).join('');
    setTimeout(function () { $('d-bars').querySelectorAll('i').forEach(function (b) { b.style.width = b.getAttribute('data-w'); }); }, 120);
    var weak = topics.filter(function (t) { return by[t].ok < by[t].n; }).sort(function (a, b) { return by[a].ok / by[a].n - by[b].ok / by[b].n; });
    var rec = weak.slice(0, 3).map(function (t) { return '<div><h4>Study ' + S.TOPICS[t].name.toLowerCase() + '</h4><p>You got ' + by[t].ok + ' of ' + by[t].n + '. The method is in ' + S.TOPICS[t].ch + ' of The Whole Test.</p></div>'; });
    if (!rec.length) rec.push('<div><h4>Go for speed</h4><p>Perfect accuracy. Go through the hard questions next, and give Data Insights and Verbal the same care.</p></div>');
    rec.push('<div><h4>Then sit a full section</h4><p>The Whole Test has 10 mock tests, each with all three sections: 21 Quant, 20 Data Insights and 23 Verbal questions, with full solutions.</p></div>');
    $('d-rec').innerHTML = rec.join('');
    var rank = topics.slice().sort(function (a, b) { return by[a].ok / by[a].n - by[b].ok / by[b].n; });
    drawPlan(rank, 4);
    $('d-rev').innerHTML = QS.map(function (q, k) {
      var ok = picks[k] === q.a;
      return '<details><summary><span class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '&#10003;' : '&times;') + '</span><span>' + (k + 1) + '. ' + q.stem + '</span></summary><div class="body"><p><strong>Your answer:</strong> ' + (picks[k] || 'none') + '. <strong>Correct:</strong> ' + q.a + ', ' + q.ch['ABCDE'.indexOf(q.a)] + '. <strong>Time:</strong> ' + fmt(times[k] || 0) + '</p><p><strong>The trap:</strong> ' + q.trap + '</p><p><strong>Fast way:</strong> ' + q.fast + '</p></div></details>';
    }).join('');
  }
  function drawPlan(rank, weeks) {
    var C = window.SL, CH = window.CHAPTERS;
    $('d-weeks').innerHTML = [2, 4, 8, 12].map(function (w) { return '<button type="button" data-w="' + w + '" aria-pressed="' + (w === weeks) + '">' + w + ' weeks</button>'; }).join('');
    $('d-weeks').querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { drawPlan(rank, +b.getAttribute('data-w')); }); });
    var P = window.SLplan.make(rank, weeks, CH);
    $('d-plan').innerHTML = P.map(function (w, k) {
      var free = w.topics.map(function (t) { return '<a href="' + C.ROOT + 'practice/index.html#' + t + '">' + S.TOPICS[t].name + '</a>'; });
      var ch = w.ch.map(function (c) { return c + '. ' + CH[c - 1].t; });
      return '<li><b>Week ' + (k + 1) + '</b><div>' + (w.last
        ? '<p><strong>Free:</strong> retake this diagnostic, then redo every question you missed. Start with ' + free[0] + '.</p><p><strong>In the book:</strong> a mock test, then one day of review for each section.</p>'
        : '<p><strong>Free:</strong> the Daily 3 every day' + (free.length ? ', plus ' + free.join(' and ') : '') + '.</p><p><strong>In the book:</strong> ' + (ch.length ? 'chapter' + (ch.length > 1 ? 's ' : ' ') + ch.join('; ') : 'redo what you missed the week before') + '.</p>' + (w.side.length ? '<p><strong>Alongside:</strong> ' + w.side.map(function (c) { return c + '. ' + CH[c - 1].t; }).join('; ') + '.</p>' : '')) + '</div></li>';
    }).join('');
    $('d-note').textContent = weeks === 2 ? 'Two weeks is short, so this covers only your two weakest topics.' : 'Your weakest topics come first, while you have the most time to repeat them.';
  }
  $('d-print').addEventListener('click', function () { window.print(); });
  $('d-start').addEventListener('click', function () {
    i = 0; picks = []; times = []; show('d-run'); tStart = performance.now(); render(); tick(); timer = setInterval(tick, 250);
  });
  $('d-next').addEventListener('click', next);
  $('d-again').addEventListener('click', function () { show('d-intro'); });
})();
