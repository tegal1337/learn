// TegalSec blog — copy kode, label bahasa, pencarian
(function () {
  'use strict';

  // ---- label bahasa + tombol salin di blok kode ----
  document.querySelectorAll('.content pre').forEach(function (pre) {
    var code = pre.querySelector('code');
    var lang = (code && code.getAttribute('data-lang')) || '';
    pre.setAttribute('data-lang', lang ? lang : 'sh');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'code-copy'; b.textContent = 'copy';
    b.addEventListener('click', function () {
      var text = (code || pre).innerText;
      var done = function () { b.textContent = 'tersalin'; setTimeout(function () { b.textContent = 'copy'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done);
    });
    pre.appendChild(b);
  });

  // ---- link eksternal di artikel buka tab baru ----
  document.querySelectorAll('.content a[href^="http"]').forEach(function (a) {
    if (a.hostname !== location.hostname) { a.target = '_blank'; a.rel = 'noopener'; }
  });


  // ---- progress baca & tombol ke atas ----
  var bar = document.querySelector('.read-progress span');
  var top = document.querySelector('.to-top');
  var art = document.querySelector('.content');
  var onScroll = function () {
    var y = window.scrollY;
    if (top) top.classList.toggle('show', y > 700);
    if (bar && art) {
      var r = art.getBoundingClientRect(), start = r.top + y - 80, end = start + r.height - window.innerHeight * .6;
      bar.style.width = Math.max(0, Math.min(1, (y - start) / Math.max(1, end - start))) * 100 + '%';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // ---- widget discord (data live) ----
  var nf = function (n) { return Number(n).toLocaleString('id-ID'); };
  document.querySelectorAll('.w-discord').forEach(function (dc) {
    var k = function (n) { return dc.querySelector('[data-k="' + n + '"]'); };
    fetch('https://discord.com/api/v10/invites/' + dc.dataset.invite + '?with_counts=true')
      .then(function (r) { return r.json(); }).then(function (d) {
        if (d.approximate_member_count) k('members').textContent = nf(d.approximate_member_count);
        if (d.approximate_presence_count) k('online').textContent = nf(d.approximate_presence_count);
        if (d.guild && d.guild.name) k('name').textContent = d.guild.name;
        if (d.guild && d.guild.icon) {
          var ic = dc.querySelector('.w-icon'), im = document.createElement('img');
          im.src = 'https://cdn.discordapp.com/icons/' + d.guild.id + '/' + d.guild.icon + '.png?size=80'; im.alt = '';
          ic.innerHTML = ''; ic.appendChild(im);
        }
      }).catch(function () {});
    var box = k('avatars');
    if (box) fetch('https://discord.com/api/guilds/' + dc.dataset.guild + '/widget.json', { cache: 'no-store' })
      .then(function (r) { return r.json(); }).then(function (w) {
        box.innerHTML = '';
        var ms = (w.members || []), max = +(dc.dataset.max || 10);
        ms.slice(0, max).forEach(function (m) {
          var im = document.createElement('img');
          im.src = m.avatar_url; im.alt = ''; im.title = m.username; im.loading = 'lazy';
          box.appendChild(im);
        });
        if (ms.length > max) { var s = document.createElement('span'); s.className = 'more'; s.textContent = '+' + (ms.length - max); box.appendChild(s); }
      }).catch(function () {});
  });

  // ---- toast kecil ----
  var toast = function (msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1600);
  };
  var copy = function (text, msg) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast(msg || 'tersalin'); });
  };

  // ---- tombol bagikan ----
  document.querySelectorAll('.share-btns').forEach(function (w) {
    var url = w.dataset.url, title = w.dataset.title;
    var c = w.querySelector('.sb-copy');
    if (c) c.addEventListener('click', function () { copy(url, 'link tersalin'); });
    var n = w.querySelector('.sb-native');
    if (n && navigator.share) {
      n.hidden = false;
      n.addEventListener('click', function () { navigator.share({ title: title, url: url }).catch(function () {}); });
    }
  });

  var content = document.querySelector('.content');
  if (content) {
    // ---- anchor heading (salin link ke bagian) ----
    content.querySelectorAll('h2[id], h3[id]').forEach(function (h) {
      var a = document.createElement('a');
      a.className = 'h-anchor'; a.href = '#' + h.id; a.textContent = '#'; a.setAttribute('aria-label', 'Salin link bagian ini');
      a.addEventListener('click', function (e) {
        e.preventDefault(); history.replaceState(null, '', '#' + h.id);
        copy(location.href, 'link bagian tersalin');
      });
      h.appendChild(a);
    });

    // ---- lightbox gambar ----
    var lb = document.createElement('div'); lb.className = 'lightbox'; lb.hidden = true;
    var lbImg = document.createElement('img'); lbImg.alt = ''; lb.appendChild(lbImg);
    document.body.appendChild(lb);
    var close = function () { lb.hidden = true; lbImg.src = ''; };
    lb.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    content.querySelectorAll('img').forEach(function (img) {
      if (img.closest('a') && !/\.(png|jpe?g|gif|webp)$/i.test(img.closest('a').getAttribute('href') || '')) return;
      img.addEventListener('click', function (e) {
        e.preventDefault(); lbImg.src = img.currentSrc || img.src; lb.hidden = false;
      });
    });

    // ---- kutip teks terpilih ----
    var pop = document.createElement('div'); pop.className = 'sel-pop'; pop.hidden = true;
    pop.innerHTML = '<button type="button" data-a="copy">salin</button><button type="button" data-a="x">share ke x</button><button type="button" data-a="wa">whatsapp</button>';
    document.body.appendChild(pop);
    var selText = '';
    document.addEventListener('mouseup', function () {
      setTimeout(function () {
        var sel = window.getSelection(); selText = sel ? sel.toString().trim() : '';
        if (selText.length < 12 || !sel.rangeCount || !content.contains(sel.anchorNode)) { pop.hidden = true; return; }
        var r = sel.getRangeAt(0).getBoundingClientRect();
        pop.hidden = false;
        pop.style.top = (window.scrollY + r.top - pop.offsetHeight - 8) + 'px';
        pop.style.left = Math.max(8, window.scrollX + r.left + r.width / 2 - pop.offsetWidth / 2) + 'px';
      }, 0);
    });
    pop.addEventListener('mousedown', function (e) { e.preventDefault(); });
    pop.addEventListener('click', function (e) {
      var a = e.target.getAttribute('data-a'); if (!a) return;
      var q = '"' + (selText.length > 220 ? selText.slice(0, 217) + '…' : selText) + '"';
      var url = location.href.split('#')[0];
      if (a === 'copy') copy(q + ' — ' + url, 'kutipan tersalin');
      if (a === 'x') window.open('https://x.com/intent/tweet?text=' + encodeURIComponent(q) + '&url=' + encodeURIComponent(url), '_blank', 'noopener');
      if (a === 'wa') window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(q + ' ' + url), '_blank', 'noopener');
      pop.hidden = true;
    });

    // ---- highlight bagian aktif di daftar isi ----
    var tocLinks = document.querySelectorAll('.toc a[href^="#"]');
    if (tocLinks.length && 'IntersectionObserver' in window) {
      var map = {};
      tocLinks.forEach(function (l) { map[decodeURIComponent(l.getAttribute('href').slice(1))] = l; });
      var obs = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && map[e.target.id]) {
            tocLinks.forEach(function (l) { l.classList.remove('active'); });
            map[e.target.id].classList.add('active');
          }
        });
      }, { rootMargin: '-80px 0px -70% 0px' });
      content.querySelectorAll('h2[id], h3[id]').forEach(function (h) { obs.observe(h); });
    }
  }


  // ---- filter halaman materi ----
  var dq = document.getElementById('doc-q');
  if (dq) {
    var type = 'all';
    var apply = function () {
      var v = dq.value.trim().toLowerCase(), shown = 0;
      document.querySelectorAll('.doc-group').forEach(function (g) {
        var n = 0;
        g.querySelectorAll('.doc-row.doc').forEach(function (li) {
          var ok = (type === 'all' || li.dataset.type === type) && (!v || li.dataset.q.indexOf(v) > -1 || g.querySelector('.doc-g').textContent.toLowerCase().indexOf(v) > -1);
          li.hidden = !ok; if (ok) n++;
        });
        g.hidden = !n; shown += n;
      });
      document.getElementById('doc-empty').hidden = shown > 0;
    };
    dq.addEventListener('input', apply);
    document.querySelectorAll('.docs-tools .filter button').forEach(function (b) {
      b.addEventListener('click', function () {
        type = b.dataset.type;
        document.querySelectorAll('.docs-tools .filter button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
  }

  // ---- pencarian ----
  var q = document.getElementById('q');
  var list = document.getElementById('results');
  if (!q || !list) return;
  var stat = document.getElementById('search-stat');
  var data = null;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var mark = function (s, terms) {
    var out = esc(s);
    terms.forEach(function (t) {
      if (!t) return;
      out = out.replace(new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
    });
    return out;
  };
  var run = function () {
    var v = q.value.trim().toLowerCase();
    var url = new URL(location.href);
    if (v) url.searchParams.set('q', v); else url.searchParams.delete('q');
    history.replaceState(null, '', url);
    if (!v) { list.innerHTML = ''; stat.textContent = ''; return; }
    if (!data) { stat.textContent = 'loading...'; return; }
    var terms = v.split(/\s+/);
    var res = [];
    data.forEach(function (p) {
      var title = p.t.toLowerCase(), meta = (p.c.concat(p.g)).join(' ').toLowerCase(), body = (p.s + ' ' + p.x).toLowerCase();
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], s = 0;
        if (title.indexOf(t) > -1) s += 10;
        if (meta.indexOf(t) > -1) s += 5;
        if (body.indexOf(t) > -1) s += 1;
        if (!s) return;
        score += s;
      }
      res.push([score, p]);
    });
    res.sort(function (a, b) { return b[0] - a[0] || (a[1].d < b[1].d ? 1 : -1); });
    stat.textContent = res.length + ' hasil untuk "' + v + '"';
    list.innerHTML = res.slice(0, 50).map(function (r) {
      var p = r[1];
      return '<li><time>' + esc(p.d) + '</time><div><h3><a href="' + esc(p.u) + '">' + mark(p.t, terms) + '</a></h3>' +
        '<p>' + mark(p.s.slice(0, 180), terms) + '</p><div class="meta"><span>' + esc(p.a || '') + '</span>' +
        p.c.map(function (c) { return '<span class="tag">' + esc(c.toLowerCase().replace(/\s+/g, '-')) + '</span>'; }).join('') + '</div></div></li>';
    }).join('');
  };
  fetch(list.getAttribute('data-index')).then(function (r) { return r.json(); }).then(function (d) { data = d; run(); });
  var t0;
  q.addEventListener('input', function () { clearTimeout(t0); t0 = setTimeout(run, 120); });
  var init = new URL(location.href).searchParams.get('q');
  if (init) q.value = init;
})();
