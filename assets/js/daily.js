/* Daily 3: the same three questions for everyone on a given date, a streak, and a result to share.
   Everything is kept in this browser. */
(function () {
  var S = window.SLsite, C = window.SL, KEY = '805sl-daily-v1', $ = function (id) { return document.getElementById(id); };
  var n = new Date(), day = Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5), QS = S.dailySet(day), T = 'daily-' + day + '-';
  var st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  if (st.day !== day) { st.day = day; st.secs = 0; st.done = false; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  var fmt = function (s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  var date = n.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), i = 0, t0 = 0, tick = null;
  var pick = function (k) { return S.progress[T + k]; }, ok = function (k) { return pick(k) === QS[k].a; };
  var alive = function () { return st.last === day || st.last === day - 1 ? st.streak || 0 : 0; };
  $('dy-date').textContent = date; $('dy-streak').textContent = alive(); $('dy-best').textContent = st.best || 0;
  function clock() { $('dy-clock').textContent = fmt(st.secs + (t0 ? (performance.now() - t0) / 1000 : 0)); }
  function pause() { if (!t0) return; st.secs += (performance.now() - t0) / 1000; t0 = 0; clearInterval(tick); save(); clock(); }
  function show(id) { ['dy-start', 'dy-run', 'dy-end'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function dots() { $('dy-dots').innerHTML = QS.map(function (_, k) { return '<i class="' + (pick(k) ? (ok(k) ? 'done' : 'miss') : k === i ? 'cur' : '') + '"></i>'; }).join(''); }
  function ask() {
    var q = Object.assign({}, QS[i], { id: T + i });
    show('dy-run'); $('dy-q').innerHTML = S.cardHTML(q, (i + 1) + ' of 3'); $('dy-next').hidden = true; dots();
    S.wire($('dy-q'), q, function () { pause(); dots(); $('dy-next').hidden = false; $('dy-next').textContent = i < 2 ? 'Next question' : 'See my result'; });
    t0 = performance.now(); clearInterval(tick); tick = setInterval(clock, 250); clock();
  }
  function end() {
    var right = QS.filter(function (_, k) { return ok(k); }).length;
    if (!st.done) { st.streak = st.last === day - 1 ? (st.streak || 0) + 1 : 1; st.last = day; st.best = Math.max(st.best || 0, st.streak); st.done = true; save(); }
    show('dy-end'); $('dy-streak').textContent = st.streak; $('dy-best').textContent = st.best;
    $('dy-score').textContent = right + ' of 3'; $('dy-time').textContent = 'in ' + fmt(st.secs) + (st.streak > 1 ? ', day ' + st.streak + ' in a row' : '');
    $('dy-sq').innerHTML = QS.map(function (_, k) { return '<i class="' + (ok(k) ? 'ok' : '') + '">' + (ok(k) ? 'Right' : 'Missed') + '</i>'; }).join('');
    var miss = QS.filter(function (_, k) { return !ok(k); })[0];
    $('dy-tip').innerHTML = miss ? 'One to work on: ' + S.TOPICS[miss.topic].name.toLowerCase() + '. <a href="' + C.ROOT + 'practice/index.html#' + miss.topic + '">Practise that topic</a>' : 'Nothing missed today. <a href="' + C.ROOT + 'diagnostic/index.html">Try ten questions at real pace</a>';
    wait(); setInterval(wait, 30000);
  }
  function wait() { var a = new Date(), b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1), m = Math.max(1, Math.ceil((b - a) / 6e4)); $('dy-wait').textContent = 'Next three in ' + (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + m % 60 + ' min.'; }
  $('dy-share').addEventListener('click', function () {
    var u = location.href.split(/[?#]/)[0].replace(/index\.html$/, ''), b = $('dy-share');
    var x = '805 Daily 3, ' + date + '\n' + QS.map(function (_, k) { return ok(k) ? '🟩' : '🟥'; }).join('') + ' ' + fmt(st.secs) + (st.streak > 1 ? '\nStreak: ' + st.streak + ' days' : '') + '\n' + u;
    var copy = function () { var no = function () { b.textContent = 'Could not copy'; }; try { navigator.clipboard.writeText(x).then(function () { b.textContent = 'Copied. Paste it anywhere'; }, no); } catch (e) { no(); } };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ text: x }).catch(function (e) { if (e.name !== 'AbortError') copy(); }); else copy();
  });
  $('dy-go').addEventListener('click', ask);
  $('dy-next').addEventListener('click', function () { i++; if (i < 3) { ask(); window.scrollTo({ top: 0 }); } else end(); });
  while (i < 3 && pick(i)) i++;
  if (i === 3) end(); else { show('dy-start'); if (i) $('dy-go').textContent = 'Carry on with question ' + (i + 1); }
})();
