/* PHC37 PWA — ncd-m.js (1.0.0 · 31 ธ.ค. 2569 · PWA 2.83.0) : ระบบบริหารจัดการผู้ป่วยโรคไม่ติดต่อเรื้อรัง (NCDs) บนมือถือ/ไอแพตแนวตั้ง
 * ใช้คู่กับ mkit.js 1.3 (MK.app) · โหลดท้ายสุด · คอมพิวเตอร์ไม่ผ่านไฟล์นี้ (MK.on = จอแคบไม่เกิน 860px)
 * แฟ้มผู้ป่วย: หัวข้อเดิม (Visit LAB ตา เท้า ฯลฯ) เป็นแถบเลื่อน + ปุ่มรวมหัวข้อบนแถบหัว · ปุ่มเพิ่มรายการของหัวข้อนั้น = ปุ่มหลักด้านล่าง */
(function () {
  'use strict';
  if (!window.MK || !MK.app) return;
  var $ = function (i) { return document.getElementById(i); };
  if (!window.confirmBox) window.confirmBox = function (t, html, ok) { return new Promise(function (res) { window.__ncdAsk = function (v) { closeModal(); res(v); }; openModal(t, html, '<button type="button" class="btn" data-a="0" onclick="__ncdAsk(false)">กลับ</button><button type="button" class="btn primary" onclick="__ncdAsk(true)">' + MK.esc(ok || 'ตกลง') + '</button>'); }); };
  /* รายงานตามแบบกอง (ร่วม 300 บรรทัด): เลือกทีละกลุ่มโรค · ข้อหลักเป็นหัวพับ แตะแล้วเห็นข้อย่อย · ตัวเลขยังแตะดูรายชื่อได้เหมือนเดิม */
  var OPEN = {}, CG = 0, KOP = { 0: 1 };
  function folds(t, key, head, first) {
    var cur = null, n = 0; Array.prototype.forEach.call(t.tBodies[0].rows, function (r) {
      if (head(r)) { cur = key + '|' + r.textContent.replace(/[\d.,%-]+/g, '').trim().slice(0, 60); if (OPEN[cur] == null) OPEN[cur] = !!(first && !n); n++; r.dataset.f = cur; r.classList.add('oh'); r._kids = []; t._h = r; r.addEventListener('click', function (e) { if (e.target.closest('button')) return; OPEN[r.dataset.f] = !OPEN[r.dataset.f]; paint(t); }); }
      else if (cur) { r.dataset.p = cur; t._h._kids.push(r); }
    }); Array.prototype.forEach.call(t.tBodies[0].rows, function (r) { if (r._kids && !r._kids.length) r.classList.add('ox'); }); paint(t);
  }
  function paint(t) { Array.prototype.forEach.call(t.tBodies[0].rows, function (r) { if (r.dataset.f) { r.classList.toggle('open', !!OPEN[r.dataset.f]); } else if (r.dataset.p) r.classList.toggle('off', !OPEN[r.dataset.p]); }); }
  function report(b) {
    b.querySelectorAll('table.orp-table:not([data-ol])').forEach(function (t) {
      t.dataset.ol = '1'; if (t.classList.contains('orp-compare')) { return; }
      t.classList.add('m-ol'); var comb = t.classList.contains('orp-comb');
      if (comb) {
        var gs = Array.prototype.map.call(t.tHead.rows[0].querySelectorAll('.orp-colh'), function (x) { return x.textContent.trim(); }); if (CG >= gs.length) CG = 0; t.dataset.cg = CG;
        Array.prototype.forEach.call(t.tBodies[0].rows, function (r) { var g = 0; for (var i = 2; i < r.cells.length; i++) { var c = r.cells[i]; c.dataset.g = g; if (c.colSpan === 2) { g++; } else if (c.classList.contains('orp-cp')) g++; } });
        var d = document.createElement('div'); d.className = 'm-tabs m-olt'; d.innerHTML = gs.map(function (x, i) { return '<button type="button" data-me="1" class="' + (i === CG ? 'on' : '') + '">' + MK.esc(x) + '</button>'; }).join(''); d.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; CG = Array.prototype.indexOf.call(d.children, x); t.dataset.cg = CG; Array.prototype.forEach.call(d.children, function (y, i) { y.classList.toggle('on', i === CG); }); }); t.parentNode.insertBefore(d, t);
      }
      folds(t, comb ? 'C' : (t.closest('.orp-section') || {}).id || '', function (r) { return r.classList.contains('lv0'); }, false);
    });
    b.querySelectorAll('.orp-section').forEach(function (s, i) { var h = s.querySelector('.orp-sec-head'), l = s.querySelector('.orp-kpi-list'); if (!h || !l || h._m) return; h._m = 1; s.classList.add('m-kf'); s.classList.toggle('open', !!KOP[i]); h.addEventListener('click', function () { KOP[i] = s.classList.toggle('open'); }); });
  }
  window.NCDM = { secs: function () { MK.menu('หัวข้อในแฟ้ม', Array.prototype.map.call(document.querySelectorAll('.workspace-nav button[data-section]'), function (b) { return [b.querySelector('.workspace-nav-label>span:last-child').textContent.trim(), "closeModal();selectPatientSection('" + b.dataset.section + "')", b.classList.contains('active') ? 'check' : 'next']; })); } };
  // ทะเบียน: กลับจากแฟ้มแล้วรายชื่อเดิมยังอยู่ (คอมพิวเตอร์ล้างรายชื่อเหมือนเดิม) · เปิดครั้งแรกยังไม่โหลดจนกว่าจะค้นหาหรือแตะปุ่ม
  var prep = window.prepareRegistry; window.prepareRegistry = function () {
    if (!MK.on) return prep(); document.body.classList.add('registry-view'); if ($('registryTable').querySelector('table')) return; prep();
    $('registryTable').innerHTML = '<div class="empty" style="margin:14px 0">พิมพ์ชื่อหรือ HN ที่ช่องด้านบน<br><button type="button" class="btn primary" style="margin-top:12px" onclick="runRegistrySearch()">แสดงรายชื่อทั้งหมด</button></div>';
  };
  var open = function () { return currentView === 'patient' && !!currentPatientId; };
  MK.app({
    ready: function () { return !!SESSION; }, page: function () { return currentView; }, root: function () { return document.querySelector('#content>.view.active') || $('content'); }, land: 'registry', tables: 'table', own: 'table.orp-table:not(.orp-compare)',
    nav: [['registry', 'ทะเบียน', 'user'], ['followup', 'ต้องติดตาม', 'flag'], ['appointments', 'นัดหมาย', 'cal']],
    plus: { t: 'เพิ่มเข้าทะเบียน NCD', go: 'openCentralPatientModal()', can: function () { return canEditUi(); } },
    icons: { patient: 'user', suspects: 'warn', reports: 'chart' }, titles: { followup: 'ต้องติดตาม', suspects: 'กลุ่มสงสัยป่วย', appointments: 'นัดหมาย', registry: 'ทะเบียนผู้ป่วย' },
    sub: open, id: function () { return currentPatientId; },
    bars: '.hero,.appointment-list>.today-head,.registry-tools .toolbar',
    box: { reports: '.orp-filters', suspects: '.sus-toolbar' }, ask: { registry: function () { runRegistrySearch(); } },
    extra: function () { return open() && workspace ? [{ ic: 'doc', label: 'หัวข้อในแฟ้ม', go: 'NCDM.secs()' }] : null; },
    act: { patient: { sel: function () { return currentPatientSection === 'profile' ? '#none' : '#workspaceBody .section-head .btn.primary'; } } },
    lay: { registry: 's', suspects: 's', followup: 't', reports: 't' }, pin: { patient: '.workspace-nav', reports: '.report-tabs', followup: '.care-chips' },
    hook: ['go', 'selectPatientSection', 'renderSuspects', 'renderCareGap'], unit: { registry: 'คน', followup: 'คน', appointments: 'นัด' }, fold: [],
    redraw: function (on) { if (!on) document.querySelectorAll('#content .m-h').forEach(function (e) { e.classList.remove('m-h'); }); },
    after: function (p, b) { b.querySelectorAll('.report-tabs,.care-chips,.ref-tabs,.workspace-nav').forEach(function (e) { e.classList.add('m-tabs'); }); if (p === 'reports') report(b); }
  });
})();
