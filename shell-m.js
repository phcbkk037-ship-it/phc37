/* PHC37 shell-m.js 1.1.0 (PWA 2.83.0 · 31/12/2569) — หน้าหลักและหน้ากลางของ PHC37 บนมือถือ "แบบนิ่ง" (มาตรฐาน claude/PHC37_Mobile_Standard.md 1.4)
   หน้าหลัก · กระดานภาพรวม · งานของฉัน · มอบหมายงาน · เวชระเบียนกลาง · ทะเบียนบุคลากร · พื้นที่และผู้รับผิดชอบ · ผู้ใช้งาน/คำขอ/สิทธิ์/บันทึกการใช้งาน
   แถบบน + แถบหัวข้อ + เมนูล่าง อยู่กับที่ เลื่อนเฉพาะเนื้อหา · หน้าต่าง: หัวกับปุ่มบันทึกอยู่กับที่ เลื่อนเฉพาะคำถาม
   ไม่แตะตรรกะเดิม: แถบบน/เมนูล่าง/หัวข้อ เรียกปุ่มเดิมของหน้า · ตาราง → การ์ด ด้วย mkit · จอคอมพิวเตอร์ไม่ถูกแตะ */
(function () {
  'use strict';
  var MK = window.MK, P = window.PHC37; if (!MK || !P || !P.viewBar) return;
  var $ = function (q) { return document.querySelector(q); }, root = document.documentElement, cur = '';
  /* cards = แปลงเนื้อหาด้วย mkit · tabs = แถบหัวข้อของหน้า (ตัวแรกที่เห็น) */
  var V = {
    'view-home': {}, 'view-board': { own: 1 },
    'view-tasks': { cards: 1, sync: '#tk-refresh', tabs: '.gw-boxes' }, 'view-patients': { cards: 1, sync: '#pt-refresh' }, 'view-personnel': { cards: 1, sync: '#psn-refresh' },
    'view-area': { cards: 1, sync: '#ar-refresh', tabs: '#ar-tabs' }, 'view-admin': { cards: 1, sync: '#adm-refresh', tabs: '#adm-tiles,#adm-subtabs,#lg2-tabs' }
  };
  var SYNC = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 4L20 15M20 20v-5h-5"/></svg>';
  /* ---------- แถบหัวข้อ + เมนูล่าง ---------- */
  var main = $('.gw7-main'), T = document.createElement('div'), N = document.createElement('nav'), NIT = [], NSIG = '';
  T.className = 'm-subbar m-tabbar gw7-tb'; T.hidden = true; main.insertBefore(T, $('.gw7-container'));
  N.className = 'm-nav gw7-nb'; N.hidden = true; N.setAttribute('aria-label', 'เมนูหลัก'); N.setAttribute('data-fx', 'off'); main.appendChild(N);
  function vis(e) { for (var x = e; x && x.id !== 'gw7-side'; x = x.parentElement) if (x.hidden) return false; return !!e; }
  function side(k) { return $('#gw7-side .gw7-nav[data-go="' + k + '"]'); }
  function num(b) { var e = b && b.querySelector('.gw7-badge'); return e && !e.hidden ? e.textContent.trim() : ''; }
  function tabs() {
    var s = V[cur] || {}, el = document.getElementById(cur), t = null;
    if (s.tabs && MK.on) t = s.tabs.split(',').map(function (q) { return el.querySelector(q); }).filter(function (x) { return x && (x.classList.contains('m-pin') ? !x.closest('[hidden]') : x.getClientRects().length) && MK.tabBtns(x).length > 1; })[0];
    if (!t) { T.hidden = true; T._s = null; return; }
    T._s = t; MK.tabDraw(T, t, cur + (t.id || ''), function () { if (MK.on) tabs(); });
  }
  T.addEventListener('click', function (e) { var b = e.target.closest('button'), x = b && T._s && MK.tabBtns(T._s)[Number(b.dataset.i)]; if (!x) return; x.click(); document.getElementById(cur).scrollTop = 0; tabs(); });
  /** 3 ช่องแรกตามสิทธิ์ของผู้ใช้ + เพิ่มเติม · ที่เหลืออยู่ในเพิ่มเติม */
  function items() {
    var L = [['home', 'หน้าหลัก', 'home'], ['tasks', 'งานของฉัน', 'check'], ['board', 'ภาพรวม', 'chart'], ['patients', 'เวชระเบียน', 'user'], ['survey', 'แบบสอบถาม', 'doc']].filter(function (x) { return vis(side(x[0])); }).slice(0, 4);
    return L.map(function (x) { return { k: x[0], t: x[1], ic: x[2], n: num(side(x[0])) }; }).concat([{ k: 'more', t: 'เพิ่มเติม', ic: 'more', n: rest(L.map(function (x) { return x[0]; })).some(num) ? '!' : '' }]);
  }
  function rest(inBar) { return Array.prototype.filter.call(document.querySelectorAll('#gw7-side .gw7-nav'), function (b) { return b.id !== 'gw7-apps-toggle' && vis(b) && inBar.indexOf(b.dataset.go) < 0; }); }
  function nav() {
    var on = !!V[cur] && MK.detect(); N.hidden = !on; root.classList.toggle('gw7-nbar', on); if (!on) return; NIT = items();
    var sig = NIT.map(function (x) { return x.k; }).join(); if (sig !== NSIG) { NSIG = sig; N.innerHTML = NIT.map(function (x) { return '<button type="button" data-k="' + x.k + '">' + MK.icon(x.ic, 23) + '<span>' + x.t + '</span><em hidden></em></button>'; }).join(''); }
    var a = $('#gw7-side .gw7-nav.gw7-active'), go = more ? 'more' : cur === 'view-home' ? 'home' : cur === 'view-board' ? 'board' : a ? a.dataset.go : '', has = NIT.some(function (x) { return x.k === go; });
    NIT.forEach(function (x, i) { var b = N.children[i], s = x.k === (has ? go : 'more'), m = b.lastChild; b.classList.toggle('on', s); if (s) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); m.hidden = !x.n; if (m.textContent !== x.n) m.textContent = x.n; });
  }
  N.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var k = b.dataset.k, was = more; sheet(false);
    if (k === 'more') { if (!was) sheet(true); return; }
    if (b.classList.contains('on') && !was && (k !== 'home' || !document.querySelector('#menu-groups [data-key="__back"]'))) { var el = document.getElementById(cur); if (el) el.scrollTop = 0; return; }
    if (!was || !(k === 'home' && cur === 'view-home')) side(k).click();
  });
  /* แผ่น "เพิ่มเติม": ลอยเหนือเมนูล่าง หน้าด้านหลังไม่ขยับ */
  var more = null, OI = { users: 'user', requests: 'clip', area: 'pin', perm: 'gear', assign: 'send', logs: 'doc', survey: 'doc', patients: 'user', board: 'chart' };
  function sheet(on) {
    if (more) { more.remove(); more = null; if (!on) nav(); } if (!on) return;
    more = document.createElement('div'); more.className = 'gw7-mo'; more.setAttribute('data-fx', 'off');
    var L = rest(NIT.map(function (x) { return x.k; }));
    more.innerHTML = '<div class="gw7-mo-b" role="dialog" aria-modal="true" aria-label="เพิ่มเติม"><div class="gw7-mo-h"><h3>เพิ่มเติม</h3><button type="button" data-x="1" aria-label="ปิด">' + MK.icon('x', 22, 2.2) + '</button></div><div class="gw7-mo-l">' + L.map(function (b, i) {
      var t = b.querySelector('.gw7-nav-text').textContent, n = num(b), bad = b.id === 'nav-logout'; return '<button type="button" class="m-it' + (bad ? ' bad' : '') + '" data-g="' + (b.dataset.go || b.id) + '" data-i="' + i + '">' + MK.icon(OI[b.dataset.go] || (bad ? 'back' : b.id === 'nav-change' ? 'gear' : 'out'), 22) + '<b class="m-g1">' + MK.esc(t) + '</b>' + (n ? MK.tag(n, 'r') : '') + MK.icon('next', 18) + '</button>'; }).join('') + '</div></div>';
    main.insertBefore(more, N); if (MK.rows) MK.rows(more); nav();
    more.addEventListener('click', function (e) { var b = e.target.closest('button'); if (e.target === more || (b && b.dataset.x)) { sheet(false); return; } if (b) { sheet(false); L[Number(b.dataset.i)].click(); } });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && more) sheet(false); });
  new MutationObserver(function () { if (!N.hidden) nav(); }).observe($('#gw7-side'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  /* ---------- หน้าต่าง: หัวกับแถวปุ่มอยู่กับที่ · มีข้อความเตือนแล้วเลื่อนกลับมาให้เห็น ---------- */
  function dialogs() {
    Array.prototype.forEach.call(document.querySelectorAll('dialog.dialog'), function (d) {
      var w = d.firstElementChild; if (d._ms || !w) return; d._ms = 1; Array.prototype.forEach.call(w.querySelectorAll('h2,.dialog-actions .btn'), function (x) { var c = x.firstChild; if (c && c.nodeType === 3 && !x.children.length) { var t = c.nodeValue.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\u2715]+\s+/u, ''); if (t.trim()) c.nodeValue = t; } }); var b = MK.sheet(w, Array.prototype.filter.call(w.children, function (x) { return x.classList.contains('dialog-actions'); })[0]); if (!b) return;
      new MutationObserver(function (l) { l.forEach(function (x) { if (x.target.classList && x.target.classList.contains('alert') && !x.target.hidden) b.scrollTop = 0; }); }).observe(b, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
      new MutationObserver(function () { if (d.open) b.scrollTop = 0; }).observe(d, { attributes: true, attributeFilter: ['open'] });
    });
  }
  new MutationObserver(function (l) { if (MK.detect() && l.some(function (x) { return Array.prototype.some.call(x.addedNodes, function (n) { return n.nodeName === 'DIALOG'; }); })) dialogs(); }).observe(document.body, { childList: true, subtree: true });
  MK.apply = function () {
    var s = V[cur], sm = MK.detect(), v = !!(s && s.cards) && sm, ch = v !== MK.on; MK.on = v; if (sm) dialogs();
    root.classList.toggle('mkd', sm); root.classList.toggle('mkh', sm && cur === 'view-home'); ['mk', 'mk2', 'mk3', 'mks'].forEach(function (c) { root.classList.toggle(c, v); });
    if (s && !s.own) P.viewBar(cur, sm ? { title: '', back: cur === 'view-home' ? null : function () { P.goHome(); }, backLabel: 'กลับหน้าหลัก', right: s.sync ? [{ svg: SYNC, label: 'โหลดใหม่', fn: function () { var b = $(s.sync); if (b) b.click(); } }] : [] } : null);
    var el = document.getElementById(cur);
    if (el && s && s.cards) { el.classList.toggle('m-legacy', v); el.classList.toggle('m-ap', v); if (v) MK.tidy(el); }
    if (cur === 'view-home') homeBar(); if (!s || !sm) sheet(false); nav(); tabs(); return ch;
  };
  MK.onChange = null;
  /* หน้าหลัก: เปิดโฟลเดอร์ = เริ่มบนสุด มีปุ่มกลับบนแถบ · กลับออกมา = อยู่ตำแหน่งเดิม */
  var H = $('#view-home'), HY = 0, LY = 0, GR = false;
  function tile() { return H.querySelector('#menu-groups [data-key="__back"]'); }
  H.addEventListener('scroll', function () { LY = H.scrollTop; }, { passive: true });
  function homeBar() { var t = tile(); if (cur !== 'view-home' || !MK.detect()) return; P.viewBar(cur, { title: t ? ($('#home-menu-title').textContent || '').split('\u203A').pop().replace(/^[^\u0E00-\u0E7FA-Za-z0-9]+/, '') : '', back: t ? function () { var x = tile(); if (x) x.click(); } : null, backLabel: 'กลับเมนูหลัก', right: [] }); }
  new MutationObserver(function () { var g = !!tile(); if (g === GR) return; GR = g; if (!MK.detect()) return; if (g) { HY = LY; H.scrollTop = 0; } else H.scrollTop = HY; homeBar(); }).observe($('#menu-groups'), { childList: true, subtree: true });
  document.addEventListener('phc37:view', function (e) { sheet(false); cur = e.detail; MK.apply(); var el = document.getElementById(cur); if (MK.on && el) el.scrollTop = 0; setTimeout(tabs, 0); });
  MK.auto({ tables: '.gw-table:not(.perm-table),.psn-table', view: function () { return document.getElementById(cur); } });
  root.classList.remove('mk2', 'mk3');
  new MutationObserver(function () { if (MK.on) tabs(); }).observe($('#view-admin'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  var v = document.querySelector('#shell .gw7-container > .view:not([hidden])'); if (v) cur = v.id; MK.apply();
})();
