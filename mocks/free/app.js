/* 805 Score Lab online mock tests. Answers, times and results stay in this browser (localStorage). */
(() => {
'use strict';
const SEC = {
  quant: { name: 'Quantitative Reasoning', short: 'Quant', n: 21, note: 'No calculator.' },
  di: { name: 'Data Insights', short: 'Data Insights', n: 20, note: 'You may use the calculator. All parts of a question must be right.' },
  verbal: { name: 'Verbal Reasoning', short: 'Verbal', n: 23, note: 'Short arguments and three reading passages.' },
};
const LIMIT = 45 * 60e3, BREAK = 10 * 60e3, AWAY = 90e3, EDITS = 3, L = 'ABCDE', LEVEL = ['', 'Easier', 'Medium', 'Harder'];
const DS = ['Statement (1) alone is enough, but (2) alone is not.', 'Statement (2) alone is enough, but (1) alone is not.', 'Both together are enough, but neither one alone is.', 'Each statement alone is enough.', 'Both together are not enough.'];
const app = document.getElementById('app'), API = window.API, STORE = 'sl-mocks-1';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---- saved state ---- */
let S = { keys: [], attempts: [] }, CFG = { products: [] }, saveFailed = false;
try { const o = JSON.parse(localStorage.getItem(STORE)); if (o && o.attempts) S = o; } catch (e) { /* first visit or storage blocked */ }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); saveFailed = false; } catch (e) { saveFailed = true; } };
const keyFor = n => (S.keys.find(k => k.tests.includes(n)) || {}).key;
const attemptsOf = n => S.attempts.filter(a => a.test === n);
const cache = {}; // questions and solutions of this visit
async function questions(n) { return cache['q' + n] = cache['q' + n] || await API.questions(keyFor(n), n); }
async function solutions(n, s) { const id = 'k' + n + s; return cache[id] = cache[id] || (await API.solutions(keyFor(n), n, s))[s]; }

/* ---- one attempt ---- */
let at = null, Q = null, last = 0, paused = false, ticker = null, calc = false;
const cur = () => at.secs[at.order[at.i]], secId = () => at.order[at.i], qs = () => Q[secId()];
const blank = q => q.kind === 'multi' ? q.rows.map(() => null) : q.kind === 'tp' ? q.cols.map(() => null) : [null];
const full = a => !!a && a.every(x => x !== null);
function start(n, order) {
  at = { id: Date.now(), test: n, order, i: 0, phase: 'intro', breakUsed: false, away: 0, secs: {}, done: false };
  order.forEach(s => at.secs[s] = { left: LIMIT, q: 0, ans: [], time: [], mark: [], edits: 0, changed: [], over: false });
  S.attempts.push(at); save(); render();
}
function tick() {
  const now = Date.now(), d = now - last; last = now;
  if (paused || !at) return;
  if (d > AWAY) { paused = true; at.away++; save(); return render(); } // computer asleep or page frozen: do not charge the time
  if (at.phase === 'break') { at.breakLeft = Math.max(0, at.breakLeft - d); return clock(at.breakLeft); }
  if (at.phase !== 'q' && at.phase !== 'review') return;
  const c = cur(); c.left -= d; if (at.phase === 'q') c.time[c.q] = (c.time[c.q] || 0) + d;
  if (c.left <= 0) { c.left = 0; endSection(true); return; }
  clock(c.left); if (Math.floor(now / 5000) !== Math.floor((now - d) / 5000)) save();
}
function clock(ms) {
  const e = document.getElementById('clock'); if (!e) return; e.textContent = mmss(ms);
  const low = at.phase !== 'break' && ms < 5 * 60e3; if (low && !e.classList.contains('low')) { e.classList.add('low'); const s = document.getElementById('say'); if (s) s.textContent = 'Five minutes left'; }
}
function run() { last = Date.now(); paused = false; clearInterval(ticker); ticker = setInterval(tick, 500); render(); }
function stop() { clearInterval(ticker); ticker = null; save(); }
function endSection(timeUp) {
  const c = cur(); c.over = true; c.timeUp = !!timeUp; delete c.edit; delete c.before; calc = false;
  at.i++; at.phase = at.i < at.order.length ? 'between' : 'grade'; stop(); render();
  if (at.phase === 'grade') grade();
}
async function grade() {
  at.error = ''; render(); const a = at;
  try {
    const res = {};
    const paper = await questions(a.test);
    for (const s of a.order.filter(s => a.secs[s].over)) {
      const k = await solutions(a.test, s), c = a.secs[s];
      res[s] = k.map((x, i) => { const mine = c.ans[i], done = full(mine), ch = c.changed.filter(z => z.q === i).pop();
        return { ok: done && same(mine, x.a), blank: !done, trap: done && x.t != null && mine[0] === x.t, topic: x.topic, ch: x.ch, site: x.site, d: x.d, ms: Math.round(c.time[i] || 0), was: ch ? same(ch.from, x.a) : null, kind: paper[s][i].kind }; });
    }
    a.result = res; a.done = true; a.finished = Date.now(); a.phase = 'done'; delete a.error; save(); if (at === a) { go('report', a.id); }
  } catch (e) { a.error = e.message; if (at === a) render(); }
}

/* ---- views ---- */
let view = { name: 'home' };
function go(name, arg, more) { if (name === 'home' && !(more && more.need) || name === 'report') clearHash(); view = Object.assign({ name, arg }, more); if (name !== 'run' && ticker) stop(); if (name !== 'run') at = null; render(); window.scrollTo(0, 0); app.focus({ preventScroll: true }); }
const brand = API.home ? `<a class="brand" href="${esc(API.home.url)}" aria-label="${esc(API.home.label || '805 Score Lab')}"><b>805</b> <span>Score Lab</span></a>` : '<div class="brand"><b>805</b> <span>Score Lab</span></div>';
const bar = right => `<header class="bar">${brand}<div class="bar-r">${right || ''}</div></header>`;
const DOTS = ['quant', 'di', 'verbal'];
/* full tests have a number as id, section tests a name such as "quant-2" */
const FULL = Array.from({ length: 20 }, (_, i) => i + 1), SETS = [1, 2, 3, 4, 5, 6], secOf = n => { const s = String(n).split('-')[0]; return SEC[s] ? s : null; }, idOf = d => /^\d+$/.test(d) ? +d : d;
const nameOf = n => secOf(n) ? `${SEC[secOf(n)].short} ${n.split('-')[1]}` : n === 'free' ? 'Free test' : `Test ${n}`;
/* API.free: tests that need no key. API.home: {url, label}, a website that the logo leads to. API.more: {text, url, label}, shown in place of the shop and the key form. */
const FREE = API.free || [], ownedIds = () => new Set(FREE.concat(S.keys.flatMap(k => k.tests)));

function home() {
  const open = S.attempts.find(a => !a.done), owned = ownedIds(), bought = S.keys.length > 0;
  const buy = p => p.url ? `<a class="btn" href="${esc(p.url)}">$${p.price}<span class="vh"> for ${esc(p.name)}</span></a>` : `<span class="soon"><b>$${p.price}</b> opens soon</span>`;
  const shop = CFG.products.length ? `<ul class="shop">${CFG.products.map(p => `<li><div><h3>${esc(p.name)}</h3><p>${esc(p.note || '')}</p></div>${buy(p)}</li>`).join('')}</ul>` : '';
  const keyForm = `<form id="unlock" class="unlock"><label for="key">License key from your order page</label><div><input id="key" name="key" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Paste your key" required><button class="btn">Unlock</button></div><p id="msg" class="msg" role="alert"></p></form>`;
  const hero = bought || FREE.length ? '' : `<section class="hero"><div class="wrap two"><div><h1>Sit the whole test before the real one.</h1><p class="lead">64 questions on a clock, in the order you choose. Or 45 minutes on the one section you want to raise. Then a full solution for every question, and a list of the topics that cost you points.</p></div>${dots(null)}</div></section>
    ${shop ? `<section class="wrap pad"><h2>Choose what you need</h2>${shop}</section>` : ''}<section class="band"><div class="wrap"><h2>Already bought a test?</h2><p>Paste your key once on each device you use. Your answers and reports are saved on that device only.</p>${keyForm}</div></section>`;
  const card = n => { const as = attemptsOf(n), o = as.find(a => !a.done), d = as.filter(a => a.done), f = d[0], r = f && totals(f), s = secOf(n);
    return `<li class="card"><h3>${nameOf(n)}</h3>${o ? `<p>${s ? 'Started.' : `Started. ${o.i} of ${o.order.length} sections done.`}</p><button class="btn" data-act="resume" data-id="${o.id}">Continue</button>` : d.length ? `<p><b class="big">${r.right}</b> of ${r.n} correct</p><div class="row">${d.map((a, i) => `<button class="btn${i ? ' ghost' : ''}" data-act="report" data-id="${a.id}">${i ? 'Report, try ' + (i + 1) : 'See report'}</button>`).join('')}<button class="btn ghost" data-act="intro" data-n="${n}">Take again</button></div>` : `<p>${s ? `${SEC[s].n} questions, 45 minutes` : '64 questions, 2 hours 15 minutes'}</p><button class="btn" data-act="intro" data-n="${n}">Open ${nameOf(n).replace('Test', 'test')}</button>`}</li>`; };
  const list = ids => `<ul class="cards">${ids.filter(n => owned.has(n)).map(card).join('')}</ul>`, SECT = DOTS.flatMap(s => SETS.map(i => s + '-' + i));
  const hasFull = FULL.some(n => owned.has(n)), hasSec = SECT.some(n => owned.has(n)), missing = FULL.concat(SECT).filter(n => !owned.has(n)).length;
  const agg = firstTries(), T = agg.length ? topicBlock(agg.flatMap(a => a.order.flatMap(s => (a.result[s] || []).map(x => x))), agg.length) : '';
  return bar(API.preview ? '<span class="tag">Preview</span>' : '') + (view.need && hero ? `<p class="warn">${esc(nameOf(view.need))} opens with a license key. Paste yours below.</p>` : '') + hero + (owned.size ? `<section class="wrap pad"><h1 class="h1s">Your tests</h1>${view.need ? `<p class="warn">${esc(nameOf(view.need))} opens with a license key. Paste yours below, or choose a test.</p>` : ''}${saveFailed ? '<p class="warn">This browser is not saving your answers. Turn off private browsing before you start a test.</p>' : ''}${FREE.length ? `<h2>Free</h2>${list(FREE)}` : ''}${hasFull ? `<h2${FREE.length ? ' class="sp"' : ''}>Full tests</h2>${open ? '' : '<p>Set aside 2 hours and 25 minutes, or take one section at a time. Your place is saved.</p>'}${list(FULL)}` : ''}${hasSec ? `<h2${hasFull ? ' class="sp"' : ''}>Section tests</h2><p>One section, 45 minutes, on its own.</p>${list(SECT)}` : ''}</section>` : '') + (T ? `<section class="band"><div class="wrap">${T}${progress(agg)}</div></section>` : '') +
    (API.more ? `<section class="wrap pad"><h2>More tests</h2><p>${esc(API.more.text)}</p><a class="btn" href="${esc(API.more.url)}">${esc(API.more.label)}</a></section>` : owned.size && !API.preview ? `<section class="wrap pad">${missing && shop ? `<h2>Get more tests</h2>${shop}` : ''}<h2${missing && shop ? ' class="sp"' : ''}>Add another key</h2>${keyForm}</section>` : '') + foot();
}
const foot = () => `<footer class="foot"><div class="wrap"><p>All questions are our own. This test counts correct answers. It does not give a GMAT score, because the real exam adapts to your answers in a way that is not public. For a score, use an official practice exam.</p><p>Independent. Not affiliated with GMAC. GMAT is a registered trademark of the Graduate Management Admission Council, which does not endorse this product. People, firms and studies in the questions are made up.</p><p>Something looks wrong? Message <a href="${esc(CFG.instagram || 'https://www.instagram.com/805scorelab/')}" rel="noopener">@805scorelab</a>.</p></div></footer>`;

/* 64 dots, one for each question */
function dots(a, link) {
  return `<div class="dots"${a ? '' : ' aria-hidden="true"'}>${(a ? a.order.filter(s => a.result[s]) : DOTS).map(s => { const r = a && a.result[s];
    return `<div><p>${SEC[s].short}${r ? ` <b>${r.filter(x => x.ok).length} of ${r.length}</b>` : ''}</p><div class="ds">${Array.from({ length: SEC[s].n }, (_, i) => !r ? `<i class="${(i * 7 + s.length) % 5 ? 'ok' : ''}"></i>` : `<button class="${r[i].ok ? 'ok' : ''}" data-act="review" data-s="${s}" data-q="${i}" aria-label="${SEC[s].short} question ${i + 1}, ${r[i].ok ? 'correct' : r[i].blank ? 'not answered' : 'wrong'}">${i + 1}</button>`).join('')}</div></div>`; }).join('')}</div>`;
}

let order = DOTS.slice();
const RULES = one => `<h2>The rules</h2><ul class="rules"><li>You need an answer before you can go on. You cannot skip.</li><li>Bookmark a question to find it again at the end${one ? '' : ' of the section'}.</li><li>If time is left at the end, you can change up to three answers.</li>${one ? '' : '<li>One break of 10 minutes, after the first or the second section.</li>'}<li>If you close the page, the clock stops and your place is saved. For an honest result, stay until the end.</li></ul>`;
function intro(n) {
  const s = SEC[secOf(n)], o = attemptsOf(n).find(a => !a.done), ready = s || order.length === 3;
  return bar('<button class="link" data-act="home">All tests</button>') + `<section class="wrap pad narrow"><h1 class="h1s">${nameOf(n)}</h1><p>${s ? `${s.n} questions in 45 minutes. ${s.note}` : '64 questions in three sections of 45 minutes. The clock starts with the first question.'}</p>
  ${o ? `<p>You have started this test. Your place and your time are saved.</p><button class="btn lg" data-act="resume" data-id="${o.id}">Continue</button><p class="small again">Starting again gives you a new test with a full clock.</p>` : ''}
  <button class="btn${o ? ' ghost' : ''} lg" data-act="start" data-n="${n}" ${ready ? '' : 'disabled'}>${!ready ? 'Tap the section you want next' : o ? 'Start again' : s ? `Start ${nameOf(n)}` : `Start with ${SEC[order[0]].short}`}</button>
  ${s ? '' : `<h2 class="sp">Your order</h2><p>This order is ready to use. To change it, tap the section you want first, then the second.</p><div class="order">${DOTS.map(s => { const p = order.indexOf(s); return `<button data-act="order" data-s="${s}" aria-pressed="${p >= 0}"><i>${p >= 0 ? p + 1 : ''}</i><span><b>${SEC[s].name}</b>${SEC[s].n} questions, 45 minutes. ${SEC[s].note}</span></button>`; }).join('')}</div>`}
  <div class="${s ? 'sp' : ''}">${RULES(!!s)}</div></section>`;
}

function runView() {
  if (paused) return shell('', `<div class="wrap narrow pad center"><h1 class="h1s">Paused</h1><p>The page was asleep, so we stopped the clock. You have ${mmss(cur() ? cur().left : 0)} left.</p><button class="btn lg" data-act="unpause">Go on</button></div>`);
  const p = at.phase;
  if (p === 'grade') return bar() + `<div class="wrap narrow pad center"><h1 class="h1s">${at.error ? 'Your answers are safe' : 'Checking your answers'}</h1><p>${at.error ? esc(at.error) : 'This takes a moment.'}</p>${at.error ? '<button class="btn lg" data-act="regrade">Try again</button>' : ''}</div>`;
  if (p === 'intro' || p === 'between') { const s = SEC[secId()], prev = p === 'between' && at.secs[at.order[at.i - 1]], miss = prev ? SEC[at.order[at.i - 1]].n - prev.ans.filter(full).length : 0;
    return bar('<button class="link" data-act="home">Save and leave</button>') + `<section class="wrap narrow pad"><h1 class="h1s">${prev ? `${SEC[at.order[at.i - 1]].short} is done` : s.name}</h1>${prev ? `<p>${prev.timeUp ? `Time ran out${miss ? ' with ' + plural(miss, 'question') + ' open' : ''}. ` : `You had ${mmss(prev.left)} left. `}Your results come at the end.</p><h2>Next: ${s.name}</h2>` : ''}<p>${s.n} questions in 45 minutes. ${s.note}</p><div class="row"><button class="btn lg" data-act="begin">Start ${s.short}</button>${prev && !at.breakUsed ? '<button class="btn ghost lg" data-act="break">Take the 10-minute break</button>' : ''}</div>${prev ? '<p class="small">You can also <button class="link" data-act="home">save and leave</button>, or <button class="link" data-act="finish">stop here and see your results so far</button>. If you stop, the test cannot be continued.</p>' : ''}</section>`; }
  if (p === 'break') return bar() + `<section class="wrap narrow pad center"><h1 class="h1s">Break</h1><p id="clock" class="huge" role="timer">${mmss(at.breakLeft)}</p><p>Next: ${SEC[secId()].name}. It starts when you press the button.</p><button class="btn lg" data-act="begin">Start ${SEC[secId()].short}</button></section>`;
  const c = cur(), s = secId();
  if (p === 'review') return shell('Review', `<div class="wrap narrow pad"><h1 class="h1s">Review your answers</h1><p>Open any question. You can change ${plural(EDITS - c.edits, 'more answer')}.</p><ol class="rev">${qs().map((q, i) => `<li><button data-act="edit" data-q="${i}"><b>${i + 1}</b><span>${short(q, c.ans[i])}</span>${c.mark[i] ? '<em>Bookmarked</em>' : ''}${c.changed.some(z => z.q === i) ? '<em>Changed</em>' : ''}</button></li>`).join('')}</ol></div>`, `<span></span><button class="btn" data-act="end">End section</button>`);
  const q = qs()[c.q], a = c.ans[c.q] || blank(q), ed = c.edit, locked = ed && c.edits >= EDITS, lastQ = c.q === qs().length - 1;
  return shell(`Question ${c.q + 1} of ${qs().length}`, `<div class="qwrap${q.passage || q.pass || q.tabs || q.chart || q.table || q.text ? ' split' : ''}">${question(q, a, locked)}</div>`,
    `<div class="row"><button class="btn ghost" data-act="mark" aria-pressed="${!!c.mark[c.q]}">${c.mark[c.q] ? 'Bookmarked' : 'Bookmark'}</button>${s === 'di' ? `<button class="btn ghost" data-act="calc" aria-expanded="${calc}">Calculator</button>` : ''}${API.preview && !ed ? '<button class="btn ghost" data-act="fill">Preview only: fill in the rest</button>' : ''}</div>${ed ? `<button class="btn" data-act="back">${locked ? 'Back to review' : 'Save and go back'}</button>` : `<button class="btn" data-act="next" ${full(a) ? '' : 'disabled'}>${lastQ ? 'Finish questions' : 'Next'}</button>`}`) + (calc && s === 'di' ? calcView() : '');
}
const short = (q, a) => !full(a) ? 'No answer' : q.kind === 'mc' ? 'Answer ' + L[a[0]] : q.kind === 'tp' ? a.map(x => q.ch[x]).join(' / ') : a.map((x, i) => q.rows[i].ch[x]).join(' / ');
const shell = (mid, body, footer) => `<header class="tbar"><span>${at && SEC[secId()] ? SEC[secId()].short : ''}</span><span>${mid}</span><span id="clock" role="timer" class="${cur() && cur().left < 300e3 ? 'low' : ''}">${cur() ? mmss(cur().left) : ''}</span></header><span id="say" class="vh" aria-live="polite"></span><div class="tbody">${body}</div>${footer ? `<footer class="tfoot">${footer}</footer>` : ''}`;

/* ---- a question. mode undefined: answering; mode {k, a}: the review after the test ---- */
function question(q, a, locked, k) {
  const left = q.passage ? `<h2>${q.passage.title}</h2>${q.passage.html}` : q.pass ? `<p>${q.pass}</p>` : q.kind !== 'mc' || q.title ? `${q.title ? `<h2>${q.title}</h2>` : ''}${q.text || ''}${q.tabs ? tabs(q) : ''}${q.chart ? `<div class="fig">${q.chart}</div>` : ''}${q.table ? `<div class="scroll">${q.table}</div>` : ''}` : '';
  const dis = locked || k ? ' disabled' : '', r = (g, v, on) => `<input type="radio" name="a${g}" value="${v}" data-g="${g}"${on ? ' checked' : ''}${dis}>`;
  const cls = (g, v) => !k ? '' : k.a[g] === v ? 'right' : a[g] === v ? 'wrong' : '';
  let body;
  if (q.kind === 'mc') { const ch = q.st ? DS : q.ch; body = (q.st ? q.st.map((s, i) => `<p class="st"><b>(${i + 1})</b> ${s}</p>`).join('') : '') + `<div class="ch" role="radiogroup" aria-label="Answers">${ch.map((c, i) => `<label class="${cls(0, i)}">${r(0, i, a[0] === i)}<i>${L[i]}</i><span>${c}</span>${k && k.t === i && k.a[0] !== i ? '<em>Trap</em>' : ''}</label>`).join('')}</div>`; }
  else if (q.kind === 'tp') body = `<div class="scroll"><table class="grid"><thead><tr>${q.cols.map(c => `<th>${c}</th>`).join('')}<th></th></tr></thead><tbody>${q.ch.map((c, i) => `<tr>${q.cols.map((n, g) => `<td class="${cls(g, i)}"><label><span class="vh">${n}: ${c}</span>${r(g, i, a[g] === i)}<i></i></label></td>`).join('')}<td>${c}</td></tr>`).join('')}</tbody></table></div>`;
  else if (q.rows.every(w => w.ch.join() === 'Yes,No')) body = `<table class="grid"><thead><tr><th>Yes</th><th>No</th><th></th></tr></thead><tbody>${q.rows.map((w, g) => `<tr>${[0, 1].map(i => `<td class="${cls(g, i)}"><label><span class="vh">${w.ch[i]}: ${w.s}</span>${r(g, i, a[g] === i)}<i></i></label></td>`).join('')}<td>${w.s}</td></tr>`).join('')}</tbody></table>`;
  else body = q.rows.map((w, g) => `<fieldset class="fill"><legend>${w.s.replace('___', '<u></u>')}</legend>${w.ch.map((c, i) => `<label class="${cls(g, i)}">${r(g, i, a[g] === i)}<i></i><span>${c}</span></label>`).join('')}</fieldset>`).join('');
  return `${left ? `<section class="src" tabindex="0" aria-label="Material">${left}</section>` : ''}<section class="ask"><h3 class="stem">${q.stem}</h3>${body}</section>`;
}
let tab = 0;
const tabs = q => `<div class="tabs"><div role="tablist">${q.tabs.map(([t], i) => `<button role="tab" data-act="tab" data-i="${i}" aria-selected="${i === tab}">${t}</button>`).join('')}</div>${q.tabs.map(([, b], i) => `<div role="tabpanel" class="scroll"${i === tab ? '' : ' hidden'}>${b}</div>`).join('')}</div>`;

/* ---- calculator, for Data Insights ---- */
let C = { v: '0', acc: null, op: null, fresh: true };
const calcView = () => `<aside class="calc" aria-label="Calculator"><output>${esc(C.v)}</output>${['C', '√', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '±', '0', '.', '='].map(b => `<button data-act="ck" data-b="${b}" class="${/[\d.]/.test(b) ? '' : 'op'}">${b}</button>`).join('')}</aside>`;
function press(b) {
  const out = x => isFinite(x) ? String(+x.toPrecision(10)) : 'Error', x = +C.v || 0, ops = { '+': (p, y) => p + y, '-': (p, y) => p - y, '×': (p, y) => p * y, '÷': (p, y) => p / y };
  if (b === 'C') C = { v: '0', acc: null, op: null, fresh: true };
  else if (/[\d.]/.test(b)) { if (C.fresh) { C.v = b === '.' ? '0.' : b; C.fresh = false; } else if (C.v.length < 12 && !(b === '.' && C.v.includes('.'))) C.v = C.v === '0' && b !== '.' ? b : C.v + b; }
  else if (b === '√') { C.v = out(Math.sqrt(x)); C.fresh = true; } else if (b === '±') C.v = out(-x);
  else if (b === '%') { C.v = out(C.op && '+-'.includes(C.op) ? C.acc * x / 100 : x / 100); C.fresh = true; }
  else { if (C.op && !C.fresh) C.acc = ops[C.op](C.acc, x); else if (!C.op || b === '=' ) C.acc = C.op && b === '=' ? ops[C.op](C.acc, x) : x; C.v = out(C.acc); C.op = b === '=' ? null : b; C.fresh = true; }
}

/* ---- results ---- */
const flat = a => a.order.flatMap(s => a.result[s] || []);
const totals = a => { const f = flat(a); return { n: f.length, right: f.filter(x => x.ok).length }; };
const firstTries = () => { const seen = {}; return S.attempts.filter(a => a.done).filter(a => seen[a.test] ? false : seen[a.test] = true); };
function topics(list) {
  const m = {}; list.forEach(x => { const t = m[x.topic] = m[x.topic] || { name: x.topic, ch: x.ch, site: x.site, n: 0, right: 0 }; t.n++; if (x.ok) t.right++; });
  return Object.values(m).sort((a, b) => (b.n - b.right) - (a.n - a.right) || a.right / a.n - b.right / b.n || a.ch - b.ch);
}
function topicBlock(list, tests) {
  const t = topics(list), weak = t.filter(x => x.right < x.n), top = weak.slice(0, 3);
  const next = x => `Chapter ${x.ch} of The Whole Test${CFG.site && x.site ? `, or <a href="${esc(CFG.site)}gmat/${esc(x.site)}/index.html">free practice</a>` : ''}`;
  return `<h2>${weak.length ? 'Work on these first' : 'No weak topic'}${tests ? ', from ' + plural(tests, 'test') : ''}</h2>${top.length ? `<ol class="top">${top.map(x => `<li><h3>${esc(x.name)}</h3><p><b>${x.n - x.right}</b> of ${x.n} missed</p><p>${next(x)}</p></li>`).join('')}</ol>` : '<p>You got every question right.</p>'}
  <p class="small">${!tests || tests < 3 ? 'One test has only a few questions on each topic, so treat this as a first hint. It gets more reliable with every test.' : 'Topics are sorted by the number of questions you missed.'}${tests ? ' Only your first try at each test counts here.' : ''}</p>
  <details class="all"><summary>All ${t.length} topics</summary><table class="tt"><thead><tr><th>Topic</th><th>Correct</th></tr></thead><tbody>${t.map(x => `<tr><td>${esc(x.name)}</td><td><span class="pips" aria-hidden="true">${Array.from({ length: Math.min(x.n, 12) }, (_, i) => `<i class="${i < Math.round(x.right / x.n * Math.min(x.n, 12)) ? 'ok' : ''}"></i>`).join('')}</span> ${x.right} of ${x.n}</td></tr>`).join('')}</tbody></table></details>`;
}
function report(a) {
  const f = flat(a), T = totals(a), secs = a.order.filter(s => a.result[s]), avg = l => l.length ? l.reduce((s, x) => s + x.ms, 0) / l.length : 0;
  const A = analyse(a), blankN = f.filter(x => x.blank).length;
  const facts = [
    blankN && [blankN, blankN === 1 ? 'question left open when time ran out' : 'questions left open when time ran out'],
    A.over > 6e4 && [Math.round(A.over / 6e4), `${Math.round(A.over / 6e4) === 1 ? 'minute' : 'minutes'} over the average, spent on questions that you then missed`],
    A.changed && [A.changed, `changed ${A.changed === 1 ? 'answer' : 'answers'}: ${A.good} for the better, ${A.bad} for the worse`],
  ].filter(Boolean);
  const rows = (name, fn) => `<tr><th>${name}</th>${secs.map(s => `<td>${fn(a.result[s], a.secs[s])}</td>`).join('')}</tr>`;
  const lv = d => r => { const l = r.filter(x => x.d === d); return l.length ? `${l.filter(x => x.ok).length} of ${l.length}` : '-'; };
  return bar('<button class="link" data-act="home">All tests</button>') + `<section class="hero"><div class="wrap two"><div><h1><b>${T.right}</b> of ${T.n} correct</h1><p class="lead">${nameOf(a.test)}, ${new Date(a.finished).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}.${secs.length < a.order.length ? ` You took ${plural(secs.length, 'section')}.` : ''}${a.away ? ` The clock was stopped ${plural(a.away, 'time')}.` : ''}</p><p>Every dot is a question. Tap one to see its solution.</p><div class="pdf"><button class="btn lg" data-act="pdf" data-id="${a.id}">Download your PDF report</button><p id="pdfmsg" role="status">Analysis, ${T.right < T.n ? 'plan and corrections' : 'plan and answer sheet'}, ready to print.</p></div></div>${dots(a)}</div></section>
  ${lost(A)}<section class="${A.miss.length ? 'band' : 'wrap pad'}"><div class="${A.miss.length ? 'wrap' : ''}">${topicBlock(f)}</div></section>
  <section class="pad"><div class="wrap"><h2>How you used your time</h2><div class="scroll"><table class="tt num"><thead><tr><th></th>${secs.map(s => `<th>${SEC[s].short}</th>`).join('')}</tr></thead><tbody>${rows('Time used', (r, c) => mmss(LIMIT - c.left))}${rows('Average, correct', r => { const l = r.filter(x => x.ok); return l.length ? mmss(avg(l)) : '-'; })}${rows('Average, missed', r => { const l = r.filter(x => !x.ok && !x.blank); return l.length ? mmss(avg(l)) : '-'; })}${rows('Easier questions', lv(1))}${rows('Medium questions', lv(2))}${rows('Harder questions', lv(3))}${['First third', 'Middle third', 'Last third'].map((n, i) => rows(n, (r, c) => { const t = A.sections.find(x => a.secs[x.s] === c).thirds[i]; return `${t.right} of ${t.n}`; })).join('')}</tbody></table></div><h3 class="tbh">Every question</h3><p class="small">Filled bars are correct answers, open bars are missed ones. Tap a bar to see the question.</p>${secs.map(s => timeBars(a, s)).join('')}${facts.length ? `<ul class="facts">${facts.map(([n, t]) => `<li><b>${n}</b> ${t}.</li>`).join('')}</ul>` : ''}</div></section>
  ${planBlock(A)}<section class="wrap pad"><h2>Read the solutions</h2><p>Start with what you missed. After two days, try those questions again, without a clock.</p>${fixedOf(a) ? `<p><b>${fixedOf(a)} of ${missedOf(a).length}</b> missed questions fixed so far.</p>` : ''}<div class="row">${T.right < T.n ? `<button class="btn lg" data-act="review" data-f="miss">Go through ${T.n - T.right} missed</button>` : ''}${fixedOf(a) < missedOf(a).length ? `<button class="btn ghost lg" data-act="redo" data-id="${a.id}">Try the missed ones again</button>` : ''}<button class="btn ghost lg" data-act="review" data-f="all">All ${T.n} questions</button></div></section>` + foot();
}
/* why points were lost and what to do about it: the same analysis as in the PDF */
function analyse(a) {
  const owned = ownedIds(), fresh = n => owned.has(n) && !attemptsOf(n).length, sec = {};
  DOTS.forEach(s => { const n = SETS.map(i => s + '-' + i).find(fresh); if (n) sec[s] = nameOf(n); }); const n = FULL.find(fresh);
  return window.Analysis.run(a, firstTries(), { full: n && nameOf(n), sec });
}
function lost(A) {
  if (!A.miss.length) return ''; const most = Math.max(...A.causes.map(c => c.list.length));
  return `<section class="wrap pad"><h2>Where the points went</h2><p>Each missed question has one likely cause, taken from your answer, your time and the level of the question.</p><ul class="lost">${A.causes.map(c => `<li><b>${c.list.length}</b><div><h3>${c.name}</h3><i style="width:${(c.list.length / most * 100).toFixed(1)}%"></i><p>${c.rule} ${c.fix}</p></div></li>`).join('')}</ul>${A.reachText ? `<p class="reach"><b>${A.reachText[0]}</b> ${A.reachText[1]}</p>` : ''}${A.strong.length ? `<p><b>Already solid:</b> ${A.strong.map(t => `${esc(t.name)} (${t.right} of ${t.n})`).join(', ')}.</p>` : ''}</section>`;
}
const planBlock = A => `<section class="band plan"><div class="wrap">${A.acts.length ? `<h2>What to change first</h2><ol class="acts">${A.acts.map(c => `<li><h3>${c.title}</h3><p>${c.text}</p></li>`).join('')}</ol>` : ''}<h2${A.acts.length ? ' class="sp"' : ''}>${A.miss.length ? 'Your plan for the next two weeks' : 'What to do next'}</h2><dl class="days">${A.plan.map(([d, t]) => `<div><dt>${d}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl><h3 class="tbh">Time marks for your next test</h3><ul class="rules">${A.sections.map(c => `<li><b>${c.name}:</b> ${c.marks.map(m => `after question ${m.q}, about ${m.left} minutes left`).join('; ')}.</li>`).join('')}</ul></div></section>`;
let making = false;
async function pdf(a) {
  if (making) return; making = true; const btn = () => app.querySelector('[data-act=pdf]'), say = (t, link) => { const m = document.getElementById('pdfmsg'); if (m) { m.textContent = t; if (link) { const l = document.createElement('a'); l.href = link.url; l.download = link.name; l.textContent = 'Save it again'; m.append(' ', l); } } };
  if (btn()) btn().disabled = true; say('Making your PDF. This takes a few seconds.');
  try {
    const paper = await questions(a.test), keys = {}, answers = {}, A = analyse(a); for (const s of A.secs) { keys[s] = await solutions(a.test, s); answers[s] = a.secs[s].ans; }
    const day = new Date(a.finished), blob = await window.ReportPDF.make({ name: nameOf(a.test), date: day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), analysis: A, papers: paper, keys, answers, away: a.away, skipped: A.secs.length < a.order.length, letter: /-(US|CA|MX|PH)$/i.test(navigator.language || '') });
    const name = `805-score-lab-${nameOf(a.test).toLowerCase().replace(/ /g, '-')}-report.pdf`, link = await API.save(name, blob); say('Your PDF is ready.', link && { url: link, name });
  } catch (e) { say(e && e.message && !e.code ? e.message : e && e.code === 'declined' ? 'The PDF was not saved. Press the button to try again.' : 'The PDF could not be saved here. Please try again in another browser.'); }
  making = false; if (btn()) btn().disabled = false;
}
/* one bar for each question, against the time each question may take on average */
function timeBars(a, s) {
  const r = a.result[s], pace = LIMIT / SEC[s].n, max = Math.max(pace * 1.6, ...r.map(x => x.ms));
  return `<div class="tb"><p>${SEC[s].short} <span>line at ${window.Analysis.mmss(pace)}, the average you have for each question</span></p><div class="tbars" style="--pace:${(pace / max * 100).toFixed(1)}%">${r.map((x, i) => `<button class="${x.ok ? 'ok' : ''}" style="--h:${Math.max(2, x.ms / max * 100).toFixed(1)}%" data-act="review" data-s="${s}" data-q="${i}" aria-label="${SEC[s].short} question ${i + 1}, ${mmss(x.ms)}, ${x.ok ? 'correct' : x.blank ? 'not answered' : 'wrong'}" title="${i + 1}: ${mmss(x.ms)}"><i></i></button>`).join('')}</div></div>`;
}
/* first tries in the order they were finished, once there is something to compare */
function progress(list) {
  const l = list.slice().sort((a, b) => a.finished - b.finished); if (l.length < 2) return '';
  return `<h2 class="sp">Your progress</h2><div class="scroll"><table class="tt num prog"><thead><tr><th>Test</th>${DOTS.map(s => `<th>${SEC[s].short}</th>`).join('')}</tr></thead><tbody>${l.map(a => `<tr><td>${nameOf(a.test)}</td>${DOTS.map(s => { const r = a.result[s]; if (!r) return '<td>-</td>'; const n = r.filter(x => x.ok).length; return `<td>${n} of ${r.length}<i class="meter" aria-hidden="true"><b style="width:${n / r.length * 100}%"></b></i></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* missed questions again: no clock, the solution right after each answer */
const missedOf = a => a.order.filter(s => a.result[s]).flatMap(s => a.result[s].map((x, i) => ({ s, i, x, id: s + i }))).filter(z => !z.x.ok);
const fixedOf = a => missedOf(a).filter(z => (a.fixed || {})[z.id]).length;
const solution = (q, k) => k.notes ? `<p>${k.notes[k.a[0]]}</p><h4>Why the others are wrong</h4><ul class="why">${k.notes.map((n, i) => i === k.a[0] ? '' : `<li><b>${L[i]}</b> ${n}</li>`).join('')}</ul>` : `${q.kind === 'mc' ? '' : `<p><b>Right answer:</b> ${short(q, k.a)}</p>`}<p>${k.why}</p><p class="trap"><b>Trap${k.t != null ? ' ' + L[k.t] : ''}</b> ${k.trap}</p>`;
async function redo(a) {
  const me = view, back = `<button class="link" data-act="report" data-id="${a.id}">Report</button>`;
  if (!view.list) view.list = missedOf(a).filter(z => !(a.fixed || {})[z.id]);
  if (view.pos >= view.list.length) { const left = missedOf(a).length - fixedOf(a);
    app.innerHTML = bar(back) + `<section class="wrap pad narrow center"><h1 class="h1s">${left ? `${view.got} of ${view.list.length} right this time` : 'All fixed'}</h1><p>${left ? `${plural(left, 'question')} still to fix. Read the solutions, then come back in two days.` : 'You have now solved every question that you missed in this test.'}</p><button class="btn lg" data-act="report" data-id="${a.id}">Back to the report</button></section>`; return; }
  const z = view.list[view.pos]; let q, k;
  if (!view.q) { app.innerHTML = bar(back) + '<p class="load">Loading the question</p>';
    try { q = (await questions(a.test))[z.s][z.i]; k = (await solutions(a.test, z.s))[z.i]; } catch (e) { if (view === me) app.innerHTML = bar(back) + `<p class="load">${esc(e.message)}</p>`; return; }
    if (view !== me) return; view.q = q; view.k = k; view.ans = blank(q); tab = 0; }
  q = view.q; k = view.k; const ok = view.shown && same(view.ans, k.a);
  app.innerHTML = `<header class="tbar"><span>${SEC[z.s].short} ${z.i + 1}</span><span>${view.pos + 1} of ${view.list.length} to fix</span>${back}</header><div class="tbody"><div class="qwrap${q.passage || q.pass || q.tabs || q.chart || q.table || q.text ? ' split' : ''}">${view.shown ? question(q, view.ans, true, k) : question(q, view.ans)}</div>
    ${view.shown ? `<section class="sol"><div class="wrap"><h2 tabindex="-1" id="verdict">${ok ? 'Correct this time' : 'Not yet'}</h2><p class="meta">${esc(k.topic)}. ${LEVEL[k.d]}.</p>${solution(q, k)}</div></section>` : ''}</div><footer class="tfoot"><span class="small">No clock here.</span>${view.shown ? `<button class="btn" data-act="redonext">${view.pos < view.list.length - 1 ? 'Next question' : 'Finish'}</button>` : `<button class="btn" data-act="check" ${full(view.ans) ? '' : 'disabled'}>Check answer</button>`}</footer>`;
}
async function review(a) {
  const list = a.order.filter(s => a.result[s]).flatMap(s => a.result[s].map((x, i) => ({ s, i, x }))).filter(z => view.f !== 'miss' || !z.x.ok);
  if (view.pos == null) view.pos = Math.max(0, list.findIndex(z => z.s === view.s && z.i === view.q));
  const z = list[view.pos], me = view;
  app.innerHTML = bar() + '<p class="load">Loading the solution</p>';
  let q, k; try { q = (await questions(a.test))[z.s][z.i]; k = (await solutions(a.test, z.s))[z.i]; } catch (e) { if (view === me) app.innerHTML = bar('<button class="link" data-act="report" data-id="' + a.id + '">Report</button>') + `<p class="load">${esc(e.message)}</p>`; return; }
  if (view !== me) return;
  const c = a.secs[z.s], mine = c.ans[z.i] || blank(q);
  app.innerHTML = `<header class="tbar"><span>${SEC[z.s].short} ${z.i + 1}</span><span>${view.pos + 1} of ${list.length}${view.f === 'miss' ? ' missed' : ''}</span><button class="link" data-act="report" data-id="${a.id}">Report</button></header><div class="tbody"><div class="qwrap${q.passage || q.pass || q.tabs || q.chart || q.table || q.text ? ' split' : ''}">${question(q, mine, true, k)}</div>
    <section class="sol"><div class="wrap"><h2>${z.x.ok ? 'Correct' : z.x.blank ? 'Not answered' : 'Missed'}</h2><p class="meta">${esc(k.topic)}. ${LEVEL[k.d]}. You took ${mmss(z.x.ms)}.</p>${solution(q, k)}</div></section></div><footer class="tfoot"><button class="btn ghost" data-act="step" data-d="-1" ${view.pos ? '' : 'disabled'}>Previous</button><button class="btn" data-act="step" data-d="1" ${view.pos < list.length - 1 ? '' : 'disabled'}>Next</button></footer>`;
}

function render() {
  const a = ['report', 'review', 'redo'].includes(view.name) ? S.attempts.find(x => x.id === view.arg) : null;
  document.body.className = view.name === 'run' && at && (at.phase === 'q' || at.phase === 'review' || paused) || view.name === 'review' || view.name === 'redo' && !(view.list && view.pos >= view.list.length) ? 'test' : '';
  if (view.name === 'review') return review(a);
  if (view.name === 'redo') return redo(a);
  app.innerHTML = view.name === 'home' ? home() : view.name === 'intro' ? intro(view.arg) : view.name === 'report' ? report(a) : runView();
}
const topOf = () => { window.scrollTo(0, 0); app.focus({ preventScroll: true }); };
async function resume(a, begin) {
  view = { name: 'run' }; at = a; paused = false; app.innerHTML = bar() + '<p class="load">Loading the questions</p>'; document.body.className = '';
  if (a.phase === 'grade') { render(); return grade(); }
  try { Q = await questions(a.test); } catch (e) { at = null; app.innerHTML = bar('<button class="link" data-act="home">All tests</button>') + `<p class="load">${esc(e.message)}</p><p class="center"><button class="btn lg" data-act="resume" data-id="${a.id}"${begin ? ' data-b="1"' : ''}>Try again</button></p>`; return; }
  if (at !== a) return; if (a.phase === 'break') a.phase = 'between'; else if (a.phase !== 'intro' && a.phase !== 'between') a.away++;
  if (begin) a.phase = 'q'; // a section test starts at once: its rules were on the page before
  save(); run(); topOf();
}

/* ---- actions ---- */
const act = {
  home() { go('home'); },
  intro(d) { order = DOTS.slice(); go('intro', idOf(d.n)); },
  order(d) { if (order.length === 3) order = []; const i = order.indexOf(d.s); if (i >= 0) order.splice(i, 1); else order.push(d.s); if (order.length === 2) order.push(DOTS.find(s => !order.includes(s))); render(); const b = app.querySelector(`[data-s="${d.s}"]`); if (b) b.focus(); },
  start(d) { const n = idOf(d.n), s = secOf(n); view = { name: 'run' }; start(n, s ? [s] : order.slice()); resume(at, true); },
  resume(d) { resume(S.attempts.find(a => a.id === +d.id), !!d.b); },
  report(d) { go('report', +d.id); },
  review(d) { go('review', view.arg, { f: d.f || 'all', s: d.s, q: +d.q, pos: d.s ? null : 0 }); },
  step(d) { go('review', view.arg, { f: view.f, pos: view.pos + +d.d }); },
  pdf(d) { pdf(S.attempts.find(a => a.id === +d.id)); },
  redo(d) { go('redo', +d.id, { pos: 0, got: 0 }); },
  check() { if (!full(view.ans)) return; const a = S.attempts.find(x => x.id === view.arg), z = view.list[view.pos]; view.shown = true; if (same(view.ans, view.k.a)) { view.got++; (a.fixed = a.fixed || {})[z.id] = true; save(); } render(); const v = document.getElementById('verdict'); if (v) { v.focus({ preventScroll: true }); v.scrollIntoView({ block: 'center' }); } },
  redonext() { go('redo', view.arg, { list: view.list, pos: view.pos + 1, got: view.got }); },
  unpause() { run(); },
  begin() { at.phase = 'q'; at.breakLeft = 0; tab = 0; run(); topOf(); },
  break() { at.phase = 'break'; at.breakUsed = true; at.breakLeft = BREAK; run(); topOf(); },
  finish() { at.phase = 'grade'; stop(); grade(); },
  regrade() { grade(); },
  next() { const c = cur(); if (!full(c.ans[c.q])) return; const old = qs()[c.q]; tick(); if (at.phase !== 'q') return; if (c.q < qs().length - 1) { c.q++; if (!same(old.tabs, qs()[c.q].tabs)) tab = 0; } else at.phase = 'review'; save(); render(); topOf(); },
  mark() { const c = cur(); c.mark[c.q] = !c.mark[c.q]; save(); render(); refocus('[data-act=mark]'); },
  edit(d) { const c = cur(); c.q = +d.q; c.edit = true; c.before = (c.ans[c.q] || blank(qs()[c.q])).slice(); at.phase = 'q'; tab = 0; save(); render(); topOf(); },
  back() { const c = cur(), now = c.ans[c.q] || c.before; if (!same(now, c.before)) { c.edits++; c.changed.push({ q: c.q, from: c.before }); } c.edit = false; delete c.before; at.phase = 'review'; save(); render(); topOf(); },
  end() { endSection(false); topOf(); },
  tab(d) { tab = +d.i; app.querySelectorAll('[role=tab]').forEach((b, i) => b.setAttribute('aria-selected', i === tab)); app.querySelectorAll('[role=tabpanel]').forEach((p, i) => p.hidden = i !== tab); },
  calc() { calc = !calc; render(); refocus('[data-act=calc]'); },
  ck(d) { press(d.b); app.querySelector('.calc output').textContent = C.v; },
  fill() { const c = cur(); qs().forEach((q, i) => { if (!full(c.ans[i])) { c.ans[i] = API.sample(at.test, secId(), i, blank(q).length); c.time[i] = 40e3 + (i * 37 % 11) * 17e3; } }); c.left = Math.min(c.left, 4.2 * 60e3); c.q = qs().length - 1; at.phase = 'review'; save(); render(); topOf(); },
};
const refocus = s => { const e = app.querySelector(s); if (e) e.focus(); };
app.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) act[b.dataset.act](b.dataset); });
app.addEventListener('change', e => { const t = e.target; if (t.type === 'radio' && view.name === 'redo' && view.ans) { view.ans[+t.dataset.g] = +t.value; const b = app.querySelector('[data-act=check]'); if (b) b.disabled = !full(view.ans); return; } if (t.type !== 'radio' || !at || at.phase !== 'q') return; const c = cur(), a = c.ans[c.q] = c.ans[c.q] || blank(qs()[c.q]); a[+t.dataset.g] = +t.value; save(); const n = app.querySelector('[data-act=next]'); if (n) n.disabled = !full(a); });
async function unlock(k) { if (!S.keys.some(x => x.key === k)) { const r = await API.activate(k); S.keys.push({ key: k, tests: r.tests, name: r.name }); save(); } go('home'); }
app.addEventListener('submit', async e => {
  e.preventDefault(); const k = e.target.elements.key.value.trim(), msg = document.getElementById('msg'), b = e.target.querySelector('button');
  b.disabled = true; msg.textContent = 'Checking your key';
  try { await unlock(k); }
  catch (err) { msg.textContent = err.message; b.disabled = false; }
});
document.addEventListener('keydown', e => { // A to E choose, Enter goes on
  if (!at || at.phase !== 'q' || view.name !== 'run' || paused || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = L.indexOf(e.key.toUpperCase()), q = qs()[cur().q];
  if (e.key.length === 1 && i >= 0 && q.kind === 'mc') { const r = app.querySelector(`.ask input[value="${i}"]`); if (r && !r.disabled) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); r.focus(); } }
  else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button'))) { const n = app.querySelector('[data-act=next],[data-act=back]'); if (n && !n.disabled) n.click(); }
});
addEventListener('pagehide', () => { if (ticker) { tick(); save(); } });
document.addEventListener('visibilitychange', () => { if (ticker && document.hidden) save(); });

/* an address that ends in #3 or #quant-2 opens the start page of that test */
function fromHash() {
  const n = idOf(decodeURIComponent(location.hash.slice(1))); if (!FULL.includes(n) && !FREE.includes(n) && !(secOf(n) && SETS.some(i => n === secOf(n) + '-' + i))) return false;
  if (ownedIds().has(n)) { order = DOTS.slice(); go('intro', n); } else go('home', null, { need: n });
  return true;
}
const clearHash = () => { if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } };
addEventListener('hashchange', () => { if (!(view.name === 'run' && at && ticker)) fromHash(); });

(async () => {
  try { CFG = await API.config(); } catch (e) { /* prices stay hidden; owned tests still work */ }
  if (API.preview) S.keys = [{ key: 'preview', tests: API.preview, name: 'Preview' }];
  const k = (location.hash.match(/^#key=([A-Za-z0-9-]+)$/) || [])[1]; // the order page links here with the key
  if (k && API.activate) { clearHash(); render(); try { await unlock(k); } catch (e) { const f = document.getElementById('key'), m = document.getElementById('msg'); if (f) { f.value = k; m.textContent = e.message; } } save(); return; }
  save(); if (!fromHash()) render();
})();
})();
