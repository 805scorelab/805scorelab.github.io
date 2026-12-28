/* 805 Score Lab: header, question cards and the 10-second timer. No tracking, no third-party calls.
   window.SL is written into each page by tools/build.mjs from site.config.json. */
(function () {
  var C = window.SL || {};
  var doc = document, root = doc.documentElement;
  var reduce = root.classList.contains('still') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.remove('no-js');
  if (!reduce) root.classList.add('motion');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); };

  /* Header: solid after scrolling, hides on the way down, returns on the way up */
  var head = $('.head'), lastY = 0;
  function onScroll() {
    var y = window.scrollY || 0;
    if (head) {
      head.classList.toggle('scrolled', y > 30);
      head.classList.toggle('hide', y > 400 && y > lastY + 4 && !root.classList.contains('menu-open'));
      if (y < lastY - 4) head.classList.remove('hide');
    }
    var sb = $('.sticky-buy');
    if (sb) sb.classList.toggle('show', y > window.innerHeight * 0.9 && (window.innerHeight + y) < doc.body.scrollHeight - 500);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var mb = $('.menu-btn');
  if (mb) mb.addEventListener('click', function () {
    var open = root.classList.toggle('menu-open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  if (mb) doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { root.classList.remove('menu-open'); mb.setAttribute('aria-expanded', 'false'); mb.focus(); } });
  /* Footer: lists fold on a phone and stay open on a wide screen */
  var fold = window.matchMedia && matchMedia('(max-width:760px)'), folds = $$('.foot details');
  function setFolds() { folds.forEach(function (d) { d.open = !fold.matches; $('summary', d).tabIndex = fold.matches ? 0 : -1; }); }
  if (fold) { setFolds(); if (fold.addEventListener) fold.addEventListener('change', setFolds); }
  /* Motion switch, remembered in this browser. A device that asks for less motion never gets any, so the switch is not shown there. */
  var mo = $('#motion'), off = root.classList.contains('still');
  if (mo && (off || !reduce)) {
    mo.hidden = false; if (off) mo.textContent = 'Turn motion on';
    mo.addEventListener('click', function () { try { localStorage.setItem('805sl-motion', off ? 'on' : 'off'); } catch (e) {} location.reload(); });
  }

  var SL = window.SLsite = {};
  /* A table that is wider than the screen can be scrolled with the keyboard */
  SL.scrollers = function (c) { $$('.tw', c).forEach(function (t) { if (t.scrollWidth > t.clientWidth + 1) { t.tabIndex = 0; t.setAttribute('role', 'region'); t.setAttribute('aria-label', 'Table, scroll sideways'); } }); };

  /* Question cards */
  var KEY = '805sl-progress-v1';
  SL.progress = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  SL.saveProgress = function () { try { localStorage.setItem(KEY, JSON.stringify(SL.progress)); } catch (e) {} };
  SL.SECTIONS = { quant: 'Quant', di: 'Data Insights', verbal: 'Verbal' };
  SL.TOPICS = {
    'arithmetic-and-percents': { sec: 'quant', name: 'Arithmetic and percents', ch: 'chapters 3, 4 and 14' },
    'number-properties': { sec: 'quant', name: 'Number properties', ch: 'chapters 1, 2 and 5' },
    'algebra': { sec: 'quant', name: 'Algebra', ch: 'chapters 5 to 9' },
    'word-problems': { sec: 'quant', name: 'Word problems', ch: 'chapters 4, 6 and 10' },
    'counting-and-probability': { sec: 'quant', name: 'Counting and probability', ch: 'chapters 12 and 13' },
    'data-sufficiency': { sec: 'di', name: 'Data Sufficiency', ch: 'chapter 15' },
    'graphics-interpretation': { sec: 'di', name: 'Graphics Interpretation', ch: 'chapter 16' },
    'table-analysis': { sec: 'di', name: 'Table Analysis', ch: 'chapter 17' },
    'two-part-analysis': { sec: 'di', name: 'Two-Part Analysis', ch: 'chapter 18' },
    'multi-source-reasoning': { sec: 'di', name: 'Multi-Source Reasoning', ch: 'chapter 19' },
    'critical-reasoning': { sec: 'verbal', name: 'Critical Reasoning', ch: 'chapters 20 and 21' },
    'reading-comprehension': { sec: 'verbal', name: 'Reading Comprehension', ch: 'chapter 22' }
  };
  SL.LEVELS = ['', 'Warm-up', 'Test level', 'Hard'];
  var DS = ['Statement (1) alone is sufficient, but statement (2) alone is not.', 'Statement (2) alone is sufficient, but statement (1) alone is not.', 'Both statements together are sufficient, but neither alone is.', 'Each statement alone is sufficient.', 'The statements together are not sufficient.'];
  var LET = 'ABCDE';
  /* A passage or a set of tabs that several questions share */
  SL.setHTML = function (id) {
    var s = window.SETS[id];
    return '<div class="qset-src"><h3>' + s.title + '</h3>' + (s.p ? s.p.map(function (p) { return '<p>' + p + '</p>'; }).join('') : s.tabs.map(function (t) { return '<h4>' + t[0] + '</h4><div class="tw">' + t[1] + '</div>'; }).join('')) + '</div>';
  };
  /* Bank strings come from our own published questions and are trusted HTML (sup tags). */
  SL.cardHTML = function (q, label) {
    var tp = SL.TOPICS[q.topic] || { name: q.topic }, chs = q.topic === 'data-sufficiency' ? DS : q.ch, body;
    if (q.kind === 'multi') body = '<div class="qrows">' + q.rows.map(function (r, i) {
      return '<div class="qrow" role="group" aria-label="Part ' + (i + 1) + '"><p>' + r.s + '</p><div class="picks">' + r.ch.map(function (c, k) { return '<button type="button" class="pick" data-r="' + i + '" data-k="' + k + '" aria-pressed="false">' + c + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
    else if (q.kind === 'tp') body = '<div class="tw"><table class="tpt"><thead><tr>' + q.cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '<th scope="col"><span class="vh">Choice</span></th></tr></thead><tbody>' + q.ch.map(function (c, k) {
      return '<tr>' + q.cols.map(function (h, i) { return '<td><button type="button" class="pick dot" data-r="' + i + '" data-k="' + k + '" aria-pressed="false" aria-label="' + esc(h.replace(/<[^>]+>/g, '')) + ': ' + esc(c.replace(/<[^>]+>/g, '')) + '"></button></td>'; }).join('') + '<td>' + c + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    else body = '<div class="choices" role="group" aria-label="Answer choices">' + chs.map(function (c, i) {
      var L = LET.charAt(i);
      return '<button type="button" class="choice" data-l="' + L + '"><span class="bub" aria-hidden="true">' + L + '</span><span><span class="vh">' + L + '. </span>' + c + '</span></button>';
    }).join('') + '</div>';
    return '<div class="qtop"><span class="qtag">' + esc(tp.name) + '</span><span>' + esc(label || '') + '</span></div>' +
      (q.text ? '<div class="qtext">' + q.text + '</div>' : '') + (q.fig ? '<div class="qfig">' + q.fig + '</div>' : '') + (q.table ? '<div class="tw">' + q.table + '</div>' : '') +
      '<p class="qstem' + (tp.sec === 'verbal' || q.kind || q.set ? ' sm' : '') + '">' + q.stem + '</p>' +
      (q.st && q.st.length ? '<ol class="qstmts">' + q.st.map(function (s, i) { return '<li><b>(' + (i + 1) + ')</b><span>' + s + '</span></li>'; }).join('') + '</ol>' : '') +
      body + '<div class="qsol" aria-live="polite"></div>';
  };
  SL.wire = function (el, q, onAnswer) {
    var tp = SL.TOPICS[q.topic] || {}, state = [];
    function finish(pick, silent, right) {
      var ok = pick === q.a, sol = $('.qsol', el), i = LET.indexOf(q.a);
      sol.innerHTML = '<p class="verdict">' + (ok ? 'Correct. ' : 'Not this time. ') + (q.kind ? '' : 'The answer is ' + q.a + right.replace(/\.$/, '') + '.') + '</p>' +
        (q.notes ? '<p><strong>Why:</strong> ' + q.notes[i] + '</p><ul class="qwhy">' + q.notes.map(function (n, k) { return k === i ? '' : '<li><b>' + LET.charAt(k) + '</b> ' + n + '</li>'; }).join('') + '</ul>'
          : q.why ? '<p><strong>Why:</strong> ' + q.why + '</p>' : '<p><strong>The trap:</strong> ' + q.trap + '</p><p><strong>' + (tp.sec === 'quant' ? 'Fast way:' : 'Why:') + '</strong> ' + q.fast + '</p>') +
        (q.why ? '' : '<div class="up"><span>' + (tp.ch ? 'The full method is in ' + esc(tp.ch) + ' of The Whole Test.' : '') + '</span><a href="' + C.ROOT + 'guide/index.html">' + (C.ON_SALE ? 'Get the book, ' + esc(C.PRICE) : 'See the book') + '</a></div>');
      sol.classList.add('show');
      if (!silent) { SL.progress[q.id] = pick; SL.saveProgress(); if (onAnswer) onAnswer(ok, pick); }
    }
    function reveal(pick, silent) {
      if (q.kind) {
        var A = q.a.split(','), P = pick.split(',');
        $$('.pick', el).forEach(function (b) { var r = +b.getAttribute('data-r'), k = b.getAttribute('data-k'); b.disabled = true; b.setAttribute('aria-pressed', P[r] === k ? 'true' : 'false'); if (A[r] === k) b.classList.add('right'); else if (P[r] === k) b.classList.add('wrong'); });
        finish(pick, silent, ''); return;
      }
      $$('.choice', el).forEach(function (b) {
        var L = b.getAttribute('data-l'); b.disabled = true;
        if (L === q.a) b.classList.add('right'); else if (L === pick) b.classList.add('wrong');
        if (L === q.t && L !== q.a) b.classList.add('trap');
      });
      finish(pick, silent, q.topic === 'data-sufficiency' || q.notes ? '' : ', ' + q.ch[LET.indexOf(q.a)]);
    }
    $$('.choice', el).forEach(function (b) { b.addEventListener('click', function () { reveal(b.getAttribute('data-l')); }); });
    if (q.kind) {
      var need = q.a.split(',').length, chk = doc.createElement('button');
      chk.type = 'button'; chk.className = 'btn qcheck'; chk.textContent = 'Check my answers'; chk.disabled = true; el.insertBefore(chk, $('.qsol', el));
      $$('.pick', el).forEach(function (b) { b.addEventListener('click', function () {
        var r = b.getAttribute('data-r'); state[r] = b.getAttribute('data-k');
        $$('.pick[data-r="' + r + '"]', el).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        chk.disabled = state.filter(function (x) { return x !== undefined; }).length < need;
      }); });
      chk.addEventListener('click', function () { chk.hidden = true; reveal(state.join(',')); });
      if (SL.progress[q.id]) chk.hidden = true;
    }
    if (SL.progress[q.id]) reveal(SL.progress[q.id], true);
    return reveal;
  };
  /* Draws a list of questions. Questions that share a passage are grouped next to it. between(k) may return HTML to put after item k. */
  SL.drawList = function (host, list, onAnswer, between, start) {
    var html = [], k = start || 0, i = 0;
    var card = function (q) { return '<article class="qcard" data-id="' + q.id + '"></article>'; };
    while (i < list.length) {
      var q = list[i];
      if (q.set) { var g = [q]; while (list[i + 1] && list[i + 1].set === q.set) g.push(list[++i]); html.push('<section class="qset">' + SL.setHTML(q.set) + '<div class="qset-q">' + g.map(card).join('') + '</div></section>'); }
      else html.push(card(q));
      i++; k++; var x = between && i < list.length ? between(k) : ''; if (x) html.push(x);
    }
    var box = doc.createElement('div'); box.style.display = 'contents'; box.innerHTML = html.join(''); host.appendChild(box);
    list.forEach(function (q) { var el = $('[data-id="' + q.id + '"]', box); el.innerHTML = SL.cardHTML(q, SL.LEVELS[q.d] || ''); SL.wire(el, q, onAnswer); });
    SL.scrollers(box);
    return k;
  };

  window.addEventListener('load', function () { SL.scrollers(doc); });
  /* Daily 3: a fixed shuffle of the Problem Solving questions of the second bank, three a day, in order.
     The home page takes its question from the first bank, so the two never meet. */
  SL.dailySet = function (day, offset, count, first) {
    var L = (window.BANK || []).filter(function (q) { return SL.TOPICS[q.topic].sec === 'quant' && (/^ps-/.test(q.id) !== !!first); }), n = L.length, step = 37, out = [];
    for (var k = 0; k < (count || 3); k++) out.push(L[((day * 3 + k + (offset || 0)) % n) * step % n]);
    return out;
  };

  /* 10-second timer for question cards */
  SL.timer = function (host, seconds) {
    if (!host) return;
    var R = 15, L = 2 * Math.PI * R;
    host.innerHTML = '<button type="button"><svg class="ring" viewBox="0 0 38 38" aria-hidden="true"><circle class="bg" cx="19" cy="19" r="' + R + '"/><circle class="fg" cx="19" cy="19" r="' + R + '" stroke-dasharray="' + L + '" stroke-dashoffset="0"/></svg><span>Start ' + seconds + 's timer</span></button>';
    var btn = $('button', host), fg = $('.fg', host), lab = $('span', host), raf = null;
    btn.addEventListener('click', function () {
      cancelAnimationFrame(raf); var t0 = performance.now();
      (function tick(t) {
        var p = Math.min(1, (t - t0) / (seconds * 1000));
        fg.style.strokeDashoffset = String(L * p);
        lab.textContent = p < 1 ? Math.ceil(seconds * (1 - p)) + 's left' : 'Time. Pick now';
        if (p < 1) raf = requestAnimationFrame(tick);
      })(t0);
    });
  };
})();
/* A little motion, only for visitors who have not asked for less of it. Nothing depends on it: the page is complete before this runs. */
(function () {
  var doc = document, all = function (s) { return Array.prototype.slice.call(doc.querySelectorAll(s)); };
  if (!window.IntersectionObserver || !doc.documentElement.classList.contains('motion')) return;
  /* Pictures, cards and lists arrive one after the other when they first come into view */
  var items = all('.bookpic,.tome,.pbpic,.pz-card,.tcard,.ticks li,.offers li,.how>div,.inc>div,.utype,.toy').filter(function (e) { return e.getBoundingClientRect().top > window.innerHeight; });
  /* Numbers count up to the value that is already written in the page */
  var nums = all('[data-count]').filter(function (e) { return e.getBoundingClientRect().top > window.innerHeight; });
  items.forEach(function (e) { e.classList.add('wait'); });
  function count(e) {
    var end = +e.getAttribute('data-count'), t0 = performance.now();
    (function tick(t) { var p = Math.min(1, Math.max(0, (t - t0) / 1100)); e.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(tick); })(t0);
  }
  var io = new IntersectionObserver(function (es) {
    es.filter(function (x) { return x.isIntersecting; }).forEach(function (x, i) {
      var e = x.target; io.unobserve(e);
      if (e.hasAttribute('data-count')) return count(e);
      e.style.animationDelay = Math.min(i, 8) * 70 + 'ms'; e.classList.remove('wait'); e.classList.add('come');
      e.addEventListener('animationend', function done(v) { if (v.target !== e) return; e.classList.remove('come'); e.style.animationDelay = ''; e.removeEventListener('animationend', done); });
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.concat(nums).forEach(function (e) { io.observe(e); });
  /* Books lean toward the pointer */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) all('.bookpic,.tome').forEach(function (e) {
    e.addEventListener('pointermove', function (v) { var r = e.getBoundingClientRect(); e.style.setProperty('--ry', ((v.clientX - r.left) / r.width - .5) * 9 + 'deg'); e.style.setProperty('--rx', (.5 - (v.clientY - r.top) / r.height) * 7 + 'deg'); });
    e.addEventListener('pointerleave', function () { e.style.setProperty('--ry', '0deg'); e.style.setProperty('--rx', '0deg'); });
  });
})();
/* Inside the private claude.ai preview a plain download link does nothing, so save the file through the viewer. On the website the link works as usual. */
(function () {
  if (!window.claude || !window.claude.use) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[download]'); if (!a) return; e.preventDefault();
    window.claude.use('downloads').then(function (d) { if (d) return fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) { return d.save({ filename: a.href.split('/').pop(), data: b }); }); }).catch(function () { /* declined */ });
  });
})();
