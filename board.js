/* PHC37 PWA — board.js (PHC37-PWA-BOARD-1.1.0 · 29 ธ.ค. 2569 เพิ่มแถบตัวเลขที่หน้าภาพรวมเดิมเคยมี) : กระดานภาพรวม — ภาพรวมของทุกระบบในหน้าเดียว
 * ผู้ใช้กำหนด: เห็นเฉพาะช่องของระบบที่มีสิทธิ์ · ผู้ที่ได้รับสิทธิ์เห็นทุกช่อง · ARV เฉพาะผู้เข้าระบบ ARV ได้ · ใช้อินเทอร์เน็ตน้อย · นำเสนอได้
 * ตัวเลขมาจากฐานข้อมูลที่นับไว้แล้ว (Edge board.get · 60_board.sql) ~1 KB ต่อระบบ ไม่มีชื่อผู้ป่วย · ข้อมูล ณ เวลาที่นับแสดงเสมอ
 * โครง: CELL[ระบบ](d, js) → { v: ตัวเลขใหญ่ต่อช่วงเวลา, find, main, sub, see } แล้วกราฟแต่ละแบบวาดจาก R[ชนิด] */
(function () {
  'use strict';
  var P = window.PHC37; if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fm = function (n) { return n === null || n === undefined || isNaN(n) ? '–' : Number(n).toLocaleString('th-TH', { maximumFractionDigits: 1 }); };
  var sum = function (a) { return (a || []).reduce(function (x, y) { return x + (Number(y) || 0); }, 0); };
  var pct = function (n, d) { return d > 0 ? Math.round(n * 100 / d) : null; };
  var MO = ['ต.ค.', 'พ.ย.', 'ธ.ค.', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.'];
  var GR = ['คลินิก', 'ดูแลต่อเนื่อง', 'ชุมชน', 'งานสนับสนุน'], GC = ['#15703A', '#E07B24', '#2F7FC1', '#C79A00'];
  var LV = [['ปลอดภัย', '#3E9B5C', '#fff'], ['เสี่ยงต่ำ', '#E2C21A', '#17201A'], ['เสี่ยงสูง', '#EE8A2E', '#17201A'], ['เสี่ยงสูงมาก', '#C93A33', '#fff']];
  var CONT = ['ภาชนะใส่น้ำใช้/น้ำดื่ม', 'แจกัน', 'จานรองกระถางต้นไม้', 'อ่างบัว/ไม้น้ำ', 'ยางรถยนต์เก่า', 'กาบใบพืช', 'ภาชนะที่ไม่ใช้', 'ภาชนะอื่น ๆ', 'สำรอง 1', 'สำรอง 2'];
  var DIM = { ok: 'ประเมินครบ', part: 'ยังไม่ครบ', none: 'ยังไม่เริ่ม' };
  var ico = function (d, s) { return '<svg width="' + (s || 19) + '" height="' + (s || 19) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = { show: '<path d="M3 4h18v12H3zM8 21l4-5 4 5"/>', warn: '<path d="M12 3L2 20h20zM12 10v4M12 17v.1"/>', lock: '<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>', back: '<path d="M15 5l-7 7 7 7"/>', ref: '<path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/>' };

  /* ระบบ: n ชื่อสั้นในช่อง · f ชื่อเต็ม · g กลุ่ม · m ตัวเปิดหน้า · view/ss/rep = เปิดตรงเมนูรายงาน */
  var SYS = {
    ncd: { g: 0, n: 'NCDs', f: 'ระบบ NCDs', m: 'PHC37Ncd', menu: 'ncd_care_management', view: 'view-ncd', rep: 'reports' },
    wbc: { g: 0, n: 'เด็กดี WBC', f: 'ระบบคลินิกสุขภาพเด็กดี (WBC)', m: 'PHC37Wbc', menu: 'opd_well_baby_clinic', view: 'view-wbc', ss: 'wbc1.page', rep: 'reports' },
    arv: { g: 0, n: 'ARV', f: 'ระบบ ARV', m: 'PHC37Arv', menu: 'opd_arv_treatment_followup', view: 'view-arv', ss: 'arv2.page', rep: 'reports' },
    vac: { g: 0, n: 'จองวัคซีน', f: 'ระบบวัคซีน (คลังและจอง)', m: 'PHC37Vac', menu: 'vaccine', view: 'view-vac' },
    eld: { g: 1, n: 'ผู้สูงอายุ', f: 'ระบบผู้สูงอายุ', m: 'PHC37Eld', menu: 'elderly_care', view: 'view-eld', ss: 'eld1.page', rep: 'reports' },
    ltc: { g: 1, n: 'เยี่ยมบ้าน', f: 'ระบบดูแลสุขภาพที่บ้าน', m: 'PHC37Ltc', menu: 'ltc_hhc_palliativecare', view: 'view-ltc', rep: 'reports', fn: 'showPage', up: function (w) { return w.__ltcBootInteractiveMs > 0; } },
    imc: { g: 1, n: 'IMC', f: 'ระบบ IMC กายภาพ', m: 'PHC37Imc', menu: 'imc_rehab', view: 'view-imc', ss: 'imc1.page', rep: 'reports' },
    adp: { g: 1, n: 'ผ้าอ้อม', f: 'ระบบผ้าอ้อม', m: 'PHC37Adp', menu: 'socialwork_adultdiapersupport', view: 'view-adp', ss: 'adp3.page', rep: 'reports' },
    scr: { g: 1, n: 'สังคมฯ', f: 'ระบบสังคมสงเคราะห์', m: 'PHC37Scr', menu: 'social_work_client_record', view: 'view-scr', ss: 'swcr3.page', rep: 'report' },
    cdc: { g: 2, n: 'โรคติดต่อ', f: 'ระบบควบคุมโรคติดต่อ', m: 'PHC37Cdc', menu: 'disease_control', view: 'view-cdc', ss: 'cdc1.page', rep: 'reports' },
    lvs: { g: 2, n: 'ลูกน้ำยุงลาย', f: 'ระบบสำรวจลูกน้ำยุงลาย', m: 'PHC37Lvs', menu: 'larval_survey', view: 'view-lvs', ss: 'lvs1.page', rep: 'reports' },
    cnr: { g: 2, n: 'กลุ่มเสี่ยง', f: 'ระบบกลุ่มเสี่ยงโรคเรื้อรังในชุมชน', m: 'PHC37Cnr', menu: 'community_ncd_risk', view: 'view-cnr', ss: 'cnr1.page', rep: 'reports' },
    oss: { g: 2, n: 'อสส.', f: 'ระบบ อสส.', m: 'PHC37Oss', menu: 'oss_evaluation', view: 'view-oss', ss: 'oss2.page', rep: 'reports' },
    ref: { g: 3, n: 'ส่งต่อ', f: 'ระบบส่งต่อกลาง', m: 'PHC37Ref', menu: 'referral_center', view: 'view-ref', rep: 'reports', fn: 'setPage', up: function (w) { return w.document.querySelector('#sideMenu button.active'); } },
    ic: { g: 3, n: 'IC Watch', f: 'ระบบ IC Watch', m: 'PHC37Ic', menu: 'ic_surveillance', view: 'view-ic', ss: 'ic1.page', rep: 'reports' },
    mr2: { g: 3, n: 'พัสดุ', f: 'ระบบพัสดุ', m: 'PHC37Material', menu: 'material_requisition', view: 'view-material', ss: 'mr2.page', rep: 'reports' },
    ita: { g: 3, n: 'คอมพิวเตอร์', f: 'ระบบครุภัณฑ์คอมพิวเตอร์และแจ้งซ่อม', m: 'PHC37ItAsset', menu: 'it_asset_repair', view: 'view-itasset', ss: 'ita1.page', rep: 'reports' },
    svy: { g: 3, n: 'ความพึงพอใจ', f: 'ระบบแบบสอบถามกลาง', m: 'PHC37Survey', menu: 'survey_center', view: 'view-svy' }
  };
  var ORDER = Object.keys(SYS);
  var S = { data: null, rows: {}, cells: {}, order: [], per: 0, cur: '', pick: null, tbl: false, wk: -1, srt: 1, all: false, busy: false, at: 0, pend: {}, k: 0 };

  // ---------------------------------------------------------------------
  // แปลงตัวเลขดิบของแต่ละระบบ → สิ่งที่แสดง   (V = [ทั้งปีงบ, ต.ค., พ.ย., …])
  // ---------------------------------------------------------------------
  var flow = function (m) { return [sum(m)].concat(m || []); };
  var cumul = function (m, now) { var t = 0, a = (m || []).map(function (x) { t += Number(x) || 0; return t; }); if (a.length) a[a.length - 1] = now; return [now].concat(a); };
  var DIS = { STROKE: 'หลอดเลือดสมอง', TBI: 'สมองบาดเจ็บ', SCI: 'ไขสันหลังบาดเจ็บ', HIP_FX: 'กระดูกสะโพกหัก', OTHER: 'อื่น ๆ' };
  var ITY = { PC: 'คอมพิวเตอร์ตั้งโต๊ะ', LAPTOP: 'โน้ตบุ๊ก', PRINTER: 'เครื่องพิมพ์', UPS: 'เครื่องสำรองไฟ', TABLET: 'แท็บเล็ต', PHONE: 'โทรศัพท์', OTHER: 'อุปกรณ์อื่น' };
  var monS = function (v, u, t) { return { t: t, ty: 'mon', v: v || [], u: u }; };
  var CELL = {
    ncd: function (d, j) {
      var K = {}; (j && j.k || []).forEach(function (x) { K[x[0]] = x; });
      var at = function (k, i) { return K[k] && K[k][2][i] || [0, 0]; }, N = K.BPDM ? K.BPDM[2].length : 1, V = [], nn = [], dd = [];
      for (var i = 0; i < N; i++) { var a = at('BPDM', i), b = at('BPHT', i); nn.push(a[0] + b[0]); dd.push(a[1] + b[1]); V.push(pct(a[0] + b[0], a[1] + b[1])); }
      var row = function (k, l, note) { return { l: l, v: (K[k] ? K[k][2] : []).map(function (x) { return pct(x[0], x[1]); }), n: K[k] ? K[k][2] : [], t: K[k] ? K[k][1] : null, note: note }; };
      var reg = j && j.reg || d.reg || {}, un = 'คุมความดันได้';
      return { V: V, u: '%', c: un, p: 1, wait: !j, find: function (p) { return 'คุมความดันได้ <b>' + fm(nn[p]) + ' จาก ' + fm(dd[p]) + ' คน</b>' + (j && j.fu ? ' ต้องติดตามอยู่ ' + fm(j.fu) + ' คน' : ''); },
        see: j && j.fu ? { n: j.fu, x: 'NCDs ต้องติดตาม ' + fm(j.fu) + ' คน' } : null,
        main: { t: 'ผลเทียบเป้าของรายงาน', ty: 'goal', rows: [row('BPDM', 'คุมความดัน ผู้ป่วยเบาหวาน'), row('BPHT', 'คุมความดัน ความดันสูงอย่างเดียว'), row('SUGAR', 'คุมน้ำตาล'), row('EYE', 'ตรวจตา'), row('FOOT', 'ตรวจเท้า'), row('KIDNEY', 'ตรวจไต')] },
        sub: { t: 'ผู้ป่วยในทะเบียน', ty: 'bar', u: 'คน', snap: 1, rows: [['ความดันโลหิตสูง', [reg.HT || 0]], ['เบาหวาน', [reg.DM || 0]], ['ทั้งสองโรค', [reg.DMHT || 0]]] } };
    },
    wbc: function (d, j) {
      var x = j && j.vax, v = x ? pct(x[0], x[1]) : null, nut = d.nut || {}, a = d.att || {}, OR = [['สมส่วน', '#15703A'], ['ค่อนข้างผอม', '#E2C21A'], ['ผอม', '#C93A33'], ['ท้วม', '#7DB4E0'], ['เริ่มอ้วน', '#E07B24'], ['อ้วน', '#A4551A']];
      return { V: [v], u: '%', c: 'วัคซีนครบ', p: 1, wait: !j, find: function () { return x ? 'เด็กได้วัคซีนครบตามอายุ <b>' + fm(x[0]) + ' จาก ' + fm(x[1]) + ' คน</b>' : 'เด็กในทะเบียน <b>' + fm(d.n) + ' คน</b>'; },
        main: { t: 'ภาวะโภชนาการครั้งล่าสุด', ty: 'stack', u: 'คน', snap: 1, rows: OR.filter(function (o) { return nut[o[0]]; }).map(function (o) { return [o[0], [nut[o[0]]], o[1]]; }) },
        sub: monS(d.v, 'ครั้ง', 'มารับบริการ'),
        more: (a.came || a.miss) ? 'มาตามนัด ' + pct(a.came, a.came + a.miss) + '% ของนัดที่ถึงกำหนดแล้วในปีงบนี้' + (d.dev && d.dev[1] ? ' พัฒนาการสมวัย ' + pct(d.dev[0], d.dev[1]) + '%' : '') : '' };
    },
    arv: function (d) {
      var a = d.ap || {}, g = function (k) { return sum(k.map(function (x) { return a[x]; })); };
      return { V: [d.n], u: '', c: 'คนในทะเบียน', find: function () { return d.miss ? 'ขาดนัด รอติดตาม <b>' + fm(d.miss) + ' นัด</b>' : 'ไม่มีนัดที่ขาดค้างอยู่'; }, see: d.miss ? { n: d.miss, x: 'ARV ขาดนัด ' + fm(d.miss) + ' นัด' } : null,
        main: { t: 'นัดหมายปีงบนี้', ty: 'bar', u: 'นัด', snap: 1, rows: [['มาตามนัด', [g(['COMPLETED', 'ATTENDED'])]], ['รอวันนัด', [g(['SCHEDULED', 'CONFIRMED'])]], ['เลื่อนนัด', [g(['RESCHEDULED'])]], ['ขาดนัด', [g(['MISSED', 'FOLLOW_UP'])]], ['ยกเลิก', [g(['CANCELLED'])]]].filter(function (r) { return r[1][0]; }) },
        sub: monS(d.v, 'ครั้ง', 'มาตามนัด') };
    },
    vac: function (d) {
      var p = d.cap ? pct(d.bk, d.cap) : null, a = d.at || {}, pep = sum(d.v);
      return { V: [p], u: '%', c: d.cap ? 'จองแล้ว' : 'ยังไม่เปิดจอง', p: 1, find: function () { return d.cap ? 'วันที่เปิดจองถัดไป จองแล้ว <b>' + fm(d.bk) + ' จาก ' + fm(d.cap) + ' ที่</b>' : 'ตอนนี้ไม่มีวันที่เปิดให้จอง'; },
        main: { t: 'ที่จองต่อวัน', ty: 'goal', un: ' ที่', w: ['เต็มแล้ว', 'ว่างอีก', 'ยังว่าง', 'เส้นประคือจำนวนที่เปิด'], rows: (d.ds || []).map(function (x) { return { l: dm(x[1]) + ' ' + short(x[0]), v: [x[2]], t: x[3], mx: x[3] }; }), none: 'ยังไม่มีวันที่เปิดให้จอง' },
        sub: pep ? monS(d.v, 'คน', 'ฉีดวัคซีนแล้ว') : { t: 'มาตามที่จอง', ty: 'bar', u: 'คน', snap: 1, rows: [['มาตามนัด', [a.came || 0]], ['ไม่มา', [a.no || 0]], ['ยกเลิก', [a.cancel || 0]]].filter(function (r) { return r[1][0]; }), none: 'ปีงบนี้ยังไม่มีผู้มารับบริการจากการจอง' } };
    },
    eld: function (d) { return assess(d, 'ผู้สูงอายุ', 'คน', { t: 'กลุ่มตามการช่วยเหลือตัวเอง (ADL)', ty: 'stack', u: 'คน', snap: 1, rows: [['ติดสังคม', [d.adl.SOCIAL], '#15703A'], ['ติดบ้าน', [d.adl.HOMEBOUND], '#C79A00'], ['ติดเตียง', [d.adl.BEDBOUND], '#C93A33']].filter(function (r) { return r[1][0]; }) }); },
    oss: function (d) { return assess(d, 'อสส.', 'คน', { t: 'เรื่องที่ต้องติดตาม', ty: 'bar', u: 'คน', snap: 1, rows: (d.fu || []).slice(0, 5).map(function (x) { return [x[0], [x[1]]]; }), none: 'ไม่มีเรื่องที่ต้องติดตาม' }); },
    ltc: function (d) {
      var C = { 'ติดสังคม': '#15703A', 'ติดบ้าน': '#C79A00', 'ติดเตียง': '#C93A33' }, k = Object.keys(C).concat(Object.keys(d.dep || {}).filter(function (x) { return !C[x]; }));
      return { V: [d.n], u: '', c: 'คนที่ดูแล', find: function () { return 'ดูแลอยู่ <b>' + fm(d.n) + ' คน</b> ใน ' + fm(d.cn) + ' ชุมชน นัดเยี่ยมใน 7 วัน ' + fm(d.soon) + ' นัด'; }, see: d.odp ? { n: d.odp, x: 'เยี่ยมบ้าน ' + fm(d.odp) + ' คนเลยวันนัด' } : null,
        main: monS(d.v, 'ครั้ง', 'การเยี่ยมบ้าน'), sub: { t: 'ระดับพึ่งพิง', ty: 'stack', u: 'คน', snap: 1, by: d.by, rows: k.filter(function (x) { return d.dep[x]; }).map(function (x) { return [x, [d.dep[x]], C[x] || '#8A948D']; }) } };
    },
    imc: function (d, j) {
      var bi = (d.bi || []).filter(function (x) { return x[2] !== null && x[3] !== null; });
      return { V: [d.n], u: '', c: 'คนกำลังฟื้นฟู', find: function () { return d.gain !== null && d.gain !== undefined ? 'คะแนน BI เฉลี่ยเปลี่ยน <b>' + (d.gain > 0 ? '+' : '') + fm(d.gain) + ' คะแนน</b> จากแรกรับ' : (d.n ? 'ยังไม่มีคะแนน BI ให้เปรียบเทียบ' : 'ยังไม่มีผู้ป่วยในระบบ'); }, see: j && j.urg ? { n: j.urg, x: 'IMC ' + fm(j.urg) + ' คนต้องรีบติดตาม' } : null,
        main: { t: 'คะแนน BI แรกรับ และล่าสุด (เต็ม 20)', ty: 'dumb', rows: bi.map(function (x) { return [(DIS[x[0]] || x[0]) + ' ' + x[4] + ' คน', x[2], x[3]]; }), none: 'ยังไม่มีผู้ป่วยที่มีคะแนน BI ครบสองครั้ง' }, sub: monS(d.v, 'ครั้ง', 'ครั้งที่ฟื้นฟู') };
    },
    adp: function (d) {
      var g = d.g || {}, o = d.ow || {}, owed = (o.ABSENT || 0) + (o.HELD || 0);
      return { V: [pct(d.rc, d.bs)], u: '%', c: d.bs ? 'ได้รับครบ' : 'ยังไม่มีรอบแจก', p: 1, find: function () { return d.bs ? 'แจกแล้ว <b>' + fm(d.rc) + ' จาก ' + fm(d.bs) + ' ครั้ง</b> ที่มีสิทธิ์ ' + (owed ? 'ค้างรับ ' + fm(owed) + ' ครั้ง' : 'ไม่มีค้างรับ') : 'ผู้รับในระบบ <b>' + fm(d.n) + ' คน</b> ปีงบนี้ยังไม่มีรอบแจก'; },
        see: d.owp ? { n: d.owp, x: 'ผ้าอ้อม ' + fm(d.owp) + ' คนค้างรับ' } : null,
        main: { t: 'แจกตามกลุ่ม', ty: 'goal', w: ['ได้รับครบแล้ว', 'เหลืออีก', 'ยังไม่ครบ', 'เส้นประคือครบทุกครั้งที่มีสิทธิ์'], rows: ['A', 'B'].filter(function (k) { return g[k]; }).map(function (k) { return { l: 'กลุ่ม ' + k, s: fm(g[k][2]) + ' คน', v: [pct(g[k][0], g[k][1])], t: g[k][1] ? 100 : null }; }) }, sub: monS(d.v, 'คน', 'แจกต่อเดือน') };
    },
    scr: function (d) {
      return { V: flow(d.v), u: '', c: 'งานบริการ', find: function (p) { return 'ให้บริการ <b>' + fm(flow(d.v)[p]) + ' งาน</b>' + (p ? '' : ' รายใหม่ ' + fm((d.nw || [])[0]) + ' รายเดิม ' + fm((d.nw || [])[1])); },
        main: { t: 'เรื่องที่ช่วยเหลือ', ty: 'bar', u: 'งาน', rows: (d.hp || []).slice(0, 7).map(function (x) { return [x[0], flow(x[1])]; }), none: 'ยังไม่มีงานในช่วงนี้' }, sub: monS(d.v, 'งาน', 'งานต่อเดือน') };
    },
    cdc: function (d) {
      var f = d.fc || {}, op = (f.open || 0) + (f.due || 0);
      return { V: flow(d.v), u: '', c: 'ผู้ป่วย', find: function (p) { return 'พบ <b>' + fm(flow(d.v)[p]) + ' ราย</b> จุดเฝ้าระวังเปิดอยู่ ' + fm(op) + ' จุด'; }, see: f.due ? { n: f.due, x: 'โรคติดต่อ ' + fm(f.due) + ' จุดครบกำหนด รอปิด' } : null,
        main: { t: 'ผู้ป่วยรายสัปดาห์ 12 สัปดาห์ล่าสุด', ty: 'week', u: 'ราย', ds: (d.ds || []).slice(0, 4).map(function (x, i) { return { n: x[0], c: GC[(i + 1) % 4], w: x[3], v: flow(x[2]) }; }), none: 'ปีงบนี้ยังไม่มีผู้ป่วย' },
        sub: { t: 'สถานะจุดเฝ้าระวัง', ty: 'bar', u: 'จุด', snap: 1, rows: [['กำลังเฝ้าระวัง', [f.open || 0]], ['ครบกำหนด รอปิด', [f.due || 0]], ['ปิดแล้วปีงบนี้', [f.closed || 0]]] } };
    },
    lvs: function (d) {
      var l = d.lv || [0, 0, 0, 0, 0], m = d.mk ? MO[(Number(d.mk.slice(5)) + 2) % 12] : '';
      return { V: [l[3]], u: '', c: 'เสี่ยงสูงมาก', find: function () { return 'เดือน ' + m + ' สำรวจแล้ว ' + fm(d.sv) + ' จาก ' + fm(d.n) + ' ชุมชน เสี่ยงสูงมาก <b>' + fm(l[3]) + ' ชุมชน</b>'; }, see: l[3] ? { n: l[3], x: 'ลูกน้ำ ' + fm(l[3]) + ' ชุมชนเสี่ยงสูงมาก' } : null,
        main: { t: fm(d.n) + ' ชุมชน ตามค่า HI เดือน ' + m, ty: 'tile', tl: d.tl || [], lv: l },
        sub: { t: 'ภาชนะที่พบลูกน้ำมากที่สุด', ty: 'bar', u: 'ใบ', snap: 1, rows: (d.ct || []).slice(0, 5).map(function (x) { return [x[1] || CONT[Number(String(x[0]).slice(1)) - 1] || x[0], [x[2]]]; }), none: 'เดือนนี้ยังไม่พบภาชนะที่มีลูกน้ำ' } };
    },
    cnr: function (d, j) {
      if (!j) return { V: [null], u: '', c: 'ต้องติดตาม', wait: 1, find: function () { return 'กำลังนับ'; }, main: { t: '', ty: 'none' }, sub: { t: '', ty: 'none' } };
      var L = j.lv || {}, r = function (k) { var x = L[k] || {}; return [(x.NORMAL || 0), (x.RISK || 0) + (x.HIGH || 0), (x.SUSPECT || 0) + (x.RECHECK || 0), (x.DX || 0)]; };
      return { V: [j.fu], u: '', c: 'ต้องติดตาม', find: function () { return 'คัดกรองปีงบนี้ ' + fm(j.scr) + ' จาก ' + fm(j.n) + ' คน ต้องติดตาม <b>' + fm(j.fu) + ' คน</b>'; }, see: j.urg ? { n: j.urg, x: 'กลุ่มเสี่ยง ' + fm(j.urg) + ' คนมีอาการเร่งด่วน' } : (j.od ? { n: j.od, x: 'กลุ่มเสี่ยง ' + fm(j.od) + ' เรื่องเลยกำหนด' } : null),
        main: { t: 'ผลล่าสุดของแต่ละโรค', ty: 'multi', lab: [['ปกติ', '#15703A'], ['เสี่ยง', '#C79A00'], ['สงสัยป่วยหรือรอตรวจซ้ำ', '#E07B24'], ['ป่วยแล้ว', '#2F7FC1']], rows: [['เบาหวาน', r('DM')], ['ความดันโลหิตสูง', r('HT')], ['หลอดเลือดสมอง', r('CVA')]] }, sub: monS(j.v, 'คน', 'คัดกรองต่อเดือน') };
    },
    ref: function (d) {
      var a = d.ag || [0, 0, 0], f = (d.fl || []).slice(), A = [], Z = [];
      f.forEach(function (x) { if (A.indexOf(x[0]) < 0) A.push(x[0]); if (Z.indexOf(x[1]) < 0) Z.push(x[1]); });
      return { V: [d.n], u: '', c: 'ใบยังไม่จบ', find: function () { return 'ยังไม่จบ <b>' + fm(d.n) + ' ใบ</b> ' + (a[2] ? 'ค้างเกิน 30 วัน ' + fm(a[2]) + ' ใบ' : 'ไม่มีใบค้างเกิน 30 วัน'); }, see: a[2] ? { n: a[2], x: 'ใบส่งต่อ ' + fm(a[2]) + ' ใบค้างเกิน 30 วัน' } : null,
        main: { t: 'ส่งจากไหน ไปไหน (ปีงบนี้)', ty: 'flow', a: A, z: Z, e: f.map(function (x) { return [A.indexOf(x[0]), Z.indexOf(x[1]), x[2]]; }), none: 'ปีงบนี้ยังไม่มีใบส่งต่อ' }, sub: { t: 'อายุของใบที่ยังไม่จบ', ty: 'bar', u: 'ใบ', snap: 1, rows: [['ไม่เกิน 7 วัน', [a[0]]], ['8 ถึง 30 วัน', [a[1]]], ['เกิน 30 วัน', [a[2]]]] } };
    },
    ic: function (d) {
      return { V: [d.sus], u: '', c: 'สงสัยติดเชื้อ', find: function () { return 'ตอนนี้สงสัยติดเชื้อ <b>' + fm(d.sus) + ' ราย</b> จากที่กำลังติดตาม ' + fm(d.open) + ' ราย ปีงบนี้ทำหัตถการแล้ว ' + fm(d.n) + ' ราย'; },
        see: d.sus ? { n: d.sus, x: 'IC Watch ' + fm(d.sus) + ' รายสงสัยติดเชื้อ' } : (d.od ? { n: d.od, x: 'IC Watch ' + fm(d.od) + ' รายเลยกำหนดติดตาม' } : null),
        main: { t: 'หัตถการที่ติดตาม', ty: 'bar', u: 'ราย', rows: (d.pr || []).map(function (x) { return [x[0], flow(x[1])]; }), none: 'ยังไม่มีหัตถการในช่วงนี้' }, sub: monS(d.v, 'ราย', 'รายใหม่ต่อเดือน') };
    },
    mr2: function (d) {
      var s = d.st || {};
      return { V: [d.out], u: '', c: d.out ? 'รายการหมด' : 'ไม่มีของหมด', find: function () { return 'หมดคลัง <b>' + fm(d.out) + ' รายการ</b> ใกล้หมด ' + fm(d.low) + ' จาก ' + fm(d.n) + ' รายการ'; }, see: d.out ? { n: d.out, x: 'พัสดุ ' + fm(d.out) + ' รายการหมดคลัง' } : null,
        main: { t: 'ใบเบิกที่ยังไม่จ่าย', ty: 'bar', u: 'ใบ', snap: 1, rows: [['กำลังเขียน', [s.OPEN || 0]], ['รออนุมัติ', [s.PENDING || 0]], ['รอจ่ายของ', [s.APPROVED || 0]]] }, sub: monS(d.v, 'ใบ', 'ใบเบิกต่อเดือน') };
    },
    ita: function (d) {
      return { V: [d.open], u: '', c: 'งานซ่อมค้าง', find: function () { return 'ใช้งานได้ปกติ <b>' + fm(d.ok) + ' จาก ' + fm(d.n) + ' เครื่อง</b> งานซ่อมค้าง ' + fm(d.open) + ' งาน'; }, see: d.urg ? { n: d.urg, x: 'แจ้งซ่อมด่วน ' + fm(d.urg) + ' งาน' } : null,
        main: { t: 'เครื่องตามประเภท', ty: 'multi', lab: [['ปกติ', '#15703A'], ['มีปัญหา', '#E07B24']], rows: (d.ty || []).slice(0, 6).map(function (x) { return [ITY[x[0]] || x[0], [x[1], x[2]]]; }) }, sub: monS(d.v, 'งาน', 'แจ้งซ่อมต่อเดือน') };
    },
    svy: function (d) {
      return { V: d.n ? [d.av].concat(d.mv || []) : [null], u: '', c: d.n ? 'คะแนน เต็ม 5' : 'ยังไม่มีผู้ตอบ', find: function (p) { return d.n ? 'ได้ <b>' + fm(p ? d.mv[p - 1] : d.av) + ' คะแนน</b> จาก 5 ผู้ตอบ ' + fm(p ? d.v[p - 1] : d.n) + ' คน' : 'ปีงบนี้ยังไม่มีผู้ตอบ แบบสอบถามที่เปิดอยู่ ' + fm(d.open) + ' ชุด'; },
        main: { t: 'คะแนนรายข้อ', ty: 'goal', un: '', rows: (d.qs || []).map(function (x) { return { l: x[0], s: fm(x[2]) + ' คำตอบ', v: [x[1]], t: null, mx: 5 }; }), none: 'ยังไม่มีคะแนน' }, sub: monS(d.v, 'คน', 'ผู้ตอบต่อเดือน') };
    }
  };
  // ตัวเลขเพิ่ม (29 ธ.ค. 2569 · 61_board_more.sql): สิ่งที่หน้าภาพรวมเดิมของแต่ละระบบเคยแสดง · xs = [ชื่อ, ค่า, หน่วย, ควรดู] · add = แผนภูมิเพิ่ม · list = รายชื่อสั้น ๆ · jn = ส่วนที่คิดด้วยสูตรของระบบ (นับไม่ถี่)
  var WG = { OPD: 'OPD', HOME_VISIT: 'เยี่ยมบ้าน', PHYSIOTHERAPY: 'กายภาพ', SOCIAL_WORK: 'สังคมสงเคราะห์', DENTAL: 'ทันตกรรม', PHARMACY: 'เภสัชกรรม', MENTAL_HEALTH: 'สุขภาพจิต' };
  var last = function (v) { return v && v.length ? v[v.length - 1] : null; };
  var EXTRA = {
    ncd: function (d, j) { return { jn: 'ผลเทียบเป้า', xs: [['ต้องติดตาม', j && j.fu, 'คน', 1], ['นัดวันนี้', d.today, 'คน'], ['ผู้ป่วยในทะเบียน', d.n, 'คน']] }; },
    wbc: function (d, j) { var x = d.x, f = x && x.fo || {}; return { jn: 'วัคซีน', xs: x ? [['นัดวันนี้', x.td, 'คน'], ['มารับบริการปีงบนี้', x.vf, 'ครั้ง'], ['เด็กที่มารับบริการ', x.kf, 'คน'], ['ผิดนัด', f.missed, 'ราย', 1], ['วัคซีนค้าง ไม่มีนัด', j && j.fv, 'ราย', 1], ['ซีด รอเจาะซ้ำ', f.anemia, 'ราย', 1], ['พัฒนาการ รอประเมินซ้ำ', f.development, 'ราย', 1], ['ติดตามโภชนาการ', f.nutrition, 'ราย', 1]] : [] }; },
    eld: function (d) { var f = d.x && d.x.fo; if (!f) return {}; var g = f.personsByGroup || {}; return { xs: [['ต้องติดตาม', f.persons, 'คน', 1], ['เร่งด่วน', f.urgentPersons, 'คน', 1]], add: { t: 'ต้องติดตาม แยกตามกลุ่มงาน', ty: 'bar', u: 'คน', snap: 1, rows: Object.keys(WG).filter(function (k) { return g[k]; }).map(function (k) { return [WG[k], [g[k]]]; }).sort(function (a, b) { return b[1][0] - a[1][0]; }), none: 'ไม่มีผู้ที่ต้องติดตาม' } }; },
    oss: function (d) { var f = d.x && d.x.fo; return f ? { xs: [['ต้องติดตาม', f.persons, 'คน', 1], ['เรื่องเร่งด่วน', f.urgent, 'เรื่อง', 1]] } : {}; },
    imc: function (d, j) {
      var x = d.x; if (!x) return {}; var b = x.bi || [0, 0, 0, 0];
      return { xs: [['รับใหม่ปีงบนี้', x.ad, 'คน'], ['ปิดเคสปีงบนี้', x.cl, 'คน'], ['ครบโปรแกรมหรือหายดี', x.ok, 'คน'], ['ต้องติดตาม', j && j.fu, 'คน', 1], ['เร่งด่วน', j && j.urg, 'คน', 1]],
        add: d.n ? { t: 'คะแนน BI ล่าสุดของผู้ที่ดูแลอยู่', ty: 'stack', u: 'คน', snap: 1, rows: [['12 ขึ้นไป', [b[0]], '#15703A'], ['5 ถึง 11', [b[1]], '#C79A00'], ['ต่ำกว่า 5', [b[2]], '#C93A33'], ['ยังไม่ประเมิน', [b[3]], '#8A948D']].filter(function (r) { return r[1][0]; }) } : null };
    },
    adp: function (d) { var n = (d.next || [])[0]; return d.x ? { xs: [['รอบแจกถัดไป', n ? dm(n[0]) : 'ยังไม่กำหนด', n && n[1] ? 'กลุ่ม ' + n[1] : ''], ['รอบที่เลยวันแล้ว ยังไม่ปิด', d.x.nc, 'รอบ', 1], ['คนค้างรับ', d.owp, 'คน', 1], ['รายชื่อสำรอง', d.rv, 'คน']] } : {}; },
    scr: function (d) { var x = d.x; return x ? { xs: [['งานวันนี้', x.td, 'งาน'], ['งานเดือนนี้', x.m, 'งาน'], ['รายใหม่ปีงบนี้', x.nf, 'ราย']] } : {}; },
    cdc: function (d) { var x = d.x, f = d.fc || {}; return x ? { xs: [['7 วันล่าสุด', x.d7, 'ราย'], ['เดือนนี้', last(d.v), 'ราย'], ['จุดใกล้ครบกำหนด', f.soon, 'จุด', 1], ['ยังไม่ปักหมุดบ้าน', d.np, 'ราย', 1]] } : {}; },
    lvs: function (d) { var x = d.x; if (!x) return {}; return { xs: [['บ้านที่สำรวจเดือนนี้', x.u[0], 'หลัง'], ['บ้านที่พบลูกน้ำ', x.u[1], 'หลัง', 1], ['ค่า CI ชุมชน', x.c[0] ? Math.round(x.c[1] * 1000 / x.c[0]) / 10 : null, ''], ['สถานที่อื่นที่สำรวจ', x.o[0], 'แห่ง'], ['สถานที่อื่นที่พบ', x.o[1], 'แห่ง', 1], ['แผ่นรอรับรอง', d.wait, 'แผ่น', 1]] }; },
    cnr: function (d, j) { if (!j || !j.cb) return {}; return { xs: [['เลยกำหนดติดตาม', j.od, 'เรื่อง', 1], ['อาการเร่งด่วน', j.urg, 'คน', 1], ['อยู่ในโปรแกรมลดเสี่ยง', j.pg[0], 'คน'], ['โปรแกรมเลยนัด', j.pg[1], 'คน', 1]], add: { t: 'เสี่ยงหรือสงสัยป่วยกี่โรคในคนเดียว', ty: 'bar', u: 'คน', snap: 1, rows: [['1 โรค', [j.cb[0]]], ['2 โรค', [j.cb[1]]], ['3 โรค', [j.cb[2]]]] } }; },
    ref: function (d) { return { xs: [['รอรับทราบ', d.wait, 'ใบ', 1], ['เสร็จแล้วปีงบนี้', d.done, 'ใบ']] }; },
    mr2: function (d) { var l = d.x && d.x.ln; return l && l.length ? { list: { t: 'วัสดุที่หมดหรือใกล้หมด', rows: l } } : {}; },
    ita: function (d) { var x = d.x; return x ? { xs: [['รอรับเรื่อง', x.nw, 'งาน', 1], ['งานด่วน', d.urg, 'งาน', 1], ['ค้างตั้งแต่ ' + x.sd + ' วัน', x.st, 'งาน', 1], ['เครื่องสำรองไฟมีปัญหา', x.ub, 'เครื่อง', 1], ['คอมพิวเตอร์ไม่มีเครื่องสำรองไฟ', x.pu, 'เครื่อง', 1]] } : {}; }
  };
  function nums(xs) { var L = (xs || []).filter(function (x) { return x[1] !== null && x[1] !== undefined; }); return L.length ? '<ul class="b-kn">' + L.map(function (x) { return '<li' + (x[3] && Number(x[1]) > 0 ? ' class="w"' : '') + '><b>' + (typeof x[1] === 'number' ? fm(x[1]) : esc(x[1])) + (x[2] ? ' <small>' + esc(x[2]) + '</small>' : '') + '</b><span>' + esc(x[0]) + '</span></li>'; }).join('') + '</ul>' : ''; }
  function names(l) { return l ? '<h3>' + esc(l.t) + '</h3><ul class="b-nm">' + l.rows.map(function (r) { return '<li' + (r[1] ? ' class="w"' : '') + '>' + esc(r[0]) + (r[1] ? ' <small>หมด</small>' : '') + '</li>'; }).join('') + '</ul>' : ''; }

  /* ผู้สูงอายุ / อสส. : ประเมินประจำปี (สะสมถึงสิ้นเดือนที่เลือก) */
  function assess(d, who, u, sub) {
    var ok = cumul(d.mok, d.ok), pa = cumul(d.mpart, d.part);
    return { V: ok.map(function (x) { return pct(x, d.n); }), u: '%', c: 'ประเมินครบ', p: 1, find: function (p) { return 'ประเมินครบแล้ว <b>' + fm(ok[p]) + ' จาก ' + fm(d.n) + ' ' + u + '</b>'; }, main: { t: 'ความคืบหน้าปีงบนี้', ty: 'ring', tot: d.n, a: ok, b: pa, by: d.by }, sub: sub };
  }
  function dm(s) { var p = String(s).split('-'); return Number(p[2]) + ' ' + MO[(Number(p[1]) + 2) % 12]; }
  function short(s) { return String(s).replace(/^วัคซีน(ป้องกันโรค)?/, '').replace(/\s*\(.*$/, ''); }
  var val = function (a, p) { p = p === undefined ? S.per : p; return a.length === 1 ? a[0] : (a[p] === undefined ? null : a[p]); };

  // ---------------------------------------------------------------------
  // กราฟ
  // ---------------------------------------------------------------------
  var tipT = function (b, s) { return 'data-tip="' + esc(b) + '|' + esc(s) + '"'; };
  var on = function (l) { return !!S.pick && S.pick === l; };
  function bars(rows, u, by) {
    var mx = Math.max.apply(null, [1].concat(rows.map(function (r) { return r[1]; })));
    return rows.map(function (r) { var go = by && by[r[2] || r[0]]; return '<' + (go ? 'button type="button" data-pick="' + esc(r[0]) + '" aria-pressed="' + on(r[0]) + '"' : 'div') + ' class="b-r" ' + tipT(fm(r[1]) + ' ' + u, r[0]) + '><span>' + esc(r[0]) + '</span><span class="t"><i style="width:' + (r[1] * 100 / mx) + '%"></i></span><b>' + fm(r[1]) + '</b></' + (go ? 'button' : 'div') + '>'; }).join('');
  }
  var R = {
    none: function () { return ''; },
    bar: function (m) { return bars(m.rows.map(function (r) { return [r[0], val(r[1]) || 0]; }), m.u, m.by); },
    goal: function (m) {
      var un = m.un === undefined ? '%' : m.un, w = m.w || ['ถึงเป้าแล้ว', 'ขาดอีก', 'ยังไม่ถึงเป้า', 'เส้นประคือเป้า'], tg = false, okA = false, noA = false;
      var h = m.rows.map(function (r) {
        var v = val(r.v), nd = r.n && val(r.n), has = r.t !== null && r.t !== undefined, mx = r.mx || 100, ok = has && v !== null && v >= r.t, sub = r.s || '';
        if (has) { tg = true; if (v !== null) { if (ok) okA = true; else noA = true; } if (!sub) sub = v === null ? 'ยังไม่มีข้อมูล' : ok ? w[0] : w[1] + ' ' + fm(Math.round((r.t - v) * 10) / 10) + un; else if (v !== null) sub += ' ' + (ok ? w[0] : w[1] + ' ' + fm(Math.round((r.t - v) * 10) / 10) + un); }
        else if (!sub && nd) sub = fm(nd[0]) + ' จาก ' + fm(nd[1]) + ' คน';
        return '<div class="b-r" ' + tipT((v === null ? '–' : fm(v) + un), r.l + (nd && nd[1] ? ' ' + fm(nd[0]) + ' จาก ' + fm(nd[1]) + ' คน' : '') + (has ? ' เป้า ' + fm(r.t) + un : '')) + '><span>' + esc(r.l) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><span class="t"><i style="width:' + Math.min(100, (v || 0) * 100 / mx) + '%;background:' + (!has || ok ? 'var(--c0)' : 'var(--c1)') + '"></i>' + (has ? '<u style="left:' + Math.min(99.4, r.t * 100 / mx) + '%"></u>' : '') + '</span><b>' + (v === null ? '–' : fm(v) + un) + '</b></div>';
      }).join('');
      return h + (tg ? '<div class="b-lg">' + (okA ? '<span><i style="background:var(--c0)"></i>' + w[0] + '</span>' : '') + (noA ? '<span><i style="background:var(--c1)"></i>' + w[2] + '</span>' : '') + '<span>' + w[3] + '</span></div>' : '');
    },
    ring: function (m) {
      var n = [val(m.a) || 0, val(m.b) || 0], C = 2 * Math.PI * 62, a = m.tot ? n[0] / m.tot : 0, b = m.tot ? n[1] / m.tot : 0, K = ['ok', 'part', 'none'], co = ['#15703A', '#C79A00', '#C9D3CC']; n.push(Math.max(0, m.tot - n[0] - n[1]));
      return '<div class="b-ring"><svg viewBox="0 0 150 150" role="img" aria-label="ประเมินครบ ' + Math.round(a * 100) + '%"><g fill="none" stroke-width="19" transform="rotate(-90 75 75)"><circle cx="75" cy="75" r="62" stroke="#E6ECE8"/><circle cx="75" cy="75" r="62" stroke="#C79A00" stroke-dasharray="' + (a + b) * C + ' ' + C + '"/>' + (a > 0 && a < 1 ? '<circle cx="75" cy="75" r="62" stroke="#fff" stroke-dasharray="' + (a * C + 3) + ' ' + C + '"/>' : '') + '<circle cx="75" cy="75" r="62" stroke="#15703A" stroke-dasharray="' + a * C + ' ' + C + '"/></g><text x="75" y="86" text-anchor="middle" font-size="33" font-weight="800" fill="#17201A">' + (m.tot ? Math.round(a * 100) + '%' : '–') + '</text></svg><div>' +
        K.map(function (k, i) { var go = m.by && m.by[k] && !S.per; return '<' + (go ? 'button type="button" data-pick="' + DIM[k] + '" aria-pressed="' + on(DIM[k]) + '"' : 'div') + ' class="b-r"><i style="background:' + co[i] + '"></i><span>' + DIM[k] + '</span><b>' + fm(n[i]) + '</b></' + (go ? 'button' : 'div') + '>'; }).join('') + '</div></div>';
    },
    stack: function (m) {
      var t = sum(m.rows.map(function (r) { return val(r[1]); })), dark = /C79A|E07B|E2C2|7DB4|C9D3|8A94/;
      return '<div class="b-st ' + (S.pick && m.rows.some(function (r) { return on(r[0]); }) ? 'dim' : '') + '">' + m.rows.map(function (r) { var v = val(r[1]) || 0, p = t ? v * 100 / t : 0, go = m.by && m.by[r[0]]; return '<' + (go ? 'button type="button" data-pick="' + esc(r[0]) + '" aria-pressed="' + on(r[0]) + '"' : 'span') + ' style="flex:' + v + ' 1 0;background:' + r[2] + (dark.test(r[2]) ? ';color:#17201A' : '') + '" ' + tipT(fm(v) + ' ' + m.u + ' (' + Math.round(p) + '%)', r[0]) + '>' + (p > 11 ? Math.round(p) + '%' : '') + '</' + (go ? 'button' : 'span') + '>'; }).join('') + '</div><div class="b-lg">' + m.rows.map(function (r) { return '<span><i style="background:' + r[2] + '"></i>' + esc(r[0]) + ' <b>' + fm(val(r[1])) + '</b></span>'; }).join('') + '</div>';
    },
    multi: function (m) {
      return m.rows.map(function (r) { var t = sum(r[1]); return '<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;margin-bottom:3px"><span>' + esc(r[0]) + '</span><b>' + fm(t) + '</b></div><div class="b-st sm">' + (t ? r[1].map(function (v, i) { return v ? '<span style="flex:' + v + ' 1 0;background:' + m.lab[i][1] + (/C79A|E07B/.test(m.lab[i][1]) ? ';color:#17201A' : '') + '" ' + tipT(fm(v) + ' (' + Math.round(v * 100 / t) + '%)', r[0] + ' ' + m.lab[i][0]) + '>' + (v * 100 / t > 12 ? fm(v) : '') + '</span>' : ''; }).join('') : '<span style="flex:1;background:#EDF1EE"></span>') + '</div></div>'; }).join('') + '<div class="b-lg">' + m.lab.map(function (l) { return '<span><i style="background:' + l[1] + '"></i>' + l[0] + '</span>'; }).join('') + '</div>';
    },
    mon: function (m) {
      var mx = Math.max.apply(null, [1].concat(m.v)), last = m.v.length - 1;
      return '<div class="b-cols m">' + MO.map(function (l, i) { return i <= last ? '<button type="button" data-per="' + (i + 1) + '" aria-label="' + l + ' ' + m.v[i] + ' ' + m.u + '" ' + tipT(fm(m.v[i]) + ' ' + m.u, l + (i === last ? ' (ถึงวันนี้)' : '')) + '><em>' + fm(m.v[i]) + '</em><span class="s" style="height:' + (m.v[i] * 82 / mx) + '%"><i style="height:100%;background:' + (S.per && S.per !== i + 1 ? '#A9CDB4' : 'var(--c0)') + '"></i></span></button>' : '<span aria-hidden="true"></span>'; }).join('') + '</div><div class="b-xs">' + MO.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>';
    },
    week: function (m) {
      var W = weeks(), tot = W.map(function (_, i) { return sum(m.ds.map(function (d) { return d.w[i]; })); }), mx = Math.max.apply(null, [1].concat(tot));
      return '<div class="b-cols">' + W.map(function (w, i) { return '<button type="button" tabindex="-1" style="opacity:' + (S.per && w.mi !== S.per - 1 ? .35 : 1) + '" aria-label="สัปดาห์ ' + w.l + ' รวม ' + tot[i] + ' ' + m.u + '" ' + tipT(fm(tot[i]) + ' ' + m.u, 'สัปดาห์ ' + w.l + ' ' + m.ds.filter(function (d) { return d.w[i]; }).map(function (d) { return d.n + ' ' + d.w[i]; }).join(' ')) + '><em>' + (tot[i] || '') + '</em><span class="s" style="height:' + (tot[i] * 88 / mx) + '%">' + m.ds.map(function (d) { return d.w[i] ? '<i style="flex:' + d.w[i] + ' 1 0;background:' + d.c + '"></i>' : ''; }).join('') + '</span></button>'; }).join('') + '</div><div class="b-xs">' + W.map(function (w) { return '<span>' + w.s + '</span>'; }).join('') + '</div><div class="b-lg">' + m.ds.map(function (d) { return '<span><i style="background:' + d.c + '"></i>' + esc(d.n) + ' <b>' + fm(val(d.v)) + '</b></span>'; }).join('') + '</div>';
    },
    tile: function (m) {
      return '<div class="b-tl">' + m.tl.map(function (x) { var l = x[2]; return '<button type="button" style="background:' + (l < 0 ? '#DDE4DF' : LV[l][1]) + ';color:' + (l < 0 ? '#4A5550' : LV[l][2]) + '" data-say="' + esc(x[0]) + '|' + (x[1] === null ? 'ยังไม่สำรวจเดือนนี้' : 'HI ' + x[1] + ' ' + LV[l][0]) + '" aria-label="' + esc(x[0]) + '" ' + tipT(x[1] === null ? 'ยังไม่สำรวจ' : 'HI ' + x[1], x[0]) + '>' + (x[1] === null ? '–' : Math.round(x[1])) + '</button>'; }).join('') + '</div><div class="b-lg">' + [3, 2, 1, 0].map(function (l) { return '<span><i style="background:' + LV[l][1] + '"></i>' + LV[l][0] + ' <b>' + fm(m.lv[l]) + '</b></span>'; }).join('') + '<span><i style="background:#DDE4DF"></i>ยังไม่สำรวจ <b>' + fm(m.lv[4]) + '</b></span></div><div class="b-say" role="status">กดช่องสีเพื่อดูชื่อชุมชน</div>';
    },
    dumb: function (m) {
      return m.rows.map(function (r) { var a = Math.min(r[1], r[2]), g = Math.round((r[2] - r[1]) * 10) / 10; return '<div class="b-r" ' + tipT((g > 0 ? '+' : '') + fm(g) + ' คะแนน', r[0] + ' จาก ' + fm(r[1]) + ' เป็น ' + fm(r[2])) + '><span>' + esc(r[0]) + '</span><span style="position:relative;height:26px"><i style="position:absolute;left:0;right:0;top:12px;height:1px;background:#CBD5CE"></i><i style="position:absolute;left:' + a * 5 + '%;width:' + Math.abs(r[2] - r[1]) * 5 + '%;top:11px;height:4px;background:#A9CDB4"></i><i style="position:absolute;left:calc(' + r[1] * 5 + '% - 7px);top:6px;width:14px;height:14px;border-radius:50%;background:#C79A00;box-shadow:0 0 0 2px #fff"></i><i style="position:absolute;left:calc(' + r[2] * 5 + '% - 7px);top:6px;width:14px;height:14px;border-radius:50%;background:#15703A;box-shadow:0 0 0 2px #fff"></i></span><b>' + (g > 0 ? '+' : '') + fm(g) + '</b></div>'; }).join('') + '<div class="b-lg"><span><i style="background:#C79A00;border-radius:50%"></i>แรกรับ</span><span><i style="background:#15703A;border-radius:50%"></i>ล่าสุด</span></div>';
    },
    flow: function (m) {
      var sm = S.w === 'b-n', H = Math.max(200, 26 * Math.max(m.a.length, m.z.length) + 120), W = sm ? 392 : 520, X1 = sm ? 104 : 140, X2 = sm ? 246 : 360, gap = 14;
      var A = m.a.map(function (_, i) { return sum(m.e.filter(function (e) { return e[0] === i; }).map(function (e) { return e[2]; })); }), Z = m.z.map(function (_, i) { return sum(m.e.filter(function (e) { return e[1] === i; }).map(function (e) { return e[2]; })); });
      var T = sum(A), k = (H - gap * (Math.max(A.length, Z.length) - 1)) / T, ya = [], yz = [], y = 0, C = GC;
      A.forEach(function (v, i) { ya[i] = y; y += Math.max(v * k, 16) + gap; }); var hA = y; y = 0; Z.forEach(function (v, i) { yz[i] = y; y += Math.max(v * k, 16) + gap; }); var HH = Math.max(hA, y) - gap;
      var pa = ya.slice(), pz = yz.slice();
      var rib = m.e.map(function (e) { var h = Math.max(1.5, e[2] * k), a = pa[e[0]], z = pz[e[1]], c = (X1 + X2) / 2; pa[e[0]] += h; pz[e[1]] += h; return '<path class="rb" tabindex="0" d="M' + X1 + ' ' + a + 'C' + c + ' ' + a + ' ' + c + ' ' + z + ' ' + X2 + ' ' + z + 'V' + (z + h) + 'C' + c + ' ' + (z + h) + ' ' + c + ' ' + (a + h) + ' ' + X1 + ' ' + (a + h) + 'Z" fill="' + C[e[0] % 4] + '" fill-opacity=".34" ' + tipT(fm(e[2]) + ' ใบ', m.a[e[0]] + ' ไป ' + m.z[e[1]]) + '/>'; }).join('');
      var lab = function (list, ys, tot, x, anc, col) { return list.map(function (n, i) { var h = Math.max(tot[i] * k, 16); return '<rect x="' + (anc === 'end' ? X1 - 7 : X2) + '" y="' + ys[i] + '" width="7" height="' + h + '" rx="2" fill="' + (col ? C[i % 4] : '#4A5550') + '"/><text x="' + x + '" y="' + (ys[i] + h / 2 + 5) + '" text-anchor="' + anc + '" font-size="15" fill="#17201A">' + esc(n || 'ไม่ระบุ') + ' <tspan font-weight="700">' + fm(tot[i]) + '</tspan></text>'; }).join(''); };
      return '<svg class="b-flow" viewBox="0 -4 ' + W + ' ' + (HH + 8) + '" role="img" aria-label="ใบส่งต่อจากกลุ่มงานต้นทางไปปลายทาง">' + rib + lab(m.a, ya, A, X1 - 13, 'end', 1) + lab(m.z, yz, Z, X2 + 13, 'start', 0) + '</svg>';
    }
  };
  /** 12 สัปดาห์ล่าสุด (จันทร์เริ่ม) ให้ตรงกับที่ฐานข้อมูลนับ */
  function weeks() {
    var t = new Date(S.today + 'T00:00:00Z'), a = t.getTime() - ((t.getUTCDay() + 6) % 7 + 77) * 86400000, o = [], pm = -1;
    for (var i = 0; i < 12; i++) { var d = new Date(a + i * 7 * 86400000), m = d.getUTCMonth(), l = d.getUTCDate() + ' ' + MO[(m + 3) % 12]; o.push({ l: l, s: m !== pm ? l : String(d.getUTCDate()), mi: monthIndex(d) }); pm = m; }
    return o;
  }
  function monthIndex(d) { var t = new Date(S.today + 'T00:00:00Z'), y0 = t.getUTCMonth() >= 9 ? t.getUTCFullYear() : t.getUTCFullYear() - 1; return (d.getUTCFullYear() - y0) * 12 + d.getUTCMonth() - 9; }
  function empty(m) {
    if (m.ty === 'none') return true;
    if (m.ty === 'mon') return !sum(m.v);
    if (m.ty === 'week') return !m.ds.length;
    if (m.ty === 'tile') return !m.tl.length;
    if (m.ty === 'ring') return !m.tot;
    if (m.ty === 'flow') return !m.e.length;
    if (m.ty === 'bar' || m.ty === 'stack') return !m.rows.length || !sum(m.rows.map(function (r) { return Math.max.apply(null, r[1].map(Number)); }));
    if (m.ty === 'multi') return !sum(m.rows.map(function (r) { return sum(r[1]); }));
    return !m.rows.length;
  }
  function chart(m) {
    if (m.ty === 'none') return '';
    return '<h3>' + esc(m.t) + (m.snap && S.per ? '<small>ณ วันนี้</small>' : '') + '</h3>' + (empty(m) ? '<div class="b-none">' + (m.none || 'ยังไม่มีข้อมูล') + '</div>' : R[m.ty](m) + drill(m));
  }
  function drill(m) {
    if (!S.pick || !m.by) return '';
    var key = Object.keys(DIM).filter(function (k) { return DIM[k] === S.pick; })[0] || S.pick, a = m.by[key]; if (!a) return '';
    var rows = a.map(function (x) { return [x[0] === '-' ? 'ไม่ระบุชุมชน' : x[0] === '+' ? 'ชุมชนอื่นรวมกัน' : x[0], x[1]]; });
    return '<div class="b-dr"><h3>' + esc(S.pick) + ' <small>แยกตามชุมชน</small></h3>' + bars(rows, 'คน') + '</div>';
  }
  function table(m) {
    if (m.ty === 'none') return '';
    var rows = [], u = m.u ? ' ' + m.u : '';
    if (empty(m)) return '<h3>' + esc(m.t) + '</h3><div class="b-none">' + (m.none || 'ยังไม่มีข้อมูล') + '</div>';
    if (m.ty === 'mon') rows = m.v.map(function (v, i) { return [MO[i], fm(v) + u]; });
    else if (m.ty === 'flow') rows = m.e.map(function (e) { return [m.a[e[0]] + ' ไป ' + m.z[e[1]], fm(e[2]) + ' ใบ']; });
    else if (m.ty === 'multi') m.rows.forEach(function (r) { r[1].forEach(function (v, i) { rows.push([r[0] + ' ' + m.lab[i][0], fm(v)]); }); });
    else if (m.ty === 'dumb') rows = m.rows.map(function (r) { return [r[0], fm(r[1]) + ' เป็น ' + fm(r[2])]; });
    else if (m.ty === 'ring') { var a = val(m.a) || 0, b = val(m.b) || 0; rows = [[DIM.ok, fm(a) + ' คน'], [DIM.part, fm(b) + ' คน'], [DIM.none, fm(m.tot - a - b) + ' คน']]; }
    else if (m.ty === 'week') { var W = weeks(); W.forEach(function (w, i) { var t = m.ds.filter(function (d) { return d.w[i]; }); if (t.length) rows.push(['สัปดาห์ ' + w.l, t.map(function (d) { return d.n + ' ' + d.w[i]; }).join(' ')]); }); }
    else if (m.ty === 'tile') rows = m.tl.map(function (x) { return [x[0], x[1] === null ? 'ยังไม่สำรวจ' : 'HI ' + x[1] + ' ' + LV[x[2]][0]]; });
    else if (m.ty === 'goal') rows = m.rows.map(function (r) { var v = val(r.v), n = r.n && val(r.n), un = m.un === undefined ? '%' : m.un; return [r.l + (r.t !== null && r.t !== undefined ? ' (เป้า ' + fm(r.t) + un + ')' : ''), (v === null ? '–' : fm(v) + un) + (n ? ' (' + fm(n[0]) + '/' + fm(n[1]) + ')' : '')]; });
    else rows = m.rows.map(function (r) { return [r[0], fm(val(r[1])) + u]; });
    return '<h3>' + esc(m.t) + '</h3><div class="b-scroll"><table class="b-tb"><tbody>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  // ---------------------------------------------------------------------
  // หน้า
  // ---------------------------------------------------------------------
  var root, ready = false;
  function build() {
    if (ready) return; ready = true; root = $('view-board');
    root.innerHTML = '<div class="b-bar"><button type="button" class="b-back" data-back>' + ico(I.back, 20) + 'หน้าหลัก</button><div class="b-seg" id="b-per" role="group" aria-label="ช่วงเวลา"></div>' +
      '<div class="b-asof"><span id="b-asof"></span><button type="button" id="b-upd">นับใหม่</button></div><button type="button" class="b-gear" id="b-gear" aria-label="ตั้งค่ากระดาน" hidden>' + ico(I.gear, 21) + '</button><button type="button" class="b-btn p" id="b-show">' + ico(I.show) + 'นำเสนอ</button></div>' +
      '<div class="b-top"><div class="b-wrap"><div><div class="b-see" id="b-see"></div><div class="b-hive" id="b-hive"></div><p class="b-note" id="b-note"></p></div><article class="b-pane" id="b-pane" aria-live="polite"></article></div></div>' +
      '<div class="b-low" id="b-low"><div id="b-wkbox"><h2>งานบริการรายสัปดาห์</h2><p>จำนวนครั้งที่บันทึก กดชื่อกลุ่มเพื่อดูเฉพาะกลุ่ม</p><div class="b-lgb" id="b-wkl"></div><div id="b-wk"></div></div><div id="b-cmbox"><h2>เทียบรายชุมชน ข้ามทุกระบบ</h2><p>กดหัวตารางเพื่อเรียง สีเข้มคือควรดูก่อน</p><div class="b-scroll"><table class="b-cm" id="b-cm"></table></div><p class="b-cmf" id="b-cmf"></p></div></div>';
    var tip = document.createElement('div'); tip.className = 'b-tip'; tip.id = 'b-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
    root.addEventListener('click', click);
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(root); window.addEventListener('resize', size);
  }
  function size() {
    if (!root || root.hidden) return;
    var w = root.clientWidth, c = w <= 640 ? 'b-n' : w <= 1040 ? 'b-m' : ''; if (!w || S.w === c) return;
    root.classList.remove('b-n', 'b-m'); if (c) root.classList.add(c); S.w = c; if (S.order.length) { hive(); pane(); }
  }
  function skeleton() {
    $('b-asof').textContent = 'กำลังนับ'; $('b-see').innerHTML = ''; $('b-hive').innerHTML = [4, 5, 4, 5].map(function (n, i) { return '<div class="b-row ' + (i % 2 ? 'odd' : 'even') + '"><em></em><div>' + Array(n + 1).join('<span class="b-cell" style="opacity:.45"><span class="hx"></span></span>') + '</div></div>'; }).join('');
    $('b-pane').innerHTML = '<div class="b-sk" style="width:55%;height:26px"></div><div class="b-sk"></div><div class="b-sk" style="height:150px"></div><div class="b-sk" style="height:110px"></div>'; $('b-low').hidden = true;
  }
  function call(d) { d.token = P.token(); return P.api('board.get', d); }
  function load(force) {
    if (S.busy) return; S.busy = true;
    var u = $('b-upd'); u.disabled = true; u.textContent = 'กำลังนับ'; if (!S.data) skeleton();
    call({ force: !!force }).then(function (r) {
      S.busy = false; u.disabled = false; u.textContent = 'นับใหม่';
      if (!r || !r.ok) { if (r && r.code === 'unauthorized') return; fail(r); return; }
      S.data = r; S.today = r.today; S.at = Date.now(); S.pend = {}; S.k = monthIndex(new Date(r.today + 'T00:00:00Z'));
      if (S.per > S.k + 1) S.per = 0;
      (r.rows || []).forEach(put); (r.pending || []).forEach(function (a) { S.pend[a] = 1; }); all(); more((r.pending || []).slice(), !!force);
    });
  }
  /** ส่วนที่ต้องใช้โค้ดของระบบเอง: ขอทีละระบบ (หน้ากระดานแสดงก่อนแล้ว) */
  function more(list, force) {
    var a = list.shift(); if (!a) return;
    call({ js: [a], force: force }).then(function (r) { delete S.pend[a]; if (r && r.ok) (r.rows || []).forEach(put); all(); more(list, force); });
  }
  function fail(r) {
    var m = (r && r.code === 'unknown_action') ? 'กระดานภาพรวมยังไม่พร้อมใช้ (รอติดตั้งระบบหลังบ้านรุ่นใหม่)' : (r && r.message) || 'โหลดไม่สำเร็จ';
    if (S.data) { P.toast(m, 'err'); return; }
    $('b-hive').innerHTML = ''; $('b-show').hidden = true; $('b-per').hidden = true;
    $('b-asof').textContent = ''; $('b-pane').innerHTML = '<div class="b-none">' + esc(m) + '</div><div class="b-foot"><button class="b-btn p" type="button" data-again>ลองใหม่</button></div>';
  }
  function put(x) {
    var d = x.d || {}, c = null;
    if (x.d || x.js) { try { c = CELL[x.a](d, x.js || null); if (EXTRA[x.a]) Object.assign(c, EXTRA[x.a](d, x.js || null)); } catch (e) { console.error('board ' + x.a, e); c = null; } }
    S.rows[x.a] = x; S.cells[x.a] = c;
  }
  function all() {
    S.order = (S.data.apps || []).filter(function (a) { return SYS[a]; });
    if (S.data.arvLock) S.order.splice(S.order.indexOf('wbc') + 1 || 0, 0, 'arv');
    if (S.order.indexOf(S.cur) < 0) S.cur = S.order.filter(function (a) { return S.cells[a]; })[0] || S.order[0] || '';
    head(); hive(); pane(); week(); comm();
    $('b-per').hidden = false;
    $('b-gear').hidden = !S.data.isSuper; $('b-show').hidden = !S.order.some(function (a) { return S.cells[a]; });
    if (!S.order.length) { $('b-pane').innerHTML = '<div class="b-none">บัญชีนี้ยังไม่มีสิทธิ์เข้าระบบใด จึงยังไม่มีช่องให้แสดง ติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์</div>'; $('b-low').hidden = true; }
  }
  function head() {
    var per = ['ปีงบ ' + (Number(S.today.slice(0, 4)) + 543 + (Number(S.today.slice(5, 7)) >= 10 ? 1 : 0))].concat(MO.slice(0, S.k + 1));
    $('b-per').className = 'b-seg' + (per.length < 5 ? ' few' : ''); $('b-per').innerHTML = per.map(function (p, i) { return '<button type="button" data-per="' + i + '" aria-pressed="' + (i === S.per) + '">' + p + '</button>'; }).join('');
    var ts = S.order.map(function (a) { var x = S.rows[a]; return x && (x.at || x.jsAt) ? Date.parse(x.at || x.jsAt) : 0; }).filter(Boolean), t = ts.length ? new Date(Math.max.apply(null, ts)) : null;
    $('b-asof').innerHTML = t ? '<small style="font-size:inherit">ข้อมูล ณ </small>' + stamp(t) : '';
    var see = S.order.filter(function (a) { return S.cells[a] && S.cells[a].see; }).sort(function (a, b) { return SEE.indexOf(a) - SEE.indexOf(b); });
    $('b-see').innerHTML = see.length ? '<b>ควรดูตอนนี้</b>' + see.slice(0, 6).map(function (k) { return '<button type="button" data-k="' + k + '">' + ico(I.warn) + esc(S.cells[k].see.x) + '</button>'; }).join('') : '<b>ตอนนี้ไม่มีเรื่องที่ต้องรีบดู</b>';
  }
  var SEE = ['ic', 'lvs', 'cdc', 'cnr', 'imc', 'ref', 'mr2', 'ita', 'ltc', 'adp', 'arv', 'ncd'];
  function stamp(t) { var z = function (x) { return ('0' + x).slice(-2); }, n = new Date(), hm = z(t.getHours()) + ':' + z(t.getMinutes()) + ' น.'; return t.toDateString() === n.toDateString() ? 'วันนี้ ' + hm : z(t.getDate()) + '/' + z(t.getMonth() + 1) + '/' + (t.getFullYear() + 543) + ' ' + hm; }
  function cellHtml(a) {
    var s = SYS[a], c = S.cells[a], lock = a === 'arv' && S.data.arvLock, v = c ? val(c.V) : null, wait = S.pend[a] && (!c || c.wait);
    var mid = lock ? ico(I.lock, 30).replace('<svg', '<svg style="margin:3px 0"') + '<small>ตามสิทธิ์</small>' : wait ? '<b class="s">กำลังนับ</b>' : !c || (S.rows[a] && S.rows[a].jsErr && c.wait) ? '<b class="s">นับไม่ได้</b>' : '<b>' + (v === null ? '–' : fm(v) + c.u) + '</b><small>' + esc(c.c) + '</small>';
    return '<button class="b-cell" type="button" data-k="' + a + '" aria-pressed="' + (a === S.cur) + '" style="--p:' + (c && c.p ? Math.min(100, v || 0) : 0) + '%"><span class="hx"><span class="lv"></span></span><span class="tx"><span>' + s.n + '</span>' + mid + '</span>' + (c && c.see ? '<i aria-label="ควรดู ' + c.see.n + ' เรื่อง">' + (c.see.n > 999 ? '999+' : fm(c.see.n)) + '</i>' : '') + '</button>';
  }
  function hive() {
    var nr = S.w === 'b-n', rows = [];
    if (nr) { var o = S.order.slice(), w = S.order.length < 4 ? [2, 2] : [3, 2], i = 0; while (o.length) { rows.push({ c: o.splice(0, w[i % 2]) }); i++; } rows.forEach(function (r, n) { r.even = S.order.length >= 4 && n % 2 === 1; }); }
    else { GR.forEach(function (g, i) { var c = S.order.filter(function (a) { return SYS[a].g === i; }); if (c.length) rows.push({ g: g, c: c }); }); rows.forEach(function (r, n) { r.even = (rows[0].c.length >= (rows[1] ? rows[1].c.length : 0) ? n % 2 === 1 : n % 2 === 0); }); }
    $('b-hive').innerHTML = rows.map(function (r) { return '<div class="b-row ' + (r.even ? 'even' : 'odd') + '">' + (nr ? '' : '<em>' + r.g + '</em>') + '<div' + (nr && r.even ? ' style="margin-left:0"' : '') + '>' + r.c.map(cellHtml).join('') + '</div></div>'; }).join('');
    $('b-note').textContent = 'ระดับสีในช่องคือความคืบหน้า ช่องที่ไม่มีระดับสีคือจำนวนนับ เลขบนยอดช่องคือเรื่องที่ควรดู' + (S.data && !S.data.all ? ' แสดงเฉพาะระบบที่คุณมีสิทธิ์เข้าใช้' : '');
  }
  function cellsUpdate() {
    root.querySelectorAll('.b-cell[data-k]').forEach(function (b) { var a = b.dataset.k, c = S.cells[a]; b.setAttribute('aria-pressed', a === S.cur); if (!c || S.pend[a] && c.wait) return; var v = val(c.V), n = b.querySelector('.tx b'); b.style.setProperty('--p', (c.p ? Math.min(100, v || 0) : 0) + '%'); if (n && !n.classList.contains('s')) n.textContent = v === null ? '–' : fm(v) + c.u; });
  }
  function lockHtml() { return '<div class="b-lock">' + ico(I.lock, 54) + '<b>เห็นเฉพาะผู้ที่มีสิทธิ์เข้าระบบ ARV</b><p>ผู้ป่วยมีจำนวนน้อย ตัวเลขรวมก็อาจเดาตัวบุคคลได้</p></div>'; }
  function pane() {
    var a = S.cur, s = SYS[a], c = S.cells[a], x = S.rows[a] || {}, el = $('b-pane'); if (!s) return;
    var h = '<header><h2>' + esc(s.f) + '</h2><span>' + GR[s.g] + '</span></header>', rep = S.data.mine.indexOf(a) >= 0 && window[s.m] ? '<button class="b-btn p" type="button" data-rep>' + (s.rep ? 'เปิดรายงานของระบบนี้' : 'เปิดระบบนี้') + '</button>' : '';
    if (a === 'arv' && S.data.arvLock) { el.innerHTML = h + lockHtml(); return; }
    if (!c) { el.innerHTML = h + '<div class="b-none">' + (S.pend[a] ? 'กำลังนับ' : 'นับข้อมูลของระบบนี้ไม่สำเร็จ กด "นับใหม่" เพื่อลองอีกครั้ง') + '</div><div class="b-foot">' + rep + '</div>'; return; }
    var t = x.at || x.jsAt, half = c.wait && S.pend[a];
    el.innerHTML = h + '<p class="b-find">' + (half ? 'กำลังนับส่วนที่เหลือ' : c.find(c.V.length === 1 ? 0 : S.per)) + '</p>' + nums(c.xs) + (half ? '<div class="b-sk" style="height:120px"></div>' : S.tbl ? table(c.main) : chart(c.main)) + (S.tbl ? table(c.sub) : chart(c.sub)) + (c.add ? (S.tbl ? table(c.add) : chart(c.add)) : '') + names(c.list) + (c.more ? '<p class="b-find" style="margin:14px 0 0!important;font-size:15.5px">' + esc(c.more) + '</p>' : '') +
      '<div class="b-foot">' + rep + '<button class="b-btn" type="button" data-tbl aria-pressed="' + S.tbl + '">' + (S.tbl ? 'ดูเป็นกราฟ' : 'ดูเป็นตาราง') + '</button>' + (t ? '<small>นับเมื่อ ' + stamp(new Date(t)) + (c.jn && x.jsAt && Date.parse(t) - Date.parse(x.jsAt) > 36e5 ? '<br>' + c.jn + 'นับเมื่อ ' + stamp(new Date(x.jsAt)) : '') + '</small>' : '') + '</div>';
  }
  function wOf(a) { var x = S.rows[a] || {}; return (x.d && x.d.w) || (x.js && x.js.w) || null; }
  function week() {
    var W = weeks(), D = GR.map(function (g, i) { var o = W.map(function () { return 0; }), any = false; S.order.forEach(function (a) { var w = SYS[a].g === i ? wOf(a) : null; if (w) { any = true; w.forEach(function (n, k) { o[k] += Number(n) || 0; }); } }); return any ? o : null; });
    var has = D.map(function (d, i) { return d ? i : -1; }).filter(function (i) { return i >= 0; });
    $('b-low').hidden = !S.order.length; $('b-wkbox').hidden = !has.length; if (!has.length) return;
    if (S.wk >= 0 && has.indexOf(S.wk) < 0) S.wk = -1;
    $('b-wkl').innerHTML = has.map(function (i) { return '<button type="button" data-g="' + i + '" aria-pressed="' + (S.wk < 0 || S.wk === i) + '"><i style="background:' + GC[i] + '"></i>' + GR[i] + '</button>'; }).join('');
    var idx = S.wk < 0 ? has : [S.wk], tot = W.map(function (_, w) { return sum(idx.map(function (i) { return D[i][w]; })); }), mx = Math.max.apply(null, [1].concat(tot));
    $('b-wk').innerHTML = '<div class="b-cols b-wkc">' + W.map(function (w, x) { return '<button type="button" tabindex="-1" style="opacity:' + (S.per && w.mi !== S.per - 1 ? .35 : 1) + '" aria-label="สัปดาห์ ' + w.l + ' ' + tot[x] + ' ครั้ง" ' + tipT(fm(tot[x]) + ' ครั้ง', 'สัปดาห์ ' + w.l + ' ' + idx.map(function (i) { return GR[i] + ' ' + fm(D[i][x]); }).join(' ')) + '><em>' + (tot[x] === mx || x === 11 ? fm(tot[x]) : '') + '</em><span class="s" style="height:' + (tot[x] * 88 / mx) + '%">' + idx.map(function (i) { return D[i][x] ? '<i style="flex:' + D[i][x] + ' 1 0;background:' + GC[i] + '"></i>' : ''; }).join('') + '</span></button>'; }).join('') + '</div><div class="b-xs">' + W.map(function (w) { return '<span>' + w.s + '</span>'; }).join('') + '</div>';
  }
  function comm() {
    var r = function (a) { return S.order.indexOf(a) >= 0 ? S.rows[a] : null; }, cols = [], M = {}, miss = [];
    var add = function (a, h, src, f, inv, unit, name) { var x = r(a), o = x && src(x); if (!o) return; cols.push({ h: h, inv: inv, u: unit || '' }); var i = cols.length - 1; Object.keys(o).forEach(function (n) { if (n === '') return; var v = f(o[n]); if (v === null) return; (M[n] = M[n] || [])[i] = v; }); if (o[''] && o[''][0]) miss.push(name + ' ' + fm(o[''][0]) + ' คน'); };
    add('eld', 'ผู้สูงอายุ ประเมินครบ', function (x) { return x.d && x.d.cm; }, function (v) { return pct(v[1], v[0]); }, true, '%', 'ผู้สูงอายุ');
    add('lvs', 'ลูกน้ำ ค่า HI', function (x) { if (!x.d || !x.d.tl) return null; var o = {}; x.d.tl.forEach(function (t) { if (t[1] !== null) o[t[0]] = t[1]; }); return o; }, function (v) { return v; }, false, '', 'ลูกน้ำ');
    add('cnr', 'กลุ่มเสี่ยง (คน)', function (x) { return x.js && x.js.cm; }, function (v) { return v[1]; }, false, '', 'กลุ่มเสี่ยง');
    add('ltc', 'เยี่ยมบ้าน (คน)', function (x) { return x.d && x.d.cm; }, function (v) { return v[0]; }, false, '', 'เยี่ยมบ้าน');
    add('cdc', 'โรคติดต่อ (ราย)', function (x) { return x.d && x.d.cm; }, function (v) { return v[0]; }, false, '', 'โรคติดต่อ');
    var names = Object.keys(M); $('b-cmbox').hidden = cols.length < 2 || !names.length; $('b-low').style.gridTemplateColumns = $('b-cmbox').hidden || $('b-wkbox').hidden ? 'minmax(0,1fr)' : ''; if ($('b-cmbox').hidden) return;
    if (S.srt > cols.length) S.srt = 1;
    var rk = cols.map(function (c, i) { var v = names.map(function (n) { return M[n][i]; }).filter(function (x) { return x !== undefined; }), a = Math.min.apply(null, v), b = Math.max.apply(null, v); return function (x) { return (c.inv ? b - x : x - a) / (b - a || 1); }; });
    names.sort(function (a, b) { if (!S.srt) return a.localeCompare(b, 'th'); var i = S.srt - 1, x = M[a][i], y = M[b][i]; if (x === undefined || y === undefined) return (x === undefined) - (y === undefined) || a.localeCompare(b, 'th'); return (cols[i].inv ? x - y : y - x) || a.localeCompare(b, 'th'); });
    var show = S.all ? names : names.slice(0, 12), mix = function (t) { t = t * .82; return 'rgb(' + [194, 86, 15].map(function (c) { return Math.round(255 + (c - 255) * t); }).join(',') + ')'; };
    $('b-cm').style.minWidth = (150 + cols.length * 84) + 'px';
    $('b-cm').innerHTML = '<thead><tr>' + ['ชุมชน'].concat(cols.map(function (c) { return c.h; })).map(function (h, i) { return '<th scope="col" ' + (S.srt === i ? 'aria-sort="' + (!i || cols[i - 1].inv ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-sort="' + i + '">' + h + '</button></th>'; }).join('') + '</tr></thead><tbody>' + show.map(function (n) { return '<tr><td><b>' + esc(n) + '</b></td>' + cols.map(function (c, i) { var v = M[n][i]; if (v === undefined) return '<td class="x">–</td>'; var t = rk[i](v); return '<td style="background:' + mix(t) + '" ' + tipT(fm(v) + c.u, n + ' ' + c.h) + '>' + fm(v) + c.u + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
    $('b-cmf').innerHTML = (names.length > 12 ? '<button type="button" class="b-btn" data-all style="margin:0 10px 8px 0">' + (S.all ? 'แสดง 12 ชุมชนแรก' : 'ดูทั้งหมด ' + names.length + ' ชุมชน') + '</button>' : '') + (miss.length ? 'ยังไม่อยู่ในตาราง เพราะไม่ระบุชุมชน หรือชื่อไม่ตรงทะเบียนชุมชน: ' + esc(miss.join(' ')) : '');
  }
  // ---------- โหมดนำเสนอ ----------
  var pr = null, pi = 0, tm = 0;
  function deck() { return S.order.filter(function (a) { return S.cells[a] && !(a === 'arv' && S.data.arvLock) && !S.cells[a].wait; }); }
  function slide() {
    var L = deck(), a = L[pi], c = S.cells[a], kp = S.pick, kt = S.tbl, kw = S.w; S.pick = null; S.tbl = false; S.w = innerWidth <= 640 ? 'b-n' : '';
    var v = val(c.V);
    pr.innerHTML = '<div class="in"><div><h2 class="h">' + esc(SYS[a].f) + '</h2><p class="big">' + (v === null ? '–' : fm(v) + c.u) + '</p><p class="cap">' + c.find(c.V.length === 1 ? 0 : S.per) + '</p></div><div class="b-pane">' + chart(c.main) + (c.main.ty === 'tile' || c.main.ty === 'week' ? '' : chart(c.sub)) + '</div></div><nav><button type="button" data-p="-1" aria-label="ก่อนหน้า">‹</button><span>' + (pi + 1) + ' / ' + L.length + '</span><button type="button" data-p="1" aria-label="ถัดไป">›</button><button type="button" data-auto>' + (tm ? 'หยุด' : 'เล่นเอง') + '</button><button type="button" data-x>ปิด</button></nav>';
    S.pick = kp; S.tbl = kt; S.w = kw;
  }
  function go(d) { var n = deck().length; pi = (pi + d + n) % n; slide(); }
  function auto(x) { clearInterval(tm); tm = x ? setInterval(function () { go(1); }, 7000) : 0; }
  function openPres() {
    if (!pr) { pr = document.createElement('div'); pr.className = 'b-pres'; pr.hidden = true; pr.setAttribute('role', 'dialog'); pr.setAttribute('aria-label', 'โหมดนำเสนอ'); document.body.appendChild(pr); pr.addEventListener('click', click); }
    pi = Math.max(0, deck().indexOf(S.cur)); pr.hidden = false; document.body.style.overflow = 'hidden'; slide();
    try { var f = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (f && f.catch) f.catch(function () {}); } catch (e) {}
    pr.querySelector('[data-p="1"]').focus();
  }
  function closePres() { auto(0); pr.hidden = true; document.body.style.overflow = ''; try { if (document.fullscreenElement) { var f = document.exitFullscreen(); if (f && f.catch) f.catch(function () {}); } } catch (e) {} $('b-show').focus(); }
  document.addEventListener('keydown', function (e) { if (!pr || pr.hidden) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { auto(0); go(1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { auto(0); go(-1); } else if (e.key === 'Escape') closePres(); });
  // ---------- กด ----------
  function click(e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset, inP = pr && !pr.hidden;
    if ('back' in d) { P.goHome(); return; }
    if ('again' in d) { load(false); return; }
    if (b.id === 'b-upd') { load(true); return; }
    if (b.id === 'b-show') { openPres(); return; }
    if (b.id === 'b-gear') { settings(); return; }
    if (d.k) { S.cur = d.k; S.pick = null; S.tbl = false; cellsUpdate(); pane(); if (S.w) scrollPane(); return; }
    if (d.per !== undefined) { S.per = Number(d.per) === S.per ? 0 : Number(d.per); S.pick = null; head(); cellsUpdate(); pane(); week(); if (inP) slide(); return; }
    if (d.pick && !inP) { S.pick = S.pick === d.pick ? null : d.pick; pane(); return; }
    if (d.say) { var p = d.say.split('|'), h = b.closest('.b-pane').querySelector('.b-say'); h.innerHTML = '<b>' + esc(p[0]) + '</b> ' + esc(p[1]); b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); return; }
    if ('rep' in d) { openSystem(S.cur); return; }
    if ('tbl' in d) { S.tbl = !S.tbl; S.pick = null; pane(); return; }
    if (d.g !== undefined) { S.wk = S.wk === Number(d.g) ? -1 : Number(d.g); week(); return; }
    if (d.sort !== undefined) { S.srt = Number(d.sort); comm(); return; }
    if ('all' in d) { S.all = !S.all; comm(); return; }
    if (d.p) { auto(0); go(Number(d.p)); return; }
    if ('auto' in d) { auto(!tm); slide(); return; }
    if ('x' in d) closePres();
  }
  function scrollPane() {
    var p = $('b-pane'), still = document.documentElement.classList.contains('gw7-still'), y = p.getBoundingClientRect().top;
    if (still) root.scrollTo({ top: root.scrollTop + y - root.getBoundingClientRect().top - 10, behavior: 'smooth' }); else window.scrollTo({ top: window.pageYOffset + y - 84, behavior: 'smooth' });
  }
  /** เปิดระบบที่หน้ารายงาน · กลับหน้าหลักจากระบบนั้น = กลับมาที่กระดาน */
  function openSystem(a) {
    var s = SYS[a], menu = ((P.profile() || {}).menus || []).filter(function (m) { return String(m.key).toLowerCase() === s.menu; })[0];
    if (!window[s.m]) { P.toast('โหลดหน้าไม่สำเร็จ กรุณารีเฟรช', 'err'); return; }
    var fr = document.querySelector('#' + s.view + ' iframe'), loaded = !!(fr && fr.getAttribute('src'));
    if (s.rep && s.ss && !loaded) { try { sessionStorage.setItem(s.ss, s.rep); } catch (e) {} }
    P.backTo('board'); window[s.m].open(menu);
    if (!s.rep || (s.ss && !loaded)) return;
    var n = 0, t = setInterval(function () {   // หน้าเดิมเปิดอยู่แล้ว หรือระบบที่ไม่จำหน้า: ไปเมนูรายงานให้ เมื่อหน้าพร้อมแล้ว
      var f = document.querySelector('#' + s.view + ' iframe'), w = null, b = null, go = null; n++;
      try { w = f && f.contentWindow; b = w && w.document.querySelector('[data-page="' + s.rep + '"],[data-view="' + s.rep + '"]'); } catch (e) {}
      if (n > 80) { clearInterval(t); return; }
      if (!w || $(s.view).hidden) return;
      var ready = b && b.getClientRects().length;
if (s.fn) { try { if (typeof w[s.fn] === 'function' && s.up(w)) go = function () { w[s.fn](s.rep); }; } catch (e) {} }
      else if (ready) go = function () { b.click(); };
      if (go) { clearInterval(t); setTimeout(go, 150); }
    }, 150);
  }
  // ---------- คำอธิบายเมื่อชี้ ----------
  function tipShow(t, x, y) { var e = $('b-tip'), p = t.dataset.tip.split('|'); e.textContent = ''; var b = document.createElement('b'); b.textContent = p[0]; e.append(b, p[1] || ''); e.classList.add('on'); var r = e.getBoundingClientRect(); e.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px'; e.style.top = (y - r.height - 14 < 4 ? y + 18 : y - r.height - 14) + 'px'; }
  function tipOff() { var e = $('b-tip'); if (e) e.classList.remove('on'); }
  document.addEventListener('pointermove', function (e) { if (!ready || e.pointerType === 'touch') return; var t = e.target.closest && e.target.closest('#view-board [data-tip], .b-pres [data-tip]'); if (t) tipShow(t, e.clientX, e.clientY); else tipOff(); });
  document.addEventListener('focusin', function (e) { if (!ready) return; var t = e.target.closest && e.target.closest('#view-board [data-tip], .b-pres [data-tip]'); if (t && t.matches(':focus-visible')) { var r = t.getBoundingClientRect(); tipShow(t, r.left + r.width / 2, r.top); } else tipOff(); });
  document.addEventListener('scroll', tipOff, { passive: true, capture: true });

  // ---------- ตั้งค่า (superadmin) ----------
  var dlg = null, F = null;
  var OLD = { ncd: 1, wbc: 1, eld: 1, imc: 1, adp: 1, scr: 1, cdc: 1, lvs: 1, cnr: 1, oss: 1, ref: 1, mr2: 1, ita: 1 };
  function settings() {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'b-dlg'; document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
        if (d.sw) { var i = F.off.indexOf(d.sw); if (i >= 0) F.off.splice(i, 1); else F.off.push(d.sw); b.setAttribute('aria-pressed', i >= 0); b.textContent = i >= 0 ? 'เปิดอยู่' : 'ปิดแล้ว'; }
        else if (d.rm) { F.all = F.all.filter(function (x) { return x.u !== d.rm; }); people(); }
        else if (d.add) { if (!F.all.some(function (x) { return x.u === d.add; })) F.all.push({ u: d.add, n: d.n }); people(); dlg.querySelector('.b-res').innerHTML = ''; dlg.querySelector('input').value = ''; }
        else if ('cancel' in d) dlg.close(); else if ('save' in d) save(b);
      });
      var tq = 0; dlg.addEventListener('input', function (e) { if (e.target.type !== 'search') return; clearTimeout(tq); var q = e.target.value.trim(); tq = setTimeout(function () { find(q); }, 350); });
      dlg.addEventListener('submit', function (e) { e.preventDefault(); });
    }
    F = { off: (S.data.off || []).slice(), all: (S.data.allNames || []).slice() };
    dlg.innerHTML = '<form><div class="hd"><h2>ตั้งค่ากระดานภาพรวม</h2></div><div class="bd"><h3>หน้าภาพรวมเดิมในแต่ละระบบ</h3><p>ปิดเมื่อตัวเลขบนกระดานตรงแล้ว เมนูภาพรวมของระบบนั้นจะหายไปและเปิดหน้าทำงานแทน เปิดกลับได้ทันที</p>' + (S.data.closable || []).filter(function (a) { return OLD[a]; }).map(function (a) { var off = F.off.indexOf(a) >= 0; return '<div class="b-sw"><span>' + esc(SYS[a].f) + '</span><button type="button" data-sw="' + a + '" aria-pressed="' + !off + '" aria-label="หน้าภาพรวมเดิมของ' + esc(SYS[a].f) + '">' + (off ? 'ปิดแล้ว' : 'เปิดอยู่') + '</button></div>'; }).join('') +
      '<h3>ผู้ที่เห็นทุกช่อง</h3><p>คนอื่นเห็นเฉพาะช่องของระบบที่ตัวเองเข้าได้ ช่อง ARV เห็นเฉพาะผู้ที่เข้าระบบ ARV ได้เท่านั้น</p><div class="b-ppl"></div><input type="search" placeholder="พิมพ์ชื่อเพื่อเพิ่ม" autocomplete="off" aria-label="ค้นหาผู้ใช้"><div class="b-res"></div></div><div class="ft"><button type="button" class="b-btn" data-cancel>ยกเลิก</button><button type="button" class="b-btn p" data-save style="background:#15703A;color:#fff">บันทึก</button></div></form>';
    people(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function people() { dlg.querySelector('.b-ppl').innerHTML = F.all.length ? F.all.map(function (x) { return '<span>' + esc(x.n) + '<button type="button" data-rm="' + esc(x.u) + '" aria-label="เอา ' + esc(x.n) + ' ออก">×</button></span>'; }).join('') : '<p>ยังไม่ได้เพิ่มใคร (superadmin เห็นทุกช่องอยู่แล้ว)</p>'; }
  function find(q) { var o = dlg.querySelector('.b-res'); if (q.length < 2) { o.innerHTML = ''; return; } P.api('board.people', { token: P.token(), q: q }).then(function (r) { if (!r || !r.ok) return; o.innerHTML = r.rows.length ? r.rows.map(function (x) { return '<button type="button" data-add="' + esc(x.u) + '" data-n="' + esc(x.n) + '">' + esc(x.n) + ' <small>' + esc(x.p) + '</small></button>'; }).join('') : '<p>ไม่พบชื่อนี้</p>'; }); }
  function save(b) { b.disabled = true; P.api('board.save', { token: P.token(), off: F.off, all: F.all.map(function (x) { return x.u; }) }).then(function (r) { b.disabled = false; if (!r || !r.ok) { P.toast((r && r.message) || 'บันทึกไม่สำเร็จ', 'err'); return; } S.data.off = r.off; S.data.allNames = r.allNames; dlg.close(); P.toast('บันทึกแล้ว ระบบที่เปิดค้างอยู่จะเปลี่ยนเมื่อเปิดใหม่', 'ok'); }); }

  // ---------- เปิดหน้า ----------
  function open(back) {
    build(); P.show('view-board'); P.setPage('board', 'กระดานภาพรวม'); bar(); S.w = null; size();
    if (!back) { try { history.pushState({ phc37View: 'board' }, ''); } catch (e) {} if (!document.documentElement.classList.contains('gw7-still')) window.scrollTo(0, 0); }
    if (!S.data || Date.now() - S.at > 5 * 60000) load(false); else if (S.w === null) all();
  }
  /** มือถือ: แถบบนแบบนิ่ง (ปุ่มกลับ + นำเสนอ) */
  var mq = window.matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 932px) and (max-height: 600px)');
  function bar() { if (!P.viewBar) return; P.viewBar('view-board', mq.matches ? { title: 'กระดานภาพรวม', back: function () { P.goHome(); }, backLabel: 'กลับหน้าหลัก', right: [] } : null); }
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { if (ready && !root.hidden) { bar(); size(); } });
  document.addEventListener('phc37:view', function (e) { if (e.detail !== 'view-board') { tipOff(); if (pr && !pr.hidden) closePres(); } if (e.detail === 'view-login') window.PHC37Board.clear(); });   // ออกจากระบบ = ไม่ค้างตัวเลขไว้ให้คนถัดไป
  window.PHC37Board = { open: open, clear: function () { S.data = null; S.rows = {}; S.cells = {}; S.order = []; } };
})();
