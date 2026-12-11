// TegalSec — script bersama
(function () {
  'use strict';

  // ---- menu mobile ----
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    };
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
  }

  // ---- mode terang / gelap ----
  var root = document.documentElement;
  var toggle = document.querySelector('.theme-toggle');
  var meta = document.querySelector('meta[name="theme-color"]');
  var applyTheme = function (t) {
    root.setAttribute('data-theme', t);
    if (toggle) {
      toggle.querySelector('.lbl').textContent = t;
      toggle.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    }
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0a0c0b' : '#f7f8f7');
  };
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem('ts-theme', next); } catch (e) {}
    });
  }

  // ---- tahun di footer ----
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // ---- tombol salin ----
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var done = function () {
        var old = b.textContent;
        b.textContent = 'tersalin';
        setTimeout(function () { b.textContent = old; }, 1500);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done);
    });
  });

  // ---- form -> buka aplikasi email (tidak ada backend) ----
  document.querySelectorAll('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var to = form.getAttribute('data-mailto');
      var data = new FormData(form);
      var subject = (form.getAttribute('data-subject') || '') + (data.get('subject') || '');
      var lines = [];
      data.forEach(function (v, k) {
        if (k !== 'subject' && k !== 'message' && v) lines.push(k + ': ' + v);
      });
      if (data.get('message')) lines.push('', data.get('message'));
      window.location.href = 'mailto:' + to +
        '?subject=' + encodeURIComponent(subject.trim()) +
        '&body=' + encodeURIComponent(lines.join('\n'));
    });
  });

  // ---- helper ----
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  var stripHTML = function (html) {
    var d = new DOMParser().parseFromString(html || '', 'text/html');
    return (d.body.textContent || '').replace(/\s+/g, ' ').trim();
  };
  var truncate = function (t, n) {
    var w = t.split(' ');
    return w.length <= n ? t : w.slice(0, n).join(' ') + '…';
  };

  // ---- tulisan terbaru dari blog (WordPress REST API) ----
  var blog = document.getElementById('blog-grid');
  if (blog) {
    var perPage = blog.getAttribute('data-count') || 3;
    fetch('https://blog.tegalsec.org/wp-json/wp/v2/posts?per_page=' + perPage + '&_embed=1')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (posts) {
        blog.innerHTML = '';
        posts.slice(0, +perPage).forEach(function (p) {
          var card = el('article', 'card post');
          var media = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0];
          var sizes = (media && media.media_details && media.media_details.sizes) || {};
          var thumb = (sizes.medium_large || sizes.medium || {}).source_url || (media && media.source_url);
          if (thumb) {
            var img = el('img', 'thumb');
            img.src = thumb; img.alt = ''; img.loading = 'lazy';
            card.appendChild(img);
          }
          var date = new Date(p.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
          var inner = el('div', 'inner');
          inner.appendChild(el('div', 'date', date));
          var h = el('h3');
          var a = el('a', null, stripHTML(p.title && p.title.rendered) || 'Tanpa judul');
          a.href = p.link;
          h.appendChild(a);
          inner.appendChild(h);
          inner.appendChild(el('p', 'clamp-3', truncate(stripHTML(p.excerpt && p.excerpt.rendered), 24)));
          card.appendChild(inner);
          blog.appendChild(card);
        });
      })
      .catch(function () {
        blog.innerHTML = '';
        var p = el('p', 'dim', 'error: gagal memuat tulisan. ');
        var a = el('a', null, 'Buka blog langsung →');
        a.href = 'https://blog.tegalsec.org';
        p.appendChild(a);
        blog.appendChild(p);
      });
  }


  // ---- filter topik di halaman event ----
  var filter = document.querySelector('.filter');
  if (filter) {
    var items = document.querySelectorAll('.log > li[data-tags]');
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      var f = b.getAttribute('data-filter');
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      items.forEach(function (li) {
        var tags = li.getAttribute('data-tags').split(' ');
        li.hidden = f !== 'all' && tags.indexOf(f) === -1;
      });
      document.querySelectorAll('.log').forEach(function (ol) {
        var any = ol.querySelector('li:not([hidden])');
        ol.hidden = !any;
        var h = ol.previousElementSibling;
        if (h && h.classList.contains('year')) h.hidden = !any;
      });
    });
  }
})();
