/* PHC37 PWA — thtime.js (PHC37-THTIME-1.0.0 · 22 ธ.ค. 2569) : ช่องเวลาแบบ 24 ชั่วโมงทุกเครื่อง
 * บางเครื่อง (ตั้งภาษาอังกฤษ) แสดง <input type="time"> เป็น AM/PM → เปลี่ยนเป็นช่องพิมพ์ "ชช:นน" ในช่องเดิม
 * - id / class / onchange / ค่า "HH:MM" เหมือนเดิม · รวมช่องที่สร้างทีหลัง · ยกเว้นช่องที่มี data-native
 * - พิมพ์ 0830 → 08:30 · 9 → 09:00 · 9.30 → 09:30 · เกิน 23:59 = ล้างช่องและขึ้นกรอบแดง
 * - ระหว่างพิมพ์ยังไม่ครบ ไม่ส่งเหตุการณ์ input ให้หน้าเดิม (เหมือนช่องเวลาเดิมที่ค่ายังว่าง)
 * - window.THT.parse("9.30") → "09:30" (ไม่ถูกต้อง = '') */
(function () {
  'use strict';
  if (window.THT) return;
  function p2(n) { return ('0' + n).slice(-2); }
  function parse(s) {
    s = String(s == null ? '' : s).trim(); if (!s) return '';
    var m = /^(\d{1,2})\s*[:.\s]\s*(\d{1,2})(?::\d{2})?$/.exec(s), h, n;
    if (m) { h = +m[1]; n = +m[2]; }
    else if (/^\d{1,2}[:.]?$/.test(s)) { h = parseInt(s, 10); n = 0; }
    else if (/^\d{3,4}$/.test(s)) { h = +s.slice(0, -2); n = +s.slice(-2); }
    else return '';
    return h > 23 || n > 59 ? '' : p2(h) + ':' + p2(n);
  }
  var st = document.createElement('style');
  st.textContent = 'input[data-th24]{font-variant-numeric:tabular-nums}input[data-th24].th24-bad{border-color:#B42318!important;box-shadow:0 0 0 2px #FBE3E0!important}';
  (document.head || document.documentElement).appendChild(st);
  function fix(el) {
    if (el.getAttribute('data-th24') !== null || el.hasAttribute('data-native')) return;
    var v = el.value || el.getAttribute('value') || '';
    el.setAttribute('data-th24', ''); el.type = 'text'; el.removeAttribute('step');
    el.setAttribute('inputmode', 'numeric'); el.setAttribute('autocomplete', 'off'); el.setAttribute('maxlength', '5');
    if (!el.getAttribute('placeholder')) el.setAttribute('placeholder', 'ชช:นน');
    if (!el.getAttribute('title')) el.setAttribute('title', 'เวลาแบบ 24 ชั่วโมง เช่น 08:30 หรือ 13:00');
    el.value = parse(v);
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches('input[type="time"]')) fix(root);
    var L = root.querySelectorAll('input[type="time"]'); for (var i = 0; i < L.length; i++) fix(L[i]);
  }
  function is(el) { return !!(el && el.getAttribute && el.getAttribute('data-th24') !== null && el.tagName === 'INPUT'); }
  function norm(el) { var raw = el.value.trim(), v = parse(raw); el.value = v; el.classList.toggle('th24-bad', !!raw && !v); }
  // ลงทะเบียนที่ window (capture) = ทำก่อนตัวรับของหน้าเดิมเสมอ
  window.addEventListener('input', function (e) {
    var el = e.target; if (!is(el)) return;
    el.classList.remove('th24-bad');
    var del = /^delete/.test(e.inputType || ''), raw = el.value;
    if (!del && raw.indexOf(':') >= 0) {
      var c = raw.indexOf(':'); raw = raw.slice(0, c).replace(/\D/g, '').slice(0, 2) + ':' + raw.slice(c + 1).replace(/\D/g, '').slice(0, 2);
      if (raw.charAt(0) === ':') raw = '';
      if (raw !== el.value) el.value = raw;
    } else if (!del) {
      var d = raw.replace(/\D/g, '').slice(0, 4);
      if (/[.\s]$/.test(raw) && d.length && d.length <= 2) raw = p2(d) + ':';
      else { if (d.length === 1 && +d > 2) d = '0' + d; raw = d.length >= 2 ? d.slice(0, 2) + ':' + d.slice(2) : d; }
      if (raw !== el.value) el.value = raw;
    }
    if (el.value && !/^\d{2}:\d{2}$/.test(el.value)) e.stopImmediatePropagation();
  }, true);
  window.addEventListener('change', function (e) { if (is(e.target)) norm(e.target); }, true);
  // บางเครื่องแตะปุ่มแล้วช่องยังไม่หลุดโฟกัส → จบการพิมพ์ให้ก่อนปุ่มทำงาน
  window.addEventListener('click', function (e) { var a = document.activeElement; if (is(a) && e.target !== a) { if (!/^(\d{2}:\d{2})?$/.test(a.value)) norm(a); a.blur(); } }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Enter' && is(e.target)) norm(e.target); }, true);
  function start() {
    scan(document.documentElement);
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) for (var k = 0; k < ms[i].addedNodes.length; k++) scan(ms[i].addedNodes[k]); }).observe(document.documentElement, { childList: true, subtree: true });
  }
  start();
  window.THT = { version: '1.0.0', parse: parse, scan: scan };
})();
