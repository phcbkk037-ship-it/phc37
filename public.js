/* PHC37 PWA — public.js (PHC37-PWA-PUBLIC-1.1.0 · 28 ธ.ค. 2569 อนิเมชัน + บอกช่องที่ขาด (welcome.js)) : สมัครใช้งาน + ลืมรหัสผ่าน */
(function () {
  'use strict';
  var P = window.PHC37;
  if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var opts = null;
  var WL = window.PHC37Welcome || null, codeBox = WL ? WL.codeBoxes($('fg-code')) : null;
  if (WL) { WL.watchUser($('fg-username')); WL.watchUser($('reg-username')); WL.watchPass($('fg-new')); }
  function line(b, on, t) { (P.busyLine || P.busy)(b, on, t); }

  function backToLogin(msg, info) {
    P.showLogin(msg || '');
    if (msg && info) $('login-alert').className = 'alert info';
  }

  // ---------- สมัครใช้งาน ----------
  function openRegister() {
    P.show('view-register');
    P.setAlert('reg-alert', '');
    if (WL) { WL.unpanel($('reg-fields'), 'reg-state'); WL.clearErr($('form-register')); }
    $('reg-fields').hidden = false;
    ['reg-fullname', 'reg-username', 'reg-email', 'reg-reason', 'reg-website']
      .forEach(function (id) { $(id).value = ''; });
    window.scrollTo(0, 0);
    if (opts) { fillCombos(); $('reg-fullname').focus(); return; }
    var btn = $('btn-register'); P.busy(btn, true, 'กำลังโหลดตัวเลือก...');
    P.api('public.registerOptions', {}).then(function (res) {
      P.busy(btn, false);
      if (!res.ok) return P.setAlert('reg-alert', res.message);
      opts = res;
      var sel = $('reg-workgroup');
      while (sel.options.length > 1) sel.remove(1);
      res.workgroups.forEach(function (g) { var o = document.createElement('option'); o.value = g.key; o.textContent = g.label; sel.appendChild(o); });
      fillCombos();
      $('reg-fullname').focus();
    });
  }

  function fillCombos() {
    P.comboFill('reg-position', opts.positions, '— เลือกตำแหน่ง —', opts.positionGroups);
    P.comboFill('reg-affiliation', opts.affiliations, '— เลือกสังกัด —');
    $('reg-workgroup').value = '';
    $('reg-workgroup').classList.add('placeholder');
    syncWorkgroup();
  }
  /** กลุ่มงาน: แสดงเฉพาะเมื่อสังกัดเป็น ศบส.37 */
  function syncWorkgroup() {
    var main = P.isMainAffiliation(P.comboValue('reg-affiliation'));
    $('reg-workgroup-wrap').hidden = !main;
    if (!main) $('reg-workgroup').value = '';
  }
  $('reg-affiliation').addEventListener('change', syncWorkgroup);
  $('reg-affiliation-other').addEventListener('input', syncWorkgroup);
  $('reg-workgroup').addEventListener('change', function () { $('reg-workgroup').classList.toggle('placeholder', !$('reg-workgroup').value); });

  $('form-register').addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {
      fullName: $('reg-fullname').value.trim(), position: P.comboValue('reg-position'),
      username: $('reg-username').value.trim(), email: $('reg-email').value.trim(),
      affiliation: P.comboValue('reg-affiliation'), workgroup: $('reg-workgroup').value,
      reason: $('reg-reason').value.trim(), website: $('reg-website').value
    };
    var main = P.isMainAffiliation(d.affiliation);
    if (!main) d.workgroup = '';
    var badName = /\s/.test(d.username) || d.username.length < 3, thai = /[^\x21-\x7E]|@/.test(d.username);
    if (WL) {   // บอกทุกช่องที่ขาด/ผิด แล้วเลื่อนไปช่องแรก (เดิมข้อความอยู่บนสุด มือถือมองไม่เห็น)
      WL.clearErr($('form-register')); P.setAlert('reg-alert', '');
      var bad = [], need = function (id, msg) { var i = $(id); if (id === 'reg-affiliation' && !$('reg-affiliation-other').hidden) i = $('reg-affiliation-other'); bad.push(WL.fieldErr(i, msg)); };
      if (!d.fullName) need('reg-fullname', 'กรุณากรอกชื่อ-สกุล');
      if (!d.username) need('reg-username', 'กรุณากรอกชื่อผู้ใช้ที่ต้องการ'); else if (thai) need('reg-username', 'ใช้ตัวอักษรอังกฤษหรือตัวเลข ไม่ใช้อีเมลหรือภาษาไทย'); else if (badName) need('reg-username', 'อย่างน้อย 3 ตัวอักษร และห้ามมีช่องว่าง');
      if (!d.email) need('reg-email', 'กรุณากรอกอีเมล ใช้รับรหัสผ่าน'); else if (!P.emailOk(d.email)) need('reg-email', 'รูปแบบอีเมลไม่ถูกต้อง');
      if (!d.affiliation) need('reg-affiliation', 'กรุณาเลือกสังกัด');
      if (main && !d.workgroup) need('reg-workgroup', 'กรุณาเลือกกลุ่มงาน');
      if (bad.length) { WL.showFirst(bad.filter(Boolean)[0]); return; }
    }
    if (!d.fullName || !d.username || !d.email || !d.affiliation || (main && !d.workgroup)) return P.setAlert('reg-alert', 'กรุณากรอกช่องที่มี * ให้ครบ');
    if (badName) return P.setAlert('reg-alert', 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร และห้ามมีช่องว่าง');
    if (!P.emailOk(d.email)) return P.setAlert('reg-alert', 'รูปแบบอีเมลไม่ถูกต้อง');
    var btn = $('btn-register'); line(btn, true, 'กำลังส่งคำขอ...');
    P.api('public.register', d).then(function (res) {
      if (!res.ok) {
        if (!WL) { line(btn, false); return P.setAlert('reg-alert', res.message); }
        if (res.code === 'network') { line(btn, false); P.setAlert('reg-alert', res.message); window.scrollTo(0, 0); return; }
        WL.fail(btn, null);
        if (res.code === 'duplicate') {
          var f = WL.fieldErr($('reg-username'), res.message);
          if (/ลืมรหัสผ่าน/.test(res.message)) { var go = document.createElement('button'); go.type = 'button'; go.textContent = 'ไปหน้าลืมรหัสผ่าน'; go.addEventListener('click', function (e) { e.preventDefault(); openForgot(d.username); }); f.querySelector('.wl-msg').appendChild(document.createElement('br')); f.querySelector('.wl-msg').appendChild(go); }
          WL.showFirst(f);
        } else { P.setAlert('reg-alert', res.message); window.scrollTo({ top: 0, behavior: 'smooth' }); WL.shake($('reg-alert')); }
        return;
      }
      line(btn, false);
      if (WL && res.requestId && res.requestId !== '-') { WL.panel($('reg-fields'), WL.sent(res.requestId, d.email), 'reg-state').style.minHeight = ''; window.scrollTo(0, 0); return; }
      $('reg-fields').hidden = true;
      P.setAlert('reg-alert', res.message + ' (เลขคำขอ ' + res.requestId + ')', true);
    });
  });
  $('btn-reg-back').addEventListener('click', function () { backToLogin(); });

  // ---------- ลืมรหัสผ่าน ----------
  function setStep(n) {
    $('fg-step1').hidden = n !== 1;
    $('fg-step2').hidden = n !== 2;
    $('fg-username').readOnly = n === 2;
  }
  function openForgot(username) {
    P.show('view-forgot');
    P.setAlert('fg-alert', '');
    ['fg-email', 'fg-code', 'fg-new', 'fg-confirm'].forEach(function (id) { $(id).value = ''; });
    $('fg-username').value = username || '';
    $('fg-new').dispatchEvent(new Event('input'));
    if (WL) { WL.unpanel($('fg-body'), 'wl-fg'); $('fg-username').closest('.field').hidden = false; } if (codeBox) codeBox.draw();
    setStep(1);
    window.scrollTo(0, 0);
    setTimeout(function () { ($('fg-username').value ? $('fg-email') : $('fg-username')).focus(); }, 50);
  }

  function sendCode() {
    var u = $('fg-username').value.trim(), em = $('fg-email').value.trim();
    if (!u || !em) return P.setAlert('fg-alert', 'กรุณากรอกชื่อผู้ใช้และอีเมล');
    if (!P.emailOk(em)) return P.setAlert('fg-alert', 'รูปแบบอีเมลไม่ถูกต้อง');
    P.setAlert('fg-alert', '');
    if (WL && WL.hold($('fg-username'))) return;
    var btn = $('btn-fg-send'); line(btn, true, 'กำลังส่ง...');
    P.api('public.forgotRequest', { username: u, email: em }).then(function (res) {
      if (!res.ok) { P.setAlert('fg-alert', res.message); if (WL && res.code !== 'network') WL.fail(btn, null); else line(btn, false); return; }
      line(btn, false);
      // ไม่บอกว่า "ส่งแล้ว": เซิร์ฟเวอร์ตอบเหมือนกันทั้งที่ข้อมูลตรงและไม่ตรง (ไม่เปิดเผยว่ามีบัญชีไหม)
      var next = function () {
        P.setAlert('fg-alert', res.message, true); setStep(2); if (codeBox) codeBox.draw();
        setTimeout(function () { $('fg-code').focus(); }, 50);
      };
      if (WL) WL.sendMail($('fg-body'), next); else next();
    });
  }

  function resetPw() {
    var code = $('fg-code').value.replace(/\D/g, ''), n = $('fg-new').value, c = $('fg-confirm').value;
    if (code.length !== 6) return P.setAlert('fg-alert', 'กรุณากรอกรหัสยืนยัน 6 หลัก');
    if (!P.rulesOk(n)) return P.setAlert('fg-alert', 'รหัสผ่านใหม่ยังไม่ครบเงื่อนไข');
    if (n !== c) return P.setAlert('fg-alert', 'รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
    var btn = $('btn-fg-reset'); line(btn, true, 'กำลังบันทึก...');
    P.api('public.forgotReset', { username: $('fg-username').value.trim(), code: code, newPassword: n, confirmPassword: c })
      .then(function (res) {
        if (!res.ok) {
          P.setAlert('fg-alert', res.message);
          if (WL && res.code !== 'network') WL.fail(btn, null); else line(btn, false);
          if (codeBox && res.code === 'invalid_code') codeBox.bad();
          return;
        }
        var u = $('fg-username').value.trim(), back = function () {
          line(btn, false); backToLogin(res.message, true);
          $('login-username').value = u; $('login-password').focus();
        };
        if (WL && codeBox) codeBox.ok(function () { P.setAlert('fg-alert', ''); WL.unlocked($('fg-body'), back); }); else back();
      });
  }

  $('form-forgot').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!$('fg-step2').hidden) resetPw(); else sendCode();
  });
  $('btn-fg-resend').addEventListener('click', function () { setStep(1); P.setAlert('fg-alert', ''); $('fg-email').focus(); });
  $('btn-fg-back').addEventListener('click', function () { backToLogin(); });
  P.bindRules('fg-new');

  window.PHC37Public = { openRegister: openRegister, openForgot: openForgot };
})();
