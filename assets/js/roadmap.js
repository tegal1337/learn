/* TegalSec Learn — roadmap interaktif. Status disimpan di localStorage (per browser). */
(function () {
  var TKEY = 'ts-learn-topics', DKEY = 'ts-learn-done';
  var read = function (k, def) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? def : v; } catch (e) { return def; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var topics = read(TKEY, {});
  if (typeof topics !== 'object' || Array.isArray(topics)) topics = {};
  var done = read(DKEY, []);
  if (!Array.isArray(done)) done = [];

  /* status node: tahap memakai daftar "done" yang sama dengan tampilan daftar */
  var getStatus = function (key, isStage) {
    if (isStage && done.indexOf(key) !== -1) return 'done';
    return topics[key] || '';
  };
  var setStatus = function (key, isStage, st) {
    if (isStage) {
      done = done.filter(function (x) { return x !== key; });
      if (st === 'done') done.push(key);
      write(DKEY, done);
    }
    if (st && !(isStage && st === 'done')) topics[key] = st; else delete topics[key];
    write(TKEY, topics);
  };

  /* ---------- halaman daftar roadmap: persentase per kartu ---------- */
  document.querySelectorAll('[data-rm-card]').forEach(function (card) {
    var slug = card.getAttribute('data-rm-card') + '/', total = +card.getAttribute('data-rm-total');
    var n = Object.keys(topics).filter(function (k) { return k.indexOf(slug) === 0 && k.split('/').length === 3 && (topics[k] === 'done' || topics[k] === 'skip'); }).length;
    var pct = total ? Math.round(Math.min(n, total) / total * 100) : 0;
    card.querySelector('.bar i').style.width = pct + '%';
    card.querySelector('.txt').textContent = pct + '%';
  });

  var canvas = document.querySelector('.rm-canvas');
  if (!canvas) return;
  var data = JSON.parse(document.getElementById('rm-data').textContent);
  var svg = canvas.querySelector('.rm-lines');
  var drawer = document.querySelector('.rm-drawer'), body = drawer.querySelector('.rm-drawer-body'), scrim = document.querySelector('.rm-scrim');
  var label = { docs: 'dokumentasi', video: 'video', tool: 'tools', book: 'buku', course: 'materi', lab: 'lab', ref: 'riset' };

  /* ---------- garis penghubung ---------- */
  var draw = function () {
    var cr = canvas.getBoundingClientRect();
    svg.setAttribute('width', cr.width); svg.setAttribute('height', cr.height);
    var paths = [];
    var box = function (el) { var r = el.getBoundingClientRect(); return { l: r.left - cr.left, r: r.right - cr.left, t: r.top - cr.top, b: r.bottom - cr.top, cx: (r.left + r.right) / 2 - cr.left, cy: (r.top + r.bottom) / 2 - cr.top }; };
    var narrow = window.innerWidth <= 760;
    var spine = [canvas.querySelector('.rm-start')].concat([].slice.call(canvas.querySelectorAll('.rm-stage')), [canvas.querySelector('.rm-end')]);
    for (var i = 0; i < spine.length - 1; i++) {
      var a = box(spine[i]), b = box(spine[i + 1]);
      paths.push('<path class="spine" d="M' + a.cx + ' ' + a.b + ' L' + b.cx + ' ' + b.t + '"/>');
    }
    if (!narrow) {
      canvas.querySelectorAll('.rm-row').forEach(function (row) {
        var s = box(row.querySelector('.rm-stage'));
        row.querySelectorAll('.rm-topic').forEach(function (tp) {
          var t = box(tp), left = t.cx < s.cx;
          var x1 = left ? t.r : t.l, x2 = left ? s.l : s.r, y1 = t.cy, y2 = s.cy, mx = (x1 + x2) / 2;
          paths.push('<path class="branch" d="M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2 + '"/>');
        });
      });
    }
    svg.innerHTML = paths.join('');
    if (!drawn && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      drawn = true;
      svg.querySelectorAll('path').forEach(function (p, i) {
        var len = p.getTotalLength();
        p.style.strokeDasharray = p.classList.contains('spine') ? len : '5 5';
        if (p.classList.contains('spine')) {
          p.style.strokeDashoffset = len;
          p.getBoundingClientRect();
          p.style.transition = 'stroke-dashoffset ' + (0.5 + Math.min(len / 900, 0.8)) + 's ease ' + (i * 0.12) + 's';
          p.style.strokeDashoffset = '0';
        } else {
          p.style.opacity = '0'; p.style.transition = 'opacity .5s ease ' + (0.4 + i * 0.03) + 's';
          p.getBoundingClientRect(); p.style.opacity = '';
        }
      });
    }
  };
  var drawn = false;

  /* ---------- render status & progres ---------- */
  var nodes = canvas.querySelectorAll('[data-node]');
  var render = function () {
    nodes.forEach(function (n) {
      var st = getStatus(n.getAttribute('data-node'), n.classList.contains('rm-stage'));
      n.classList.remove('st-done', 'st-doing', 'st-skip');
      if (st) n.classList.add('st-' + st);
    });
    var tps = canvas.querySelectorAll('.rm-topic'), ok = 0;
    tps.forEach(function (t) { if (t.classList.contains('st-done') || t.classList.contains('st-skip')) ok++; });
    var prog = document.querySelector('.rm-prog');
    if (prog) {
      prog.querySelector('.bar i').style.width = (tps.length ? Math.round(ok / tps.length * 100) : 0) + '%';
      prog.querySelector('.txt').textContent = ok + '/' + tps.length + ' topik';
    }
  };

  /* ---------- drawer ---------- */
  var current = null;
  var statusButtons = function (key, isStage) {
    var st = getStatus(key, isStage);
    return '<div class="rm-status" data-key="' + esc(key) + '" data-isstage="' + (isStage ? 1 : 0) + '">' +
      [['done', 'selesai'], ['doing', 'sedang dipelajari'], ['skip', 'lewati'], ['', 'reset']].map(function (o) {
        return '<button type="button" data-st="' + o[0] + '" class="' + (st === o[0] && o[0] ? 'on st-' + o[0] : '') + '">' + o[1] + '</button>';
      }).join('') + '</div>';
  };
  var resList = function (s) {
    var h = '<h4>resource</h4><ul class="rm-res">' + s.resources.map(function (r) {
      return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener"><small>' + esc(label[r.type] || 'riset') + '</small>' + esc(r.name) + ' ↗</a><span>' + esc(r.note) + '</span></li>';
    }).join('') + '</ul>';
    h += '<h4>latihan</h4><ul class="rm-res rm-lab">' + s.practice.map(function (r) {
      return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.name) + ' ↗</a></li>';
    }).join('') + '</ul>';
    if (s.blog && s.blog.length) {
      h += '<h4>dari blog tegalsec</h4><ul class="rm-res rm-lab">' + s.blog.map(function (b) {
        return '<li><a href="' + esc(data.blog) + '/' + esc(b) + '/">' + esc((data.titles || {})[b] || b) + '</a></li>';
      }).join('') + '</ul>';
    }
    return h;
  };
  var open = function (node) {
    var si = +node.getAttribute('data-stage'), s = data.stages[si], isStage = node.classList.contains('rm-stage');
    var key = node.getAttribute('data-node'), h = '';
    if (isStage) {
      h += '<small class="rm-kicker">tahap ' + (si + 1) + '</small><h3>' + esc(s.title) + '</h3><p>' + esc(s.goal) + '</p>' + statusButtons(key, true);
      h += '<h4>topik</h4><ul class="rm-tlist">' + s.topics.map(function (tp, j) {
        var tk = data.slug + '/' + s.id + '/' + j, st = getStatus(tk, false);
        return '<li class="' + (st ? 'st-' + st : '') + '"><button type="button" data-open="' + esc(tk) + '">' + esc(tp) + '</button></li>';
      }).join('') + '</ul>';
      h += resList(s);
      h += '<h4>checkpoint</h4><ul class="rm-check">' + s.checkpoint.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
    } else {
      var j = +node.getAttribute('data-topic');
      h += '<small class="rm-kicker">topik · tahap ' + (si + 1) + '</small><h3>' + esc(s.topics[j]) + '</h3>';
      h += '<p>Bagian dari tahap <button type="button" class="rm-linkbtn" data-open="' + esc(data.slug + '/' + s.id) + '">' + esc(s.title) + '</button>. Pelajari lewat resource di bawah, lalu tandai statusnya.</p>' + statusButtons(key, false);
      h += resList(s);
    }
    body.innerHTML = h;
    current = node;
    nodes.forEach(function (n) { n.classList.toggle('is-open', n === node); });
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); scrim.hidden = false;
    drawer.querySelector('.rm-close').focus({ preventScroll: true });
  };
  var close = function () {
    drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); scrim.hidden = true;
    nodes.forEach(function (n) { n.classList.remove('is-open'); });
    if (current) current.focus({ preventScroll: true });
  };

  canvas.addEventListener('click', function (e) {
    var n = e.target.closest('[data-node]');
    if (n) open(n);
  });
  canvas.addEventListener('contextmenu', function (e) {
    var n = e.target.closest('[data-node]');
    if (!n) return;
    e.preventDefault();
    var key = n.getAttribute('data-node'), isStage = n.classList.contains('rm-stage');
    setStatus(key, isStage, getStatus(key, isStage) === 'done' ? '' : 'done');
    render();
  });
  drawer.addEventListener('click', function (e) {
    var b = e.target.closest('[data-st]');
    if (b) {
      var wrap = b.closest('.rm-status');
      setStatus(wrap.getAttribute('data-key'), wrap.getAttribute('data-isstage') === '1', b.getAttribute('data-st'));
      render(); if (current) open(current);
      return;
    }
    var o = e.target.closest('[data-open]');
    if (o) { var target = canvas.querySelector('[data-node="' + o.getAttribute('data-open') + '"]'); if (target) open(target); }
  });
  drawer.querySelector('.rm-close').addEventListener('click', close);
  scrim.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) close(); });

  var reset = document.querySelector('[data-rm-reset]');
  if (reset) reset.addEventListener('click', function () {
    if (!reset.dataset.armed) { reset.dataset.armed = '1'; reset.textContent = 'yakin? klik lagi'; setTimeout(function () { delete reset.dataset.armed; reset.textContent = 'reset progres'; }, 3000); return; }
    delete reset.dataset.armed; reset.textContent = 'reset progres';
    var p = data.slug + '/';
    Object.keys(topics).forEach(function (k) { if (k.indexOf(p) === 0) delete topics[k]; });
    done = done.filter(function (k) { return k.indexOf(p) !== 0; });
    write(TKEY, topics); write(DKEY, done); render();
  });

  render(); draw();
  window.addEventListener('resize', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  window.addEventListener('load', draw);
})();
