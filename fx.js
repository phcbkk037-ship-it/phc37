/* PHC37 FX 2.0.0 (PWA 2.47.0 · 11/12/2569) — เอฟเฟกต์กลางทุกระบบ (ไฟล์เดียว · ไม่เรียกข้อมูลจากเซิร์ฟเวอร์ · ไม่เพิ่ม egress)
   1 ปุ่มกดมีคลื่น + ยุบเล็กน้อย · 2 การ์ดที่กดได้ลอยขึ้น (เฉพาะเครื่องที่มีเมาส์)
   3 ตัวเลขในภาพรวมนับขึ้น · 4 แถวรายการไหลเข้าทีละแถว · 5 ติ๊กถูกในข้อความบันทึกสำเร็จ
   (6 แถบโหลดประกาย มีอยู่แล้วใน UI Kit — ไฟล์นี้ไม่แตะ)
   ปิด: เครื่องที่ตั้ง "ลดการเคลื่อนไหว" ปิดเอง · phcFx.off() / phcFx.on() (จำในเครื่อง) · phcFx.set({count:false}) ปิดทีละอย่าง
   ทุกอย่างเป็นการแสดงผลล้วน: ไม่เปลี่ยนข้อมูล ไม่ดักคลิก ไม่หน่วงการบันทึก */
(function () {
  'use strict';
  if (window.phcFx) return;
  var root = document.documentElement, KEY = 'phc.fx', OPT = 'phc.fx.opt';
  var KEYS = ['press', 'lift', 'count', 'list', 'ok'];
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function opts() { try { return JSON.parse(ls(OPT) || '{}') || {}; } catch (e) { return {}; } }
  function enabled() { return !(mq && mq.matches) && ls(KEY) !== 'off'; }
  function has(k) { return root.classList.contains('fx') && !root.classList.contains('fxno-' + k); }
  function apply() {
    root.classList.toggle('fx', enabled());
    var o = opts(); KEYS.forEach(function (k) { root.classList.toggle('fxno-' + k, o[k] === false); });
  }

  var BTN = '.phc-btn,.btn,.gbtn,.btn-primary,.small-btn';
  var LIFT = '[class*="card"][onclick],[class*="tile"][onclick],[class*="kpi"][onclick],.stat.link,.stat[onclick],a[class*="card"],a[class*="tile"],button[class*="card"],button[class*="tile"],[role="button"][class*="card"],[role="button"][class*="tile"]';
  var NUM = '.phc-stat-value,.stat b,.stat strong,.stat-num,.kpi-value,.rpt-kpi-value,.ops-value,.orp-kpi-val b,.orp-kpi-no,.hm-nums b,.metricCard .value,.dash-card .value,.hero-big';
  var TOAST = '.phc-toast,.toast';
  var SKIP = 'svg,select,datalist,option,[aria-hidden="true"],.patient-print-root,.phc-print,[data-fx="off"],nav,[role="navigation"],[role="listbox"],[role="menu"],[class*="menu"],[class*="suggest"],[class*="dropdown"],[class*="autocomplete"],[class*="chip"],.phc-ld-toasts';
  var LISTS = 'tbody,ul,ol,[class*="list"],[class*="grid"],[class*="cards"],[class*="rows"]';

  function sel(k, list, rule) { return list.split(',').map(function (x) { return '.fx:not(.fxno-' + k + ') ' + x.trim(); }).join(',') + '{' + rule + '}'; }
  var CSS = [
    '@keyframes fxRip{to{transform:scale(1);opacity:0}}',
    '@keyframes fxIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@keyframes fxDraw{to{stroke-dashoffset:0}}',
    '@keyframes fxPopOk{0%{transform:scale(.5)}70%{transform:scale(1.15)}100%{transform:none}}',
    sel('press', BTN, 'transition:transform .12s ease,background-color .18s,border-color .18s,box-shadow .18s'),
    sel('press', BTN.split(',').map(function (s) { return s + ':active:not(:disabled)'; }).join(','), 'transform:scale(.97)'),
    '.fx-rw{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:0}',
    '.fx-rp{position:absolute;border-radius:50%;background:currentColor;opacity:.22;transform:scale(0);animation:fxRip .45s ease-out forwards}',
    '@media (hover:hover){' + sel('lift', LIFT, 'transition:transform .18s ease,box-shadow .18s ease') +
      sel('lift', LIFT.split(',').map(function (s) { return s + ':hover'; }).join(','), 'transform:translateY(-3px);box-shadow:0 8px 18px rgba(23,32,26,.10)') + '}',
    sel('list', '.fx-in', 'animation:fxIn .28s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--fx-i,0) * 30ms)'),
    '.fx-ok{display:inline-block;flex:none;width:18px;height:18px;margin-right:6px;vertical-align:-4px;animation:fxPopOk .35s ease both}',
    '.fx-ok circle{stroke-dasharray:52;stroke-dashoffset:52;animation:fxDraw .35s ease forwards}',
    '.fx-ok path{stroke-dasharray:16;stroke-dashoffset:16;animation:fxDraw .25s .2s ease forwards}',
    '@media (prefers-reduced-motion:reduce){.fx-rp,.fx-in,.fx-ok,.fx-ok circle,.fx-ok path{animation:none!important;stroke-dashoffset:0!important}}'
  ].join('\n');

  function addCss() {
    if (document.getElementById('phc37-fx')) return;
    var st = document.createElement('style'); st.id = 'phc37-fx'; st.textContent = CSS;
    (document.head || root).appendChild(st);
  }

  /* 1 คลื่นตอนกด — ใส่ชั้นคลื่นในปุ่ม ไม่เปลี่ยน overflow ของปุ่ม (ป้ายตัวเลขบนปุ่มไม่โดนตัด) */
  function ripple(e) {
    if (!has('press') || (e.button && e.button !== 0)) return;
    var b = e.target && e.target.closest ? e.target.closest(BTN) : null;
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    try {
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
      var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
      var w = document.createElement('span'), p = document.createElement('span');
      w.className = 'fx-rw'; w.setAttribute('aria-hidden', 'true'); p.className = 'fx-rp';
      p.style.width = p.style.height = d + 'px';
      p.style.left = (e.clientX - r.left - d / 2) + 'px'; p.style.top = (e.clientY - r.top - d / 2) + 'px';
      w.appendChild(p); b.appendChild(w);
      setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 520);
    } catch (x) { /* แสดงผลอย่างเดียว */ }
  }

  /* 3 ตัวเลขนับขึ้น — เฉพาะตัวเลขล้วน (มีคอมมา / ทศนิยม / % ได้) · ถ้าระบบเปลี่ยนตัวเลขระหว่างนับ หยุดทันที · จบที่ข้อความเดิมเป๊ะ */
  var NUM_RE = /^(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(\s?%)?$/;
  var counted = typeof WeakSet === 'function' ? new WeakSet() : null;
  function countUp(el) {
    if (!counted || counted.has(el) || el.children.length) return;
    counted.add(el);
    var txt = (el.textContent || '').trim(), m = NUM_RE.exec(txt);
    if (!m) return;
    var target = parseFloat((m[1] + (m[2] || '')).replace(/,/g, ''));
    if (!(target >= 2) || target > 1e9) return;
    var dec = m[2] ? m[2].length - 1 : 0, comma = m[1].indexOf(',') >= 0, suf = m[3] || '', orig = el.textContent;
    var t0 = 0, last = null, dur = target < 20 ? 380 : 650;
    function fmt(v) {
      var s = v.toFixed(dec);
      if (comma) { var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); s = p.join('.'); }
      return s + suf;
    }
    function step(ts) {
      if (!t0) t0 = ts;
      if (last !== null && el.textContent !== last) return;   // ระบบเขียนค่าใหม่ทับ → ปล่อยค่าของระบบ
      var k = Math.min(1, (ts - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
      if (k >= 1) { el.textContent = orig; return; }
      last = fmt(v); el.textContent = last;
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* 5 ติ๊กถูก — เฉพาะข้อความที่ไม่ใช่ข้อผิดพลาด และอ่านแล้วเป็นการบันทึก/ทำสำเร็จ */
  var OK_RE = /(สำเร็จ|เรียบร้อย|บันทึกแล้ว|บันทึกข้อมูลแล้ว|ลบแล้ว|ส่งแล้ว|อนุมัติแล้ว|ยืนยันแล้ว|เพิ่มแล้ว|แก้ไขแล้ว|ลงทะเบียนแล้ว|คัดลอกแล้ว)/;
  var BAD_RE = /(ไม่สำเร็จ|ไม่ได้|ไม่พบ|ผิดพลาด|ล้มเหลว|กรุณา|ขออภัย|ไม่ถูกต้อง)/;
  function okMark(el) {
    if (!has('ok') || !el.matches || !el.matches(TOAST)) return;
    var c = ' ' + el.className + ' ';
    if (/(err|error|bad|danger|warn|hidden)/.test(c) || el.querySelector('.fx-ok')) return;
    var t = el.textContent || '';
    if (!(/(phc-toast--ok| ok )/.test(c) && !BAD_RE.test(t)) && !(OK_RE.test(t) && !BAD_RE.test(t))) return;
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
    s.setAttribute('class', 'fx-ok'); s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2.2');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    var ci = document.createElementNS(ns, 'circle'); ci.setAttribute('cx', '10'); ci.setAttribute('cy', '10'); ci.setAttribute('r', '8');
    var pa = document.createElementNS(ns, 'path'); pa.setAttribute('d', 'M6.3 10.4l2.5 2.5 4.9-5.4');
    s.appendChild(ci); s.appendChild(pa);
    el.insertBefore(s, el.firstChild);
  }

  /* 4 แถวไหลเข้า — กลุ่มที่เพิ่มพร้อมกัน ≥ 3 แถวในตาราง/รายการเดียวกัน · ทำ 14 แถวแรก */
  function stagger(parent, kids) {
    if (!has('list') || kids.length < 3 || kids.length > 600) return;
    if (parent.closest && parent.closest(SKIP)) return;
    if (parent.__fxAt && Date.now() - parent.__fxAt < 250) return;   // กลุ่มเดียวกันซ้ำในรอบเดียว
    var tag = parent.tagName, same = true, c0 = kids[0].className;
    if (!(tag === 'TBODY' || tag === 'UL' || tag === 'OL')) {
      for (var i = 1; i < kids.length; i++) if (kids[i].className !== c0 || kids[i].tagName !== kids[0].tagName) { same = false; break; }
      if (!same || !c0 || /phc-sk|sk-row|fx-/.test(c0)) return;
    }
    parent.__fxAt = Date.now();
    for (var j = 0; j < kids.length && j < 14; j++) {
      var k = kids[j];
      if (k.classList.contains('fx-in')) continue;
      k.style.setProperty('--fx-i', j);
      k.classList.add('fx-in');
      k.addEventListener('animationend', function done(ev) { if (ev.target !== this) return; this.classList.remove('fx-in'); this.style.removeProperty('--fx-i'); this.removeEventListener('animationend', done); });
    }
  }

  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(TOAST)) okMark(node);
    if (!has('count')) return;
    if (node.matches(NUM)) countUp(node);
    if (node.firstElementChild) { var ns = node.querySelectorAll(NUM); for (var i = 0; i < ns.length && i < 60; i++) countUp(ns[i]); }
  }

  function onMut(list) {
    if (!root.classList.contains('fx') || document.hidden) return;
    var groups = [], gp = [];
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.target.nodeType === 1 && m.target.matches && m.target.matches(TOAST)) okMark(m.target);   // toast เดิมที่เปลี่ยนข้อความ (NCD)
      var add = m.addedNodes; if (!add || !add.length) continue;
      var kids = [];
      for (var j = 0; j < add.length; j++) { var n = add[j]; if (n.nodeType === 1) { kids.push(n); scan(n); } }
      if (kids.length) { var at = gp.indexOf(m.target); if (at < 0) { gp.push(m.target); groups.push(kids); } else groups[at] = groups[at].concat(kids); }
    }
    for (var g = 0; g < gp.length; g++) stagger(gp[g], groups[g]);
    /* หน้าที่วาดใหม่ทั้งก้อน (innerHTML) — หาตาราง/รายการข้างใน · สูงสุด 6 กลุ่มต่อรอบ */
    if (!has('list')) return;
    var done = 0;
    for (var h = 0; h < gp.length && done < 6; h++) for (var q = 0; q < groups[h].length && done < 6; q++) {
      var top = groups[h][q]; if (!top.querySelectorAll) continue;
      var ls2 = top.querySelectorAll(LISTS);
      for (var z = 0; z < ls2.length && done < 6; z++) { var L = ls2[z]; if (L.children.length >= 3) { stagger(L, Array.prototype.slice.call(L.children, 0, 600)); done++; } }
    }
  }

  function start() {
    addCss(); apply();
    document.addEventListener('pointerdown', ripple, true);
    if (window.MutationObserver) new MutationObserver(function (l) { try { onMut(l); } catch (e) { /* แสดงผลอย่างเดียว ห้ามกระทบงาน */ } })
      .observe(document.body || root, { childList: true, subtree: true });
    if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  }

  window.phcFx = {
    version: '2.0.0',
    off: function () { ls(KEY, 'off'); apply(); },
    on: function () { ls(KEY, null); apply(); },
    set: function (o) { var c = opts(); Object.keys(o || {}).forEach(function (k) { if (KEYS.indexOf(k) >= 0) c[k] = !!o[k]; }); ls(OPT, JSON.stringify(c)); apply(); },
    state: function () { var o = opts(), r = { on: root.classList.contains('fx') }; KEYS.forEach(function (k) { r[k] = o[k] !== false; }); return r; }
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
