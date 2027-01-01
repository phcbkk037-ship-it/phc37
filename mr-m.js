/* PHC37 MR-M 1.1.0 (PWA 2.74.0 · 28/12/2569) — ระบบเบิก–จ่ายวัสดุ หน้าจอมือถือ "แบบนิ่ง" (โครงจาก mkit 1.1)
   ทับเฉพาะการแสดงผลตอน MK.on (มือถือ) · คำสั่ง กติกา สิทธิ์ ใช้ของ mr.html เดิมทั้งหมด · หน้าคอมพิวเตอร์ทำงานเหมือนเดิม */
const MR = { more: false, w: null, find: false, act: null, dashAt: 0, dashOf: null, busy: false };
(function () {
  const O = { go, renderDashboard, renderCreate, drawChips, drawCatalog, refreshCard, renderItems, renderList, reqTable, showReq, toast, updateBadges, doApprove, doIssue, boot: null };
  const I = MK.icon, mob = () => MK.on;
  const TONE = { OPEN: 'b', PENDING: 'y', APPROVED: 'g', ISSUED: 'w', REJECTED: 'r', CANCELLED: 'w' };
  const LAB = { OPEN: 'แก้ไขได้', PENDING: 'รออนุมัติ', APPROVED: 'รอจ่าย', ISSUED: 'จ่ายแล้ว', REJECTED: 'ไม่อนุมัติ', CANCELLED: 'ยกเลิก' };
  const PAGE_T = { stock: 'คลังวัสดุ', reports: 'รายงาน', settings: 'ตั้งค่า', signature: 'ลายเซ็นของฉัน' };
  const tag = (st, own) => `<span class="m-tag m-c-${TONE[st] || 'w'}">${esc(own && st === 'APPROVED' ? 'รอรับของ' : (own && st === 'ISSUED' ? 'ได้รับแล้ว' : LAB[st] || st))}</span>`;
  const box = $('content');
  const isPro = () => S.user && (S.user.canApprove || S.user.canIssue || S.user.canManage);
  const steps = n => MK.steps(n, 3);
  /** o = แถบของหน้า (MK.page) · วาดเฉพาะเนื้อหา แถบอื่นอยู่ที่เดิม */
  function put(o, html) { box.classList.remove('m-legacy'); MK.page(o); MK.put('<div class="m-bd">' + html + '</div>'); }
  function catSvg(m) { const n = (m && (m.CategoryName || catNameOf(m.CategoryID))) || ''; return /สำนักงาน/.test(n) ? 'clip' : (/บ้าน|ครัว/.test(n) ? 'broom' : (/ผู้ป่วย|พยาบาล|แพทย์|ทันต|เวชภัณฑ์/.test(n) ? 'med' : 'box')); }
  function catTone(m) { return { clip: 'b', broom: 'g', med: 'r', box: 'y' }[catSvg(m)]; }
  window.mrNoImg = function (el, k, s) { el.outerHTML = I(k, Number(s), 1.5); };
  function pic(m, s, px, k) { const u = matImg(m, px || 240); k = k || catSvg(m); return u ? `<img src="${esc(u)}" alt="" loading="lazy" onerror="mrNoImg(this,'${k}',${s})">` : I(k, s, 1.5); }
  function sq(m) { const f = matById(m.MaterialID) || m; return `<span class="m-sq m-c-${catTone(f)}">${pic(m.ImageURL ? m : f, 25, 120, catSvg(f))}</span>`; }

  /* ---------- เมนูล่าง + หน้าเดิมที่ยังใช้โครงเดิม ---------- */
  function nav() {
    if (!mob() || !S.user) return; const d = S.dash || {}, u = S.user, p = MR.more ? 'more' : S.page;
    const x = [{ k: 'dashboard', t: 'หน้าแรก', ic: 'home', go: "go('dashboard')" }, { k: 'mine', t: 'ใบเบิก', ic: 'doc', go: "go('mine')" }, { k: 'create', t: 'เขียนใบเบิก', plus: 1, go: "go('create')" }];
    if (u.canApprove) x.push({ k: 'approval', t: 'อนุมัติ', ic: 'check', n: d.approvalPending || '', go: "go('approval')" });
    else if (u.canIssue) x.push({ k: 'issue', t: 'จ่ายพัสดุ', ic: 'out', n: d.issuePending || '', go: "go('issue')" });
    else x.push({ k: 'signature', t: 'ลายเซ็น', ic: 'pen', n: u.hasSignature ? '' : '!', go: "go('signature')" });
    x.push({ k: 'more', t: 'เพิ่มเติม', ic: 'more', go: 'MR.showMore()' });
    const has = x.some(i => i.k === p); MK.nav(x, has ? p : 'more', has);
  }
  function legacyHead() {   // หน้าที่ยังใช้โครงเนื้อหาเดิม (คลัง รายงาน ตั้งค่า ลายเซ็น): แถบเดียวกัน เนื้อหาเดิม
    const on = mob() && PAGE_T[S.page] && !MR.more; box.classList.toggle('m-legacy', !!on); if (on) MK.page({ key: S.page, title: PAGE_T[S.page], back: 'MR.showMore()' });
  }
  MR.showMore = function () {
    closeModal(); MR.more = true; MR.w = null; const u = S.user, d = S.dash || {};
    const L = [];
    if (u.canApprove) L.push(['approval', 'อนุมัติใบเบิก', d.approvalPending ? 'รออนุมัติ ' + d.approvalPending + ' ใบ' : 'ไม่มีใบค้าง', 'check', 'y']);
    if (u.canIssue) L.push(['issue', 'จ่ายพัสดุ', d.issuePending ? 'รอจ่าย ' + d.issuePending + ' ใบ' : 'ไม่มีใบค้าง', 'out', 'y']);
    if (seesQty()) L.push(['stock', 'คลังวัสดุ', d.lowStock && d.lowStock.length ? 'ใกล้หมด / หมด ' + d.lowStock.length + ' รายการ' : 'ยอดคงเหลือและบัญชีวัสดุ', 'box', 'r']);
    if (isPro()) L.push(['reports', 'รายงาน', 'สรุปคลัง การจ่าย และใบเบิก', 'chart', 'b']);
    L.push(['signature', 'ลายเซ็นของฉัน', u.hasSignature ? 'ลงทะเบียนแล้ว' : 'ยังไม่ได้ลงทะเบียน', 'pen', u.hasSignature ? 'g' : 'r']);
    if (u.canManage || u.canIssue) L.push(['settings', 'ตั้งค่า', 'รอบเบิก วันหยุด และผู้มีสิทธิ์', 'gear', 'w']);
    put({ key: 'more', title: 'เพิ่มเติม', back: "go('dashboard')" }, who() + L.map((r, i) => `<button type="button" class="m-it" onclick="go('${r[0]}')"><span class="m-sq m-c-${r[4]}">${I(r[3], 24)}</span><span class="g1"><b>${esc(r[1])}</b><span class="m-mu">${esc(r[2])}</span></span>${I('next', 20)}</button>`).join('') +
      `<button type="button" class="m-it" onclick="goGateway()"><span class="m-sq m-c-g">${I('home', 24)}</span><span class="g1"><b>กลับเมนูหลัก</b><span class="m-mu">ไปหน้าหลักของ PHC37</span></span>${I('next', 20)}</button>`);
    nav();
  };
  const who = () => `<p class="m-who">${esc([S.user.fullName, S.user.workGroup].filter(Boolean).join(' · '))}</p>`;
  go = function (page) {
    MR.more = false; MR.w = null; MK.apply();
    if (!mob()) { box.classList.remove('m-legacy'); return O.go(page); }
    S.page = page; legacyHead(); O.go(page); nav();
  };
  /** เขียนใบเบิกค้างอยู่: ถามก่อนออก (เมนูล่าง ปุ่มกลับ) */
  const draftKey = () => JSON.stringify([S.draft.form, S.draft.items.map(i => [i.materialId, Number(i.qty), i.note || ''])]);
  MK.guard = () => { if (S.page !== 'create' || MR.more || !MR.w || !S.draft) return null; MR.keep(); return draftKey() === MR.w.k0 ? null : MK.ask('ใบเบิกที่เขียนไว้'); };
  updateBadges = function () { O.updateBadges(); nav(); };

  /* ---------- หน้าแรก ---------- */
  const HOME = { key: 'dashboard', title: 'เบิก–จ่ายวัสดุ', back: 'goGateway()', backLabel: 'กลับเมนูหลัก', right: [{ ic: 'sync', label: 'โหลดข้อมูลล่าสุด', go: 'MR.sync()' }] };
  renderDashboard = async function () {
    if (!mob()) return O.renderDashboard();
    MK.page(HOME); S.dashFresh = false;
    if (S.dash) { drawHome(); updateBadges(); if (Date.now() - MR.dashAt > 300000) MR.sync(true); return; }   // ข้อมูลหน้าแรกมากับการเข้าระบบ/การบันทึกอยู่แล้ว ไม่ดึงซ้ำทุกครั้งที่กลับมา
    put(HOME, phcSk(4)); try { S.dash = await api('apiDashboard'); updateBadges(); } catch (e) { if (atHome() && !S.dash) put(HOME, `<p class="m-note m-c-r">${esc(e.message)}</p>`); return; }
    if (atHome()) drawHome();
  };
  const atHome = () => S.page === 'dashboard' && !MR.more && mob();
  /** โหลดข้อมูลหน้าแรกใหม่ (ปุ่มบนแถบบน · หรือเงียบ ๆ เมื่อข้อมูลเก่ากว่า 5 นาที) */
  MR.sync = async function (quiet) {
    if (MR.busy) return; MR.busy = true; if (!quiet) toast('กำลังโหลดข้อมูลล่าสุด');
    try {
      const P = window.parent.PHC37, r = await P.api('mr.call', { token: P.token(), fn: 'apiDashboard', args: [S.token] }, { live: true });
      if (!r || !r.ok) throw new Error((r && r.message) || 'โหลดข้อมูลไม่สำเร็จ'); const old = JSON.stringify(S.dash); S.dash = r.data !== undefined ? r.data : r; MR.dashAt = Date.now(); updateBadges(); if (atHome() && JSON.stringify(S.dash) !== old) drawHome();
      if (!quiet) { $('toasts').innerHTML = ''; toast('ข้อมูลล่าสุดแล้ว'); }
    } catch (e) { if (!quiet) toast(e.message, true); }
    MR.busy = false;
  };
  function drawHome() {
    if (MR.dashOf !== S.dash) { MR.dashOf = S.dash; MR.dashAt = Date.now(); }
    const d = S.dash, u = S.user, o = d.rounds.open, p = d.rounds.previous, todo = [];
    if (!u.hasSignature) todo.push(["go('signature')", 'ยังไม่ได้ลงทะเบียนลายเซ็น', u.canApprove ? 'ต้องมีลายเซ็นก่อนอนุมัติใบเบิก' : 'ลงทะเบียนครั้งเดียว ใช้ได้ทุกใบ', 'pen', 'r']);
    if (d.approvalPending) todo.push(["go('approval')", `มีใบเบิกรออนุมัติ ${d.approvalPending} ใบ`, 'รอผู้สั่งจ่ายพิจารณา', 'check', 'y']);
    if (d.issuePending) todo.push(["go('issue')", `รอจ่ายพัสดุ ${d.issuePending} ใบ`, d.issueOverdue ? `เลยกำหนด ${d.issueOverdue} ใบ` : 'จ่ายตามกำหนดของรอบ', 'out', d.issueOverdue ? 'r' : 'y']);
    if (d.lowStock && d.lowStock.length) todo.push(["go('stock')", `วัสดุใกล้หมด / หมด ${d.lowStock.length} รายการ`, d.lowStock.slice(0, 2).map(m => m.Name).join(', '), 'box', 'r']);
    if (d.writingAll) todo.push([`goList('${u.canApprove ? 'approval' : 'issue'}','OPEN')`, `กำลังเขียน ${d.writingAll} ใบ`, 'ทุกกลุ่มงาน ยังไม่ปิดรอบ', 'doc', 'b']);
    put(HOME, who() + `
      <div class="m-sum"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><p class="m-mu">รอบที่เปิดรับอยู่</p><span class="m-tag m-c-${o.daysToClose <= 3 ? 'r' : 'g'}">${o.daysToClose === 0 ? 'วันนี้วันสุดท้าย' : 'อีก ' + o.daysToClose + ' วัน'}</span></div>
        <p class="m-big">${esc(o.label)}</p><p class="m-mu">เขียนได้ถึง ${esc(thDate(o.closeKey))} · จ่ายภายใน ${esc(thDate(o.issueDueKey))}</p>
        <div class="m-3">${[['OPEN', 'แก้ไขได้', 'b', d.mine.OPEN], ['PENDING', 'รออนุมัติ', 'y', d.mine.PENDING], ['APPROVED', 'รอรับของ', 'g', d.mine.APPROVED]].map(x => `<button type="button" class="m-c-${x[2]}" onclick="goList('mine','${x[0]}')">${x[1]}<b>${x[3]}</b></button>`).join('')}</div></div>
      ${u.canAdd ? `<button type="button" class="m-it m-c-p" onclick="go('create')"><span class="g1"><b style="font-size:19px">เขียนใบเบิก</b>ตอบ 4 ข้อ แล้วเลือกวัสดุ</span>${boxArt(64)}</button>` : ''}
      ${p && p.closed && p.daysToIssue >= 0 ? `<p class="m-note m-c-b">รอบ ${esc(p.label)} ปิดรับแล้ว · จ่ายภายใน ${esc(thDate(p.issueDueKey))}</p>` : ''}
      ${todo.map((t, i) => `<button type="button" class="m-it" onclick="${t[0]}"><span class="m-sq m-c-${t[4]}">${I(t[3], 24)}</span><span class="g1"><b>${esc(t[1])}</b><span class="m-mu">${esc(t[2])}</span></span>${I('next', 20)}</button>`).join('')}
      <div class="m-h2"><h2>ใบเบิกล่าสุดของฉัน</h2><button type="button" class="m-lk" onclick="goList('mine','')">ดูทั้งหมด</button></div>
      ${d.recent.length ? d.recent.slice(0, 4).map((r, i) => `<button type="button" class="m-it" onclick="openReq('${esc(r.ReqID)}')"><span class="g1"><b>${esc(r.Purpose)}</b><span class="m-mu">${esc(r.ReqNo)} · รอบ ${esc(r.RoundLabel)}</span></span>${tag(r.Status, true)}</button>`).join('') : MK.none('doc', 'ยังไม่มีใบเบิก')}`);
  }
  function boxArt(s) { return `<svg width="${s}" height="${s}" viewBox="0 0 120 120" aria-hidden="true" style="flex:none"><circle cx="60" cy="62" r="46" fill="#FFF1E6"/><path d="M28 50l32 14v36L28 86z" fill="#EE9270"/><path d="M60 64l32-14v36l-32 14z" fill="#F4A988"/><path d="M28 50l32-14 32 14-32 14z" fill="#FFC9B0"/><path d="M44 43l32 14v11l-8-3V60L36 46z" fill="#0D3B36"/><circle cx="100" cy="28" r="6" fill="#FFE28A"/><circle cx="16" cy="38" r="4" fill="#9FE2C9"/></svg>`; }

  /* ---------- เขียนใบเบิก: 1 กรอก 4 ข้อ (เห็นครบ ไม่ยุบ) → 2 เลือกวัสดุ → 3 ตรวจและบันทึก · ปุ่มหลักอยู่ที่เดิมทุกขั้น ---------- */
  const recv = () => S.recv || { groups: [], purposes: [], last: null };
  const grp = name => recv().groups.find(g => g.name === name);
  const okP = () => S.draft.form.purpose.trim().length > 0, okR = () => !!(S.draft.form.recv.trim() && S.draft.form.recvPos.trim()), okW = () => !!S.draft.form.work.trim();
  const nextOpen = () => !okP() ? 1 : (!okW() ? 3 : (!okR() ? 2 : 0));
  renderCreate = function (detail) {
    if (!mob()) return O.renderCreate(detail);
    const u = S.user, o = (S.dash && S.dash.rounds && S.dash.rounds.open) || {};
    if (!detail && !u.canAdd) { put({ key: 'create', title: 'เขียนใบเบิก', back: "go('dashboard')" }, '<p class="m-note m-c-y">บัญชีนี้ไม่มีสิทธิ์เขียนใบเบิก (สิทธิ์เพิ่มข้อมูลใน Gateway)</p>'); return; }
    S.draft = { reqId: detail ? detail.ReqID : '', version: detail ? detail.Version : 0, cat: '', q: '',
      items: detail ? detail.Items.map(it => ({ materialId: it.MaterialID, qty: it.RequestedQty, note: it.ItemNote, name: it.MaterialName, unit: it.Unit })) : [],
      form: { work: detail ? detail.WorkGroup : (u.workGroup || ''), need: detail ? keyOf(detail.NeedByDate) : (o.issueDueKey || ''), purpose: detail ? detail.Purpose : '', recv: detail ? detail.ReceiverName : '', recvPos: detail ? detail.ReceiverPosition : '' } };
    MR.w = { step: 1, free: false, workFree: false, d: detail || null, round: detail ? detail.RoundLabel : (o.label || ''), close: detail ? detail.CloseKey : o.closeKey };
    MR.w.k0 = draftKey(); MK.forget('create'); MR.draw(); nav(); refreshMaterialsQuiet();
  };
  MR.leave = function () {   // ปุ่มกลับ: ถอยทีละขั้น · ขั้นแรก = ออก (ถามก่อนถ้ามีข้อมูลค้าง)
    const W = MR.w; if (W.step > 1) { MR.step(W.step - 1); return; }
    MK.leave(() => { if (W.d) { const id = W.d.ReqID; go('mine'); openReq(id); } else go('dashboard'); });
  };
  const ASK = ['', 'ใช้ในงานอะไร', 'ใครมารับของแทน', 'กลุ่มงาน'];
  MR.step = function (n) {
    MR.keep(); if (n > 1) { const x = nextOpen(); if (x) { if (MR.w.step !== 1) { MR.w.step = 1; MR.draw(); } toast('ตอบให้ครบก่อน: ' + ASK[x], true); const e = $('q' + x); if (e) { const b = MK.box(); b.scrollTop += e.getBoundingClientRect().top - b.getBoundingClientRect().top - 12; } return; } }
    if (n === 3 && !S.draft.items.length) { toast('ยังไม่ได้เลือกวัสดุ', true); return; } MR.w.step = n; MR.draw();
  };
  MR.keep = function () { if (!MR.w || !S.draft) return; const f = S.draft.form; if ($('wP')) f.purpose = $('wP').value; if ($('wR')) f.recv = $('wR').value; if ($('wRp')) f.recvPos = $('wRp').value; if ($('wW')) f.work = $('wW').value; if ($('wN')) f.need = dateVal('wN'); };
  /** พิมพ์อยู่: เก็บค่า + ปรับแถบปุ่มหลัก ไม่วาดหน้าใหม่ */
  MR.typed = function () { MR.keep(); if (MR.w && MR.w.step === 1) { MK.act(formAct()); marks(); } };
  MR.purpose = function (t) { MR.keep(); S.draft.form.purpose = t; MR.draw(); };
  MR.pick = function (v) {
    MR.keep(); const f = S.draft.form, W = MR.w, g = grp(f.work); if (v === '+') { W.free = true; f.recv = ''; f.recvPos = ''; MR.draw(); const e = $('wR'); if (e) e.focus(); return; }
    const p = g && g.people[Number(v)]; W.free = false; f.recv = p ? p[0] : ''; f.recvPos = p ? p[1] : ''; W.noPos = !!(p && !p[1]); MR.draw(); if (W.noPos) toast('ยังไม่มีตำแหน่งในทะเบียนบุคลากร กรุณาพิมพ์ตำแหน่ง', true);
  };
  MR.free = function () { MR.keep(); MR.w.free = false; S.draft.form.recv = ''; S.draft.form.recvPos = ''; MR.draw(); };
  MR.work = function (n) {
    MR.keep(); const f = S.draft.form, W = MR.w, old = grp(f.work); if (n === '+') { W.workFree = true; f.work = ''; if (!W.free && old) { f.recv = ''; f.recvPos = ''; } MR.draw(); const e = $('wW'); if (e) e.focus(); return; }
    const g = grp(n); if (n !== f.work && f.recv && !W.free && !(g && g.people.some(p => p[0] === f.recv))) { f.recv = ''; f.recvPos = ''; W.noPos = false; } f.work = n; W.workFree = false; MR.draw();
  };
  MR.copy = function () { const l = recv().last; if (!l) return; MR.keep(); const f = S.draft.form, W = MR.w; f.purpose = l.purpose; f.recv = l.recv; f.recvPos = l.recvPos; if (l.work) f.work = l.work; const g = grp(f.work); W.workFree = !g; W.free = !!g && !g.people.some(p => p[0] === f.recv); W.noPos = false; MR.draw(); };
  MR.draw = function () { if (!MR.w) return; $('toasts').innerHTML = ''; if (MR.w.step === 1) drawForm(); else if (MR.w.step === 2) drawShop(); else drawReview(); };
  const DONE = () => [okP(), okW(), okR()], left = () => DONE().filter(x => !x).length;
  const formAct = () => ({ note: left() ? 'เหลืออีก ' + left() + ' ข้อ' : 'ตอบครบแล้ว', btn: 'เลือกวัสดุ', off: !!left(), go: 'MR.step(2)' });
  const mark = (ok, n) => `<span class="m-qn m-c-${ok ? 'g' : 'y'}" data-q="${n}">${ok ? I('M5 12l5 5 9-10', 18, 2.6) : n}</span>`;
  function marks() { const d = DONE().concat(!!S.draft.form.need); [1, 2, 3, 4].forEach(n => { const e = document.querySelector('.m-qn[data-q="' + n + '"]'); if (e && e.classList.contains('m-c-g') !== d[n - 1]) e.outerHTML = mark(d[n - 1], n); }); }
  function drawForm() {
    const W = MR.w, f = S.draft.form, gs = recv().groups, g = grp(f.work), wf = W.workFree || !gs.length || (f.work && !g), chips = recv().purposes, last = recv().last;
    const q = (id, n, ok, t, body) => `<div class="m-q" id="q${id}"><p class="m-qh">${mark(ok, n)}${t}</p>${body}</div>`;
    const inp = (id, v, ph, lb, max) => `<input class="m-fi" id="${id}" maxlength="${max}" aria-label="${lb}" placeholder="${ph}" value="${esc(v)}" oninput="MR.typed()">`;
    const free = W.free || !g, cur = free ? '' : g.people.findIndex(p => p[0] === f.recv);
    put({ key: 'create:1', title: W.d ? 'แก้ไขใบเบิก ' + W.d.ReqNo : 'เขียนใบเบิก', back: 'MR.leave()', ask: false, tabs: steps(1), act: formAct() },
      `<p class="m-who">รอบ ${esc(W.round)}${W.close ? ' · แก้ไขได้ถึง ' + thDate(W.close) : ''}</p>
      ${last && !W.d ? `<button type="button" class="m-it m-c-p" style="min-height:58px" onclick="MR.copy()">${I('bolt', 25)}<span class="g1"><b>ใช้ข้อมูลเหมือนใบล่าสุด</b></span></button>` : ''}
      ${q(1, 1, okP(), 'ใช้ในงานอะไร', `${inp('wP', f.purpose, 'เช่น ให้บริการคลินิกโรคเรื้อรัง', 'เพื่อใช้ในงาน', 300)}${chips.length ? `<div class="m-chs" style="margin-top:9px">${chips.map(t => `<button type="button" class="m-ch ${f.purpose === t ? 'on' : ''}" data-v="${esc(t)}" onclick="MR.purpose(this.dataset.v)">${esc(t)}</button>`).join('')}</div>` : ''}`)}
      ${q(3, 2, okW(), 'กลุ่มงาน', `${gs.length ? `<select class="m-fi" id="wG" aria-label="กลุ่มงาน" onchange="MR.work(this.value)"><option value="" ${!f.work && !wf ? 'selected' : ''} disabled>เลือกกลุ่มงาน</option>${gs.map(x => `<option value="${esc(x.name)}" ${!wf && f.work === x.name ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="+" ${wf ? 'selected' : ''}>อื่น ๆ (พิมพ์เอง)</option></select>` : ''}${wf ? `<div style="margin-top:${gs.length ? 8 : 0}px">${inp('wW', f.work, 'ชื่อกลุ่มงาน', 'กลุ่มงาน', 150)}</div>` : ''}`)}
      ${q(2, 3, okR(), 'ใครมารับของแทน', `${g ? `<select class="m-fi" id="wS" aria-label="ผู้รับพัสดุแทน" onchange="MR.pick(this.value)"><option value="" ${!free && cur < 0 ? 'selected' : ''} disabled>เลือกจากรายชื่อในกลุ่มงาน</option>${g.people.map((x, i) => `<option value="${i}" ${cur === i ? 'selected' : ''}>${esc(x[0] + (x[1] ? ' · ' + x[1] : ''))}</option>`).join('')}<option value="+" ${free ? 'selected' : ''}>คนนอกกลุ่มงาน (พิมพ์ชื่อเอง)</option></select>` : ''}
        ${free ? `<div style="display:grid;gap:8px;margin-top:${g ? 8 : 0}px">${inp('wR', f.recv, 'ชื่อ–นามสกุล ผู้มารับพัสดุ', 'ชื่อผู้รับแทน', 150)}${inp('wRp', f.recvPos, 'ตำแหน่งผู้รับแทน', 'ตำแหน่งผู้รับแทน', 150)}</div>` : (W.noPos ? `<div style="margin-top:8px">${inp('wRp', f.recvPos, 'ตำแหน่งผู้รับแทน', 'ตำแหน่งผู้รับแทน', 150)}</div>` : '')}`)}
      ${q(4, 4, !!f.need, 'ต้องการใช้ภายในวันที่', dateField('wN', f.need))}`);
    if ($('wN')) $('wN').onchange = MR.typed;
  }

  function drawShop() {
    if (S.draft.items.length && !S.draft.cat && !S.draft.q) S.draft.cat = draftCat() || '';
    put({ key: 'create:2', title: MR.w.d ? 'แก้ไขใบเบิก ' + MR.w.d.ReqNo : 'เลือกวัสดุ', back: 'MR.leave()', ask: false, tabs: steps(2), sub: `<label class="m-find" style="flex:1.25">${I('search', 20)}<input id="cq" type="search" aria-label="ค้นหาวัสดุ" placeholder="ชื่อหรือรหัส" oninput="S.draft.q=this.value;drawCatalog()"></label><label class="m-find"><select id="chips" aria-label="หมวดวัสดุ" onchange="MR.cat(this.value)"></select></label>`, act: shopAct() },
      `<p class="m-who">1 ใบเบิกได้ 1 หมวด · หมวดอื่นเขียนเป็นใบใหม่</p><div class="m-shop" id="catGrid"></div>`);
    if ($('cq').value !== (S.draft.q || '')) $('cq').value = S.draft.q || ''; drawChips(); drawCatalog();
  }
  const shopAct = () => { const n = S.draft.items.length; return { note: n ? 'เลือกแล้ว ' + n + ' รายการ' : 'ยังไม่ได้เลือก', btn: 'ตรวจใบเบิก', off: !n, go: 'MR.step(3)' }; };
  MR.cat = function (v) { S.draft.cat = v; drawCatalog(); };
  drawChips = function () {
    if (!mob()) return O.drawChips(); const e = $('chips'); if (!e || e.tagName !== 'SELECT') return;
    const all = S.materials, cnt = id => all.filter(m => !id || m.CategoryID === id).length;
    e.innerHTML = `<option value="">ทุกหมวด (${all.length})</option>` + S.categories.filter(c => cnt(c.CategoryID)).map(c => `<option value="${esc(c.CategoryID)}" ${S.draft.cat === c.CategoryID ? 'selected' : ''}>${esc(c.Name)} (${cnt(c.CategoryID)})</option>`).join('');
  };
  function stepper(it, name, unit, small) { const id = esc(it.materialId); return `<div class="m-stp ${small ? 'n' : ''}"><button type="button" onclick="stepQty('${id}',-1)" aria-label="ลด">−</button><input type="number" min="0" step="any" inputmode="decimal" value="${esc(it.qty)}" aria-label="จำนวน ${esc(name)} (${esc(unit)})" onchange="setQty('${id}',this.value)"><button type="button" onclick="stepQty('${id}',1)" aria-label="เพิ่ม">+</button></div>`; }
  function cardM(m) {
    const it = draftItem(m.MaterialID), lock = draftCat(), other = !it && lock !== null && catKeyOf(m) !== lock, out = m.StockState === 'OUT', low = m.StockState === 'LOW';
    const st = seesQty() ? (out ? 'หมด' : 'คงเหลือ ' + fmtQty(m.Balance) + ' ' + m.Unit) : (out ? 'หมด อาจไม่ได้รับ' : 'หน่วย ' + m.Unit);
    return `<div class="m-pd ${it ? 'sel' : ''} ${out || other ? 'out' : ''}" id="mc_${esc(m.MaterialID)}"><div class="m-ph m-c-${catTone(m)}">${pic(m, 44, 400)}</div><b>${esc(m.Name)}</b><span class="m-mu" ${out || low ? 'style="color:#92281C"' : ''}>${esc(st)}</span>${it ? stepper(it, m.Name, m.Unit) : other ? '<button type="button" class="m-ad off" disabled>คนละหมวด</button>' : `<button type="button" class="m-ad" aria-label="เพิ่ม ${esc(m.Name)}" onclick="MR.add(this,'${esc(m.MaterialID)}')">เพิ่ม</button>`}</div>`;
  }
  /* เลือกชิ้นแรกแล้วรายการไม่ถูกกรองใหม่ (การ์ดอยู่ที่เดิม) · หมวดอื่นขึ้น "คนละหมวด" แทนปุ่มเพิ่ม */
  MR.add = function (btn, id) { addItem(id); MK.buzz(15); };
  drawCatalog = function () {
    if (!mob()) return O.drawCatalog(); if (!$('catGrid')) return;
    const q = (S.draft.q || '').trim().toLowerCase(), c = S.draft.cat;
    const rows = S.materials.filter(m => (!c || m.CategoryID === c) && (!q || (m.Name + ' ' + m.Code).toLowerCase().includes(q)));
    $('catGrid').innerHTML = rows.length ? rows.map(cardM).join('') : `<div style="grid-column:1/-1">${MK.none('search', 'ไม่พบวัสดุ')}</div>`;
  };
  refreshCard = function (id) { if (!mob()) return O.refreshCard(id); if (MR.w && MR.w.step === 3) return; const el = $('mc_' + id), m = matById(id); if (el && m) el.outerHTML = cardM(m); };
  renderItems = function () {
    if (!mob()) return O.renderItems(); if (!MR.w) return; if (MR.w.step === 3) { if (!S.draft.items.length) { MR.step(2); return; } drawReview(); return; }
    if (MR.w.step === 2) MK.act(shopAct());
  };
  MR.note = function (id, v) { const it = draftItem(id); if (it) it.note = v; };
  function drawReview() {
    const W = MR.w, f = S.draft.form, cats = draftCats(), n = S.draft.items.length;
    put({ key: 'create:3', title: W.d ? 'แก้ไขใบเบิก ' + W.d.ReqNo : 'ตรวจและบันทึก', back: 'MR.leave()', ask: false, tabs: steps(3), act: { note: 'รวม ' + n + ' รายการ', btn: 'บันทึกใบเบิก', id: 'saveReqBtn', go: 'MR.save()', busy: MK.saving } },
      `${cats.length > 1 ? `<p class="m-note m-c-r">ใบเบิกนี้มีวัสดุ ${cats.length} หมวด (${cats.map(k => esc(catNameOf(k))).join(', ')}) · 1 ใบเบิกได้ 1 หมวด กรุณาเอารายการหมวดอื่นออก</p>` : ''}
      ${S.draft.items.map(it => { const m = matById(it.materialId) || { MaterialID: it.materialId, Name: it.name || '(วัสดุถูกปิดใช้งาน)', Unit: it.unit || '', StockState: 'OUT' };
        return `<div class="m-bx" style="padding:10px 12px"><div style="display:flex;align-items:center;gap:11px">${sq(m)}<span class="m-g1"><b style="display:block">${esc(m.Name)}</b><span class="m-mu">${seesQty() && m.Balance != null ? 'คงเหลือ ' + fmtQty(m.Balance) + ' ' + esc(m.Unit) : 'หน่วย ' + esc(m.Unit)}</span></span>${stepper(it, m.Name, m.Unit, true)}</div>
        <div style="display:flex;gap:8px;margin-top:8px"><input class="m-fi" style="min-height:46px;font-size:16px" aria-label="หมายเหตุ ${esc(m.Name)}" placeholder="หมายเหตุ (ถ้ามี)" value="${esc(it.note || '')}" oninput="MR.note('${esc(it.materialId)}',this.value)"><button type="button" class="m-lk" onclick="removeItem('${esc(it.materialId)}')">เอาออก</button></div>${m.StockState === 'OUT' ? '<p class="m-mu" style="color:#92281C;margin-top:6px">ของหมดในคลังตอนนี้ อาจไม่ได้รับ</p>' : ''}</div>`; }).join('')}
      <div class="m-bx"><div class="m-h2" style="margin:0"><h2 style="font-size:18px">ข้อมูลใบเบิก</h2><button type="button" class="m-lk" onclick="MR.step(1)">แก้ไข</button></div>
        <p class="m-mu">เพื่อใช้ในงาน</p><p style="margin:0 0 8px">${esc(f.purpose)}</p><p class="m-mu">ผู้รับพัสดุแทน</p><p style="margin:0 0 8px">${esc(f.recv)} · ${esc(f.recvPos)}</p><p class="m-mu">กลุ่มงาน · ต้องการใช้ภายใน</p><p style="margin:0">${esc(f.work)} · ${f.need ? thDate(f.need) : '-'}</p></div>
      <p class="m-mu" style="padding:2px 6px">${S.user.hasSignature ? 'บันทึกแล้วลงลายเซ็นของคุณให้ทันที' : 'ยังไม่ได้ลงทะเบียนลายเซ็น ใบเบิกนี้จะยังไม่มีลายเซ็น'} · แก้ไขได้ถึง ${thDate(W.close)}</p>`);
  }
  MR.save = async function () {
    const D = S.draft, f = D.form, btn = $('saveReqBtn'), x = nextOpen(); if (x) { MR.step(3); return; }
    if (!D.items.length) return toast('กรุณาเพิ่มรายการวัสดุอย่างน้อย 1 รายการ', true);
    if (draftCats().length > 1) return toast('ใบเบิก 1 ใบเบิกได้ 1 หมวด กรุณาเอารายการหมวดอื่นออก', true);
    if (D.items.some(i => !(Number(i.qty) > 0))) return toast('จำนวนเบิกต้องมากกว่า 0 ทุกรายการ', true);
    const fm = S.lists.mine || (S.lists.mine = { status: '', round: '', q: '' }); fm.status = ''; fm.round = ''; fm.q = '';
    const p = { reqId: D.reqId, version: D.version, workGroup: f.work.trim(), purpose: f.purpose.trim(), needByDate: f.need, receiverName: f.recv.trim(), receiverPosition: f.recvPos.trim(),
      items: D.items.map(i => ({ materialId: i.materialId, qty: Number(i.qty), note: (i.note || '').trim() })), listQuery: { mode: 'mine', status: '', roundKey: '', q: '' } };
    setBusy(btn, true); MK.saving = true;
    try {
      const r = await api('apiReqSave', p), d = r.detail;
      if (r.dash) { S.dash = r.dash; S.dashFresh = true; updateBadges(); } if (r.roundOptions) S.roundOptions = r.roundOptions; S.preList = r.list ? { mode: 'mine', data: r.list } : null;
      if (S.recv && d.IsOwner) { S.recv.last = { no: d.ReqNo, work: d.WorkGroup, purpose: d.Purpose, recv: d.ReceiverName, recvPos: d.ReceiverPosition }; if (d.Purpose.length <= 60) S.recv.purposes = [d.Purpose].concat(S.recv.purposes.filter(t => t !== d.Purpose)).slice(0, 4); }
      MR.w = null; MK.forget('mine'); MK.forget('dashboard'); go('mine');
      MK.done({ title: D.reqId ? 'แก้ไขใบเบิกแล้ว' : 'บันทึกใบเบิกแล้ว', no: d.ReqNo, sub: d.Items.length + ' รายการ · แก้ไขได้ถึง ' + thDate(d.CloseKey), sig: d.Signs && d.Signs.REQUESTER ? ((S.mySig && S.mySig.image) || true) : null, btn: 'ดูใบเบิกของฉัน', alt: 'เขียนใบใหม่', altGo: () => go('create') });
    } catch (e) { setBusy(btn, false); toast(e.message, true); }
    MK.saving = false;
  };

  /* ---------- รายการใบเบิก ---------- */
  reqTable = function (rows, mode) {
    if (!mob()) return O.reqTable(rows, mode); if (!rows.length) return MK.none('doc', 'ไม่มีใบเบิก');
    return rows.map((r, i) => { const own = mode === 'mine', k = { OPEN: 1, PENDING: 2, APPROVED: 3, ISSUED: 4 }[r.Status];
      const nx = r.Status === 'OPEN' ? 'แก้ไขได้ถึง ' + thDate(r.CloseKey) : (r.Status === 'PENDING' ? 'รอผู้สั่งจ่ายอนุมัติ' : (r.Status === 'APPROVED' ? (own ? 'รับของได้ภายใน ' : 'จ่ายภายใน ') + thDate(r.IssueDueKey) : (r.Status === 'ISSUED' ? 'จ่ายเมื่อ ' + thDate(r.IssuedAt) : '')));
      return `<button type="button" class="m-bx" style="display:block;width:100%;border:0;text-align:left;font:inherit;color:inherit;cursor:pointer" onclick="openReq('${esc(r.ReqID)}')"><span style="display:flex;align-items:center;gap:8px"><b class="m-g1" style="font-size:18px">${esc(r.ReqNo)}</b>${r.IssueOverdue ? '<span class="m-tag m-c-r">เลยกำหนด</span>' : ''}${tag(r.Status, own)}</span>
        <span style="display:block;margin-top:3px">${esc(r.Purpose)}</span><span class="m-mu" style="display:block">${own ? '' : esc(r.WorkGroup) + ' · ' + esc(r.RequesterName) + ' · '}รอบ ${esc(r.RoundLabel)}</span>${k ? MK.bar(4, k) : ''}${nx ? `<b style="display:block;margin-top:7px;font-size:16px">${esc(nx)}</b>` : ''}</button>`; }).join('');
  };
  renderList = async function (mode, title, desc, statuses, defaultStatus, extra) {
    if (!mob()) return O.renderList(mode, title, desc, statuses, defaultStatus, extra); box.classList.remove('m-legacy');
    const f = S.lists[mode] || (S.lists[mode] = { status: defaultStatus, round: '', q: '' }), page = S.page; MR.find = !!(f.round || f.q);
    const short = statuses.map(s => [s[0], s[0] ? (mode === 'mine' ? { APPROVED: 'รอรับของ', ISSUED: 'ได้รับแล้ว' }[s[0]] : '') || (s[0] === 'OPEN' && mode !== 'mine' ? 'กำลังเขียน' : LAB[s[0]]) : 'ทั้งหมด']);
    let rounds = [];
    const find = () => `<label class="m-find" style="flex:1.35">${I('search', 20)}<input id="lQ" type="search" aria-label="ค้นหา" placeholder="เลขที่ / งาน / ผู้เบิก" value="${esc(f.q)}"></label><label class="m-find"><select id="lRound" aria-label="รอบ"><option value="">ทุกรอบ</option>${rounds.map(r => `<option value="${esc(r.key)}" ${f.round === r.key ? 'selected' : ''}>รอบ ${esc(r.label)}</option>`).join('')}</select></label>`;
    const bars = () => { const on = !!(f.q || f.round); MK.page({ key: page + ':' + f.status, title, back: "go('dashboard')", right: [{ ic: MR.find ? 'x' : 'search', label: MR.find ? 'ปิดค้นหา' : 'ค้นหา', on: MR.find || on, go: 'MR.toggleFind()' }], sub: MR.find ? find() : MK.strip(short, f.status, 'MR.status', 'สถานะ') }); wire(); };
    const draw = d => { if (S.page !== page || MR.more || !$('listBox')) return; $('listBox').innerHTML = reqTable(d.rows, mode) + (d.total > d.rows.length ? `<p class="m-mu">แสดง ${d.rows.length} จาก ${d.total} ใบ</p>` : ''); };
    let run = 0, tm; const reload = async () => {   // เคยเปิดแล้ว = โชว์ของเดิมทันที แล้วค่อยแทนด้วยข้อมูลล่าสุด (ไม่กระพริบ)
      const k = ++run, p = { mode, status: f.status, roundKey: f.round, q: f.q }, ck = JSON.stringify(p), C = S.mLists || (S.mLists = {}), old = C[ck];
      if (old) draw(old); else $('listBox').innerHTML = phcSk(4);
      try { const d = await api('apiReqList', p); C[ck] = d; if (k === run && JSON.stringify(d) !== JSON.stringify(old)) draw(d); } catch (e) { if (k !== run || !$('listBox')) return; if (old) toast(e.message, true); else $('listBox').innerHTML = `<p class="m-note m-c-r">${esc(e.message)}</p>`; } };
    const wire = () => { if (!$('lQ')) return; $('lRound').onchange = () => { f.round = $('lRound').value; reload(); }; $('lQ').oninput = () => { clearTimeout(tm); tm = setTimeout(() => { if ($('lQ')) { f.q = $('lQ').value.trim(); reload(); } }, 350); }; };
    MR.status = v => { f.status = v; bars(); reload(); };
    MR.toggleFind = () => { MR.find = !MR.find; if (!MR.find && (f.q || f.round)) { f.q = ''; f.round = ''; bars(); reload(); return; } bars(); if (MR.find) $('lQ').focus(); };
    bars(); MK.put('<div class="m-bd">' + (mode === 'issue' ? '<button type="button" class="m-lk" onclick="openRoundSummary()">ใบสรุปการจ่ายประจำรอบ</button>' : '') + `<div id="listBox">${phcSk(4)}</div></div>`);
    rounds = await loadRoundOptions(); if (S.page !== page || MR.more || !mob() || !$('listBox')) return; if (MR.find) bars();
    S.reloadList = reload; S.drawList = draw; S.listMode = mode;
    if (S.preList && S.preList.mode === mode) { const d = S.preList.data; S.preList = null; S.mLists = {}; draw(d); } else reload();
  };

  /* ---------- ใบเบิก: ดู / อนุมัติ / จ่าย (ช่องเดิม ap_ apn_ is_ isn_ → doApprove / doIssue เดิม) ---------- */
  MR.bump = function (id, d, max) { const e = $(id), n = Math.max(0, Math.min(max, num(e.value) + d)); e.value = Math.round(n * 100) / 100; };
  const stpIn = (id, v, max, name) => `<div class="m-stp n"><button type="button" onclick="MR.bump('${id}',-1,${max})" aria-label="ลด">−</button><input id="${id}" type="number" min="0" max="${max}" step="any" inputmode="decimal" value="${v}" aria-label="จำนวน ${esc(name)}"><button type="button" onclick="MR.bump('${id}',1,${max})" aria-label="เพิ่ม">+</button></div>`;
  showReq = function (d) {
    if (!mob()) return O.showReq(d); S.cur = d;
    const mode = d.CanApprove && S.page === 'approval' ? 'approve' : (d.CanIssue && S.page === 'issue' ? 'issue' : (d.CanApprove ? 'approve' : (d.CanIssue ? 'issue' : 'view'))), stock = S.user.canApprove || S.user.canIssue, sg = r => d.Signs && d.Signs[r] ? ' · ลงลายเซ็นแล้ว' : '';
    const k = { OPEN: 1, PENDING: 2, APPROVED: 3, ISSUED: 4 }[d.Status], ro = mode === 'view' && !d.IsOwner && (d.Status === 'OPEN' || d.Status === 'PENDING');
    const row = (a, b) => b ? `<p class="m-mu" style="margin-top:6px">${a}</p><p style="margin:0;overflow-wrap:anywhere">${b}</p>` : '';
    const items = d.Items.map((it, i) => {
      const appr = num(it.ApprovedQty), def = Math.min(appr, Math.max(0, num(it.Balance)));
      const info = mode === 'approve' ? `ขอ ${fmtQty(it.RequestedQty)} ${esc(it.Unit)} · คลัง ${fmtQty(it.Balance)}` : (mode === 'issue' ? `อนุมัติ ${fmtQty(appr)} ${esc(it.Unit)} · คลัง ${fmtQty(it.Balance)}` : `ขอ ${fmtQty(it.RequestedQty)} ${esc(it.Unit)}${it.ApprovedQty !== '' ? ' · อนุมัติ ' + fmtQty(it.ApprovedQty) : ''}${it.IssuedQty !== '' ? ' · จ่าย ' + fmtQty(it.IssuedQty) : ''}${stock ? ' · คลัง ' + fmtQty(it.Balance) : ''}`);
      const notes = [it.ItemNote, it.ApproveNote && ('อนุมัติ: ' + it.ApproveNote), mode === 'view' && it.IssueNote && ('จ่าย: ' + it.IssueNote)].filter(Boolean).map(esc).join(' · ');
      const ed = mode === 'approve' ? stpIn('ap_' + i, it.RequestedQty, it.RequestedQty, it.MaterialName) : (mode === 'issue' && appr > 0 ? stpIn('is_' + i, def, appr, it.MaterialName) : '');
      const nt = mode === 'approve' ? `<input class="m-fi" style="min-height:46px;font-size:16px;margin-top:8px" id="apn_${i}" aria-label="เหตุผล ${esc(it.MaterialName)}" placeholder="เหตุผลถ้าลดจำนวน">` : (mode === 'issue' && appr > 0 ? `<input class="m-fi" style="min-height:46px;font-size:16px;margin-top:8px" id="isn_${i}" aria-label="หมายเหตุ ${esc(it.MaterialName)}" placeholder="หมายเหตุ (ถ้ามี)" value="${def < appr ? (def === 0 ? 'ของหมด' : 'ของไม่พอ จ่ายบางส่วน') : ''}">` : '');
      return `<div class="m-bx" style="padding:10px 12px"><div style="display:flex;align-items:center;gap:11px">${sq(it)}<span class="m-g1"><b style="display:block;overflow-wrap:anywhere">${esc(it.MaterialName)}</b><span class="m-mu">${info}</span></span>${ed}</div>${notes ? `<p class="m-mu" style="margin-top:6px">${notes}</p>` : ''}${mode === 'issue' && !(appr > 0) ? '<p class="m-mu" style="margin-top:6px">ไม่อนุมัติรายการนี้</p>' : ''}${nt}</div>`; }).join('');
    const sig = S.user.hasSignature;
    const body = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">${tag(d.Status, d.IsOwner)}${d.IssueOverdue ? '<span class="m-tag m-c-r">เลยกำหนดจ่าย</span>' : ''}<span class="m-mu">รอบ ${esc(d.RoundLabel)}</span></div>${k ? `<div style="margin:0 0 10px">${MK.bar(4, k)}</div>` : ''}
      <div class="m-bx"><b style="display:block">${esc(d.RequesterName)}</b><p class="m-mu">${esc([d.RequesterPosition, d.WorkGroup].filter(Boolean).join(' · '))}</p>${row('เพื่อใช้ในงาน', esc(d.Purpose))}${row('ผู้รับพัสดุแทน', d.ReceiverName ? esc(d.ReceiverName + (d.ReceiverPosition ? ' · ' + d.ReceiverPosition : '')) : '')}${row('ต้องการใช้ภายใน', thDate(d.NeedByDate))}
        ${row('เขียนเมื่อ', thDate(d.CreatedAt) + sg('REQUESTER'))}${d.ApproverName ? row(d.Status === 'REJECTED' ? 'ไม่อนุมัติโดย' : 'อนุมัติโดย', esc(d.ApproverName) + ' · ' + thDate(d.ApprovedAt) + sg('APPROVER')) : ''}${d.IssuerName ? row('จ่ายโดย', esc(d.IssuerName) + ' · ' + thDate(d.IssuedAt) + sg('ISSUER')) : ''}${row('หมายเหตุผู้สั่งจ่าย', esc(d.ApproveNote))}${row('หมายเหตุการจ่าย', esc(d.IssueNote))}${row('เหตุผลยกเลิก', esc(d.CancelReason))}</div>
      ${ro ? `<p class="m-note m-c-y">ดูอย่างเดียว · ${d.Status === 'OPEN' ? 'ผู้เบิกยังแก้ไขได้ถึง ' + thDate(d.CloseKey) + ' จำนวนอาจเปลี่ยน' : 'รอผู้สั่งจ่ายอนุมัติ'}</p>` : ''}
      <div class="m-h2" style="margin-top:4px"><h2>รายการวัสดุ ${d.Items.length}</h2>${mode === 'approve' ? '<span class="m-mu">ปรับจำนวนที่อนุมัติได้</span>' : (mode === 'issue' ? '<span class="m-mu">ใส่จำนวนที่จ่ายจริง</span>' : '')}</div>${items}
      ${mode === 'approve' ? (sig ? '' : `<p class="m-note m-c-r">ต้องลงทะเบียนลายเซ็นก่อนอนุมัติ <button type="button" class="m-lk" onclick="go('signature')">ลงทะเบียนลายเซ็น</button></p>`) + '<label class="m-lb" for="apNote">หมายเหตุ (จำเป็นเมื่อไม่อนุมัติ)</label><input class="m-fi" id="apNote" placeholder="พิมพ์หมายเหตุ">' : (mode === 'issue' ? '<label class="m-lb" for="isNote">หมายเหตุการจ่าย</label><input class="m-fi" id="isNote" placeholder="พิมพ์หมายเหตุ (ถ้ามี)"><p class="m-mu" style="margin-top:8px">กดจ่ายแล้วระบบตัดคลังทันทีและปิดใบเบิก</p>' : '')}
      <div style="display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:8px"><button type="button" class="m-lk" onclick="printReq()">พิมพ์ใบเบิก</button>${d.CanCancel ? '<button type="button" class="m-lk" onclick="cancelReq()">ยกเลิกใบเบิก</button>' : ''}</div>`;
    const foot = mode === 'approve' ? `<button type="button" class="m-sec bad" onclick="doApprove(true)" ${sig ? '' : 'disabled'}>ไม่อนุมัติ</button><button type="button" class="m-pri" id="apBtn" onclick="doApprove(false)" ${sig ? '' : 'disabled'}>อนุมัติและลงนาม</button>` : (mode === 'issue' ? '<button type="button" class="m-pri" id="isBtn" onclick="doIssue()">จ่ายพัสดุ</button>' : (d.CanEdit ? '<button type="button" class="m-sec" onclick="closeModal()">ปิด</button><button type="button" class="m-pri" onclick="editReq()">แก้ไขใบเบิก</button>' : '<button type="button" class="m-pri" onclick="closeModal()">ปิด</button>'));
    openModal('ใบเบิก ' + d.ReqNo, body, foot);
  };
  /* หน้าสำเร็จ: ขึ้นเฉพาะเมื่อคำสั่งเดิมแจ้งว่าสำเร็จ */
  toast = function (msg, err) {
    const a = MR.act; if (mob() && a && !err && /แล้ว$/.test(msg)) { MR.act = null; const no = S.cur ? S.cur.ReqNo : '', rej = /^ไม่อนุมัติ/.test(msg);
      if (a === 'ap' && rej) return O.toast(msg);
      MK.done(a === 'ap' ? { title: 'อนุมัติแล้ว', no, sub: 'ส่งต่อให้ผู้จ่ายพัสดุแล้ว', sig: (S.mySig && S.mySig.image) || true, btn: 'กลับไปรายการ' } : { title: 'จ่ายพัสดุแล้ว', no, sub: 'ตัดยอดคลังและปิดใบเบิกแล้ว', btn: 'กลับไปรายการ', go: () => closeModal() }); return; }
    return O.toast(msg, err);
  };
  doApprove = async function (r) { MR.act = 'ap'; try { await O.doApprove(r); } finally { MR.act = null; } };
  doIssue = async function () { MR.act = 'is'; try { await O.doIssue(); } finally { MR.act = null; } };

  /* ---------- เริ่ม ---------- */
  MK.hold = () => S.page === 'create' && !!S.draft && !MR.more;   // กำลังเขียนใบเบิก: ไม่สลับแบบหน้าจอกลางคัน
  MK.onChange = () => { if (window.__mr2Booted) go(S.page || 'mine'); };
  if (mob()) try { if (!sessionStorage.getItem('mr2.page')) sessionStorage.setItem('mr2.page', 'dashboard'); } catch (e) {}
  if (window.__mr2Booted && S.page) go(S.page);
})();
