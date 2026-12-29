/* Ghi nhận chuyên cần cho trang ôn tập: học sinh chọn lớp + nhập họ tên, tiến độ tự gửi về Google Sheet của thầy.
   Khách vãng lai không bị ảnh hưởng. Tắt tính năng: để url rỗng. */
(function () {
  'use strict';
  var CFG = {
    url: 'https://script.google.com/macros/s/AKfycbwlycTx16dlY8JLd2pI2gnhZ-KFQbn3RUe7e978UZsfcFCxYOuiLOXvL_fBz_1bhm4/exec', // URL Web app của Apps Script
    han: '2027-01-06T23:59:59+07:00',   // hạn chót
    chot: '2027-01-07T23:59:59+07:00',  // chốt sổ (hạn + 24 giờ)
    hanText: '23:59 thứ Tư, 06/01/2027',
    lop: {
      11: ['11A1', '11A2', '11A3', '11A4', '11A5', '11A6', '11A7'],
      12: ['12A1', '12A2', '12A3', '12A4', '12A5', '12A6', '12A7', '12A8']
    }
  };

  var D = window.ON_TAP, store = window.ON_TAP_STORE, mount = document.querySelector('.cc-mount');
  var url = CFG.url;
  if (!url && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { try { url = localStorage.getItem('cc:testurl') || ''; } catch (e) {} }
  var classes = D && CFG.lop[D.grade];
  if (!D || !store || !mount || !url || !classes) return;

  var K = 'ontap:' + D.id;
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function now() { return Math.floor(Date.now() / 1000); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var who = get(K + ':who', null);            // {lop, ten} | {guest: true}
  var meta = get(K + ':meta', {});            // dev, att{part:n}, f{u:[a,t]} lần đầu, c{u:[a,t,n]} lần gần nhất
  meta.dev = meta.dev || (Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4));
  meta.att = meta.att || {}; meta.f = meta.f || {}; meta.c = meta.c || {};
  set(K + ':meta', meta);
  var queue = get(K + ':q', []);
  var lastOk = get(K + ':ok', 0), lastErr = '';
  var CHOT = Date.parse(CFG.chot);
  function closed() { return Date.now() > CHOT; }
  function reg() { return who && who.lop && who.ten; }

  // Các câu được tính: trắc nghiệm + từng ý Đúng/Sai (không tính tự luận)
  var units = [];
  D.parts.forEach(function (p) {
    if (p.type === 'essay') return;
    p.groups.forEach(function (g) {
      g.items.forEach(function (q) {
        if (p.type === 'mcq') units.push(p.id + '-' + q.n);
        else q.items.forEach(function (it) { units.push(p.id + '-' + q.n + it.k); });
      });
    });
  });
  function curAns(u) {
    var v = store[u];
    if (v == null || v === '') return null;
    return v === true ? 'T' : v === false ? 'F' : String(v);
  }

  // ---------- ghi sự kiện ----------
  function push(ev) { queue.push(ev.join(',')); set(K + ':q', queue); if (typeof paint === 'function' && box) paint(); }
  document.addEventListener('ontap:answer', function (e) {
    var u = e.detail.u, a = e.detail.a, t = now(), part = u.split('-')[0], n = meta.att[part] || 0;
    if (units.indexOf(u) < 0) return;
    if (!meta.f[u]) meta.f[u] = [a, t];
    meta.c[u] = [a, t, n];
    set(K + ':meta', meta);
    if (reg() && !closed()) { push([u, a, t, n]); schedule(15000); }
  });
  document.addEventListener('ontap:reset', function (e) {
    var part = e.detail.p;
    meta.att[part] = (meta.att[part] || 0) + 1;
    set(K + ':meta', meta);
    if (reg() && !closed()) { push(['R', part, now(), meta.att[part]]); schedule(15000); }
  });

  // Gửi lại toàn bộ những gì đã làm trên máy này (khi vừa đăng kí hoặc đổi tên)
  function backfill() {
    units.forEach(function (u) {
      var f = meta.f[u], c = meta.c[u], cur = curAns(u);
      if (f) push([u, f[0], f[1], 0]);
      else if (cur) push([u, cur, 0, 0]);         // làm trước khi có tính năng này
      if (c && c[2] > 0) push([u, c[0], c[1], c[2]]);
    });
    Object.keys(meta.att).forEach(function (part) {
      for (var i = 1; i <= meta.att[part]; i++) push(['R', part, 0, i]);
    });
  }

  // ---------- gửi ----------
  var busy = false, timer = null, renamedFrom = get(K + ':doi', '');
  function payload(batch) {
    var o = { v: 1, page: D.id, lop: who.lop, ten: who.ten, dev: meta.dev, ev: batch.join(';') };
    if (renamedFrom) o.doi = renamedFrom;
    return JSON.stringify(o);
  }
  function schedule(ms) { if (!timer) timer = setTimeout(function () { timer = null; flush(); }, ms); }
  function flush() {
    if (!reg() || busy || !queue.length || closed()) return;
    busy = true;
    var batch = queue.slice(0, 300);
    fetch(url, { method: 'POST', body: payload(batch), headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.err) || 'Máy chủ không nhận');
        queue = queue.slice(batch.length); set(K + ':q', queue);
        if (renamedFrom) { renamedFrom = ''; set(K + ':doi', ''); }
        lastOk = Date.now(); set(K + ':ok', lastOk); lastErr = '';
        busy = false; paint();
        if (queue.length) schedule(1500);
      })
      .catch(function (err) {
        busy = false; lastErr = (err && err.message) || 'mất kết nối';
        paint(); schedule(30000);
      });
  }
  window.addEventListener('pagehide', function () {
    if (reg() && queue.length && !closed() && navigator.sendBeacon) {
      try { navigator.sendBeacon(url, payload(queue.slice(0, 300))); } catch (e) {}   // máy chủ tự lọc trùng
    }
  });
  window.addEventListener('online', function () { schedule(1000); });

  // ---------- giao diện ----------
  var box = document.createElement('div');
  box.className = 'cc-box';
  mount.appendChild(box);
  var view = reg() ? 'done' : (who && who.guest ? 'guest' : 'ask');
  var draft = { lop: '', ten: '' };

  function chuanHoa(s) {
    return String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi')
      .replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toLocaleUpperCase('vi'); });
  }
  function coDau(s) { return /[^\u0000-\u007f]/.test(s); }
  function hhmm(ms) { var d = new Date(ms); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' ' + ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  var lopText = classes[0] + '–' + classes[classes.length - 1];

  function paint() {
    var h = '';
    if (view === 'ask') {
      h = '<div class="cc-card"><div class="cc-title">📝 Tính điểm chuyên cần ôn tập – học sinh lớp ' + lopText + '</div>' +
        '<p>Đăng kí <b>một lần</b> bằng lớp và họ tên, sau đó cứ làm bài: kết quả tự gửi cho thầy. Hạn chót: <b>' + CFG.hanText + '</b>.</p>' +
        '<div class="cc-acts"><button type="button" class="btn btn-primary" data-act="form">Em là học sinh lớp của thầy – đăng kí</button>' +
        '<button type="button" class="btn btn-ghost" data-act="guest">Em chỉ ôn tập (khách)</button></div></div>';
    } else if (view === 'form') {
      h = '<div class="cc-card"><div class="cc-title">📝 Đăng kí tính chuyên cần</div>' +
        '<div class="cc-warn">⚠️ Nhập <b>CHÍNH XÁC, ĐẦY ĐỦ họ và tên, CÓ DẤU</b> giống trong sổ điểm (ví dụ: <i>Nguyễn Thị Minh Anh</i>). ' +
        'Nhập sai tên thì thầy <b>không tìm thấy</b> kết quả của em và em <b>không có điểm chuyên cần</b>.</div>' +
        '<div class="cc-form"><label>Lớp<select data-f="lop"><option value="">— Chọn lớp —</option>' +
        classes.map(function (c) { return '<option' + (c === draft.lop ? ' selected' : '') + '>' + c + '</option>'; }).join('') +
        '</select></label><label>Họ và tên<input data-f="ten" type="text" maxlength="60" autocomplete="name" placeholder="Ví dụ: Nguyễn Thị Minh Anh" value="' + esc(draft.ten) + '"></label></div>' +
        '<p class="cc-err" data-err></p>' +
        '<div class="cc-acts"><button type="button" class="btn btn-primary" data-act="check">Tiếp tục →</button>' +
        '<button type="button" class="btn btn-ghost" data-act="cancel">Huỷ</button></div></div>';
    } else if (view === 'confirm') {
      h = '<div class="cc-card cc-confirm"><div class="cc-title">🔎 Kiểm tra lại thật kĩ trước khi xác nhận</div>' +
        '<div class="cc-id"><div><span>Họ và tên</span><b>' + esc(draft.ten) + '</b></div><div><span>Lớp</span><b>' + esc(draft.lop) + '</b></div></div>' +
        (coDau(draft.ten) ? '' : '<div class="cc-warn">⚠️ Tên em <b>không có dấu</b>. Hãy bấm “Sửa lại” và gõ tiếng Việt có dấu, trừ khi tên em thật sự không có dấu.</div>') +
        '<p>Soát từng chữ, từng dấu. Sau khi xác nhận, mọi câu em làm trên trang này sẽ được ghi cho tên này.</p>' +
        '<div class="cc-acts"><button type="button" class="btn btn-primary" data-act="ok">✓ Đúng, xác nhận</button>' +
        '<button type="button" class="btn btn-ghost" data-act="form">✎ Sửa lại</button></div></div>';
    } else if (view === 'done') {
      var st;
      if (closed()) st = '<span class="cc-muted">Đã chốt sổ chuyên cần – trang vẫn dùng để ôn tập bình thường.</span>';
      else if (busy) st = '<span class="cc-muted">Đang gửi…</span>';
      else if (lastErr && queue.length) st = '<span class="cc-bad">⚠ Chưa gửi được (' + esc(lastErr) + ') – sẽ tự thử lại, đừng xoá dữ liệu trình duyệt.</span>';
      else if (queue.length) st = '<span class="cc-muted">Còn ' + queue.length + ' thao tác chờ gửi…</span>';
      else if (lastOk) st = '<span class="cc-ok">✓ Đã ghi nhận lúc ' + hhmm(lastOk) + '</span>';
      else st = '<span class="cc-muted">Làm câu đầu tiên để bắt đầu ghi nhận.</span>';
      h = '<div class="cc-strip"><span>👤 <b>' + esc(who.ten) + '</b> · ' + esc(who.lop) + '</span>' + st +
        '<span class="cc-muted">Hạn chót ' + CFG.hanText + '</span>' +
        '<button type="button" class="cc-link" data-act="rename">Sai tên/lớp? Sửa</button></div>';
    } else {
      h = '<div class="cc-strip cc-guest"><span class="cc-muted">Em đang ôn tập ở chế độ khách (không tính chuyên cần).</span>' +
        '<button type="button" class="cc-link" data-act="form">Em là học sinh lớp ' + lopText + '? Đăng kí</button></div>';
    }
    box.innerHTML = h;
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    var sel = box.querySelector('[data-f="lop"]'), inp = box.querySelector('[data-f="ten"]');
    if (sel) draft.lop = sel.value;
    if (inp) draft.ten = inp.value;
    if (act === 'form') { if (!draft.ten && reg()) draft = { lop: who.lop, ten: who.ten }; view = 'form'; }
    else if (act === 'guest') { who = { guest: true }; set(K + ':who', who); view = 'guest'; }
    else if (act === 'cancel') { view = reg() ? 'done' : (who && who.guest ? 'guest' : 'ask'); }
    else if (act === 'rename') {
      if (!confirm('Sửa họ tên hoặc lớp? Toàn bộ bài em đã làm trên máy này sẽ được gửi lại cho tên mới.')) return;
      draft = { lop: who.lop, ten: who.ten }; view = 'form';
    } else if (act === 'check') {
      var ten = chuanHoa(draft.ten), err = '';
      if (!draft.lop) err = 'Em chưa chọn lớp.';
      else if (ten.split(' ').length < 2) err = 'Hãy nhập đầy đủ họ và tên (ít nhất 2 chữ).';
      else if (!/^[\p{L} '.-]+$/u.test(ten)) err = 'Họ tên chỉ gồm chữ cái, không có số hay kí hiệu.';
      else if (ten.length > 60) err = 'Họ tên quá dài.';
      if (err) { box.querySelector('[data-err]').textContent = err; return; }
      draft.ten = ten; view = 'confirm';
    } else if (act === 'ok') {
      var old = reg() ? who : null;
      if (old && old.ten === draft.ten && old.lop === draft.lop) { view = 'done'; paint(); return; }
      if (old) { renamedFrom = old.lop + '|' + old.ten; set(K + ':doi', renamedFrom); }
      who = { lop: draft.lop, ten: draft.ten }; set(K + ':who', who);
      queue = []; backfill(); view = 'done';
      paint(); flush(); return;
    }
    paint();
    var f = box.querySelector('[data-f="ten"]');
    if (view === 'form' && f) f.focus();
  });

  paint();
  if (reg() && queue.length) schedule(2000);
})();
