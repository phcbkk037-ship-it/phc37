/* PHC37 PWA — prefix.js (PHC37-PREFIX-1.0.0 · 15 ธ.ค. 2569)
 * คำนำหน้าชื่อกลาง: ใช้รายการเดียวกันทุกระบบ (แบบเดียวกับ geoaddr.js ที่ใช้กับ จังหวัด / เขต / แขวง)
 * ใช้กับ: Patient Kit (เวชระเบียนกลาง + ADP ARV CDC CNR ผู้สูงอายุ IC IMC LTC NCD ระบบส่งต่อ WBC) · ระบบสังคมสงเคราะห์ · IMC ฟอร์มรับผู้ป่วย
 *         · อสส. · ทะเบียนบุคลากรกลาง · เวชระเบียนออนไลน์ (ประชาชน + เจ้าหน้าที่) · จองวัคซีน
 * หลักการ (ผู้ใช้ตัดสิน 15/12/2569):
 *   - รายการ: ทั่วไป · นักบวช · วิชาการ/วิชาชีพ · ยศที่พบบ่อย · ราชสกุล + "อื่น ๆ (พิมพ์เอง)" ทุกช่อง
 *   - เก็บเป็นคำเต็มตามรายการ (เด็กชาย ไม่ใช่ ด.ช.)
 *   - เลือกคำนำหน้าแล้วเลือกเพศให้อัตโนมัติ (แก้เองได้) — เฉพาะตอนผู้ใช้เลือก ไม่แตะเพศของข้อมูลเดิมตอนเปิดฟอร์ม
 *   - ช่องเดิมยังอยู่ (ซ่อนไว้) และยังเป็นค่าที่ระบบอ่านไปบันทึก → ไม่ต้องแก้ส่วนบันทึกของแต่ละระบบ
 *   - ไม่แก้ค่าเดิมเอง: ค่าเก่าที่ไม่อยู่ในรายการแสดงเป็น "… (ค่าเดิม)" จนกว่าเจ้าหน้าที่จะเลือกใหม่
 * ช่องที่ปรับให้อัตโนมัติ: <select>/<input> ที่ id ลงท้ายด้วย Pre · Prefix · -prefix (หรือมี data-prefix="1") · ไม่ปรับถ้ามี data-prefix="off"
 * ใช้ในโค้ด: PHC37PREFIX.groups · all() · others() · norm(v) · sexOf(v) · datalist(id)
 */
(function () {
  'use strict';
  if (window.PHC37PREFIX) return;
  var VERSION = 'PHC37-PREFIX-1.0.0';
  var GROUPS = [
    ['ทั่วไป', ['นาย', 'นาง', 'นางสาว', 'เด็กชาย', 'เด็กหญิง']],
    ['นักบวช', ['พระภิกษุ', 'สามเณร', 'แม่ชี']],
    ['วิชาการ / วิชาชีพ', ['ดร.', 'นพ.', 'พญ.', 'ทพ.', 'ทพญ.', 'ภก.', 'ภญ.']],
    ['ยศที่พบบ่อย', ['ว่าที่ร้อยตรี', 'ว่าที่ร้อยตรีหญิง', 'จ่าสิบเอก', 'ดาบตำรวจ']],
    ['ราชสกุล', ['ม.ร.ว.', 'ม.ล.']]
  ];
  var MALE = ['นาย', 'เด็กชาย', 'พระภิกษุ', 'สามเณร', 'นพ.', 'ทพ.', 'ภก.', 'ว่าที่ร้อยตรี', 'จ่าสิบเอก', 'ดาบตำรวจ'];
  var FEMALE = ['นาง', 'นางสาว', 'เด็กหญิง', 'แม่ชี', 'พญ.', 'ทพญ.', 'ภญ.', 'ว่าที่ร้อยตรีหญิง'];
  var ALIAS = {
    'ด.ช.': 'เด็กชาย', 'ด.ช': 'เด็กชาย', 'ดช': 'เด็กชาย', 'ด.ญ.': 'เด็กหญิง', 'ด.ญ': 'เด็กหญิง', 'ดญ': 'เด็กหญิง',
    'น.ส.': 'นางสาว', 'น.ส': 'นางสาว', 'นส': 'นางสาว', 'พระ': 'พระภิกษุ', 'ภิกษุ': 'พระภิกษุ', 'ณ.': 'สามเณร', 'เณร': 'สามเณร',
    'ดร': 'ดร.', 'ดอกเตอร์': 'ดร.', 'นายแพทย์': 'นพ.', 'นพ': 'นพ.', 'แพทย์หญิง': 'พญ.', 'พญ': 'พญ.',
    'ทันตแพทย์': 'ทพ.', 'ทพ': 'ทพ.', 'ทันตแพทย์หญิง': 'ทพญ.', 'ทพญ': 'ทพญ.', 'เภสัชกร': 'ภก.', 'ภก': 'ภก.', 'เภสัชกรหญิง': 'ภญ.', 'ภญ': 'ภญ.',
    'ว่าที่ร.ต.': 'ว่าที่ร้อยตรี', 'ว่าที่ ร.ต.': 'ว่าที่ร้อยตรี', 'ว่าที่ร้อยตรี หญิง': 'ว่าที่ร้อยตรีหญิง', 'ว่าที่ร.ต.หญิง': 'ว่าที่ร้อยตรีหญิง', 'ว่าที่ ร.ต.หญิง': 'ว่าที่ร้อยตรีหญิง',
    'จ.ส.อ.': 'จ่าสิบเอก', 'จสอ': 'จ่าสิบเอก', 'ด.ต.': 'ดาบตำรวจ', 'ดต': 'ดาบตำรวจ',
    'หม่อมราชวงศ์': 'ม.ร.ว.', 'มรว': 'ม.ร.ว.', 'หม่อมหลวง': 'ม.ล.', 'มล': 'ม.ล.'
  };
  var ALL = []; GROUPS.forEach(function (g) { ALL = ALL.concat(g[1]); });
  var OLD = '__OLD__', TYPE = '__TYPE__';

  function t(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function inList(v) { return ALL.indexOf(v) >= 0; }
  /** ค่าเดิม → คำในรายการ (ถ้าจับคู่ได้) · ไม่ได้ = คืนค่าเดิม */
  function norm(v) { v = t(v); if (!v || inList(v)) return v; return ALIAS[v] || ALIAS[v.replace(/\s/g, '')] || v; }
  /** 'ชาย' | 'หญิง' | '' */
  function sexOf(v) { v = norm(v); return MALE.indexOf(v) >= 0 ? 'ชาย' : (FEMALE.indexOf(v) >= 0 ? 'หญิง' : ''); }
  function all() { return ALL.slice(); }
  function others() { return GROUPS.slice(1).map(function (g) { return [g[0], g[1].slice()]; }); }
  function groups() { return GROUPS.map(function (g) { return [g[0], g[1].slice()]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** <datalist> ของรายการกลาง (ใช้กับช่องพิมพ์ที่อยากคงไว้เป็นช่องพิมพ์) */
  function datalist(id) { return '<datalist id="' + esc(id) + '">' + ALL.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>'; }

  function el(tag, attrs, text) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text != null) e.textContent = text; return e; }
  function fire(x) { try { x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} }

  /* ---------- เพศอัตโนมัติ ---------- */
  var SEXV = { 'ชาย': ['ชาย', 'MALE', 'M', 'male', 'ช'], 'หญิง': ['หญิง', 'FEMALE', 'F', 'female', 'ญ'] };
  function setSex(px, sex) {
    if (!sex) return;
    var want = SEXV[sex], ids = [px + 'Sex', px + 'Gender', px + 'sex', px + 'gender'];
    for (var i = 0; i < ids.length; i++) {
      var g = document.getElementById(ids[i]); if (!g) continue;
      if (g.tagName === 'SELECT') {
        for (var j = 0; j < g.options.length; j++) {
          if (want.indexOf(g.options[j].value) >= 0) { if (g.value !== g.options[j].value) { g.value = g.options[j].value; fire(g); } return; }
        }
        return;
      }
      var bs = g.querySelectorAll('[data-v]');
      for (var k = 0; k < bs.length; k++) {
        if (want.indexOf(bs[k].getAttribute('data-v')) >= 0) { if (!bs[k].classList.contains('on')) bs[k].click(); return; }
      }
      var rs = g.querySelectorAll('input[type=radio]');
      for (var r = 0; r < rs.length; r++) { if (want.indexOf(rs[r].value) >= 0) { if (!rs[r].checked) { rs[r].checked = true; fire(rs[r]); } return; } }
      return;
    }
  }

  /* ---------- ปรับช่องให้เป็นตัวเลือกกลาง ---------- */
  var ITEMS = [];
  function carrierVal(c) { return t(c.value); }
  function setCarrier(g, v) {
    var c = g.c;
    if (c.tagName === 'SELECT') {
      var has = false; for (var i = 0; i < c.options.length; i++) if (c.options[i].value === v) { has = true; break; }
      if (!has) { var o = el('option', { value: v }, v); c.appendChild(o); }
    }
    if (c.value === v) { g.last = carrierVal(c); return; }
    g.busy = true; c.value = v; fire(c); g.busy = false; g.last = carrierVal(c);
  }
  function blankLabel(c) {
    if (c.tagName === 'SELECT') for (var i = 0; i < c.options.length; i++) if (c.options[i].value === '') return c.options[i].textContent || '-';
    return '-';
  }
  function render(g) {
    var s = g.s, v = carrierVal(g.c);
    g.rendering = true; s.innerHTML = '';
    s.appendChild(el('option', { value: '' }, g.blank));
    GROUPS.forEach(function (gr) {
      var og = el('optgroup', { label: gr[0] });
      gr[1].forEach(function (x) { og.appendChild(el('option', { value: x }, x)); });
      s.appendChild(og);
    });
    var oldOn = v && !inList(v) && !g.typing;
    if (oldOn) {
      var n = norm(v);
      s.appendChild(el('option', { value: OLD }, v + ' (ค่าเดิม' + (n !== v ? ' · ' + n : '') + ')'));
    }
    s.appendChild(el('option', { value: TYPE }, 'อื่น ๆ (พิมพ์เอง)'));
    s.value = g.typing ? TYPE : (oldOn ? OLD : v);
    g.box.style.display = g.typing ? '' : 'none';
    if (g.typing && g.box.value !== v && document.activeElement !== g.box) g.box.value = v;
    s.disabled = !!g.c.disabled; g.box.disabled = !!g.c.disabled;
    g.last = v; g.rendering = false;
  }
  function enhance(c) {
    if (c.dataset.pfx || c.type === 'hidden' || c.getAttribute('data-prefix') === 'off' || !c.parentNode) return;
    c.dataset.pfx = '1';
    var id = c.id || '', m = id.match(/^(.*?)(Pre|Prefix|-prefix)$/), px = m ? m[1] + (m[2] === '-prefix' ? '-' : '') : '';
    var cls = c.className || '';
    if (c.tagName === 'INPUT') cls = /phc-input/.test(cls) ? cls.replace('phc-input', 'phc-select') : cls;
    var g = { c: c, px: px, typing: false, busy: false, blank: blankLabel(c) };
    g.s = el('select', { 'class': (cls + ' pfx-sel').trim(), 'aria-label': 'คำนำหน้า' });
    var oc = String(c.className || ''), bcls = /phc-/.test(oc) ? 'phc-input' : (/psn-sel/.test(oc) ? 'psn-in' : (c.tagName === 'INPUT' ? oc : oc.replace(/select/g, 'input')));
    g.box = el('input', { 'class': (bcls + ' pfx-box').trim(), placeholder: 'พิมพ์คำนำหน้า เช่น พระครู · ร้อยตำรวจเอก', maxlength: '40', 'aria-label': 'คำนำหน้า (พิมพ์เอง)' });
    g.box.style.marginTop = '6px';
    c.parentNode.insertBefore(g.s, c);
    c.parentNode.insertBefore(g.box, c.nextSibling);
    c.style.display = 'none';
    g.s.addEventListener('change', function () {
      if (g.rendering) return;
      var v = g.s.value;
      if (v === TYPE) { g.typing = true; g.box.value = ''; setCarrier(g, ''); render(g); g.box.focus(); return; }
      g.typing = false;
      if (v === OLD) { render(g); return; }
      setCarrier(g, v); render(g);
      setSex(g.px, sexOf(v));
    });
    g.box.addEventListener('input', function () { setCarrier(g, t(g.box.value)); });
    g.box.addEventListener('change', function () { var v = t(g.box.value); setCarrier(g, v); if (inList(v)) { g.typing = false; render(g); setSex(g.px, sexOf(v)); } });
    ITEMS.push(g);
    if (!inList(carrierVal(c)) && carrierVal(c) && c.getAttribute('data-prefix-typed') === '1') g.typing = true;
    render(g);
  }
  var RX = /(Pre|Prefix|-prefix)$/;
  function scan(root) {
    root = root || document;
    var L = root.querySelectorAll ? root.querySelectorAll('select[id],input[id],[data-prefix="1"]') : [];
    for (var i = 0; i < L.length; i++) {
      var x = L[i];
      if (x.dataset.pfx) continue;
      if (x.getAttribute('data-prefix') === '1' || (RX.test(x.id) && (x.tagName === 'SELECT' || (x.tagName === 'INPUT' && (x.type === 'text' || !x.getAttribute('type')))))) enhance(x);
    }
  }
  /* ค่าที่ระบบตั้งให้ช่องเดิมเอง (เติมข้อมูล/ล้างฟอร์ม) → แสดงใหม่ */
  setInterval(function () {
    for (var i = ITEMS.length - 1; i >= 0; i--) {
      var g = ITEMS[i];
      if (!document.contains(g.c)) { ITEMS.splice(i, 1); continue; }
      if (!g.rendering && !g.busy && carrierVal(g.c) !== g.last) { if (!g.typing || document.activeElement !== g.box) { g.typing = false; render(g); } }
      if (g.s.disabled !== !!g.c.disabled) { g.s.disabled = !!g.c.disabled; g.box.disabled = !!g.c.disabled; }
    }
  }, 700);
  function boot() {
    if (window.PHC37PREFIX_NOSCAN) return;
    scan(document);
    var tm = null;
    new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { scan(document); }, 30); }).observe(document.body, { childList: true, subtree: true });
  }
  window.PHC37PREFIX = { version: VERSION, groups: groups, all: all, others: others, norm: norm, sexOf: sexOf, inList: inList, datalist: datalist, scan: scan, setSex: setSex };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
