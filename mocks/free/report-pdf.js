/* Turns the results of one test into a PDF to print: analysis, plan, corrections, answer sheet.
   It runs in the browser. pdf/jspdf.umd.min.js and pdf/fonts.js are loaded only when a PDF is asked for. */
window.ReportPDF = (() => {
'use strict';
const { plural, mmss, LEVEL } = window.Analysis;
const INK = '#0b1a13', MUT = '#4c6158', FOREST = '#013923', GREEN = '#01774D', RUST = '#A34F00', LINE = '#c9d6ce', PALE = '#EEF6F0', ABC = 'ABCDE';
const DS = ['Statement (1) alone is enough, but (2) alone is not.', 'Statement (2) alone is enough, but (1) alone is not.', 'Both together are enough, but neither one alone is.', 'Each statement alone is enough.', 'Both together are not enough.'];
const load = src => new Promise((yes, no) => { const s = document.createElement('script'); s.src = src; s.onload = yes; s.onerror = () => { s.remove(); no(new Error('The PDF maker did not load. Check your internet and try again.')); }; document.head.append(s); });
const plain = s => { const d = document.createElement('textarea'); d.innerHTML = s; return d.value; };

/* data: {name, date, analysis, papers: {section: questions}, keys: {section: solutions}, answers: {section: answers}, fixed, letter} */
async function make(data) {
  if (!window.jspdf) await load('pdf/jspdf.umd.min.js');
  if (!window.PDF_FONTS) await load('pdf/fonts.js');
  const R = data.analysis, doc = new window.jspdf.jsPDF({ unit: 'pt', format: data.letter ? 'letter' : 'a4', compress: true });
  for (const [k, family, style] of [['inter', 'Inter', 'normal'], ['bold', 'Inter', 'bold'], ['head', 'Mont', 'normal']]) { doc.addFileToVFS(k + '.ttf', window.PDF_FONTS[k]); doc.addFont(k + '.ttf', family, style); }
  doc.setProperties({ title: `${data.name} report`, subject: 'Analysis, plan and corrections', author: '805 Score Lab', creator: '805 Score Lab' });
  const PW = doc.internal.pageSize.getWidth(), PH = doc.internal.pageSize.getHeight(), M = 48, W = PW - 2 * M, END = PH - 54;
  let y = M;
  const page = () => { doc.addPage(); y = M; }, room = h => { if (y + h > END) page(); };
  const font = (size, bold) => { doc.setFont('Inter', bold ? 'bold' : 'normal'); doc.setFontSize(size); };
  const at = (s, x, yy, o = {}) => { if (o.head) { doc.setFont('Mont', 'normal'); doc.setFontSize(o.size); } else font(o.size || 10, o.bold); doc.setTextColor(o.color || INK); doc.text(String(s), x, yy, { align: o.align || 'left' }); };
  const width = (s, size, bold) => { font(size, bold); return doc.getTextWidth(s); };
  const rule = (yy, color, x = M, w = W) => { doc.setDrawColor(color || LINE); doc.setLineWidth(.7); doc.line(x, yy, x + w, yy); };

  /* text with <b> and <sup>, broken into lines */
  const cut = (html, w, size, bold) => {
    let b = !!bold, up = false; const words = [[]];
    for (const t of String(html).match(/<[^>]+>|[^<]+/g) || []) {
      if (t[0] === '<') { if (/^<\/?b>/.test(t)) b = t[1] !== '/' || !!bold; else if (/^<\/?sup>/.test(t)) up = t[1] !== '/'; continue; }
      plain(t).split(/(\s+)/).forEach(p => { if (/^\s+$/.test(p)) { if (words[words.length - 1].length) words.push([]); } else if (p) words[words.length - 1].push({ t: p, b, up, w: width(p, up ? size * .68 : size, b) }); });
    }
    const sp = width(' ', size, false), lines = [[]]; let x = 0;
    for (const word of words) { if (!word.length) continue; const ww = word.reduce((s, f) => s + f.w, 0); if (x && x + sp + ww > w) { lines.push([]); x = 0; } else if (x) x += sp; for (const f of word) { lines[lines.length - 1].push(Object.assign({ x }, f)); x += f.w; } lines[lines.length - 1].w = x; }
    return lines;
  };
  const put = (line, x, yy, size, color) => { doc.setTextColor(color || INK); for (const f of line) { font(f.up ? size * .68 : size, f.b); doc.text(f.t, x + f.x, yy - (f.up ? size * .34 : 0)); } };
  const text = (html, o = {}) => { const size = o.size || 10, lead = size * (o.lead || 1.45), x = M + (o.x || 0), l = cut(html, (o.w || W - (o.x || 0)), size, o.bold); if (o.keep) room(l.length * lead); for (const k of l) { room(lead); put(k, x, y + size, size, o.color); y += lead; } y += o.after ?? 5; return l.length; };
  const title = (s, need) => { if (y > M) y += 16; room(need || 90); at(s, M, y + 16, { head: true, size: 17, color: FOREST }); y += 32; };
  const small = (s, need) => { room(need || 50); y += 4; at(s, M, y + 11, { bold: true, size: 11.5, color: FOREST }); y += 20; };

  /* rows: arrays of html. Columns get the room that their words need. */
  const table = (head, rows, o = {}) => {
    const size = o.size || 9, pad = o.pad || 5, x0 = M + (o.x || 0), max = o.w || W - (o.x || 0), all = head ? [head, ...rows] : rows, N = all[0].length, bare = s => plain(String(s).replace(/<[^>]+>/g, ''));
    let ws = o.cols; if (!ws) { const min = [], nat = []; for (let c = 0; c < N; c++) { min[c] = nat[c] = 12; all.forEach((r, i) => { const s = bare(r[c]); nat[c] = Math.max(nat[c], width(s, size, head && !i) + 2 * pad + 1); s.split(/\s+/).forEach(q => min[c] = Math.max(min[c], width(q, size, true) + 2 * pad + 1)); }); }
      const sum = nat.reduce((p, q) => p + q, 0); if (sum <= max) { const extra = Math.min((max - sum) / N, 26); ws = nat.map(n => n + extra); } else { const lo = min.reduce((p, q) => p + q, 0), k = Math.max(0, (max - lo) / (sum - lo)); ws = min.map((m, i) => m + (nat[i] - m) * k); } }
    const tw = ws.reduce((p, q) => p + q, 0), lead = size * 1.35;
    const row = (r, h) => { const cells = r.map((c, i) => cut(c, ws[i] - 2 * pad, size, h)), rh = Math.max(...cells.map(c => c.length)) * lead + 2 * pad - 2; return { rh, draw() { if (h) { doc.setFillColor(PALE); doc.rect(x0, y, tw, rh, 'F'); } let x = x0; cells.forEach((c, i) => { c.forEach((l, j) => put(l, x + pad + ((o.right || []).includes(i) ? ws[i] - 2 * pad - (l.w || 0) : 0), y + pad + size * .82 + j * lead, size, o.color && !h ? o.color(r, i) : INK)); x += ws[i]; }); y += rh; rule(y, LINE, x0, tw); } }; };
    const H = head && row(head, true); const D = rows.map(r => row(r)), full = D.reduce((p, d) => p + d.rh, H ? H.rh : 0); if (full < (END - M) * .55) room(full); if (H) { room(H.rh + 40); H.draw(); }
    for (const d of D) { if (y + d.rh > END) { page(); if (H) H.draw(); } d.draw(); } y += o.after ?? 10;
  };

  /* the small static charts of Data Insights, drawn as lines so that they print sharply */
  const chart = (svg, x, w) => {
    const root = new DOMParser().parseFromString(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml').documentElement, [, , vw, vh] = root.getAttribute('viewBox').split(' ').map(Number), k = w / vw, fs = +root.getAttribute('font-size') * k; room(vh * k + 8);
    const X = v => x + v * k, Y = v => y + v * k, num = (e, a) => +e.getAttribute(a) || 0;
    const paint = (e, dash) => { const f = e.getAttribute('fill'), s = e.getAttribute('stroke'), on = s && s !== 'none', fill = f && f !== 'none'; if (fill) doc.setFillColor(f); if (on) { doc.setDrawColor(s); doc.setLineWidth((num(e, 'stroke-width') || 1) * k); } doc.setLineDashPattern(dash ? dash.split(' ').map(v => v * k) : [], 0); return fill && on ? 'FD' : fill ? 'F' : 'S'; };
    for (const e of root.children) {
      if (e.tagName === 'text') { const b = e.getAttribute('font-weight') === '700', a = { middle: 'center', end: 'right' }[e.getAttribute('text-anchor')] || 'left'; font(fs, b); if (e.getAttribute('stroke')) { doc.setDrawColor(e.getAttribute('stroke')); doc.setLineWidth(num(e, 'stroke-width') * k); doc.text(e.textContent, X(num(e, 'x')), Y(num(e, 'y')), { align: a, renderingMode: 'stroke' }); } doc.setTextColor(e.getAttribute('fill') || INK); doc.text(e.textContent, X(num(e, 'x')), Y(num(e, 'y')), { align: a, renderingMode: 'fill' }); }
      else if (e.tagName === 'circle') doc.circle(X(num(e, 'cx')), Y(num(e, 'cy')), num(e, 'r') * k, paint(e));
      else if (e.tagName === 'rect') { const s = paint(e), r = num(e, 'rx') * k; doc.roundedRect(X(num(e, 'x')), Y(num(e, 'y')), num(e, 'width') * k, num(e, 'height') * k, r, r, s); }
      else if (e.tagName === 'path') { const st = paint(e, e.getAttribute('stroke-dasharray')); let cx = 0, cy = 0, sx = 0, sy = 0, seg = [], up = false; const go = (dx, dy) => { seg.push([dx * k, dy * k]); up = !dx; cx += dx; cy += dy; };
        for (const [, c, v] of e.getAttribute('d').matchAll(/([MLHVhvaz])([^MLHVhvaz]*)/g)) { const n = (v.match(/-?[\d.]+/g) || []).map(Number);
          if (c === 'M') { [cx, cy] = [sx, sy] = n; } else if (c === 'L') go(n[0] - cx, n[1] - cy); else if (c === 'H') go(n[0] - cx, 0); else if (c === 'V') go(0, n[0] - cy); else if (c === 'h') go(n[0], 0); else if (c === 'v') go(0, n[0]);
          else if (c === 'a') { const dx = n[5], dy = n[6], q = .5523; seg.push((up ? [0, dy * q, dx - dx * q, dy, dx, dy] : [dx * q, 0, dx, dy - dy * q, dx, dy]).map(z => z * k)); up = !up; cx += dx; cy += dy; } }
        doc.lines(seg, X(sx), Y(sy), [1, 1], st, /z/.test(e.getAttribute('d'))); }
    }
    doc.setLineDashPattern([], 0); y += vh * k + 10;
  };
  const block = html => { // <p>, tables and loose text of a question
    for (const n of new DOMParser().parseFromString(html, 'text/html').body.childNodes) {
      if (n.nodeName === 'TABLE') { const rows = [...n.rows].map(r => [...r.cells].map(c => c.innerHTML)); table(rows[0], rows.slice(1), { right: [...(n.rows[1] || n.rows[0]).cells].map((c, i) => c.classList.contains('n') ? i : -1) }); }
      else if ((n.textContent || '').trim()) text(n.nodeType === 3 ? n.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;') : n.innerHTML, { after: 6 });
    }
  };

  /* ---- page 1: the result ---- */
  doc.setFillColor(FOREST); doc.roundedRect(M, y, 34, 24, 5, 5, 'F'); at('805', M + 17, y + 16.5, { head: true, size: 12, color: '#FFFFFF', align: 'center' }); at('Score Lab', M + 42, y + 16.5, { head: true, size: 12, color: FOREST }); at(data.date, M + W, y + 16, { size: 9.5, color: MUT, align: 'right' }); y += 58;
  at(`${data.name}: your report`, M, y, { head: true, size: 25, color: FOREST }); y += 26;
  at(`${R.right} of ${R.n} correct`, M, y + 6, { bold: true, size: 15 }); y += 26;
  R.sections.forEach(c => { const lx = M + 92, r = Math.min(6.2, (W - 170) / c.n / 2.35), cp = R.list.filter(z => z.s === c.s); at(c.name, M, y + 3.5, { bold: true, size: 10 }); cp.forEach((z, i) => { doc.setDrawColor(GREEN); doc.setFillColor(z.x.ok ? GREEN : '#FFFFFF'); doc.setLineWidth(.9); doc.circle(lx + r + i * r * 2.35, y, r, 'FD'); at(i + 1, lx + r + i * r * 2.35, y + 2.1, { size: 5.6, bold: true, color: z.x.ok ? '#FFFFFF' : GREEN, align: 'center' }); }); at(`${c.right} of ${c.n}`, M + W, y + 3.5, { bold: true, size: 10, align: 'right' }); y += 23; });
  text(`Filled circles are right answers.${data.skipped ? ` You took ${plural(R.secs.length, 'section')}.` : ''}${data.away ? ` The clock was stopped ${plural(data.away, 'time')}.` : ''}`, { size: 9, color: MUT });
  if (R.compare.some(c => c.last !== null)) { small('Compared with your earlier tests', 80); table(['Section', 'This test', 'Test before', 'Best before', 'Average before'], R.compare.map(c => [c.name, `<b>${c.now} of ${c.n}</b>`, c.last === null ? '-' : `${c.last} (${c.now === c.last ? 'same' : (c.now > c.last ? '+' : '') + (c.now - c.last)})`, c.best ?? '-', c.avg === null ? '-' : (Math.round(c.avg * 10) / 10) + ` from ${plural(c.tests, 'test')}`])); if (R.retry) text('This is not your first try at this test, so expect a higher count than on a new one.', { size: 9, color: MUT }); }

  if (R.miss.length) {
    title('Where the points went');
    text(`You missed ${plural(R.miss.length, 'question')}. Each has one likely cause, taken from your answer, your time and the level of the question.`);
    const most = Math.max(...R.causes.map(c => c.list.length));
    R.causes.forEach(c => { room(44); at(c.list.length, M + 22, y + 14, { head: true, size: 16, color: GREEN, align: 'right' }); at(c.name, M + 32, y + 10, { bold: true, size: 10.5 }); doc.setFillColor(GREEN); doc.roundedRect(M + 212, y + 2, Math.max(6, (W - 212) * c.list.length / most), 9, 2, 2, 'F'); y += 15; text(`${c.rule} ${c.fix}`, { x: 32, size: 9, color: MUT, after: 1 }); text('Questions: ' + R.secs.map(s => { const l = c.list.filter(z => z.s === s); return l.length ? `${R.sections.find(q => q.s === s).name} ${l.map(z => z.i + 1).join(', ')}` : ''; }).filter(Boolean).join('; '), { x: 32, size: 9, after: 8 }); });
    if (R.reachText) text(`<b>${R.reachText[0]}</b> ${R.reachText[1]}`, { keep: true });
  }
  if (R.strong.length) text(`<b>Already solid:</b> ${R.strong.map(t => `${t.name} (${t.right} of ${t.n})`).join(', ')}.`, { keep: true });

  /* ---- plan ---- */
  if (R.acts.length) { title('What to change first', 110); R.acts.forEach((c, i) => { const n = cut(c.text, W - 28, 10).length; room(18 + n * 14.5); at(i + 1, M + 14, y + 12, { head: true, size: 15, color: GREEN, align: 'right' }); at(c.title, M + 28, y + 11, { bold: true, size: 11 }); y += 17; text(c.text, { x: 28, after: 8 }); }); }
  if (R.top.length) { title('The topics to work on', 120); R.top.forEach(t => { const n = cut(t.drill, W, 10).length; room(34 + n * 14.5); at(t.name, M, y + 11, { bold: true, size: 11 }); at(`${t.n - t.right} of ${t.n} missed`, M + W, y + 11, { bold: true, size: 10, color: RUST, align: 'right' }); y += 17; text(`${t.drill} Chapter ${t.ch} of The Whole Test.${t.avg ? ` Your average time here: ${mmss(t.avg)}.` : ''}`, { after: 8 }); });
    text(R.tests < 3 ? 'One test has only a few questions on each topic, so treat this as a first hint. It gets more reliable with every test.' : `The table of topics below also counts all ${R.tests} tests that you have taken. Trust that column more than a single test.`, { size: 9, color: MUT }); }
  title(R.miss.length ? 'Your plan for the next two weeks' : 'What to do next', 150);
  R.plan.forEach(([d, t]) => { const l = cut(t, W - 106, 10); room(l.length * 14.5 + 6); doc.setDrawColor(GREEN); doc.setLineWidth(1); doc.rect(M, y + 2, 10, 10); at(d, M + 20, y + 10.5, { bold: true, size: 10 }); text(t, { x: 106, after: 6 }); });
  small('Time marks for your next test', 90 + R.sections.length * 22); text('Look at the clock only at these points. If you are behind, choose your best answer on the next hard question and go on.', { after: 6 });
  table(['Section', 'Average for each question', ...R.sections[0].marks.map((m, i) => i ? 'Second mark' : 'First mark')], R.sections.map(c => [c.name, mmss(c.pace), ...c.marks.map(m => `After question ${m.q}: ${m.left} minutes left`)]));

  /* ---- time, levels, topics ---- */
  if (y > M + (END - M) * .35) page(); title('How you used your time');
  R.sections.forEach(c => { const l = R.list.filter(z => z.s === c.s), max = Math.max(c.pace * 1.6, ...l.map(z => z.x.ms)), h = 62, bw = Math.min(24, W / l.length); room(h + 40); at(c.name, M, y + 10, { bold: true, size: 10 }); at(`${mmss(c.used)} used. Dashed line: ${mmss(c.pace)}, the average for each question.`, M + W, y + 10, { size: 8.5, color: MUT, align: 'right' }); y += 18; const base = y + h;
    l.forEach((z, i) => { const bh = Math.max(1.5, z.x.ms / max * h); doc.setDrawColor(GREEN); doc.setFillColor(z.x.ok ? GREEN : '#FFFFFF'); doc.setLineWidth(.9); doc.rect(M + i * bw + 1.5, base - bh, bw - 3, bh, 'FD'); at(i + 1, M + i * bw + bw / 2, base + 9, { size: 6.5, color: MUT, align: 'center' }); });
    doc.setDrawColor(RUST); doc.setLineWidth(.8); doc.setLineDashPattern([3, 2], 0); doc.line(M, base - c.pace / max * h, M + bw * l.length, base - c.pace / max * h); doc.setLineDashPattern([], 0); y = base + 20; });
  text('Filled bars are right answers, open bars are missed ones. In the table: right answers and average time.', { size: 9, color: MUT, after: 8 });
  table(['Section', 'First third', 'Middle third', 'Last third', 'Over the average, on missed questions'], R.sections.map(c => [c.name, ...c.thirds.map(t => `<b>${t.right} of ${t.n}</b>${t.avg ? ', ' + mmss(t.avg) : ''}${t.blank ? `, ${t.blank} open` : ''}`), c.over > 3e4 ? mmss(c.over) : '-']));
  small('By level', 90); table(['Level', 'Correct'], R.levels.map(l => [l.name, `${l.right} of ${l.n}`]));
  if (R.changed) text(`You changed ${plural(R.changed, 'answer')}: ${R.good} for the better, ${R.bad} for the worse.`);
  small('By topic', Math.min(END - M, 60 + R.topics.length * 18)); const many = R.tests > 1; table(['Topic', 'Correct', 'Average time', ...(many ? ['All your tests'] : []), 'Chapter'], R.topics.map(t => [t.name, `${t.right} of ${t.n}`, t.avg ? mmss(t.avg) : '-', ...(many ? [`${t.all.right} of ${t.all.n}`] : []), t.ch]), { pad: 4 });

  /* ---- corrections ---- */
  const pick = (q, a) => !a || a.some(v => v == null) ? 'No answer' : q.kind === 'mc' ? ABC[a[0]] : q.kind === 'tp' ? a.map(v => q.ch.some(c => c.length > 24) ? 'Choice ' + (v + 1) : q.ch[v]).join(' / ') : a.map((v, i) => q.rows[i].ch[v]).join(' / ');
  if (R.miss.length) {
    page(); title('Corrections'); text(`The ${R.miss.length === 1 ? 'question' : R.miss.length + ' questions'} you missed, with the full solution. Read why the right answer is right, then write one line on what you will do next time. To try them again without the answers, use "Try the missed ones again" on your report page.`);
    const seen = {}; let done = 0;
    for (const z of R.miss) {
      const q = data.papers[z.s][z.i], k = data.keys[z.s][z.i], mine = data.answers[z.s][z.i] || [], label = `${R.sections.find(c => c.s === z.s).name} ${z.i + 1}`;
      if (++done % 8 === 0) await new Promise(r => setTimeout(r)); // lets the page breathe
      const src = JSON.stringify([q.passage, q.pass, q.title, q.text, q.tabs, q.chart, q.table]), has = q.passage || q.pass || q.tabs || q.chart || q.table || q.text;
      const ask = 40 + cut(q.stem, W, 10, true).length * 14.5 + (q.kind === 'mc' ? (q.st || []).reduce((n, t) => n + 5 + 14.5 * cut(t, W - 30, 10).length, 0) + (q.st ? DS : q.ch).reduce((n, c) => n + 4 + 14 * cut(c, W - 130, 10).length, 0) : 30 + (q.rows || q.ch).length * 26);
      y += 10; room(has && !seen[src] ? 130 : 45 + Math.min(340, ask)); doc.setFillColor(PALE); doc.rect(M, y, W, 22, 'F'); at(label, M + 8, y + 15, { bold: true, size: 11, color: FOREST }); at(`${plain(k.topic)}. ${LEVEL[k.d]}. ${z.x.blank ? 'Not answered' : mmss(z.x.ms)}.`, M + W - 8, y + 14.5, { size: 9, color: MUT, align: 'right' }); y += 31;
      if (has && seen[src]) text(`${q.passage ? 'The passage' : 'The material'} is printed with ${seen[src].label}, page ${seen[src].page}.`, { size: 9, color: MUT });
      else if (has) { seen[src] = { label, page: doc.getNumberOfPages() };
        if (q.passage) { text(q.passage.title, { bold: true, size: 10.5 }); block(q.passage.html); }
        else { if (q.pass) block(`<p>${q.pass}</p>`); if (q.title) text(q.title, { bold: true, size: 10.5 }); if (q.text) block(q.text); if (q.tabs) q.tabs.forEach(([t, b]) => { room(50); text(t, { bold: true, color: GREEN, after: 2 }); block(b); }); if (q.chart) chart(q.chart, M, Math.min(W, 340)); if (q.table) block(q.table); } }
      room(Math.min(340, ask));
      text(q.stem, { bold: true, after: 6 }); if (q.st) q.st.forEach((s, i) => text(`<b>(${i + 1})</b> ${s}`, { x: 10 }));
      const mark = (right, my) => right && my ? '<b>Right answer, yours</b>' : right ? '<b>Right answer</b>' : my ? '<b>Your answer</b>' : '';
      if (q.kind === 'mc') (q.st ? DS : q.ch).forEach((c, i) => { const ok = k.a[0] === i, my = mine[0] === i, l = cut(c, W - 130, 10, ok), h = l.length * 14; room(h + 4); doc.setDrawColor(ok ? GREEN : my ? RUST : MUT); doc.setLineWidth(.9); doc.setFillColor(ok ? GREEN : '#FFFFFF'); doc.circle(M + 9, y + 7, 6.6, 'FD'); at(ABC[i], M + 9, y + 9.7, { bold: true, size: 7.5, align: 'center', color: ok ? '#FFFFFF' : my ? RUST : MUT }); l.forEach((r, j) => put(r, M + 23, y + 10.5 + j * 14, 10)); if (ok || my) at(ok ? 'Right answer' : 'Your answer', M + W, y + 10.5, { bold: true, size: 9, color: ok ? GREEN : RUST, align: 'right' }); y += h + 4; });
      else if (q.kind === 'tp') table(['Choice', ...q.cols], q.ch.map((c, i) => [c, ...q.cols.map((_, g) => mark(k.a[g] === i, mine[g] === i))]), { color: (r, i) => i ? /Right/.test(r[i]) ? GREEN : RUST : INK });
      else table(['Part', 'Your answer', 'Right answer'], q.rows.map((r, g) => [r.s, mine[g] == null ? '-' : r.ch[mine[g]], `<b>${r.ch[k.a[g]]}</b>`]), { color: (r, i) => i === 2 ? GREEN : i === 1 && r[1] !== plain(r[2].replace(/<[^>]+>/g, '')) && `<b>${r[1]}</b>` !== r[2] ? RUST : INK });
      y += 4; room(70 + (k.notes || [k.why, k.trap]).reduce((n, t) => n + 5 + 14.5 * cut(t, W - 24, 10).length, 0)); text('Solution', { bold: true, color: GREEN, after: 1 });
      if (k.notes) { text(k.notes[k.a[0]], { after: 5 }); k.notes.forEach((n, i) => { if (i !== k.a[0]) text(`<b>${ABC[i]}</b>  ${n}`, { x: 10, size: 9.5, after: 2 }); }); y += 4; }
      else { text(k.why, { after: 5 }); text(`<b>Trap${k.t != null ? ' ' + ABC[k.t] : ''}:</b> ${k.trap}`); }
      const c = window.Analysis.CAUSES[z.cause]; text(`<b>Likely cause:</b> ${c.name.toLowerCase()}.`, { size: 9, color: MUT, after: 3 });
      room(24); at('Next time I will:', M, y + 14, { size: 9, color: MUT }); rule(y + 15, LINE, M + 78, W - 78); y += 24;
    }
  }

  /* ---- answer sheet ---- */
  page(); title('Answer sheet');
  R.sections.forEach(c => { small(`${c.name}: ${c.right} of ${c.n}`, 60 + c.n * 19); table(['', 'Your answer', 'Right answer', 'Result', 'Time', 'Level', 'Topic'], R.list.filter(z => z.s === c.s).map(z => { const q = data.papers[z.s][z.i]; return [z.i + 1, pick(q, data.answers[z.s][z.i]), pick(q, data.keys[z.s][z.i].a), z.x.ok ? 'Right' : z.x.blank ? '<b>Open</b>' : '<b>Wrong</b>', mmss(z.x.ms), LEVEL[z.x.d], z.x.topic]; }), { size: 8, color: (r, i) => i === 3 ? /Right/.test(r[3]) ? GREEN : RUST : INK }); });
  text('This report counts correct answers. It does not give a GMAT score, because the real exam adapts to your answers in a way that is not public. The causes are our best reading of your answers and times. All questions are our own. Independent. Not affiliated with GMAC. GMAT is a registered trademark of the Graduate Management Admission Council, which does not endorse this product.', { size: 8, color: MUT, keep: true });

  const P = doc.getNumberOfPages(); for (let i = 1; i <= P; i++) { doc.setPage(i); rule(PH - 40); at(`805 Score Lab. ${data.name} report`, M, PH - 27, { size: 8, color: MUT }); at(`Page ${i} of ${P}`, M + W, PH - 27, { size: 8, color: MUT, align: 'right' }); }
  return doc.output('blob');
}
return { make };
})();
