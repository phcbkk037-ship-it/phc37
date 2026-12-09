/* PHC37 PWA — thdate.js (PHC37-THDATE-1.2.0 · 9 ธ.ค. 2569 · 1.2.0 data-fixtime: ข้อความ "dd/mm/yyyy HH:mm(:ss)" จากเซิร์ฟเวอร์ → "dd/mm/yyyy HH:mm น." ตอนแสดงผล · 1.1.0 ตั้งค่าช่องด้วยโค้ด → ช่อง พ.ศ. ตามทันที) : วันที่แบบ dd/mm/yyyy พ.ศ. สำหรับหน้าในแอป (iframe) และหน้าเดี่ยว
 * ผู้ใช้ 9 ธ.ค.: ทุกจุดที่เป็นวันเดือนปี = dd/mm/yyyy พ.ศ. · มีเวลา = "dd/mm/yyyy HH:mm น." · หัวรายงานพิมพ์ใช้แบบเต็มได้
 * - แปลง <input type="date"> ทุกช่องในหน้าให้อัตโนมัติ (รวมช่องที่สร้างทีหลัง): ซ่อนช่องเดิม (ยังเก็บค่า YYYY-MM-DD และยิง change เหมือนเดิม)
 *   แล้วแสดงช่องใหม่ "วว/ดด/ปปปป" พิมพ์ได้ (เติม / ให้เอง) + ปฏิทิน พ.ศ. · ยกเว้นช่องที่มี data-native
 * - window.THD: fmt(iso) → "09/12/2569" · fmtDT(iso) → "09/12/2569 13:05 น." (เวลาไทย) · parse("09/12/2569") → "2026-12-09" · full(iso) → "9 ธันวาคม 2569"
 */
(function () {
  'use strict';
  if (window.THD) return;
  var MF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var WD = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  function p2(n) { return ('0' + n).slice(-2); }
  function ymd(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || '')); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; }
  /** "YYYY-MM-DD…" → "dd/mm/yyyy" (พ.ศ.) · ค่าที่มีเวลา (ISO เต็ม) จะใช้วันที่ตามเวลาไทย */
  function fmt(v) {
    if (!v) return '';
    if (/T\d{2}:\d{2}/.test(String(v)) && /Z|[+-]\d{2}:?\d{2}$/.test(String(v))) { var t = Date.parse(v); if (!isNaN(t)) v = new Date(t + 7 * 3600000).toISOString(); }
    var p = ymd(v); return p ? p2(p.d) + '/' + p2(p.m) + '/' + (p.y + 543) : '';
  }
  function fmtDT(v) {
    if (!v) return '';
    var t = Date.parse(v); if (isNaN(t)) return fmt(v);
    var b = new Date(t + 7 * 3600000);
    return p2(b.getUTCDate()) + '/' + p2(b.getUTCMonth() + 1) + '/' + (b.getUTCFullYear() + 543) + ' ' + p2(b.getUTCHours()) + ':' + p2(b.getUTCMinutes()) + ' น.';
  }
  function full(v) { var p = ymd(v); return p ? p.d + ' ' + MF[p.m - 1] + ' ' + (p.y + 543) : ''; }
  /** "dd/mm/yyyy" พ.ศ. (หรือ 8 หลักติดกัน) → "YYYY-MM-DD" · ไม่ถูกต้อง = '' */
  function parse(s) {
    var d = String(s || '').replace(/\D/g, ''); if (d.length !== 8) return '';
    var dd = +d.slice(0, 2), mm = +d.slice(2, 4), yy = +d.slice(4) - 543;
    if (yy < 1800 || yy > 2300) return '';
    var t = new Date(Date.UTC(yy, mm - 1, dd));
    if (t.getUTCDate() !== dd || t.getUTCMonth() !== mm - 1) return '';
    return t.toISOString().slice(0, 10);
  }
  /** พิมพ์ตัวเลข → เติม / ให้เอง */
  function mask(s) { var d = String(s || '').replace(/\D/g, '').slice(0, 8); return d.length > 4 ? d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4) : d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }
  function today() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); }

  // ---------- ปฏิทิน ----------
  var CSS = '.thd-wrap{display:inline-flex;align-items:stretch;gap:0;position:relative;max-width:100%}.thd-wrap input.thd-v{min-width:118px;font-variant-numeric:tabular-nums}' +
    '.thd-wrap .thd-b{border:1px solid #cbd5d1;border-left:0;background:#fff;border-radius:0 8px 8px 0;padding:0 8px;cursor:pointer;font-size:15px}.thd-wrap input.thd-v{border-top-right-radius:0!important;border-bottom-right-radius:0!important}' +
    '.thd-pop{position:absolute;z-index:9999;background:#fff;border:1px solid #cbd5d1;border-radius:12px;box-shadow:0 10px 30px #0003;padding:10px;width:272px;font-family:inherit;font-size:14px;color:#17201A}' +
    '.thd-h{display:flex;align-items:center;gap:6px;margin-bottom:6px}.thd-h b{flex:1;text-align:center}.thd-h button{border:1px solid #cbd5d1;background:#fff;border-radius:8px;width:30px;height:30px;cursor:pointer;font-size:16px}' +
    '.thd-g{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}.thd-g span{font-size:12px;color:#64748b;padding:3px 0}.thd-g button{border:0;background:#f4f6f4;border-radius:7px;height:32px;cursor:pointer;font-size:14px}' +
    '.thd-g button.t{outline:1.5px solid #15703A}.thd-g button.s{background:#15703A;color:#fff;font-weight:700}.thd-g button:disabled{opacity:.3;cursor:default}' +
    '.thd-f{display:flex;justify-content:space-between;margin-top:8px}.thd-f button{border:0;background:none;color:#15703A;font-weight:700;cursor:pointer;font-size:14px}';
  function css() { if (document.getElementById('thd-css')) return; var s = document.createElement('style'); s.id = 'thd-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  var POP = null;
  function closePop() { if (POP) { POP.el.remove(); POP = null; } }
  function openPop(inp, vis) {
    closePop(); css();
    var cur = ymd(inp.value) || ymd(today()), sel = ymd(inp.value), tdy = today();
    var st = { y: cur.y, m: cur.m };
    var el = document.createElement('div'); el.className = 'thd-pop';
    function draw() {
      var first = new Date(Date.UTC(st.y, st.m - 1, 1)).getUTCDay(), n = new Date(Date.UTC(st.y, st.m, 0)).getUTCDate(), h = '';
      h += '<div class="thd-h"><button type="button" data-k="py" title="ปีก่อน">«</button><button type="button" data-k="pm" title="เดือนก่อน">‹</button><b>' + MF[st.m - 1] + ' ' + (st.y + 543) + '</b><button type="button" data-k="nm" title="เดือนถัดไป">›</button><button type="button" data-k="ny" title="ปีถัดไป">»</button></div><div class="thd-g">';
      WD.forEach(function (w) { h += '<span>' + w + '</span>'; });
      for (var i = 0; i < first; i++) h += '<span></span>';
      for (var d = 1; d <= n; d++) {
        var v = st.y + '-' + p2(st.m) + '-' + p2(d), off = (inp.min && v < inp.min) || (inp.max && v > inp.max);
        h += '<button type="button" data-d="' + v + '" class="' + (v === tdy ? 't ' : '') + (sel && v === inp.value ? 's' : '') + '"' + (off ? ' disabled' : '') + '>' + d + '</button>';
      }
      h += '</div><div class="thd-f"><button type="button" data-k="today">วันนี้</button>' + (inp.required ? '' : '<button type="button" data-k="clear">ล้าง</button>') + '<button type="button" data-k="close">ปิด</button></div>';
      el.innerHTML = h;
    }
    el.addEventListener('mousedown', function (e) { e.preventDefault(); });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.getAttribute('data-k'), d = b.getAttribute('data-d');
      if (d) { setVal(inp, vis, d); closePop(); return; }
      if (k === 'pm' || k === 'nm') { st.m += k === 'pm' ? -1 : 1; if (st.m < 1) { st.m = 12; st.y--; } if (st.m > 12) { st.m = 1; st.y++; } }
      else if (k === 'py' || k === 'ny') st.y += k === 'py' ? -1 : 1;
      else if (k === 'today') { setVal(inp, vis, tdy); closePop(); return; }
      else if (k === 'clear') { setVal(inp, vis, ''); closePop(); return; }
      else if (k === 'close') { closePop(); return; }
      draw();
    });
    draw();
    document.body.appendChild(el);
    var r = vis.getBoundingClientRect(), top = r.bottom + window.scrollY + 4, left = r.left + window.scrollX;
    if (left + 280 > window.scrollX + document.documentElement.clientWidth) left = Math.max(4, window.scrollX + document.documentElement.clientWidth - 284);
    el.style.top = top + 'px'; el.style.left = left + 'px';
    POP = { el: el, inp: inp };
  }
  function setVal(inp, vis, v) {
    var old = inp.value;
    inp.value = v; vis.value = fmt(v);
    if (old !== v) { inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  document.addEventListener('mousedown', function (e) { if (POP && !POP.el.contains(e.target) && !(e.target.closest && e.target.closest('.thd-wrap'))) closePop(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });

  /** แปลงช่อง <input type="date"> เป็นช่อง พ.ศ. */
  function enhance(inp) {
    if (inp.dataset.thd || inp.hasAttribute('data-native')) return;
    inp.dataset.thd = '1'; css();
    var wrap = document.createElement('span'); wrap.className = 'thd-wrap';
    var vis = document.createElement('input');
    vis.type = 'text'; vis.className = (inp.className || '') + ' thd-v'; vis.setAttribute('inputmode', 'numeric'); vis.setAttribute('autocomplete', 'off');
    vis.placeholder = 'วว/ดด/ปปปป'; vis.maxLength = 10; vis.value = fmt(inp.value);
    if (inp.id) vis.id = inp.id + '_th';
    if (inp.getAttribute('style')) vis.setAttribute('style', inp.getAttribute('style'));
    if (inp.disabled) vis.disabled = true;
    vis.title = 'วันที่ พ.ศ. (วัน/เดือน/ปี)';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'thd-b'; btn.textContent = '📅'; btn.title = 'เลือกจากปฏิทิน'; btn.tabIndex = -1;
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp); wrap.appendChild(vis); wrap.appendChild(btn);
    inp.style.display = 'none';
    try {   // 1.1.0 หน้าเดิมตั้งค่าด้วยโค้ด (input.value = 'YYYY-MM-DD') → ช่องที่เห็นเปลี่ยนตาม
      var D = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      Object.defineProperty(inp, 'value', { configurable: true, get: function () { return D.get.call(inp); }, set: function (v) { D.set.call(inp, v); vis.value = fmt(D.get.call(inp)); } });
    } catch (e) {}
    vis.addEventListener('input', function () { var m = mask(vis.value); if (m !== vis.value) vis.value = m; });
    vis.addEventListener('change', function (e) {
      e.stopPropagation();
      var v = vis.value.trim();
      if (!v) { if (!inp.required) setVal(inp, vis, ''); else vis.value = fmt(inp.value); return; }
      var iso = parse(v);
      if (!iso || (inp.min && iso < inp.min) || (inp.max && iso > inp.max)) { vis.value = fmt(inp.value); vis.style.outline = '2px solid #dc2626'; setTimeout(function () { vis.style.outline = ''; }, 1200); return; }
      setVal(inp, vis, iso);
    });
    vis.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); openPop(inp, vis); } if (e.key === 'Enter') vis.blur(); });
    btn.addEventListener('click', function (e) { e.preventDefault(); if (POP && POP.inp === inp) closePop(); else openPop(inp, vis); });
    vis.addEventListener('dblclick', function () { openPop(inp, vis); });
  }
  function scan(root) { var L = (root || document).querySelectorAll ? (root || document).querySelectorAll('input[type="date"]') : []; for (var i = 0; i < L.length; i++) enhance(L[i]); }
  // 1.2.0 ผู้ใช้เลือก (9 ธ.ค. ข้อ ข.): แปลงเฉพาะตอนแสดงผล — ข้อมูลและค่าที่ส่งกลับเซิร์ฟเวอร์ไม่เปลี่ยน (ไม่แตะช่องกรอก)
  var FIX = !!(document.currentScript && document.currentScript.hasAttribute('data-fixtime'));
  var RX = /(\d{2}\/\d{2}\/2[45]\d{2})\s+(\d{1,2}):(\d{2})(?::\d{2})?(?![\d:])(?!\s*(?:น\.|[-–]))/g;
  function fixTime(t) { return String(t).replace(RX, function (x, d, h, mi) { return d + ' ' + p2(+h) + ':' + mi + ' น.'; }); }
  function fixNode(n) {
    if (n.nodeType === 3) { var v = n.nodeValue; if (v && v.length > 15 && RX.test(v)) { RX.lastIndex = 0; var w = fixTime(v); if (w !== v) n.nodeValue = w; } RX.lastIndex = 0; return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION)$/.test(n.nodeName) || n.isContentEditable) return;
    var tw = document.createTreeWalker(n, 4, null), x, L = [];
    while ((x = tw.nextNode())) { var pn = x.parentNode && x.parentNode.nodeName; if (pn !== 'SCRIPT' && pn !== 'STYLE' && pn !== 'TEXTAREA' && pn !== 'OPTION') L.push(x); }
    for (var i = 0; i < L.length; i++) fixNode(L[i]);
  }
  function start() {
    scan(document);
    if (FIX) fixNode(document.body);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        if (FIX && ms[i].type === 'characterData') { fixNode(ms[i].target); continue; }
        for (var j = 0; j < ms[i].addedNodes.length; j++) {
          var n = ms[i].addedNodes[j];
          if (FIX) fixNode(n);
          if (n.nodeType !== 1) continue;
          if (n.matches && n.matches('input[type="date"]')) enhance(n); else scan(n);
        }
      }
      if (POP && !document.body.contains(POP.inp)) closePop();
    }).observe(document.body, { childList: true, subtree: true, characterData: FIX });
  }
  window.THD = { fmt: fmt, fmtDT: fmtDT, full: full, parse: parse, mask: mask, enhance: enhance, scan: scan, fixTime: fixTime };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
