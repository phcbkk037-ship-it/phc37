/* PHC37 PWA — welcome.js (PHC37-WELCOME-1.0.0 · 28 ธ.ค. 2569) อนิเมชันหน้าเปิดเว็บ / เข้าสู่ระบบ / สมัคร / ลืมรหัสผ่าน
 * การแสดงผลล้วน: ไม่เรียกเซิร์ฟเวอร์ ไม่เก็บชื่อผู้ใช้หรือรหัสผ่าน · ไฟล์นี้โหลดไม่ได้ = หน้าเว็บทำงานแบบเดิม
 * ข้ามได้ด้วยการแตะ / คลิก / กดปุ่มใดก็ได้ · เครื่องที่ตั้งลดการเคลื่อนไหว = ข้ามทั้งหมด */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var CAN = !!(document.documentElement.animate && document.getAnimations);
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var ECG = 'M0 25H118l9 0 7-9 8 9h10l8-20 11 40 9-28 6 8H330';
  var P = {
    tick: 'M5 12.5l4.500 4.500L19 7',
    lock: '<path class="{c}" d="M8 11V7.500a4 4 0 0 1 8 0V11"/><path fill="currentColor" d="M5.500 11h13v9.500h-13z"/><path stroke="#fff" d="M12 14.500v2.500"/>',
    wrench: '<path d="M14 7a4.500 4.500 0 0 1 6-4l-3 3 1.500 2.500L21 8a4.500 4.500 0 0 1-6 4l-8 8.500-3.500-3.500z"/>'
  };
  function icon(kind, body, cls) { return '<div class="wl-ic ' + kind + ' wl-pop"><svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + body + '</svg></div>'; }
  function tick(size, d) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><path class="wl-tick" style="--d:' + d + 's" pathLength="100" d="' + P.tick + '"/></svg>'; }

  // ---------- 1) หน้าเปิดเว็บ ----------
  var FULL = 1200, QUICK = 330, left = false;
  /** ปิดหน้าเปิด: รอให้อนิเมชันครบ (นับจากที่เริ่มเล่นจริง ไม่ใช่รอเพิ่ม) แล้วตราลอยเข้าการ์ด / จางเข้าหน้าหลัก */
  function leave() {
    var b = $('boot'); if (!b || left) return;
    left = true;
    var end = function () { b.hidden = true; b.className = 'boot'; left = false; };
    if (!CAN || RM.matches || b.classList.contains('fail')) return end();
    var an = b.getAnimations({ subtree: true }), t = 0;
    an.forEach(function (a) { if (a.currentTime > t && a.currentTime < 60000) t = a.currentTime; });
    var min = b.classList.contains('full') ? FULL : QUICK, timer, done = false;
    var out = function (now) {
      if (done) return; done = true; clearTimeout(timer);
      document.removeEventListener('keydown', skip, true); b.removeEventListener('pointerdown', skip);
      var logo = b.querySelector('.boot-logo'), v = $('view-login'), to = v && !v.hidden && v.querySelector('.auth-logo'), card = $('form-login');
      if (now === true) return end();
      b.classList.add('go');
      if (to) {
        var A = logo.getBoundingClientRect(), B = to.getBoundingClientRect(), o = { duration: 430, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }, hero = v.querySelector('.login-hero');
        to.style.visibility = 'hidden';
        card.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.2,.8,.2,1)' });
        if (hero && hero.offsetWidth) hero.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.2,.8,.2,1)' });
        var mv = logo.animate([{ transform: 'none' }, { transform: 'translate(' + (B.left + B.width / 2 - A.left - A.width / 2) + 'px,' + (B.top + B.height / 2 - A.top - A.height / 2) + 'px) scale(' + (B.width / A.width) + ')' }], o);
        setTimeout(function () { to.style.visibility = ''; mv.cancel(); end(); }, 440);
      } else {
        var fd = b.querySelector('.boot-hb').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 240, fill: 'forwards' });
        setTimeout(function () { fd.cancel(); end(); }, 310);
      }
    };
    var skip = function () { out(true); };
    document.addEventListener('keydown', skip, true); b.addEventListener('pointerdown', skip);
    timer = setTimeout(out, Math.max(0, min - t));
  }

  // ---------- 2) ปุ่มระหว่างรอ / ผิด ----------
  function wait(btn, on, text) {
    if (!btn) return;
    if (on) {
      if (btn.getAttribute('aria-busy') === 'true') return;
      btn.dataset.label = btn.textContent; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.setAttribute('aria-label', text || 'กำลังดำเนินการ');
      btn.classList.add('wl-wait');
      btn.appendChild(el('<svg class="wl-ecg" viewBox="0 0 330 50" preserveAspectRatio="none" aria-hidden="true"><path class="b" d="' + ECG + '"/><path class="r" pathLength="100" d="' + ECG + '"/><path class="x" d="M14 25H142M188 25H316M156 16l18 18M174 16l-18 18"/></svg>'));
    } else {
      var s = btn.querySelector('.wl-ecg'); if (s) s.remove();
      btn.classList.remove('wl-wait', 'wl-bad'); btn.disabled = false; btn.removeAttribute('aria-busy'); btn.removeAttribute('aria-label');
    }
  }
  function shake(e) { if (!e || RM.matches) return; e.classList.remove('wl-shake'); void e.offsetWidth; e.classList.add('wl-shake'); setTimeout(function () { e.classList.remove('wl-shake'); }, 460); }
  /** ผิด: ปุ่มแดงกากบาท + การ์ดสั่น · ช่องกรอกใช้ได้ทันที */
  function fail(btn, card) {
    if (RM.matches) { wait(btn, false); return; }
    btn.disabled = false; btn.classList.add('wl-bad'); shake(card);
    try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) {}
    setTimeout(function () { wait(btn, false); }, 420);
  }

  // ---------- 3) เข้าสำเร็จ ----------
  function greet() { var h = new Date().getHours(); return h < 11 ? 'สวัสดีตอนเช้า' : h < 13 ? 'สวัสดีตอนเที่ยง' : h < 16 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น'; }
  function firstName(full) {
    var s = String(full || '').trim(), pre = ['ว่าที่ร้อยตรีหญิง', 'ว่าที่ร้อยตรี', 'ว่าที่ ร.ต.หญิง', 'ว่าที่ ร.ต.', 'นางสาว', 'น.ส.', 'นาง', 'นาย', 'ทพญ.', 'ทพ.', 'นพ.', 'พญ.', 'ภก.', 'ภญ.', 'ดร.'];
    for (var i = 0; i < pre.length; i++) if (s.indexOf(pre[i]) === 0 && s.length > pre[i].length + 1) { s = s.slice(pre[i].length).trim(); break; }
    s = s.split(/\s+/)[0] || '';
    return s ? 'คุณ' + s : '';
  }
  /** go() = วาดหน้าหลัก (เรียกเสมอ 1 ครั้ง ไม่ว่าอนิเมชันจะเล่นหรือถูกข้าม) */
  function success(btn, user, go) {
    if (!CAN || RM.matches) { wait(btn, false); go(); return; }
    var r = btn.getBoundingClientRect(), t = [], gone = false, ran = false;
    var d = el('<div class="wl-done" role="status" style="--x:' + (r.left + r.width / 2) + 'px;--y:' + (r.top + r.height / 2) + 'px"><span class="wl-ok wl-pop" style="--d:.1s">' + tick(62, .22) + '</span><b class="wl-up" style="--d:.2s">' + greet() + '</b><span class="nm wl-up" style="--d:.26s">' + esc(firstName(user && (user.fullName || user.username))) + '</span></div>');
    var run = function () { if (ran) return; ran = true; wait(btn, false); try { go(); } catch (e) { d.remove(); throw e; } };
    var close = function () { if (gone) return; gone = true; t.forEach(clearTimeout); document.removeEventListener('keydown', close, true); d.remove(); run(); };
    document.body.appendChild(d);
    d.addEventListener('pointerdown', close); document.addEventListener('keydown', close, true);
    t.push(setTimeout(run, 380), setTimeout(function () { d.classList.add('off'); }, 710), setTimeout(close, 1050));
  }

  // ---------- 4) แผงสถานะแทนช่องกรอก (การ์ดสูงเท่าเดิม) ----------
  function panel(hide, html, id) {
    var h = hide.offsetHeight, p = $(id); if (p) p.remove();
    p = el('<div class="wl-panel" id="' + id + '">' + html + '</div>'); if (h) p.style.minHeight = h + 'px';
    hide.hidden = true; hide.parentNode.insertBefore(p, hide); return p;
  }
  function unpanel(hide, id) { var p = $(id); if (p) p.remove(); hide.hidden = false; }
  function locked(msg) {
    var m = /ถึง\s*(.+?)\s*น?\.?\s*$/.exec(String(msg || '')), at = m ? m[1].replace(/\s*น\.?$/, '') : '';
    return icon('r', P.lock.replace('{c}', 'wl-shut')) + '<h2 class="wl-up" style="--d:.2s">ล็อกบัญชีชั่วคราว</h2><p class="wl-up" style="--d:.26s">ใส่รหัสผ่านผิดหลายครั้ง' + (at ? '<br>เข้าได้อีกครั้งหลัง <b>' + esc(at) + ' น.</b>' : '<br>กรุณารอ 15 นาที') + '</p><button type="button" class="btn btn-ghost btn-block wl-up" style="--d:.34s" data-wl="back">เข้าด้วยบัญชีอื่น</button>';
  }
  function maint(msg) {
    return icon('y', P.wrench, 'wl-wrench') + '<h2 class="wl-up" style="--d:.2s">ปิดปรับปรุงชั่วคราว</h2><p class="wl-up" style="--d:.26s">รหัสผ่านของคุณถูกต้องแล้ว<br>' + esc(msg && msg !== 'ระบบปิดปรับปรุงชั่วคราว' ? msg : 'เข้าใช้งานได้เมื่อเปิดระบบ') + '</p><button type="button" class="btn btn-primary btn-block wl-up" style="--d:.34s" data-wl="retry">ลองอีกครั้ง</button><button type="button" class="btn btn-ghost btn-block wl-up" style="--d:.38s;margin-top:8px" data-wl="back">เข้าด้วยบัญชีอื่น</button>';
  }
  function sent(id, email) {
    var li = function (n, g, t, s, d) { return '<li class="wl-up" style="--d:' + d + 's"><span class="wl-dot ' + (g ? 'g' : '') + '">' + (g ? tick(22, .95) : n) + '</span><b>' + t + '</b><small>' + s + '</small></li>'; };
    return '<div class="wl-plane" aria-hidden="true"><svg width="316" height="150" viewBox="0 0 316 150"><path class="wl-trail" d="M20 118C90 128 120 20 185 58S270 60 316 2"/></svg><svg class="wl-fly" viewBox="0 0 54 54"><path fill="#3DA852" d="M2 27L6 6l46 21L6 48z"/><path fill="#15703A" d="M2 27h50L6 48z"/></svg></div>' +
      '<div role="status"><h2 class="wl-up" style="--d:.5s">ส่งคำขอแล้ว</h2><p class="wl-up" style="--d:.55s">เลขคำขอ <b>' + esc(id) + '</b></p></div><ul class="wl-steps">' +
      li(1, true, 'ส่งคำขอแล้ว', 'เมื่อสักครู่', .62) + li(2, false, 'ผู้ดูแลระบบอนุมัติ', 'รอดำเนินการ', .7) + li(3, false, 'รับรหัสผ่านชั่วคราวทางอีเมล', esc(email), .78) + '</ul>';
  }
  function mail() {
    return '<div class="wl-mail" aria-hidden="true"><svg width="150" height="106" viewBox="0 0 120 85"><path class="wl-back" fill="#3DA852" stroke="#15703A" stroke-width="2.500" stroke-linejoin="round" d="M6 24h108L60-10z"/><path fill="#CFE3D4" d="M6 24h108v56H6z"/><path class="wl-letter" fill="#fff" stroke="#9CCBA8" stroke-width="2" d="M18 14h84v52H18z"/><path fill="#EAF6EC" stroke="#15703A" stroke-width="2.500" stroke-linejoin="round" d="M6 24l54 34 54-34v56H6z"/><path class="wl-flap" fill="#3DA852" stroke="#15703A" stroke-width="2.500" stroke-linejoin="round" d="M6 24h108L60 60z"/></svg></div>';
  }
  /** จดหมายเข้าซองแล้วบินออก แล้วค่อย next() */
  function sendMail(hide, next) {
    if (RM.matches) return next();
    var p = panel(hide, mail(), 'wl-fg');
    setTimeout(function () { var m = p.querySelector('.wl-mail'); if (m) m.classList.add('fly'); }, 780);
    setTimeout(function () { unpanel(hide, 'wl-fg'); next(); }, 1240);
  }
  function unlocked(hide, next) {
    if (RM.matches) return next();
    panel(hide, icon('g', P.lock.replace('{c}', 'wl-open')) + '<h2 class="wl-up" style="--d:.15s" role="status">ตั้งรหัสผ่านใหม่แล้ว</h2><p class="wl-up" style="--d:.2s">กำลังพากลับหน้าเข้าสู่ระบบ</p>', 'wl-fg');
    setTimeout(function () { unpanel(hide, 'wl-fg'); next(); }, 1150);
  }

  // ---------- 5) ช่องรหัส 6 หลัก ----------
  function codeBoxes(inp) {
    if (!inp || inp.dataset.wl) return null;
    inp.dataset.wl = '1'; inp.classList.remove('code-input');
    var w = document.createElement('span'), bx = document.createElement('span'); w.className = 'wl-code'; bx.className = 'wl-boxes'; bx.setAttribute('aria-hidden', 'true'); bx.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp); w.appendChild(bx);
    var draw = function () {
      var v = inp.value.replace(/\D/g, '').slice(0, 6); if (inp.value !== v) inp.value = v;
      Array.prototype.forEach.call(bx.children, function (b, i) { var c = v[i] || ''; if (b.textContent !== c) { b.textContent = ''; if (c) { var s = document.createElement('span'); s.textContent = c; b.appendChild(s); } } b.className = (c ? 'on' : '') + (i === Math.min(v.length, 5) ? ' at' : ''); });
      bx.classList.remove('bad');
    };
    inp.addEventListener('input', draw); inp.addEventListener('focus', function () { try { inp.setSelectionRange(6, 6); } catch (e) {} });
    draw();
    return { draw: draw,
      bad: function () { bx.classList.add('bad'); shake(bx); setTimeout(function () { if (bx.classList.contains('bad')) { inp.value = ''; draw(); inp.focus(); } }, RM.matches ? 0 : 900); },
      ok: function (next) { if (RM.matches) return next(); Array.prototype.forEach.call(bx.children, function (b, i) { setTimeout(function () { b.classList.add('ok'); }, i * 55); }); setTimeout(next, 450); } };
  }

  // ---------- 6) ข้อผิดพลาดรายช่อง (สมัคร) ----------
  function fieldErr(input, msg) {
    var f = input.closest('.field'); if (!f) return null;
    f.classList.add('wl-err'); var m = f.querySelector('.wl-msg'); if (!m) { m = document.createElement('span'); m.className = 'wl-msg'; m.setAttribute('role', 'alert'); f.appendChild(m); }
    m.textContent = msg; input.setAttribute('aria-invalid', 'true');
    if (!input.dataset.wlE) { input.dataset.wlE = '1'; ['input', 'change'].forEach(function (ev) { input.addEventListener(ev, function () { clearErr(f); }); }); }
    return f;
  }
  function clearErr(root) {
    var a = root.classList && root.classList.contains('wl-err') ? [root] : root.querySelectorAll('.wl-err');
    Array.prototype.forEach.call(a, function (f) { f.classList.remove('wl-err'); var m = f.querySelector('.wl-msg'); if (m) m.remove(); var i = f.querySelector('[aria-invalid]'); if (i) i.removeAttribute('aria-invalid'); });
  }
  /** เลื่อนไปช่องแรกที่ขาด แล้วสั่น */
  function showFirst(f) {
    if (!f) return;
    f.scrollIntoView({ block: 'center', behavior: RM.matches ? 'auto' : 'smooth' });
    setTimeout(function () { shake(f); var i = f.querySelector('input:not([hidden]),select,textarea'); if (i) i.focus({ preventScroll: true }); }, RM.matches ? 0 : 320);
  }

  // ---------- 7) เตือนระหว่างพิมพ์: แป้นไทย · อีเมลในช่องชื่อผู้ใช้ · Caps Lock ----------
  var KEY = {};
  [['ๅ/-ภถุึคตจขช', '1234567890-='], ['ๆไำพะัีรนยบล', 'qwertyuiop[]'], ['ฟหกดเ้่าสวง', "asdfghjkl;'"], ['ผปแอิืทมใฝ', 'zxcvbnm,./'],
    ['+๑๒๓๔ู฿๕๖๗๘๙', '!@#$%^&*()_+'], ['๐"ฎฑธํ๊ณฯญฐ,', 'QWERTYUIOP{}'], ['ฤฆฏโฌ็๋ษศซ.', 'ASDFGHJKL:"'], ['()ฉฮฺ์?ฒฬฦ', 'ZXCVBNM<>?']].forEach(function (r) {
    var a = Array.from(r[0]), b = Array.from(r[1]); a.forEach(function (c, i) { if (/[\u0E00-\u0E7F]/.test(c)) KEY[c] = b[i]; });
  });
  /** แป้นไทยเกษมณี → อังกฤษ */
  function toEn(s) {
    s = String(s || ''); var th = /[\u0E00-\u0E7F]/.test(s);   // พิมพ์ด้วยแป้นไทย: ปุ่มเลข 2 และ 3 ออกมาเป็น / และ - (ไม่ใช่อักษรไทย) ต้องแปลงกลับด้วย
    return Array.from(s).map(function (c) { return KEY[c] || (th && c === '/' ? '2' : th && c === '-' ? '3' : c); }).join('');
  }
  function hintOf(input, kind, html, fn) {
    var f = input.closest('.field'), h = f && f.querySelector('.wl-hint'); if (!f) return;
    if (!kind) { if (h) h.remove(); return; }
    if (h && h.dataset.k === kind) { if (fn) fn(h); return; }
    if (h) h.remove();
    h = el('<div class="wl-hint" role="status" data-k="' + kind + '">' + html + '</div>'); f.appendChild(h); if (fn) fn(h);
  }
  var TH = '<span class="wl-key" aria-hidden="true"><i>ก</i><i>A</i></span><span>แป้นพิมพ์เป็นภาษาไทยอยู่</span>';
  function watchUser(input) {
    if (!input) return;
    input.addEventListener('input', function () {
      var v = input.value;
      if (/[\u0E00-\u0E7F]/.test(v)) hintOf(input, 'th', TH + '<button type="button"></button>', function (h) {
        var b = h.querySelector('button'); b.textContent = 'แปลงเป็น ' + toEn(v);
        b.onclick = function (e) { e.preventDefault(); input.value = toEn(input.value).trim(); input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); };
      });
      else if (v.indexOf('@') >= 0) hintOf(input, 'em', '<span class="wl-key" aria-hidden="true"><i>@</i><i>✕</i></span><span>ช่องนี้ใช้ชื่อผู้ใช้ ไม่ใช่อีเมล</span>');
      else hintOf(input, '');
    });
  }
  function watchPass(input) {
    if (!input) return;
    var caps = false;
    var see = function () {
      if (/[\u0E00-\u0E7F]/.test(input.value)) hintOf(input, 'th', TH);
      else if (caps) hintOf(input, 'cp', '<span class="wl-key" aria-hidden="true"><i>a</i><i>A</i></span><span>Caps Lock เปิดอยู่ ตัวอักษรจะเป็นตัวใหญ่</span>');
      else hintOf(input, '');
    };
    ['keydown', 'keyup'].forEach(function (ev) { input.addEventListener(ev, function (e) { if (e.getModifierState) { var c = e.getModifierState('CapsLock'); if (c !== caps) { caps = c; see(); } } }); });
    input.addEventListener('input', see); input.addEventListener('blur', function () { if (caps) { caps = false; see(); } });
  }
  /** กดเข้าสู่ระบบทั้งที่ยังมีคำเตือน: หยุดให้ดูก่อน 1 ครั้ง · กดซ้ำด้วยค่าเดิม = ส่งตามปกติ */
  var held = '';
  function hold(input) {
    var v = input.value.trim(); if (!/[\u0E00-\u0E7F@]/.test(v) || held === v) { held = ''; return false; }
    held = v; input.dispatchEvent(new Event('input', { bubbles: true })); shake(input.closest('.field')); input.focus(); return true;
  }

  window.PHC37Welcome = { leave: leave, wait: wait, fail: fail, shake: shake, success: success, panel: panel, unpanel: unpanel, locked: locked, maint: maint, sent: sent, sendMail: sendMail, unlocked: unlocked,
    codeBoxes: codeBoxes, fieldErr: fieldErr, clearErr: clearErr, showFirst: showFirst, watchUser: watchUser, watchPass: watchPass, hold: hold, toEn: toEn, firstName: firstName, version: 'PHC37-WELCOME-1.0.0' };
})();
