/* PHC37 PWA — omrapp.js (PHC37-PWA-OMR-1.0.0 · 2 ธ.ค. 2569) : เวชระเบียนออนไลน์ฝั่งเจ้าหน้าที่ (omrs.html) ในแอป
 * เมนู online_mr · หน้าเว็บใช้ PHC37.api ของหน้าแม่ · เปิดคำขอตรงจากศูนย์แจ้งเตือน (sessionStorage phc37.omrOpen) */
(function () {
  'use strict';
  var P = window.PHC37;
  if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { menu: null, loaded: false };
  function fit() {
    var f = $('omr-frame'); if (!f || $('view-omr').hidden) return;
    f.style.height = Math.max(420, window.innerHeight - f.getBoundingClientRect().top) + 'px';
  }
  function open(menu) {
    S.menu = menu || S.menu;
    P.show('view-omr');
    P.setPage('omr', (S.menu && S.menu.name) || 'เวชระเบียนออนไลน์');
    try { history.pushState({ phc37View: 'omr' }, ''); } catch (e) {}
    var f = $('omr-frame');
    if (!S.loaded) { f.src = 'omrs.html?v=' + encodeURIComponent(window.PHC37_APP_VERSION || ''); S.loaded = true; }
    else {
      try { var k = sessionStorage.getItem('phc37.omrOpen'); if (k && f.contentWindow && f.contentWindow.phc37OmrOpen) { sessionStorage.removeItem('phc37.omrOpen'); f.contentWindow.phc37OmrOpen(k); } } catch (e) {}
    }
    setTimeout(fit, 0);
  }
  window.addEventListener('resize', fit);
  window.PHC37Omr = { open: open, reload: function () { var f = $('omr-frame'); if (f && S.loaded) f.contentWindow.location.reload(); } };
})();
