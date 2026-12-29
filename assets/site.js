/* tinhocthaysu.top – khung chung: header, footer, giao diện sáng/tối, mùa lễ hội, tìm kiếm, "tiếp tục học" */
(function () {
  'use strict';
  var D = window.SITE_DATA || {};
  var root = document.documentElement;

  /* ---------- tiện ích ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isExternal(url) { return /^https?:\/\//i.test(url); }
  function linkAttrs(url) {
    return 'href="' + esc(url) + '"' + (isExternal(url) ? ' target="_blank" rel="noopener"' : '');
  }
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(val)); }
    catch (e) { return null; }
  }
  function lessonUrl(grade, n) { return 'tin-' + grade + '-bai-' + n + '-ly-thuyet.html'; }
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  /* ---------- giao diện sáng / tối ---------- */
  var savedTheme = store('theme');
  if (savedTheme === 'dark' || savedTheme === 'light') root.dataset.theme = savedTheme;
  else if (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) root.dataset.theme = 'dark';

  /* ---------- mùa lễ hội: tự bật / tự tắt theo ngày ---------- */
  var TET = new Date(2027, 1, 6);          // Mùng 1 Tết Đinh Mùi: 06/02/2027
  var NEW_YEAR = new Date(2027, 0, 1);
  var SEASON_START = new Date(2026, 11, 20);
  var SEASON_END = new Date(2027, 1, 21);   // hết ngày 20/02/2027 thì tự tắt
  function seasonInfo(now) {
    var q = (location.search.match(/[?&]season=(\w+)/) || [])[1]; // xem thử: ?season=tet | newyear | off
    if (q === 'off') return null;
    var day = 864e5, today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (q === 'newyear' || (!q && today >= SEASON_START && today < NEW_YEAR)) {
      var d1 = Math.round((NEW_YEAR - today) / day);
      return { key: 'newyear', text: '✨ Chào năm 2027 – năm của kỷ nguyên số & AI · còn <b>' + Math.max(d1, 1) + ' ngày</b> nữa' };
    }
    if (q === 'tet' || (!q && today >= NEW_YEAR && today < SEASON_END)) {
      var d2 = Math.round((TET - today) / day);
      var msg = d2 > 0
        ? '🧧 Chúc mừng năm mới 2027 · còn <b>' + d2 + ' ngày</b> nữa là Tết Đinh Mùi'
        : '🌸 Chúc mừng năm mới Xuân Đinh Mùi 2027 – Vạn sự như ý, học tập tấn tới!';
      return { key: 'tet', text: msg };
    }
    return null;
  }
  var season = seasonInfo(new Date());
  if (season) root.dataset.season = season.key;

  /* ---------- header & footer dùng chung ---------- */
  var NAV = [
    ['hoc', 'Học Tin THPT', 'hoc-tin-thpt.html'],
    ['luyen-tap', 'Luyện tập', 'luyen-tap.html'],
    ['goc', 'Góc Tin học', 'goc-tin-hoc.html'],
    ['ho-tro', 'Hỗ trợ công nghệ', 'ho-tro-cong-nghe.html'],
    ['lien-he', 'Liên hệ', '#lien-he']
  ];
  function renderHeader() {
    var el = document.querySelector('[data-site-header]');
    if (!el) return;
    var page = document.body.dataset.page || '';
    var links = NAV.map(function (n) {
      return '<li><a href="' + n[2] + '"' + (n[0] === page ? ' aria-current="page"' : '') + '>' + n[1] + '</a></li>';
    }).join('');
    el.outerHTML =
      (season ? '<div class="season-bar" role="note">' + season.text + '</div>' : '') +
      '<header class="site-header"><nav class="container nav" aria-label="Điều hướng chính">' +
      '<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">TS</span>' +
      '<span>Tin học thầy Sự<small>Học Tin THPT · Kỷ nguyên số & AI</small></span></a>' +
      '<ul class="nav-links" id="nav-links">' + links + '</ul>' +
      '<button class="icon-btn menu-btn" type="button" aria-controls="nav-links" aria-expanded="false" aria-label="Mở menu">☰</button>' +
      '<button class="icon-btn theme-btn" type="button" aria-label="Đổi giao diện sáng/tối" title="Sáng / tối">◐</button>' +
      '</nav></header>';
    var menuBtn = document.querySelector('.menu-btn'), list = document.getElementById('nav-links');
    menuBtn.addEventListener('click', function () {
      var open = list.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '✕' : '☰';
    });
    list.addEventListener('click', function (e) { if (e.target.closest('a')) { list.classList.remove('open'); menuBtn.textContent = '☰'; menuBtn.setAttribute('aria-expanded', 'false'); } });
    document.querySelector('.theme-btn').addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next; store('theme', next);
    });
  }
  function renderFooter() {
    var el = document.querySelector('[data-site-footer]');
    if (!el) return;
    var c = D.contact || {};
    el.outerHTML =
      '<footer class="site-footer" id="lien-he"><div class="container"><div class="footer-grid">' +
      '<div><h4>Tin học thầy Sự</h4><p>Kiến thức Tin học THPT cô đọng theo SGK, luyện tập có chấm điểm, và những kỹ năng số cần thiết cho kỷ nguyên AI.</p></div>' +
      '<div><h4>Liên hệ</h4><ul>' +
      '<li>' + esc(c.name) + ' – ' + esc(c.role) + '</li>' +
      '<li>Zalo: <a href="https://zalo.me/' + esc(c.zalo) + '" target="_blank" rel="noopener">' + esc(c.phone) + '</a></li>' +
      '<li>Email: <a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></li>' +
      '<li><a href="' + esc(c.facebook) + '" target="_blank" rel="noopener">Facebook</a></li>' +
      '</ul></div>' +
      '<div><h4>Khám phá</h4><ul>' +
      NAV.slice(0, 4).map(function (n) { return '<li><a href="' + n[2] + '">' + n[1] + '</a></li>'; }).join('') +
      '</ul></div></div>' +
      '<div class="copy"><span>© 2024–2027 Tin học thầy Sự · tinhocthaysu.top</span>' +
      '<span>Nội dung video do AI hỗ trợ tạo đều được thầy kiểm duyệt trước khi đăng.</span></div>' +
      '</div></footer>';
  }

  /* ---------- chỉ mục tìm kiếm ---------- */
  function buildIndex() {
    var idx = [];
    Object.keys(D.grades || {}).forEach(function (g) {
      (D.grades[g].terms || []).forEach(function (t) {
        t.lessons.forEach(function (l) {
          idx.push({ tag: 'Tin ' + g, title: 'Bài ' + l.n + '. ' + l.title, url: lessonUrl(g, l.n), grade: g, n: l.n });
        });
      });
    });
    (D.reviews || []).forEach(function (r) {
      r.links.forEach(function (k) { idx.push({ tag: 'Ôn tập ' + r.grade, title: r.name + ' – ' + k[0], url: k[1] }); });
    });
    (D.articles || []).forEach(function (a) { idx.push({ tag: 'Góc Tin', title: a.title, url: a.url }); });
    idx.forEach(function (i) { i.key = norm(i.tag + ' ' + i.title); });
    return idx;
  }
  function setupSearch() {
    var boxes = document.querySelectorAll('[data-search]');
    if (!boxes.length) return;
    var idx = buildIndex();
    boxes.forEach(function (box) {
      var input = box.querySelector('input'), out = box.querySelector('.search-results'), active = -1;
      function close() { out.hidden = true; active = -1; }
      function render() {
        var q = norm(input.value.trim());
        if (!q) return close();
        var words = q.split(/\s+/);
        var hits = idx.filter(function (i) { return words.every(function (w) { return i.key.indexOf(w) > -1; }); }).slice(0, 8);
        out.innerHTML = hits.length
          ? hits.map(function (h) {
            return '<li><a ' + linkAttrs(h.url) + (h.grade ? ' data-track="' + h.grade + ':' + h.n + '"' : '') + '><span class="tag">' + esc(h.tag) + '</span><span>' + esc(h.title) + '</span></a></li>';
          }).join('')
          : '<li class="empty">Chưa có bài phù hợp. Thử từ khóa khác, ví dụ: "SQL", "mạng", "CSS".</li>';
        out.hidden = false; active = -1;
      }
      input.addEventListener('input', render);
      input.addEventListener('keydown', function (e) {
        var items = out.querySelectorAll('a');
        if (e.key === 'Escape') return close();
        if (!items.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          items.forEach(function (a, i) { a.classList.toggle('active', i === active); });
        } else if (e.key === 'Enter') {
          e.preventDefault(); (items[Math.max(active, 0)]).click();
        }
      });
      document.addEventListener('click', function (e) { if (!box.contains(e.target)) close(); });
    });
  }

  /* ---------- "tiếp tục bài đang học" ---------- */
  function findLesson(grade, n) {
    var g = (D.grades || {})[grade]; if (!g) return null;
    for (var i = 0; i < g.terms.length; i++) for (var j = 0; j < g.terms[i].lessons.length; j++) {
      if (g.terms[i].lessons[j].n === n) return g.terms[i].lessons[j];
    }
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-track]');
    if (!a) return;
    var p = a.dataset.track.split(':'), g = p[0], n = +p[1];
    store('lastLesson', { g: g, n: n, t: Date.now() });
    var done = store('visited') || {}; done[g + ':' + n] = 1; store('visited', done);
  });
  function renderContinue() {
    var el = document.querySelector('[data-continue]');
    if (!el) return;
    var last = store('lastLesson');
    if (!last) return;
    var l = findLesson(last.g, last.n);
    if (!l) return;
    el.innerHTML = '▶ Tiếp tục: <a href="' + lessonUrl(last.g, last.n) + '" data-track="' + last.g + ':' + last.n + '">Tin ' + esc(last.g) + ' · Bài ' + l.n + '. ' + esc(l.title) + '</a>';
    el.hidden = false;
  }

  /* ---------- các khối nội dung dựng từ dữ liệu ---------- */
  function countAll() {
    var lessons = 0, quizzes = 0;
    Object.keys(D.grades || {}).forEach(function (g) {
      (D.grades[g].terms || []).forEach(function (t) {
        lessons += t.lessons.length;
        t.lessons.forEach(function (l) { if (l.quiz) quizzes++; });
      });
    });
    return { lessons: lessons, quizzes: quizzes, reviews: (D.reviews || []).length, articles: (D.articles || []).length };
  }
  function gradeCount(g) {
    return (D.grades[g].terms || []).reduce(function (s, t) { return s + t.lessons.length; }, 0);
  }

  var renderers = {
    'stats': function (el) {
      var c = countAll();
      el.innerHTML = [
        [c.lessons, 'bài lý thuyết trọng tâm'], [c.quizzes, 'bài trắc nghiệm củng cố'],
        [c.reviews, 'bộ ôn tập kiểm tra'], [c.articles, 'hướng dẫn & công cụ']
      ].map(function (s) { return '<div class="stat"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join('');
    },
    'grade-buttons': function (el) {
      el.innerHTML = ['10', '11', '12'].map(function (g) {
        var G = D.grades[g];
        if (G.status === 'soon') return '<a class="grade-btn soon" href="hoc-tin-thpt.html#lop-' + g + '">' + G.label + '<small>Sắp ra mắt</small></a>';
        return '<a class="grade-btn" href="hoc-tin-thpt.html#lop-' + g + '">' + G.label + '<small>' + gradeCount(g) + ' bài học</small></a>';
      }).join('');
    },
    'grade-cards': function (el) {
      el.innerHTML = ['10', '11', '12'].map(function (g) {
        var G = D.grades[g];
        if (G.status === 'soon') {
          return '<a class="card grade-card" href="hoc-tin-thpt.html#lop-' + g + '"><span class="num">' + g + '</span>' +
            '<span class="pill gray">Sắp ra mắt</span><h3 style="margin-top:12px">Tin học ' + g + '</h3><p>' + esc(G.note) + '</p></a>';
        }
        var terms = G.terms.map(function (t) { return t.name + ': ' + t.lessons.length + ' bài'; }).join(' · ');
        return '<a class="card grade-card" href="hoc-tin-thpt.html#lop-' + g + '"><span class="num">' + g + '</span>' +
          '<span class="pill green">' + gradeCount(g) + ' bài học</span><h3 style="margin-top:12px">Tin học ' + g + '</h3>' +
          '<p>' + terms + '</p><div class="meta">Vào học →</div></a>';
      }).join('');
    },
    'current-reviews': function (el) {
      var list = (D.reviews || []).filter(function (r) { return r.current; });
      el.innerHTML = list.map(reviewCard).join('');
    },
    'reviews': function (el) {
      var g = el.dataset.grade;
      var list = (D.reviews || []).filter(function (r) { return !g || r.grade === g; });
      el.innerHTML = list.length ? list.map(reviewCard).join('') : '<p class="notice">Chưa có bộ ôn tập.</p>';
    },
    'quizzes': function (el) {
      var g = el.dataset.grade, items = [];
      (D.grades[g].terms || []).forEach(function (t) { t.lessons.forEach(function (l) { if (l.quiz) items.push(l); }); });
      el.innerHTML = items.length
        ? '<ul class="link-list">' + items.map(function (l) {
          return '<li><a href="' + esc(l.quiz) + '">Bài ' + l.n + '. ' + esc(l.title) + '</a></li>';
        }).join('') + '</ul>'
        : '<p class="notice">Chưa có bài trắc nghiệm.</p>';
    },
    'lessons': function (el) {
      var g = el.dataset.grade, G = D.grades[g], visited = store('visited') || {};
      if (G.status === 'soon') { el.innerHTML = '<div class="notice">🛠️ ' + esc(G.note) + '</div>'; return; }
      el.innerHTML = G.terms.map(function (t) {
        return '<div class="term"><h3>' + esc(t.name) + ' <span class="pill gray">' + t.lessons.length + ' bài</span></h3><ul class="lesson-list">' +
          t.lessons.map(function (l) {
            var url = lessonUrl(g, l.n), tr = ' data-track="' + g + ':' + l.n + '"';
            var acts = '<a href="' + url + '"' + tr + '>📘 Lý thuyết</a>';
            if (l.quiz) acts += '<a href="' + esc(l.quiz) + '"' + tr + '>⚡ Trắc nghiệm</a>';
            (l.extra || []).forEach(function (x) { acts += '<a ' + linkAttrs(x[1]) + '>🧪 ' + esc(x[0]) + '</a>'; });
            return '<li class="lesson' + (visited[g + ':' + l.n] ? ' done' : '') + '"><span class="no">' + l.n + '</span><div class="body">' +
              '<a class="title" href="' + url + '"' + tr + '>' + esc(l.title) + '</a><div class="acts">' + acts + '</div></div></li>';
          }).join('') + '</ul></div>';
      }).join('');
    },
    'experience': function (el) {
      el.innerHTML = '<ul class="link-list">' + (D.experience || []).map(function (x) {
        return '<li><a href="' + esc(x[1]) + '">' + esc(x[0]) + '</a></li>';
      }).join('') + '</ul>';
    },
    'articles': function (el) {
      var limit = +el.dataset.limit || 99, filter = el.dataset.filter;
      var list = (D.articles || []).filter(function (a) { return !filter || a.tag === filter; }).slice(0, limit);
      el.innerHTML = list.map(function (a) {
        return '<a class="card" ' + linkAttrs(a.url) + '><span class="pill">' + esc((D.tags || {})[a.tag] || a.tag) + '</span>' +
          '<h3 style="margin-top:12px">' + esc(a.title) + '</h3><p>' + esc(a.desc) + '</p><div class="meta">Đọc hướng dẫn →</div></a>';
      }).join('');
    },
    'article-filters': function (el) {
      var used = {}; (D.articles || []).forEach(function (a) { used[a.tag] = 1; });
      var target = document.querySelector('[data-render="articles"]');
      var tags = [['', 'Tất cả']].concat(Object.keys(used).map(function (t) { return [t, D.tags[t] || t]; }));
      el.innerHTML = tags.map(function (t, i) {
        return '<button class="tab" type="button" data-tag="' + t[0] + '" aria-selected="' + (i === 0) + '">' + esc(t[1]) + '</button>';
      }).join('');
      el.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        el.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
        target.dataset.filter = b.dataset.tag; renderers.articles(target);
      });
    }
  };
  function reviewCard(r) {
    return '<div class="card review-card"><h3><span class="pill">Tin ' + esc(r.grade) + '</span>' + esc(r.name) +
      (r.current ? ' <span class="pill green">Đang mở</span>' : '') + '</h3><ul class="link-list">' +
      r.links.map(function (k) { return '<li><a ' + linkAttrs(k[1]) + '>' + esc(k[0]) + '</a></li>'; }).join('') + '</ul></div>';
  }

  /* ---------- tab lớp (trang Học Tin THPT / Luyện tập) ---------- */
  function setupGradeTabs() {
    var tabs = document.querySelector('[data-grade-tabs]');
    if (!tabs) return;
    var panels = document.querySelectorAll('[data-grade-panel]');
    function show(g, push) {
      tabs.querySelectorAll('[data-g]').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.g === g)); });
      panels.forEach(function (p) { p.hidden = p.dataset.gradePanel !== g; });
      if (push) history.replaceState(null, '', '#lop-' + g);
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) show(b.dataset.g, true); });
    var m = location.hash.match(/lop-(10|11|12)/);
    show(m ? m[1] : tabs.dataset.default || '11', false);
  }

  function blossoms() {
    var el = document.querySelector('.blossoms');
    if (!el || root.dataset.season !== 'tet') return;
    var html = '';
    for (var i = 0; i < 14; i++) {
      html += '<span style="left:' + (Math.random() * 100).toFixed(1) + '%;animation-duration:' + (9 + Math.random() * 9).toFixed(1) +
        's;animation-delay:-' + (Math.random() * 12).toFixed(1) + 's">' + (i % 3 ? '🌸' : '✿') + '</span>';
    }
    el.innerHTML = html;
  }

  function init() {
    renderHeader();
    renderFooter();
    document.querySelectorAll('[data-render]').forEach(function (el) {
      var fn = renderers[el.dataset.render]; if (fn) fn(el);
    });
    setupSearch();
    setupGradeTabs();
    renderContinue();
    blossoms();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
