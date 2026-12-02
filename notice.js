/* PHC37 PWA — notice.js (PHC37-PWA-NOTICE-1.0.0 · 2 ธ.ค. 2569) : ศูนย์แจ้งเตือนกลาง (ระยะ 2 รอบ 1)
 * - แผง "สิ่งที่รอคุณ" บนหน้าหลัก: 1 ผู้ป่วย = 1 แถว (ต่อระบบ) · แท็บ ของกลุ่มงาน / ของฉัน · กดแถว = เห็นแต่ละเรื่อง + ปุ่มรับเรื่อง / เปิดในระบบ
 * - ตัวเลขกระดิ่ง = แจ้งเตือนงานเดิม + ผู้ป่วยที่มีเรื่องยังไม่เปิดดู · เปิดดูผู้ป่วย = ทุกเรื่องของคนนั้นอ่านแล้ว (งานยังค้างจนทำเสร็จ)
 * - ไม่เช็กตามรอบเวลา: เช็กเลขรุ่น (เล็กมาก) เมื่อเปิดแอป / เปลี่ยนหน้า / กลับมาที่แท็บ / ได้รับแจ้งเตือนเด้ง → เปลี่ยนจึงดึงรายการ
 * - แจ้งเตือนเด้ง (Web Push): เปิดต่อเครื่อง · เลือกระบบ · ทดสอบ · iPhone ต้องเพิ่มไปหน้าจอโฮม (iOS 16.4+)
 * - superadmin (แท็บตั้งค่า): สร้างกุญแจ VAPID ในเบราว์เซอร์ · วันหยุดราชการ · ชื่อกลุ่มงานในใบส่งต่อ · เปิด/ปิด · นำเข้าเรื่องค้าง */
(function () {
  'use strict';
  var P = window.PHC37;
  if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { v: '', u: 0, n: 0, data: null, at: 0, tab: '', more: false, group: null, loading: null };
  var APPS = [['ref', 'ระบบส่งต่อกลาง'], ['task', 'งานของฉัน (งานมอบหมาย)'], ['survey', 'แบบสอบถาม'], ['material', 'เบิก–จ่ายวัสดุ']];
  var KEY_HINT = 'phc37.pushHint', KEY_SYNC = 'phc37.pushSync', KEY_OPEN = 'phc37.openNotice';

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
      if (r.v !== S.v || force || !S.data) return load();
      return S.data;
    });
  }
  function load() {
    if (S.loading) return S.loading;
    S.loading = call('notice.inbox').then(function (r) {
      S.loading = null;
      if (!r || !r.ok) return null;
      var changed = r.v !== S.v;
      S.v = r.v; S.u = r.u || 0; S.data = r;
      if (!S.tab) S.tab = r.counts.group ? 'group' : 'mine';
      render(); badge();
      if (changed && window.PHC37Tasks) window.PHC37Tasks.refresh(true);
      if (S.group) { var g = find(S.group.key); if (g && $('dlg-notice').open) showGroup(g, true); }
      return r;
    }, function () { S.loading = null; return null; });
    return S.loading;
  }
  function find(key) { return ((S.data && S.data.items) || []).filter(function (g) { return g.key === key; })[0] || null; }
  /** ตัวเลขกระดิ่ง = แจ้งเตือนงานเดิมที่ยังไม่อ่าน + ผู้ป่วย/รายการที่มีเรื่องยังไม่เปิดดู */
  function badge() {
    var b = $('bell-badge'); if (!b) return;
    var t = (window.PHC37Tasks && window.PHC37Tasks.unread) ? window.PHC37Tasks.unread() : 0;
    var n = t + (S.u || 0);
    b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n);
  }

  // ---------- แผงบนหน้าหลัก ----------
  function rowOf(g, compact) {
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
    if (!compact) side.appendChild(el('span', 'nc-time', ago(g.at)));
    r.appendChild(side);
    r.addEventListener('click', function () { var d = $('dlg-notif'); if (d && d.open) d.close(); showGroup(g); });
    return r;
  }
  function render() {
    var box = $('home-notice'); if (!box) return;
    var items = (S.data && S.data.items) || [];
    box.hidden = !P.token();
    $('nc-empty').hidden = !!items.length;
    $('nc-body').hidden = !items.length;
    var c = S.data ? S.data.counts : { group: 0, mine: 0 };
    if (S.tab === 'group' && !c.group && c.mine) S.tab = 'mine';
    if (S.tab === 'mine' && !c.mine && c.group) S.tab = 'group';
    Array.prototype.forEach.call(box.querySelectorAll('[data-nc-tab]'), function (t) {
      var k = t.getAttribute('data-nc-tab');
      t.classList.toggle('active', k === S.tab);
      t.setAttribute('aria-selected', String(k === S.tab));
      var n = t.querySelector('.badge'); n.textContent = c[k] || 0; n.hidden = !c[k];
    });
    var unreadN = items.filter(function (g) { return g.unread; }).length;
    $('nc-sub').textContent = unreadN ? 'ยังไม่เปิดดู ' + unreadN + ' ราย' : (items.length ? 'เปิดดูครบแล้ว — รอดำเนินการ ' + items.length + ' ราย' : '');
    var list = $('nc-list'); list.textContent = '';
    var mine = items.filter(function (g) { return g.tab === S.tab; });
    var max = S.more ? mine.length : 6;
    mine.slice(0, max).forEach(function (g) { list.appendChild(rowOf(g)); });
    if (mine.length > max) list.appendChild(btn('nc-more', 'ดูทั้งหมด (' + mine.length + ')', function () { S.more = true; render(); }));
    pushHint();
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
        e.mode === 'claim' ? 'รอผู้รับเรื่อง' : (e.mode === 'info' ? 'แจ้งเพื่อทราบ' : (e.claimedName ? 'ผู้รับเรื่อง: ' + e.claimedName : 'ต้องทำ'))));
      if (e.stale) chips.appendChild(el('span', 'chip danger', 'ยังไม่มีผู้รับเกิน 2 วันทำการ'));
      if (e.due) {
        var late = new Date(e.due).getTime() < Date.now();
        chips.appendChild(el('span', 'chip ' + (late ? 'danger' : 'info'), (late ? 'เลยกำหนด ' : 'กำหนด ') + P.fmtTime(e.due).split(' ').slice(0, 3).join(' ')));
      }
      head.appendChild(chips);
      card.appendChild(head);
      if (e.body) card.appendChild(el('p', 'nc-ebody', e.body));
      card.appendChild(el('p', 'muted small', P.fmtTime(e.at)));
      var acts = el('div', 'nc-eacts');
      if (e.canClaim) acts.appendChild(btn('btn btn-primary btn-sm', '✋ รับเรื่อง', function (ev) { claim(e, ev.currentTarget); }));
      if (e.url) acts.appendChild(btn('btn btn-edit btn-sm', '➡️ เปิดใน' + g.appName, function () { openUrl(e.url); }));
      if (acts.childNodes.length) card.appendChild(acts);
      body.appendChild(card);
    });
    if (!keep) openDlg(d);
    var ids = g.entries.filter(function (e) { return !e.read; }).map(function (e) { return e.id; });
    if (ids.length) {
      call('notice.read', { ids: ids }).then(function (r) {
        if (!r || !r.ok) return;
        g.entries.forEach(function (e) { e.read = true; }); g.unread = false;
        S.v = ''; render(); check(true);
      });
    }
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
    if (m[1] === 'ref') {
      var mm = menus.filter(function (x) { return String(x.key || '').toLowerCase() === 'referral_center'; })[0];
      if (!mm) { P.toast('บัญชีนี้ยังไม่มีสิทธิ์เข้าระบบส่งต่อกลาง', 'err'); return; }
      try { if (m[2]) sessionStorage.setItem('phc37.refOpen', decodeURIComponent(m[2])); else sessionStorage.removeItem('phc37.refOpen'); } catch (e) {}
      $('dlg-notice').close();
      if (window.PHC37Ref) window.PHC37Ref.open(mm); else P.toast('โหลดหน้าไม่สำเร็จ กรุณารีเฟรช', 'err');
    }
  }

  // ---------- กระดิ่ง: เรื่องรอคุณ (บนสุด) + แจ้งเตือนงานเดิม ----------
  function renderBell(box) {
    box.textContent = '';
    var items = (S.data && S.data.items) || [];
    if (!items.length) return;
    box.appendChild(el('h3', 'nc-bell-h', '📬 เรื่องรอคุณ'));
    items.slice(0, 8).forEach(function (g) { box.appendChild(rowOf(g, true)); });
    if (items.length > 8) box.appendChild(el('p', 'muted small', 'และอีก ' + (items.length - 8) + ' ราย — ดูทั้งหมดที่หน้าหลัก'));
    box.appendChild(el('h3', 'nc-bell-h', '🔔 แจ้งเตือนอื่น'));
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
  function myApps() { try { var a = JSON.parse(lget('phc37.pushApps') || 'null'); return Array.isArray(a) ? a : null; } catch (e) { return null; } }
  function sendSub(sub) {
    var j = sub.toJSON();
    return call('notice.subscribe', { endpoint: j.endpoint, keys: j.keys, device: deviceLabel(), apps: myApps() }).then(function (r) {
      if (r && r.ok) lset(KEY_SYNC, new Date().toISOString().slice(0, 10));
      return r;
    });
  }
  function enablePush() {
    if (!pushSupported()) return Promise.resolve({ ok: false, message: 'เบราว์เซอร์นี้ไม่รองรับแจ้งเตือนเด้ง' });
    if (isIos() && !standalone()) return Promise.resolve({ ok: false, message: 'iPhone/iPad: เพิ่มแอปไปหน้าจอโฮมก่อน แล้วเปิดจากไอคอน' });
    return Promise.resolve(Notification.requestPermission()).then(function (perm) {
      if (perm !== 'granted') return { ok: false, message: perm === 'denied' ? 'การแจ้งเตือนถูกปิดในการตั้งค่าเว็บไซต์ของเบราว์เซอร์ — เปิดที่การตั้งค่าเบราว์เซอร์ก่อน' : 'ยังไม่ได้อนุญาตการแจ้งเตือน' };
      return call('notice.pushKey').then(function (k) {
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
  function disablePush() {
    return getSub().then(function (sub) {
      if (!sub) return { ok: true };
      var ep = sub.endpoint;
      return sub.unsubscribe().catch(function () {}).then(function () { return call('notice.unsubscribe', { endpoint: ep }); });
    });
  }
  /** แถบชวนเปิดแจ้งเตือนบนแผงหน้าหลัก (ไม่กวนซ้ำภายใน 7 วันเมื่อกด "ไว้ทีหลัง") */
  function pushHint() {
    var h = $('nc-push'); if (!h) return;
    h.hidden = true; h.textContent = '';
    if (!P.token()) return;
    var later = Number(lget(KEY_HINT) || 0);
    if (Date.now() - later < 7 * 86400000) return;
    if (isIos() && !standalone()) {
      h.hidden = false;
      h.appendChild(el('span', null, '📱 iPhone/iPad: แตะปุ่มแชร์ ⬆️ → "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดแอปจากไอคอน จึงจะรับแจ้งเตือนเด้งได้ (iOS 16.4 ขึ้นไป)'));
      h.appendChild(btn('btn btn-ghost btn-sm', 'ไว้ทีหลัง', function () { lset(KEY_HINT, String(Date.now())); pushHint(); }));
      return;
    }
    if (!pushSupported() || Notification.permission === 'denied') return;
    getSub().then(function (sub) {
      if (sub) return;
      h.hidden = false; h.textContent = '';
      h.appendChild(el('span', null, '🔔 เปิดแจ้งเตือนเด้งในเครื่องนี้ — รู้ทันทีเมื่อมีเรื่องส่งมา แม้ไม่ได้เปิดแอป (เด้งเฉพาะ จ–ศ 08:00–16:00)'));
      h.appendChild(btn('btn btn-primary btn-sm', 'เปิดแจ้งเตือน', function (ev) {
        var b = ev.currentTarget; b.disabled = true;
        enablePush().then(function (r) { b.disabled = false; P.toast(r && r.ok ? 'เปิดแจ้งเตือนในเครื่องนี้แล้ว' : ((r && r.message) || 'ไม่สำเร็จ'), r && r.ok ? undefined : 'err'); pushHint(); });
      }));
      h.appendChild(btn('btn btn-ghost btn-sm', 'ไว้ทีหลัง', function () { lset(KEY_HINT, String(Date.now())); pushHint(); }));
    });
  }
  /** ลงทะเบียนซ้ำวันละครั้ง (เผื่อฝั่งเซิร์ฟเวอร์ลบเพราะส่งไม่ได้ / ย้ายผู้ใช้ในเครื่องเดียวกัน) */
  function pushKeepAlive(force) {
    if (!pushSupported() || !P.token() || Notification.permission !== 'granted') return;
    if (!force && lget(KEY_SYNC) === new Date().toISOString().slice(0, 10)) return;
    getSub().then(function (sub) { if (sub) sendSub(sub); else if (force) enablePush(); });
  }

  // ---------- หน้าต่างตั้งค่าแจ้งเตือนของฉัน ----------
  function openPushDlg() {
    var d = $('dlg-push'); openDlg(d);
    var st = $('np-state'), body = $('np-body');
    st.textContent = 'กำลังตรวจสอบ…'; body.hidden = true;
    var ios = isIos() && !standalone();
    $('np-ios').hidden = !ios;
    if (!pushSupported() && !ios) { st.textContent = '⚠️ เบราว์เซอร์นี้ไม่รองรับแจ้งเตือนเด้ง — ลองใช้ Chrome / Edge / Safari (iPhone ต้องเพิ่มไปหน้าจอโฮม)'; return; }
    if (ios) { st.textContent = '📱 ยังเปิดจากเบราว์เซอร์ — ต้องเพิ่มไปหน้าจอโฮมก่อน'; return; }
    var apps = myApps(), boxes = $('np-apps'); boxes.textContent = '';
    APPS.forEach(function (a) {
      var l = el('label', 'check'), i = el('input'); i.type = 'checkbox'; i.value = a[0]; i.checked = !apps || apps.indexOf(a[0]) >= 0;
      l.appendChild(i); l.appendChild(el('span', null, a[1])); boxes.appendChild(l);
    });
    getSub().then(function (sub) {
      body.hidden = false;
      var on = !!sub && Notification.permission === 'granted';
      st.textContent = on ? '✅ เครื่องนี้เปิดแจ้งเตือนเด้งอยู่' : (Notification.permission === 'denied' ? '⛔ การแจ้งเตือนถูกปิดในการตั้งค่าเว็บไซต์ของเบราว์เซอร์' : '⚪ เครื่องนี้ยังไม่ได้เปิดแจ้งเตือนเด้ง');
      $('np-toggle').textContent = on ? 'ปิดแจ้งเตือนในเครื่องนี้' : 'เปิดแจ้งเตือนในเครื่องนี้';
      $('np-toggle').className = 'btn btn-sm ' + (on ? 'btn-ghost' : 'btn-primary');
      $('np-toggle').disabled = Notification.permission === 'denied' && !on;
      $('np-test').hidden = !on; $('np-save').hidden = !on;
      call('notice.devices', { endpoint: sub ? sub.endpoint : '' }).then(function (r) {
        var ul = $('np-devs'); ul.textContent = '';
        ((r && r.devices) || []).forEach(function (x) {
          ul.appendChild(el('li', null, (x.current ? '📍 ' : '') + x.device + ' · เปิดเมื่อ ' + P.fmtTime(x.createdAt) + (x.lastOkAt ? ' · ส่งล่าสุด ' + P.fmtTime(x.lastOkAt) : '')));
        });
        if (!ul.childNodes.length) ul.appendChild(el('li', 'muted', 'ยังไม่มีเครื่องที่เปิดแจ้งเตือน'));
      });
    });
  }
  function wirePushDlg() {
    if (!$('dlg-push')) return;
    $('np-close').addEventListener('click', function () { $('dlg-push').close(); });
    $('np-toggle').addEventListener('click', function () {
      var b = $('np-toggle'); b.disabled = true;
      getSub().then(function (sub) {
        var job = sub && Notification.permission === 'granted' ? disablePush() : enablePush();
        return job.then(function (r) { if (r && r.message && !r.ok) P.toast(r.message, 'err'); else P.toast(sub ? 'ปิดแจ้งเตือนในเครื่องนี้แล้ว' : 'เปิดแจ้งเตือนในเครื่องนี้แล้ว'); });
      }).then(function () { b.disabled = false; openPushDlg(); pushHint(); });
    });
    $('np-save').addEventListener('click', function () {
      var sel = Array.prototype.filter.call($('np-apps').querySelectorAll('input'), function (i) { return i.checked; }).map(function (i) { return i.value; });
      if (!sel.length) { P.toast('เลือกอย่างน้อย 1 ระบบ หรือกด "ปิดแจ้งเตือนในเครื่องนี้"', 'err'); return; }
      lset('phc37.pushApps', JSON.stringify(sel.length === APPS.length ? null : sel));
      getSub().then(function (sub) { return sub ? sendSub(sub) : null; }).then(function (r) { P.toast(r && r.ok ? 'บันทึกระบบที่ให้เด้งแล้ว' : 'บันทึกไม่สำเร็จ', r && r.ok ? undefined : 'err'); });
    });
    $('np-test').addEventListener('click', function () {
      var b = $('np-test'); b.disabled = true;
      call('notice.test', {}, true).then(function (r) { b.disabled = false; P.toast((r && r.message) || 'ส่งไม่สำเร็จ', r && r.ok ? undefined : 'err'); });
    });
  }

  // ---------- superadmin: ตั้งค่าศูนย์แจ้งเตือน ----------
  var A = { holidays: [], alias: {}, wg: {} };
  function adminLoad() {
    var box = $('nc-admin'); if (!box) return;
    var prof = P.profile(), sup = prof && prof.user && prof.user.role === 'superadmin';
    box.hidden = !sup; if (!sup) return;
    call('notice.settings').then(function (r) {
      if (!r || !r.ok) return;
      A.holidays = r.holidays || []; A.alias = r.alias || {}; A.wg = r.workgroups || {};
      var fl = $('nca-state'); fl.textContent = '';
      fl.appendChild(el('span', 'chip ' + (r.vapid.publicKey && r.vapid.privateKey ? 'ok' : 'warn'), r.vapid.publicKey && r.vapid.privateKey ? '🔑 กุญแจแจ้งเตือนเด้งพร้อม' : '🔑 ยังไม่ได้ตั้งกุญแจแจ้งเตือนเด้ง'));
      fl.appendChild(el('span', 'chip info', 'เปิดแจ้งเตือนแล้ว ' + (r.devices || 0) + ' เครื่อง · ' + (r.users || 0) + ' คน'));
      fl.appendChild(el('span', 'chip ' + (r.seededAt ? 'ok' : 'warn'), r.seededAt ? 'นำเข้าเรื่องค้างแล้ว ' + P.fmtTime(r.seededAt) : 'ยังไม่ได้นำเข้าเรื่องค้างจากระบบส่งต่อ'));
      $('nca-on').checked = !!r.noticeOn; $('nca-push').checked = !!r.pushOn;
      adminHolidays(); adminAlias();
    });
  }
  function adminHolidays() {
    var ul = $('nca-hlist'); ul.textContent = '';
    if (!A.holidays.length) { ul.appendChild(el('span', 'muted small', 'ยังไม่มี — นับเฉพาะเสาร์–อาทิตย์เป็นวันหยุด')); return; }
    A.holidays.forEach(function (h) {
      var c = el('span', 'chip info nca-hday', h.split('-').reverse().join('/').replace(/\/(\d{4})$/, function (m, y) { return '/' + (Number(y) + 543); }) + ' ');
      c.appendChild(btn('nca-x', '✕', function () { A.holidays = A.holidays.filter(function (x) { return x !== h; }); adminHolidays(); }));
      ul.appendChild(c);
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
      var v = $('nca-hday').value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { P.toast('เลือกวันที่ก่อน', 'err'); return; }
      if (A.holidays.indexOf(v) < 0) { A.holidays.push(v); A.holidays.sort(); }
      $('nca-hday').value = ''; adminHolidays();
    });
    $('nca-save').addEventListener('click', function () {
      var b = $('nca-save'); b.disabled = true;
      call('notice.settings', { save: { holidays: A.holidays, alias: adminCollectAlias(), noticeOn: $('nca-on').checked, pushOn: $('nca-push').checked } }, true).then(function (r) {
        b.disabled = false;
        if (r && r.ok) { P.toast('บันทึกการตั้งค่าศูนย์แจ้งเตือนแล้ว'); adminLoad(); } else P.toast((r && r.message) || 'บันทึกไม่สำเร็จ', 'err');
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
    var box = $('home-notice');
    if (box) Array.prototype.forEach.call(box.querySelectorAll('[data-nc-tab]'), function (t) {
      t.addEventListener('click', function () { S.tab = t.getAttribute('data-nc-tab'); S.more = false; render(); });
    });
    if ($('ncd-close')) $('ncd-close').addEventListener('click', function () { $('dlg-notice').close(); });
    if ($('dlg-notice')) $('dlg-notice').addEventListener('close', function () { S.group = null; });
    if ($('nf-push')) $('nf-push').addEventListener('click', function () { $('dlg-notif').close(); openPushDlg(); });
    if ($('nc-settings')) $('nc-settings').addEventListener('click', openPushDlg);
    wirePushDlg(); wireAdmin();
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(false); });
    document.addEventListener('phc37:view', function () { check(false); });
    if (pushSupported()) navigator.serviceWorker.addEventListener('message', function (e) {
      var t = e.data && e.data.type;
      if (t === 'phc37-push') check(true);
      else if (t === 'phc37-open-notice') { if (P.goHome) P.goHome(); check(true).then(scrollPanel); }
      else if (t === 'phc37-push-resub') pushKeepAlive(true);
    });
  }
  function scrollPanel() { var b = $('home-notice'); if (b && !b.hidden) try { b.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }

  window.PHC37Notice = {
    refresh: function (force) { var j = check(!!force); pushKeepAlive(false); return j; },
    badge: badge,
    unread: function () { return S.u || 0; },
    renderBell: renderBell,
    openPending: function () {
      var f = null; try { f = sessionStorage.getItem(KEY_OPEN); sessionStorage.removeItem(KEY_OPEN); } catch (e) {}
      if (f) check(true).then(scrollPanel);
    },
    reset: function () { S.v = ''; S.u = 0; S.data = null; S.at = 0; S.tab = ''; S.group = null; var b = $('home-notice'); if (b) b.hidden = true; },
    /** ออกจากระบบ: ยกเลิกแจ้งเตือนของเครื่องนี้ (เครื่องใช้ร่วม คนถัดไปต้องเปิดเอง) */
    logout: function (token) {
      return getSub().then(function (sub) {
        if (!sub) return;
        var ep = sub.endpoint;
        return P.api('notice.unsubscribe', { token: token, endpoint: ep }, { quiet: true }).catch(function () {}).then(function () { return sub.unsubscribe(); });
      }).catch(function () {});
    },
    openSettings: openPushDlg,
    version: 'PHC37-PWA-NOTICE-1.0.0'
  };
  init();
})();
