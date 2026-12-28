/* The free test: questions and solutions are files beside this page. Written by tools/free-mock.mjs. */
window.API = {
  free: ['free'],
  home: { url: '../../index.html', label: '805 Score Lab' },
  more: { url: '../index.html', label: 'See all tests', text: 'There are more full tests, and tests of 45 minutes for one section.' },
  async file(f) { let r; try { r = await fetch(f); } catch (e) { /* offline */ } if (!r || !r.ok) throw new Error('The test did not load. Check your internet and reload the page. Your answers are saved.'); return r.json(); },
  async config() { return { site: '../../', instagram: "https://www.instagram.com/805scorelab/", products: [] }; },
  questions() { return this.file('questions.json'); },
  solutions() { return this.file('key.json'); },
  async save(name, blob) {
    const d = window.claude && window.claude.use && await window.claude.use('downloads'); if (d) return void await d.save({ filename: name, data: blob }); // inside the claude.ai preview
    const url = URL.createObjectURL(blob), l = document.createElement('a'); l.href = url; l.download = name; document.body.append(l); l.click(); l.remove(); return url;
  },
};
