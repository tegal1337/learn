/* TegalSec Learn — progres per tahap, disimpan di localStorage (per browser) */
(function () {
  var KEY = 'ts-learn-done';
  var load = function () {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  };
  var save = function (list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  };
  var done = load();
  var has = function (k) { return done.indexOf(k) !== -1; };

  var render = function () {
    document.querySelectorAll('[data-done]').forEach(function (cb) {
      var k = cb.getAttribute('data-done');
      cb.checked = has(k);
      var st = cb.closest('.lp-stage');
      if (st) st.classList.toggle('is-done', cb.checked);
    });
    document.querySelectorAll('[data-stage-link]').forEach(function (a) {
      a.classList.toggle('is-done', has(a.getAttribute('data-stage-link')));
    });
    document.querySelectorAll('[data-track][data-total]').forEach(function (el) {
      var t = el.getAttribute('data-track'), total = +el.getAttribute('data-total');
      var n = done.filter(function (k) { return k.indexOf(t + '/') === 0; }).length;
      if (n > total) n = total;
      var bar = el.querySelector('.bar i');
      if (bar) bar.style.width = (total ? Math.round(n / total * 100) : 0) + '%';
      var txt = el.querySelector('.txt');
      if (txt) txt.textContent = n + '/' + total + (el.classList.contains('lp-prog-lg') ? ' tahap selesai' : '');
      el.classList.toggle('is-done', total > 0 && n >= total);
      el.classList.toggle('is-started', n > 0);
    });
    document.querySelectorAll('[data-step]').forEach(function (d) {
      d.classList.toggle('on', has(d.getAttribute('data-step')));
    });
  };

  document.addEventListener('change', function (e) {
    var cb = e.target.closest && e.target.closest('[data-done]');
    if (!cb) return;
    var k = cb.getAttribute('data-done');
    done = done.filter(function (x) { return x !== k; });
    if (cb.checked) done.push(k);
    save(done);
    render();
  });

  render();
})();
