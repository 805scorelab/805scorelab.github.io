// Filters on /universities/. Without this script the page shows every program.
(() => {
  const tiles = [...document.querySelectorAll('[data-type-btn]')], regs = [...document.querySelectorAll('[data-region-btn]')], schools = [...document.querySelectorAll('.uschool')];
  const count = document.getElementById('u-count'), hash = location.hash.slice(1);
  let type = tiles.some(b => b.dataset.typeBtn === hash) ? hash : '', region = '';
  const draw = () => {
    let n = 0;
    schools.forEach(s => {
      const progs = [...s.querySelectorAll('.uprog')];
      progs.forEach(p => { p.hidden = !!type && p.dataset.type !== type; });
      const shown = progs.filter(p => !p.hidden).length;
      s.hidden = !shown || (!!region && s.dataset.region !== region);
      if (!s.hidden) n += shown;
    });
    tiles.forEach(b => b.setAttribute('aria-pressed', b.dataset.typeBtn === type));
    regs.forEach(b => b.setAttribute('aria-pressed', b.dataset.regionBtn === region));
    count.textContent = n ? `${n} program${n === 1 ? '' : 's'}` : 'No program on this list matches both choices.';
  };
  tiles.forEach(b => b.addEventListener('click', () => { type = type === b.dataset.typeBtn ? '' : b.dataset.typeBtn; draw(); }));
  regs.forEach(b => b.addEventListener('click', () => { region = b.dataset.regionBtn; draw(); }));
  draw();

  // The score slider. It compares one number with the figure that a school publishes, and says nothing about a chance of admission.
  const box = document.getElementById('u-score'), inp = box.querySelector('input'), cmp = [...document.querySelectorAll('[data-cmp]')];
  const NAME = { average: 'average', median: 'class median', minimum: 'minimum', range: 'recommended range', middle: 'middle 80% of the class' };
  const compare = () => {
    const v = +inp.value; let n = 0;
    cmp.forEach(p => {
      const [k, a, b = a] = p.dataset.cmp.split(',').map((x, i) => i ? +x : x), yes = v >= a, span = a === b ? a : `${a} to ${b}`, el = p.querySelector('.ufit'); if (yes) n++;
      el.textContent = k === 'range' || k === 'middle' ? (v < a ? `${v} is ${a - v} points under the ${NAME[k]}` : v > b ? `${v} is over the ${NAME[k]}` : `${v} is inside the ${NAME[k]}`) : v < a ? `${v} is ${a - v} points under the ${NAME[k]}` : v > b ? `${v} is ${v - b} points over the ${NAME[k]}` : `${v} matches the ${NAME[k]}`;
      el.classList.toggle('yes', yes); el.hidden = false; el.title = `Published figure: ${span}`;
    });
    box.querySelector('output').textContent = v;
    document.getElementById('u-fit').textContent = `${cmp.length} programs give a figure we can compare. At ${n} of them, ${v} meets the average, median or minimum, or is not under the range.`;
  };
  inp.addEventListener('input', compare); box.hidden = false;
})();
