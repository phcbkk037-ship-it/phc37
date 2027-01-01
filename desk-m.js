/* PHC37 desk-m.js 1.1.0 (PWA 2.83.0 · 31/12/2569) — ระบบวัคซีน (vac.html) · เวชระเบียนออนไลน์ฝั่งเจ้าหน้าที่ (omrs.html) บนมือถือ "แบบนิ่ง" (มาตรฐาน 1.3)
   ระบบ 2 ตัวนี้วาดทั้งหน้าใหม่ทุกครั้ง → รอให้วาดเสร็จ แล้วซ่อนหัว/แท็บเดิม วาดแถบบน แถบล่าง และแปลงตารางเป็นการ์ด · ตรรกะเดิมไม่ถูกแตะ · คอมพิวเตอร์ไม่ถูกแตะ */
(function () {
  'use strict';
  var MK = window.MK, me = document.currentScript, C = window.DESKM; if (!MK || !C) return;
  var box = document.getElementById(C.box), more = false; box.classList.toggle('content', MK.on);
  function esc(s) { return MK.esc(s); }
  /** ตารางเดิมที่หัวตารางอยู่ใน tbody → ย้ายเป็น thead ให้ mkit อ่านชื่อช่องได้ */
  function lift() {
    Array.prototype.forEach.call(box.querySelectorAll('table:not([data-lf])'), function (t) {
      t.dataset.lf = '1'; if (t.tHead || t.closest('.paper')) return; var r = t.rows[0]; if (!r || r.querySelector('td')) return;
      var h = document.createElement('thead'); h.appendChild(r); t.insertBefore(h, t.firstChild);
      if (!t.tBodies.length && t.rows.length > 1) { var bd = document.createElement('tbody'); Array.prototype.slice.call(t.children).forEach(function (x) { if (x.tagName === 'TR') bd.appendChild(x); }); t.appendChild(bd); }
      if (r.nextElementSibling === null && t.tBodies[0] && t.tBodies[0].rows[0] && t.tBodies[0].rows[0].querySelectorAll('select,input').length > 2) { t.classList.remove('t'); t.classList.add('m-fm'); t.dataset.mc = '1'; var l = Array.prototype.map.call(h.rows[0].cells, function (c) { return c.textContent.trim(); }); Array.prototype.forEach.call(t.tBodies[0].rows, function (x) { Array.prototype.forEach.call(x.cells, function (c, i) { c.dataset.l = l[i] || ''; }); }); }
    });
  }
  /** กระดาษ A4: ย่อให้พอดีจอ (ตอนพิมพ์ = ขนาดจริง) */
  function paper() { Array.prototype.forEach.call(box.querySelectorAll('.paper'), function (p) { p.style.zoom = Math.min(1, (box.clientWidth - 28) / 794).toFixed(3); }); }
  /** ปุ่มบันทึกในหน้า → ปุ่มหลักด้านล่าง (ปุ่มเดิมซ่อนไว้และเป็นตัวทำงานจริง) */
  function save(p) {
    var b = C.act && C.act[p] && box.querySelector(C.act[p][0]); if (!b) return null; b.classList.add('m-h');
    return { btn: b.textContent.replace(/^[^\u0E00-\u0E7FA-Za-z]+/, '').replace(/ •$/, ''), note: / •$/.test(b.textContent) ? 'ยังไม่ได้บันทึก' : C.act[p][1] || '', go: function () { b.click(); } };
  }
  function menu() {
    more = true;
    MK.put('<div class="m-bd">' + (C.who ? '<p class="m-who">' + esc(C.who()) + '</p>' : '') + C.more().map(function (r) { return '<button type="button" class="m-it" data-k="' + r[0] + '"><span class="m-sq m-c-' + r[4] + '">' + MK.icon(r[3], 24) + '</span><span class="g1"><b>' + esc(r[1]) + '</b><span class="m-mu">' + esc(r[2]) + '</span></span></button>'; }).join('') +
      '<button type="button" class="m-it" data-k="home"><span class="m-sq m-c-w">' + MK.icon('back', 24) + '</span><span class="g1"><b>กลับหน้าหลัก</b><span class="m-mu">ออกจาก' + esc(C.name) + '</span></span></button></div>');
    Array.prototype.forEach.call(box.querySelectorAll('[data-k]'), function (b) { b.addEventListener('click', function () { more = false; if (b.dataset.k === 'home') C.home(); else C.go(b.dataset.k); }); });
    bars();
  }
  function bars() {
    var p = more ? 'more' : C.page(), nav = C.nav().map(function (x) { return { k: x[0], t: x[1], ic: x[2], n: x[3] || '', plus: x[4], go: function () { more = false; C.go(x[0]); } }; }), has = nav.some(function (x) { return x.k === p; }), land = p === nav[0].k;
    nav.push({ k: 'more', t: 'เพิ่มเติม', ic: 'more', go: menu });
    MK.page({ key: p, title: more ? 'เพิ่มเติม' : land ? C.name : C.title(p), back: land && !more ? null : C.back && !more && C.back(p) || (has || more ? function () { more = false; C.go(nav[0].k); } : menu), backLabel: 'กลับ', right: more ? [] : [{ ic: 'sync', label: 'โหลดใหม่', go: C.sync }], sub: !more && C.sub ? C.sub(p) : '', act: !more ? save(p) : null });
    MK.nav(nav, has ? p : 'more', has || more);
  }
  /** แผ่น (.dlg>div · .ov>.md): หัวกับแถวปุ่มนิ่ง เลื่อนเฉพาะกลาง · ระบบวาดแผ่นใหม่ทั้งแผ่น (เลือกตัวเลือก) = อยู่ตำแหน่งเดิม */
  var DY = { k: '', y: 0 };
  function sheets() {
    var W = document.querySelectorAll('.dlg>div,.ov>.md'); if (!W.length) { DY = { k: '', y: 0 }; return; } if (!MK.on) return;
    Array.prototype.forEach.call(W, function (w) {
      if (w.children.length < 3 || w.querySelector(':scope>.m-shb')) return; var l = w.lastElementChild, f = l.querySelector('button') && (l.matches('.row,.fx') || /text-align:\s*right/.test(l.getAttribute('style') || '')) ? l : null, k = w.children[0].textContent, b = MK.sheet(w, f); if (!b) return;
      if (k === DY.k) b.scrollTop = DY.y; else DY = { k: k, y: 0 }; b.addEventListener('scroll', function () { DY.y = b.scrollTop; }, { passive: true });
    });
  }
  new MutationObserver(sheets).observe(document.body, { childList: true, subtree: true });
  function after() {
    document.documentElement.classList.add('mk-desk'); if (!C.ready()) return; box.classList.toggle('content', MK.on); if (!MK.on) return; if (more) more = false;
    lift(); MK.tidy(box); paper(); if (C.after) C.after(C.page(), box); bars();
  }
  C.done = after;
  new MutationObserver(function (l) { if (MK.on && l.some(function (x) { return x.addedNodes.length; })) lift(); }).observe(box, { childList: true, subtree: true });   // ตารางที่โหลดทีหลัง (ต้องสร้างก่อน MK.auto)
  C.hook.forEach(function (n) { var f = window[n]; window[n] = function () { var r = f.apply(this, arguments); after(); return r; }; });
  MK.auto({ tables: C.tables || '.t,table', own: C.own, boxId: C.box, box: 1 });
  MK.onChange = function () { more = false; C.redraw(); };
  window.addEventListener('beforeprint', function () { Array.prototype.forEach.call(box.querySelectorAll('.paper'), function (p) { p.style.zoom = ''; }); });
  window.addEventListener('afterprint', function () { if (MK.on) paper(); });
  if (C.ready()) { if (MK.on) after(); }
})();
