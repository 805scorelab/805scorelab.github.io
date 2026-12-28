/* What the results of one test say: why points were lost, where the time went and what to do next.
   Pure functions, used by the report page and by the PDF. */
window.Analysis = (() => {
'use strict';
const LIMIT = 45 * 60e3, SHORT = { quant: 'Quant', di: 'Data Insights', verbal: 'Verbal' }, LEVEL = ['', 'Easier', 'Medium', 'Harder'];
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const pick = (n, one, many) => n === 1 ? one : many;

/* One likely cause for each missed question. The first rule that fits wins. */
const CAUSES = {
  open: { name: 'Time ran out', rule: 'The question was still open when the clock stopped.', fix: 'Leave a hard question sooner, so that you reach the last ones.' },
  changed: { name: 'Changed from right to wrong', rule: 'Your first answer was right.', fix: 'Change an answer only when you can say what was wrong with the first one.' },
  trap: { name: 'Took the trap answer', rule: 'You chose the answer that we wrote to catch a common mistake.', fix: 'Read the question again before you choose, and check that you answer exactly what it asks.' },
  rushed: { name: 'Answered too fast', rule: 'You used less than half of the average time.', fix: 'Use the time you have. Check your answer once before you go on.' },
  stuck: { name: 'Stuck for too long', rule: 'You used more than one and a half times the average time.', fix: 'At 3 minutes, remove what you can, choose, and go on.' },
  basics: { name: 'Missed an easier question', rule: 'An easier question, at a normal pace.', fix: 'Learn the basic method for this topic again before you practice harder questions.' },
  method: { name: 'Method not secure yet', rule: 'A medium or harder question, at a normal pace.', fix: 'Study the solution, then solve the question again from a blank page after two days.' },
};
const cause = (x, pace) => x.ok ? null : x.blank ? 'open' : x.was === true ? 'changed' : x.trap ? 'trap' : x.ms < pace / 2 ? 'rushed' : x.ms > pace * 1.5 ? 'stuck' : x.d === 1 ? 'basics' : 'method';
const near = z => !z.x.ok && (z.x.d === 1 && !z.x.blank || ['changed', 'rushed'].includes(z.cause)); // the points that are quickest to win back

const DRILL = {
  'Factors, multiples and primes': 'Write the prime factorization first, then answer. Do ten short ones.',
  'Remainders, odds and evens': 'Test small numbers before you trust a rule, and always try 0, 1 and 2.',
  'Fractions, decimals and percents': 'Say aloud what the percent is taken of. Then set up one line before you calculate.',
  'Ratios, proportions and mixtures': 'Turn every ratio into parts (3x and 5x), and write the total as well.',
  'Exponents and roots': 'Bring everything to the same base. Then compare the exponents.',
  'Linear equations and word translation': 'Translate one sentence at a time into an equation. Write what each letter means.',
  'Quadratics': 'Practice factoring until it is automatic, and check both solutions in the question.',
  'Inequalities and absolute value': 'Draw a number line. Test one negative number and one fraction each time.',
  'Functions, sequences and lines': 'Put the given value in, one step at a time. For sequences, write the first four terms.',
  'Rates, work and motion': 'Make a small table of rate, time and amount before you write an equation.',
  'Averages and other statistics': 'Replace every average with a sum. Average times number of items is the useful figure.',
  'Counting': 'Decide first if the order matters. Then count the restricted places before the free ones.',
  'Probability and overlapping sets': 'Draw the two-by-two table, and check if "one minus the opposite" is shorter.',
  'Mental math and test strategy': 'Estimate first and look at how far apart the answers are. Then choose the shortest way.',
  'Data Sufficiency': 'Judge statement (1) alone, then forget it and judge (2) alone. Combine them only if both fail.',
  'Graphics Interpretation': 'Read the axes, units and labels before the question. Say in words what one point or bar means.',
  'Table Analysis': 'Work on one row of the question at a time, and write down which columns it needs.',
  'Two-Part Analysis': 'Write how the two answers depend on each other. Then test the choices as a pair.',
  'Multi-Source Reasoning': 'Note in five words what each tab holds. Go back to the tab for every answer.',
  'Argument: Strengthen': 'Name the conclusion and the gap. The right answer makes that gap smaller.',
  'Argument: Weaken': 'Name the conclusion and look for another explanation. An answer can be true and still not matter.',
  'Argument: Assumption': 'Turn the answer into its opposite. If the argument falls apart, you have the assumption.',
  'Argument: Evaluate': 'Answer the question once with yes and once with no. The right one changes your view of the conclusion.',
  'Argument: Boldface': 'Label every sentence first: fact, claim of others, or conclusion of the author.',
  'Argument: Explain': 'Write both facts that seem to clash. The right answer lets both be true.',
  'Argument: Plan': 'Write the goal of the plan and ask what could stop it from working.',
  'Argument: Flaw': 'Say in your own words how the evidence fails to reach the conclusion, before you read the answers.',
  'Argument: Inference': 'Choose what must be true. Remove any answer that goes one step further than the text.',
  'Reading: Main idea': 'After each paragraph, write four words on its job. The main idea covers all of them.',
  'Reading: Detail': 'Find the line in the passage before you read the answers.',
  'Reading: Inference': 'Look for the line that proves the answer. If there is none, it is not the answer.',
  'Reading: Function': 'Ask why the author put the sentence there, not what it says.',
  'Reading: Strengthen': 'Write the claim in the passage in one line, then ask which answer gives it more support.',
  'Reading: Weaken': 'Write the claim in the passage in one line, then ask which answer makes it less likely.',
  'Reading: Application': 'Write the principle from the passage in general words, then look for the same pattern.',
};

function topics(list) {
  const m = {};
  list.forEach(x => { const t = m[x.topic] = m[x.topic] || { name: x.topic, ch: x.ch, site: x.site, n: 0, right: 0, easy: 0, ms: 0, timed: 0 }; t.n++; if (x.ok) t.right++; else if (x.d === 1) t.easy++; if (!x.blank) { t.ms += x.ms; t.timed++; } });
  return Object.values(m).map(t => Object.assign(t, { avg: t.timed ? t.ms / t.timed : 0, drill: DRILL[t.name] || '' })).sort((a, b) => (b.n - b.right) - (a.n - a.right) || a.right / a.n - b.right / b.n || b.easy - a.easy || a.ch - b.ch);
}

/* a: the attempt. all: first tries of every finished test, this one included. next: names of tests the student still has {full, sec: {quant, di, verbal}}. */
function run(a, all, next) {
  const secs = a.order.filter(s => a.result[s]), nameSec = s => SHORT[s];
  const list = secs.flatMap(s => { const pace = LIMIT / a.result[s].length; return a.result[s].map((x, i) => ({ s, i, x, pace, cause: cause(x, pace) })); });
  const miss = list.filter(z => !z.x.ok), n = list.length, right = n - miss.length, reach = miss.filter(near).length;
  const causes = Object.keys(CAUSES).map(id => Object.assign({ id, list: miss.filter(z => z.cause === id) }, CAUSES[id])).filter(c => c.list.length).sort((x, y) => y.list.length - x.list.length);
  const got = id => miss.filter(z => z.cause === id).length;

  const sections = secs.map(s => {
    const l = list.filter(z => z.s === s), pace = l[0].pace, N = l.length, cut = [0, Math.round(N / 3), Math.round(N * 2 / 3), N];
    const thirds = [0, 1, 2].map(k => { const p = l.slice(cut[k], cut[k + 1]), t = p.filter(z => !z.x.blank); return { from: cut[k] + 1, to: cut[k + 1], n: p.length, right: p.filter(z => z.x.ok).length, blank: p.length - t.length, avg: t.length ? t.reduce((q, z) => q + z.x.ms, 0) / t.length : 0 }; });
    return { s, name: nameSec(s), n: N, right: l.filter(z => z.x.ok).length, pace, thirds, left: a.secs[s].left, used: LIMIT - a.secs[s].left, over: l.filter(z => !z.x.ok && !z.x.blank).reduce((q, z) => q + Math.max(0, z.x.ms - pace), 0),
      marks: [1, 2].map(k => ({ q: cut[k], left: Math.round((LIMIT - cut[k] * pace) / 60e3) })) };
  });
  const levels = [1, 2, 3].map(d => { const l = list.filter(z => z.x.d === d); return { d, name: LEVEL[d], n: l.length, right: l.filter(z => z.x.ok).length }; }).filter(l => l.n);
  const T = topics(list.map(z => z.x)), so = {}; topics(all.flatMap(b => b.order.flatMap(s => b.result[s] || []))).forEach(t => so[t.name] = t); T.forEach(t => t.all = so[t.name] || t);
  const weak = T.filter(t => t.right < t.n), top = weak.slice(0, 3), strong = T.filter(t => t.n >= 2 && t.right === t.n).sort((x, y) => y.n - x.n).slice(0, 3);
  const before = all.filter(b => b !== a && b.finished < a.finished).sort((x, y) => x.finished - y.finished);
  const compare = sections.map(c => { const r = before.filter(b => b.result[c.s]).map(b => { const l = b.result[c.s]; return l.filter(x => x.ok).length; }); return { s: c.s, name: c.name, now: c.right, n: c.n, last: r.length ? r[r.length - 1] : null, best: r.length ? Math.max(...r) : null, avg: r.length ? r.reduce((p, q) => p + q, 0) / r.length : null, tests: r.length }; });

  /* habits to change, most points first */
  const acts = [], add = (pts, title, text) => pts && acts.push({ pts, title, text }), over = sections.reduce((p, c) => p + c.over, 0);
  const open = got('open'), where = [...new Set(miss.filter(z => z.cause === 'open').map(z => nameSec(z.s)))].join(' and ');
  add(open, 'Reach the last question', `${plural(open, 'question')} in ${where} stayed open.${over > 6e4 ? ` You spent ${plural(Math.round(over / 6e4), 'minute')} more than the average on questions that you then missed.` : ''} When a question reaches 3 minutes, choose the best answer left and go on.`);
  const ch = list.filter(z => z.x.was !== null && z.x.was !== undefined), good = ch.filter(z => z.x.ok && !z.x.was).length, bad = got('changed');
  add(bad, 'Trust your first answer more', `You changed ${plural(bad, 'right answer')} to a wrong one${good ? `, and ${plural(good, 'wrong answer')} to the right one` : ''}. Change an answer only when you can say what was wrong with the first.`);
  const tr = got('trap'); add(tr, 'Check what the question asks', `${plural(tr, 'missed answer')} ${pick(tr, 'was', 'were')} the trap that we set. Before you choose, read the last line of the question again. The corrections show how each trap works.`);
  const ru = got('rushed'); add(ru, 'Slow down when it feels easy', `You missed ${plural(ru, 'question')} in less than half of the average time. One more look costs about 20 seconds.`);
  const st = got('stuck'); add(st, 'Let go sooner', `${plural(st, 'missed question')} took more than one and a half times the average. Decide after one minute if you know the way. If you do not, remove what you can and choose.`);
  const ba = miss.filter(z => z.x.d === 1 && !z.x.blank).length, eN = levels.find(l => l.d === 1); add(got('basics'), 'Make the easier questions safe', `You missed ${ba} of ${eN ? eN.n : ba} easier questions. They are the cheapest points in the test, so learn these methods first.`);
  const me = got('method'); add(me, 'Learn the method, not the answer', `${plural(me, 'medium or harder question')} went wrong at a normal pace. Cover the solution and write the steps yourself. If you stop, read one line and go on.`);
  const fade = sections.filter(c => { const [f, , l] = c.thirds; return !l.blank && f.right / f.n - l.right / l.n >= .3; });
  if (fade.length) acts.push({ pts: 1, title: 'Keep your focus to the end', text: fade.map(c => `In ${c.name} you had ${c.thirds[0].right} of ${c.thirds[0].n} right at the start and ${c.thirds[2].right} of ${c.thirds[2].n} at the end.`).join(' ') + ' Practice whole sections of 45 minutes, not only single questions.' });
  acts.sort((x, y) => y.pts - x.pts); acts.splice(4);

  const worst = sections.slice().sort((x, y) => x.right / x.n - y.right / y.n)[0], one = sections.length === 1, nx = next || {}, secTest = worst && nx.sec && nx.sec[worst.s];
  const half = Math.ceil(miss.length / 2), study = t => `${t.name}: go over the basics (chapter ${t.ch} of The Whole Test). ${t.drill}`;
  const plan = !miss.length ? [['Day 1', 'Read the solutions of the questions that took you longest. A shorter way saves time on the exam.'], ['Day 3', nx.full ? `Take ${nx.full}, with the sections in another order.` : 'Take another test, with the sections in another order.']] : [
    ['Day 1', miss.length > 8 ? `Read the first ${half} corrections in this report. Write one line on each: what will you do next time?` : `Read the ${pick(miss.length, 'correction', miss.length + ' corrections')} in this report. Write one line on each: what will you do next time?`],
    miss.length > 8 && ['Day 2', `Read the other ${miss.length - half} corrections in the same way.`],
    ['Day 3', 'Use "Try the missed ones again" on your report page. There is no clock, and you see the solution after each answer.'],
    top[0] && ['Days 4 and 5', study(top[0])], top[1] && ['Days 6 and 7', study(top[1])], top[2] && ['Days 8 and 9', study(top[2])],
    ['Day 10', secTest ? `Take ${secTest} with the clock.${one ? ' Keep to the time marks below.' : ` ${worst.name} is where you lost the largest share.`}` : `Take 45 minutes of ${worst.name} questions with a clock. ${one ? 'Keep to the time marks below.' : 'It is where you lost the largest share.'}`],
    ['Day 12', 'Try the missed questions again. Any that you miss twice go on a list for the last days before the exam.'],
    ['Day 14', `Take ${nx.full && !one ? nx.full : one && nx.sec && nx.sec[worst.s] ? 'the next section test' : 'the next test'}, keep to the time marks below, and compare the two reports.`],
  ].filter(Boolean);
  const goal = reach ? Math.min(n, right + Math.ceil(reach / 2)) : null;
  const reachText = !reach ? null : reach === 1 ? ['1 of these missed questions is the quickest to win back:', `an easier question, an answer given too fast, or an answer changed from right to wrong. With it, the same test gives you ${goal} of ${n}.`] : [`${reach} of the ${miss.length} missed questions are the quickest to win back:`, `easier questions, answers given too fast, or answers changed from right to wrong. Win back half of them and the same test gives you ${goal} of ${n}.`];
  return { reachText, secs, list, miss, n, right, reach, goal, causes, sections, levels, topics: T, weak, top, strong, compare, acts, plan, changed: ch.length, good, bad, over, tests: all.length, retry: !all.includes(a) };
}
return { run, topics, cause, CAUSES, LEVEL, SHORT, plural, mmss };
})();
