/* Trang ôn tập: bấm chọn là biết đúng/sai, hiện giải thích ngay. Dữ liệu: window.ON_TAP */
(function () {
  'use strict';
  var D = window.ON_TAP, app = document.getElementById('on-tap-app');
  if (!D || !app) return;

  var KEY = 'ontap:' + D.id;
  var store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  // báo cho chuyen-can.js (nếu có) mỗi lần trả lời / làm lại
  function emit(name, detail) { try { document.dispatchEvent(new CustomEvent('ontap:' + name, { detail: detail })); } catch (e) {} }
  window.ON_TAP_STORE = store;

  var state = { part: (location.hash.match(/^#(p\d)/) || [])[1] || D.parts[0].id, filter: 'all' };
  var LV = { 'Biết': 'Nhận biết', 'Hiểu': 'Thông hiểu', 'Vận dụng': 'Vận dụng' };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function text(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function pre(code) { var p = el('pre', 'ot-code'); p.textContent = code; return p; }

  function blocks(list, into) {
    var ul = null;
    list.forEach(function (b) {
      if (b.t === 'li') {
        if (!ul) { ul = el('ul', 'ot-list'); into.appendChild(ul); }
        ul.appendChild(el('li', '', b.h));
        return;
      }
      ul = null;
      if (b.t === 'code') into.appendChild(pre(b.s));
      else if (b.t === 'h4') into.appendChild(el('p', 'ot-sub', b.h));
      else into.appendChild(el('p', '', b.h));
    });
  }

  // "B9 – Vận dụng" -> "Bài 9 · Vận dụng"
  function tags(meta) {
    var out = [];
    if (meta.muc) out.push(meta.muc);
    if (meta.level) {
      var m = meta.level.match(/^B(\d+)\s*–\s*(.+)$/);
      if (m) { out.push('Bài ' + m[1]); out.push(LV[m[2]] || m[2]); } else out.push(meta.level);
    }
    if (meta.points) out.push(meta.points);
    return out;
  }

  // ---------- thống kê ----------
  function partStats(p) {
    var done = 0, right = 0, total = 0;
    p.groups.forEach(function (g) {
      g.items.forEach(function (q) {
        var id = p.id + '-' + q.n;
        if (p.type === 'mcq') {
          total++;
          if (store[id]) { done++; if (store[id] === q.ans) right++; }
        } else if (p.type === 'tf') {
          q.items.forEach(function (it) {
            total++;
            var v = store[id + it.k];
            if (v != null) { done++; if (v === it.ans) right++; }
          });
        } else {
          total++;
          if (store[id]) done++;
        }
      });
    });
    return { done: done, right: right, total: total };
  }
  function qStatus(p, q) {
    var id = p.id + '-' + q.n;
    if (p.type === 'mcq') return !store[id] ? 'todo' : (store[id] === q.ans ? 'ok' : 'bad');
    if (p.type === 'tf') {
      var st = 'ok';
      for (var i = 0; i < q.items.length; i++) {
        var v = store[id + q.items[i].k];
        if (v == null) { if (st === 'ok') st = 'todo'; } else if (v !== q.items[i].ans) return 'bad';
      }
      return st;
    }
    return store[id] ? 'ok' : 'todo';
  }

  // ---------- khung trang ----------
  var head = el('div', 'ot-top');
  if (D.info.length || D.summary.length) {
    var intro = el('div', 'ot-intro');
    if (D.info.length) {
      var d1 = el('details', 'ot-details');
      d1.appendChild(el('summary', '', '📋 Thông tin bài kiểm tra'));
      var ul = el('ul', 'ot-list'); D.info.forEach(function (s) { ul.appendChild(el('li', '', s)); });
      d1.appendChild(ul); intro.appendChild(d1);
    }
    if (D.summary.length) {
      var d2 = el('details', 'ot-details');
      d2.appendChild(el('summary', '', '🎯 Nội dung trọng tâm cần ôn (' + D.summary.length + ' bài)'));
      var dl = el('div', 'ot-summary');
      D.summary.forEach(function (s) { dl.appendChild(el('p', '', '<b>' + s.h + ':</b> ' + s.text)); });
      d2.appendChild(dl); intro.appendChild(d2);
    }
    head.appendChild(intro);
  }

  var bar = el('div', 'ot-bar');
  var tabs = el('div', 'tabs ot-tabs'); tabs.setAttribute('role', 'tablist');
  var tools = el('div', 'ot-tools');
  var jump = el('select', 'ot-jump'); jump.setAttribute('aria-label', 'Đi tới nhóm câu hỏi');
  var filters = el('div', 'ot-filters');
  [['all', 'Tất cả'], ['todo', 'Chưa làm'], ['bad', 'Làm sai']].forEach(function (f) {
    var b = el('button', 'ot-chip', f[1]); b.type = 'button'; b.dataset.f = f[0];
    b.addEventListener('click', function () { state.filter = f[0]; render(); });
    filters.appendChild(b);
  });
  var reset = el('button', 'ot-chip ot-reset', '↺ Làm lại phần này'); reset.type = 'button';
  reset.addEventListener('click', function () {
    var p = curPart();
    if (!confirm('Xoá toàn bộ câu trả lời của ' + p.title + ' để làm lại từ đầu?')) return;
    Object.keys(store).forEach(function (k) { if (k.indexOf(p.id + '-') === 0) delete store[k]; });
    save(); render();
    if (p.type !== 'essay') emit('reset', { p: p.id });
  });
  tools.appendChild(filters); tools.appendChild(jump); tools.appendChild(reset);
  var prog = el('div', 'ot-progress');
  bar.appendChild(tabs); bar.appendChild(prog);

  // thanh tiến độ phải là con trực tiếp của app để "dính" suốt trang
  var list = el('div', 'ot-listing');
  app.appendChild(head); app.appendChild(el('div', 'cc-mount')); app.appendChild(bar); app.appendChild(tools); app.appendChild(list);

  D.parts.forEach(function (p) {
    var b = el('button', 'tab'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.p = p.id;
    b.addEventListener('click', function () {
      state.part = p.id; state.filter = 'all';
      history.replaceState(null, '', '#' + p.id); render();
      if (tools.getBoundingClientRect().top < 160) tools.scrollIntoView({ block: 'start' });
    });
    tabs.appendChild(b);
  });
  jump.addEventListener('change', function () {
    var t = document.getElementById(jump.value);
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    jump.selectedIndex = 0;
  });

  function curPart() { return D.parts.filter(function (p) { return p.id === state.part; })[0] || D.parts[0]; }
  function unit(p) { return p.type === 'tf' ? 'ý' : 'câu'; }

  function updateProgress() {
    var p = curPart(), s = partStats(p);
    var pct = s.total ? Math.round(s.done / s.total * 100) : 0;
    var html = '<div class="ot-meter"><span style="width:' + pct + '%"></span></div><div class="ot-ptext">';
    if (p.type === 'essay') html += 'Đã xem hướng dẫn <b>' + s.done + '/' + s.total + '</b> câu';
    else {
      html += 'Đã làm <b>' + s.done + '/' + s.total + '</b> ' + unit(p) + ' · Đúng <b class="ok">' + s.right + '</b>';
      if (s.done - s.right) html += ' · Sai <b class="bad">' + (s.done - s.right) + '</b>';
      if (s.done === s.total && s.total) html += ' · 🎉 Hoàn thành: <b>' + Math.round(s.right / s.total * 100) + '%</b> đúng';
    }
    prog.innerHTML = html + '</div>';
    Array.prototype.forEach.call(tabs.children, function (b) {
      var q = D.parts.filter(function (x) { return x.id === b.dataset.p; })[0], st = partStats(q);
      b.setAttribute('aria-selected', String(q.id === p.id));
      b.innerHTML = q.title + ' <small>' + st.done + '/' + st.total + '</small>';
      b.title = q.subtitle;
    });
  }

  // ---------- câu hỏi ----------
  function card(p, q) {
    var id = p.id + '-' + q.n;
    var c = el('article', 'ot-q'); c.id = 'q-' + id; c.dataset.st = qStatus(p, q);
    var h = el('header', 'ot-qhead');
    h.appendChild(el('span', 'ot-qno', 'Câu ' + q.n));
    tags(q.meta).forEach(function (t) { h.appendChild(el('span', 'ot-tag', text(t))); });
    c.appendChild(h);
    if (q.meta.yccd) c.appendChild(el('p', 'ot-yccd', 'YCCĐ: ' + text(q.meta.yccd)));
    var stem = el('div', 'ot-stem'); blocks(q.stem, stem); c.appendChild(stem);
    if (p.type === 'mcq') mcq(p, q, c, id);
    else if (p.type === 'tf') tf(p, q, c, id);
    else essay(p, q, c, id);
    return c;
  }

  function feedback(ok, title, exp) {
    var f = el('div', 'ot-fb ' + (ok ? 'ok' : 'bad'));
    f.innerHTML = '<b>' + title + '</b>' + (exp ? '<div>' + exp + '</div>' : '');
    return f;
  }

  function mcq(p, q, c, id) {
    var wrap = el('div', 'ot-opts');
    var hasCode = q.options.some(function (o) { return o.code; });
    var long = hasCode || q.options.some(function (o) { return (o.h || '').replace(/<[^>]+>/g, '').length > 38; });
    if (!long) wrap.classList.add('short');
    var fbBox = el('div');
    q.options.forEach(function (o) {
      var b = el('button', 'ot-opt'); b.type = 'button'; b.dataset.k = o.k;
      b.appendChild(el('span', 'ot-key', o.k));
      var body = el('span', 'ot-otext', o.h || '');
      if (o.code) body.appendChild(pre(o.code));
      b.appendChild(body);
      b.addEventListener('click', function () {
        if (store[id]) return;
        store[id] = o.k; save(); paint(); afterAnswer(p, q, c);
        emit('answer', { u: id, a: o.k });
      });
      wrap.appendChild(b);
    });
    function paint() {
      var a = store[id];
      Array.prototype.forEach.call(wrap.children, function (b) {
        b.disabled = !!a;
        b.classList.toggle('right', !!a && b.dataset.k === q.ans);
        b.classList.toggle('wrong', !!a && b.dataset.k === a && a !== q.ans);
      });
      fbBox.innerHTML = '';
      if (a) fbBox.appendChild(feedback(a === q.ans, a === q.ans ? '✓ Chính xác!' : '✗ Chưa đúng – đáp án đúng là ' + q.ans + '.', q.exp));
    }
    c.appendChild(wrap); c.appendChild(fbBox); paint();
  }

  function tf(p, q, c, id) {
    var tbl = el('div', 'ot-tf');
    var allBox = el('div');
    q.items.forEach(function (it) {
      var row = el('div', 'ot-tfrow');
      var t = el('div', 'ot-tftext', '<span class="ot-key">' + it.k + ')</span><span>' + it.h + '</span>');
      var btns = el('div', 'ot-tfbtns');
      var fb = el('div', 'ot-tffb');
      [[true, 'Đúng'], [false, 'Sai']].forEach(function (v) {
        var b = el('button', 'ot-tfbtn', v[1]); b.type = 'button';
        b.addEventListener('click', function () {
          if (store[id + it.k] != null) return;
          store[id + it.k] = v[0]; save(); paint(); afterAnswer(p, q, c);
          emit('answer', { u: id + it.k, a: v[0] ? 'T' : 'F' });
        });
        btns.appendChild(b);
      });
      function paint() {
        var a = store[id + it.k];
        Array.prototype.forEach.call(btns.children, function (b, i) {
          var val = i === 0;
          b.disabled = a != null;
          b.classList.toggle('right', a != null && val === it.ans);
          b.classList.toggle('wrong', a != null && val === a && a !== it.ans);
        });
        row.dataset.st = a == null ? 'todo' : (a === it.ans ? 'ok' : 'bad');
        fb.innerHTML = '';
        if (a != null) {
          var ok = a === it.ans;
          var f = feedback(ok, (ok ? '✓ Chính xác' : '✗ Chưa đúng') + ' – ý ' + it.k + ') ' + (it.ans ? 'ĐÚNG' : 'SAI') + '.', it.exp || '');
          if (!it.exp) f.classList.add('mini');
          fb.appendChild(f);
        }
        paintAll();
      }
      row.appendChild(t); row.appendChild(btns); row.appendChild(fb);
      tbl.appendChild(row); row._paint = paint;
    });
    function paintAll() {
      allBox.innerHTML = '';
      if (!q.exp) return;
      var done = q.items.every(function (it) { return store[id + it.k] != null; });
      if (done) {
        var f = el('div', 'ot-fb info');
        f.innerHTML = '<b>💡 Giải thích</b><div>' + q.exp + '</div>';
        allBox.appendChild(f);
      }
    }
    c.appendChild(tbl); c.appendChild(allBox);
    Array.prototype.forEach.call(tbl.children, function (r) { r._paint(); });
  }

  function essay(p, q, c, id) {
    var area = el('textarea', 'ot-draft');
    area.placeholder = 'Nháp bài làm của em (chỉ để tự luyện, không lưu, không chấm)…';
    area.rows = 4;
    var btn = el('button', 'btn btn-ghost ot-show'); btn.type = 'button';
    var guide = el('div', 'ot-guide'); blocks(q.guide, guide);
    function paint() {
      var open = !!store[id];
      guide.hidden = !open;
      btn.textContent = open ? 'Ẩn hướng dẫn giải' : '💡 Xem hướng dẫn giải & biểu điểm';
    }
    btn.addEventListener('click', function () {
      if (store[id]) delete store[id]; else store[id] = 1;
      save(); paint(); afterAnswer(p, q, c);
    });
    c.appendChild(area); c.appendChild(btn); c.appendChild(guide); paint();
  }

  function afterAnswer(p, q, c) { c.dataset.st = qStatus(p, q); updateProgress(); }

  function render() {
    var p = curPart();
    Array.prototype.forEach.call(filters.children, function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.f === state.filter));
      b.hidden = p.type === 'essay' && b.dataset.f === 'bad';
    });
    jump.innerHTML = '<option value="">Đi tới…</option>';
    list.innerHTML = '';
    var sec = el('div', 'ot-part');
    sec.appendChild(el('h2', 'ot-ptitle', p.title + '. ' + text(p.subtitle)));
    if (p.note) sec.appendChild(el('p', 'ot-note', p.note));
    if (p.type === 'essay') sec.appendChild(el('p', 'ot-note', 'Tự làm ra nháp trước, sau đó bấm “Xem hướng dẫn giải” để đối chiếu với đáp án và biểu điểm.'));
    var shown = 0;
    p.groups.forEach(function (g, gi) {
      var qs = g.items.filter(function (q) { return state.filter === 'all' || qStatus(p, q) === state.filter; });
      if (!qs.length) return;
      var gid = 'g-' + p.id + '-' + gi;
      if (g.title) {
        var gh = el('h3', 'ot-gtitle', g.title); gh.id = gid; sec.appendChild(gh);
        var op = el('option', '', g.title.replace(/<[^>]+>/g, '').replace(/\s*\(.*$/, '')); op.value = gid; jump.appendChild(op);
      }
      qs.forEach(function (q) { sec.appendChild(card(p, q)); shown++; });
    });
    jump.hidden = jump.options.length < 3;
    if (!shown) sec.appendChild(el('div', 'notice', state.filter === 'bad' ? '👏 Không có câu nào làm sai trong phần này.' : '✅ Em đã làm hết các câu của phần này.'));
    list.appendChild(sec);
    updateProgress();
  }
  render();
})();
