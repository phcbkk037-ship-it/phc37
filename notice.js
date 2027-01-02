/* PHC37 PWA — notice.js (PHC37-PWA-NOTICE-2.1.0 · 30 ธ.ค. 2569 · 2.1.0 แถบหน้าหลักแยกเป็น แจ้งเตือน / งานที่ได้รับมอบหมาย มีไอคอน · กระดิ่งสั่นเมื่อมีเรื่องใหม่ · 2.0.0 เลือกระบบที่ให้แจ้งเตือนต่อคน ใช้ทุกเครื่อง: ปิดแล้วไม่เด้ง ไม่นับในกระดิ่ง ดูได้ในแท็บ "ปิดไว้" · เอาเครื่องที่ไม่ใช้แล้วออกได้ · 1.9.0 แบบสอบถาม: เรื่องแจ้งเตือน (ร้องเรียน / ขอให้ติดต่อกลับ) ดูรายละเอียด + เบอร์โทร + ดำเนินการแล้ว (Edge 2.44.0) · 1.8.0 มาตรฐานการเรียกข้อมูล ชุด 5: ตัวเลขกระดิ่ง/แถบงานรอบนหน้าหลักใช้จำนวนจากเลขรุ่น (Edge 2.43.0 + 52_notice_counts.sql) · โหลดรายการเต็มเมื่อเปิดกระดิ่ง/หน้าเรื่องเท่านั้น · Edge/SQL เก่า = โหลดแบบเดิม · 1.7.0 15 ธ.ค. 2569 · 1.7.0 แบบสอบถามรายห้อง: ปุ่ม "ดำเนินการแล้ว" + หมายเหตุ · 1.6.0 2 ธ.ค. 2569 · 1.6.0 ความคิดเห็นประเมินเจ้าหน้าที่รอกรอง → เปิดหน้ากรองในระบบแบบสอบถาม) : ศูนย์แจ้งเตือนกลาง (ระยะ 2)
 * 1.5.0: เวชระเบียนออนไลน์ — เปิดคำขอตรงจากแจ้งเตือน · รับเรื่องจากกระดิ่ง
 * 1.4.0: รอบ 4 — เปิดระบบ อสส. / ผู้สูงอายุ / ควบคุมโรค / กลุ่มเสี่ยงชุมชน / ลูกน้ำ / แจ้งซ่อม จากแจ้งเตือน · ระบบที่ให้เด้งครบทุกระบบ
 * 1.3.0: รอบ 3 — เปิดระบบ NCD / ผ้าอ้อม / IMC จากแจ้งเตือน · ระบบที่ให้เด้ง เพิ่ม NCD / ผ้าอ้อม / IMC
 * 1.2.0: รอบ 2 — เปิดเคส LTC / IC ตรงจากแจ้งเตือน · เปิดระบบ WBC / ARV · ระบบที่ให้เด้ง เพิ่ม LTC / IC / WBC / ARV
 * 1.1.0 (ผู้ใช้ 2 ธ.ค.): หน้าหลักเหลือแถบสรุป "งานรอดำเนินการ" บรรทัดเดียว (รวมการ์ดงานมอบหมายเดิม · ไม่มีงาน = ซ่อน)
 *   · รายการอยู่ในกระดิ่ง แบ่งแท็บ ของกลุ่มงาน / ของฉัน / อื่น ๆ · เปิดแจ้งเตือนครั้งเดียวต่อคนต่อเครื่อง (ออกแล้วเข้าใหม่ไม่ต้องกด)
 *   · ปุ่มเปิดแจ้งเตือนอัปเดตตัวรับ (sw.js) ก่อน + แสดงรุ่นตัวรับในหน้าตั้งค่า
 * - 1 ผู้ป่วย = 1 แถว (ต่อระบบ) · กดแถว = เห็นแต่ละเรื่อง + ปุ่มรับเรื่อง / เปิดในระบบ
 * - ตัวเลขกระดิ่ง = แจ้งเตือนงานเดิม + ผู้ป่วยที่มีเรื่องยังไม่เปิดดู · เปิดดูผู้ป่วย = ทุกเรื่องของคนนั้นอ่านแล้ว (งานยังค้างจนทำเสร็จ)
 * - ไม่เช็กตามรอบเวลา: เช็กเลขรุ่น (เล็กมาก) เมื่อเปิดแอป / เปลี่ยนหน้า / กลับมาที่แท็บ / ได้รับแจ้งเตือนเด้ง → เปลี่ยนจึงดึงรายการ
 * - superadmin (แท็บตั้งค่า): สร้างกุญแจ VAPID ในเบราว์เซอร์ · วันหยุดราชการ · ชื่อกลุ่มงานในใบส่งต่อ · เปิด/ปิด · นำเข้าเรื่องค้าง */
(function () {
  'use strict';
  var P = window.PHC37;
  if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { v: '', u: 0, data: null, at: 0, bellTab: '', wantTab: '', group: null, loading: null, cnt: null, stale: false };
  var APPS = [['ref', 'ระบบส่งต่อกลาง'], ['ltc', 'ดูแลสุขภาพที่บ้าน (HHC)'], ['ic', 'IC Watch'], ['wbc', 'คลินิกเด็กดี'], ['arv', 'ARV'], ['ncd', 'NCD'], ['adp', 'ผ้าอ้อมผู้ใหญ่'], ['imc', 'IMC'], ['oss', 'อสส.'], ['eld', 'ผู้สูงอายุ'], ['cdc', 'ควบคุมโรค'], ['cnr', 'กลุ่มเสี่ยงชุมชน'], ['lvs', 'ลูกน้ำยุงลาย'], ['ita', 'แจ้งซ่อม'], ['omr', 'เวชระเบียนออนไลน์'], ['vac', 'วัคซีน'], ['survey', 'แบบสอบถาม'], ['svy', 'ประเมินเจ้าหน้าที่รายบุคคล'], ['material', 'เบิก–จ่ายวัสดุ']];
  var KEY_HINT = 'phc37.pushHint', KEY_SYNC = 'phc37.pushSync', KEY_OPEN = 'phc37.openNotice', KEY_USERS = 'phc37.pushUsers', KEY_EP = 'phc37.pushEp';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function call(action, data, loud) { data = data || {}; data.token = P.token(); return P.api(action, data, loud ? undefined : { quiet: true }); }
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function openDlg(d) { if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); }
  function me() { var p = P.profile(); return (p && p.user && p.user.username) || ''; }
  function ago(t) {
    var ms = Date.now() - new Date(t).getTime();
    if (!(ms >= 0)) return '';
    var m = Math.floor(ms / 60000);
    if (m < 1) return 'เมื่อสักครู่';
    if (m < 60) return m + ' นาทีที่แล้ว';
    var h = Math.floor(m / 60);
    if (h < 24) return h + ' ชม.ที่แล้ว';
    return Math.floor(h / 24) + ' วันที่แล้ว';
  }

  // ---------- เลขรุ่น → ดึงรายการเมื่อเปลี่ยน ----------
  function check(force) {
    if (!P.token()) return Promise.resolve(null);
    if (!force && Date.now() - S.at < 15000) return Promise.resolve(null);
    S.at = Date.now();
    return call('notice.ver').then(function (r) {
      if (!r || !r.ok) return null;
      S.u = r.u || 0; badge();
      var changed = r.v !== S.v;
      if (r.lite && r.counts) S.cnt = r.counts;
      if (!(changed || force || !S.data || S.stale)) return S.data;
      if (r.lite && r.counts && !wantFull()) {
        // 1.8.0 ยังไม่ได้เปิดกระดิ่ง/หน้าเรื่อง → ใช้จำนวนจากเลขรุ่น · รายการเต็มโหลดตอนเปิดกระดิ่ง
        if (changed || !S.data) S.stale = true;
        S.v = r.v;
        renderStrip();
        if (changed && window.PHC37Tasks) window.PHC37Tasks.refresh(true);
        return S.data;
      }
      return load();
    });
  }
  function wantFull() { var a = $('dlg-notif'), b = $('dlg-notice'); return !!((a && a.open) || (b && b.open)); }
  function load() {
    if (S.loading) return S.loading;
    S.loading = call('notice.inbox').then(function (r) {
      S.loading = null;
      if (!r || !r.ok) return null;
      var changed = r.v !== S.v;
      S.v = r.v; S.u = r.u || 0; S.data = r; S.stale = false; S.cnt = r.counts || S.cnt;
      renderStrip(); badge();
      if ($('dlg-notif') && $('dlg-notif').open) renderBellTab();
      if (changed && window.PHC37Tasks) window.PHC37Tasks.refresh(true);
      if (S.group) { var g = find(S.group.key); if (g && $('dlg-notice').open) showGroup(g, true); }
      return r;
    }, function () { S.loading = null; return null; });
    return S.loading;
  }
  function find(key) { return ((S.data && S.data.items) || []).filter(function (g) { return g.key === key; })[0] || null; }
  function counts() { return (!S.stale && S.data && S.data.counts) || S.cnt || (S.data && S.data.counts) || { group: 0, mine: 0, mute: 0 }; }
  function tasks() { return (window.PHC37Tasks && window.PHC37Tasks.summary && window.PHC37Tasks.summary()) || null; }
  function tasksUnread() { return (window.PHC37Tasks && window.PHC37Tasks.unread) ? window.PHC37Tasks.unread() : 0; }
  /** ตัวเลขกระดิ่ง = แจ้งเตือนงานเดิมที่ยังไม่อ่าน + ผู้ป่วย/รายการที่มีเรื่องยังไม่เปิดดู */
  function badge() {
    var b = $('bell-badge'); if (!b) return;
    var n = tasksUnread() + (S.u || 0);
    b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n);
    if (n > (S.seenN || 0) && window.PHC37Icons) window.PHC37Icons.play($('bell-ic'));   // มีเรื่องเพิ่ม = กระดิ่งสั่น 1 ครั้ง
    S.seenN = n;
  }

  // ---------- แถบสรุปบนหน้าหลัก: "งานรอดำเนินการ" (ไม่มีงาน = ซ่อนทั้งแถบ) ----------
  function pic(id, key) {
    var h = $(id), p = h && window.PHC37Icons && window.PHC37Icons.get(key, id); if (!p || p.parentNode === h) return;
    h.textContent = ''; h.classList.add('pic'); h.appendChild(p); if (h.parentNode) h.parentNode.classList.add('cute');
  }
  function pics() { pic('bell-ic', '__bell'); pic('pd-bell-ic', '__bell'); pic('pd-task-ic', '__task'); pic('home-svy-ic', '__svy'); }
  function renderStrip() {
    var box = $('home-pending'), wrap = $('pd-chips'), wrapT = $('pd-chips-task'); if (!box || !wrap || !wrapT) return;
    wrap.textContent = ''; wrapT.textContent = '';
    if (!P.token()) { box.hidden = true; return; }
    var c = counts(), t = tasks() || {};
    [
      [c.group, 'รอรับเรื่อง', 'accent', function () { openBell('group'); }],
      [c.mine, 'ของฉัน', '', function () { openBell('mine'); }],
      [t.todo, 'ต้องทำ', '', function () { if (window.PHC37Tasks) window.PHC37Tasks.open('todo'); }, 1],
      [t.overdue, 'เลยกำหนด', 'danger', function () { if (window.PHC37Tasks) window.PHC37Tasks.open('todo'); }, 1],
      [t.canAssign ? t.toReview : 0, 'รอคุณตรวจรับ', '', function () { if (window.PHC37Tasks) window.PHC37Tasks.open('review', true); }, 1]
    ].forEach(function (x) {
      if (x[0]) (x[4] ? wrapT : wrap).appendChild(btn('pd-chip' + (x[2] ? ' ' + x[2] : ''), x[1] + ' ' + x[0], x[3]));
    });
    $('pd-bell').hidden = !wrap.childNodes.length; $('pd-task').hidden = !wrapT.childNodes.length;
    $('pd-task').querySelector('h3').textContent = t.todo || t.overdue ? 'งานที่ได้รับมอบหมาย' : 'งานที่มอบหมาย';
    box.hidden = !wrap.childNodes.length && !wrapT.childNodes.length;
  }

  // ---------- แถวผู้ป่วย 1 ราย ----------
  function rowOf(g) {
    var r = el('button', 'nc-row' + (g.unread ? ' unread' : '') + (g.severity >= 2 ? ' sev2' : (g.severity >= 1 ? ' sev1' : '')));
    r.type = 'button';
    r.appendChild(el('span', 'nc-dot', ''));
    var main = el('span', 'nc-main');
    var name = g.patient ? (g.patient.name || 'ผู้ป่วย (ไม่พบชื่อในเวชระเบียนกลาง)') : g.title;
    main.appendChild(el('span', 'nc-name', name));
    var sub = [g.appName];
    if (g.patient && g.patient.hn) sub.push('HN ' + g.patient.hn);
    sub.push(g.count > 1 ? g.count + ' เรื่อง' : (g.entries[0] && g.patient ? g.entries[0].title : ''));
    main.appendChild(el('span', 'nc-sub', sub.filter(Boolean).join(' · ')));
    r.appendChild(main);
    var side = el('span', 'nc-side');
    if (g.severity >= 2) side.appendChild(el('span', 'chip danger', 'ด่วนมาก'));
    else if (g.severity >= 1) side.appendChild(el('span', 'chip warn', 'ด่วน'));
    if (g.entries.some(function (e) { return e.stale; })) side.appendChild(el('span', 'chip danger', 'ค้าง'));
    side.appendChild(el('span', 'nc-time', ago(g.at)));
    r.appendChild(side);
    r.addEventListener('click', function () { var d = $('dlg-notif'); if (d && d.open) d.close(); showGroup(g); });
    return r;
  }

  // ---------- กระดิ่ง: แท็บ ของกลุ่มงาน / ของฉัน / อื่น ๆ ----------
  function openBell(tab) { S.wantTab = tab || ''; var b = $('btn-bell'); if (b) b.click(); }
  /** tasks.js เรียกตอนเปิดกระดิ่ง (แท็บ "อื่น ๆ" = แจ้งเตือนงานเดิม โหลดโดย tasks.js) */
  function bellOpen() {
    var c = counts();
    S.bellTab = S.wantTab || (c.group ? 'group' : (c.mine ? 'mine' : (tasksUnread() ? 'other' : (S.bellTab || 'group'))));
    S.wantTab = '';
    renderBellTab(); bellPushHint();
    if (S.stale || !S.data) load(); else check(false);   // 1.8.0 รายการเต็มโหลดตอนเปิดกระดิ่ง
  }
  function renderBellTab() {
    var c = counts(), n = { group: c.group || 0, mine: c.mine || 0, other: tasksUnread(), mute: (c.mute || 0) + mutedNotifs() };
    if (S.bellTab === 'mute' && !n.mute) S.bellTab = 'mine';
    Array.prototype.forEach.call(document.querySelectorAll('[data-nf-tab]'), function (b) {
      var k = b.getAttribute('data-nf-tab');
      b.classList.toggle('active', k === S.bellTab);
      b.setAttribute('aria-selected', String(k === S.bellTab));
      var x = b.querySelector('.badge'); x.textContent = n[k]; x.hidden = !n[k];
      if (k === 'mute') b.hidden = !n.mute;   // 2.0.0 แสดงเมื่อมีเรื่องของระบบที่ปิดไว้เท่านั้น
    });
    var other = S.bellTab === 'other', mute = S.bellTab === 'mute', nl = $('nf-list');
    nl.hidden = !(other || mute); nl.setAttribute('data-f', S.bellTab);
    $('nf-readall').hidden = !other;
    var box = $('nf-notice'); box.hidden = other; box.textContent = '';
    listEmpty();
    if (other) return;
    if (mute) {
      var info = el('p', 'nc-mute-note', 'ระบบที่คุณปิดแจ้งเตือนไว้ ไม่เด้งและไม่นับในตัวเลขกระดิ่ง ');
      info.appendChild(btn('btn btn-ghost btn-sm', 'เปลี่ยน', function () { $('dlg-notif').close(); openPushDlg(); }));
      box.appendChild(info);
    }
    if ((S.stale || !S.data) && P.token()) { box.appendChild(el('p', 'empty', 'กำลังโหลด…')); return; }
    var items = ((S.data && S.data.items) || []).filter(function (g) { return g.tab === S.bellTab; });
    if (!items.length) { if (!mute) box.appendChild(el('p', 'empty', S.bellTab === 'group' ? 'ไม่มีเรื่องรอรับในกลุ่มงานของคุณ' : 'ไม่มีเรื่องที่ต้องดำเนินการ')); return; }
    items.forEach(function (g) { box.appendChild(rowOf(g)); });
  }

  /** รายการแจ้งเตือนงานเดิม (tasks.js วาดใน #nf-list) ของระบบที่ปิดไว้ */
  function mutedNotifs() { return document.querySelectorAll('#nf-list .nf-item.mute').length; }
  function listEmpty() {
    var nl = $('nf-list'), old = nl.querySelector('.nf-none'); if (old) old.remove();
    if (S.bellTab !== 'other' || !nl.querySelector('.nf-item')) return;
    if (!nl.querySelector('.nf-item:not(.mute)')) nl.appendChild(el('p', 'empty nf-none', 'ยังไม่มีการแจ้งเตือน'));
  }

  // ---------- หน้าต่างผู้ป่วย 1 ราย: แต่ละเรื่อง ----------
  function showGroup(g, keep) {
    S.group = g;
    var d = $('dlg-notice');
    $('ncd-title').textContent = g.patient ? (g.patient.name || 'ผู้ป่วย') : g.title;
    $('ncd-meta').textContent = [g.appName, g.patient && g.patient.hn ? 'HN ' + g.patient.hn : '', g.count + ' เรื่อง'].filter(Boolean).join(' · ');
    var body = $('ncd-body'); body.textContent = '';
    g.entries.forEach(function (e) {
      var card = el('div', 'nc-entry' + (e.read ? '' : ' unread'));
      var head = el('div', 'nc-ehead');
      head.appendChild(el('b', null, e.title));
      var chips = el('span', 'row-flags');
      chips.appendChild(el('span', 'chip ' + (e.mode === 'claim' ? 'warn' : (e.mode === 'info' ? 'info' : 'ok')),
        e.mode === 'claim' ? 'รอผู้รับเรื่อง' : (e.mode === 'info' ? 'แจ้งเพื่อทราบ' : (e.claimedName ? 'ผู้รับเรื่อง: ' + e.claimedName : 'ต้องดำเนินการ'))));
      if (e.stale) chips.appendChild(el('span', 'chip danger', 'ยังไม่มีผู้รับเกิน 2 วันทำการ'));
      if (e.due) {
        var late = new Date(e.due).getTime() < Date.now();
        chips.appendChild(el('span', 'chip ' + (late ? 'danger' : 'info'), (late ? 'เลยกำหนด ' : 'กำหนด ') + P.fmtTime(e.due, true)));
      }
      head.appendChild(chips);
      card.appendChild(head);
      if (e.body) card.appendChild(el('p', 'nc-ebody', e.body));
      card.appendChild(el('p', 'muted small', P.fmtTime(e.at)));
      var acts = el('div', 'nc-eacts');
      if (e.canClaim) acts.appendChild(btn('btn btn-primary btn-sm', '✋ รับเรื่อง', function (ev) { claim(e, ev.currentTarget); }));
      if (g.app === 'svy' && e.topic === 'room' && e.mode === 'todo') {   // 2.61.0 แบบสอบถามรายห้อง: ผู้รับผิดชอบกดดำเนินการแล้ว (+ หมายเหตุ)
        var ni = document.createElement('input'); ni.className = 'input'; ni.placeholder = 'หมายเหตุ (ไม่บังคับ) เช่น เติมสบู่แล้ว'; ni.style.cssText = 'flex:1 1 220px;min-width:0';
        acts.appendChild(ni);
        acts.appendChild(btn('btn btn-primary btn-sm', '✅ ดำเนินการแล้ว', function (ev) { roomDone(e, ni.value, ev.currentTarget); }));
      }
      if (g.app === 'svy' && e.topic === 'cmp' && e.mode === 'todo') {   // 1.9.0 เรื่องแจ้งเตือนจากแบบสอบถาม
        var cbox = el('div', 'nc-case'); card.appendChild(cbox);
        acts.appendChild(btn('btn btn-edit btn-sm', '📞 ดูรายละเอียด / เบอร์โทร', function (ev) { caseOpen(e, cbox, ev.currentTarget); }));
        var ci = document.createElement('input'); ci.className = 'input'; ci.placeholder = 'บันทึกการดำเนินการ (ไม่บังคับ) เช่น โทรกลับแล้ว'; ci.style.cssText = 'flex:1 1 220px;min-width:0';
        acts.appendChild(ci);
        acts.appendChild(btn('btn btn-primary btn-sm', '✅ ดำเนินการแล้ว', function (ev) { roomDone(e, ci.value, ev.currentTarget); }));
      }
      if (e.url) acts.appendChild(btn('btn btn-edit btn-sm', g.app === 'svy' && e.topic === 'ct' ? '👁 ดูชื่อและเบอร์ (เห็นเฉพาะคุณ)' : '➡ เปิด ' + g.appName, function () { openUrl(e.url); }));
      if (acts.childNodes.length) card.appendChild(acts);
      body.appendChild(card);
    });
    if (!keep) openDlg(d);
    var ids = g.entries.filter(function (e) { return !e.read; }).map(function (e) { return e.id; });
    if (ids.length) {
      call('notice.read', { ids: ids }).then(function (r) {
        if (!r || !r.ok) return;
        g.entries.forEach(function (e) { e.read = true; }); g.unread = false;
        S.v = ''; check(true);
      });
    }
  }
  function caseOpen(e, box, b) {   // 1.9.0 คำตอบทั้งชุด + เบอร์โทร (การเปิดดูเบอร์บันทึกในประวัติระบบ)
    if (b.disabled) return;
    b.disabled = true;
    call('svy.case', { id: e.ref, phone: true }, true).then(function (r) {
      b.disabled = false;
      if (!r || !r.ok) { P.toast((r && r.message) || 'เปิดเรื่องไม่สำเร็จ', 'err'); return; }
      box.textContent = '';
      (r.lines || []).forEach(function (l) { var p = el('p', 'small'); p.appendChild(el('b', null, l.q + ': ')); p.appendChild(document.createTextNode(l.a)); box.appendChild(p); });
      if (r.phone) {
        var a = document.createElement('a'); a.href = 'tel:' + r.phone; a.className = 'btn btn-primary btn-sm';
        a.textContent = '📞 โทร ' + r.phone.replace(/^(\d{3})(\d{3})(\d+)$/, '$1-$2-$3'); box.appendChild(a);
        box.appendChild(el('p', 'muted small', 'เบอร์จะถูกลบเมื่อกด "ดำเนินการแล้ว" หรือครบ 30 วัน'));
      } else if (r.hasPhone === false) box.appendChild(el('p', 'muted small', 'ไม่มีเบอร์ติดต่อกลับ (ไม่ได้ให้ไว้ หรือถูกลบแล้ว)'));
    });
  }
  function roomDone(e, note, b) {
    if (b.disabled) return;
    b.disabled = true; var t = b.textContent; b.textContent = 'กำลังบันทึก…';
    call('svy.roomDone', { id: e.ref, note: note }, true).then(function (r) {
      b.disabled = false; b.textContent = t;
      if (!r || !r.ok) { P.toast((r && r.message) || 'บันทึกไม่สำเร็จ', 'err'); return; }
      P.toast(r.message || 'บันทึกแล้ว');
      try { $('dlg-notice').close(); } catch (x) {}
      setTimeout(function () { S.v = ''; check(true); }, 500);
    });
  }
  function claim(e, b) {
    if (b.disabled) return;
    b.disabled = true; var t = b.textContent; b.textContent = 'กำลังรับเรื่อง…';
    call('notice.claim', { id: e.id }, true).then(function (r) {
      b.disabled = false; b.textContent = t;
      if (!r || !r.ok) { P.toast((r && r.message) || 'รับเรื่องไม่สำเร็จ', 'err'); load(); return; }
      P.toast(r.message || 'รับเรื่องแล้ว');
      setTimeout(function () { S.v = ''; check(true); }, 700);   // กฎเหตุการณ์ปรับรายการเบื้องหลัง
    });
  }
  /** #app:ref/<ReferralID> → เปิดระบบส่งต่อตรงใบ */
  function openUrl(url) {
    var m = /^#app:([a-z0-9]+)(?:\/(.*))?$/.exec(String(url || ''));
    if (!m) return;
    var menus = ((P.profile() || {}).menus) || [];
    var APPMENU = { ltc: ['ltc_hhc_palliativecare', 'PHC37Ltc', 'phc37.ltcOpenCase'], ic: ['ic_surveillance', 'PHC37Ic', 'phc37.icOpenCase'],
      wbc: ['opd_well_baby_clinic', 'PHC37Wbc', ''], arv: ['opd_arv_treatment_followup', 'PHC37Arv', ''],
      ncd: ['ncd_care_management', 'PHC37Ncd', ''], adp: ['socialwork_adultdiapersupport', 'PHC37Adp', ''], imc: ['imc_rehab', 'PHC37Imc', ''],
      oss: ['oss_evaluation', 'PHC37Oss', ''], eld: ['elderly_care', 'PHC37Eld', ''], cdc: ['disease_control', 'PHC37Cdc', ''], cnr: ['community_ncd_risk', 'PHC37Cnr', ''],
      lvs: ['larval_survey', 'PHC37Lvs', ''], ita: ['it_asset_repair', 'PHC37ItAsset', ''], omr: ['online_mr', 'PHC37Omr', 'phc37.omrOpen'], vac: ['vaccine', 'PHC37Vac', 'phc37.vacOpen'] };
    if (APPMENU[m[1]]) {   // 1.2.0 รอบ 2: LTC / IC (เปิดเคสตรง) · WBC / ARV (เปิดระบบ)
      var x = APPMENU[m[1]], am = menus.filter(function (y) { return String(y.key || '').toLowerCase() === x[0]; })[0];
      if (!am) { P.toast('บัญชีนี้ยังไม่มีสิทธิ์เข้าระบบนี้', 'err'); return; }
      try { if (x[2] && m[2]) sessionStorage.setItem(x[2], decodeURIComponent(m[2])); } catch (e) {}
      $('dlg-notice').close();
      if (window[x[1]]) window[x[1]].open(am); else P.toast('โหลดหน้าไม่สำเร็จ กรุณารีเฟรช', 'err');
      return;
    }
    if (m[1] === 'svy') {   // 1.6.0 ประเมินเจ้าหน้าที่: #app:svy/review/<กลุ่มงาน> → หน้ากรองความคิดเห็น
      $('dlg-notice').close();
      if (window.PHC37Survey) window.PHC37Survey.open(m[2] ? decodeURIComponent(m[2]) : 'person'); else P.toast('โหลดหน้าไม่สำเร็จ กรุณารีเฟรช', 'err');
      return;
    }
    if (m[1] === 'ref') {
      var mm = menus.filter(function (x) { return String(x.key || '').toLowerCase() === 'referral_center'; })[0];
      if (!mm) { P.toast('บัญชีนี้ยังไม่มีสิทธิ์เข้าระบบส่งต่อกลาง', 'err'); return; }
      try { if (m[2]) sessionStorage.setItem('phc37.refOpen', decodeURIComponent(m[2])); else sessionStorage.removeItem('phc37.refOpen'); } catch (e) {}
      $('dlg-notice').close();
      if (window.PHC37Ref) window.PHC37Ref.open(mm); else P.toast('โหลดหน้าไม่สำเร็จ กรุณารีเฟรช', 'err');
    }
  }

  // ---------- แจ้งเตือนเด้ง (Web Push) ----------
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function standalone() { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function deviceLabel() {
    var ua = navigator.userAgent, os = /android/i.test(ua) ? 'Android' : (isIos() ? 'iPhone/iPad' : (/windows/i.test(ua) ? 'Windows' : (/mac os/i.test(ua) ? 'Mac' : 'คอมพิวเตอร์')));
    var br = /edg\//i.test(ua) ? 'Edge' : (/chrome|crios/i.test(ua) ? 'Chrome' : (/firefox|fxios/i.test(ua) ? 'Firefox' : (/safari/i.test(ua) ? 'Safari' : 'เบราว์เซอร์')));
    return os + ' · ' + br + (standalone() ? ' (แอป)' : '');
  }
  function b64u(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var r = atob(s), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function b64e(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function reg() { return navigator.serviceWorker.ready; }
  function getSub() { if (!pushSupported()) return Promise.resolve(null); return reg().then(function (r) { return r.pushManager.getSubscription(); }).catch(function () { return null; }); }
  /** ผู้ใช้ที่เปิดแจ้งเตือนไว้ในเครื่องนี้ (เปิดครั้งเดียวต่อคนต่อเครื่อง · คนอื่นในเครื่องเดียวกันต้องเปิดเอง) */
  function pushUsers() { try { var a = JSON.parse(lget(KEY_USERS) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function pushUserSet(on) {
    var u = me(); if (!u) return;
    var a = pushUsers().filter(function (x) { return x !== u; });
    if (on) a.push(u);
    lset(KEY_USERS, JSON.stringify(a.slice(-20)));
  }
  function iEnabled() { return pushUsers().indexOf(me()) >= 0; }
  function sendSub(sub) {
    var j = sub.toJSON();
    return call('notice.subscribe', { endpoint: j.endpoint, keys: j.keys, device: deviceLabel(), oldEndpoint: lget(KEY_EP) || '' }).then(function (r) {
      if (r && r.ok) { lset(KEY_EP, j.endpoint); lset(KEY_SYNC, me() + '|' + new Date().toISOString().slice(0, 10)); pushUserSet(true); }
      return r;
    });
  }
  /** ตัวรับแจ้งเตือน (sw.js) รุ่นล่าสุด: สั่งตรวจรุ่นใหม่ แล้วรอให้พร้อม (ไม่เกิน 8 วินาที) */
  function swFresh() {
    if (!('serviceWorker' in navigator)) return Promise.resolve();
    return navigator.serviceWorker.getRegistration().then(function (r) {
      if (!r) return;
      return Promise.race([r.update().catch(function () {}).then(function () {
        var w = r.installing || r.waiting;
        if (!w) return;
        return new Promise(function (res) { w.addEventListener('statechange', function () { if (w.state === 'activated' || w.state === 'redundant') res(); }); });
      }), new Promise(function (res) { setTimeout(res, 8000); })]);
    }).catch(function () {});
  }
  /** รุ่นของตัวรับแจ้งเตือนที่ทำงานอยู่ (จากชื่อแคชของ sw.js) */
  function swVersion() {
    if (!('caches' in window)) return Promise.resolve('');
    return caches.keys().then(function (k) {
      return k.map(function (x) { var m = /^phc37-shell-v(.+)$/.exec(x); return m ? m[1] : ''; }).filter(Boolean).sort().pop() || '';
    }).catch(function () { return ''; });
  }
  function enablePush() {
    if (!pushSupported()) return Promise.resolve({ ok: false, message: 'เบราว์เซอร์นี้ไม่รองรับแจ้งเตือนเด้ง' });
    if (isIos() && !standalone()) return Promise.resolve({ ok: false, message: 'iPhone/iPad: เพิ่มแอปไปหน้าจอโฮมก่อน แล้วเปิดจากไอคอน' });
    return Promise.resolve(Notification.requestPermission()).then(function (perm) {
      if (perm !== 'granted') return { ok: false, message: perm === 'denied' ? 'การแจ้งเตือนถูกปิดในการตั้งค่าเว็บไซต์ของเบราว์เซอร์ — เปิดที่การตั้งค่าเบราว์เซอร์ก่อน' : 'ยังไม่ได้อนุญาตการแจ้งเตือน' };
      return swFresh().then(function () { return call('notice.pushKey'); }).then(function (k) {
        if (!k || !k.ok || !k.ready) return { ok: false, message: 'ผู้ดูแลระบบยังไม่ได้ตั้งกุญแจแจ้งเตือน — ลองใหม่ภายหลัง' };
        var key = b64u(k.key);
        return reg().then(function (r) {
          return r.pushManager.getSubscription().then(function (old) {
            var same = old && old.options && old.options.applicationServerKey && b64e(old.options.applicationServerKey) === k.key;
            if (old && !same) return old.unsubscribe().then(function () { return null; });
            return old;
          }).then(function (cur) { return cur || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); });
        }).then(sendSub);
      });
    }).catch(function (e) { return { ok: false, message: 'เปิดแจ้งเตือนไม่สำเร็จ: ' + ((e && e.message) || e) }; });
  }
  /** ปิดเฉพาะของฉันในเครื่องนี้ · ไม่เหลือใครในเครื่องใช้แล้ว = ยกเลิกในเบราว์เซอร์ด้วย */
  function disablePush() {
    return getSub().then(function (sub) {
      pushUserSet(false);
      if (!sub) return { ok: true };
      return call('notice.unsubscribe', { endpoint: sub.endpoint }).then(function () {
        if (!pushUsers().length) return sub.unsubscribe().catch(function () {}).then(function () { return { ok: true }; });
        return { ok: true };
      });
    });
  }
  /** เข้าสู่ระบบ / เปิดแอป: คนที่เคยเปิดแจ้งเตือนในเครื่องนี้ → ผูกกลับให้เอง (ไม่ต้องกดอีก) · วันละครั้งต่อคน */
  function pushKeepAlive(force) {
    if (!pushSupported() || !P.token() || Notification.permission !== 'granted') return;
    if (lget(KEY_USERS) === null) {   // ย้ายจาก 1.0.0: เครื่องที่เปิดไว้แล้ว = ของผู้ใช้ที่เข้าอยู่ตอนนี้
      getSub().then(function (sub) { if (sub) { pushUserSet(true); pushKeepAlive(true); } else lset(KEY_USERS, '[]'); });
      return;
    }
    if (!iEnabled()) return;
    if (!force && lget(KEY_SYNC) === me() + '|' + new Date().toISOString().slice(0, 10)) return;
    getSub().then(function (sub) { if (sub) sendSub(sub); else enablePush(); });
  }
  /** แถบชวนเปิดแจ้งเตือน (อยู่ในหน้ากระดิ่ง · ไม่กวนหน้าหลัก) */
  function bellPushHint() {
    var h = $('nf-push-hint'); if (!h) return;
    h.hidden = true; h.textContent = '';
    if (!P.token()) return;
    if (Date.now() - Number(lget(KEY_HINT) || 0) < 7 * 86400000) return;
    var later = btn('btn btn-ghost btn-sm', 'ไว้ทีหลัง', function () { lset(KEY_HINT, String(Date.now())); bellPushHint(); });
    if (isIos() && !standalone()) {
      h.hidden = false;
      h.appendChild(el('span', null, '📱 iPhone/iPad: แตะปุ่มแชร์ ⬆ → "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดแอปจากไอคอน จึงจะรับแจ้งเตือนเด้งได้ (iOS 16.4 ขึ้นไป)'));
      h.appendChild(later); return;
    }
    if (!pushSupported() || Notification.permission === 'denied') return;
    getSub().then(function (sub) {
      if (sub && iEnabled() && Notification.permission === 'granted') return;
      h.hidden = false; h.textContent = '';
      h.appendChild(el('span', null, '🔔 เปิดแจ้งเตือนเด้งในเครื่องนี้ — รู้ทันทีเมื่อมีเรื่องส่งมา (จ–ศ 08:00–16:00) · เปิดครั้งเดียว'));
      h.appendChild(btn('btn btn-primary btn-sm', 'เปิดแจ้งเตือน', function (ev) {
        var b = ev.currentTarget; b.disabled = true;
        enablePush().then(function (r) { b.disabled = false; P.toast(r && r.ok ? 'เปิดแจ้งเตือนในเครื่องนี้แล้ว' : ((r && r.message) || 'ไม่สำเร็จ'), r && r.ok ? undefined : 'err'); bellPushHint(); });
      }));
      h.appendChild(later);
    });
  }

  // ---------- หน้าต่างตั้งค่าแจ้งเตือนของฉัน ----------
  function openPushDlg() {
    var d = $('dlg-push'); openDlg(d);
    var st = $('np-state'), body = $('np-body');
    st.textContent = 'กำลังตรวจสอบ…'; body.hidden = true;
    swVersion().then(function (v) { $('np-swver').textContent = v ? 'ตัวรับแจ้งเตือนในเครื่องนี้: รุ่น ' + v : ''; });
    prefsLoad();
    var ios = isIos() && !standalone();
    $('np-ios').hidden = !ios;
    if (!pushSupported() && !ios) { st.textContent = '⚠ เบราว์เซอร์นี้ไม่รองรับแจ้งเตือนเด้ง — ลองใช้ Chrome / Edge / Safari (iPhone ต้องเพิ่มไปหน้าจอโฮม)'; return; }
    if (ios) { st.textContent = '📱 ยังเปิดจากเบราว์เซอร์ — ต้องเพิ่มไปหน้าจอโฮมก่อน'; return; }
    getSub().then(function (sub) {
      body.hidden = false;
      var on = !!sub && Notification.permission === 'granted' && iEnabled();
      st.textContent = on ? '✅ เครื่องนี้เปิดแจ้งเตือนเด้งอยู่' : (Notification.permission === 'denied' ? '⛔ การแจ้งเตือนถูกปิดในการตั้งค่าเว็บไซต์ของเบราว์เซอร์' : '⚪ เครื่องนี้ยังไม่ได้เปิดแจ้งเตือนเด้ง');
      $('np-toggle').textContent = on ? 'ปิดแจ้งเตือนในเครื่องนี้' : 'เปิดแจ้งเตือนในเครื่องนี้';
      $('np-toggle').className = 'btn btn-sm ' + (on ? 'btn-ghost' : 'btn-primary');
      $('np-toggle').disabled = Notification.permission === 'denied' && !on;
      $('np-test').hidden = !on;
      call('notice.devices', { endpoint: sub ? sub.endpoint : '' }).then(function (r) {
        var ul = $('np-devs'); ul.textContent = '';
        ((r && r.devices) || []).forEach(function (x) {
          var li = el('li'); li.appendChild(el('span', null, (x.current ? '📍 เครื่องนี้: ' : '') + x.device + ' · เปิดเมื่อ ' + P.fmtTime(x.createdAt) + (x.lastOkAt ? ' · ส่งล่าสุด ' + P.fmtTime(x.lastOkAt) : '')));
          if (!x.current && x.id) li.appendChild(btn('btn btn-ghost btn-sm', 'เอาออก', function (ev) {   // 2.0.0 เครื่องเก่าที่ไม่ใช้แล้ว
            var bb = ev.currentTarget; bb.disabled = true;
            call('notice.unsubscribe', { deviceId: x.id }, true).then(function (q) { if (q && q.ok) { li.remove(); P.toast('เอาเครื่องนั้นออกแล้ว ไม่ส่งแจ้งเตือนไปอีก'); } else { bb.disabled = false; P.toast((q && q.message) || 'ไม่สำเร็จ', 'err'); } });
          }));
          ul.appendChild(li);
        });
        if (!ul.childNodes.length) ul.appendChild(el('li', 'muted', 'ยังไม่มีเครื่องที่เปิดแจ้งเตือน'));
      });
    });
  }
  /** 2.0.0 ระบบที่ให้แจ้งเตือน: เก็บที่บัญชี มีผลทุกเครื่อง ทั้งแบบเด้งและตัวเลขกระดิ่ง */
  function prefsLoad() {
    var box = $('np-apps'), sv = $('np-save'); box.textContent = ''; sv.hidden = true;
    box.appendChild(el('p', 'muted small', 'กำลังโหลด…'));
    call('notice.prefs').then(function (r) {
      box.textContent = '';
      if (!r || !r.ok) { box.appendChild(el('p', 'muted small', (r && r.message) || 'โหลดไม่สำเร็จ')); return; }
      APPS.forEach(function (a) {
        var l = el('label', 'check'), i = el('input'); i.type = 'checkbox'; i.value = a[0]; i.checked = (r.mute || []).indexOf(a[0]) < 0;
        l.appendChild(i); l.appendChild(el('span', null, a[1])); box.appendChild(l);
      });
      sv.hidden = false;
    });
  }
  function wirePushDlg() {
    if (!$('dlg-push')) return;
    $('np-close').addEventListener('click', function () { $('dlg-push').close(); });
    $('np-toggle').addEventListener('click', function () {
      var b = $('np-toggle'); b.disabled = true;
      getSub().then(function (sub) {
        var on = sub && Notification.permission === 'granted' && iEnabled();
        var job = on ? disablePush() : enablePush();
        return job.then(function (r) { if (r && r.message && !r.ok) P.toast(r.message, 'err'); else P.toast(on ? 'ปิดแจ้งเตือนในเครื่องนี้แล้ว' : 'เปิดแจ้งเตือนในเครื่องนี้แล้ว'); });
      }).then(function () { b.disabled = false; openPushDlg(); });
    });
    $('np-save').addEventListener('click', function () {
      var b = $('np-save'), mute = Array.prototype.filter.call($('np-apps').querySelectorAll('input'), function (i) { return !i.checked; }).map(function (i) { return i.value; });
      b.disabled = true;
      call('notice.prefs', { mute: mute }, true).then(function (r) {
        b.disabled = false;
        P.toast((r && r.message) || 'บันทึกไม่สำเร็จ', r && r.ok ? undefined : 'err');
        if (r && r.ok) { S.v = ''; S.stale = true; check(true); if (window.PHC37Tasks) window.PHC37Tasks.refresh(true); }
      });
    });
    $('np-test').addEventListener('click', function () {
      var b = $('np-test'); b.disabled = true;
      call('notice.test', {}, true).then(function (r) { b.disabled = false; P.toast((r && r.message) || 'ส่งไม่สำเร็จ', r && r.ok ? undefined : 'err'); });
    });
  }

  // ---------- superadmin: ตั้งค่าศูนย์แจ้งเตือน ----------
  var A = { hol: [], alias: {}, wg: {} };
  function adminLoad() {
    var box = $('nc-admin'); if (!box) return;
    var prof = P.profile(), sup = prof && prof.user && prof.user.role === 'superadmin';
    box.hidden = !sup; if (!sup) return;
    call('notice.settings').then(function (r) {
      if (!r || !r.ok) return;
      A.hol = r.holidayList || (r.holidays || []).map(function (d) { return [d, '']; }); A.alias = r.alias || {}; A.wg = r.workgroups || {};
      var fl = $('nca-state'); fl.textContent = '';
      fl.appendChild(el('span', 'chip ' + (r.vapid.publicKey && r.vapid.privateKey ? 'ok' : 'warn'), r.vapid.publicKey && r.vapid.privateKey ? '🔑 กุญแจแจ้งเตือนเด้งพร้อม' : '🔑 ยังไม่ได้ตั้งกุญแจแจ้งเตือนเด้ง'));
      fl.appendChild(el('span', 'chip info', 'เปิดแจ้งเตือนแล้ว ' + (r.devices || 0) + ' เครื่อง · ' + (r.users || 0) + ' คน'));
      fl.appendChild(el('span', 'chip ' + (r.seededAt ? 'ok' : 'warn'), r.seededAt ? 'นำเข้าเรื่องค้างแล้ว ' + P.fmtTime(r.seededAt) : 'ยังไม่ได้นำเข้าเรื่องค้างจากระบบส่งต่อ'));
      $('nca-on').checked = !!r.noticeOn; $('nca-push').checked = !!r.pushOn;
      adminHolidays(); adminAlias();
    });
  }
  /** วันหยุดราชการชุดเดียว ใช้ทุกระบบ: แสดงแยกปี · ปีที่ผ่านแล้วพับไว้ · บันทึกเมื่อกดปุ่มบันทึกด้านล่าง */
  function adminHolidays() {
    var box = $('nca-hlist'), now = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), Y = {}; box.textContent = '';
    if (!A.hol.length) { box.appendChild(el('span', 'muted small', 'ยังไม่มี นับเฉพาะเสาร์–อาทิตย์เป็นวันหยุด')); return; }
    A.hol.forEach(function (h) { var k = h[0] < now ? 'old' : h[0].slice(0, 4); (Y[k] = Y[k] || []).push(h); });
    Object.keys(Y).sort(function (a, b) { return a === 'old' ? 1 : b === 'old' ? -1 : a < b ? -1 : 1; }).forEach(function (k) {
      var d = el('details', 'nca-hy'), s = el('summary', null, k === 'old' ? 'ผ่านไปแล้ว ' + Y[k].length + ' วัน' : 'ปี ' + (Number(k) + 543) + ' เหลือ ' + Y[k].length + ' วัน'); d.open = k !== 'old'; d.appendChild(s);
      Y[k].forEach(function (h) {
        var r = el('div', 'nca-hrow'); r.appendChild(el('b', null, h[0].split('-').reverse().join('/').replace(/\/(\d{4})$/, function (m, y) { return '/' + (Number(y) + 543); }))); r.appendChild(el('span', null, h[1] || 'วันหยุด'));
        var x = btn('gbtn gbtn-sm', 'ลบ', function () { A.hol = A.hol.filter(function (z) { return z !== h; }); adminHolidays(); }); x.setAttribute('aria-label', 'ลบ ' + (h[1] || h[0])); r.appendChild(x); d.appendChild(r);
      });
      box.appendChild(d);
    });
  }
  function adminAlias() {
    var box = $('nca-alias'); box.textContent = '';
    Object.keys(A.alias).concat(['']).forEach(function (k) {
      var row = el('div', 'nca-arow'), name = el('input'); name.value = k; name.placeholder = 'ชื่อในใบส่งต่อ เช่น เยี่ยมบ้าน'; name.maxLength = 80;
      var sel = el('select'); sel.appendChild(new Option('— กลุ่มงาน —', ''));
      Object.keys(A.wg).forEach(function (g) { sel.appendChild(new Option(A.wg[g] + ' (' + g + ')', g)); });
      sel.value = A.alias[k] || '';
      row.appendChild(name); row.appendChild(el('span', null, '→')); row.appendChild(sel);
      box.appendChild(row);
    });
  }
  function adminCollectAlias() {
    var o = {};
    Array.prototype.forEach.call($('nca-alias').querySelectorAll('.nca-arow'), function (r) {
      var n = r.querySelector('input').value.trim(), g = r.querySelector('select').value;
      if (n && g) o[n] = g;
    });
    return o;
  }
  function wireAdmin() {
    if (!$('nc-admin')) return;
    $('nca-hadd').addEventListener('click', function () {
      var v = P.dateGet($('nca-hday'));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { P.toast('เลือกวันที่ก่อน', 'err'); return; }
      var nm = $('nca-hname').value.trim(), cur = A.hol.filter(function (x) { return x[0] === v; })[0];
      if (!nm) { P.toast('ใส่ชื่อวันหยุดด้วย เช่น วันจักรี', 'err'); $('nca-hname').focus(); return; }
      if (cur) cur[1] = nm; else A.hol.push([v, nm]);
      A.hol.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
      P.dateSet($('nca-hday'), ''); $('nca-hname').value = ''; adminHolidays();
    });
    $('nca-save').addEventListener('click', function () {
      var b = $('nca-save'); b.disabled = true;
      call('notice.settings', { save: { holidays: A.hol.map(function (x) { return { d: x[0], n: x[1] }; }), alias: adminCollectAlias(), noticeOn: $('nca-on').checked, pushOn: $('nca-push').checked } }, true).then(function (r) {
        b.disabled = false;
        if (r && r.ok) { P.toast('บันทึกการตั้งค่าศูนย์แจ้งเตือนแล้ว'); P.holidays(true); adminLoad(); } else P.toast((r && r.message) || 'บันทึกไม่สำเร็จ', 'err');
      });
    });
    $('nca-seed').addEventListener('click', function () {
      if (!confirm('นำเข้าเรื่องที่ค้างอยู่ในระบบส่งต่อ (รอรับ / ส่งกลับ / รับแล้ว) เข้าศูนย์แจ้งเตือน\nไม่เด้ง และไม่ขึ้นเป็นเรื่องใหม่บนกระดิ่ง · กดซ้ำได้')) return;
      var b = $('nca-seed'); b.disabled = true;
      call('notice.seed', {}, true).then(function (r) { b.disabled = false; P.toast((r && r.message) || 'ไม่สำเร็จ', r && r.ok ? undefined : 'err'); adminLoad(); check(true); });
    });
    $('nca-genkey').addEventListener('click', function () {
      if (!(window.crypto && crypto.subtle)) { P.toast('เบราว์เซอร์นี้สร้างกุญแจไม่ได้', 'err'); return; }
      if (!confirm('สร้างกุญแจแจ้งเตือนเด้งชุดใหม่?\n\nถ้าเคยตั้งกุญแจไว้แล้ว การเปลี่ยนกุญแจทำให้ทุกเครื่องต้องกด "เปิดแจ้งเตือน" ใหม่')) return;
      crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']).then(function (kp) {
        return crypto.subtle.exportKey('jwk', kp.privateKey);
      }).then(function (j) {
        var x = b64u(j.x), y = b64u(j.y), pub = new Uint8Array(65);
        pub[0] = 4; pub.set(x, 1); pub.set(y, 33);
        $('nca-pub').value = b64e(pub); $('nca-prv').value = j.d;
        $('nca-keys').hidden = false;
      }).catch(function (e) { P.toast('สร้างกุญแจไม่สำเร็จ: ' + e.message, 'err'); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-nca-copy]'), function (b) {
      b.addEventListener('click', function () {
        var i = $(b.getAttribute('data-nca-copy')); i.select();
        var done = function () { P.toast('คัดลอกแล้ว'); };
        if (navigator.clipboard) navigator.clipboard.writeText(i.value).then(done, function () { document.execCommand('copy'); done(); });
        else { document.execCommand('copy'); done(); }
      });
    });
    var tab = $('tab-settings');
    if (tab && window.MutationObserver) new MutationObserver(function () { if (!tab.hidden) adminLoad(); }).observe(tab, { attributes: true, attributeFilter: ['hidden'] });
  }

  // ---------- ผูกเหตุการณ์ ----------
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-nf-tab]'), function (t) {
      t.addEventListener('click', function () { S.bellTab = t.getAttribute('data-nf-tab'); renderBellTab(); });
    });
    if ($('ncd-close')) $('ncd-close').addEventListener('click', function () { $('dlg-notice').close(); });
    if ($('dlg-notice')) $('dlg-notice').addEventListener('close', function () { S.group = null; });
    if ($('nf-push')) $('nf-push').addEventListener('click', function () { $('dlg-notif').close(); openPushDlg(); });
    wirePushDlg(); wireAdmin();
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(false); });
    document.addEventListener('phc37:view', function () { check(false); });
    if (pushSupported()) navigator.serviceWorker.addEventListener('message', function (e) {
      var t = e.data && e.data.type;
      if (t === 'phc37-push') check(true);
      else if (t === 'phc37-open-notice') { if (P.goHome) P.goHome(); check(true).then(function () { openBell(''); }); }
      else if (t === 'phc37-push-resub') pushKeepAlive(true);
    });
  }

  pics();
  window.PHC37Notice = {
    refresh: function (force) { var j = check(!!force); pushKeepAlive(false); return j; },
    badge: badge,
    unread: function () { return S.u || 0; },
    listDrawn: function () { if ($('dlg-notif').open) renderBellTab(); },
    renderStrip: renderStrip,
    bellOpen: bellOpen,
    openBell: openBell,
    openPending: function () {
      var f = null; try { f = sessionStorage.getItem(KEY_OPEN); sessionStorage.removeItem(KEY_OPEN); } catch (e) {}
      if (f) check(true).then(function () { openBell(''); });
    },
    reset: function () { S.v = ''; S.u = 0; S.data = null; S.at = 0; S.cnt = null; S.stale = false; S.bellTab = ''; S.group = null; var b = $('home-pending'); if (b) b.hidden = true; },
    /** ออกจากระบบ: ตัดการผูกเครื่องนี้กับบัญชีที่เซิร์ฟเวอร์ (คนอื่นในเครื่องไม่ได้รับของคนก่อน) · ไม่ยกเลิกในเบราว์เซอร์ → คนเดิมเข้าใหม่ผูกกลับให้เอง */
    logout: function (token) {
      return getSub().then(function (sub) {
        if (!sub) return;
        lset(KEY_SYNC, '');   // เข้าใหม่ = ผูกกลับทันที
        return P.api('notice.unsubscribe', { token: token, endpoint: sub.endpoint }, { quiet: true }).catch(function () {});
      }).catch(function () {});
    },
    openSettings: openPushDlg,
    version: 'PHC37-PWA-NOTICE-2.0.0'
  };
  init();
})();
