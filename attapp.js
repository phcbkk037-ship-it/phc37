/* PHC37 PWA — attapp.js (PHC37-PWA-ATT-1.0.0 · 22 ธ.ค. 2569) : ระบบบันทึกเวลาสำรอง ฝั่งหลังบ้าน (att.html) ในแอป
 * เมนู attendance_backup (superadmin + ตำแหน่งที่ superadmin ให้สิทธิ์) · หน้าเว็บใช้ PHC37.api ของหน้าแม่ (token ไม่ออกจากหน้าแม่) */
(function () {
  'use strict';
  var P = window.PHC37;
  if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { menu: null, loaded: false };
  function fit() {
    var f = $('att-frame'); if (!f || $('view-att').hidden) return;
    f.style.height = Math.max(420, window.innerHeight - f.getBoundingClientRect().top) + 'px';
  }
  function open(menu) {
    S.menu = menu || S.menu;
    P.show('view-att');
    P.setPage('att', (S.menu && S.menu.name) || 'บันทึกเวลาสำรอง');
    try { history.pushState({ phc37View: 'att' }, ''); } catch (e) {}
    var f = $('att-frame');
    if (!S.loaded) { f.src = 'att.html?v=' + encodeURIComponent(window.PHC37_APP_VERSION || ''); S.loaded = true; }
    setTimeout(fit, 0);
  }
  window.addEventListener('resize', fit);
  window.PHC37Att = { open: open, reload: function () { var f = $('att-frame'); if (f && S.loaded) f.contentWindow.location.reload(); } };
})();
