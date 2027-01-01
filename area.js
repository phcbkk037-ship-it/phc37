/* PHC37 PWA — area.js (PHC37-PWA-AREA-1.1.0 · 15 ธ.ค. 2569) : หน้า "พื้นที่และผู้รับผิดชอบ" (superadmin / admin)
 * 1.1.0: แท็บ ห้อง / จุดในศูนย์ (แบบสอบถามรายห้อง) + หัวหน้ากลุ่มงาน (ผู้อำนวยการ + หัวหน้าแต่ละกลุ่มงาน · ได้รับแจ้งเตือนแบบสอบถามรายห้อง)
 * แท็บ ชุมชนจัดตั้ง · ชุมชนไม่จัดตั้ง · โรงเรียน/ศูนย์พัฒนาเด็กเล็ก
 * ชุมชนทุกแห่งอยู่ในทะเบียนชุมชนกลาง (gw_communities) → ทุกระบบที่เลือกชุมชนใช้รายชื่อเดียวกัน
 * ผู้รับผิดชอบ 1 ชุดต่อพื้นที่: ผู้รับผิดชอบหลัก 1 คน + ผู้รับผิดชอบร่วมหลายคน
 * เปลี่ยนชื่อชุมชน: รหัสเดิม · ชื่อเดิมเก็บใน "ชื่อเดิม" (aliases) · เวชระเบียนกลางเปลี่ยนตามรหัส · ประวัติในระบบย่อยคงชื่อเดิม
 * Edge: area.list · area.saveCommunity · area.saveSchool (ต้องมี Edge 2.38.0 + 48_areas.sql)
 */
(function () {
  'use strict';
  var P = window.PHC37;
  if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function call(action, data) { data = data || {}; data.token = P.token(); return P.api(action, data); }
  function guard(res) {
    if (res && !res.ok && res.code === 'unauthorized') { P.showLogin(res.message); return false; }
    return true;
  }
  function btn(text, cls, fn) { var b = el('button', cls || 'gbtn', text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function sel(opts, val) {
    var s = el('select', 'select');
    opts.forEach(function (o) { var v = typeof o === 'string' ? o : o.value, t = typeof o === 'string' ? o : o.text; var op = el('option', null, t); op.value = v; s.appendChild(op); });
    if (val !== undefined && val !== null) s.value = val;
    return s;
  }
  function field(label, input, wide) {
    var f = el('label', 'field ar-f' + (wide ? ' ar-wide' : '')); f.appendChild(el('span', null, label)); f.appendChild(input); return f;
  }

  var CSS = '' +
    '.ar-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}' +
    '.ar-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}' +
    '.ar-bar input[type=search]{flex:1;min-width:180px;max-width:360px}' +
    '.ar-chk{display:inline-flex !important;align-items:center;gap:6px;flex:none;width:auto;margin:0;font-size:14px;color:#475569}' +
    '.ar-chk input{width:18px;height:18px;flex:none;margin:0}' +
    '.ar-note{font-size:13.5px;color:#64748B;margin:0 0 10px;line-height:1.55}' +
    '.ar-dlg{width:min(720px,calc(100vw - 24px))}' +
    '.ar-dlg form{max-height:calc(100vh - 60px);overflow:auto}' +
    '.ar-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}' +
    '.ar-wide{grid-column:1/-1}' +
    '.ar-f input,.ar-f select,.ar-f textarea{width:100%}' +
    '.ar-sec{margin:14px 0 6px;font-weight:800;color:#0F5132}' +
    '.ar-help{max-height:220px;overflow:auto;border:1px solid #E2E8F0;border-radius:10px;padding:6px 8px;display:grid;grid-template-columns:1fr 1fr;gap:2px 10px}' +
    '.ar-help label{display:flex;gap:6px;align-items:flex-start;font-size:14px;padding:3px 0}' +
    '.ar-help small{color:#64748B}' +
    '.ar-warn{background:#FFF7E6;border:1px solid #F5D58A;color:#7A5200;border-radius:10px;padding:8px 10px;font-size:13.5px;margin-top:8px}' +
    '.ar-alias{font-size:12.5px;color:#64748B}' +
    '@media(max-width:640px){.ar-grid,.ar-help{grid-template-columns:1fr}.gw-table .ar-hide{display:none}}';

  var S = { tab: 'ORG', data: null, q: '', loading: false };
  var TABS = [
    { key: 'ORG', label: '🏘 ชุมชนจัดตั้ง' },
    { key: 'UNORG', label: '🏚 ชุมชนไม่จัดตั้ง' },
    { key: 'SCHOOL', label: '🏫 โรงเรียน / ศูนย์พัฒนาเด็กเล็ก' },
    { key: 'ROOM', label: '🚪 ห้อง / จุดในศูนย์' },
    { key: 'HEAD', label: '👔 หัวหน้ากลุ่มงาน' }
  ];

  function ensureView() {
    if ($('view-area-body')) return;
    var v = $('view-area');
    if (!v) { v = el('section', 'view'); v.id = 'view-area'; v.hidden = true; var main = ($('view-tasks') || {}).parentNode; if (main) main.appendChild(v); }
    if (!document.getElementById('ar-css')) { var st = el('style'); st.id = 'ar-css'; st.textContent = CSS; document.head.appendChild(st); }
    v.textContent = '';
    var card = el('div', 'gw-card'), hero = el('div', 'gw-hero'), h = el('div');
    h.appendChild(el('h3', null, '🗺 พื้นที่และผู้รับผิดชอบ'));
    h.appendChild(el('div', 'gw-sub', 'ชุมชน · ชุมชนไม่จัดตั้ง · โรงเรียน — ใช้รายชื่อเดียวกันทุกระบบ'));
    hero.appendChild(h);
    var acts = el('div', 'gw-hero-actions');
    var add = btn('➕ เพิ่ม', 'gbtn gbtn-green', function () { edit(null); }); add.id = 'ar-add';
    acts.appendChild(add);
    var rf = btn('↻ รีเฟรช', 'gbtn', function () { load(); }); rf.id = 'ar-refresh'; acts.appendChild(rf);
    var bk = btn('🏠 กลับเมนูหลัก', 'gbtn', function () { P.goHome(); }); bk.id = 'ar-back'; acts.appendChild(bk);
    hero.appendChild(acts); card.appendChild(hero);
    var tabs = el('div', 'ar-tabs'); tabs.id = 'ar-tabs';
    TABS.forEach(function (t) {
      var b = btn(t.label, 'gw-ttab tab', function () { S.tab = t.key; render(); }); b.dataset.tab = t.key; tabs.appendChild(b);
    });
    card.appendChild(tabs);
    var bar = el('div', 'ar-bar'), q = el('input', 'input'); q.id = 'ar-q'; q.type = 'search'; q.placeholder = 'ค้นหาชื่อ / แขวง / ผู้รับผิดชอบ';
    q.addEventListener('input', function () { S.q = q.value.trim(); render(); });
    var sh = el('label', 'ar-chk'), cb = el('input'); cb.type = 'checkbox'; cb.id = 'ar-off';
    cb.addEventListener('change', render); sh.appendChild(cb); sh.appendChild(el('span', null, 'แสดงที่เลิกใช้'));
    bar.appendChild(q); bar.appendChild(sh); card.appendChild(bar);
    var note = el('div', 'ar-note'); note.id = 'ar-note'; card.appendChild(note);
    var wrap = el('div', 'gw-tablewrap'), tb = el('table', 'gw-table'); tb.id = 'view-area-body';
    wrap.appendChild(tb); card.appendChild(wrap);
    v.appendChild(card);
  }

  function open() {
    ensureView();
    P.show('view-area');
    P.setPage('area', 'พื้นที่และผู้รับผิดชอบ');
    if (S.data) render();
    load();
  }

  function load() {
    if (S.loading) return;
    S.loading = true;
    var tb = $('view-area-body');
    if (!S.data && tb) { tb.textContent = ''; var tr = el('tr'), td = el('td', 'empty', 'กำลังโหลด…'); tr.appendChild(td); tb.appendChild(tr); }
    call('area.list', {}).then(function (r) {
      S.loading = false;
      if (!guard(r)) return;
      if (!r.ok) { P.toast(r.message || 'โหลดไม่สำเร็จ', 'err'); return; }
      S.data = r; render();
    }, function () { S.loading = false; P.toast('เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่', 'err'); });
  }

  function staffTxt(st) {
    return { main: st && st.main ? st.main.name : '', helpers: st && st.helpers ? st.helpers.map(function (h) { return h.name; }) : [] };
  }
  function rowsOf(tab) {
    var d = S.data || {};
    if (tab === 'SCHOOL') return d.schools || [];
    if (tab === 'ROOM') return d.rooms || [];
    if (tab === 'HEAD') return d.heads || [];
    return (d.communities || []).filter(function (c) { return c.kind === tab; });
  }

  function render() {
    if (!$('view-area-body')) return;
    Array.prototype.forEach.call($('ar-tabs').children, function (b) {
      var on = b.dataset.tab === S.tab, n = S.data ? rowsOf(b.dataset.tab).filter(function (x) { return b.dataset.tab === 'HEAD' ? !!x.person : x.status === 'active'; }).length : '';
      b.classList.toggle('on', on);
      var t = TABS.filter(function (z) { return z.key === b.dataset.tab; })[0];
      b.textContent = t.label + (n !== '' ? ' (' + n + ')' : '');
    });
    $('ar-add').hidden = S.tab === 'HEAD';
    $('ar-add').textContent = S.tab === 'SCHOOL' ? '➕ เพิ่มโรงเรียน / ศูนย์เด็กเล็ก' : (S.tab === 'UNORG' ? '➕ เพิ่มชุมชนไม่จัดตั้ง' : (S.tab === 'ROOM' ? '➕ เพิ่มห้อง / จุด' : '➕ เพิ่มชุมชน'));
    $('ar-note').textContent = S.tab === 'SCHOOL'
      ? 'โรงเรียนและศูนย์พัฒนาเด็กเล็กในพื้นที่ พร้อมสังกัดและผู้รับผิดชอบ'
      : S.tab === 'ROOM' ? 'ห้องและจุดบริการภายในศูนย์ (เช่น ห้องน้ำแต่ละชั้น) · แบบสอบถามเลือกห้องจากที่นี่ ได้ QR ห้องละ 1 อัน · มีผู้ประเมิน → แจ้งผู้รับผิดชอบห้องเป็นงานที่ต้องทำ'
      : S.tab === 'HEAD' ? 'ผู้อำนวยการและหัวหน้ากลุ่มงาน (1 คนต่อตำแหน่ง) · ได้รับแจ้งเตือนแบบเพื่อทราบเมื่อมีผู้ประเมินห้อง (หัวหน้าของกลุ่มงานเจ้าของแบบสอบถาม) · ห้องที่ยังไม่มีผู้รับผิดชอบ งานไปที่หัวหน้ากลุ่มงาน'
      : 'เพิ่ม / เลิกใช้ / เปลี่ยนชื่อที่นี่ มีผลกับรายชื่อชุมชนในทุกระบบ · เปลี่ยนชื่อแล้วรหัสคงเดิม ชื่อเดิมยังค้นเจอ · ข้อมูลเก่าในแต่ละระบบคงชื่อเดิมตามที่บันทึกไว้';
    if ((S.tab === 'ROOM' || S.tab === 'HEAD') && S.data && S.data.roomsReady === false) {
      var tb0 = $('view-area-body'); tb0.textContent = ''; var r0 = el('tr'), d0 = el('td', 'empty', 'ยังไม่ได้ติดตั้งฐานข้อมูล 49_svy_rooms.sql'); r0.appendChild(d0); tb0.appendChild(r0); return;
    }
    if (S.tab === 'HEAD') return renderHeads();
    var showOff = $('ar-off').checked, q = S.q.toLowerCase();
    var list = rowsOf(S.tab).filter(function (x) {
      if (!showOff && x.status !== 'active') return false;
      if (!q) return true;
      if (S.tab === 'HEAD') return true;
      var st = staffTxt(x.staff);
      return [x.name, x.subDistrict, x.type, x.affiliation, st.main, st.helpers.join(' '), (x.aliases || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    var tb = $('view-area-body'); tb.textContent = '';
    var th = el('thead'), hr = el('tr');
    (S.tab === 'SCHOOL' ? ['ชื่อ', 'ประเภท / สังกัด', 'ผู้รับผิดชอบหลัก', 'ผู้รับผิดชอบร่วม', ''] : S.tab === 'ROOM' ? ['ห้อง / จุด', 'ชั้น / ประเภท', 'ผู้รับผิดชอบหลัก', 'ผู้รับผิดชอบร่วม', ''] : ['ชุมชน', 'แขวง / ประเภท', 'ผู้รับผิดชอบหลัก', 'ผู้รับผิดชอบร่วม', ''])
      .forEach(function (t, i) { var c = el('th', i === 1 || i === 3 ? 'ar-hide' : '', t); hr.appendChild(c); });
    th.appendChild(hr); tb.appendChild(th);
    var body = el('tbody'); tb.appendChild(body);
    if (!S.data) return;
    if (!list.length) { var er = el('tr'), ed = el('td', 'empty', q ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีรายการ'); ed.colSpan = 5; er.appendChild(ed); body.appendChild(er); return; }
    list.forEach(function (x) {
      var tr = el('tr', 'click' + (x.status !== 'active' ? ' off' : '')), st = staffTxt(x.staff);
      var c1 = el('td'); c1.appendChild(el('b', null, x.name));
      if (x.status !== 'active') { c1.appendChild(document.createTextNode(' ')); c1.appendChild(el('span', 'chip', 'เลิกใช้')); }
      if (x.aliases && x.aliases.length) c1.appendChild(el('span', 'sub ar-alias', 'ชื่อเดิม: ' + x.aliases.join(', ')));
      c1.appendChild(el('span', 'sub', (S.tab === 'SCHOOL' || S.tab === 'ROOM' ? x.id : x.key) + (x.subDistrict && x.subDistrict !== 'รอระบุ' ? ' · แขวง' + x.subDistrict : '')));
      var c2 = el('td', 'ar-hide');
      if (S.tab === 'SCHOOL') { c2.appendChild(el('span', null, x.type)); c2.appendChild(el('span', 'sub', x.affiliation || '-')); }
      else if (S.tab === 'ROOM') { c2.appendChild(el('span', null, x.floor || '—')); c2.appendChild(el('span', 'sub', x.type || '')); }
      else { c2.appendChild(el('span', null, x.subDistrict || 'รอระบุ')); c2.appendChild(el('span', 'sub', x.type || '')); }
      var c3 = el('td', null, st.main || '—'); if (!st.main) c3.style.color = '#B45309';
      var c4 = el('td', 'ar-hide', st.helpers.length ? st.helpers.join(', ') : '—');
      var c5 = el('td', 'acts'); c5.appendChild(btn('แก้ไข', 'gbtn', function (e) { e.stopPropagation(); edit(x); }));
      [c1, c2, c3, c4, c5].forEach(function (c) { tr.appendChild(c); });
      tr.addEventListener('click', function () { edit(x); });
      body.appendChild(tr);
    });
  }

  // ---------- 1.1.0 หัวหน้ากลุ่มงาน (เลือกแล้วบันทึกทันที) ----------
  function renderHeads() {
    var tb = $('view-area-body'); tb.textContent = '';
    var th = el('thead'), hr = el('tr'); ['ตำแหน่ง', 'ผู้ดำรงตำแหน่ง'].forEach(function (t) { hr.appendChild(el('th', null, t)); }); th.appendChild(hr); tb.appendChild(th);
    var body = el('tbody'); tb.appendChild(body);
    var people = S.data.people || [];
    (S.data.heads || []).forEach(function (h) {
      var tr = el('tr'), c1 = el('td'), c2 = el('td');
      c1.appendChild(el('b', null, h.label)); if (h.key === 'DIRECTOR') c1.appendChild(el('span', 'sub', 'ได้รับแจ้งเตือนทุกแบบสอบถามรายห้อง'));
      var opts = [{ value: '', text: '— ยังไม่กำหนด —' }].concat(people.map(function (p) { return { value: p.id, text: p.name + (p.position ? ' · ' + p.position : '') }; }));
      if (h.person && !people.some(function (p) { return p.id === h.person.id; })) opts.push({ value: h.person.id, text: h.person.name + ' (ไม่ได้ปฏิบัติงานแล้ว)' });
      var sl = sel(opts, h.person ? h.person.id : ''); sl.style.maxWidth = '420px';
      sl.addEventListener('change', function () {
        sl.disabled = true;
        call('area.saveHead', { key: h.key, personnelId: sl.value }).then(function (r) {
          sl.disabled = false;
          if (!guard(r)) return;
          if (!r.ok) { P.toast(r.message || 'บันทึกไม่สำเร็จ', 'err'); sl.value = h.person ? h.person.id : ''; return; }
          var p = people.filter(function (z) { return z.id === sl.value; })[0];
          h.person = sl.value ? { id: sl.value, name: p ? p.name : sl.value } : null;
          P.toast(r.message || 'บันทึกแล้ว'); render();
        }, function () { sl.disabled = false; P.toast('เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่', 'err'); });
      });
      c2.appendChild(sl); tr.appendChild(c1); tr.appendChild(c2); body.appendChild(tr);
    });
  }

  // ---------- ฟอร์มเพิ่ม / แก้ไข ----------
  function edit(x) {
    if (!S.data) return;
    if (S.tab === 'HEAD') return;
    var school = S.tab === 'SCHOOL', unorg = S.tab === 'UNORG', room = S.tab === 'ROOM', O = S.data.options || {};
    var d = el('dialog', 'dialog ar-dlg'), f = el('form'); f.method = 'dialog'; f.noValidate = true; d.appendChild(f);
    var what = school ? 'โรงเรียน / ศูนย์พัฒนาเด็กเล็ก' : (room ? 'ห้อง / จุด' : (unorg ? 'ชุมชนไม่จัดตั้ง' : 'ชุมชน'));
    f.appendChild(el('h2', null, (x ? 'แก้ไข' : 'เพิ่ม') + what));
    var g = el('div', 'ar-grid');
    var nm = el('input', 'input'); nm.value = x ? x.name : ''; nm.placeholder = school ? 'เช่น โรงเรียนวัด…' : (room ? 'เช่น ห้องน้ำหญิง ชั้น 1' : 'ชื่อชุมชน');
    g.appendChild(field('ชื่อ *', nm, true));
    var sd = sel(O.subDistricts || ['รอระบุ'], x ? x.subDistrict : 'รอระบุ');
    var ty, af, an, ad, fl;
    if (room) {
      fl = sel([{ value: '', text: '— ไม่ระบุชั้น —' }].concat(O.floors || []), x ? x.floor : '');
      ty = sel(O.roomTypes || ['อื่น ๆ'], x ? x.type : 'ห้องน้ำ');
      g.appendChild(field('ชั้น', fl)); g.appendChild(field('ประเภท', ty));
      an = el('input', 'input'); an.value = x ? (x.note || '') : ''; an.placeholder = 'เช่น ข้างลิฟต์ · ฝั่งทิศเหนือ';
      g.appendChild(field('ตำแหน่ง / หมายเหตุ', an, true));
    } else if (school) {
      ty = sel(O.schoolTypes || ['โรงเรียน'], x ? x.type : 'โรงเรียน');
      af = sel(O.affiliations || ['อื่น ๆ'], x ? x.affiliation : (O.affiliations || [''])[0]);
      g.appendChild(field('ประเภท', ty)); g.appendChild(field('สังกัด', af)); g.appendChild(field('แขวง', sd));
      ad = el('input', 'input'); ad.value = x ? x.address : ''; ad.placeholder = 'ซอย / ถนน';
      g.appendChild(field('ที่ตั้งโดยย่อ', ad));
    } else {
      g.appendChild(field('แขวง', sd));
      if (!unorg) { ty = sel(O.communityTypes || ['รอระบุ'], x ? x.type : 'รอระบุ'); g.appendChild(field('ประเภทชุมชน', ty)); }
      an = el('input', 'input'); an.value = x ? (x.areaNote || '') : ''; an.placeholder = 'เช่น ซอย / ถนน / จุดสังเกต';
      g.appendChild(field('ที่ตั้งโดยย่อ / หมายเหตุพื้นที่', an, true));
    }
    var stt = sel([{ value: 'active', text: 'ใช้งาน' }, { value: 'inactive', text: 'เลิกใช้ (ไม่แสดงให้เลือกในระบบต่าง ๆ)' }], x ? (x.status === 'active' ? 'active' : 'inactive') : 'active');
    g.appendChild(field('สถานะ', stt, true));
    f.appendChild(g);
    if (x && x.aliases && x.aliases.length) f.appendChild(el('div', 'ar-alias', 'ชื่อเดิม: ' + x.aliases.join(', ')));
    var warn = el('div', 'ar-warn'); warn.hidden = true; f.appendChild(warn);
    if (x && !school && !room) nm.addEventListener('input', function () {
      var nn = nm.value.trim().replace(/\s+/g, ' ');
      warn.hidden = !nn || nn === x.name;
      warn.textContent = 'เปลี่ยนชื่อจาก "' + x.name + '" → "' + nn + '" : รหัส ' + x.key + ' คงเดิม · ชื่อเดิมเก็บไว้ค้นหา · เวชระเบียนกลางเปลี่ยนเป็นชื่อใหม่ · ข้อมูลเก่าในแต่ละระบบคงชื่อเดิม';
    });

    // ผู้รับผิดชอบ
    var people = S.data.people || [], st = (x && x.staff) || { main: null, helpers: [] };
    f.appendChild(el('div', 'ar-sec', '👤 ผู้รับผิดชอบ'));
    var mainOpts = [{ value: '', text: '— ยังไม่กำหนด —' }].concat(people.map(function (p) { return { value: p.id, text: p.name + (p.position ? ' · ' + p.position : '') }; }));
    if (st.main && !people.some(function (p) { return p.id === st.main.id; })) mainOpts.push({ value: st.main.id, text: st.main.name + ' (ไม่ได้ปฏิบัติงานแล้ว)' });
    var mn = sel(mainOpts, st.main ? st.main.id : '');
    f.appendChild(field('ผู้รับผิดชอบหลัก (1 คน)', mn));
    var hq = el('input', 'input'); hq.type = 'search'; hq.placeholder = 'ค้นหาชื่อผู้รับผิดชอบร่วม';
    f.appendChild(field('ผู้รับผิดชอบร่วม (เลือกได้หลายคน)', hq));
    var hs = el('div', 'ar-help'), helperOn = {};
    st.helpers.forEach(function (h) { helperOn[h.id] = true; });
    var hlist = people.slice();
    st.helpers.forEach(function (h) { if (!hlist.some(function (p) { return p.id === h.id; })) hlist.push({ id: h.id, name: h.name, position: 'ไม่ได้ปฏิบัติงานแล้ว' }); });
    function drawHelpers() {
      hs.textContent = '';
      var q = hq.value.trim().toLowerCase(), n = 0;
      hlist.forEach(function (p) {
        if (p.id === mn.value) return;
        if (q && (p.name + ' ' + p.position).toLowerCase().indexOf(q) < 0 && !helperOn[p.id]) return;
        var lab = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!helperOn[p.id];
        cb.addEventListener('change', function () { if (cb.checked) helperOn[p.id] = true; else delete helperOn[p.id]; });
        var tx = el('span'); tx.appendChild(document.createTextNode(p.name)); if (p.position) { tx.appendChild(el('br')); tx.appendChild(el('small', null, p.position)); }
        lab.appendChild(cb); lab.appendChild(tx); hs.appendChild(lab); n++;
      });
      if (!n) hs.appendChild(el('div', 'ar-alias', 'ไม่พบรายชื่อ'));
    }
    hq.addEventListener('input', drawHelpers);
    mn.addEventListener('change', function () { delete helperOn[mn.value]; drawHelpers(); });
    drawHelpers(); f.appendChild(hs);

    var act = el('div', 'dialog-actions');
    var cancel = btn('ปิด', 'btn btn-ghost', function () { d.close(); });
    var save = el('button', 'btn btn-primary', 'บันทึก'); save.type = 'submit';
    act.appendChild(cancel); act.appendChild(save); f.appendChild(act);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = nm.value.trim();
      if (!name) { P.toast('กรุณาระบุชื่อ', 'err'); nm.focus(); return; }
      var helpers = Object.keys(helperOn).filter(function (k) { return k && k !== mn.value; });
      var action, payload;
      if (room) {
        action = 'area.saveRoom';
        payload = { room: { id: x ? x.id : '', name: name, floor: fl.value, type: ty.value, note: an.value, status: stt.value, mainId: mn.value, helperIds: helpers } };
      } else if (school) {
        action = 'area.saveSchool';
        payload = { school: { id: x ? x.id : '', name: name, type: ty.value, affiliation: af.value, subDistrict: sd.value, address: ad.value, status: stt.value, mainId: mn.value, helperIds: helpers } };
      } else {
        action = 'area.saveCommunity';
        payload = { community: { key: x ? x.key : '', name: name, kind: unorg ? 'UNORG' : 'ORG', type: ty ? ty.value : '', subDistrict: sd.value, areaNote: an.value, status: stt.value, mainId: mn.value, helperIds: helpers } };
      }
      save.disabled = true; save.textContent = 'กำลังบันทึก…';
      call(action, payload).then(function (r) {
        save.disabled = false; save.textContent = 'บันทึก';
        if (!guard(r)) return;
        if (!r.ok) { P.toast(r.message || 'บันทึกไม่สำเร็จ', 'err'); return; }
        d.close(); P.toast(r.message || 'บันทึกแล้ว'); load();
      }, function () { save.disabled = false; save.textContent = 'บันทึก'; P.toast('เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่', 'err'); });
    });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d);
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    if (!x) nm.focus();
  }

  window.PHC37Area = { open: open, reload: load };
})();
