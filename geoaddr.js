/* PHC37 PWA — geoaddr.js (PHC37-GEOADDR-1.0.0 · 11 ธ.ค. 2569)
 * ตัวเลือกที่อยู่กลาง: เปลี่ยนช่องพิมพ์ จังหวัด / เขต(อำเภอ) / แขวง(ตำบล) / รหัสไปรษณีย์ เป็นตัวเลือกต่อกัน + เติมรหัสไปรษณีย์ให้
 * + พิมพ์รหัสไปรษณีย์แล้วเลือกจังหวัด/เขตให้ (แขวงเหลือเฉพาะในรหัสนั้น)
 * ใช้กับ: Patient Kit (เวชระเบียนกลาง + ADP ARV CDC CNR ผู้สูงอายุ IC IMC LTC NCD ระบบส่งต่อ WBC) · SCR · LTC ฟอร์มเพิ่มบ้าน/ข้อมูลบ้าน
 * หลักการ (ผู้ใช้ตัดสิน 11/12/2569):
 *   - ช่องเดิมยังอยู่ (ซ่อนไว้) และยังเป็นค่าที่ระบบอ่านไปบันทึก → ไม่ต้องแก้ส่วนบันทึกของแต่ละระบบ · ไม่แก้ Edge / SQL
 *   - เก็บเป็นชื่อล้วน (ไม่มีคำนำหน้า แขวง/เขต) แบบเดียวกับเวชระเบียนออนไลน์
 *   - ไม่แก้ค่าเดิมเอง: ค่าเก่าที่พิมพ์ไว้ (เช่น "แขวงสวนหลวง") จับคู่แสดงเป็นตัวเลือกได้ แต่ไม่เขียนทับจนกว่าเจ้าหน้าที่จะเลือกใหม่
 *     (Patient Kit ส่งช่องที่เปลี่ยนกลับเวชระเบียนกลาง — ไม่ให้เกิดการส่งกลับ/แจ้งเตือนที่ไม่ได้ตั้งใจ)
 *   - ค่าที่ไม่อยู่ในรายการ → "ค่าเดิม (พิมพ์เอง)" แสดงช่องพิมพ์ให้แก้ได้ · มีตัวเลือก "อื่น ๆ (พิมพ์เอง)" ทุกช่อง
 * ข้อมูล: geo/index.json · geo/p<รหัส>.json (kongvut/thai-province-data · MIT) · geo/zip.json (รหัสไปรษณีย์ → จังหวัด สร้างจากไฟล์เดียวกัน)
 */
(function () {
  'use strict';
  if (window.GEOADDR) return;
  var VERSION = 'PHC37-GEOADDR-1.0.0';
  var SETS = [['Prov', 'Dist', 'Sd', 'Zip'], ['Prov', 'Dist', 'Sub2', 'Zip'], ['Province', 'District', 'SubDistrict', 'PostalCode']];
  var BKK = '1', OLD = '__OLD__', TYPE = '__TYPE__';
  var base = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, '') : ''; })();
  var provsP = null, provP = {}, PROV = {}, zipP = null, PROVS = [];
  function getJson(u) { return fetch(base + u, { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadProvs() {
    if (!provsP) provsP = getJson('geo/index.json').then(function (j) { PROVS = j.provinces.map(function (x) { return [String(x[0]), x[1]]; }); return PROVS; })
      .catch(function () { provsP = null; PROVS = [[BKK, 'กรุงเทพมหานคร']]; return PROVS; });
    return provsP;
  }
  function loadProv(id) {
    if (!id) return Promise.resolve([]);
    if (!provP[id]) provP[id] = getJson('geo/p' + id + '.json').then(function (j) { PROV[id] = j; return j; }).catch(function () { delete provP[id]; return []; });
    return provP[id];
  }
  function loadZip() { if (!zipP) zipP = getJson('geo/zip.json').catch(function () { zipP = null; return {}; }); return zipP; }

  function t(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function normP(s) { s = t(s).replace(/^(จังหวัด|จ\.)\s*/, ''); if (/^(กทม|กรุงเทพ)/.test(s)) s = 'กรุงเทพมหานคร'; return s; }
  function normD(s) { return t(s).replace(/^(เขต|อำเภอ|อ\.)\s*/, ''); }
  function normS(s) { return t(s).replace(/^(แขวง|ตำบล|ต\.)\s*/, ''); }
  function pidOf(name) { var n = normP(name); if (!n) return ''; var m = PROVS.filter(function (x) { return x[1] === n; })[0]; return m ? m[0] : ''; }
  function isBkk(pid) { return pid === BKK; }
  function el(tag, attrs, text) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text != null) e.textContent = text; return e; }
  function opt(sel, v, label, on) { var o = el('option', { value: v }, label); if (on) o.selected = true; sel.appendChild(o); return o; }
  function fire(inp) { try { inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} }

  var GROUPS = [];
  function setVal(g, inp, v) { if (inp.value === v) return; g.busy = true; inp.value = v; fire(inp); g.busy = false; }
  function snap(g) { return [g.p.value, g.d.value, g.s.value, g.z.value].join('\u0001'); }

  function mkSelect(inp, label) {
    var cls = /phc-input/.test(inp.className) ? inp.className.replace('phc-input', 'phc-select') : inp.className;
    var s = el('select', { 'class': cls + ' geo-sel', 'aria-label': label });
    inp.parentNode.insertBefore(s, inp);
    return s;
  }
  function showInput(inp, on) { inp.style.display = on ? '' : 'none'; if (on) inp.style.marginTop = '6px'; }

  function enhance(p, d, s, z) {
    if (p.dataset.geo || p.type === 'hidden') return;
    p.dataset.geo = d.dataset.geo = s.dataset.geo = z.dataset.geo = '1';
    var g = { p: p, d: d, s: s, z: z, type: {}, busy: false };
    g.sp = mkSelect(p, 'จังหวัด'); g.sd = mkSelect(d, 'เขต / อำเภอ'); g.ss = mkSelect(s, 'แขวง / ตำบล');
    if (!z.getAttribute('inputmode')) z.setAttribute('inputmode', 'numeric');
    if (!z.getAttribute('maxlength')) z.setAttribute('maxlength', '5');
    if (!z.getAttribute('placeholder')) z.setAttribute('placeholder', 'พิมพ์รหัสเพื่อเลือกเขต/แขวงให้');
    g.hint = el('div', { 'class': 'geo-hint', 'aria-live': 'polite' }); g.hint.style.cssText = 'font-size:12px;color:#5B6B60;margin-top:4px;min-height:0';
    z.parentNode.insertBefore(g.hint, z.nextSibling);
    [p, d, s].forEach(function (i) { showInput(i, false); });
    g.sp.addEventListener('change', function () {
      var v = g.sp.value;
      if (v === TYPE || v === OLD) { g.type.p = true; showInput(p, true); if (v === TYPE) { setVal(g, p, ''); p.focus(); } return; }
      g.type.p = false; var nm = (PROVS.filter(function (x) { return x[0] === v; })[0] || ['', ''])[1];
      setVal(g, p, nm); setVal(g, d, ''); setVal(g, s, ''); setVal(g, z, ''); g.type.d = g.type.s = false; render(g);
    });
    g.sd.addEventListener('change', function () {
      var v = g.sd.value;
      if (v === TYPE || v === OLD) { g.type.d = true; showInput(d, true); if (v === TYPE) { setVal(g, d, ''); d.focus(); } return; }
      g.type.d = false; setVal(g, d, v); setVal(g, s, ''); g.type.s = false; render(g);
    });
    g.ss.addEventListener('change', function () {
      var v = g.ss.value;
      if (v === TYPE || v === OLD) { g.type.s = true; showInput(s, true); if (v === TYPE) { setVal(g, s, ''); s.focus(); } return; }
      g.type.s = false;
      var parts = v.split('|'), dn = parts.length > 1 ? parts[0] : normD(d.value), sn = parts.length > 1 ? parts[1] : v;
      if (parts.length > 1) setVal(g, d, dn);
      setVal(g, s, sn);
      var pid = pidOf(p.value), dd = (PROV[pid] || []).filter(function (x) { return x[0] === dn; })[0], ss = dd ? dd[1].filter(function (x) { return x[0] === sn; })[0] : null;
      if (ss && ss[1]) setVal(g, z, ss[1]);
      render(g);
    });
    z.addEventListener('input', function () {
      if (g.busy) return;
      var v = z.value.replace(/\D/g, ''); if (v !== z.value) { g.busy = true; z.value = v; g.busy = false; }
      if (v.length === 5) zipLookup(g, v); else g.hint.textContent = '';
    });
    [p, d, s].forEach(function (i) { i.addEventListener('input', function () { if (!g.busy) g.last = snap(g); }); });
    GROUPS.push(g);
    render(g);
  }

  function zipLookup(g, zip) {
    loadZip().then(function (Z) {
      var ids = (Z[zip] || []).map(String);
      if (!ids.length) { g.hint.textContent = 'ไม่พบรหัสไปรษณีย์ ' + zip + ' ในรายการ (ยังบันทึกได้)'; return; }
      var cur = pidOf(g.p.value), pid = ids.indexOf(cur) >= 0 ? cur : ids[0];
      return loadProvs().then(function () { return loadProv(pid); }).then(function (P) {
        var nm = (PROVS.filter(function (x) { return x[0] === pid; })[0] || ['', ''])[1];
        var ds = P.filter(function (x) { return x[1].some(function (y) { return y[1] === zip; }); });
        if (normP(g.p.value) !== nm) { setVal(g, g.p, nm); g.type.p = false; }
        var curD = normD(g.d.value), keepD = ds.some(function (x) { return x[0] === curD; });
        if (!keepD) { setVal(g, g.d, ds.length === 1 ? ds[0][0] : ''); setVal(g, g.s, ''); g.type.d = false; }
        var dn = normD(g.d.value), dd = ds.filter(function (x) { return x[0] === dn; })[0];
        var subs = dd ? dd[1].filter(function (y) { return y[1] === zip; }) : [];
        var curS = normS(g.s.value);
        if (subs.length === 1 && curS !== subs[0][0]) { setVal(g, g.s, subs[0][0]); g.type.s = false; }
        else if (subs.length > 1 && !subs.some(function (y) { return y[0] === curS; })) setVal(g, g.s, '');
        g.zipF = zip;
        g.hint.textContent = ds.length ? (ds.length === 1 ? 'พบ ' + (isBkk(pid) ? 'เขต' : 'อำเภอ') + ds[0][0] + (subs.length > 1 ? ' · เลือก' + (isBkk(pid) ? 'แขวง' : 'ตำบล') + 'จากรายการ' : '') : 'รหัสนี้มีหลาย' + (isBkk(pid) ? 'เขต' : 'อำเภอ') + ' · เลือกจากรายการ') : '';
        render(g);
      });
    });
  }

  function render(g) {
    if (g.rendering) { g.again = true; return; }
    g.rendering = true;
    loadProvs().then(function () {
      var pid = pidOf(g.p.value), pv = t(g.p.value);
      g.sp.textContent = '';
      opt(g.sp, '', '— เลือกจังหวัด —', !pv);
      PROVS.forEach(function (x) { opt(g.sp, x[0], x[1], x[0] === pid); });
      if (pv && !pid) opt(g.sp, OLD, pv + ' (ค่าเดิม · พิมพ์เอง)', true);
      opt(g.sp, TYPE, 'อื่น ๆ (พิมพ์เอง)', false);
      if (g.type.p && pv && !pid) g.sp.value = OLD;
      showInput(g.p, !!(pv && !pid) || !!g.type.p);
      return loadProv(pid).then(function (P) {
        var bk = isBkk(pid), dv = t(g.d.value), dn = normD(dv), sv = t(g.s.value), sn = normS(sv);
        var dd = P.filter(function (x) { return x[0] === dn; })[0];
        var zf = /^\d{5}$/.test(g.z.value) && g.zipF === g.z.value ? g.z.value : '';
        g.sd.textContent = '';
        opt(g.sd, '', pid ? (bk ? '— เลือกเขต —' : '— เลือกอำเภอ —') : '— เลือกจังหวัดก่อน —', !dv);
        P.forEach(function (x) { if (zf && !x[1].some(function (y) { return y[1] === zf; })) return; opt(g.sd, x[0], (bk ? 'เขต' : 'อำเภอ') + x[0], !!dd && x[0] === dd[0]); });
        if (dv && !dd) opt(g.sd, OLD, dv + ' (ค่าเดิม · พิมพ์เอง)', true);
        opt(g.sd, TYPE, 'อื่น ๆ (พิมพ์เอง)', false);
        g.sd.disabled = g.d.disabled || g.d.readOnly;
        showInput(g.d, !!(dv && !dd) || !!g.type.d);
        g.ss.textContent = '';
        var subs = [];
        if (dd) dd[1].forEach(function (y) { subs.push({ v: y[0], l: (bk ? 'แขวง' : 'ตำบล') + y[0], n: y[0], z: y[1] }); });
        else if (!dv) P.forEach(function (x) { x[1].forEach(function (y) { subs.push({ v: x[0] + '|' + y[0], l: (bk ? 'แขวง' : 'ตำบล') + y[0] + ' · ' + (bk ? 'เขต' : 'อ.') + x[0], n: y[0], z: y[1] }); }); });
        if (zf) subs = subs.filter(function (x) { return x.z === zf; });
        var hit = subs.filter(function (x) { return x.n === sn; });
        opt(g.ss, '', pid ? (bk ? '— เลือกแขวง —' : '— เลือกตำบล —') : '— เลือกจังหวัดก่อน —', !sv);
        subs.forEach(function (x) { opt(g.ss, x.v, x.l, hit.length === 1 && x === hit[0]); });
        if (sv && hit.length !== 1) opt(g.ss, OLD, sv + ' (ค่าเดิม · พิมพ์เอง)', true);
        opt(g.ss, TYPE, 'อื่น ๆ (พิมพ์เอง)', false);
        g.ss.disabled = g.s.disabled || g.s.readOnly;
        showInput(g.s, !!(sv && hit.length !== 1) || !!g.type.s);
        if (g.type.d && dv && !dd) g.sd.value = OLD;
        if (g.type.s && sv && hit.length !== 1) g.ss.value = OLD;
      });
    }).then(function () {
      g.sp.disabled = g.p.disabled || g.p.readOnly;
      g.last = snap(g); g.rendering = false;
      if (g.again) { g.again = false; render(g); }
    }, function () { g.rendering = false; });
  }

  function scan(root) {
    root = root || document;
    var L = root.querySelectorAll ? root.querySelectorAll('input[id]') : [];
    for (var i = 0; i < L.length; i++) {
      var inp = L[i]; if (inp.dataset.geo) continue;
      for (var k = 0; k < SETS.length; k++) {
        var S = SETS[k], suf = S[0];
        if (inp.id.length <= suf.length || inp.id.slice(-suf.length) !== suf) continue;
        var px = inp.id.slice(0, -suf.length);
        var d = document.getElementById(px + S[1]), s = document.getElementById(px + S[2]), z = document.getElementById(px + S[3]);
        if (d && s && z && d.tagName === 'INPUT' && s.tagName === 'INPUT' && z.tagName === 'INPUT') { enhance(inp, d, s, z); break; }
      }
    }
  }
  // ค่าที่ระบบตั้งเองภายหลัง (เช่น เลือกผู้ป่วยแล้วเติมที่อยู่) → ปรับตัวเลือกให้ตรง
  setInterval(function () {
    for (var i = GROUPS.length - 1; i >= 0; i--) {
      var g = GROUPS[i];
      if (!document.contains(g.p)) { GROUPS.splice(i, 1); continue; }
      if (!g.rendering && !g.busy && snap(g) !== g.last) { g.type = {}; render(g); }
    }
  }, 700);
  function boot() {
    loadProvs(); scan(document);
    var tm = null;
    new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { scan(document); }, 30); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.GEOADDR = { version: VERSION, scan: scan, normP: normP, normD: normD, normS: normS };
})();
