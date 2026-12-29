/* PHC37 PWA — ovoff.js (1.0.0 · 28 ธ.ค. 2569) : ปิดหน้าภาพรวมเดิมของแต่ละระบบ หลังย้ายไปกระดานภาพรวม
 * superadmin ปิด/เปิดเป็นรายระบบจากกระดาน (ปุ่มตั้งค่า) → Edge บอกมากับทุกคำตอบ → PHC37.closed('<ระบบ>')
 * หน้าของระบบบอกค่าไว้ก่อนโหลดไฟล์นี้: window.PHC37_OV = { app, page: หน้าภาพรวม, land: หน้าที่เปิดแทน, fn: ชื่อฟังก์ชันเปลี่ยนหน้า, home: 1 = มือถือยังใช้หน้านี้เป็นหน้าแรก }
 * ตอนปิด: ซ่อนเมนูภาพรวม · ทุกทางที่พาไปหน้าภาพรวม (หน้าที่จำไว้ / ปุ่มกลับ) ไปหน้า land แทน · ตัวเลขบนเมนูมาจาก window.PHC37Light(lt)
 * ตอนเปิดกลับ: ใช้หน้าเดิมได้ทันที ไม่ต้องโหลดใหม่ */
(function () {
  'use strict';
  var C = window.PHC37_OV; if (!C) return;
  var P = null; try { P = window.parent !== window ? window.parent.PHC37 : null; } catch (e) {}
  function closed() { try { return !!(P && P.closed && P.closed(C.app)); } catch (e) { return false; } }
  function off() { return closed() && !(C.home && window.MK && window.MK.on); }
  function land() { return typeof C.land === 'function' ? C.land() : C.land; }
  var st = document.createElement('style'); st.textContent = 'html.ov-off button[data-page="' + C.page + '"]:not(#_a):not(#_b),html.ov-off button[data-view="' + C.page + '"]:not(#_a):not(#_b){display:none!important}'; document.head.appendChild(st);
  function sync() { document.documentElement.classList.toggle('ov-off', off()); }
  window.PHC37_OFF = off; window.PHC37OvSync = sync; sync(); window.addEventListener('resize', sync);

  // ---------- ตัวเลขที่หน้าต้องใช้ (S.dash) : ค่าว่างจากการบันทึกตอนปิด = คงของเดิม · เติมรูปแบบให้ครบเสมอ ----------
  var len = function (n) { return { length: Number(n) || 0 }; };
  var SHAPE = {
    eld: function (d) { return Object.assign({ stats: { none: 0, incomplete: 0 }, follow: { open: 0, urgent: 0, persons: 0, urgentPersons: 0 } }, d); },
    oss: function (d) { return Object.assign({ stats: { none: 0, incomplete: 0 }, follow: { open: 0, urgent: 0 } }, d); },
    cnr: function (d) { return Object.assign({ follow: { persons: 0 }, programs: { overdue: 0 }, active: 0 }, d, { urgentList: len(d.urgent) }); },
    cdc: function (d) { return Object.assign({}, d, { due: len(d.due) }); },
    adp: function (d) { return Object.assign({ owedPersons: 0 }, d, { needClose: len(d.needClose), slots: null, reserveN: Number(d.reserve) || 0 }); }
  };
  var shape = function (d) { return d && d.light && !d._ok ? Object.assign(SHAPE[C.app] ? SHAPE[C.app](d) : Object.assign({}, d), { _ok: 1 }) : d; };
  /* global S */
  if (C.dash && typeof S !== 'undefined') {
    var cur = S.dash;
    Object.defineProperty(S, 'dash', { configurable: true, enumerable: true, get: function () { return cur; }, set: function (v) { if (v) cur = shape(v); else if (!closed()) cur = v; } });
  }
  window.PHC37Light = function (lt) {
    if (!C.dash || typeof S === 'undefined' || !closed()) return;
    var old = S.dash && S.dash.light ? S.dash : { fy: S.dash && S.dash.fy, today: S.dash && S.dash.today };
    S.dash = Object.assign({}, old, lt, { light: 1, _ok: 0 });
    try { (window.updateBadges || window.updateBadge || function () {})(); if (C.light) C.light(lt); } catch (e) { console.error(e); }
  };

  // ตอนปิด: หลังบันทึก บางหน้าขอภาพรวมใหม่เพื่ออัปเดตตัวเลขบนเมนู (โหลดทั้งระบบ) → ไม่ต้องขอ · ตัวเลขชุดใหม่มาทาง PHC37Light แทน
  if (C.dash && typeof window.api === 'function') { var api0 = window.api; window.api = function (fn) { return fn === 'apiDashboard' && closed() ? Promise.resolve(S.dash || { light: 1 }) : api0.apply(this, arguments); }; }

  // ---------- เปลี่ยนหน้า ----------
  var name = C.fn || 'go', org = window[name];
  if (typeof org === 'function') window[name] = function (p) {
    var a = Array.prototype.slice.call(arguments); sync();
    if (p === C.page) { if (off()) a[0] = land(); else if (C.dash && typeof S !== 'undefined' && S.dash && S.dash.light) { cur = null; } }
    return org.apply(this, a);
  };
})();
