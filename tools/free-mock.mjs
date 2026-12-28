// Writes the free full mock test in mocks/free/ from the public question bank. Usage: node tools/free-mock.mjs
// The app files in that folder (app.js, analysis.js, report-pdf.js, app.css, pdf/, fonts/) come from the private online-mocks project.
// Only questions that are already free on this site may be used here, never a question from the paid tests.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'mocks/free/'), C = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const w = {}; for (const f of ['bank', 'bank2']) new Function('window', fs.readFileSync(path.join(ROOT, `assets/js/${f}.js`), 'utf8'))(w);
// [question, chapter of The Whole Test]
const QUANT = [['ps-062', 6], ['ps-040', 1], ['ps-004', 3], ['ps-100', 11], ['ps-044', 7], ['ps-070', 10], ['ps-098', 12], ['ps-016', 4], ['ps-058', 7], ['ps-024', 2], ['ps-006', 3], ['ps-048', 8], ['ps-092', 13], ['ps-086', 10], ['ps-052', 9], ['ps-096', 12], ['ps-056', 5], ['ps-072', 4], ['ps-054', 9], ['ps-022', 1], ['ps-102', 13]];
const DI = ['ds-002', 'gi-w2', 'tp-w1', 'ds-024', 'ta-w1', 'ms-w1', 'ms-w2', 'ms-w3', 'ds-010', 'gi-w5', 'tp-w3', 'ds-029', 'ta-w5', 'gi-w3', 'ds-035', 'tp-w7', 'ta-w4', 'ds-018', 'gi-w8', 'tp-w6'];
const VERBAL = ['cr-009', 'cr-004', 'cr-025', 'rc-w7-1', 'rc-w7-2', 'rc-w7-3', 'rc-w7-4', 'cr-015', 'cr-024', 'cr-030', 'cr-038', 'rc-w4-1', 'rc-w4-2', 'rc-w4-4', 'cr-034', 'cr-012', 'cr-036', 'cr-002', 'rc-w6-1', 'rc-w6-2', 'rc-w6-3', 'rc-w6-4', 'cr-021'];
const CH = { 1: 'Factors, multiples and primes', 2: 'Remainders, odds and evens', 3: 'Fractions, decimals and percents', 4: 'Ratios, proportions and mixtures', 5: 'Exponents and roots', 6: 'Linear equations and word translation', 7: 'Quadratics', 8: 'Inequalities and absolute value', 9: 'Functions, sequences and lines', 10: 'Rates, work and motion', 11: 'Averages and other statistics', 12: 'Counting', 13: 'Probability and overlapping sets', 15: 'Data Sufficiency', 16: 'Graphics Interpretation', 17: 'Table Analysis', 18: 'Two-Part Analysis', 19: 'Multi-Source Reasoning' };
const SITE = { 1: 'remainder-and-divisibility-questions', 2: 'remainder-and-divisibility-questions', 3: 'percent-questions', 4: 'rate-work-mixture-problems', 5: 'exponent-and-digit-questions', 6: 'algebra-questions', 7: 'algebra-questions', 8: 'algebra-questions', 9: 'average-and-sequence-questions', 10: 'rate-work-mixture-problems', 11: 'average-and-sequence-questions', 12: 'counting-and-probability-questions', 13: 'counting-and-probability-questions', 15: 'data-sufficiency-questions', 16: 'graphs-and-tables-questions', 17: 'graphs-and-tables-questions', 18: 'two-part-and-multi-source-questions', 19: 'two-part-and-multi-source-questions', 20: 'critical-reasoning-questions', 21: 'critical-reasoning-questions', 22: 'reading-comprehension-practice' };
const DI_CH = { 'data-sufficiency': 15, 'graphics-interpretation': 16, 'table-analysis': 17, 'two-part-analysis': 18, 'multi-source-reasoning': 19 }, CR20 = ['Assumption', 'Strengthen', 'Weaken', 'Evaluate'];
const get = id => { const q = w.BANK.find(x => x.id === id); if (!q) throw new Error('no question ' + id); return q; }, L = 'ABCDE';
const pub = q => { const s = q.set && w.SETS[q.set], ds = q.topic === 'data-sufficiency', cr = q.topic === 'critical-reasoning', o = { kind: q.kind || 'mc', stem: q.stem };
  if (s && s.p) o.passage = { title: s.title, html: s.p.map(p => `<p>${p}</p>`).join('') };
  if (s && s.tabs) { o.title = s.title; o.tabs = s.tabs; }
  if (cr) o.pass = q.text.replace(/^<p>|<\/p>$/g, '');
  if (ds) o.st = q.st;
  if (!ds && !cr && !s) { if (q.title) o.title = q.title; if (q.text) o.text = q.text; }
  if (q.fig) o.chart = q.fig; if (q.table) o.table = q.table;
  if (o.kind === 'multi') o.rows = q.rows.map(r => ({ s: r.s.replace('<u></u>', '___'), ch: r.ch })); else o.ch = q.ch;
  if (o.kind === 'tp') o.cols = q.cols; return o; };
const key = (q, ch) => { const cr = q.topic === 'critical-reasoning', rc = q.topic === 'reading-comprehension'; ch = ch || DI_CH[q.topic] || (rc ? 22 : CR20.includes(q.type) ? 20 : 21);
  const k = { a: q.kind ? q.a.split(',').map(Number) : [L.indexOf(q.a)], d: q.d, ch, topic: cr ? 'Argument: ' + q.type : rc ? 'Reading: ' + q.type : CH[ch], site: SITE[ch] };
  if (q.notes) k.notes = q.notes; else { k.why = q.fast; k.trap = q.trap.replace(/^[A-E](?: \(.*?\))?\. /, ''); if (q.t) k.t = L.indexOf(q.t); } return k; };
const secs = { quant: QUANT, di: DI.map(x => [x]), verbal: VERBAL.map(x => [x]) }, Q = { test: 'free' }, K = { test: 'free' };
for (const s in secs) { Q[s] = secs[s].map(([id]) => pub(get(id))); K[s] = secs[s].map(([id, ch]) => key(get(id), ch)); }
fs.writeFileSync(OUT + 'questions.json', JSON.stringify(Q)); fs.writeFileSync(OUT + 'key.json', JSON.stringify(K));
fs.writeFileSync(OUT + 'api.js', `/* The free test: questions and solutions are files beside this page. Written by tools/free-mock.mjs. */
window.API = {
  free: ['free'],
  home: { url: '../../index.html', label: '805 Score Lab' },
  more: { url: '../index.html', label: 'See all tests', text: 'There are more full tests, and tests of 45 minutes for one section.' },
  async file(f) { let r; try { r = await fetch(f); } catch (e) { /* offline */ } if (!r || !r.ok) throw new Error('The test did not load. Check your internet and reload the page. Your answers are saved.'); return r.json(); },
  async config() { return { site: '../../', instagram: ${JSON.stringify(C.instagram)}, products: [] }; },
  questions() { return this.file('questions.json'); },
  solutions() { return this.file('key.json'); },
  async save(name, blob) {
    const d = window.claude && window.claude.use && await window.claude.use('downloads'); if (d) return void await d.save({ filename: name, data: blob }); // inside the claude.ai preview
    const url = URL.createObjectURL(blob), l = document.createElement('a'); l.href = url; l.download = name; document.body.append(l); l.click(); l.remove(); return url;
  },
};
`);
let h = fs.readFileSync(OUT + 'index.html', 'utf8');
h = h.replace(/<title>.*<\/title>/, '<title>Free full GMAT mock test | 805 Score Lab</title>').replace(/(<meta name="description" content=")[^"]*/, '$1A free full mock test for the GMAT: 64 timed questions, a full solution for each, and a report with a study plan.').replace('Loading your tests', 'Loading your test');
fs.writeFileSync(OUT + 'index.html', h);
const n = o => ['quant', 'di', 'verbal'].map(s => o[s].length).join('/'), lv = [1, 2, 3].map(d => ['quant', 'di', 'verbal'].flatMap(s => K[s]).filter(k => k.d === d).length), ids = Object.values(secs).flat().map(x => x[0]);
if (n(Q) !== '21/20/23' || new Set(ids).size !== 64) throw new Error('wrong number of questions ' + n(Q));
console.log('free test: ' + n(Q) + ', easier/medium/harder ' + lv.join('/') + ', answers ' + [...L].map((x, i) => x + ' ' + ['quant', 'verbal'].flatMap(s => K[s]).filter(k => k.a[0] === i).length).join(', '));
