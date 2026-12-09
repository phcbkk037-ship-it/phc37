/* PHC37 PWA — vacapp.js (PHC37-PWA-VAC-1.0.0 · 9 ธ.ค. 2569) : ระบบวัคซีน (คลัง + จอง) ฝั่งเจ้าหน้าที่ (vac.html) ในแอป
 * เมนู vaccine (OPD + เภสัชกรรม) · หน้าเว็บใช้ PHC37.api ของหน้าแม่ · เปิดตรงจากศูนย์แจ้งเตือน (sessionStorage phc37.vacOpen = desk | stock) */
(function () {
  'use strict';
  var P = window.PHC37;
  if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { menu: null, loaded: false };
  function fit() {
    var f = $('vac-frame'); if (!f || $('view-vac').hidden) return;
    f.style.height = Math.max(420, window.innerHeight - f.getBoundingClientRect().top) + 'px';
  }
  function open(menu) {
    S.menu = menu || S.menu;
    P.show('view-vac');
    P.setPage('vac', (S.menu && S.menu.name) || 'ระบบวัคซีน');
    try { history.pushState({ phc37View: 'vac' }, ''); } catch (e) {}
    var f = $('vac-frame');
    if (!S.loaded) { f.src = 'vac.html?v=' + encodeURIComponent(window.PHC37_APP_VERSION || ''); S.loaded = true; }
    else {
      try { var k = sessionStorage.getItem('phc37.vacOpen'); if (k && f.contentWindow && f.contentWindow.phc37VacOpen) { sessionStorage.removeItem('phc37.vacOpen'); f.contentWindow.phc37VacOpen(k); } } catch (e) {}
    }
    setTimeout(fit, 0);
  }
  window.addEventListener('resize', fit);
  window.PHC37Vac = { open: open, reload: function () { var f = $('vac-frame'); if (f && S.loaded) f.contentWindow.location.reload(); } };
})();
