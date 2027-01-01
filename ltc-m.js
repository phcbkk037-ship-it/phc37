/* PHC37 PWA — ltc-m.js (1.0.0 · 31 ธ.ค. 2569 · PWA 2.83.0) : ระบบดูแลสุขภาพที่บ้าน (HHC) บนมือถือ/ไอแพตแนวตั้ง
 * ใช้คู่กับ mkit.js 1.3 (MK.app) · โหลดท้ายสุด หลัง hhc.js · คอมพิวเตอร์ไม่ผ่านไฟล์นี้ (MK.on = จอแคบไม่เกิน 860px)
 * ระบบนี้ทุกหน้าอยู่ในเอกสารพร้อมกัน (#page-…) ตัวแปลงจึงทำงานเฉพาะหน้าที่เปิดอยู่ · ตรรกะเดิม (ร่าง ข้อมูลค้าง ปุ่มบันทึก) ไม่เปลี่ยน */
(function () {
  'use strict';
  if (!window.MK || !MK.app) return;
  var $ = function (i) { return document.getElementById(i); };
  // ชุดกล่อง/ถาม/แจ้งผลชื่อเดียวกับระบบอื่น (ใช้กับเมนูและตัวกรองของ mkit)
  document.body.insertAdjacentHTML('beforeend', '<div id="modalRoot"></div><div id="toasts" hidden></div>');
  window.openModal = function (t, body, foot, size) { $('modalRoot').innerHTML = '<div class="modal-wrap" onclick="if(event.target===this)closeModal()"><div class="modal ' + (size || '') + '" role="dialog" aria-modal="true"><div class="modal-head"><h3>' + MK.esc(t) + '</h3><button class="xbtn" type="button" onclick="closeModal()" aria-label="ปิด">×</button></div><div class="modal-body">' + body + '</div>' + (foot ? '<div class="modal-foot">' + foot + '</div>' : '') + '</div></div>'; };
  window.closeModal = function () { $('modalRoot').innerHTML = ''; };
  window.confirmBox = function (t, html, ok) { var d = document.createElement('div'); d.innerHTML = html; return showConfirmDialog({ title: t, message: d.textContent, confirmText: ok || 'ตกลง', tone: 'warn' }); };
  var SUBS = { planbuilder: 'route', execution: 'visits', newcase: 'cases', detail: '' };
  var NK = function (p) { return { route: 'routeplan', planbuilder: 'routeplan', hhcrep: 'dashboard', reports: 'dashboard', execution: 'visits' }[p] || p; };
  MK.app({
    boxId: 'mainContent', navSel: '.nav', nk: NK, land: 'hhcmy',
    ready: function () { return !!state.sessionToken; }, page: function () { return state.currentPage; }, root: function () { return document.querySelector('#mainContent>.page.active') || $('mainContent'); },
    nav: [['hhcmy', 'งานของฉัน', 'check'], ['cases', 'ผู้รับบริการ', 'user'], ['visits', 'นัดเยี่ยม', 'cal']],
    plus: { t: 'เพิ่มผู้รับบริการ', go: "showPage('newcase')", page: 'newcase', can: function () { return canDo('add'); } },
    icons: { hhcq: 'check', referrals: 'send', routeplan: 'pin', dashboard: 'chart' },
    title: function (p) { return { hhcrep: 'รายงาน HHC 6 เดือน', dashboard: 'ผลการดำเนินงาน', reports: 'เอกสาร PDF', route: 'แผนที่การเยี่ยม', detail: 'แฟ้มผู้รับบริการ' }[p] || (pageMeta[p] || [''])[0]; },
    up: { planbuilder: 'route', execution: 'visits' }, go: function (k) { showPage(k); },
    id: function () { return state.currentPage === 'detail' ? ((state.currentBundle || {}).case || {}).CaseID || '' : ''; },
    bars: '.page-head .head-actions,.detail-head .detail-stats',
    box: { cases: '.toolbar', visits: '.workflow-toolbar', dashboard: '.ops-filter-card', route: '.lm-filter', hhcrep: '.page-head+.card,.hx-rf',
      referrals: function () { return $('referInPanel').classList.contains('hide') ? '#referOutPanel .referral-work-toolbar' : '#referInPanel .referral-work-toolbar'; } },
    act: { detail: { sel: function () { return { profile: '#caseProfileSaveBtn', house: '#tab-house .panel-title .btn.primary', history: '#tab-history .v2-bar .btn.primary' }[state.detailTab || 'profile'] || '#none'; }, btn: function () { return state.detailTab === 'history' ? 'บันทึกการเยี่ยม' : ''; } }, planbuilder: { sel: '.plan-actions .btn.success' } },
    head: ['hhcq'], few: '.hhc-table-wrap', cnAt: { cases: '.card.panel', visits: '.card.panel' }, lay: { cases: 's', visits: 's', referrals: 's', route: 's' }, pin: { detail: '.detail-body>.tabs,.tabs', dashboard: '.report-switch', hhcrep: '.report-switch', reports: '.report-switch', route: '.route-plan-tabs', planbuilder: '.route-plan-tabs', execution: '.exec-tabs' },
    hook: ['showPage', 'showDetailTab', 'showPdfTab', 'showExecutionTab', 'openCase'],
    opened: { referrals: true }, unit: { cases: 'ราย', visits: 'นัด' }, fold: [], redraw: function (on) { if (!on) document.querySelectorAll('#mainContent .m-h').forEach(function (e) { e.classList.remove('m-h'); }); },
    esc: function () {
      if ($('confirmModal') && $('confirmModal').classList.contains('show')) { resolveConfirmDialog(false); return true; }
      if ($('buddhistDatePicker').classList.contains('show')) { closeBuddhistDatePicker(); return true; }
      if ($('workflowModal').classList.contains('show')) { closeWorkflowModal(); return true; } return false;
    },
    after: function (p, b) {
      if ($('caseChips') && $('caseChips').children.length) $('caseChips').classList.add('m-seen');
      b.querySelectorAll('.report-switch,.pdf-tabs,.exec-tabs,.route-plan-tabs,.case-chips,.hx-chips').forEach(function (e) { e.classList.add('m-tabs'); });
      b.querySelectorAll('.visit-kpis,.referral-kpis,.ops-kpis,.exec-kpis,.notification-kpis,.hx-kp').forEach(function (e) { e.classList.add('m-kp'); });
    }
  });
})();
