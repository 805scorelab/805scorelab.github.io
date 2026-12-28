/* Book page: table of contents. */
(function () {
  var toc = document.getElementById('toc');
  if (!toc || !window.CHAPTERS) return;
  toc.innerHTML = window.CHAPTERS.map(function (c, i) {
    var part = window.PARTS[i + 1];
    return (part ? '<li class="part">' + part + '</li>' : '') + '<li><span class="n">' + (i < 22 ? (i < 9 ? '0' : '') + (i + 1) : '') + '</span><div><h3>' + c.t + '</h3><p>' + c.d + '</p></div><span class="m">' + c.p + ' pages' + (c.q ? ' &middot; ' + c.q + ' questions' : '') + '</span></li>';
  }).join('');
  /* On a phone the list starts short */
  var more = document.getElementById('toc-more');
  if (more) more.addEventListener('click', function () { var on = toc.classList.toggle('full'); more.setAttribute('aria-expanded', on); more.textContent = on ? 'Show the short list' : 'Show what each chapter teaches'; });
})();
