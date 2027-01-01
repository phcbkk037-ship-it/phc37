/* PHC37 PWA — apps-m.js (1.0.0 · 31 ธ.ค. 2569 · PWA 2.83.0) : ค่าหน้าจอมือถือ/ไอแพตแนวตั้งของ 9 ระบบที่ใช้โครงหน้าเดียวกัน
 * ใช้คู่กับ mkit.js 1.3 (MK.app) · หน้าของระบบโหลดไฟล์นี้หลังสคริปต์หลัก แล้วค่อยเรียก boot()
 * <script src="apps-m.js" data-app="cnr"></script>
 * nav = เมนูล่าง (ที่เหลือไปอยู่ใน "เพิ่มเติม" เอง) · plus = ปุ่มบวกกลาง · act = ปุ่มบันทึกของหน้า → ปุ่มหลักด้านล่าง · unit = หน่วยนับในรายการ
 * คอมพิวเตอร์ไม่ผ่านไฟล์นี้เลย (MK.on = จอแคบไม่เกิน 860px) */
(function () {
  'use strict';
  if (!window.MK || !MK.app) return;
  var app = document.currentScript.dataset.app, may = function (a) { return function () { return !!window.can(a); }; };
  var QO = {};
  var C = {
    cnr: {
      nav: [['registry', 'ทะเบียน', 'user'], ['follow', 'ต้องติดตาม', 'flag'], ['programs', 'โปรแกรม', 'pulse']], plus: { t: 'ลงทะเบียน', go: 'personForm()', can: may('add') },
      titles: { registry: 'ทะเบียนกลุ่มเสี่ยง', programs: 'โปรแกรมลดเสี่ยง' }, unit: { registry: 'คน', follow: 'คน', programs: 'คน' }, pin: { reports: ':scope>.tabs' }, lay: { registry: 's', follow: 's', programs: 's', reports: 't', file: 't' }, act: { file: { sel: '.vhead + .actions [onclick*="\'SCREEN\'"]' } }, id: function () { return ((S.file || {}).person || {}).PersonID || ''; }
    },
    oss: {
      nav: [['board', 'ประเมิน', 'check'], ['registry', 'ทะเบียน', 'user'], ['follow', 'ต้องติดตาม', 'flag']], land: 'registry', plus: { t: 'ขึ้นทะเบียน อสส.', go: 'volForm()', can: may('add') },
      pin: { file: '.tabs' }, step: { file: '#jump' }, lay: { registry: 's', board: 's', follow: 's', reports: 't', file: 't' }, unit: { registry: 'คน', board: 'คน', follow: 'เรื่อง' }, act: { file: { sel: '#tabSave', btn: 'บันทึก', live: '#dirtyInfo' } }, hold: function () { return S.page === 'file' && hasDrafts(); }, id: function () { return ((S.file || {}).volunteer || {}).VolunteerID || ''; }, guard: function () { return S.page === 'file' && hasDrafts() ? confirmLeave() : null; }
    },
    cdc: {
      nav: [['cases', 'ผู้ป่วย', 'user'], ['map', 'แผนที่', 'pin'], ['foci', 'จุดระบาด', 'bell']], plus: { t: 'บันทึกผู้ป่วย', go: 'addCase()', can: may('add') },
      titles: { cases: 'ทะเบียนผู้ป่วย', caseFile: 'แฟ้มผู้ป่วย' }, unit: { cases: 'ราย', foci: 'จุด' }, more: { reports: '.card>.actions' }, pin: { foci: false }, lay: { home: 's', cases: 's', reports: 't', settings: 't' }, act: { focus: { sel: '.page-head [onclick^="actForm"]' } }, id: function () { return S.page === 'focus' ? (S.focus || {}).FocusID || '' : (S.caseFile || {}).CaseID || ''; }
    },
    lvs: {
      nav: [['history', 'แบบสำรวจ', 'doc'], ['review', 'รอรับรอง', 'check'], ['reports', 'รายงาน', 'chart']], plus: { t: 'บันทึกผลสำรวจ', go: "go('entry')", page: 'entry', can: may('add') },
      titles: { review: 'รอรับรอง', history: 'แบบสำรวจ' }, unit: { history: 'แผ่น', review: 'แผ่น' }, lay: { reports: 't', settings: 't' }, act: { entry: { sel: '#saveBtn', live: '#calcMini', note: function () { var e = document.getElementById('calcMini'); return e ? e.textContent.replace(/\s+/g, ' ').replace(/\s*HI\s*(ยังไม่มีผล|ปลอดภัย|เสี่ยง|เฝ้าระวัง).*$/, '').trim() : ''; } }, view: { sel: '#apBtn' } },
      hold: function () { return S.page === 'entry' && S.dirty; }, after: function (p) { if (p === 'entry') LV.entry(); else if (p === 'view') LV.view(); }, id: function () { return (S.view || {}).SurveyID || ''; }
    },
    wbc: {
      nav: [['registry', 'ทะเบียนเด็ก', 'user'], ['appts', 'นัดหมาย', 'cal'], ['follow', 'ต้องติดตาม', 'flag']], plus: { t: 'ลงทะเบียนเด็ก', go: 'registerForm()', can: may('add') },
      titles: { line: 'LINE แจ้งเตือน' }, unit: { registry: 'คน', follow: 'คน' }, lay: { registry: 's', follow: 't', settings: 't', child: 't' }, box: { reports: '.toolbar' }, keep: { appts: '.page-head .actions' }, more: { child: '#content>.card>.kid-head>.acts' }, act: { child: { sel: '.kid-head [onclick="openVisitForm()"]', btn: 'บันทึกรับบริการ' } }, id: function () { return ((S.detail || {}).child || {}).ChildID || ''; }
    },
    arv: {
      nav: [['dashboard', 'งานวันนี้', 'home'], ['patients', 'ผู้ป่วย', 'user'], ['appts', 'นัดหมาย', 'cal']], plus: { t: 'สร้างนัด', go: 'apptForm()', can: function () { return canAdd(); } },
      titles: { appts: 'นัดหมาย' }, icons: { labs: 'drop', meds: 'pill', referrals: 'send' }, unit: { patients: 'ราย', labs: 'รายการ', meds: 'รายการ', appts: 'นัด' }, lay: { patients: 's', appts: 's', settings: 't', file: 't' }, box: { appts: '.toolbar' }, act: { file: { sel: function () { return '.vhead .actions [onclick^="' + ({ labs: 'labForm', meds: 'medForm' }[S.fileTab] || 'apptForm') + '("]'; } } }
    },
    ic: {
      nav: [['home', 'วันนี้', 'home'], ['cases', 'หัตถการ', 'doc'], ['patients', 'ผู้ป่วย', 'user']], plus: { t: 'บันทึกหัตถการ', go: 'addCase()', can: may('add') },
      unit: { patients: 'คน', cases: 'ครั้ง' }, lay: { patients: 's', cases: 's', settings: 't' }
    },
    imc: {
      nav: [['registry', 'ผู้ป่วย', 'user'], ['follow', 'ต้องติดตาม', 'flag'], ['inbox', 'รับส่งต่อ', 'box']], plus: { t: 'รับผู้ป่วยเข้าโปรแกรม', go: 'admitForm()', can: may('add') },
      unit: { registry: 'ราย', follow: 'ราย', inbox: 'ใบ' }, lay: { registry: 's', follow: 's', file: 't' }, act: { file: { sel: '.vhead [onclick="visitForm()"]' } }
    },
    scr: {
      nav: [['clients', 'ผู้ใช้บริการ', 'user'], ['history', 'ประวัติงาน', 'doc'], ['inbox', 'รับส่งต่อ', 'box'], ['report', 'รายงาน', 'chart']],
      unit: { history: 'งาน', inbox: 'ใบ' }, lay: { home: 's', clients: 's', history: 's' }, act: { clients: { sel: '.save-bar .phc-btn:not(.phc-btn--secondary),.page-head [onclick="newVisit()"]' } }, hold: function () { return !!S.form; }, title: function (p) { return p !== 'clients' ? '' : S.form ? (/^patient/.test(S.form.mode) ? 'ข้อมูลผู้ใช้บริการ' : 'บันทึกงาน') : S.file ? 'แฟ้มผู้ใช้บริการ' : ''; }, hint: { clients: ['search', 'พิมพ์ชื่อ HN หรือเลขบัตร 13 หลัก เพื่อค้นหา'] }, box: { history: 'form.toolbar', report: '.rpt-filters' }
    }
    ,adp: {
      nav: [['status', 'สถานะ', 'check'], ['rounds', 'รอบแจก', 'box'], ['registry', 'ทะเบียน', 'user'], ['reserve', 'สำรอง', 'clip']], icons: { assess: 'send', follow: 'flag' }, land: 'status',
      titles: { status: 'สถานะทั้งกลุ่ม' }, unit: { registry: 'คน', reserve: 'คน', assess: 'คน', follow: 'คน' }, lay: { registry: 's', assess: 't', follow: 't' }, act: { reserve: { sel: '#rsoSave' } }, raw: function (p) { return p === 'status' || (p === 'rounds' && !!S.round); },
      after: function (p, b) { if (p === 'assess') b.querySelectorAll('.qcard').forEach(function (q) { var h = q.querySelector('h3'), k = h.textContent.replace(/ · .*/, ''); if (h._m) return; h._m = 1; q.classList.toggle('open', !!QO[k]); h.addEventListener('click', function () { QO[k] = q.classList.toggle('open'); }); }); },
      patch: function (p, o) {
        if (p === 'rounds' && S.round) { o.key = 'rounds:' + S.round.round.RoundID; o.title = 'บันทึกรอบแจก'; o.back = "go('rounds')"; o.backLabel = 'กลับ'; o.act = S.canRec ? rdAct() : null; }
        if (p === 'registry' && document.querySelector('#regPanel.m-open')) { o.title = 'แฟ้มผู้รับผ้าอ้อม'; o.back = 'closePanelMobile()'; o.backLabel = 'กลับ'; o.sub = ''; o.right = []; } return o;
      }
    }
  }[app];
  // ---------- สำรวจลูกน้ำ: บ้านแต่ละหลังเป็นการ์ด แตะแล้วกรอกในแผ่นเดียว (ตารางเดิมซ่อนไว้และเป็นตัวเก็บค่าจริง) ----------
  var esc = MK.esc, LV = window.LVM = {
    sum: function (a) { return a.reduce(function (x, y) { return x + (Number(y) || 0); }, 0); },
    line: function (r, show) { var cs = containers(); return show.filter(function (i) { return r.t[i] || r.f[i]; }).map(function (i) { return cs[i].label + ' ' + r.t[i] + (r.f[i] ? ' (พบ ' + r.f[i] + ')' : ''); }).join(' · '); },
    card: function (t, r, show, go) { var f = LV.sum(r.f), a = LV.sum(r.t); return '<' + (go ? 'button type="button" data-me="1" onclick="' + go + '"' : 'div') + ' class="lv-c' + (f ? ' pos' : '') + '"><div><b>' + esc(t) + '</b><small>' + esc(a || f ? LV.line(r, show) : 'ไม่มีภาชนะ') + '</small></div>' + (f ? MK.tag('พบ ' + f, 'r') : a ? MK.tag('ไม่พบ', 'g') : '') + '</' + (go ? 'button' : 'div') + '>'; },
    host: function (tb, id) { var w = tb.closest('.sv-wrap'), h = document.getElementById(id); w.classList.add('m-h'); if (!h) { h = document.createElement('div'); h.id = id; h.className = 'lv-h'; w.parentNode.insertBefore(h, w); } return h; },
    entry: function () {
      var t = document.getElementById('svT'), v = document.getElementById('svV'); if (!t) return; LV.host(t, 'lvH'); if (v) LV.host(v, 'lvV'); t.closest('.sv-wrap').nextElementSibling.classList.add('m-h'); var hint = t.closest('.card').querySelector('.xs'); if (hint) hint.classList.add('m-h'); LV.draw();
    },
    draw: function () {
      var F = S.F, u = ptype(F.type).unit, H = document.getElementById('lvH'), V = document.getElementById('lvV'), n = 0; if (!H) return;
      H.innerHTML = F.rows.map(function (r, i) { if (!String(r.HouseNo).trim() && !LV.sum(r.t) && !LV.sum(r.f)) return ''; n++; return LV.card(String(r.HouseNo).trim() || '(ยังไม่ใส่' + u + ')', r, F.show, 'LVM.edit(' + i + ')'); }).join('') + (n ? '' : '<p class="muted" style="margin:0">ยังไม่มีรายการ</p>') + '<button type="button" class="m-sec" data-me="1" onclick="LVM.add()">+ เพิ่ม' + (u === 'บ้านเลขที่' ? 'บ้าน' : u) + '</button>';
      if (V) V.innerHTML = LV.card('ภาชนะของที่เข้าได้', F.vacant, F.show, "LVM.edit('v')");
    },
    add: function () { var F = S.F, i = F.rows.findIndex(function (r) { return !String(r.HouseNo).trim() && !LV.sum(r.t) && !LV.sum(r.f); }); if (i < 0) { i = F.rows.length; addRows(5); if (F.rows.length <= i) return; } LV.edit(i); },
    edit: function (ri) {
      var F = S.F, cs = containers(), v = ri === 'v', r = v ? F.vacant : F.rows[ri], u = ptype(F.type).unit, used = v || String(r.HouseNo).trim() || LV.sum(r.t) || LV.sum(r.f);
      window.openModal(v ? 'ภาชนะของสถานที่รกร้าง' : used && r.HouseNo ? String(r.HouseNo) : 'เพิ่ม' + u, (v ? '' : '<label class="phc-label" for="lvN">' + esc(u) + '</label><input class="phc-input" id="lvN" maxlength="60" value="' + esc(r.HouseNo) + '" autocomplete="off">') +
        '<div class="lv-t"><i>ภาชนะ</i><i>ทั้งหมด</i><i>พบลูกน้ำ</i>' + F.show.map(function (i) { return '<span>' + esc(cs[i].label) + '</span>' + ['t', 'f'].map(function (k) { return '<input class="' + k + '" data-i="' + i + '" data-k="' + k + '" inputmode="numeric" maxlength="4" placeholder="0" value="' + (r[k][i] || '') + '" aria-label="' + esc(cs[i].label) + (k === 't' ? ' ทั้งหมด' : ' พบลูกน้ำ') + '">'; }).join(''); }).join('') + '</div>' + (!v && used ? '<button type="button" class="phc-btn phc-btn--ghost" style="margin-top:14px" onclick="LVM.del(' + ri + ')">ลบรายการนี้</button>' : ''),
        v ? '<button type="button" class="m-pri" onclick="LVM.save(\'v\')">ตกลง</button>' : '<button type="button" class="m-sec" onclick="LVM.save(' + ri + ')">ตกลง</button><button type="button" class="m-pri" onclick="LVM.save(' + ri + ',1)">ตกลง + หลังถัดไป</button>', 'sm');
      var B = document.querySelector('#modalRoot .lv-t'); B.addEventListener('input', function (e) { var x = e.target; x.value = x.value.replace(/\D/g, ''); LV.chk(B); }); B.addEventListener('focusin', function (e) { var x = e.target; setTimeout(function () { try { x.select(); } catch (er) {} }, 0); }); LV.chk(B); if (!v && !used) document.getElementById('lvN').focus();
    },
    chk: function (B) { var bad = false; B.querySelectorAll('input.f').forEach(function (f) { var t = f.previousElementSibling, b = (Number(f.value) || 0) > (Number(t.value) || 0); f.classList.toggle('bad', b); t.classList.toggle('bad', b); bad = bad || b; }); return bad; },
    put: function (el, v) { if (el && el.value !== v) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); } },
    save: function (ri, next) {
      var B = document.querySelector('#modalRoot .lv-t'), n = document.getElementById('lvN'); if (LV.chk(B)) { window.toast('จำนวนที่พบต้องไม่มากกว่าจำนวนทั้งหมด', true); return; }
      if (n && !n.value.trim()) { window.toast('ใส่' + ptype(S.F.type).unit + 'ก่อน', true); n.focus(); return; }
      if (n) LV.put(document.querySelector('#svT input[data-r="' + ri + '"][data-k=h]'), n.value.trim());
      B.querySelectorAll('input').forEach(function (x) { var v = Number(x.value) ? String(Number(x.value)) : ''; LV.put(document.querySelector((ri === 'v' ? '#svV' : '#svT') + ' input[data-r="' + ri + '"][data-s="' + x.dataset.i + '"][data-k="' + x.dataset.k + '"]'), v); });
      window.closeModal(); LV.draw(); if (next) LV.add();
    },
    del: function (ri) { window.closeModal(); delRow(ri); LV.draw(); },
    view: function () {
      var s = S.view, t = document.querySelectorAll('#content table.sv.ro'); if (!t.length || document.getElementById('lvR')) return; var cs = containers(), show = cs.map(function (c, i) { return i; });
      LV.host(t[0], 'lvR').innerHTML = s.rows.map(function (r) { return LV.card(String(r.HouseNo || '-'), r, show); }).join(''); if (t[1]) LV.host(t[1], 'lvR2').innerHTML = LV.card('รวมทุกแห่งที่เข้าได้', s.vacant, show);
    }
  };
  if (app === 'adp') window.mob = function () { MK.frame(); };
  if (C) MK.app(C);
})();
