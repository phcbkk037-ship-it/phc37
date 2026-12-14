/* PHC37 PWA — ostat.js (PHC37-OSTAT-UI-1.0.0 · 14 ธ.ค. 2569) : สถิติบริการออนไลน์ (เวชระเบียนออนไลน์ + จองวัคซีน) ฝั่งเจ้าหน้าที่
 * หน้าเดียวใช้ร่วมกัน: เมนู "📊 สถิติบริการออนไลน์" ใน omrs.html และแท็บใน vac.html → PHC37OStat.mount(กล่อง, api)
 *   api(fn, data) → Promise ของ omr.stats / vac.stats (Edge OMR-2.3.0 · 47_online_stats.sql)
 * รายวัน = เลือกเดือน · รายเดือน = เลือกปีงบประมาณ (ต.ค.–ก.ย.) · ผู้เข้าชม = เครื่อง/วัน (รายเดือน = ผลรวมรายวัน)
 * ส่งเวชระเบียน = กดยืนยันส่ง (ครั้ง = เลขติดตาม · คน) · จองวัคซีน = กดยืนยันจอง รวมที่ยกเลิกภายหลัง (ไม่นับการเลื่อนนัด) */
(function () {
  'use strict';
  var MON = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var CSS = '.os{font-size:14.5px}.os .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}' +
    '.os .seg{display:inline-flex;border:1.5px solid #15703A;border-radius:10px;overflow:hidden}.os .seg button{border:0;background:#fff;color:#15703A;padding:7px 14px;font-weight:700;cursor:pointer;font-family:inherit;font-size:14px}.os .seg button.on{background:#15703A;color:#fff}' +
    '.os select,.os .bt{border:1px solid #cbd5d1;border-radius:9px;padding:7px 10px;background:#fff;font-family:inherit;font-size:14px}.os .bt{cursor:pointer;font-weight:700;color:#15703A;border-color:#15703A}' +
    '.os .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:12px}' +
    '.os .cd{background:#fff;border:1px solid #D8DED9;border-radius:12px;padding:11px 13px;border-top:4px solid #15703A}.os .cd.b{border-top-color:#1D5FBF}.os .cd.p{border-top-color:#5B3BA8}.os .cd.a{border-top-color:#C2410C}' +
    '.os .cd small{display:block;color:#4A5550;font-weight:600}.os .cd b{display:block;font-size:28px;line-height:1.2;margin:2px 0}.os .cd span{font-size:12.5px;color:#4A5550}' +
    '.os .tw{overflow:auto;background:#fff;border:1px solid #D8DED9;border-radius:12px}.os table{width:100%;border-collapse:collapse;font-size:13.5px;min-width:720px}' +
    '.os th{background:#F4F6F4;text-align:right;padding:7px 8px;border-bottom:1px solid #D8DED9;white-space:nowrap;font-weight:700}.os th:first-child,.os td:first-child{text-align:left}' +
    '.os td{padding:6px 8px;border-bottom:1px solid #EEF1EF;text-align:right;white-space:nowrap}.os tr.z td{color:#9aa5a0}.os tr.tot td{font-weight:800;background:#F4F6F4;border-top:2px solid #D8DED9}' +
    '.os .vb{display:inline-block;height:8px;border-radius:4px;background:#86C99A;margin-right:6px;vertical-align:middle}' +
    '.os .nt{color:#4A5550;font-size:12.5px;line-height:1.6;margin-top:10px}.os .ld{padding:30px;text-align:center;color:#4A5550}.os .er{background:#FEF2F2;color:#7f1d1d;border-radius:10px;padding:9px 12px;margin-bottom:10px}' +
    '@media(max-width:640px){.os .cd b{font-size:24px}}';
  function today() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); }
  function fyOf(d) { var y = +d.slice(0, 4), m = +d.slice(5, 7); return (m >= 10 ? y + 1 : y) + 543; }
  var T0 = today();
  var S = { mode: 'day', ym: T0.slice(0, 7), fy: fyOf(T0), data: null, key: '', err: '', busy: false };
  function lastDay(ym) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7); return ym + '-' + ('0' + new Date(Date.UTC(y, m, 0)).getUTCDate()).slice(-2); }
  function range() {
    var t = today(), from, to;
    if (S.mode === 'day') { from = S.ym + '-01'; to = lastDay(S.ym); }
    else { var y = S.fy - 543; from = (y - 1) + '-10-01'; to = y + '-09-30'; }
    if (to > t) to = t;
    return { from: from, to: to < from ? from : to };
  }
  function keys(r) {
    var out = [], d;
    if (S.mode === 'day') { d = new Date(r.from + 'T00:00:00Z'); while (d.toISOString().slice(0, 10) <= r.to) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); } }
    else { var y = +r.from.slice(0, 4), m = +r.from.slice(5, 7), end = r.to.slice(0, 7); for (var i = 0; i < 12; i++) { var k = y + '-' + ('0' + m).slice(-2); if (k > end) break; out.push(k); m++; if (m > 12) { m = 1; y++; } } }
    return out;
  }
  function lbl(k) { return k.length === 10 ? (+k.slice(8, 10)) + ' ' + MS[+k.slice(5, 7) - 1] + ' ' + String(+k.slice(0, 4) + 543).slice(2) : MON[+k.slice(5, 7) - 1] + ' ' + (+k.slice(0, 4) + 543); }
  function n(v) { return (Number(v) || 0).toLocaleString('th-TH'); }
  function h(tag, a, kids) {
    var e = document.createElement(tag); a = a || {};
    Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'text') e.textContent = v; else if (k === 'class') e.className = v; else if (k.slice(0, 2) === 'on') e[k] = v; else e.setAttribute(k, v); });
    (kids || []).forEach(function (c) { if (c === null || c === undefined || c === false) return; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var COLS = [['uniq', 'ผู้เข้าชม'], ['opens', 'เปิดหน้า'], ['omr_sub', 'ส่งเวชระเบียน (ครั้ง)'], ['omr_people', '(คน)'], ['vac_flu', 'จองไข้หวัดใหญ่'], ['vac_rab', 'จองพิษสุนัขบ้า'], ['vac_pets', '(ตัว)'], ['vac_cancel', 'ยกเลิก'], ['vac_resched', 'เลื่อนนัด']];
  var ALL = COLS.map(function (c) { return c[0]; }).concat(['vac_opens', 'omr_new', 'omr_upd']);
  function rowsAll() {
    var r = range(), by = {}; (S.data && S.data.rows || []).forEach(function (x) { by[x.k] = x; });
    return keys(r).map(function (k) { var x = by[k] || {}, o = { k: k }; ALL.forEach(function (c) { o[c] = Number(x[c]) || 0; }); return o; });
  }
  function sum(rows) { var t = {}; ALL.forEach(function (c) { t[c] = rows.reduce(function (a, x) { return a + x[c]; }, 0); }); return t; }
  var ST = { el: null, api: null };
  function load() {
    var r = range(), key = S.mode + '|' + r.from + '|' + r.to;
    if (key !== S.key) S.data = null;
    S.busy = true; S.err = ''; draw();
    ST.api('stats', { mode: S.mode, from: r.from, to: r.to }).then(function (res) {
      S.busy = false;
      if (!res || !res.ok) { S.err = (res && res.message) || 'โหลดไม่สำเร็จ'; S.data = null; }
      else { S.data = res; S.key = key; }
      draw();
    });
  }
  function csv() {
    var rows = rowsAll(), t = sum(rows), head = [S.mode === 'day' ? 'วันที่' : 'เดือน'].concat(COLS.map(function (c) { return c[1]; })).concat(['เปิดเมนูจองวัคซีน']);
    var lines = [head].concat(rows.map(function (x) { return [lbl(x.k)].concat(COLS.map(function (c) { return x[c[0]]; })).concat([x.vac_opens]); }))
      .concat([['รวม'].concat(COLS.map(function (c) { return t[c[0]]; })).concat([t.vac_opens])]);
    var txt = '﻿' + lines.map(function (l) { return l.map(function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' }));
    a.download = 'สถิติบริการออนไลน์_' + (S.mode === 'day' ? lbl(S.ym + '-01').split(' ').slice(1).join('') : 'ปีงบ' + S.fy) + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function draw() {
    var el = ST.el; if (!el) return;
    el.innerHTML = '';
    var t = today(), ymOpts = [], fyOpts = [];
    var y = +t.slice(0, 4), m = +t.slice(5, 7);
    for (var i = 0; i < 24; i++) { var k = y + '-' + ('0' + m).slice(-2); ymOpts.push(h('option', { value: k, text: MON[m - 1] + ' ' + (y + 543) }, [])); if (k === S.ym) ymOpts[ymOpts.length - 1].selected = true; m--; if (m < 1) { m = 12; y--; } }
    for (var f = fyOf(t); f > fyOf(t) - 5; f--) { var o = h('option', { value: String(f), text: 'ปีงบประมาณ ' + f }); if (f === S.fy) o.selected = true; fyOpts.push(o); }
    var sel = S.mode === 'day' ? h('select', { onchange: function (e) { S.ym = e.target.value; load(); } }, ymOpts) : h('select', { onchange: function (e) { S.fy = +e.target.value; load(); } }, fyOpts);
    var bar = h('div', { class: 'bar' }, [
      h('div', { class: 'seg' }, [['day', 'รายวัน'], ['month', 'รายเดือน']].map(function (x) { return h('button', { class: S.mode === x[0] ? 'on' : '', text: x[1], onclick: function () { if (S.mode === x[0]) return; S.mode = x[0]; load(); } }); })),
      sel, h('button', { class: 'bt', text: '🔄 ล่าสุด', onclick: load, disabled: S.busy ? 'disabled' : null }),
      S.data ? h('button', { class: 'bt', text: '⬇️ CSV', onclick: csv }) : null]);
    var box = h('div', { class: 'os' }, [bar]);
    if (S.err) box.appendChild(h('div', { class: 'er', text: S.err }));
    if (S.busy && !S.data) { box.appendChild(h('div', { class: 'ld', text: 'กำลังโหลด…' })); el.appendChild(box); return; }
    if (!S.data) { el.appendChild(box); return; }
    var rows = rowsAll(), tt = sum(rows), mx = Math.max.apply(null, rows.map(function (x) { return x.uniq; }).concat([1]));
    box.appendChild(h('div', { class: 'cards' }, [
      h('div', { class: 'cd' }, [h('small', { text: '👀 ผู้เข้าชม (เครื่อง/วัน)' }), h('b', { text: n(tt.uniq) }), h('span', { text: 'เปิดหน้า ' + n(tt.opens) + ' ครั้ง · เปิดเมนูจองวัคซีน ' + n(tt.vac_opens) + ' ครั้ง' })]),
      h('div', { class: 'cd b' }, [h('small', { text: '📝 ส่งเวชระเบียนออนไลน์' }), h('b', { text: n(tt.omr_sub) + ' ครั้ง' }), h('span', { text: n(tt.omr_people) + ' คน · ประวัติใหม่ ' + n(tt.omr_new) + ' · แจ้งเปลี่ยน ' + n(tt.omr_upd) + ' ครั้ง' })]),
      h('div', { class: 'cd p' }, [h('small', { text: '💉 จองวัคซีนไข้หวัดใหญ่' }), h('b', { text: n(tt.vac_flu) + ' ครั้ง' }), h('span', { text: 'รวมที่ยกเลิกภายหลัง' })]),
      h('div', { class: 'cd a' }, [h('small', { text: '🐶 จองวัคซีนพิษสุนัขบ้า' }), h('b', { text: n(tt.vac_rab) + ' ครั้ง' }), h('span', { text: n(tt.vac_pets) + ' ตัว · ยกเลิกทั้งหมด ' + n(tt.vac_cancel) + ' · เลื่อนนัด ' + n(tt.vac_resched) })])]));
    var tb = h('tbody', {}, rows.map(function (x) {
      var z = !ALL.some(function (c) { return x[c]; });
      return h('tr', { class: z ? 'z' : '' }, [h('td', { text: lbl(x.k) }), h('td', {}, [h('span', { class: 'vb', style: 'width:' + Math.round(40 * x.uniq / mx) + 'px' }), n(x.uniq)])].concat(COLS.slice(1).map(function (c) { return h('td', { text: n(x[c[0]]) }); })));
    }).concat([h('tr', { class: 'tot' }, [h('td', { text: 'รวม' })].concat(COLS.map(function (c) { return h('td', { text: n(tt[c[0]]) }); })))]));
    box.appendChild(h('div', { class: 'tw' }, [h('table', {}, [h('thead', {}, [h('tr', {}, [h('th', { text: S.mode === 'day' ? 'วันที่' : 'เดือน' })].concat(COLS.map(function (c) { return h('th', { text: c[1] }); })))]), tb])]));
    var r = range();
    box.appendChild(h('div', { class: 'nt', text: 'ช่วง ' + lbl(r.from) + ' – ' + lbl(r.to) +
      ' · ผู้เข้าชม = จำนวนเครื่องที่เปิดหน้าเวชระเบียนออนไลน์/จองวัคซีนในแต่ละวัน (รายเดือน = ผลรวมรายวัน · เริ่มนับตั้งแต่ติดตั้งระบบนับ · รวมการเปิดทดสอบของเจ้าหน้าที่)' +
      ' · เปิดหน้า = จำนวนครั้งที่เปิด (รวมรีเฟรช) · ส่งเวชระเบียน = กดยืนยันส่ง (ครั้ง = เลขติดตาม 1 เลข ส่งได้หลายคน)' +
      ' · จองวัคซีน = กดยืนยันจอง รวมที่ยกเลิกภายหลัง ไม่นับการเลื่อนนัด · ยกเลิก/เลื่อนนัด นับตามวันที่จอง' }));
    el.appendChild(box);
  }
  window.PHC37OStat = {
    version: '1.0.0',
    mount: function (el, api) {
      if (!document.getElementById('ostat-css')) { var st = document.createElement('style'); st.id = 'ostat-css'; st.textContent = CSS; document.head.appendChild(st); }
      ST.el = el; ST.api = api;
      var r = range();
      if (S.data && S.key === S.mode + '|' + r.from + '|' + r.to) draw(); else load();
    }
  };
})();
