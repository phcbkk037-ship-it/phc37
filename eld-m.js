/* PHC37 ELD-M 1.0.0 (PWA 2.83.0 · 31/12/2569) — ระบบผู้สูงอายุ หน้าจอมือถือ "แบบนิ่ง" (โครงและแบบกลางจาก mkit 1.2)
   ทับเฉพาะการแสดงผลตอน MK.on (มือถือ / ไอแพตแนวตั้ง) · คำสั่ง กติกา สิทธิ์ การบันทึก ใช้ของ eld.html เดิมทั้งหมด · หน้าคอมพิวเตอร์ทำงานเหมือนเดิม
   ไม่มีคำขอข้อมูลเพิ่ม */
const EM = { more: false, sec: '', hold: false };
(function () {
  const O = { setNav, loading, errBox, updateBadges, renderRegistry, drawRegistry, drawBoardShell, drawBoard, drawFollowShell, drawFollow, renderFile, drawReport, drawCompare, renderSettings, renderDashboard, dirtyInfo, switchFy, confirmLeave };
  const box = $('content'), I = MK.icon, tag = MK.tag, on = () => MK.on;
  const TONE = { success: 'g', warning: 'y', danger: 'r', info: 'b', neutral: 'w' };
  const adlTag = (l, s) => l ? tag(ADL_TH[l] + (s !== undefined && s !== '' ? ' (' + s + ')' : ''), TONE[ADL_TONE[l]]) : '';
  const stTag = (st, d, r) => st === 'COMPLETE' ? tag('ประเมินครบ', 'g') : (st === 'INCOMPLETE' ? tag('ยังไม่ครบ ' + d + '/' + r, 'y') : tag('ยังไม่ประเมิน', 'w'));
  const RES = { NORMAL: ['ปกติ', 'g'], RISK: ['เสี่ยง', 'y'], ABNORMAL: ['ผิดปกติ', 'r'], UNABLE: ['ประเมินไม่ได้', 'w'], REVIEW: ['ต้องตรวจซ้ำ', 'y'], REDO: ['ต้องทำใหม่', 'y'] };
  const line = a => a.filter(Boolean).join(' · ');
  const TT = { dashboard: 'ผู้สูงอายุ', registry: 'ทะเบียน', board: 'ประเมินประจำปี', follow: 'ต้องติดตาม', reports: 'รายงาน', settings: 'ตั้งค่า' };
  const dashOff = () => !!(window.PHC37_OFF && PHC37_OFF());

  /* ---------- โครงหน้า ---------- */
  function nav() {
    if (!on() || !S.user) return;
    const F = S.dash && S.dash.follow ? followCnt(S.dash.follow, S.user.groupKey) : { open: 0 };
    const x = [{ k: 'registry', t: 'ทะเบียน', ic: 'user', go: "go('registry')" }, { k: 'board', t: 'ประเมิน', ic: 'check', go: "go('board')" }];
    if (can('add')) x.push({ k: 'add', t: 'ลงทะเบียนผู้สูงอายุ', plus: 1, go: 'elderForm()' });
    x.push({ k: 'follow', t: 'ติดตาม', ic: 'flag', n: F.open > 99 ? '99+' : F.open, go: "go('follow')" }, { k: 'more', t: 'เพิ่มเติม', ic: 'more', go: 'EM.showMore()' });
    const p = S.page === 'file' ? S.back : S.page, has = x.some(i => i.k === p); MK.nav(x, has ? p : 'more', has && S.page !== 'file');
  }
  EM.showMore = () => MK.menu('เพิ่มเติม', [dashOff() ? null : ['ภาพรวม', "go('dashboard')", 'home'], ['รายงาน', "go('reports')", 'chart'], can('edit') ? ['ตั้งค่า', "go('settings')", 'gear'] : null, ['กลับเมนูหลัก PHC37', 'goGateway()', 'home']]);
  /** หน้าที่วาดเอง */
  function put(o, html, wide) { box.classList.remove('m-legacy', 'm-na'); MK.page(o); MK.put('<div class="m-bd' + (wide ? ' wide' : '') + '">' + html + '</div>'); }
  /** หน้าเดิม (ภาพรวม รายงาน ตั้งค่า): แถบเดียวกัน เนื้อหาเดิม ตารางกลายเป็นการ์ด */
  function legacy(o, draw) { MK.page(o); box.classList.add('m-legacy', 'm-na'); draw(); }
  const base = p => ({ key: p, title: TT[p], back: p === 'registry' ? 'goGateway()' : (p === 'board' || p === 'follow' ? "go('registry')" : 'EM.showMore()'), backLabel: p === 'registry' ? 'กลับหน้าหลัก' : 'กลับ' });
  const strip = (it, cur, fn, l) => MK.strip(it, cur, fn, l).replace('class="m-strip"', 'class="m-strip lt"');
  const showStrip = () => { const a = box.querySelector('.m-strip .on'), p = a && a.parentNode; if (p) p.scrollLeft = Math.max(0, a.offsetLeft - p.offsetLeft - (p.clientWidth - a.offsetWidth) / 2); };

  setNav = function (page) { O.setNav(page); if (page !== 'file') EM.sec = ''; if (!on()) return; box.classList.remove('m-na'); nav(); };
  loading = function (m) { if (on()) { box.classList.add('m-legacy'); if (S.page !== 'file') MK.page(Object.assign(base(S.page), topOf(S.page))); else if (!S.file) MK.page({ key: 'file', title: 'แฟ้มผู้สูงอายุ', back: "go('" + S.back + "')" }); } O.loading(m); };
  errBox = function (e) { if (on()) box.classList.add('m-legacy'); O.errBox(e); };
  updateBadges = function () { O.updateBadges(); nav(); };
  /** แถบค้นหา/ปุ่มขวา ของแต่ละหน้า (คงที่ทุกครั้งที่วาด แถบจึงไม่กระพริบ) */
  function topOf(p) {
    if (p === 'registry') return { sub: MK.find('ค้นหาชื่อ HN เบอร์โทร', 'EM.q', 'EM.filt()'), right: [{ ic: 'print', label: 'พิมพ์ทะเบียน', go: 'printRegistry()' }, { ic: 'sync', label: 'โหลดล่าสุด', go: 'loading();loadList(true).then(()=>renderRegistry())' }] };
    if (p === 'board') return { sub: MK.find('ค้นหาชื่อ HN เลขทะเบียน', 'EM.q', 'EM.filt()'), right: [{ ic: 'print', label: 'พิมพ์รายชื่อ', go: 'printBoard()' }] };
    if (p === 'follow') return { sub: MK.find('ค้นหาชื่อ HN เรื่อง', 'EM.q', 'EM.filt()'), right: [{ ic: 'print', label: 'พิมพ์รายการ', go: 'printFollow()' }] };
    if (p === 'reports') return { sub: MK.strip([['year', 'สรุปปีงบ'], ['compare', 'เทียบปีก่อน']], S.reportTab || 'year', 'EM.rtab', 'ชนิดรายงาน'), right: [{ ic: 'print', label: 'พิมพ์รายงาน', go: () => (S.reportTab === 'compare' ? printCompare : printReport)() }, { ic: 'filter', label: 'ตัวกรอง', go: 'EM.filt()', on: MK.filtN(defs(), vals()) > 0 }] };
    return {};
  }
  let qt; EM.q = v => { const p = S.page; (p === 'registry' ? S.filters : (p === 'board' ? S.bf : S.ff)).q = v; clearTimeout(qt); qt = setTimeout(() => { MK.listReset(p); box.scrollTop = 0; ({ registry: drawRegistry, board: drawBoard, follow: drawFollow }[p] || (() => 0))(); }, 120); };

  /* ---------- ตัวกรอง (ปุ่มเดียว เปิดแผ่น) ---------- */
  const comm = rows => [['', 'ทุกชุมชน']].concat(commNames(rows).map(c => [c, c]));
  const wg = (t, all) => [['', t]].concat(all.map(w => [w.key, w.name + (w.key === S.user.groupKey ? ' (กลุ่มของฉัน)' : '')]));
  function defs() {
    if (S.page === 'registry') return [
      { k: 'l', l: 'กลุ่ม ADL', o: [['', 'ทั้งหมด'], ['SOCIAL', 'ติดสังคม'], ['HOMEBOUND', 'ติดบ้าน'], ['BEDBOUND', 'ติดเตียง'], ['NONE', 'ยังไม่มีผล']] },
      { k: 'c', l: 'ชุมชน', sel: 1, o: comm(S.list) },
      { k: 's', l: 'สถานะในทะเบียน', def: 'ACTIVE', o: [['ACTIVE', 'อยู่ในทะเบียน'], ['INACTIVE', 'จำหน่ายแล้ว'], ['', 'ทั้งหมด']] },
      { k: 'g', l: 'ลงทะเบียนโดย', sel: 1, o: [['', 'ทุกกลุ่มงาน']].concat([...new Set(S.workgroups.map(w => w.key).concat(S.list.map(r => r.CreatedByGroup).filter(Boolean)))].map(k => [k, grpName(k)])) },
      { k: 'src', l: 'แหล่งที่มาของผลประเมิน', o: [['', 'ทั้งหมด'], ['SYSTEM', 'บันทึกในระบบ'], ['EXCEL', 'นำเข้าจาก Excel'], ['APPROX', 'วันเกิดโดยประมาณ']] }];
    if (S.page === 'board') return [{ k: 'adl', l: 'กลุ่ม ADL', o: [['', 'ทั้งหมด'], ['SOCIAL', 'ติดสังคม'], ['HOMEBOUND', 'ติดบ้าน'], ['BEDBOUND', 'ติดเตียง']] }, { k: 'c', l: 'ชุมชน', sel: 1, o: comm(S.board.rows) }, { k: 'fy', l: 'ปีงบประมาณ', def: S.dash.fy, o: S.board.fyOptions.map(y => [y, 'ปีงบ ' + y]) }];
    if (S.page === 'follow') return [{ k: 'g', l: 'กลุ่มงานที่รับผิดชอบ', sel: 1, def: S.user.groupKey || '', o: wg('ทุกกลุ่มงาน', S.workgroups) }, { k: 'c', l: 'ชุมชน', sel: 1, o: comm(S.follow.rows) }];
    const cmp = S.reportTab === 'compare', R = (cmp ? S.cmp : S.report) || { fyOptions: S.fyOptions, groupOptions: [], communities: [] }, go = wg('ทุกกลุ่มงาน', S.workgroups);
    const d = [{ k: 'fy', l: 'ปีงบประมาณ', def: S.dash.fy, o: [...new Set(R.fyOptions.concat([S.dash.fy]))].sort((a, b) => b - a).map(y => [y, 'ปีงบ ' + y]) }];
    if (cmp) d.push({ k: 'base', l: 'เทียบกับ', sel: 1, def: R.fy - 1, o: [...new Set(R.fyOptions.filter(y => y < R.fy).concat([R.fy - 1]))].sort((a, b) => b - a).map(y => [y, 'ปีงบ ' + y]) }, { k: 'c', l: 'ชุมชน', sel: 1, o: [['', 'ทุกชุมชน']].concat((R.communities || []).map(c => [c, c])) });
    d.push({ k: 'g', l: 'ประเมินโดย', sel: 1, o: go }, { k: 'rg', l: 'ลงทะเบียนโดย', sel: 1, o: go });
    if (!cmp) d.push({ k: 'src', l: 'แหล่งที่มา', o: [['', 'ทั้งหมด'], ['SYSTEM', 'บันทึกในระบบ'], ['EXCEL', 'นำเข้าจาก Excel']] });
    return d;
  }
  function vals() {
    const p = S.page; if (p === 'registry') return S.filters; if (p === 'board') return { adl: S.bf.adl || '', c: S.bf.c, fy: S.board ? S.board.fy : S.dash.fy }; if (p === 'follow') return { g: S.ff.g || '', c: S.ff.c };
    return S.reportTab === 'compare' ? { fy: S.cmpFy || S.dash.fy, base: S.cmpBase || (S.cmpFy || S.dash.fy) - 1, c: S.cmpComm || '', g: S.rg || '', rg: S.rrg || '' } : { fy: S.reportFy || S.dash.fy, g: S.rg || '', rg: S.rrg || '', src: S.rsrc || '' };
  }
  const withF = (o, v, fn) => { const k = Object.assign({}, o); Object.assign(o, v); try { return fn(); } finally { Object.keys(o).forEach(x => delete o[x]); Object.assign(o, k); } };
  EM.filt = function () {
    const p = S.page; if ((p === 'registry' && !S.list) || (p === 'board' && !S.board) || (p === 'follow' && !S.follow)) return;
    const n = { registry: v => withF(S.filters, v, () => regRows().length), board: v => withF(S.bf, { adl: v.adl, c: v.c }, () => boardM().length), follow: v => withF(S.ff, v, () => new Set(followRows().map(r => r.ElderID)).size) }[p];
    MK.filters('ตัวกรอง', defs(), vals(), n, v => {
      MK.listReset(p); box.scrollTop = 0;
      if (p === 'registry') { Object.assign(S.filters, v); renderRegistry(); }
      else if (p === 'board') { S.bf.adl = v.adl; S.bf.c = v.c; const fy = Number(v.fy); if (fy !== S.board.fy) { S.boardFy = fy; renderBoard(); } else drawBoardShell(); }
      else if (p === 'follow') { Object.assign(S.ff, v); drawFollowShell(); }
      else { S.rg = v.g; S.rrg = v.rg; if (S.reportTab === 'compare') { if (Number(v.fy) !== S.cmpFy) { S.cmp = null; S.cmpBase = 0; } else S.cmpBase = Number(v.base); S.cmpFy = Number(v.fy); S.cmpComm = v.c; } else { S.reportFy = Number(v.fy); S.rsrc = v.src; } renderReports(); }
    });
    const y = $('mFiltGo'); if (p === 'board' && y) $('mFilt').addEventListener('click', e => { const b = e.target.closest('[data-k=fy]'); if (b && Number(b.dataset.v) !== S.board.fy) y.textContent = 'โหลดปีงบ ' + b.dataset.v; });
  };
  /** บรรทัดสรุปว่ากำลังกรองอะไรอยู่ */
  function said(n, unit) {
    const v = vals(), t = defs().filter(d => String(v[d.k] == null ? '' : v[d.k]) !== String(d.def == null ? '' : d.def)).map(d => (d.o.find(o => String(o[0]) === String(v[d.k])) || [0, v[d.k]])[1]);
    MK.findSet((S.page === 'registry' ? S.filters : (S.page === 'board' ? S.bf : S.ff)).q, t.length); return `<div class="m-cn"><span>${n} ${unit || 'คน'}${t.length ? ' · ' + esc(t.join(' · ')) : ''}</span></div>`;
  }

  /* ---------- ทะเบียน ---------- */
  const RT = [['', 'ทั้งหมด'], ['NONE', 'ยังไม่ประเมิน'], ['INCOMPLETE', 'ยังไม่ครบ'], ['COMPLETE', 'ประเมินครบ']];
  EM.rs = v => { S.filters.a = v; MK.listReset('registry'); renderRegistry(); };
  renderRegistry = async function () {
    if (!on()) return O.renderRegistry();
    if (!S.list) loading(); if (!(await loadList())) return; if (S.page !== 'registry') return;
    put(Object.assign(base('registry'), topOf('registry')), strip(RT, S.filters.a, 'EM.rs', 'การประเมินปีงบนี้') + '<div id="regList"></div>', true); showStrip(); nav(); drawRegistry();
  };
  drawRegistry = function () {
    if (!on()) return O.drawRegistry(); const el = $('regList'); if (!el) return; const rows = regRows();
    el.innerHTML = said(rows.length) + '<div></div>';
    MK.list(el.lastChild, rows, r => MK.card({ t: r.FullName, go: `openFile('${r.ElderID}',0,'registry')`, tel: r.Phone,
      tags: (r.adl ? adlTag(r.adl.level, r.adl.score) : '') + (r.Status === 'INACTIVE' ? tag('จำหน่ายแล้ว', 'w') : stTag(r.assess ? r.assess.Status : 'NONE', r.assess && r.assess.DoneCount, r.assess && r.assess.RequiredCount)) + (r.BirthApprox ? tag('วันเกิดโดยประมาณ', 'y') : ''),
      l: [line([(SEX_TH[r.Sex] || '') + ' ' + r.Age + ' ปี', r.CommunityName || 'ไม่ระบุชุมชน']), line([r.HN ? 'HN ' + r.HN : r.ElderNo])], red: r.openFollow ? 'รอติดตาม ' + r.openFollow + ' เรื่อง' : '' }), 'registry');
  };

  /* ---------- ประเมินประจำปี ---------- */
  const BT = [['all', 'ทั้งหมด'], ['NONE', 'ยังไม่ประเมิน'], ['INCOMPLETE', 'ยังไม่ครบ'], ['COMPLETE', 'ครบแล้ว'], ['ABN', 'มีผลผิดปกติ']];
  const boardM = () => boardRows().filter(r => !S.bf.adl || r.adl === S.bf.adl);
  EM.bs = v => { S.boardTab = v; MK.listReset('board'); drawBoardShell(); };
  drawBoardShell = function () {
    if (!on()) return O.drawBoardShell();
    if (ADL_TH[S.boardTab]) { S.bf.adl = S.boardTab; S.boardTab = 'all'; } if (S.boardTab === 'NONE_ADL') S.boardTab = 'all';   // มาจากหน้าภาพรวม
    const base0 = withF(S.bf, { q: '' }, () => { const t = S.boardTab; S.boardTab = 'all'; const x = boardM(); S.boardTab = t; return x; });
    put(Object.assign(base('board'), topOf('board')), strip(BT.map(t => [t[0], t[1] + ' ' + base0.filter(r => boardMatch(r, t[0])).length]), S.boardTab, 'EM.bs', 'สถานะการประเมิน') + '<div id="bList"></div>', true); showStrip(); nav(); drawBoard();
  };
  drawBoard = function () {
    if (!on()) return O.drawBoard(); const el = $('bList'); if (!el) return; const rows = boardM(), cur = S.board.fy === S.dash.fy;
    el.innerHTML = said(rows.length) + '<div></div>';
    MK.list(el.lastChild, rows, r => MK.card({ t: r.FullName, go: `openFile('${r.ElderID}',${S.board.fy},'board')`, tel: r.Phone,
      tags: adlTag(r.adl) + stTag(r.status, r.DoneCount, r.RequiredCount) + (r.Urgent ? tag('เร่งด่วน', 'r') : '') + (r.VStatus === 'INACTIVE' ? tag('จำหน่ายแล้ว', 'w') : ''),
      l: [line([r.age + ' ปี', r.CommunityName || 'ไม่ระบุชุมชน']), r.status === 'INCOMPLETE' && r.MissingText ? 'ยังขาด ' + r.MissingText : (r.AssessDate ? 'ประเมินเมื่อ ' + shortDate(r.AssessDate) : '')], warn: r.AbnormalCount ? r.AbnormalText : '',
      btn: r.status === 'NONE' && cur && can('add') && r.VStatus !== 'INACTIVE' ? `<button type="button" class="m-ac dk" onclick="event.stopPropagation();startForm('${r.ElderID}','board')">เริ่มประเมิน</button>` : '' }), 'board');
  };

  /* ---------- ต้องติดตาม: 1 คน 1 การ์ด · แตะดูทุกเรื่องในแผ่น ---------- */
  const FT = [['open', 'รอติดตาม'], ['urgent', 'เร่งด่วน'], ['done', 'ติดตามแล้ว']], PRI = [['เร่งด่วน', 'r'], ['ควรติดตามเร็ว', 'y'], ['', 'w']];
  EM.fs = v => { S.followTab = v; MK.listReset('follow'); drawFollowShell(); };
  drawFollowShell = function () {
    if (!on()) return O.drawFollowShell(); const c = t => new Set(S.follow.rows.filter(r => fMatch(r, t) && fGroupOk(r)).map(r => r.ElderID)).size;
    put(Object.assign(base('follow'), topOf('follow')), strip(FT.map(t => [t[0], t[1] + ' ' + c(t[0])]), S.followTab, 'EM.fs', 'สถานะการติดตาม') + '<div id="fList"></div>', true); showStrip(); nav(); drawFollow();
  };
  drawFollow = function () {
    if (!on()) return O.drawFollow(); const el = $('fList'); if (!el) return; const P = followPersons(followRows());
    el.innerHTML = said(P.length).replace('</span>', S.ff.g ? ' · กลุ่ม' + esc(grpName(S.ff.g)) + '</span>' : '</span>') + '<div></div>';
    MK.list(el.lastChild, P, p => MK.card({ t: p.FullName, go: `EM.fp('${p.ElderID}')`, tel: p.Phone, tags: (PRI[p.pri][0] ? tag(PRI[p.pri][0], PRI[p.pri][1]) : '') + tag(p.items.length + ' เรื่อง', 'b') + adlTag(p.adl),
      l: [p.items.slice(0, 2).map(x => x.Title).join(' · ') + (p.items.length > 2 ? ' +' + (p.items.length - 2) : ''), line([p.CommunityName || 'ไม่ระบุชุมชน', S.followTab !== 'done' && p.days ? 'นานสุด ' + p.days + ' วัน' : ''])] }), 'follow', 'ไม่มีรายการ');
  };
  function followCard(r, inFile) {
    const open = r.Status === 'OPEN', imp = r.Status === 'IMPORTED', f = inFile ? 1 : 0;
    return `<div class="m-q"><div class="m-qh" style="margin-bottom:4px"><span style="flex:1">${esc(r.Title)}</span>${open && r.Priority === 'URGENT' ? tag('เร่งด่วน', 'r') : (r.Status === 'DONE' ? tag('ติดตามแล้ว', 'g') : (imp ? tag('ปิดแล้ว (นำเข้า)', 'w') : ''))}</div><p class="m-mu">${esc(r.Detail || '')}</p><p class="m-mu">รับผิดชอบ: ${esc((r.Groups || []).map(grpName).join(', '))}</p>${r.Status === 'DONE' ? `<p class="m-mu">${esc(line([S.text.action[r.ActionType] || '', shortDate(r.ActionDate), r.ActionNote, r.ActionByName]))}</p>${rcText(r) ? `<p class="m-mu">ตรวจซ้ำ: ${rcText(r)}</p>` : ''}` : ''}
      ${open && can('add') ? `<div style="display:flex;margin-top:10px"><button type="button" class="m-ac dk" onclick="followForm('${r.FollowID}',${f})">บันทึกการติดตาม</button></div>` : ''}${(r.Status === 'DONE' || imp) && can('edit') ? `<div style="display:flex;margin-top:10px"><button type="button" class="m-ac m-c-w" onclick="reopenFollow('${r.FollowID}',${f}${imp ? ',1' : ''})">${imp ? 'เปิดใหม่ แล้วส่งต่อ' : 'เปิดใหม่'}</button></div>` : ''}</div>`;
  }
  EM.fp = function (id) { const p = followPersons(followRows()).find(x => x.ElderID === id); if (!p) return; const t = MK.tel(p.Phone); openModal(p.FullName, `<p class="m-who">${esc(line([p.HN ? 'HN ' + p.HN : '', p.CommunityName || 'ไม่ระบุชุมชน']))}</p>` + p.items.map(r => followCard(r)).join(''), `${t ? `<a class="m-ac m-c-g" style="min-height:52px" href="tel:${t}">${I('phone', 20)} โทร</a>` : ''}<button type="button" class="m-pri" onclick="closeModal();openFile('${id}',0,'follow')">เปิดแฟ้ม</button>`, ''); };

  /* ---------- แฟ้ม ---------- */
  const secs = a => reqSections(a), left = a => secs(a).filter(s => !secDone(a, s) && !OPTIONAL_SECS[s]);
  Object.keys(FS).forEach(s => { TAB_SECS[s] = [s]; });   // บันทึกทีละหัวข้อด้วย saveTab เดิม
  renderFile = function () {
    if (!on()) return O.renderFile(); if (EM.hold) return; const a = curA(); if (EM.sec && a && !isImp(a) && secs(a).indexOf(EM.sec) >= 0) return drawForm(a); EM.sec = ''; drawFile(a);
  };
  const kv = l => '<dl class="m-kv">' + l.filter(x => x && x[1]).map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('') + '</dl>';
  EM.info = () => { const v = S.file.elder; openModal('ข้อมูลผู้สูงอายุ', kv([['ชื่อ-สกุล', v.FullName], ['เลขทะเบียน', v.ElderNo], ['HN', v.HN], ['เลขบัตรประชาชน', v.CIDMasked], ['วันเกิด', shortDate(v.BirthDate) + ' (' + v.Age + ' ปี)' + (v.BirthApprox ? ' โดยประมาณ' : '')], ['เพศ', SEX_TH[v.Sex]], ['โทร', v.Phone], ['ชุมชน', v.CommunityName], ['ที่อยู่', v.AddressText], ['ลงทะเบียน', v.RegisteredDate ? shortDate(v.RegisteredDate) + ' โดย ' + byWho(v.CreatedByName, v.CreatedByGroup) : ''], ['ADL รายปี', (S.file.adlHistory || []).map(h => 'ปีงบ ' + h.fy + ' ' + ADL_TH[h.level] + (h.score == null ? '' : ' (' + h.score + ')')).join(' → ')], ['จำหน่าย', v.Status === 'INACTIVE' ? shortDate(v.EndDate) + ' ' + (v.EndReason || '') : ''], ['หมายเหตุ', v.Note]]), can('edit') ? '<button type="button" class="m-pri" onclick="elderForm(S.file.elder)">แก้ไขข้อมูล</button>' : '', ''); };
  EM.fileMore = () => { const v = S.file.elder, a = curA(), act = v.Status !== 'INACTIVE', imp = a && isImp(a); MK.menu('จัดการแฟ้ม', [can('edit') ? ['แก้ไขข้อมูลส่วนตัว', 'elderForm(S.file.elder)', 'pen'] : null, a ? ['พิมพ์ผลประเมิน', 'closeModal();printAssess()', 'print'] : null, a && !imp && canChange(a) ? ['เปลี่ยนวันที่ประเมิน', 'dateForm()', 'cal'] : null, can('edit') ? (act ? ['จำหน่ายออกจากทะเบียน', 'endForm()', 'out'] : ['กลับเข้าทะเบียน', 'closeModal();reactivate()', 'sync']) : null, can('admin') && a ? ['ลบการประเมินปีงบ ' + a.FiscalYearBE, 'closeModal();delAssess()', 'trash', '', 1] : null, can('admin') && !S.file.assessments.length ? ['ลบออกจากทะเบียน', 'closeModal();delElder()', 'trash', '', 1] : null]); };
  function drawFile(a) {
    const F = S.file, v = F.elder, years = F.assessments.map(x => x.FiscalYearBE), active = v.Status !== 'INACTIVE', start = !years.includes(F.fy) && active && can('add'), t = MK.tel(v.Phone), imp = a && isImp(a);
    const L = a && !imp ? left(a) : [], ro = a && !imp && !canChange(a), done = a ? secs(a).filter(s => !OPTIONAL_SECS[s] && secDone(a, s)).length : 0, all = a ? secs(a).filter(s => !OPTIONAL_SECS[s]).length : 0;
    let act = null;
    if (a && !imp && L.length && !ro) act = { note: 'ยังขาด ' + L.length + ' หัวข้อ', btn: done ? 'ประเมินต่อ' : 'เริ่มกรอก', go: `EM.open('${L[0]}')` };
    else if (start && (!a || a.FiscalYearBE !== F.fy)) act = { note: 'ปีงบ ' + F.fy + ' ยังไม่ประเมิน', btn: 'เริ่มประเมิน', go: `startForm('${v.ElderID}','file')` };
    else if (imp && (can('add') || can('edit')) && active) act = { note: 'มีเฉพาะผลสรุปจาก Excel', btn: 'ประเมินเต็ม', go: 'replaceForm()' };
    const fl = a ? (a.follow || []).filter(f => f.Status !== 'CANCELLED') : [], op = fl.filter(f => f.Status === 'OPEN');
    const topic = s => { const x = a.sections[s], d = secDone(a, s), r = x && RES[x.Result], bad = d && x.Result !== 'NORMAL'; return `<button type="button" class="m-tp" onclick="EM.open('${s}')"><i class="${d ? (bad ? (x.Result === 'ABNORMAL' ? 'bad' : 'dirty') : 'ok') : (x ? 'dirty' : '')}">${d ? I('M5 12.500l4.500 4.500L19 7', 19, 2.8) : secs(a).indexOf(s) + 1}</i><span><b>${esc(S.text.section[s])}</b><small>${x ? esc(x.Summary) : (OPTIONAL_SECS[s] ? 'ไม่บังคับ' : 'ยังไม่บันทึก')}</small></span>${d && r ? tag(r[0], r[1]) : I('next', 18)}</button>`; };
    put({ key: 'file:' + v.ElderID, title: 'แฟ้มผู้สูงอายุ', back: `go('${S.back}')`, right: [{ ic: 'dots', label: 'จัดการแฟ้ม', go: 'EM.fileMore()' }], act },
      `<div class="m-sum"><div style="display:flex;gap:10px;align-items:flex-start"><div class="m-cb"><b style="font-size:21px">${esc(v.FullName)}</b><div class="m-tags">${F.adl ? adlTag(F.adl.level, F.adl.score) : ''}${active ? '' : tag('จำหน่ายแล้ว', 'w')}${v.BirthApprox ? tag('วันเกิดโดยประมาณ', 'y') : ''}</div><p>${esc(line([(SEX_TH[v.Sex] || '') + ' ' + v.Age + ' ปี', v.CommunityName || 'ไม่ระบุชุมชน']))}</p><p>${esc(line([v.HN ? 'HN ' + v.HN : 'ไม่มี HN', v.ElderNo]))}</p></div>${t ? `<a class="m-call" href="tel:${t}" aria-label="โทร ${esc(v.FullName)}">${I('phone', 22)}</a>` : ''}</div><button type="button" class="m-lk" style="margin:2px 0 -8px -6px" onclick="EM.info()">ดูข้อมูลและที่อยู่ทั้งหมด</button></div>`
      + (years.length > 1 ? strip(years.map(y => [y, 'ปีงบ ' + y]), S.fileFy, 'EM.fy', 'ปีงบประมาณ') : '')
      + (!a ? `<div class="m-bx">${MK.none('check', 'ยังไม่มีการประเมิน')}</div>` : imp ? `<div class="m-imp">${importedHtml(a)}</div>`
        : `<div class="m-bx"><div class="m-qh" style="margin:0"><span style="flex:1">ปีงบ ${a.FiscalYearBE} · บันทึกแล้ว ${done}/${all}</span>${a.Status === 'COMPLETE' ? tag('ครบแล้ว', 'g') : ''}</div>${MK.bar(all, done)}<p class="m-mu" style="margin-top:8px">${esc(line(['ประเมินวันที่ ' + shortDate(a.AssessDate), byWho(a.CreatedByName, a.AssessGroup)]))}</p>${ro ? `<p class="m-mu">${a.Status === 'COMPLETE' ? 'บันทึกครบแล้ว การแก้ไขต้องได้สิทธิ์แก้ไข' : 'บัญชีนี้ดูได้อย่างเดียว'}</p>` : ''}</div>`
        + (op.length ? `<div class="m-h2"><h2>ต้องติดตาม ${op.length} เรื่อง</h2></div>` + op.map(f => followCard(f, 1)).join('') : '')
        + `<div class="m-h2"><h2>หัวข้อการประเมิน</h2></div>` + secs(a).map(topic).join('')
        + (fl.length > op.length ? `<div class="m-h2"><h2>ติดตามแล้ว ${fl.length - op.length} เรื่อง</h2></div>` + fl.filter(f => f.Status !== 'OPEN').map(f => followCard(f, 1)).join('') : '')
        + (a.sections.BASIC ? `<div class="m-h2"><h2>ค่าวัดร่างกาย</h2></div><div class="m-bx">${kv([['น้ำหนัก / ส่วนสูง', a.WeightKg + ' กก. / ' + a.HeightCm + ' ซม.'], ['BMI', a.BMI + ' · ' + (S.text.bmi[a.BMIGroup] || '-')], ['รอบเอว', a.WaistCm !== '' ? a.WaistCm + ' ซม.' + (a.WaistOver ? ' (เกินเกณฑ์)' : '') : ''], ['ความดันเฉลี่ย', a.BPSys + '/' + a.BPDia + ' mmHg · ' + (S.text.bp[a.BPGroup] || '-')], ['FBS', a.FBS !== '' ? a.FBS + ' mg/dL · ' + (S.text.fbs[a.FBSResult] || '-') : '']])}</div>` : '')));
    nav();
  }
  EM.fy = y => { EM.sec = ''; S.fileFy = Number(y); S.fileTab = 'summary'; renderFile(); };

  /* ---------- ฟอร์มประเมิน: ทีละหัวข้อ เต็มจอ ปุ่มบันทึกติดล่าง ---------- */
  const PAIR = o => o.length === 2 || o.every(x => /^\d+$/.test(String(x[1])));
  EM.open = function (s) { captureDrafts(); closeModal(); EM.sec = s; renderFile(); };
  EM.close = function () { captureDrafts(); const d = S.drafts && S.drafts.secs[EM.sec]; const go = () => { EM.sec = ''; renderFile(); }; if (!d) return go(); MK.ask('หัวข้อนี้').then(ok => { if (!ok) return; delete S.drafts.secs[EM.sec]; if (S.secErr) delete S.secErr[EM.sec]; go(); }); };
  EM.topics = function () { const a = curA(); captureDrafts(); openModal('เลือกหัวข้อ', secs(a).map((s, i) => { const st = secState(a, s), t = { ok: 'บันทึกแล้ว', dirty: 'กรอกแล้ว ยังไม่บันทึก', err: 'ยังตอบไม่ครบ', redo: 'ต้องทำใหม่', none: OPTIONAL_SECS[s] ? 'ไม่บังคับ' : 'ยังไม่บันทึก' }[st]; return `<button type="button" class="m-tp" ${s === EM.sec ? 'aria-current="true"' : ''} onclick="EM.open('${s}')"><i class="${{ ok: 'ok', err: 'bad', dirty: 'dirty', redo: 'dirty' }[st] || ''}">${st === 'ok' ? I('M5 12.500l4.500 4.500L19 7', 19, 2.8) : i + 1}</i><span><b>${esc(S.text.section[s])}</b><small>${t}</small></span>${s === EM.sec ? tag('หน้านี้', 'g') : ''}</button>`; }).join(''), '', ''); };
  function count(a, sec) { const ff = document.querySelector('#tabBody .ff[data-sec]'); if (!ff) return null; const raw = rawFF(ff), c = ctxOf(a), rq = FS[sec].filter(f => f.k && f.req && f.t !== 'chk' && (!f.show || f.show(raw, c))); return { n: rq.length - missingKeys(sec, raw, c).length, all: rq.length, dirty: isDirty(a, sec, raw) }; }
  function actOf(a) {
    const s = EM.sec, k = secs(a).indexOf(s), last = k === secs(a).length - 1; if (!canChange(a)) return { note: 'ดูอย่างเดียว', btn: last ? 'กลับแฟ้ม' : 'หัวข้อถัดไป', go: last ? 'EM.close()' : 'EM.step(1)' };
    const c = count(a, s) || { n: 0, all: 0 }, d = secDone(a, s);
    return !c.dirty && (d || OPTIONAL_SECS[s]) ? { note: d ? 'บันทึกแล้ว' : 'ไม่บังคับ ข้ามได้', btn: last ? 'กลับแฟ้ม' : 'หัวข้อถัดไป', go: last ? 'EM.close()' : 'EM.step(1)' } : { note: c.all ? 'ตอบแล้ว ' + c.n + '/' + c.all + ' ข้อ' : '', btn: 'บันทึก', go: 'EM.save()', id: 'emSave', off: c.n < c.all };
  }
  EM.step = function (n) { const a = curA(), L = secs(a), i = L.indexOf(EM.sec) + n; if (i < 0 || i >= L.length) return; captureDrafts(); EM.sec = L[i]; renderFile(); };
  function drawForm(a) {
    const s = EM.sec, L = secs(a), i = L.indexOf(s); draftsFor(a);
    put({ key: 'form:' + S.file.elder.ElderID + s, title: S.file.elder.FullName, back: 'EM.close()', backLabel: 'กลับแฟ้ม', ask: false,
      sub: `<button type="button" class="m-pn" aria-label="หัวข้อก่อนหน้า" onclick="EM.step(-1)" ${i ? '' : 'disabled'}>${I('prev', 21, 2.3)}</button><button type="button" class="m-tpc" onclick="EM.topics()"><span>${i + 1}/${L.length} ${esc(S.text.section[s])}</span>${I('down', 18, 2.3)}</button><button type="button" class="m-pn" aria-label="หัวข้อถัดไป" onclick="EM.step(1)" ${i < L.length - 1 ? '' : 'disabled'}>${I('next', 21, 2.3)}</button>`, act: actOf(a) },
      `${a.Status === 'COMPLETE' && canChange(a) ? '<p class="m-note m-c-y">บันทึกครบแล้ว ถ้าแก้ไขผล ระบบจะถามเหตุผลและเก็บในประวัติ</p>' : ''}<div id="tabBody">${blockHtml(a, s, !canChange(a))}</div>`);
    const h = box.querySelector('.sec-bh h3'); if (h) h.remove();
    box.querySelectorAll('.ff [data-i]').forEach(el => { const f = FS[s][Number(el.dataset.i)], g = el.querySelector('.seg'); if (f.t === 'num') el.classList.add('m-num'); if (g && !PAIR(f.t === 'yn' ? YN : f.o)) g.classList.add('m-rows'); });
    bindTab(a); MK.act(actOf(a)); nav();
  }
  dirtyInfo = function (a) { if (!on()) return O.dirtyInfo(a); a = curA(); if (a && EM.sec && $('tabBody')) MK.act(actOf(a)); };
  EM.save = async function () {
    const a = curA(), s = EM.sec, btn = document.querySelector('.m-act .m-pri'), was = a.Status, at = (a.sections[s] || {}).UpdatedAt || ''; EM.hold = true;
    try { await saveTab(s, btn); } finally { EM.hold = false; }
    if (S.page !== 'file') return; const b = curA(), ok = !(S.secErr && S.secErr[s]) && !(S.drafts && S.drafts.secs[s]) && b && b.sections[s] && b.sections[s].UpdatedAt !== at;
    if (!ok) { renderFile(); const m = box.querySelector('.ff .miss'); if (m) { const y = m.getBoundingClientRect().top - box.getBoundingClientRect().top; box.scrollTop += y - 90; } return; }
    MK.forget('form:' + S.file.elder.ElderID + s); const L = secs(b), n = L.slice(L.indexOf(s) + 1).concat(L).find(x => !secDone(b, x) && !OPTIONAL_SECS[x]); EM.sec = n || ''; renderFile();
    if (was !== 'COMPLETE' && b.Status === 'COMPLETE') { $('toasts').innerHTML = ''; MK.done({ title: 'ประเมินครบทุกหัวข้อแล้ว', sub: S.file.elder.FullName + ' · ปีงบ ' + b.FiscalYearBE, btn: 'ดูผลในแฟ้ม' }); }
  };

  /* ---------- รายงาน ภาพรวม ตั้งค่า (เนื้อหาเดิม โครงมือถือ) ---------- */
  EM.rtab = v => { S.reportTab = v; renderReports(); };
  const rep = f => function () { if (!on()) return f(); legacy(Object.assign(base('reports'), { key: 'reports:' + (S.reportTab || 'year') }, topOf('reports')), f); MK.fold(box, S.reportTab || 'year'); box.insertAdjacentHTML('beforeend', '<p class="m-who" style="margin-top:14px">ตารางเต็มทุกช่องดูได้บนคอมพิวเตอร์ หรือกดปุ่มพิมพ์ด้านบน</p>'); nav(); };
  drawReport = rep(O.drawReport); drawCompare = rep(O.drawCompare);
  renderSettings = function () { if (!on()) return O.renderSettings(); legacy(base('settings'), O.renderSettings); const b = $('setSave'); if (b) { b.style.display = 'none'; MK.act({ note: 'มีผลกับทุกคนที่ใช้ระบบ', btn: 'บันทึก', go: () => { const m = document.querySelector('.m-act .m-pri'); m.disabled = true; saveSettings().then(() => { m.disabled = false; }); } }); } nav(); };
  renderDashboard = async function (c) { if (!on()) return O.renderDashboard(c); MK.page(base('dashboard')); await O.renderDashboard(c); if (S.page === 'dashboard') { box.classList.add('m-legacy', 'm-na'); nav(); } };

  MK.guard = () => (S.page === 'file' && hasDrafts() ? MK.ask('ผลประเมินที่กรอก').then(ok => { if (ok) clearDrafts(); return ok; }) : null);
  MK.hold = () => S.page === 'file' && hasDrafts();   // กำลังกรอกอยู่ ไม่สลับแบบกลางคัน
  MK.onChange = function () { if (!S.user) return; EM.sec = ''; box.classList.remove('m-legacy', 'm-na'); box.innerHTML = ''; if (S.page === 'file' && S.file) renderFile(); else go(S.page); if (on()) nav(); };
  MK.auto();
})();
