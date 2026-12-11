/* TegalSec Learn — animasi ringan: terminal mengetik, hitung angka, reveal saat scroll */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* terminal mengetik di beranda */
  var typer = document.querySelector('[data-typer]');
  if (typer && !reduce) {
    var steps = [].slice.call(typer.children);
    steps.forEach(function (el) { el.classList.add('tw-hide'); });
    var typeEl = function (el, done) {
      var nodes = [].slice.call(el.childNodes), text = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.textContent : '';
      el.classList.remove('tw-hide');
      if (!el.hasAttribute('data-type') || !text) { setTimeout(done, 70); return; }
      var rest = nodes.slice(1), i = 0;
      rest.forEach(function (n) { if (n.nodeType === 1) n.style.visibility = 'hidden'; });
      el.firstChild.textContent = '';
      var tick = function () {
        el.firstChild.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(tick, 38 + Math.random() * 40);
        else { rest.forEach(function (n) { if (n.nodeType === 1) n.style.visibility = ''; }); setTimeout(done, 260); }
      };
      tick();
    };
    var run = function (k) { if (k < steps.length) typeEl(steps[k], function () { run(k + 1); }); };
    setTimeout(function () { run(0); }, 350);
  }

  /* hitung angka statistik */
  if (!reduce) document.querySelectorAll('[data-count]').forEach(function (b) {
    var to = +b.getAttribute('data-count'), t0 = null;
    b.textContent = '0';
    var step = function (ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 900, 1);
      b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  /* reveal saat scroll */
  if (!reduce && 'IntersectionObserver' in window) {
    var els = document.querySelectorAll('.lp-track, .lp-stage, .rm-row, .ct-card, .lp-node2, .lp-map-spec a, .lp-r');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var t = e.target; t.classList.add('in'); io.unobserve(t); setTimeout(function () { t.style.transitionDelay = ''; }, 900); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el, i) { el.classList.add('rv'); el.style.transitionDelay = (i % 6) * 45 + 'ms'; io.observe(el); });
  }
})();
