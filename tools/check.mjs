// Checks the numbers behind the puzzles, the page HTML and every internal link. Usage: node tools/check.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { PUZZLES } from '../src/puzzles.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), bad = [], ok = (c, m) => { if (!c) bad.push(m); };
// puzzles.js is a browser script; load its CommonJS branch
const src = fs.readFileSync(path.join(ROOT, 'assets/js/puzzles.js'), 'utf8'), mod = { exports: {} }; new Function('module', src)(mod);
const { math: M, all, toss } = mod.exports;
ok(M.pennyCents(20) === 1048575 && M.pennyCents(27) === 134217727 && M.pennyCents(30) === 1073741823, 'penny totals');
ok(M.pennyCents(26) < 1e8 && M.pennyCents(27) > 1e8, 'penny crosses on day 27');
let d = Array.from({ length: 52 }, (_, i) => i); for (let i = 1; i <= 8; i++) { d = M.shuffle(d); ok((M.home(d) === 52) === (i === 8), 'shuffle ' + i); } ok(256 % 51 === 1, '256 mod 51');
for (let n = 1; n <= 200; n++) { let s = 0; for (let i = 1; i <= n; i++) s += i ** 3; ok(s === M.tri(n) ** 2, 'cubes ' + n); }
ok(Math.abs(M.overhang(4) - 25 / 24) < 1e-12 && M.overhang(3) < 1 && M.overhang(30) < 2 && M.overhang(31) >= 2 && M.overhang(226) < 3 && M.overhang(227) >= 3, 'overhang');
// the overhang stack really balances: centre of mass of the blocks above sits on the end of the block below
for (let n = 1; n <= 40; n++) for (let j = 1; j <= n; j++) { let c = 0; for (let k = 1; k <= j; k++) c += M.overhang(n) - M.overhang(k - 1) - .5; const support = j === n ? 0 : M.overhang(n) - M.overhang(j); ok(Math.abs(c / j - support) < 1e-9, `balance ${n}/${j}`); }
// gears: roll by small rotations about the contact point, no formula
for (const k of [1, 2, 3]) { let x = 0, y = -(k + 1), tot = 0, th = 0, prev = 0; const da = 2e-5; while (true) { const h = Math.hypot(x, y), px = x * k / h, py = y * k / h, dx = x - px, dy = y - py; x = px + dx * Math.cos(da) - dy * Math.sin(da); y = py + dx * Math.sin(da) + dy * Math.cos(da); tot += da; th = (Math.atan2(x, -y) + 2 * Math.PI) % (2 * Math.PI); if (th < prev - 1) break; prev = th; } ok(Math.abs(tot / (2 * Math.PI) - M.gearTurns(k)) < 1e-3, 'gears ' + k); }
{ const s = all.buffon.init(805); toss(s, 2e6); ok(Math.abs(2 * s.n / s.x - Math.PI) < .01, 'buffon ' + 2 * s.n / s.x); }
// Daily 3: every set has three different questions, and nothing repeats until the whole pool has been used
{ const w = {}, d0 = { documentElement: { classList: { remove() {}, add() {}, contains: () => false } }, querySelector: () => null, querySelectorAll: () => [], body: {} }; w.addEventListener = () => {};
  new Function('window', ['bank', 'bank2'].map(f => fs.readFileSync(path.join(ROOT, `assets/js/${f}.js`), 'utf8')).join('\n'))(w); new Function('window', 'document', 'localStorage', 'performance', fs.readFileSync(path.join(ROOT, 'assets/js/site.js'), 'utf8'))(w, d0, { getItem: () => null }, {});
  const S = w.SLsite, ps = w.BANK.filter(q => /^ps-/.test(q.id)).length, seen = [];
  for (let k = 0; k < Math.floor(ps / 3); k++) seen.push(...S.dailySet(k).map(q => q.id)); ok(new Set(seen).size === Math.floor(ps / 3) * 3, 'daily sets repeat');
  for (let k = 20800; k < 21300; k++) { const s3 = S.dailySet(k); ok(new Set(s3.map(q => q.id)).size === 3 && new Set(s3.map(q => q.topic)).size > 1, 'daily set ' + k); ok(!s3.includes(S.dailySet(k, 0, 1, true)[0]), 'home repeats daily ' + k); }
  for (const q of w.BANK) { ok(S.TOPICS[q.topic] && [1, 2, 3].includes(q.d) && q.stem, 'question ' + q.id); if (q.set) ok(w.SETS[q.set], 'no source for ' + q.id);
    if (q.kind === 'multi') ok(q.rows.length === q.a.split(',').length && q.a.split(',').every((k, i) => q.rows[i].ch[k]) && q.fast, 'parts ' + q.id);
    else if (q.kind === 'tp') ok(q.a.split(',').length === 2 && q.a.split(',').every(k => q.ch[k]) && q.fast, 'two-part ' + q.id);
    else ok('ABCDE'.includes(q.a) && q.a !== q.t && q.ch.length === 5 && new Set(q.ch).size === 5 && (q.notes ? q.notes.length === 5 && q.notes.every(Boolean) : q.trap && q.fast && (!q.t || q.trap.startsWith(q.t))), 'choices ' + q.id); }
  ok(w.BANK.length >= 300, 'fewer than 300 questions'); ok(new Set(w.BANK.map(q => q.stem.replace(/<[^>]+>/g, '') + (q.text || q.set || '') + q.ch + (q.st || '') + JSON.stringify(q.rows || ''))).size === w.BANK.length, 'same question twice'); ok(new Set(w.BANK.map(q => q.id)).size === w.BANK.length, 'duplicate question');
  // study plan: every chapter once, weakest topic first, for every order of topics
  const m2 = { exports: {} }; new Function('module', fs.readFileSync(path.join(ROOT, 'assets/js/plan.js'), 'utf8'))(m2); new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/chapters.js'), 'utf8'))(w);
  const T = Object.keys(m2.exports.MAP), perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  for (const o of perm(T)) for (const wk of [2, 4, 8, 12]) { const P = m2.exports.make(o, wk, w.CHAPTERS), c = P.flatMap(x => x.ch); ok(P.length === wk && new Set(c).size === c.length && P.slice(0, -1).every(x => x.ch.length), 'plan ' + o + wk); if (wk > 2) ok(c.length === 14 && P.flatMap(x => x.side).length === 8, 'plan chapters'); ok(c[0] === m2.exports.MAP[o[0]][0], 'plan order'); } }
// free mock test: the right numbers, valid answers, and only questions that are already free on this site
{ const w = {}; new Function('window', ['bank', 'bank2'].map(f => fs.readFileSync(path.join(ROOT, `assets/js/${f}.js`), 'utf8')).join('\n'))(w); const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'mocks/free', f), 'utf8')), Q = J('questions.json'), K = J('key.json');
  for (const [s, n] of [['quant', 21], ['di', 20], ['verbal', 23]]) { ok(Q[s].length === n && K[s].length === n, 'free test ' + s); Q[s].forEach((q, i) => { const k = K[s][i], m = `free ${s} ${i + 1}`, free = w.BANK.find(b => b.stem === q.stem && JSON.stringify(b.ch) === JSON.stringify(q.ch) && (q.kind !== 'multi' || b.rows.length === q.rows.length && b.rows.every((r, j) => r.s.replace('<u></u>', '___') === q.rows[j].s)) && (!q.st || JSON.stringify(b.st) === JSON.stringify(q.st)));
    ok(free, m + ' is not a free question'); if (!free) return; ok((free.kind ? free.a : 'ABCDE'.indexOf(free.a) + '') === k.a.join(','), m + ' answer');
    ok(k.a.length === (q.kind === 'multi' ? q.rows.length : q.kind === 'tp' ? 2 : 1) && k.a.every((a, g) => (q.kind === 'multi' ? q.rows[g].ch : q.ch)[a]), m + ' key'); ok(k.notes ? k.notes.length === 5 : k.why && k.trap, m + ' solution'); }); } }
// pages
const files = []; (function walk(p) { for (const f of fs.readdirSync(p, { withFileTypes: true })) { if (/^(src|tools|\.git|shots|node_modules)$/.test(f.name)) continue; const q = path.join(p, f.name); if (path.relative(ROOT, q) === path.join('mocks', 'free')) continue; f.isDirectory() ? walk(q) : f.name.endsWith('.html') && files.push(q); } })(ROOT);
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'), n = path.relative(ROOT, f);
  ok(!/\u2014/.test(h), n + ': em dash'); ok(!/\{\{|\}\}|undefined/.test(h.replace(/<script type="application\/ld\+json">.*?<\/script>/gs, '')), n + ': template residue');
  ok((h.match(/<h1/g) || []).length === 1, n + ': h1 count'); ok(/<meta name="description" content="[^"]{20,200}"/.test(h) || n.includes('privacy'), n + ': description');
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); ok(new Set(ids).size === ids.length, n + ': duplicate id');
  if (n === '404.html') continue;
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) { if (/^(https?:|data:|mailto:)/.test(u)) continue; const [p, a] = u.split('#'); if (p) ok(fs.existsSync(path.join(path.dirname(f), p)), n + ': dead link ' + u); else ok(ids.includes(a), n + ': dead anchor ' + u); }
  for (const [, u] of h.matchAll(/og:image" content="[^"]*\/(assets\/img\/[^"]+)"/g)) ok(fs.existsSync(path.join(ROOT, u)), n + ': no image ' + u);
}
// selling: the law asks for the seller's name and contact on the site
{ const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8')), sells = Object.values(C.products).some(p => p.checkoutUrl); ok(!sells || (C.seller.name && C.seller.address && C.seller.email), 'a checkout link is set, but "seller" in site.config.json has no name, address and email'); }
ok(PUZZLES.length === Object.keys(all).length, 'puzzle count');
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : `PASS: ${files.length} pages`); process.exit(bad.length ? 1 : 0);
