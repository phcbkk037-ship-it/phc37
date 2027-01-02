/* PHC37 PWA — board.js (PHC37-PWA-BOARD-2.0.0 · 1 ม.ค. 2570) : กระดานภาพรวม — ตัวเลขชุดเดียวกับหน้าของแต่ละระบบ
 * ผู้ใช้กำหนด 1 ม.ค.: (1) ใช้เฉพาะเลขที่มีอยู่จริงในระบบนั้น (2) จำนวนคนก่อนร้อยละ และบอกว่านับใคร ช่วงไหน
 *   (3) กดเลขไหน เปิดแถวนั้นในระบบ แล้วบอกว่าตรงกับกระดาน หรือมีข้อมูลใหม่ (4) ก่อนนำเสนอ นับใหม่และเทียบทุกระบบ เลขที่ไม่ตรงไม่ขึ้นจอ
 * เห็นเฉพาะช่องของระบบที่มีสิทธิ์ · ผู้ที่ได้รับสิทธิ์เห็นทุกช่อง · ARV เฉพาะผู้เข้าระบบ ARV ได้
 * CAT[ระบบ].it[รหัส] = { t ชื่อ, u หน่วย, w นับใคร ช่วงไหน, a ควรดู, go ที่อยู่ในระบบ } · ค่าเลขมาจาก Edge board.get (num) */
(function () {
  'use strict';
  var P = window.PHC37; if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fm = function (n) { return n === null || n === undefined || isNaN(n) ? '–' : Number(n).toLocaleString('th-TH', { maximumFractionDigits: 2 }); };
  var MO = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'], MOL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var GR = ['คลินิก', 'ดูแลต่อเนื่อง', 'ชุมชน', 'งานสนับสนุน'];
  var ico = function (d, s) { return '<svg width="' + (s || 19) + '" height="' + (s || 19) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = { show: '<path d="M3 4h18v12H3zM8 21l4-5 4 5"/>', warn: '<path d="M12 3L2 20h20zM12 10v4M12 17v.1"/>', lock: '<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2"/>', again: '<path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>', back: '<path d="M15 5l-7 7 7 7"/>', ref: '<path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/>' };

  /* ระบบ: n ชื่อสั้นในช่อง · f ชื่อเต็ม · g กลุ่ม · m ตัวเปิดหน้า · ss = ที่ระบบจำหน้าล่าสุด · fn = คำสั่งเปลี่ยนหน้า · up = พร้อมใช้หรือยัง */
  var SU = 'typeof S!=="undefined"&&!!S.user', ST = 'typeof state!=="undefined"&&!!(state.user&&(state.user.username||state.user.fullName||state.user.role))';
  var SYS = {
    ncd: { g: 0, n: 'NCDs', f: 'ระบบ NCDs', m: 'PHC37Ncd', menu: 'ncd_care_management', view: 'view-ncd', fn: 'go', up: 'typeof SESSION!=="undefined"&&!!SESSION', cur: 'currentView' },
    wbc: { g: 0, n: 'เด็กดี WBC', f: 'ระบบคลินิกสุขภาพเด็กดี (WBC)', m: 'PHC37Wbc', menu: 'opd_well_baby_clinic', view: 'view-wbc', ss: 'wbc1.page' },
    arv: { g: 0, n: 'ARV', f: 'ระบบ ARV', m: 'PHC37Arv', menu: 'opd_arv_treatment_followup', view: 'view-arv', ss: 'arv2.page', scope: 1 },
    vac: { g: 0, n: 'วัคซีน', f: 'ระบบวัคซีน (คลังและจอง)', m: 'PHC37Vac', menu: 'vaccine', view: 'view-vac', up: 'typeof BOOT!=="undefined"&&!!BOOT', cur: 'S.scr' },
    eld: { g: 1, n: 'ผู้สูงอายุ', f: 'ระบบผู้สูงอายุ', m: 'PHC37Eld', menu: 'elderly_care', view: 'view-eld', ss: 'eld1.page' },
    ltc: { g: 1, n: 'เยี่ยมบ้าน', f: 'ระบบดูแลสุขภาพที่บ้าน', m: 'PHC37Ltc', menu: 'ltc_hhc_palliativecare', view: 'view-ltc', fn: 'showPage', up: ST, cur: '""', scope: 1 },
    imc: { g: 1, n: 'IMC', f: 'ระบบ IMC กายภาพ', m: 'PHC37Imc', menu: 'imc_rehab', view: 'view-imc', ss: 'imc1.page' },
    adp: { g: 1, n: 'ผ้าอ้อม', f: 'ระบบผ้าอ้อม', m: 'PHC37Adp', menu: 'socialwork_adultdiapersupport', view: 'view-adp', ss: 'adp3.page' },
    scr: { g: 1, n: 'สังคมฯ', f: 'ระบบสังคมสงเคราะห์', m: 'PHC37Scr', menu: 'social_work_client_record', view: 'view-scr', ss: 'swcr3.page' },
    cdc: { g: 2, n: 'โรคติดต่อ', f: 'ระบบควบคุมโรคติดต่อ', m: 'PHC37Cdc', menu: 'disease_control', view: 'view-cdc', ss: 'cdc1.page' },
    lvs: { g: 2, n: 'ลูกน้ำยุงลาย', f: 'ระบบสำรวจลูกน้ำยุงลาย', m: 'PHC37Lvs', menu: 'larval_survey', view: 'view-lvs', ss: 'lvs1.page' },
    cnr: { g: 2, n: 'กลุ่มเสี่ยง', f: 'ระบบกลุ่มเสี่ยงโรคเรื้อรังในชุมชน', m: 'PHC37Cnr', menu: 'community_ncd_risk', view: 'view-cnr', ss: 'cnr1.page' },
    oss: { g: 2, n: 'อสส.', f: 'ระบบ อสส.', m: 'PHC37Oss', menu: 'oss_evaluation', view: 'view-oss', ss: 'oss2.page' },
    ref: { g: 3, n: 'ส่งต่อ', f: 'ระบบส่งต่อกลาง', m: 'PHC37Ref', menu: 'referral_center', view: 'view-ref', fn: 'setPage', up: ST, cur: '""', scope: 1 },
    ic: { g: 3, n: 'IC Watch', f: 'ระบบ IC Watch', m: 'PHC37Ic', menu: 'ic_surveillance', view: 'view-ic', ss: 'ic1.page', scope: 1 },
    mr2: { g: 3, n: 'พัสดุ', f: 'ระบบพัสดุ', m: 'PHC37Material', menu: 'material_requisition', view: 'view-material', ss: 'mr2.page', mgr: '!!(S.user.canApprove||S.user.canIssue)' },
    ita: { g: 3, n: 'คอมพิวเตอร์', f: 'ระบบครุภัณฑ์คอมพิวเตอร์และแจ้งซ่อม', m: 'PHC37ItAsset', menu: 'it_asset_repair', view: 'view-itasset', ss: 'ita1.page', mgr: '!!S.user.isManager' },
    svy: { g: 3, n: 'แบบสอบถาม', f: 'ระบบแบบสอบถามกลาง', m: 'PHC37Survey', menu: 'survey_center', view: 'view-svy', hash: 1, up: '!!window.SvyApp', scope: 1 }
  };
  var S = { data: null, rows: {}, order: [], cur: '', busy: false, at: 0, pend: {}, w: null, all: false, see: false, srt: 1, off: {}, fz: null, go: null };
  try { S.off = JSON.parse(localStorage.getItem('phc37.board.off') || '{"arv":1}') || {}; } catch (e) { S.off = { arv: 1 }; }   // ระบบที่ไม่นำเสนอ (จำเฉพาะเครื่องนี้) · ARV ไม่ขึ้นจอจนกว่าจะเลือกเอง

  // ---------------------------------------------------------------------
  // ตัวเลขที่ใช้ และที่อยู่ในระบบ
  //   go: p หน้า · l ข้อความของเลขนั้นในหน้า · click กดเพื่อกรองรายชื่อ · js คำสั่งเดิมของหน้า (เลือกแท็บ/ล้างตัวกรอง) · pre กดข้อความนี้ก่อน
  //       row รหัสข้อในตาราง + td ช่อง · sel ตัวเลือก CSS · rx รูปแบบเลข · rows นับแถว · z ไม่มีแท็บ = 0 · cap หน้านั้นแสดงได้สูงสุดเท่านี้
  // ---------------------------------------------------------------------
  function today() { return new Date((S.today || new Date().toISOString().slice(0, 10)) + 'T00:00:00Z'); }
  function dTh(d) { return d.getUTCDate() + ' ' + MO[d.getUTCMonth()] + ' ' + (d.getUTCFullYear() + 543); }
  function fyNo() { var d = today(); return d.getUTCFullYear() + 543 + (d.getUTCMonth() >= 9 ? 1 : 0); }
  function FY() { return 'ปีงบ ' + fyNo() + ' ถึง ' + dTh(today()); }
  function mLabel(k, long) { var y = Number(k.slice(0, 4)), m = Number(k.slice(5, 7)) - 1; return long ? MOL[m] + ' ' + (y + 543) : MO[m] + ' ' + String(y + 543).slice(-2); }
  function fyMonth(i) { var y = fyNo() - 544 + (i > 2 ? 1 : 0), m = (9 + i) % 12; return y + '-' + ('0' + (m + 1)).slice(-2); }
  var NOW = 'ตอนนี้', DMA = function () { return 'ผู้ป่วยเบาหวาน (DM + DM-HT) ' + FY(); };
  var ncdRow = function (c) { return { p: 'reports', row: c, td: 6, js: "if(typeof reportTab!=='undefined'&&reportTab!=='official'){var b=[].find.call(document.querySelectorAll('.report-tabs button'),function(x){return /แบบกอง/.test(x.textContent)});b&&b.click()}" }; };
  var EF = "S.ff.g='';S.ff.c='';S.ff.q='';", BF = "S.bf.c='';S.bf.q='';S.bf.adl='';", ADL = function (k) { return "if(!S.board)throw 0;S.bf.c='';S.bf.q='';S.boardTab='" + k + "';drawBoardShell()"; }, LT0 = "if(val('casePotential')||val('caseHHC')||val('caseCommunity')||state.caseDue||state.caseTag||val('caseStatusFilter')!=='open'){state.caseTag='';clearCaseFilters()}";
  var ltcDep = function (x) { return { p: 'cases', l: 'ทั้งหมด', js: "state.caseDue='';state.caseTag='';setVal('caseCommunity','');setVal('caseHHC','');setVal('casePotential','" + x + "');setVal('caseStatusFilter','open');loadCasesBrowse(0)" }; };
  var FC = function (st) { return "if(S.ff.status!=='" + st + "'||S.ff.disease||S.ff.pick){S.ff.status='" + st + "';S.ff.disease='';S.ff.pick='';renderFoci()}"; };
  var lvRow = function (td) { return function (x) { return { p: 'reports', pre: 'สรุปรายเดือน', row: mLabel((x.lst || {}).mk || '2000-01', 1), td: td }; }; };
  var assess = function (u, sys) {
    var fu = sys === 'eld' ? 'คน' : 'เรื่อง';
    return { ok: { t: 'ประเมินครบแล้ว', u: u, pc: 1, w: function () { return (sys === 'eld' ? 'ผู้สูงอายุ' : 'อสส.') + 'ในทะเบียน ' + FY(); }, go: { p: 'board', l: 'ครบแล้ว', js: BF, click: 1 } },
      part: { t: 'ประเมินยังไม่ครบ', u: u, w: FY, go: { p: 'board', l: 'ยังไม่ครบ', js: BF, click: 1 } }, none: { t: 'ยังไม่ประเมิน', u: u, w: FY, go: { p: 'board', l: 'ยังไม่ประเมิน', js: BF, click: 1 } },
      fu: { t: 'รอติดตาม', u: fu, w: function () { return sys === 'eld' ? 'คนที่ยังมีเรื่องค้าง ตอนนี้' : '1 คนมีได้หลายเรื่อง ตอนนี้'; }, go: { p: 'follow', l: 'รอติดตาม', js: sys === 'eld' ? EF + "if(S.follow)drawFollowShell()" : "S.ff.c='';S.ff.q=''", click: 1 } },
      urg: { t: 'รอติดตาม เร่งด่วน', u: fu, a: 1, w: NOW, go: { p: 'follow', l: 'เร่งด่วน', js: sys === 'eld' ? EF + "if(S.follow)drawFollowShell()" : "S.ff.c='';S.ff.q=''", click: 1 } } };
  };
  var CAT = {
    ncd: { main: 'do', mt: 'ต้องทำตอนนี้', r: ['do', 's958', 's97', 's911', 's912'], dp: 2, ab: function (n) { return n.dm ? 'ผู้ป่วยในทะเบียน ' + fm(n.dm[0] + n.dmht[0] + n.ht[0]) + ' คน: DM ' + fm(n.dm[0]) + ', DM-HT ' + fm(n.dmht[0]) + ', HT ' + fm(n.ht[0]) : ''; },
      it: { 'do': { t: 'ผู้ป่วยที่ต้องทำตอนนี้', u: 'คน', a: 1, w: 'ขาดนัด คุมความดันหรือน้ำตาลไม่ได้ น้ำตาลต่ำ หรือถึงกำหนดติดตาม', go: { p: 'followup', l: 'ต้องทำตอนนี้' } },
        s958: { t: 'ควบคุมน้ำตาลได้', u: 'คน', pc: 1, w: DMA, x: 'ข้อ 9.5.8', go: ncdRow('9.5.8') }, s97: { t: 'ตรวจไตครบ 3 ตัว', u: 'คน', pc: 1, w: DMA, x: 'ข้อ 9.7', go: ncdRow('9.7') }, s971: { t: 'ตรวจ Creatinine', u: 'คน', pc: 1, w: DMA, x: 'ข้อ 9.7.1', go: ncdRow('9.7.1') },
        s972: { t: 'ตรวจ MAU', u: 'คน', pc: 1, w: DMA, x: 'ข้อ 9.7.2', go: ncdRow('9.7.2') }, s973: { t: 'ตรวจ eGFR', u: 'คน', pc: 1, w: DMA, x: 'ข้อ 9.7.3', go: ncdRow('9.7.3') }, s911: { t: 'ตรวจตา', u: 'คน', pc: 1, w: DMA, x: 'ข้อ 9.11', go: ncdRow('9.11') }, s912: { t: 'ตรวจเท้า', u: 'คน', pc: 1, w: DMA, x: 'ข้อ 9.12', go: ncdRow('9.12') } },
      ch: function (n) { return n.s971 ? { t: 'ตรวจไต แยกทีละตัว (คน จาก ' + fm(n.s97[1]) + ')', ty: 'bar', i: ['s971', 's973', 's972', 's97'], mx: n.s97[1] } : null; } },
    wbc: { main: 'kid', mt: 'เด็กมารับบริการ', r: ['kid', 'vis', 'mis', 'fv'], ab: function () { return 'รายงานข้อ 2.1 และรายการที่ต้องติดตาม'; }, jn: 'ข้อ 2.1 และวัคซีนค้าง ',
      it: { kid: { t: 'เด็กที่มารับบริการ', u: 'คน', x: 'ข้อ 2.1', w: function () { return 'แรกเกิดถึงต่ำกว่า 6 ปี นับคนละครั้งเดียว ' + FY(); }, go: { p: 'reports', row: '2.1', td: 3 } }, vis: { t: 'ครั้งที่มารับบริการ', u: 'ครั้ง', x: 'ข้อ 2.1', w: function () { return 'นับทุกครั้งที่มา ' + FY(); }, go: { p: 'reports', row: '2.1', td: 4 } },
        mis: { t: 'เด็กผิดนัด', u: 'นัด', a: 1, w: 'นัดที่เลยวันแล้วยังไม่จัดการ', go: { p: 'follow', l: 'ผิดนัด', click: 1 } }, fv: { t: 'วัคซีนค้าง ไม่มีนัด', u: 'คน', w: 'เด็กในทะเบียน ตอนนี้', go: { p: 'follow', l: 'วัคซีนค้าง (ไม่มีนัด)', click: 1 } },
        ane: { t: 'ซีด รอเจาะซ้ำ', u: 'คน', w: NOW, go: { p: 'follow', l: 'ซีด รอเจาะซ้ำ', click: 1 } }, dev: { t: 'พัฒนาการ', u: 'คน', w: NOW, go: { p: 'follow', l: 'พัฒนาการ', click: 1 } }, nut: { t: 'โภชนาการ', u: 'คน', w: NOW, go: { p: 'follow', l: 'โภชนาการ', click: 1 } } },
      ch: function () { return { t: 'เรื่องที่ต้องติดตาม', ty: 'bar', i: ['mis', 'dev', 'fv', 'nut', 'ane'] }; } },
    arv: { main: 'reg', mt: 'คนในทะเบียน', r: ['reg', 'mis', 'd7', 'lab'], ab: function () { return 'ผู้ป่วยมีจำนวนน้อย ระวังการเปิดเผยตัวเลข'; },
      it: { reg: { t: 'ผู้ป่วยในทะเบียน', u: 'คน', w: NOW, go: { p: 'dashboard', l: 'ผู้ป่วยในทะเบียน' } }, mis: { t: 'ขาดนัด / ต้องติดตาม', u: 'นัด', a: 1, w: 'นัดที่ขาด หรือเลยวันแล้วยังไม่ตรวจ', go: { p: 'dashboard', l: 'ขาดนัด / ต้องติดตาม' } }, d7: { t: 'นัด 7 วันข้างหน้า', u: 'นัด', w: 'ไม่รวมวันนี้', go: { p: 'dashboard', l: 'นัด 7 วันข้างหน้า' } }, lab: { t: 'Lab รอผล', u: 'รายการ', w: NOW, go: { p: 'dashboard', l: 'Lab รอผล' } } } },
    vac: { main: 'all', mt: 'ขวดคงเหลือ', r: ['all', 'low', 'exp', 'bk'], ab: function () { return 'คลังวัคซีน และการจองที่เปิดอยู่'; },
      it: { all: { t: 'คงเหลือรวม', u: 'ขวด', w: 'ทุกวัคซีนในคลัง ตอนนี้', go: { p: 's1', l: 'คงเหลือรวม (ขวด)' } }, low: { t: 'วัคซีนต่ำกว่าขั้นต่ำ', u: 'ชนิด', a: 1, w: 'ไม่นับ Lot หมดอายุ ตอนนี้', go: { p: 's1', sel: '.warn', rx: 'ต่ำกว่าขั้นต่ำ[^:]*:\\s*(.+)$', sp: ' · ', z: 1 } },
        exp: { t: 'วัคซีนใกล้หมดอายุ', u: 'Lot', w: 'ภายในกำหนดที่ตั้งไว้ในระบบ (ปกติ 90 วัน)', go: { p: 's1', l: 'ใกล้หมดอายุ', rx: 'ใกล้หมดอายุ[^\\d]*\\d+ วัน\\)?\\s*([\\d,]+)' } }, bk: { t: 'จองรอฉีด ทุกแคมเปญ', u: 'คน', w: NOW, go: { p: 's1', l: 'จองรอฉีด (ทุกแคมเปญ)' } } },
      ch: function (n, l) { return l.low && l.low.length ? { t: 'ที่ต่ำกว่าขั้นต่ำ (ขวด จากขั้นต่ำ)', ty: 'bar', rows: l.low.slice(0, 8).map(function (x) { return [x[0].replace(/^วัคซีนป้องกันโรค/, ''), x[1], 'low', x[2]]; }) } : null; } },
    eld: { main: 'ok', mt: 'ประเมินครบ', r: ['ok', 'part', 'none', 'fu', 'urg'], ab: function (n) { return 'ผู้สูงอายุที่ต้องประเมินปีงบนี้ ' + fm(n.all[0]) + ' คน'; },
      it: Object.assign(assess('คน', 'eld'), { soc: { t: 'ติดสังคม', u: 'คน', go: { p: 'board', l: 'ติดสังคม', js: ADL('SOCIAL'), m: '#bList' } }, hom: { t: 'ติดบ้าน', u: 'คน', go: { p: 'board', l: 'ติดบ้าน', js: ADL('HOMEBOUND'), m: '#bList' } }, bed: { t: 'ติดเตียง', u: 'คน', go: { p: 'board', l: 'ติดเตียง', js: ADL('BEDBOUND'), m: '#bList' } } }),
      ch: function (n) { return { t: 'กลุ่มตามการช่วยเหลือตัวเอง', ty: 'stack', i: ['soc', 'hom', 'bed'], c: ['#15703A', '#C79A00', '#C93A33'], nt: n.na && n.na[0] ? 'ยังไม่มีผล ' + fm(n.na[0]) + ' คน' : '' }; } },
    ltc: { main: 'all', mt: 'คนที่ดูแล', r: ['all', 'noa', 'late', 'q'], ab: function (n) { return 'ผู้รับบริการที่กำลังดูแล ' + fm(n.all[0]) + ' คน'; },
      it: { all: { t: 'ผู้รับบริการทั้งหมด', u: 'คน', w: 'กำลังดูแล ตอนนี้', go: { p: 'cases', l: 'ทั้งหมด', js: LT0 } }, noa: { t: 'ยังไม่มีนัด', u: 'คน', a: 1, w: 'กำลังดูแล แต่ยังไม่นัดครั้งถัดไป', go: { p: 'cases', l: 'ยังไม่มีนัด', js: LT0, click: 1 } }, late: { t: 'เลยนัด', u: 'คน', w: 'กำลังดูแล ตอนนี้', go: { p: 'cases', l: 'เลยนัด', js: LT0, click: 1 } },
        q: { t: 'กลุ่มคุณภาพ', u: 'คน', w: 'กลุ่มเยี่ยมบ้านคุณภาพ ตอนนี้', go: { p: 'cases', l: 'คุณภาพ', js: LT0 } }, soc: { t: 'ติดสังคม', u: 'คน', go: ltcDep('ติดสังคม') }, hom: { t: 'ติดบ้าน', u: 'คน', go: ltcDep('ติดบ้าน') }, bed: { t: 'ติดเตียง', u: 'คน', go: ltcDep('ติดเตียง') } },
      ch: function (n) { return { t: 'กลุ่มศักยภาพ', ty: 'stack', i: ['soc', 'hom', 'bed'], c: ['#15703A', '#C79A00', '#C93A33'], nt: n.na && n.na[0] ? 'ยังไม่จำแนก ' + fm(n.na[0]) + ' คน' : '' }; } },
    imc: { main: 'now', mt: 'อยู่ในการดูแล', r: ['now', 'in', 'out', 'na'], ab: function () { return 'ผู้ป่วยระยะกลาง ปีงบ ' + fyNo(); },
      it: { now: { t: 'อยู่ในการดูแล', u: 'ราย', w: NOW, go: { p: 'reports', l: 'อยู่ในการดูแล ณ', rx: 'ณ [\\d/]+\\s+([\\d,]+)' } }, 'in': { t: 'รับเข้าโปรแกรม', u: 'ราย', w: FY, go: { p: 'reports', l: 'รับเข้าโปรแกรม' } }, out: { t: 'ปิดการดูแลแล้ว', u: 'ราย', w: FY, go: { p: 'reports', l: 'ปิดการดูแล' } }, na: { t: 'ยังไม่ประเมินแรกรับ', u: 'ราย', a: 1, w: NOW, go: { p: 'follow', l: 'ยังไม่ประเมินแรกรับ', click: 1, z: 1 } } } },
    adp: { main: 'rc', mt: 'ได้รับแล้ว', r: ['rc', 'ppl', 'owe', 'rs'], ab: function (n) { return 'ผู้รับในปีงบ ' + fyNo() + ' กลุ่ม A ' + fm(n.pa[0]) + ' คน กลุ่ม B ' + fm(n.pb[0]) + ' คน'; },
      it: { rc: { t: 'แจกจริง จากที่มีสิทธิ์', u: 'ครั้ง', pc: 1, w: function () { return 'ทุกรอบที่แจกแล้ว ' + FY(); }, go: { p: 'reports', l: 'ความครอบคลุม', rx: 'แจกจริง\\s*([\\d,]+)' } }, ppl: { t: 'ผู้รับในปีงบ', u: 'คน', w: FY, go: { p: 'reports', l: 'ผู้รับในปีงบ' } }, owe: { t: 'ค้างรับคงเหลือ', u: 'ครั้ง', w: NOW, go: { p: 'reports', l: 'ค้างรับคงเหลือ' } }, rs: { t: 'รายชื่อสำรอง', u: 'คน', w: 'ยังไม่เข้ากลุ่ม ตอนนี้', go: { p: 'reserve', l: 'รายชื่อสำรอง' } } },
      ch: function (n, l) { return mon(l.mon, 'จำนวนครั้งที่แจกรายเดือน', function (k) { return { p: 'reports', l: mLabel(k) }; }); } },
    scr: { main: 'v', mt: 'ครั้งบริการ', r: ['v', 'ppl', 'nw', 'od'], ab: function () { return 'ผู้ใช้บริการสังคมสงเคราะห์ ปีงบ ' + fyNo(); },
      it: { v: { t: 'การให้บริการ', u: 'ครั้ง', w: FY, go: { p: 'report', l: 'การให้บริการ' } }, ppl: { t: 'ผู้ใช้บริการ', u: 'คน', w: function () { return 'นับคนไม่ซ้ำ ' + FY(); }, go: { p: 'report', l: 'ผู้ใช้บริการ' } }, nw: { t: 'Case ใหม่', u: 'ราย', w: FY, go: { p: 'report', l: 'Case ใหม่' } }, od: { t: 'Case เดิม', u: 'ราย', w: FY, go: { p: 'report', l: 'Case เดิม' } } },
      ch: function (n, l) { var a = (l.act || []).concat(l.res || []).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 7); return a.length ? { t: 'กิจกรรมและทรัพยากรที่ช่วยเหลือ (1 ครั้งเลือกได้หลายข้อ)', ty: 'bar', rows: a.map(function (x) { return [x[0], x[1], { p: 'report', l: x[0] }]; }) } : null; } },
    cdc: { main: 'n', mt: 'ผู้ป่วยปีงบนี้', r: ['n', 'open', 'due', 'cl'], ab: function (n, l) { return 'นับตามวันพบหรือรับแจ้ง' + (l.ds && l.ds.length ? ': ' + l.ds.map(function (x) { return x[0] + ' ' + fm(x[1]); }).join(', ') : ''); },
      it: { n: { t: 'ผู้ป่วยโรคติดต่อ', u: 'ราย', w: FY, go: { p: 'reports', sel: '.page-head p', rx: 'ผู้ป่วย\\s*([\\d,]+)\\s*ราย' } }, open: { t: 'จุดระบาดที่ยังไม่ปิด', u: 'จุด', w: NOW, go: { p: 'foci', sel: '.page-head p', rx: '([\\d,]+)\\s*จุด', js: FC('open') } }, due: { t: 'จุดระบาดรอปิด', u: 'จุด', a: 1, w: 'ครบกำหนดเฝ้าระวังแล้ว', go: { p: 'foci', l: 'รอปิด', js: FC('open'), click: 1, z: 1 } }, cl: { t: 'จุดระบาดปิดแล้ว', u: 'จุด', w: 'ทุกปีงบ', go: { p: 'foci', sel: '.page-head p', rx: '([\\d,]+)\\s*จุด', js: FC('closed') } } },
      ch: function (n, l) { return mon(l.mon, 'ผู้ป่วยรายเดือน (ราย)', function (k, i) { return { p: 'reports', pre: 'R2 สรุปรายเดือน', col: i + 1 }; }); } },
    lvs: { main: 'c', mt: 'ชุมชนที่สำรวจ', r: ['c', 'sh', 'hi', 'ci', 'wt'], ab: function (n, l) { return l.mk ? 'เดือนล่าสุดที่มีผลสำรวจ: ' + mLabel(l.mk, 1) : 'ปีงบนี้ยังไม่มีผลสำรวจ'; },
      it: { c: { t: 'ชุมชนที่สำรวจ', u: 'ชุมชน', w: function (n, l) { return l.mk ? 'เดือน' + mLabel(l.mk, 1) : ''; }, go: lvRow(1) }, sh: { t: 'แบบสำรวจ', u: 'แผ่น', w: function (n, l) { return l.mk ? 'รับรองแล้ว เดือน' + mLabel(l.mk, 1) : ''; }, go: lvRow(2) },
        hi: { t: 'ค่า HI', u: '', w: function (n, l) { return n.u && n.u[1] ? 'พบลูกน้ำ ' + fm(n.u[0]) + ' จาก ' + fm(n.u[1]) + ' หลัง ' + mLabel(l.mk, 1) : ''; }, go: lvRow(7) }, ci: { t: 'ค่า CI', u: '', w: function (n, l) { return n.k && n.k[1] ? 'พบลูกน้ำ ' + fm(n.k[0]) + ' จาก ' + fm(n.k[1]) + ' ภาชนะ ' + mLabel(l.mk, 1) : ''; }, go: lvRow(8) }, wt: { t: 'แบบสำรวจรอรับรอง', u: 'แผ่น', a: 1, w: NOW, go: { p: 'review', l: 'รอรับรอง' } } },
      ch: function (n, l) { var a = (l.hi || []).slice(-6); return a.length > 1 ? { t: 'ค่า HI รายเดือน', ty: 'col', rows: a.map(function (x) { return [mLabel(x[0]), x[1], { p: 'reports', pre: 'สรุปรายเดือน', row: mLabel(x[0], 1), td: 7 }]; }) } : null; } },
    cnr: { main: 'sc', mt: 'คัดกรองแล้ว', r: ['sc', 'reg', 'fu', 'od'], ab: function (n) { return 'คนในทะเบียนที่ยังติดตามอยู่ ' + fm(n.reg[0]) + ' คน'; },
      it: { sc: { t: 'คัดกรองในปีงบ', u: 'คน', w: FY, go: { p: 'reports', l: 'คัดกรองในปีงบ', js: "if(S.rf&&(S.rf.c||S.rf.b||S.rf.s)){S.rf.c='';S.rf.b='';S.rf.s='';renderReports()}" } }, reg: { t: 'ทะเบียนปัจจุบัน', u: 'คน', w: NOW, go: { p: 'reports', l: 'ทะเบียนปัจจุบัน' } }, fu: { t: 'ต้องติดตามทั้งหมด', u: 'คน', w: NOW, go: { p: 'follow', l: 'ทั้งหมด', js: "S.ff.d='';S.ff.c='';S.ff.q=''", click: 1 } },
        od: { t: 'ถึงหรือเลยรอบที่แนะนำ', u: 'คน', a: 1, w: 'อยู่ในกลุ่มที่ต้องติดตาม', go: { p: 'follow', l: 'ถึง/เลยรอบที่แนะนำ', js: "S.ff.d='';S.ff.c='';S.ff.q=''", click: 1 } }, su: { t: 'สงสัยป่วย', u: 'คน', go: { p: 'follow', l: 'สงสัยป่วย', js: "S.ff.d=''", click: 1 } }, ri: { t: 'กลุ่มเสี่ยง', u: 'คน', go: { p: 'follow', l: 'กลุ่มเสี่ยง', js: "S.ff.d=''", click: 1 } }, re: { t: 'รอตรวจซ้ำ', u: 'คน', go: { p: 'follow', l: 'รอตรวจซ้ำ', js: "S.ff.d=''", click: 1 } } },
      ch: function () { return { t: 'เรื่องที่ต้องติดตาม (1 คนมีได้หลายเรื่อง)', ty: 'bar', i: ['ri', 'su', 're'] }; } },
    oss: { main: 'ok', mt: 'ประเมินครบ', r: ['ok', 'part', 'none', 'fu', 'urg'], ab: function (n) { return 'อสส. ที่ต้องประเมินปีงบนี้ ' + fm(n.all[0]) + ' คน'; }, it: assess('คน', 'oss'),
      ch: function () { return { t: 'ความคืบหน้าการประเมิน', ty: 'stack', i: ['ok', 'part', 'none'], c: ['#15703A', '#C79A00', '#7D8A82'] }; } },
    ref: { main: 'ac', mt: 'ยังไม่เสร็จ', r: ['wt', 'ac', 'o30', 'bk', 'dn'], ab: function () { return 'ใบส่งต่อระหว่างกลุ่มงานทั้งศูนย์ ไม่รวมงานชุด'; },
      it: { wt: { t: 'ใบส่งต่อรอรับทราบ', u: 'ใบ', a: 1, w: 'ส่งแล้ว ปลายทางยังไม่รับ', go: { p: 'workspace', rw: 1, mc: '.s1' } }, ac: { t: 'ใบส่งต่อรับทราบแล้ว', u: 'ใบ', w: 'รับแล้ว ยังไม่เสร็จ', go: { p: 'workspace', rw: 2, mc: '.s2' } }, o30: { t: 'รับทราบแล้ว ค้างเกิน 30 วัน', u: 'ใบ', a: 1, w: 'อยู่ในกลุ่มที่รับทราบแล้ว', go: { p: 'workspace', rw: 2, rx: 'ค้างเกิน 30 วัน\\s*([\\d,]+)', mc: '.s2 em.o' } },
        bk: { t: 'ส่งกลับแล้ว รอแก้', u: 'ใบ', w: NOW, go: { p: 'workspace', rw: 1, rx: '(?:ส่งกลับแล้ว|ถูกส่งกลับ)\\s*([\\d,]+)', mc: '.s4' } }, dn: { t: 'เสร็จแล้วใน 30 วันล่าสุด', u: 'ใบ', w: '', go: { p: 'workspace', rw: 3, mc: '.s3', cap: 30 } } } },
    ic: { main: 'n', mt: 'หัตถการปีงบนี้', r: ['n', 'sf', 'op', 'su', 'od'], ab: function () { return 'หัตถการที่ต้องเฝ้าระวังการติดเชื้อ'; },
      it: { n: { t: 'หัตถการ', u: 'ครั้ง', w: FY, go: { p: 'reports', l: 'หัตถการ' } }, sf: { t: 'สงสัยติดเชื้อ', u: 'ครั้ง', pc: 1, w: function () { return 'รวมที่ปิดเคสแล้ว ' + FY(); }, go: { p: 'reports', l: 'สงสัยติดเชื้อ' } }, op: { t: 'ยังไม่ปิดเคส', u: 'ครั้ง', w: FY, go: { p: 'reports', l: 'ยังไม่ปิดเคส' } },
        su: { t: 'สงสัยติดเชื้อ ยังไม่ปิดเคส', u: 'ราย', a: 1, w: NOW, go: { p: 'home', l: 'สงสัยติดเชื้อ (ยังไม่ปิด)' } }, od: { t: 'เลยกำหนด ยังไม่ปิดเคส', u: 'ราย', a: 1, w: NOW, go: { p: 'home', l: 'เลยกำหนด ยังไม่ปิดเคส' } } },
      ch: function (n, l) { return l.pr && l.pr.length ? { t: 'แยกตามหัตถการ (ครั้ง)', ty: 'bar', rows: l.pr.map(function (x) { return [x[0], x[1], { p: 'reports', rl: x[0], td: 1 }]; }) } : null; } },
    mr2: { main: 'out', mt: 'รายการหมด', r: ['out', 'low', 'pe', 'ap'], ab: function (n) { return 'วัสดุในคลัง ' + fm(n.all[0]) + ' รายการ'; },
      it: { out: { t: 'วัสดุหมด', u: 'รายการ', a: 1, w: NOW, go: { p: 'stock', l: 'หมด', click: 1 } }, low: { t: 'วัสดุใกล้หมด', u: 'รายการ', w: 'ถึงจุดสั่งซื้อแล้ว', go: { p: 'stock', l: 'ใกล้หมด', click: 1 } },
        wr: { t: 'กำลังเขียน', u: 'ใบ', go: { p: 'approval', js: "goList('approval','OPEN')", rows: '#listBox', tot: 1 } }, pe: { t: 'ใบเบิกรออนุมัติ', u: 'ใบ', w: 'ปิดรอบแล้ว รอผู้สั่งจ่าย', go: { p: 'approval', js: "goList('approval','PENDING')", rows: '#listBox', tot: 1 } }, ap: { t: 'ใบเบิกรอจ่าย', u: 'ใบ', w: 'อนุมัติแล้ว รอจ่ายพัสดุ', go: { p: 'approval', js: "goList('approval','APPROVED')", rows: '#listBox', tot: 1 } }, is: { t: 'จ่ายแล้ว', u: 'ใบ', go: { p: 'approval', js: "goList('approval','ISSUED')", rows: '#listBox', tot: 1 } } },
      ch: function () { return { t: 'ใบเบิกแยกตามสถานะ (ใบ)', ty: 'bar', i: ['wr', 'pe', 'ap', 'is'] }; } },
    ita: { main: 'wk', mt: 'งานซ่อมค้าง', r: ['wk', 'dn', 'bad', 'nu'], ab: function (n) { return 'อุปกรณ์ในทะเบียน ' + fm(n.all[0]) + ' เครื่อง'; },
      it: { wk: { t: 'งานซ่อมค้าง', u: 'งาน', a: 1, w: NOW, go: { p: 'jobs', l: 'งานค้าง', ms: 'ค้าง', click: 1 } }, dn: { t: 'งานซ่อมเสร็จแล้ว', u: 'งาน', w: 'ตั้งแต่เริ่มใช้ระบบ', go: { p: 'jobs', l: 'เสร็จแล้ว', ms: 'เสร็จ', click: 1 } }, bad: { t: 'เครื่องมีปัญหา / รอซ่อม', u: 'เครื่อง', a: 1, w: NOW, go: { p: 'assets', l: 'มีปัญหา / รอซ่อม' } }, nu: { t: 'PC ไม่มี UPS', u: 'เครื่อง', a: 1, w: function (n) { return 'จาก PC ' + fm(n.pc[0]) + ' เครื่อง'; }, go: { p: 'assets', l: 'PC ไม่มี UPS' } },
        pc: { t: 'PC', u: 'เครื่อง', go: { p: 'assets', l: 'PC' } }, nb: { t: 'โน้ตบุ๊ก', u: 'เครื่อง', go: { p: 'assets', l: 'โน้ตบุ๊ก' } }, pr: { t: 'เครื่องพิมพ์', u: 'เครื่อง', go: { p: 'assets', l: 'เครื่องพิมพ์' } }, up: { t: 'UPS', u: 'เครื่อง', go: { p: 'assets', l: 'UPS' } } },
      ch: function () { return { t: 'เครื่องตามประเภท', ty: 'bar', i: ['pc', 'pr', 'up', 'nb'] }; } },
    svy: { main: 'op', mt: 'แบบที่เปิดรับ', r: ['op', 'mo'], ab: function () { return 'แบบสอบถามของทุกกลุ่มงาน นับเฉพาะจำนวน'; },
      it: { op: { t: 'แบบสอบถามที่เปิดรับอยู่', u: 'แบบ', w: NOW, go: { p: 'all', l: 'เปิดรับอยู่' } }, mo: { t: 'คำตอบเดือนนี้', u: 'คำตอบ', w: 'ทุกแบบรวมกัน', go: { p: 'all', l: 'คำตอบเดือนนี้' } } },
      ch: function (n, l) { return l.top && l.top.length ? { t: 'จำนวนคำตอบของแบบที่เปิดอยู่', ty: 'bar', rows: l.top.map(function (x) { return [x[0], x[1], { p: 'all', pre: 'เปิดรับ ', card: x[0] }]; }) } : null; } }
  };
  function mon(a, t, go) { a = a || []; var k = (today().getUTCMonth() + 3) % 12, r = a.slice(0, k + 1).map(function (v, i) { return [mLabel(fyMonth(i)), v, go(fyMonth(i), i)]; }); return r.some(function (x) { return x[1]; }) ? { t: t, ty: 'col', rows: r.slice(-7) } : null; }
  var PG = { reports: 'รายงาน', report: 'รายงาน', follow: 'ต้องติดตาม', followup: 'ผู้ป่วยที่ต้องติดตาม', dashboard: 'งานวันนี้', s1: 'สต็อกวัคซีน', board: 'ประเมินประจำปี', cases: 'ผู้รับบริการ', reserve: 'รายชื่อสำรอง', foci: 'จุดระบาด', review: 'รอรับรอง', workspace: 'งานส่งต่อ', home: 'ติดตามวันนี้', stock: 'คลังวัสดุ', approval: 'อนุมัติใบเบิก', jobs: 'งานซ่อม', assets: 'ทะเบียนเครื่อง', all: 'ภาพรวมทั้งหมด', mine: 'แบบสอบถามของกลุ่มงาน', registry: 'ทะเบียน' };

  // ---------------------------------------------------------------------
  // ค่าตัวเลข · ตอนนำเสนอใช้ชุดที่ล็อกไว้ (S.fz) จนจบ
  // ---------------------------------------------------------------------
  function nums(a) { if (S.fz) return S.fz.n[a] || {}; return (S.rows[a] && S.rows[a].num) || {}; }
  function lst(a) { if (S.fz) return S.fz.l[a] || {}; return (S.rows[a] && S.rows[a].lst) || {}; }
  function goal(a, i) { var g = (S.rows[a] && S.rows[a].goal) || {}; return g[i] === undefined ? null : Number(g[i]); }
  function has(a, i) { var v = nums(a)[i]; return !!v && v[0] !== null && v[0] !== undefined && !(S.fz && S.fz.h[a + '.' + i]); }
  function wt(a, x) { var w = x.w; try { return typeof w === 'function' ? w(nums(a), lst(a)) : w || ''; } catch (e) { return ''; } }
  function chartOf(a) { try { return CAT[a].ch ? CAT[a].ch(nums(a), lst(a)) : null; } catch (e) { return null; } }
  function ids(a) { return CAT[a].r.filter(function (i) { return has(a, i); }); }
  function lock(a) { return a === 'arv' && S.data && S.data.arvLock; }
  function can(a) { return !!S.data && S.data.mine.indexOf(a) >= 0 && !!window[SYS[a].m]; }   // เปิดหน้าของระบบได้หรือไม่
  function live() { return S.order.filter(function (a) { return !lock(a) && ids(a).length; }); }
  function pc(a, v) { return v[1] ? (v[0] * 100 / v[1]).toFixed(CAT[a].dp || 1) + '%' : ''; }
  function where(a, go, x) { var g = typeof go === 'function' ? go(S.rows[a] || {}) : go; return (PG[g.p === 'all' && !S.data.isSuper ? 'mine' : g.p] || 'เปิดดู') + (x ? ' ' + x : ''); }
  /** กุญแจของตัวเลข: "ncd.do" รายการ · "vac.#3" แถวที่ 3 ของกราฟ · "@eld|ชื่อชุมชน" ตารางชุมชน */
  function resolve(key) { var T = resolve0(key); if (T && T.go && T.go.p === 'all' && !S.data.isSuper) T.go = Object.assign({}, T.go, { p: 'mine' }); return T; }   // ภาพรวมแบบสอบถามทั้งหมด: เฉพาะ superadmin
  function limited(a) { return (SYS[a].scope || a === 'mr2') && !S.data.isSuper; }   // หน้าของระบบนี้แสดงเฉพาะส่วนที่ผู้ใช้ดูแล
  function resolve0(key) {
    var m, a, x, v, c;
    if (key.charAt(0) === '@') {
      m = key.slice(1).split('|'); a = m[0]; v = ((S.rows[a] || {}).cm || {})[m[1]]; if (!v) return null;
      var n = JSON.stringify(m[1]), nm = "(function(l){var b=function(s){return String(s||'').replace(/^ชุมชน\\s*/,'').replace(/\\s+/g,'')};return l.filter(function(c){return b(c)===b(" + n + ")})[0]||'-'})";
      var go = a === 'eld' ? { p: 'board', rows: '#bList', js: "if(!S.board)throw 0;S.bf.q='';S.bf.adl='';S.bf.c=" + nm + "(commNames(S.board.rows));S.boardTab='COMPLETE';drawBoardShell()" }
        : a === 'ltc' ? { p: 'cases', l: 'ทั้งหมด', js: "var o=[].slice.call($('caseCommunity').options),t=" + nm + "(o.map(function(x){return x.dataset.name}));if(o.length<2)throw 0;state.caseDue='';state.caseTag='';setVal('caseHHC','');setVal('casePotential','');setVal('caseCommunity',(o.filter(function(x){return x.dataset.name===t})[0]||{}).value||'');setVal('caseStatusFilter','open');loadCasesBrowse(0)" }
          : { p: 'registry', rows: '#regList', js: "if(!S.list)throw 0;Object.assign(S.filters,{q:'',c:" + nm + "(S.list.map(function(r){return r.CommunityName})),s:'ACTIVE',b:'',d:'',l:'',f:'',sd:'',k:''});renderRegistry()" };
      return { a: a, key: key, t: 'ชุมชน' + m[1] + (a === 'eld' ? ' ประเมินครบ' : ''), u: 'คน', v: a === 'eld' ? [v[1], v[0]] : [v[0]], go: go, w: '', cm: 1 };
    }
    m = key.split('.'); a = m[0];
    if (m[1].charAt(0) === '#') {
      c = chartOf(a); x = c && c.rows && c.rows[Number(m[1].slice(1))]; if (!x) return null;
      if (x[2] === 'low') return resolve0(a + '.low');
      return { a: a, key: key, t: x[0], u: '', v: [x[1]], go: x[2], w: c.t, row: 1 };
    }
    x = CAT[a].it[m[1]]; v = nums(a)[m[1]]; if (!x || !v) return null;
    return { a: a, i: m[1], key: key, t: x.t, u: x.u, v: v, go: typeof x.go === 'function' ? x.go({ lst: lst(a) }) : x.go, w: wt(a, x), pc: x.pc };
  }

  // ---------------------------------------------------------------------
  // หน้ากระดาน
  // ---------------------------------------------------------------------
  var root, ready = false;
  function pic(k) { var g = window.PHC37Icons && window.PHC37Icons.get && window.PHC37Icons.get(k, 'board'); return g ? g.outerHTML : ''; }
  function build() {
    if (ready) return; ready = true; root = $('view-board');
    root.innerHTML = '<div class="b-bar"><button type="button" class="b-back" data-back>' + ico(I.back, 20) + 'หน้าหลัก</button><p class="b-asof" id="b-asof"></p><button type="button" class="b-btn" id="b-upd">นับใหม่ทุกระบบ</button><button type="button" class="b-gear" id="b-gear" aria-label="ตั้งค่ากระดาน" hidden>' + ico(I.gear, 21) + '</button><button type="button" class="b-btn p" id="b-show">' + ico(I.show) + 'นำเสนอ</button></div>' +
      '<div class="b-top"><div class="b-wrap"><div class="b-hw"><p class="b-asm" id="b-asm"></p><div class="b-hive" id="b-hive"></div></div><article class="b-pane" id="b-pane" aria-live="polite"></article><div class="b-see" id="b-see"></div></div></div>' +
      '<section class="b-low" id="b-low" hidden><h2>เทียบรายชุมชน</h2><p>กดตัวเลขเพื่อเปิดรายชื่อของชุมชนนั้นในระบบ แถวล่างสุดเท่ากับยอดของระบบ เพราะรวมคนที่ยังไม่ระบุชุมชนไว้ด้วย</p><table class="b-cm" id="b-cm"></table><p id="b-cmf"></p></section><div class="b-end"><button type="button" class="b-btn" id="b-gear2" hidden>' + ico(I.gear, 20) + 'ตั้งค่ากระดาน</button></div>';
    root.addEventListener('click', click);
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(root); window.addEventListener('resize', size);
  }
  function size() {
    if (!root || root.hidden) return;
    var w = root.clientWidth, c = w <= 640 ? 'b-n' : w <= 1040 ? 'b-m' : ''; if (!w) return;
    root.style.setProperty('--cq', (w / 100) + 'px'); root.classList.toggle('b-s', w > 1040 && w <= 1260); if (S.w === c) return;
    root.classList.remove('b-n', 'b-m'); if (c) root.classList.add(c); S.w = c; if (S.order.length) { hive(); see(); }
  }
  function skeleton() {
    $('b-asof').textContent = $('b-asm').textContent = 'กำลังนับ'; $('b-see').innerHTML = ''; $('b-low').hidden = true;
    $('b-hive').innerHTML = [4, 5, 4, 5].map(function (n, i) { return '<div class="b-row ' + (i % 2 ? 'odd' : 'even') + '"><em></em><div>' + Array(n + 1).join('<span class="b-cell" style="opacity:.45"><span class="hx"></span></span>') + '</div></div>'; }).join('');
    $('b-pane').innerHTML = '<div class="b-sk" style="width:55%;height:26px"></div><div class="b-sk"></div><div class="b-sk" style="height:150px"></div><div class="b-sk" style="height:110px"></div>';
  }
  function call(d) { d.token = P.token(); d.v = 2; return P.api('board.get', d); }
  function load(force) {
    if (S.busy) return; S.busy = true; upd(true); if (!S.data) skeleton();
    call({ force: !!force }).then(function (r) {
      S.busy = false;
      if (!r || !r.ok || !/^PHC37-BOARD-2/.test(r.version || '')) { upd(false); if (r && r.code === 'unauthorized') return; fail(r && r.ok ? { code: 'unknown_action' } : r); return; }
      S.data = r; S.today = r.today; S.at = Date.now(); S.pend = {};
      (r.rows || []).forEach(put); (r.pending || []).forEach(function (a) { S.pend[a] = 1; }); all(); more((r.pending || []).slice(), !!force);
    });
  }
  /** ระบบที่ต้องนับด้วยคำสั่งของหน้าในระบบ: ขอทีละระบบ (หน้ากระดานแสดงก่อนแล้ว) */
  function more(list, force) {
    var a = list.shift(); if (!a) { upd(false); if (force) { S.at = Date.now(); asof(); P.toast('นับใหม่ทุกระบบแล้ว', 'ok'); } return; }
    call({ js: [a], force: force }).then(function (r) { delete S.pend[a]; if (r && r.ok) (r.rows || []).forEach(put); all(); more(list, force); });
  }
  function upd(on) { var u = $('b-upd'); u.disabled = on; u.textContent = on ? 'กำลังนับ' : 'นับใหม่ทุกระบบ'; S.rec = on; }
  function fail(r) {
    var m = (r && r.code === 'unknown_action') ? 'กระดานรุ่นใหม่ยังไม่พร้อมใช้ รอติดตั้งระบบหลังบ้านรุ่นใหม่' : (r && r.message) || 'โหลดไม่สำเร็จ';
    if (S.data) { P.toast(m, 'err'); return; }
    $('b-hive').innerHTML = ''; $('b-show').hidden = true; $('b-asof').textContent = $('b-asm').textContent = '';
    $('b-pane').innerHTML = '<div class="b-none">' + esc(m) + '</div><div class="b-foot"><button class="b-btn p" type="button" data-again>ลองใหม่</button></div>';
  }
  function put(x) { if (x && x.a) S.rows[x.a] = x; }
  function all() {
    S.order = (S.data.apps || []).filter(function (a) { return SYS[a]; });
    if (S.data.arvLock) S.order.splice(S.order.indexOf('wbc') + 1 || 0, 0, 'arv');
    if (S.order.indexOf(S.cur) < 0) S.cur = S.order.filter(function (a) { return !lock(a); })[0] || S.order[0] || '';
    $('b-gear').hidden = $('b-gear2').hidden = !S.data.isSuper; $('b-show').hidden = !live().length; bar();
    asof(); hive(); pane(); see(); comm();
    if (!S.order.length) $('b-pane').innerHTML = '<div class="b-none">บัญชีนี้ยังไม่มีสิทธิ์เข้าระบบใด จึงยังไม่มีช่องให้แสดง ติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์</div>';
  }
  function stamp(t) { var z = function (x) { return ('0' + x).slice(-2); }, n = new Date(), hm = 'เวลา ' + z(t.getHours()) + ':' + z(t.getMinutes()) + ' น.'; return (t.toDateString() === n.toDateString() ? 'วันนี้ ' : t.getDate() + ' ' + MO[t.getMonth()] + ' ' + (t.getFullYear() + 543) + ' ') + hm; }
  function asof() {
    var old = S.order.filter(function (a) { return S.rows[a] && S.rows[a].st; }).length, t = 'นับเมื่อ <b>' + stamp(new Date(S.at)) + '</b>' + (old ? ' มี ' + old + ' ระบบที่นับไว้ก่อนหน้านั้น ดูเวลาในช่องของระบบ' : ' ทุกระบบ');
    $('b-asof').innerHTML = $('b-asm').innerHTML = t;
  }
  function cellHtml(a) {
    var s = SYS[a], c = CAT[a], ok = has(a, c.main), v = ok ? nums(a)[c.main] : null, x = c.it[c.main], al = !lock(a) && c.r.filter(function (i) { return i !== c.main && c.it[i].a && has(a, i) && nums(a)[i][0] > 0; })[0], an = al ? nums(a)[al][0] : 0;
    var mid = lock(a) ? ico(I.lock, 30).replace('<svg', '<svg style="margin:3px 0"') + '<small>ตามสิทธิ์</small>' : !ok ? '<b class="s">' + (S.pend[a] ? 'กำลังนับ' : 'นับไม่ได้') + '</b>' : '<b>' + fm(v[0]) + '</b><small>' + esc(c.mt) + '</small>';
    return '<button class="b-cell" type="button" data-k="' + a + '" aria-pressed="' + (a === S.cur) + '"><span class="hx"><span class="lv" style="--p:' + (ok && x.pc && v[1] ? Math.min(100, v[0] * 100 / v[1]) : 0) + '%"></span></span>' + (al ? '<i aria-label="' + esc(c.it[al].t) + ' ' + fm(an) + '">' + (an > 999 ? '999+' : fm(an)) + '</i>' : '') + '<span class="tx"><span>' + s.n + '</span>' + mid + '</span></button>';
  }
  function hive() {
    var nr = S.w === 'b-n', rows = [];
    if (nr) { var o = S.order.slice(), w = S.order.length < 4 ? [2, 2] : [3, 2], i = 0; while (o.length) { rows.push({ c: o.splice(0, w[i % 2]) }); i++; } rows.forEach(function (r, n) { r.even = S.order.length >= 4 && n % 2 === 1; }); }
    else { GR.forEach(function (g, i) { var c = S.order.filter(function (a) { return SYS[a].g === i; }); if (c.length) rows.push({ g: g, c: c }); }); rows.forEach(function (r, n) { r.even = (rows[0].c.length >= (rows[1] ? rows[1].c.length : 0) ? n % 2 === 1 : n % 2 === 0); }); }
    $('b-hive').innerHTML = rows.map(function (r) { return '<div class="b-row ' + (r.even ? 'even' : 'odd') + '">' + (nr ? '' : '<em>' + r.g + '</em>') + '<div' + (nr && r.even ? ' style="margin-left:0"' : '') + '>' + r.c.map(cellHtml).join('') + '</div></div>'; }).join('');
  }
  function see() {
    var A = []; S.order.forEach(function (a) { if (!lock(a)) CAT[a].r.forEach(function (i) { if (CAT[a].it[i].a && has(a, i) && nums(a)[i][0] > 0) A.push([a, i]); }); });
    if (!S.order.length) { $('b-see').innerHTML = ''; return; }
    $('b-see').innerHTML = A.length ? '<h2>ควรดูตอนนี้ ' + A.length + ' เรื่อง</h2><ul class="' + (S.see ? '' : 's') + '">' + A.map(function (y) { var x = CAT[y[0]].it[y[1]]; return '<li>' + tap(y[0], y[0] + '.' + y[1], '', '<span>' + esc(SYS[y[0]].n) + '<small>' + esc(x.t) + '</small></span><b>' + fm(nums(y[0])[y[1]][0]) + ' <small>' + esc(x.u) + '</small></b>') + '</li>'; }).join('') + '</ul>' + (A.length > 4 ? '<button type="button" class="b-btn mo" data-see>' + (S.see ? 'ย่อ' : 'ดูทั้งหมด ' + A.length + ' เรื่อง') + '</button>' : '') : '<h2>ตอนนี้ไม่มีเรื่องที่ต้องรีบดู</h2>';
  }
  /** เปิดได้ = ปุ่ม · เปิดไม่ได้ (ไม่มีสิทธิ์เข้าระบบนั้น) = ตัวเลขอย่างเดียว */
  function tap(a, key, cls, html, sty) { return can(a) ? '<button type="button" class="' + cls + '" data-o="' + esc(key) + '"' + (sty || '') + '>' + html + '</button>' : '<div class="' + cls + '"' + (sty || '') + '>' + html + '</div>'; }
  function nrow(a, i, cls) {
    var x = CAT[a].it[i], v = nums(a)[i], of = v[1] !== undefined && v[1] !== null, p = of && v[1] ? v[0] * 100 / v[1] : 0, g = goal(a, i), ok = g ? p >= g : null, o = can(a);
    return tap(a, a + '.' + i, 'b-nr ' + (cls || '') + (x.a && v[0] > 0 ? ' al' : ''), '<span class="t">' + esc(x.t) + '</span><span class="v">' + fm(v[0]) + ' <small>' + (of ? 'จาก ' + fm(v[1]) + ' ' : '') + esc(x.u) + '</small></span><span class="w">' + esc(wt(a, x)) + '</span><span class="pc ' + (ok === null ? '' : ok ? 'k' : 'f') + '">' + (x.pc && of ? pc(a, v) : '') + '</span>' +
      (of ? '<span class="br ' + (ok === false || x.a ? 'f' : '') + '">' + (v[0] ? '<i style="width:' + Math.min(100, p) + '%"></i>' : '') + (g ? '<u style="left:' + Math.min(100, g) + '%"></u>' : '') + '</span>' : '') + (o ? '<span class="go">' + esc(where(a, x.go, x.x)) + '</span>' : '') + (g ? '<span class="w tg">เป้า ' + fm(g) + '% ' + (ok ? 'ถึงแล้ว' : 'ยังไม่ถึง') + '</span>' : ''));
  }
  function chart(a) {
    var c = chartOf(a); if (!c) return ''; var h = '', R = c.rows ? c.rows.map(function (r, k) { return { k: a + '.#' + k, t: r[0], v: r[1], mx: r[3] }; }) : c.i.filter(function (i) { return has(a, i); }).map(function (i) { return { k: a + '.' + i, t: CAT[a].it[i].t, v: nums(a)[i][0], u: CAT[a].it[i].u, j: c.i.indexOf(i) }; });
    if (!R.length) return ''; var mx = c.mx || Math.max.apply(null, [1].concat(R.map(function (r) { return r.v; })));
    if (c.ty === 'bar') h = R.map(function (r) { return tap(a, r.k, 'b-bl', '<span>' + esc(r.t) + '</span><span class="tr"><i style="width:' + Math.min(100, r.v * 100 / (r.mx || mx)) + '%"></i></span><b>' + fm(r.v) + (r.mx ? ' / ' + fm(r.mx) : '') + '</b>'); }).join('');
    else if (c.ty === 'stack') { var t = R.reduce(function (s, r) { return s + r.v; }, 0) || 1; h = '<div class="b-stk">' + R.map(function (r) { return r.v ? tap(a, r.k, '', r.v / t > .07 ? fm(r.v) : '', ' style="flex:' + r.v + ' 1 0;background:' + c.c[r.j] + '" aria-label="' + esc(r.t) + ' ' + fm(r.v) + ' ' + esc(r.u) + '"') : ''; }).join('') + '</div><div class="b-lg">' + R.map(function (r) { return '<span><i style="background:' + c.c[r.j] + '"></i>' + esc(r.t) + ' <b>' + fm(r.v) + '</b></span>'; }).join('') + (c.nt ? '<span>' + esc(c.nt) + '</span>' : '') + '</div>'; }
    else h = '<div class="b-cols">' + R.map(function (r) { return tap(a, r.k, '', '<b>' + fm(r.v) + '</b><i style="height:' + r.v * 72 / mx + '%"></i><small>' + esc(r.t) + '</small>'); }).join('') + '</div>';
    return '<div class="b-ch"><h3>' + esc(c.t) + '</h3>' + h + '</div>';
  }
  function pane() {
    var a = S.cur, s = SYS[a], el = $('b-pane'), x = S.rows[a] || {}; if (!s) return;
    var ab = ''; try { ab = ids(a).length ? CAT[a].ab(nums(a), lst(a)) : ''; } catch (e) {}
    var k = window.PHC37Icons && window.PHC37Icons.view ? window.PHC37Icons.view(s.view) : '', h = '<header>' + (k ? '<span class="ic" aria-hidden="true">' + pic(k) + '</span>' : '') + '<div><h2>' + esc(s.f) + '</h2>' + (ab ? '<p>' + esc(ab) + '</p>' : '') + '</div></header>', go = can(a) ? '<button class="b-btn" type="button" data-rep>เปิดระบบนี้</button>' : '';
    if (lock(a)) { el.innerHTML = h + '<div class="b-lock">' + ico(I.lock, 54) + '<b>เห็นเฉพาะผู้ที่มีสิทธิ์เข้าระบบ ARV</b><p>ผู้ป่วยมีจำนวนน้อย ตัวเลขรวมก็อาจเดาตัวบุคคลได้</p></div>'; return; }
    if (!ids(a).length) { el.innerHTML = h + '<div class="b-none">' + (S.pend[a] ? 'กำลังนับ' : 'นับข้อมูลของระบบนี้ไม่สำเร็จ กด "นับใหม่ทุกระบบ" เพื่อลองอีกครั้ง') + '</div><div class="b-foot">' + go + '</div>'; return; }
    var t = x.st && x.jt ? new Date(x.jt) : new Date(S.at);
    el.innerHTML = h + ids(a).map(function (i) { return nrow(a, i, i === CAT[a].main ? 'm' : ''); }).join('') + chart(a) + '<div class="b-foot">' + go + '<small>' + (S.pend[a] ? 'กำลังนับใหม่' : (x.st && CAT[a].jn ? CAT[a].jn : '') + 'นับเมื่อ ' + stamp(t) + (x.st ? ' หลังจากนั้นมีการบันทึกเพิ่ม กด "นับใหม่ทุกระบบ" เพื่อปรับ' : '')) + (can(a) ? '' : '<br>บัญชีนี้ดูยอดรวมได้ แต่ยังไม่มีสิทธิ์เปิดระบบนี้') + '</small></div>';
  }
  /** เทียบรายชุมชน: ผลรวมทุกแถวเท่ากับยอดของระบบเสมอ */
  function comm() {
    var C = [['eld', 'ผู้สูงอายุ ประเมินครบ'], ['ltc', 'เยี่ยมบ้าน (คน)'], ['cnr', 'กลุ่มเสี่ยง (คน)']].filter(function (c) { return S.order.indexOf(c[0]) >= 0 && S.rows[c[0]] && S.rows[c[0]].cm; }), M = {}, tot = function (L) { return C.map(function (c, j) { return L.reduce(function (o, n) { var v = (M[n] || [])[j]; return v ? [o[0] + (Number(v[0]) || 0), o[1] + (Number(v[1]) || 0)] : o; }, [0, 0]); }); };
    C.forEach(function (c, j) { var cm = S.rows[c[0]].cm; Object.keys(cm).forEach(function (n) { (M[n] = M[n] || [])[j] = cm[n]; }); });
    var N = Object.keys(M).filter(function (n) { return n !== ''; }), L = $('b-low'); L.hidden = C.length < 2 || !N.length; if (L.hidden) return;
    var sz = function (n) { return M[n].reduce(function (s, v) { return s + (v ? Number(v[0]) || 0 : 0); }, 0); }; N.sort(function (a, b) { return sz(b) - sz(a) || a.localeCompare(b, 'th'); });
    var show = S.all || N.length <= 13 ? N : N.slice(0, 12), rest = N.slice(show.length);
    var row = function (name, vals, cls, key) { return '<tr class="' + (cls || '') + '"><td>' + esc(name) + '</td>' + C.map(function (c, j) { var v = vals[j], h; if (!v || !v[0]) return '<td>–</td>'; h = c[0] === 'eld' ? fm(v[1]) + ' <small>จาก ' + fm(v[0]) + '</small>' : fm(v[0]); return '<td>' + (key && can(c[0]) ? '<button type="button" data-o="@' + c[0] + '|' + esc(key) + '">' + h + '</button>' : '<span>' + h + '</span>') + '</td>'; }).join('') + '</tr>'; };
    $('b-cm').innerHTML = '<thead><tr><th scope="col">ชุมชน</th>' + C.map(function (c) { return '<th scope="col">' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + show.map(function (n) { return row(n, M[n], '', n); }).join('') + (rest.length ? row('ชุมชนอื่นอีก ' + rest.length + ' ชุมชน รวมกัน', tot(rest)) : '') + (M[''] ? row('ยังไม่ระบุชุมชน หรืออยู่นอกทะเบียน', M[''], 'x') : '') + row('รวมทั้งระบบ', tot(Object.keys(M)), 'sum') + '</tbody>';
    $('b-cmf').innerHTML = N.length > 13 ? '<button type="button" class="b-btn" data-all>' + (S.all ? 'แสดง 12 ชุมชนแรก' : 'ดูทั้งหมด ' + N.length + ' ชุมชน') + '</button>' : '';
  }

  // ---------------------------------------------------------------------
  // เปิดตัวเลขนั้นในระบบ: ไปหน้า → กดกรองให้ → ไฮไลต์ → อ่านเลขในหน้าเทียบกับกระดาน
  // ---------------------------------------------------------------------
  var job = null, rib = null;
  function frameOf(a) { return document.querySelector('#' + SYS[a].view + ' iframe'); }
  function ev(w, code) { try { return w.eval(code); } catch (e) { return undefined; } }
  var nrm = function (s) { return String(s || '').replace(/[\u200b\u00a0\s]+/g, ' ').trim(); };
  var numOf = function (s) { var m = /-?\d[\d,]*(?:\.\d+)?/.exec(s || ''); return m ? Number(m[0].replace(/,/g, '')) : null; };
  /** ข้อความโดยเว้นวรรคระหว่างชิ้น (ตัวเลข 2 ช่องติดกันจะไม่อ่านรวมเป็นเลขเดียว) */
  function spaced(e) { var w = e.ownerDocument.createTreeWalker(e, 4), o = [], n; while ((n = w.nextNode())) o.push(n.nodeValue); return nrm(o.join(' ')); }
  function vis(e) { return !!e && e.getClientRects().length > 0 && e.ownerDocument.defaultView.getComputedStyle(e).visibility !== 'hidden'; }
  function openKey(key) {
    var T = resolve(key); if (!T) return; var a = T.a, s = SYS[a];
    if (!can(a)) { P.toast('บัญชีนี้ยังไม่มีสิทธิ์เปิดระบบนี้', 'err'); return; }
    S.cur = a; T.pres = !!S.fz; if (T.pres && pr) pr.hidden = true; document.body.style.overflow = '';
    var fr = frameOf(a); T.old = !!(fr && fr.getAttribute('src'));   // เปิดค้างอยู่ก่อนแล้ว = ข้อมูลในหน้าอาจเก่ากว่ากระดาน
    start(T); openSystem(a, T.go.p, T.old);
  }
  function start(T) { stop(); T.t0 = Date.now(); T.ph = 0; T.same = 0; T.last = undefined; job = T; T.tm = setInterval(function () { try { step(T); } catch (e) { console.error('board find', e); } }, 140); }
  function stop() { if (job) { clearInterval(job.tm); job = null; } }
  function step(T) {
    var s = SYS[T.a], v = $(s.view), f = frameOf(T.a), w = f && f.contentWindow, el = Date.now() - T.t0, g = T.go;
    if (v.hidden) { if (T.seen || el > 15000) { stop(); ribOff(); } return; }
    if (!T.seen) { T.seen = 1; T.t0 = Date.now(); ribbon(T, 'w', '<b>กำลังเปิดตัวเลขที่กดมา</b> ' + esc(T.t)); }
    if (el > 45000) { done(T, null); return; }
    var eg = w && w.document && w.document.getElementById('errGate'); if (eg && !eg.classList.contains('hidden') && vis(eg)) { stop(); ribbon(T, 'n', '<b>บัญชีนี้เปิดหน้าของระบบนี้ไม่ได้</b> ดูยอดรวมบนกระดานได้อย่างเดียว'); return; }
    if (!w || !w.document || w.document.readyState !== 'complete' || ev(w, s.up || SU) !== true) return;
    if (s.mgr && ev(w, s.mgr) === false) { stop(); ribbon(T, 'n', '<b>เลขนี้เปิดดูได้เฉพาะผู้ดูแล' + esc(s.f) + '</b> ดูยอดรวมบนกระดานได้อย่างเดียว'); return; }
    if (T.ph === 0) {   // ถึงหน้าที่ต้องการหรือยัง (หน้าที่เปิดค้างไว้ = สั่งเปิดซ้ำ ให้โหลดข้อมูลใหม่)
      if (T.ready === undefined) { T.ready = Date.now(); return; }
      if (Date.now() - T.ready < 260) return;
      if (!s.hash && (T.old || s.fn || !s.ss || ev(w, s.cur || 'S.page') !== g.p)) ev(w, (s.fn || 'go') + '(' + JSON.stringify(g.p) + ')');
      T.ph = 1; T.p1 = Date.now(); return;
    }
    if (T.ph === 1) {   // ล้างตัวกรองเดิม เลือกแท็บตามที่กำหนด
      if (Date.now() - T.p1 < 200) return;
      if (g.js) { try { w.eval(g.js); } catch (e) { if (Date.now() - T.p1 < 15000) return; } }
      if (g.pre) { var b = [].slice.call(w.document.querySelectorAll('button,[role=tab],a')).filter(function (x) { return vis(x) && nrm(x.textContent).indexOf(g.pre) >= 0; })[0]; if (b) b.click(); else if (Date.now() - T.p1 < 12000) return; }
      T.ph = 2; T.p2 = Date.now(); return;
    }
    var wait = Date.now() - T.p2, r = wait < 250 ? null : seek(w, g, Number(T.v[0]));
    if (r && r.show) { T.sh = (T.sh || 0) + 1; if (T.sh <= 12) { r.show(); return; } if (r.n === null) r = null; }   // อยู่ในส่วนที่พับไว้: กางก่อน
    if (r && g.click && !T.ck && r.btn) { T.ck = 1; T.p2 = Date.now(); r.btn.click(); return; }
    if (!r || r.n === null) { if (g.z && wait > (T.ck ? 1200 : 4500) && !busyIn(w)) done(T, { el: null, n: 0 }); else if (wait > 14000) done(T, null); return; }
    if (r.n === T.last) T.same++; else { T.same = 0; T.last = r.n; }
    var eq = same(T, r.n); if (T.same < 2 || (!eq && (wait < 2600 || busyIn(w)) && wait < 12000)) return;
    if (!eq && T.old && !T.re && !limited(T.a) && !dirtyIn(w)) { T.re = 1; T.old = false; T.ready = undefined; T.ph = 0; T.ck = 0; T.same = 0; T.last = undefined; if (s.ss) try { sessionStorage.setItem(s.ss, g.p); } catch (e) {} w.location.reload(); return; }   // หน้าเปิดค้างไว้นาน: โหลดใหม่ 1 ครั้งก่อนสรุปว่าไม่ตรง
    done(T, r);
  }
  function same(T, n) { var b = Number(T.v[0]), c = T.go.cap; return Math.abs(b - n) < .051 || (c && b >= c && n >= c); }
  /** มีข้อมูลที่กรอกค้างไว้ในระบบนั้นหรือไม่ (ถามแบบเดียวกับตอนปิดหน้าต่าง) → ไม่โหลดหน้าใหม่ทับ */
  function dirtyIn(w) { try { var e = new w.Event('beforeunload', { cancelable: true }); w.dispatchEvent(e); if (e.defaultPrevented) return true; } catch (x) {} return ev(w, 'typeof S!=="undefined"&&!!((S.dirty&&(S.dirty===true||Object.keys(S.dirty).length))||(S.draft&&S.draft.items&&S.draft.items.length))') === true; }
  function busyIn(w) { return [].some.call(w.document.querySelectorAll('.phc-sk,.phc-spin,.sk,.skel,.loading'), vis); }
  /** หาเลขในหน้า → {el ที่ไฮไลต์, n เลขที่อ่านได้, btn ที่ต้องกด, show วิธีกาง} */
  function seek(w, g, want) {
    var d = w.document, q = function (s) { return [].slice.call(d.querySelectorAll(s)); }, rx = g.rx && new RegExp(g.rx), e, r, c, t, m;
    /* มือถือ: จำนวนคนอยู่หัวรายชื่อ */ if ((g.m || g.rows) && (e = d.querySelector((g.m || g.rows) + ' .m-cn')) && vis(e)) return { el: e, n: numOf(e.textContent) };
    if (g.ms && (e = q('.m-strip button').filter(function (x) { return vis(x) && nrm(x.textContent).indexOf(g.ms + ' ') === 0; })[0])) return { el: e, n: numOf(e.textContent), btn: e };
    if (g.mc && d.querySelector('#page-workspace .rw-rw') && !q('.rw-col').filter(vis).length) { c = q('.rw-rw' + g.mc).map(function (x) { return x.closest('.rw-rw'); }).filter(vis); if (!c.length && g.rw === 3 && (e = d.querySelector('[data-rw=sd]')) && vis(e)) return { el: e, n: null, show: function () { e.click(); } }; return { el: c[0] || null, n: c.length, first: 1 }; }
    if (g.rw) { var cols = q('.rw-col').filter(vis); e = cols[g.rw - 1]; if (!e) return null; if (g.rx) { c = q('.rw-col *').filter(function (x) { return e.contains(x) && !x.children.length && rx.test(nrm(x.textContent)); })[0] || null; if (!c) { m = rx.exec(nrm(e.textContent)); return { el: e.querySelector('header') || e, n: m ? numOf(m[1]) : 0 }; } return { el: c, n: numOf(rx.exec(nrm(c.textContent))[1]) }; } c = e.querySelector('header b') || e.querySelector('header'); return { el: e.querySelector('header') || e, n: numOf(c.textContent) }; }
    if (g.sel) { e = q(g.sel).filter(function (x) { return vis(x) && rx.test(nrm(x.textContent)); })[0]; if (!e) return null; m = rx.exec(nrm(e.textContent))[1]; return { el: e, n: g.sp ? m.split(g.sp).length : numOf(m) }; }
    if (g.rows) { e = d.querySelector(g.rows); if (!e || busyIn(w)) return null; t = nrm(e.textContent); m = g.tot && /แสดง\s*[\d,]+\s*จาก\s*([\d,]+)/.exec(t); r = [].filter.call(e.querySelectorAll('tbody tr'), function (x) { return x.cells.length > 1; }); if (!r.length && g.tot) r = e.querySelectorAll('[onclick*=openReq]'); return !r.length && !/ไม่มี|ไม่พบ|ยังไม่/.test(t) && !m ? null : { el: e, n: m ? numOf(m[1]) : r.length }; }
    if (g.col) { var T0 = q('table').filter(vis)[0]; if (!T0) return null; r = [].filter.call(T0.tBodies[0].rows, function (x) { return x.cells.length > g.col && !/^รวม/.test(nrm(x.cells[0].textContent)); }); if (!r.length) return null; return { el: (T0.tHead && vis(T0.tHead) && T0.tHead.rows[0].cells[g.col]) || r[0].cells[g.col], all: r.map(function (x) { return x.cells[g.col]; }), n: r.reduce(function (s, x) { return s + (numOf(x.cells[g.col].textContent) || 0); }, 0) }; }
    if (g.row || g.rl) {
      r = q('table tr').filter(function (x) { var h = x.cells[0] && nrm(x.cells[0].textContent), h2 = h + ' '; return h && (g.row ? h === g.row || h2.indexOf(g.row + ' ') === 0 || (x.cells[1] && nrm(x.cells[1].textContent).indexOf(g.row + ' ') === 0) : h === g.rl || h.indexOf(g.rl + ' ') === 0 || h.indexOf(g.rl + '(') === 0); });
      var eqv = function (x) { return g.rl && x.cells[g.td] && numOf(x.cells[g.td].textContent) === want; }; r = r.filter(function (x) { return vis(x) && eqv(x); })[0] || r.filter(vis)[0] || r[0]; if (!r || !r.cells[g.td]) return null; c = r.cells[g.td];
      if (!vis(c)) return { el: vis(r) ? r : c, n: numOf(c.textContent), show: unfold(d, r, c) };
      return { el: c, n: numOf(c.textContent) === null && /^[-–]/.test(nrm(c.textContent)) ? 0 : numOf(c.textContent) };
    }
    if (g.card) { e = q('article.svc').filter(function (x) { var h = x.querySelector('h3'); return vis(x) && h && nrm(h.textContent) === nrm(g.card); })[0]; c = e && e.querySelector('.cnt'); m = c && /ตอบแล้ว\s*([\d,]+)/.exec(spaced(c)); return m ? { el: c, n: numOf(m[1]) } : null; }
    // ข้อความ: ชิ้นเล็กที่สุดที่ขึ้นต้นด้วยชื่อนั้นและมีเลข
    var best = null, bs = 1e9; q('button,a,div,li,span,td,p,h3,h4,label,section,article,small,strong,i,em,b').forEach(function (x) {
      var s0 = x.textContent; if (s0.length > g.l.length + 400) return; var s = nrm(s0), k = s.indexOf(g.l); if (k < 0 || s.length > g.l.length + 90) return;
      var rest = s.slice(k + g.l.length), pre = s.slice(0, k); if (!g.rx && !/\d/.test(rest + pre)) return;
      if (g.rx && !rx.test(spaced(x))) return;
      if (x.closest('.m-list,.m-cd,[onclick*=openFile]')) return;   // ชื่อคน: ห้ามกด
      if (/[\u0E00-\u0E7FA-Za-z]$/.test(pre) || /^[\u0E30-\u0E4E]/.test(rest)) return;   // เป็นส่วนหนึ่งของคำอื่น
      if (/^[\u0E00-\u0E7FA-Za-z]/.test(rest) && !/^(ราย|คน|ครั้ง|ใบ|จุด|นัด|แบบ)/.test(rest) && !/^\S{0,30}\d/.test(rest)) return;
      var sc = s.length + (/[\u0E00-\u0E7FA-Za-z]/.test(pre) ? 60 : 0) + (/^[\u0E00-\u0E7FA-Za-z]/.test(rest) ? 40 : 0) + (x.closest('nav,aside,header.top,.sidebar,.phc-side') ? 500 : 0) + (g.click && !x.closest('button,[role=tab],a') ? 200 : 0) + (x.closest('tbody') ? 150 : 0); if (sc > bs || !vis(x)) return; if (sc < bs || (best && best.contains(x))) { best = x; bs = sc; }
    });
    if (!best) { var sh = q('.m-fo:not(.open)').filter(function (x) { return nrm(x.textContent).indexOf(g.l) >= 0; })[0]; return sh ? { el: null, n: null, show: function () { sh.querySelector('.m-fh').click(); } } : null; }
    t = spaced(best); if (t.indexOf(g.l) < 0) t = nrm(best.textContent); var at = t.indexOf(g.l), aft = t.slice(at + g.l.length), bef = t.slice(0, at);
    var n = g.rx ? numOf(rx.exec(t)[1]) : numOf(aft) !== null ? numOf(aft) : numOf(bef);
    return { el: best, n: n, btn: best.closest('button,[role=tab],a') || best };
  }
  /** รายงานของ NCDs บนมือถือพับเป็นกลุ่ม: เลือกกลุ่มโรคและกางข้อหลักให้ */
  function unfold(d, r, c) { return function () { var fo = c.closest('.m-fo:not(.open)'); if (fo) { fo.querySelector('.m-fh').click(); return; } var t = c.closest('table'), tabs = t.parentNode.querySelectorAll('.m-olt button'); if (c.dataset.g !== undefined && tabs[c.dataset.g] && !tabs[c.dataset.g].classList.contains('on')) { tabs[c.dataset.g].click(); return; } if (r.classList.contains('off')) { var h = [].filter.call(t.tBodies[0].rows, function (x) { return x.dataset.f === r.dataset.p; })[0]; if (h) { h.click(); return; } } r.classList.remove('off'); }; }
  var HIT = '.phc-hit{outline:4px solid #15703A!important;outline-offset:2px;border-radius:10px;scroll-margin:90px;animation:phcHit 1.5s ease-out 1}.phc-hit-c{outline-offset:-3px;background:#EAF6EC!important}@keyframes phcHit{0%,55%{outline-color:#E07B24}}@media (prefers-reduced-motion:reduce){.phc-hit{animation:none}}';
  function mark(T, r) {
    var d = frameOf(T.a).contentWindow.document, st = d.getElementById('phc-hit-css'); if (!st) { st = d.createElement('style'); st.id = 'phc-hit-css'; st.textContent = HIT; d.head.appendChild(st); }
    [].forEach.call(d.querySelectorAll('.phc-hit'), function (x) { x.classList.remove('phc-hit', 'phc-hit-c'); });
    (r.all || [r.el]).forEach(function (x) { x.classList.add('phc-hit'); if (d.defaultView.getComputedStyle(x).display === 'table-cell') x.classList.add('phc-hit-c'); });
    r.el.scrollIntoView({ block: r.el.getBoundingClientRect().height > d.documentElement.clientHeight * .6 ? 'start' : 'center', inline: 'center' }); if (!document.documentElement.classList.contains('gw7-still')) window.scrollTo(0, 0);
  }
  function done(T, r) {
    stop(); var s = SYS[T.a], u = T.u ? ' ' + esc(T.u) : '', was = '<b>' + fm(T.v[0]) + u + '</b>', from = T.pres ? 'จอนำเสนอ' : 'กระดาน', lim = limited(T.a);
    if (!r) { ribbon(T, 'n', '<b>หาเลขนี้ในหน้าไม่พบ</b> ' + from + 'นับได้ ' + was + ' (' + esc(T.t) + ')' + (lim ? ' อาจอยู่นอกส่วนที่บัญชีนี้ดูแล' : '')); return; }
    if (r.el) mark(T, r);
    var now = '<b>' + fm(r.n) + u + '</b>', of = T.v[1] !== undefined && T.v[1] !== null && !T.row ? ' จาก ' + fm(T.v[1]) + u : '';
    if (same(T, r.n)) { ribbon(T, 'k', '<b>ตรงกับ' + from + '</b> ' + esc(T.t) + ' ' + was + of + (T.go.cap && T.v[0] >= T.go.cap ? ' หน้านี้แสดงได้สูงสุด ' + T.go.cap : '') + (r.first && r.n > 1 ? ' กรอบเขียวคือใบแรก' : T.w && !T.row ? '<span>, ' + esc(T.w) + '</span>' : '')); return; }
    if (lim) { ribbon(T, 'n', '<b>หน้านี้แสดงเฉพาะส่วนที่คุณดูแล</b> ' + now + ' ส่วน' + from + 'นับทั้งศูนย์ ' + was); return; }
    if (T.pres) { ribbon(T, 'n', '<b>มีข้อมูลใหม่หลังเริ่มนำเสนอ</b> จอนำเสนอ ' + was + ' ตอนนี้ ' + now + ' จอนำเสนอยังใช้เลขชุดเดิมจนจบ'); return; }
    ribbon(T, 'n', '<b>ระบบมีข้อมูลใหม่กว่า</b> กระดานนับได้ ' + was + ' ตอนนี้ ' + now + ' กำลังปรับกระดานให้ตรง');
    if (T.i && S.rows[T.a] && S.rows[T.a].num && S.rows[T.a].num[T.i]) S.rows[T.a].num[T.i][0] = r.n;
    P.api('board.check', { token: P.token(), app: T.a }).then(function (x) { if (x && x.ok && x.row) put(x.row); if (rib && rib.T === T) { var z = resolve(T.key); ribbon(T, z && Math.abs(z.v[0] - r.n) < .051 ? 'k' : 'n', z && Math.abs(z.v[0] - r.n) < .051 ? '<b>ปรับกระดานให้ตรงแล้ว</b> ' + esc(T.t) + ' เดิม ' + was + ' ตอนนี้ ' + now : '<b>เลขยังไม่ตรงกัน</b> กระดาน ' + (z ? fm(z.v[0]) : '–') + u + ' หน้านี้ ' + now + ' แจ้งผู้ดูแลระบบได้'); } });
  }
  function ribbon(T, k, html) {
    var v = $(SYS[T.a].view), f = frameOf(T.a); if (!rib || rib.el.parentNode !== v) { ribOff(); var e = document.createElement('div'); e.className = 'b-rib'; e.setAttribute('role', 'status'); v.insertBefore(e, f); rib = { el: e }; e.addEventListener('click', function (x) { var b = x.target.closest('button'); if (!b) return; if ('x' in b.dataset) ribOff(); else back(); }); }
    rib.T = T; rib.el.className = 'b-rib ' + k; rib.el.innerHTML = '<div><p>' + html + '</p><button type="button" class="b-btn" data-r>กลับ<span>' + (T.pres ? 'จอนำเสนอ' : 'กระดาน') + '</span></button><button type="button" class="b-rx" data-x aria-label="ปิดแถบนี้">×</button></div>';
    window.dispatchEvent(new Event('resize'));
  }
  function ribOff() { if (!rib) return; rib.el.remove(); rib = null; window.dispatchEvent(new Event('resize')); }
  function back() { P.backTo(null); open(true); }

  // ---------------------------------------------------------------------
  // ตรวจก่อนนำเสนอ: นับใหม่ทีละระบบ เทียบกับคำสั่งของหน้าในระบบนั้น
  // ---------------------------------------------------------------------
  var ck = null, CK = null;
  function check() {
    if (!ck) { ck = document.createElement('div'); ck.className = 'b-mdl'; ck.hidden = true; document.body.appendChild(ck); ck.addEventListener('click', ckClick); ck.addEventListener('change', function (e) { var k = e.target.dataset.a; if (!k) return; if (e.target.checked) delete S.off[k]; else S.off[k] = 1; try { localStorage.setItem('phc37.board.off', JSON.stringify(S.off)); } catch (x) {} ckRun(); ckDraw(); }); }
    CK = { r: {}, n: 0, id: Date.now() }; ck.hidden = false; ckRun(); ckDraw(); var b = ck.querySelector('[data-close]'); if (b) b.focus();
  }
  function ckApps() { return S.order.filter(function (a) { return !lock(a); }); }
  function ckRun() {   // ทำพร้อมกันไม่เกิน 2 ระบบ · ระบบที่ไม่ได้เลือก ไม่ต้องนับ
    var K = CK, next = ckApps().filter(function (a) { return !S.off[a] && !K.r[a]; });
    while (K.n < 2 && next.length) (function (a) {
      K.n++; K.r[a] = { s: 'run' };
      P.api('board.check', { token: P.token(), app: a }).then(function (r) {
        K.n--; if (CK !== K) return;
        if (!r || !r.ok || !r.row || r.row.err || !r.row.num) K.r[a] = { s: 'err' };
        else { put(r.row); delete S.pend[a]; K.r[a] = { s: 'ok', bad: (r.bad || []).filter(function (x) { return CAT[a].it[x.id]; }) }; }
        ckRun(); ckDraw();
      });
    })(next.shift());
  }
  function ckDraw() {
    if (!CK || ck.hidden) return; var A = ckApps(), on = A.filter(function (a) { return !S.off[a]; }), dn = on.every(function (a) { return CK.r[a] && CK.r[a].s !== 'run'; }), ok = on.filter(function (a) { return CK.r[a] && CK.r[a].s === 'ok'; }), box = ck.querySelector('.ck'), y = box ? box.scrollTop : 0, fa = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : '', B = [];
    on.forEach(function (a) { var r = CK.r[a]; if (r && r.bad) r.bad.forEach(function (x) { B.push([a, x]); }); });
    ck.innerHTML = '<div role="dialog" aria-modal="true" aria-label="ตรวจตัวเลขก่อนนำเสนอ"><header><h2>ตรวจตัวเลขก่อนนำเสนอ</h2><p>' + (dn ? 'นับใหม่และเทียบกับหน้าของแต่ละระบบแล้ว เลือกระบบที่จะนำเสนอได้' : 'กำลังนับใหม่ และเทียบกับหน้าของแต่ละระบบ') + '</p></header><div class="ck">' + A.map(function (a) { var r = CK.r[a], h = S.off[a] ? '<em>ไม่นำเสนอ</em>' : !r || r.s === 'run' ? '<em>' + (r ? 'กำลังเทียบ' : 'รอคิว') + '</em>' : r.s === 'err' ? '<em class="f">นับไม่ได้ ไม่ขึ้นจอ</em>' : r.bad.length ? '<em class="f">ไม่ตรง ' + r.bad.length + ' ตัว</em>' : '<em class="k">ตรงทั้ง ' + ids(a).length + ' ตัว</em>'; return '<label><input type="checkbox" data-a="' + a + '"' + (S.off[a] ? '' : ' checked') + '><span>' + esc(SYS[a].n) + '</span>' + h + '</label>'; }).join('') + '</div>' +
      (dn && B.length ? '<div class="bw">' + B.map(function (b) { var x = CAT[b[0]].it[b[1].id]; return '<div class="bad"><p><b>' + esc(SYS[b[0]].n) + ' ' + esc(x.t) + '</b> กระดาน ' + fm(b[1].b[0]) + ' ' + esc(x.u) + ' แต่ในระบบ ' + fm(b[1].p[0]) + ' ' + esc(x.u) + ' ตัวนี้จะไม่ขึ้นจอนำเสนอ</p><button type="button" class="b-btn" data-fix="' + b[0] + '.' + b[1].id + '">ใช้เลขของระบบ</button></div>'; }).join('') + '</div>' : '') +
      '<footer>' + (on.some(function (a) { return CK.r[a] && CK.r[a].s === 'err'; }) && dn ? '<button type="button" class="b-btn" data-try>ลองนับอีกครั้ง</button>' : '') + '<button type="button" class="b-btn" data-close>ปิด</button><button type="button" class="b-btn p" data-start' + (dn && ok.length ? '' : ' disabled') + '>เริ่มนำเสนอ</button></footer></div>';
    ck.querySelector('.ck').scrollTop = y; if (fa) { var q = ck.querySelector('[data-a="' + fa + '"]'); if (q) q.focus(); }
  }
  function ckClose() { ck.hidden = true; CK = null; all(); $('b-show').focus(); }
  function ckClick(e) {
    if (e.target === ck) { ckClose(); return; } var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if ('close' in d) ckClose();
    else if (d.fix) { var m = d.fix.split('.'), r = CK.r[m[0]]; r.bad = r.bad.filter(function (x) { if (x.id === m[1]) S.rows[m[0]].num[x.id] = x.p; return x.id !== m[1]; }); ckDraw(); }
    else if ('try' in d) { Object.keys(CK.r).forEach(function (a) { if (CK.r[a].s === 'err') delete CK.r[a]; }); ckRun(); ckDraw(); }
    else if ('start' in d) begin();
  }

  // ---------- โหมดนำเสนอ (เลขล็อกไว้ชุดเดียวจนจบ) ----------
  var pr = null, tm = 0;
  function begin() {
    var z = { n: {}, l: {}, h: {}, at: new Date(), L: [] };
    ckApps().forEach(function (a) { var r = CK.r[a]; if (S.off[a] || !r || r.s !== 'ok') return; z.n[a] = JSON.parse(JSON.stringify(S.rows[a].num)); z.l[a] = JSON.parse(JSON.stringify(S.rows[a].lst || {})); r.bad.forEach(function (x) { z.h[a + '.' + x.id] = 1; }); z.L.push(a); });
    ck.hidden = true; CK = null; S.at = Date.now(); S.fz = z; z.L = z.L.filter(function (a) { return ids(a).length; }); S.sl = 0; pres();
    try { var f = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (f && f.catch) f.catch(function () {}); } catch (e) {}
  }
  function pres() {
    if (!pr) { pr = document.createElement('div'); pr.className = 'b-pres'; pr.setAttribute('role', 'dialog'); pr.setAttribute('aria-label', 'โหมดนำเสนอ'); document.body.appendChild(pr); pr.addEventListener('click', click); }
    pr.hidden = false; document.body.style.overflow = 'hidden'; slide(); var b = pr.querySelector('[data-p="1"]'); if (b) b.focus();
  }
  function lead(a) { return has(a, CAT[a].main) ? CAT[a].main : ids(a)[0]; }
  function slide() {
    var L = S.fz.L, n = L.length + 1, h; S.sl = (S.sl + n) % n;
    if (!S.sl) h = '<div class="in"><div><p class="gp">ศูนย์บริการสาธารณสุข 37</p><h2>ภาพรวมทั้งศูนย์ ปีงบประมาณ ' + fyNo() + '</h2></div><div class="b-all">' + GR.map(function (g, gi) { var A = L.filter(function (a) { return SYS[a].g === gi; }); return A.length ? '<div><h3>' + g + '</h3>' + A.map(function (a) { var i = lead(a), x = CAT[a].it[i], v = nums(a)[i]; return tap(a, a + '.' + i, 'al', '<span>' + esc(SYS[a].n) + '<small>' + esc(i === CAT[a].main ? CAT[a].mt : x.t) + (x.pc && v[1] ? ' จาก ' + fm(v[1]) + ' ' + esc(x.u) : '') + '</small></span><b>' + fm(v[0]) + '</b>'); }).join('') + '</div>' : ''; }).join('') + '</div></div>';
    else { var a = L[S.sl - 1], i = lead(a), x = CAT[a].it[i], v = nums(a)[i], R = ids(a).filter(function (k) { return k !== i; }); h = '<div class="in two"><div><p class="gp">' + GR[SYS[a].g] + '</p><h2>' + esc(SYS[a].f) + '</h2>' + tap(a, a + '.' + i, 'big', '<b>' + fm(v[0]) + '<em>' + (v[1] !== undefined && v[1] !== null ? 'จาก ' + fm(v[1]) + ' ' : '') + esc(x.u) + '</em></b><span>' + esc(x.t) + (x.pc && v[1] ? ' ' + pc(a, v) : '') + '</span><small>' + esc(wt(a, x)) + '</small>') + '</div>' + (R.length ? '<div class="pn">' + R.map(function (k) { return nrow(a, k); }).join('') + '</div>' : '') + '</div>'; }
    pr.innerHTML = h + '<footer><p>เลขชุดเดียวกันทั้งหมด นับ' + stamp(S.fz.at).replace('วันนี้ ', dTh(today()) + ' ').replace(/^/, ' ') + ' กดตัวเลขเพื่อเปิดหน้าของระบบ</p><button type="button" data-p="-1" aria-label="ก่อนหน้า">‹</button><span>' + (S.sl + 1) + ' / ' + n + '</span><button type="button" data-p="1" aria-label="ถัดไป">›</button><button type="button" data-auto>' + (tm ? 'หยุด' : 'เล่นเอง') + '</button><button type="button" data-endp>จบ</button></footer>';
  }
  function turn(d) { S.sl += d; slide(); }
  function auto(x) { clearInterval(tm); tm = x ? setInterval(function () { if (pr && !pr.hidden) turn(1); }, 9000) : 0; }
  function endPres() { auto(0); S.fz = null; if (pr) pr.hidden = true; document.body.style.overflow = ''; try { if (document.fullscreenElement) { var f = document.exitFullscreen(); if (f && f.catch) f.catch(function () {}); } } catch (e) {} if (S.data) all(); }
  document.addEventListener('keydown', function (e) {
    if (ck && !ck.hidden) { if (e.key === 'Escape') ckClose(); return; }
    if (!pr || pr.hidden) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { auto(0); turn(1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { auto(0); turn(-1); } else if (e.key === 'Escape') endPres();
  });

  // ---------- กด ----------
  function click(e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.o) { auto(0); openKey(d.o); return; }
    if ('back' in d) { P.goHome(); return; }
    if ('again' in d) { load(false); return; }
    if (b.id === 'b-upd') { load(true); return; }
    if (b.id === 'b-show') { check(); return; }
    if (b.id === 'b-gear' || b.id === 'b-gear2') { settings(); return; }
    if (d.k) { S.cur = d.k; root.querySelectorAll('.b-cell[data-k]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.k === S.cur); }); pane(); if (S.w) scrollPane(); return; }
    if ('rep' in d) { stop(); openSystem(S.cur, SYS[S.cur].hash && S.data.isSuper ? 'all' : ''); return; }
    if ('see' in d) { S.see = !S.see; see(); return; }
    if ('all' in d) { S.all = !S.all; comm(); return; }
    if (d.p) { auto(0); turn(Number(d.p)); return; }
    if ('auto' in d) { auto(!tm); slide(); return; }
    if ('endp' in d) endPres();
  }
  function scrollPane() {
    var p = $('b-pane'), still = document.documentElement.classList.contains('gw7-still'), y = p.getBoundingClientRect().top, how = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (still) root.scrollTo({ top: root.scrollTop + y - root.getBoundingClientRect().top - 10, behavior: how }); else window.scrollTo({ top: window.pageYOffset + y - 84, behavior: how });
  }
  /** เปิดระบบ · กลับหน้าหลักจากระบบนั้น = กลับมาที่กระดาน */
  function openSystem(a, page, loaded) {
    var s = SYS[a], menu = ((P.profile() || {}).menus || []).filter(function (m) { return String(m.key).toLowerCase() === s.menu; })[0];
    if (!window[s.m]) { P.toast('โหลดหน้าไม่สำเร็จ กรุณารีเฟรช', 'err'); return; }
    if (page && s.ss && !loaded) { try { sessionStorage.setItem(s.ss, page); } catch (e) {} }
    P.backTo('board'); window[s.m].open(s.hash ? page : menu);
  }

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
    build(); stop(); ribOff(); P.show('view-board'); P.setPage('board', 'กระดานภาพรวม'); bar(); S.w = null; size();
    if (!back) { try { history.pushState({ phc37View: 'board' }, ''); } catch (e) {} if (!document.documentElement.classList.contains('gw7-still')) window.scrollTo(0, 0); }
    if (S.fz) { pres(); return; }
    if (!S.data || Date.now() - S.at > 5 * 60000) load(false); else all();
  }
  /** มือถือ: แถบบนแบบนิ่ง (ปุ่มกลับ + นับใหม่ + นำเสนอ) */
  var mq = window.matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 932px) and (max-height: 600px)');
  function bar() {
    if (!P.viewBar) return; var R = []; if (S.data && mq.matches) { R.push({ svg: ico(I.again, 23), label: 'นับใหม่ทุกระบบ', fn: function () { if (!S.rec) { P.toast('กำลังนับใหม่ทุกระบบ', 'ok'); load(true); } } }); if (live().length) R.push({ svg: ico(I.show, 23), label: 'นำเสนอ', fn: check }); }
    P.viewBar('view-board', mq.matches ? { title: 'กระดานภาพรวม', back: function () { P.goHome(); }, backLabel: 'กลับหน้าหลัก', right: R } : null);
  }
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { if (ready && !root.hidden) { bar(); size(); } });
  document.addEventListener('phc37:view', function (e) {
    var v = e.detail; if (rib && rib.el.parentNode.id !== v) { stop(); ribOff(); }
    if (v !== 'view-board' && ck && !ck.hidden) { ck.hidden = true; CK = null; }
    if (v === 'view-home' && S.fz) endPres();   // ออกไปหน้าหลัก = จบการนำเสนอ
    if (v === 'view-login') window.PHC37Board.clear();   // ออกจากระบบ = ไม่ค้างตัวเลขไว้ให้คนถัดไป
  });
  window.PHC37Board = { open: open, clear: function () { S.fz = null; if (pr) pr.hidden = true; S.data = null; S.rows = {}; S.order = []; S.cur = ''; document.body.style.overflow = ''; }, find: function (key) { openKey(key); }, catalog: function () { return { sys: SYS, cat: CAT, state: S, chart: chartOf, resolve: resolve }; } };
})();
