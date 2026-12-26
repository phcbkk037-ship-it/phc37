/* PHC37 MR-M 1.0.0 (PWA 2.66.0 · 22/12/2569) — ระบบเบิก–จ่ายวัสดุ หน้าจอมือถือ แบบ A+C
   ทับเฉพาะการแสดงผลตอน MK.on (มือถือ) · คำสั่ง กติกา สิทธิ์ ใช้ของ mr.html เดิมทั้งหมด · หน้าคอมพิวเตอร์ทำงานเหมือนเดิม */
const MR = { more: false, w: null, find: false, act: null };
(function () {
  const O = { go, renderDashboard, renderCreate, drawChips, drawCatalog, refreshCard, renderItems, renderList, reqTable, showReq, toast, updateBadges, doApprove, doIssue, boot: null };
  const I = MK.icon, mob = () => MK.on;
  const TONE = { OPEN: 'b', PENDING: 'y', APPROVED: 'g', ISSUED: 'w', REJECTED: 'r', CANCELLED: 'w' };
  const LAB = { OPEN: 'แก้ไขได้', PENDING: 'รออนุมัติ', APPROVED: 'รอจ่าย', ISSUED: 'จ่ายแล้ว', REJECTED: 'ไม่อนุมัติ', CANCELLED: 'ยกเลิก' };
  const PAGE_T = { stock: 'คลังวัสดุ', reports: 'รายงาน', settings: 'ตั้งค่า', signature: 'ลายเซ็นของฉัน' };
  const tag = (st, own) => `<span class="m-tag m-c-${TONE[st] || 'w'}">${esc(own && st === 'APPROVED' ? 'รอรับของ' : (own && st === 'ISSUED' ? 'ได้รับแล้ว' : LAB[st] || st))}</span>`;
  const box = $('content');
  const isPro = () => S.user && (S.user.canApprove || S.user.canIssue || S.user.canManage);
  function put(html, foot) { box.classList.remove('m-legacy'); box.innerHTML = html; MK.noNav(!!foot); MK.after(); }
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
    MK.nav(x, x.some(i => i.k === p) ? p : 'more');
  }
  function legacyHead() {
    const h = document.getElementById('mHead'); if (h) h.remove();
    const on = mob() && PAGE_T[S.page] && !MR.more; box.classList.toggle('m-legacy', !!on); if (!on) return;
    const d = document.createElement('div'); d.id = 'mHead'; d.innerHTML = MK.head({ title: PAGE_T[S.page], back: 'MR.showMore()' }); box.parentNode.insertBefore(d, box);
  }
  MR.showMore = function () {
    closeModal(); MR.more = true; legacyHead(); window.scrollTo(0, 0); const u = S.user, d = S.dash || {};
    const L = [];
    if (u.canApprove) L.push(['approval', 'อนุมัติใบเบิก', d.approvalPending ? 'รออนุมัติ ' + d.approvalPending + ' ใบ' : 'ไม่มีใบค้าง', 'check', 'y']);
    if (u.canIssue) L.push(['issue', 'จ่ายพัสดุ', d.issuePending ? 'รอจ่าย ' + d.issuePending + ' ใบ' : 'ไม่มีใบค้าง', 'out', 'y']);
    if (seesQty()) L.push(['stock', 'คลังวัสดุ', d.lowStock && d.lowStock.length ? 'ใกล้หมด / หมด ' + d.lowStock.length + ' รายการ' : 'ยอดคงเหลือและบัญชีวัสดุ', 'box', 'r']);
    if (isPro()) L.push(['reports', 'รายงาน', 'สรุปคลัง การจ่าย และใบเบิก', 'chart', 'b']);
    L.push(['signature', 'ลายเซ็นของฉัน', u.hasSignature ? 'ลงทะเบียนแล้ว' : 'ยังไม่ได้ลงทะเบียน', 'pen', u.hasSignature ? 'g' : 'r']);
    if (u.canManage || u.canIssue) L.push(['settings', 'ตั้งค่า', 'รอบเบิก วันหยุด และผู้มีสิทธิ์', 'gear', 'w']);
    put(MK.head({ title: 'เพิ่มเติม', sub: [u.fullName, u.workGroup].filter(Boolean).join(' · ') }) + '<div class="m-bd">' + L.map((r, i) => `<button type="button" class="m-it m-en" style="--i:${i}" onclick="go('${r[0]}')"><span class="m-sq m-c-${r[4]}">${I(r[3], 24)}</span><span class="g1"><b>${esc(r[1])}</b><span class="m-mu">${esc(r[2])}</span></span>${I('next', 20)}</button>`).join('') +
      `<button type="button" class="m-it m-en" style="--i:${L.length}" onclick="goGateway()"><span class="m-sq m-c-g">${I('home', 24)}</span><span class="g1"><b>กลับเมนูหลัก</b><span class="m-mu">ไปหน้าหลักของ PHC37</span></span>${I('next', 20)}</button></div>`);
    nav();
  };
  go = function (page) {
    MR.more = false; MR.w = null; if (MK.apply()) nav();
    if (!mob()) { box.classList.remove('m-legacy'); const h = document.getElementById('mHead'); if (h) h.remove(); MK.noNav(false); return O.go(page); }
    MK.noNav(false); window.scrollTo(0, 0); S.page = page; legacyHead(); O.go(page); nav();
  };
  updateBadges = function () { O.updateBadges(); nav(); };

  /* ---------- หน้าแรก ---------- */
  renderDashboard = async function () {
    if (!mob()) return O.renderDashboard();
    if (S.dashFresh && S.dash) { S.dashFresh = false; updateBadges(); }
    else { if (!S.dash) loading(); try { S.dash = await api('apiDashboard'); updateBadges(); } catch (e) { put(MK.head({ title: 'เบิก–จ่ายวัสดุ' }) + `<div class="m-bd"><p class="m-note m-c-r">${esc(e.message)}</p></div>`); return; } }
    if (S.page !== 'dashboard' || MR.more || !mob()) return;
    const d = S.dash, u = S.user, o = d.rounds.open, p = d.rounds.previous, todo = [];
    if (!u.hasSignature) todo.push(["go('signature')", 'ยังไม่ได้ลงทะเบียนลายเซ็น', u.canApprove ? 'ต้องมีลายเซ็นก่อนอนุมัติใบเบิก' : 'ลงทะเบียนครั้งเดียว ใช้ได้ทุกใบ', 'pen', 'r']);
    if (d.approvalPending) todo.push(["go('approval')", `มีใบเบิกรออนุมัติ ${d.approvalPending} ใบ`, 'รอผู้สั่งจ่ายพิจารณา', 'check', 'y']);
    if (d.issuePending) todo.push(["go('issue')", `รอจ่ายพัสดุ ${d.issuePending} ใบ`, d.issueOverdue ? `เลยกำหนด ${d.issueOverdue} ใบ` : 'จ่ายตามกำหนดของรอบ', 'out', d.issueOverdue ? 'r' : 'y']);
    if (d.lowStock && d.lowStock.length) todo.push(["go('stock')", `วัสดุใกล้หมด / หมด ${d.lowStock.length} รายการ`, d.lowStock.slice(0, 2).map(m => m.Name).join(', '), 'box', 'r']);
    if (d.writingAll) todo.push([`goList('${u.canApprove ? 'approval' : 'issue'}','OPEN')`, `กำลังเขียน ${d.writingAll} ใบ`, 'ทุกกลุ่มงาน ยังไม่ปิดรอบ', 'doc', 'b']);
    put(MK.head({ title: 'เบิก–จ่ายวัสดุ', sub: [u.fullName, u.workGroup].filter(Boolean).join(' · '), subTop: 1, back: 'goGateway()', backLabel: 'กลับเมนูหลัก', tall: 1 }) + `<div class="m-bd m-up">
      <div class="m-sum m-en"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><p class="m-mu">รอบที่เปิดรับอยู่</p><span class="m-tag m-c-${o.daysToClose <= 3 ? 'r' : 'g'}">${o.daysToClose === 0 ? 'วันนี้วันสุดท้าย' : 'อีก ' + o.daysToClose + ' วัน'}</span></div>
        <p class="m-big"><span class="m-rl">${esc(o.label)}</span></p><p class="m-mu">เขียนได้ถึง ${esc(thDate(o.closeKey))} · จ่ายภายใน ${esc(thDate(o.issueDueKey))}</p>
        <div class="m-3">${[['OPEN', 'แก้ไขได้', 'b', d.mine.OPEN], ['PENDING', 'รออนุมัติ', 'y', d.mine.PENDING], ['APPROVED', 'รอรับของ', 'g', d.mine.APPROVED]].map(x => `<button type="button" class="m-c-${x[2]}" onclick="goList('mine','${x[0]}')">${x[1]}<b>${x[3]}</b></button>`).join('')}</div></div>
      ${u.canAdd ? `<button type="button" class="m-it m-c-p m-en" style="--i:1;margin-top:12px;border-radius:26px;padding:14px 14px 14px 18px" onclick="go('create')"><span class="g1"><b style="font-size:20px">ต้องการวัสดุอะไรวันนี้</b><span style="display:block;margin-bottom:9px">ตอบไม่กี่ข้อ แล้วเลือกของได้เลย</span><span class="m-sh" style="display:inline-flex;align-items:center;min-height:46px;padding:0 20px;border-radius:999px;background:var(--m-deep);color:#fff;font-weight:700">เขียนใบเบิก</span></span>${boxArt(88)}</button>` : ''}
      ${p && p.closed && p.daysToIssue >= 0 ? `<p class="m-note m-c-b m-en" style="--i:2">รอบ ${esc(p.label)} ปิดรับแล้ว · จ่ายภายใน ${esc(thDate(p.issueDueKey))}</p>` : ''}
      ${todo.map((t, i) => `<button type="button" class="m-it m-en" style="--i:${i + 2}" onclick="${t[0]}"><span class="m-sq m-c-${t[4]}">${I(t[3], 24)}</span><span class="g1"><b>${esc(t[1])}</b><span class="m-mu">${esc(t[2])}</span></span>${I('next', 20)}</button>`).join('')}
      <div class="m-h2"><h2>ใบเบิกล่าสุดของฉัน</h2><button type="button" class="m-lk" onclick="goList('mine','')">ดูทั้งหมด</button></div>
      ${d.recent.length ? d.recent.slice(0, 4).map((r, i) => `<button type="button" class="m-it m-en" style="--i:${i + 4}" onclick="openReq('${esc(r.ReqID)}')"><span class="g1"><b>${esc(r.Purpose)}</b><span class="m-mu">${esc(r.ReqNo)} · รอบ ${esc(r.RoundLabel)}</span></span>${tag(r.Status, true)}</button>`).join('') : MK.none('doc', 'ยังไม่มีใบเบิก')}</div>`);
  };
  function boxArt(s) { return `<svg width="${s}" height="${s}" viewBox="0 0 120 120" aria-hidden="true" style="flex:none"><circle cx="60" cy="62" r="46" fill="#FFF1E6"/><path d="M28 50l32 14v36L28 86z" fill="#EE9270"/><path d="M60 64l32-14v36l-32 14z" fill="#F4A988"/><path d="M28 50l32-14 32 14-32 14z" fill="#FFC9B0"/><path d="M44 43l32 14v11l-8-3V60L36 46z" fill="#0D3B36"/><circle cx="100" cy="28" r="6" fill="#FFE28A"/><circle cx="16" cy="38" r="4" fill="#9FE2C9"/></svg>`; }

  /* ---------- เขียนใบเบิก: 1 กรอกทีละข้อ → 2 เลือกวัสดุ → 3 ตรวจและบันทึก ---------- */
  const recv = () => S.recv || { groups: [], purposes: [], last: null };
  const grp = name => recv().groups.find(g => g.name === name);
  const okP = () => S.draft.form.purpose.trim().length > 0, okR = () => !!(S.draft.form.recv.trim() && S.draft.form.recvPos.trim()), okW = () => !!S.draft.form.work.trim();
  const nextOpen = () => !okP() ? 1 : (!okR() ? 2 : (!okW() ? 3 : 0));
  renderCreate = function (detail) {
    if (!mob()) return O.renderCreate(detail);
    const u = S.user, o = (S.dash && S.dash.rounds && S.dash.rounds.open) || {};
    if (!detail && !u.canAdd) { put(MK.head({ title: 'เขียนใบเบิก', back: "go('dashboard')" }) + '<div class="m-bd"><p class="m-note m-c-y">บัญชีนี้ไม่มีสิทธิ์เขียนใบเบิก (สิทธิ์เพิ่มข้อมูลใน Gateway)</p></div>'); return; }
    S.draft = { reqId: detail ? detail.ReqID : '', version: detail ? detail.Version : 0, cat: '', q: '',
      items: detail ? detail.Items.map(it => ({ materialId: it.MaterialID, qty: it.RequestedQty, note: it.ItemNote, name: it.MaterialName, unit: it.Unit })) : [],
      form: { work: detail ? detail.WorkGroup : (u.workGroup || ''), need: detail ? keyOf(detail.NeedByDate) : (o.issueDueKey || ''), purpose: detail ? detail.Purpose : '', recv: detail ? detail.ReceiverName : '', recvPos: detail ? detail.ReceiverPosition : '' } };
    MR.w = { step: 1, open: 0, dd: true, free: false, workFree: false, d: detail || null, round: detail ? detail.RoundLabel : (o.label || ''), close: detail ? detail.CloseKey : o.closeKey };
    MR.w.open = nextOpen(); MK.noNav(true); MR.draw(); refreshMaterialsQuiet();
  };
  MR.leave = async function () {
    const W = MR.w, D = S.draft; if (W.step > 1) { MR.step(W.step - 1); return; }
    if (!W.d && (D.items.length || D.form.purpose.trim() || D.form.recv.trim())) { const c = await confirmBox('ออกจากการเขียนใบเบิก', '<p>ข้อมูลที่กรอกไว้จะหายไป</p>', 'ออก', true); if (!c.ok) return; }
    if (W.d) { const id = W.d.ReqID; go('mine'); openReq(id); } else go('dashboard');
  };
  MR.step = function (n) { MR.keep(); if (n > 1) { const x = nextOpen(); if (x) { MR.w.step = 1; MR.w.open = x; MR.draw(); toast('ตอบให้ครบก่อน: ' + ['', 'ใช้ในงานอะไร', 'ผู้รับพัสดุแทน', 'กลุ่มงาน'][x], true); return; } } if (n === 3 && !S.draft.items.length) { toast('ยังไม่ได้เลือกวัสดุ', true); return; } MR.w.step = n; window.scrollTo(0, 0); MR.draw(); };
  MR.keep = function () { if (!MR.w || !S.draft) return; const f = S.draft.form; if ($('wP')) f.purpose = $('wP').value; if ($('wR')) f.recv = $('wR').value; if ($('wRp')) f.recvPos = $('wRp').value; if ($('wW')) f.work = $('wW').value; if ($('wN')) f.need = dateVal('wN'); };
  MR.open = function (n) { MR.keep(); MR.w.open = MR.w.open === n ? 0 : n; MR.w.dd = !okR(); MR.draw(); };
  MR.okQ = function (n) { MR.keep(); if (n === 1 && !okP()) return toast('กรุณาระบุ “เพื่อใช้ในงาน”', true); if (n === 2 && !okR()) return toast('กรุณาระบุชื่อและตำแหน่งผู้รับแทน', true); if (n === 3 && !okW()) return toast('กรุณาระบุงาน (กลุ่มงาน)', true); MR.w.open = nextOpen(); MR.w.dd = !okR(); MR.draw(); };
  MR.purpose = function (t) { MR.keep(); S.draft.form.purpose = t; MR.w.open = nextOpen(); MR.draw(); };
  MR.dd = function () { MR.keep(); MR.w.dd = !MR.w.dd; MR.draw(); };
  MR.pick = function (i) { const g = grp(S.draft.form.work), p = g && g.people[i]; if (!p) return; S.draft.form.recv = p[0]; S.draft.form.recvPos = p[1]; MR.w.free = !p[1]; MR.w.dd = false; if (p[1]) MR.w.open = nextOpen(); else toast('ยังไม่มีตำแหน่งในทะเบียนบุคลากร กรุณาพิมพ์ตำแหน่ง', true); MR.draw(); };
  MR.free = function (on) { MR.keep(); MR.w.free = on; S.draft.form.recv = ''; S.draft.form.recvPos = ''; MR.w.dd = true; MR.draw(); const e = $('wR'); if (on && e) e.focus(); };
  MR.work = function (n) { MR.keep(); const f = S.draft.form, old = grp(f.work), g = grp(n); if (n !== f.work && f.recv && !MR.w.free && old && old.people.some(p => p[0] === f.recv) && !(g && g.people.some(p => p[0] === f.recv))) { f.recv = ''; f.recvPos = ''; } f.work = n; MR.w.workFree = false; MR.draw(); };
  MR.workFree = function () { MR.keep(); MR.w.workFree = true; S.draft.form.work = ''; MR.draw(); const e = $('wW'); if (e) e.focus(); };
  MR.copy = function () { const l = recv().last; if (!l) return; MR.keep(); const f = S.draft.form, W = MR.w; f.purpose = l.purpose; W.open = 0; MR.draw(); setTimeout(() => { if (MR.w !== W || W.step !== 1) return; f.recv = l.recv; f.recvPos = l.recvPos; if (l.work) f.work = l.work; const g = grp(f.work); W.free = !(g && g.people.some(p => p[0] === f.recv)); W.open = nextOpen(); MR.draw(); }, 330); };
  MR.draw = function () { if (!MR.w) return; $('toasts').innerHTML = ''; if (MR.w.step === 1) drawForm(); else if (MR.w.step === 2) drawShop(); else drawReview(); };
  function drawForm() {
    const W = MR.w, f = S.draft.form, p = okP(), r = okR(), w = okW(), left = (p ? 0 : 1) + (r ? 0 : 1) + (w ? 0 : 1), g = grp(f.work), first = !W.drawn; W.drawn = true;
    const c = k => k ? '' : 'off', anim = first ? 'm-en' : '';
    const q = (n, ok, t, v, body) => `<div class="m-q ${anim}" style="--i:${n}"><button type="button" class="m-qh" aria-expanded="${W.open === n}" onclick="MR.open(${n})"><span class="m-qn m-c-${ok ? 'g' : 'y'} ${ok ? 'm-po' : ''}">${ok ? I('M5 12l5 5 9-10', 20, 2.6) : n}</span><span class="m-g1"><b>${t}</b><span class="m-mu">${v}</span></span>${ok && W.open !== n ? '<span style="font-weight:700;color:#A83A22">แก้ไข</span>' : ''}</button>${W.open === n ? `<div class="m-qb">${body()}</div>` : ''}</div>`;
    const ok = n => `<button type="button" class="m-ad" style="width:100%;margin-top:10px" onclick="MR.okQ(${n})">ตกลง</button>`;
    const chips = recv().purposes;
    const q1 = () => `${chips.length ? `<div class="m-chs" style="margin-bottom:10px">${chips.map(t => `<button type="button" class="m-ch ${f.purpose === t ? 'on' : ''}" data-v="${esc(t)}" onclick="MR.purpose(this.dataset.v)">${esc(t)}</button>`).join('')}</div>` : ''}<input class="m-fi" id="wP" maxlength="300" aria-label="เพื่อใช้ในงาน" placeholder="เช่น ให้บริการคลินิกโรคเรื้อรัง" value="${esc(f.purpose)}" onkeydown="if(event.key==='Enter')MR.okQ(1)">${ok(1)}`;
    const q2 = () => (g && !W.free) ? `<button type="button" class="m-fi" style="display:flex;align-items:center;gap:8px;text-align:left;cursor:pointer" aria-expanded="${W.dd}" onclick="MR.dd()"><span class="m-g1">${f.recv ? esc(f.recv) : 'เลือกผู้รับพัสดุ'}</span><span style="display:flex;transition:transform .3s;transform:${W.dd ? 'rotate(180deg)' : 'none'}">${I('down', 20)}</span></button>
        ${W.dd ? `<div class="m-dd"><p class="m-c-g">${esc(g.name)} · ${g.people.length} คน</p><div>${g.people.map((x, i) => `<button type="button" class="${f.recv === x[0] ? 'on' : ''}" onclick="MR.pick(${i})"><span class="m-qn m-c-${'gbyrw'[i % 5]}">${esc(initial(x[0]))}</span><span class="m-g1"><b>${esc(x[0])}</b><span class="m-mu">${esc(x[1] || 'ยังไม่ระบุตำแหน่ง')}</span></span>${f.recv === x[0] ? I('M5 12l5 5 9-10', 20, 2.6) : ''}</button>`).join('')}<button type="button" style="font-weight:700;color:#A83A22" onclick="MR.free(true)">คนนอกกลุ่มงาน พิมพ์ชื่อเอง</button></div></div>` : ok(2)}`
      : `<input class="m-fi" id="wR" maxlength="150" aria-label="ชื่อผู้รับแทน" placeholder="ชื่อ–นามสกุล ผู้มารับพัสดุ" value="${esc(f.recv)}"><input class="m-fi" id="wRp" maxlength="150" aria-label="ตำแหน่งผู้รับแทน" placeholder="ตำแหน่งผู้รับแทน" value="${esc(f.recvPos)}" style="margin-top:8px">${ok(2)}${g ? '<button type="button" class="m-lk" onclick="MR.free(false)">เลือกจากรายชื่อในกลุ่มงาน</button>' : ''}`;
    const gs = recv().groups, wf = W.workFree || !gs.length || (f.work && !g);
    const q3 = () => `${gs.length ? `<p class="m-lb" style="margin-top:2px">กลุ่มงาน</p><div class="m-chs">${gs.map(x => `<button type="button" class="m-ch ${!W.workFree && f.work === x.name ? 'on' : ''}" data-v="${esc(x.name)}" onclick="MR.work(this.dataset.v)">${esc(x.name)}</button>`).join('')}<button type="button" class="m-ch ${wf ? 'on' : ''}" onclick="MR.workFree()">อื่น ๆ</button></div>` : '<p class="m-lb">กลุ่มงาน</p>'}${wf ? `<input class="m-fi" id="wW" aria-label="กลุ่มงาน" placeholder="ชื่อกลุ่มงาน" value="${esc(f.work)}" style="margin-top:8px">` : ''}<p class="m-lb">ต้องการใช้พัสดุภายในวันที่</p>${dateField('wN', f.need)}${ok(3)}`;
    put(MK.head({ title: W.d ? 'แก้ไขใบเบิก ' + W.d.ReqNo : 'เขียนใบเบิก', sub: 'รอบ ' + W.round, step: 'ขั้นที่ 1 จาก 3', back: 'MR.leave()',
      extra: `<div style="display:flex;align-items:center;gap:14px;margin-top:8px"><svg class="m-box" width="116" height="102" viewBox="0 0 128 112" aria-hidden="true" style="flex:none"><g><rect x="30" y="26" width="24" height="42" rx="4" fill="#A8D8FF"/><path d="M35 34h14M35 41h14M35 48h9" stroke="#1F4E85" stroke-width="2.5"/></g><g class="${c(w)}"><rect x="50" y="18" width="26" height="46" rx="6" fill="#9FE2C9"/><path d="M50 30h26" stroke="#165C44" stroke-width="3"/></g><g class="${c(p && !W.p0)}" data-g="p"><path d="M78 14h9v44h-9zM78 14l4.500-9 4.500 9z" fill="#FFE28A"/></g><g class="${c(r && !W.r0)}" data-g="r"><circle cx="96" cy="36" r="9" fill="#FFC9B0"/><path d="M85 66a11 18 0 0 1 22 0z" fill="#FF8A6B"/></g><path d="M20 54h88l-7 48a5 5 0 0 1-5 4H32a5 5 0 0 1-5-4z" fill="#F4A988"/><path d="M20 54h88l-2 13H22z" fill="#EE9270"/><rect x="52" y="54" width="24" height="24" fill="#FFD9C7"/></svg>
        <div class="m-g1"><b style="font-size:21px;line-height:1.35;display:block">${left ? 'เหลืออีก ' + left + ' ข้อ' : 'ครบแล้ว เปิดคลังได้เลย'}</b><p>${left ? 'ข้อที่เหลือระบบกรอกให้แล้ว' : 'ข้อมูลลงกล่องครบแล้ว'}</p><div class="m-pg"><i style="width:${100 - left * 25}%"></i></div></div></div>` }) + `<div class="m-bd m-hasfoot">
      ${left && recv().last && !W.d ? `<button type="button" class="m-it m-c-p m-sh ${anim}" onclick="MR.copy()">${I('bolt', 28)}<span class="g1"><b>ใช้ข้อมูลเหมือนใบล่าสุด</b>แตะครั้งเดียว กรอกครบ</span></button>` : ''}
      ${q(1, p, 'ใช้ในงานอะไร', p ? esc(f.purpose) : (chips.length ? 'แตะเลือก หรือพิมพ์เอง' : 'พิมพ์สั้น ๆ'), q1)}
      ${q(2, r, 'ใครมารับของแทน', r ? esc(f.recv + ' · ' + f.recvPos) : (g ? 'เลือกจากรายชื่อในกลุ่มงาน' : 'ชื่อและตำแหน่ง'), q2)}
      ${q(3, w, 'กลุ่มงาน และวันที่ต้องการใช้', w ? esc(f.work) + (f.need ? ' · ภายใน ' + thDate(f.need) : '') : 'เลือกกลุ่มงาน', q3)}</div>
      <div class="m-foot"><button type="button" class="m-pri ${left ? 'off' : 'm-sh'}" onclick="MR.step(2)">${left ? 'เลือกวัสดุ' : (S.draft.items.length ? 'ไปหน้าเลือกวัสดุ' : 'เปิดคลัง เลือกวัสดุ')}</button></div>`, true);
    W.p = p; W.r = r;
  }
  function initial(n) { return String(n || '').replace(/^(นางสาว|นาง|นาย|น\.ส\.|ทพญ\.|ทพ\.|พญ\.|นพ\.|ดร\.|ภญ\.|ภก\.|พ\.จ\.อ\.)\s*/, '').replace(/^[เแโใไ]/, '').charAt(0) || '-'; }

  function drawShop() {
    const W = MR.w;
    put(MK.head({ title: 'เลือกวัสดุ', sub: 'รอบ ' + W.round, step: 'ขั้นที่ 2 จาก 3', back: 'MR.leave()', extra: `<label class="m-find">${I('search', 20)}<input id="cq" type="search" aria-label="ค้นหาวัสดุ" placeholder="ค้นหาชื่อหรือรหัสวัสดุ" value="${esc(S.draft.q)}" oninput="S.draft.q=this.value;drawCatalog()"></label><div id="chips"></div>` }) +
      '<div class="m-bd"><div id="mLock"></div><div class="m-shop" id="catGrid"></div></div><div id="mCart"></div>', true);
    W.first = true; drawChips(); drawCatalog(); renderItems(); W.first = false;
  }
  MR.cat = function (v) { S.draft.cat = v; drawChips(); MR.w.first = true; drawCatalog(); MR.w.first = false; };
  drawChips = function () {
    if (!mob()) return O.drawChips(); if (!$('chips') || !$('mLock')) return;
    const all = S.materials, lock = draftCat();
    $('mLock').innerHTML = lock !== null ? '<p class="m-note m-c-b">1 ใบเบิกได้ 1 หมวด · หมวดอื่นเขียนเป็นใบใหม่</p>' : '';
    if (lock !== null) { $('chips').innerHTML = MK.strip([['1', catNameOf(lock)]], '1', 'void', 'หมวดของใบนี้'); return; }
    const cnt = id => all.filter(m => !id || m.CategoryID === id).length;
    $('chips').innerHTML = MK.strip([['', 'ทั้งหมด ' + all.length]].concat(S.categories.filter(c => cnt(c.CategoryID)).map(c => [c.CategoryID, c.Name + ' ' + cnt(c.CategoryID)])), S.draft.cat, 'MR.cat', 'หมวดวัสดุ'); MK.after();
  };
  function stepper(it, name, unit, small) { const id = esc(it.materialId); return `<div class="m-stp ${small ? 'n' : ''}"><button type="button" onclick="stepQty('${id}',-1)" aria-label="ลด">−</button><input type="number" min="0" step="any" inputmode="decimal" value="${esc(it.qty)}" aria-label="จำนวน ${esc(name)} (${esc(unit)})" onchange="setQty('${id}',this.value)"><button type="button" onclick="stepQty('${id}',1)" aria-label="เพิ่ม">+</button></div>`; }
  function cardM(m, i) {
    const it = draftItem(m.MaterialID), out = m.StockState === 'OUT', low = m.StockState === 'LOW';
    const st = seesQty() ? (out ? 'หมด' : 'คงเหลือ ' + fmtQty(m.Balance) + ' ' + m.Unit) : (out ? 'หมด อาจไม่ได้รับ' : 'หน่วย ' + m.Unit);
    return `<div class="m-pd ${it ? 'sel' : ''} ${out ? 'out' : ''} ${i != null ? 'm-en' : ''}" style="--i:${Math.min(i || 0, 8)}" id="mc_${esc(m.MaterialID)}"><div class="m-ph m-c-${catTone(m)}">${pic(m, 44, 400)}</div><b>${esc(m.Name)}</b><span class="m-mu" ${out || low ? 'style="color:#92281C"' : ''}>${esc(st)}</span>${it ? stepper(it, m.Name, m.Unit) : `<button type="button" class="m-ad" aria-label="เพิ่ม ${esc(m.Name)}" onclick="MR.add(this,'${esc(m.MaterialID)}')">เพิ่ม</button>`}</div>`;
  }
  MR.add = function (btn, id) { const n = S.draft.items.length, m = matById(id), from = btn.closest('.m-pd').querySelector('.m-ph').getBoundingClientRect(); const ghost = { animate: btn.animate, getBoundingClientRect: () => from }; addItem(id); if (S.draft.items.length > n) { MK.fly(ghost, document.querySelector('.m-cart .bk'), I(catSvg(m), 28), 'm-c-' + catTone(m)); MK.buzz(15); } };
  drawCatalog = function () {
    if (!mob()) return O.drawCatalog(); if (!$('catGrid')) return;
    const q = (S.draft.q || '').trim().toLowerCase(), c = S.draft.cat, lock = draftCat();
    const rows = S.materials.filter(m => (lock !== null ? catKeyOf(m) === lock : (!c || m.CategoryID === c)) && (!q || (m.Name + ' ' + m.Code).toLowerCase().includes(q)));
    const an = MR.w && MR.w.first; $('catGrid').innerHTML = rows.length ? rows.map((m, i) => cardM(m, an ? i : null)).join('') : `<div style="grid-column:1/-1">${MK.none('search', 'ไม่พบวัสดุ')}</div>`;
  };
  refreshCard = function (id) { if (!mob()) return O.refreshCard(id); if (MR.w && MR.w.step === 3) return; const el = $('mc_' + id), m = matById(id); if (el && m) el.outerHTML = cardM(m, null); };
  renderItems = function () {
    if (!mob()) return O.renderItems(); if (!MR.w) return; if (MR.w.step === 3) { if (!S.draft.items.length) { MR.step(2); return; } drawReview(true); return; }
    const b = $('mCart'); if (!b) return; const n = S.draft.items.length, had = !!b.firstElementChild;
    if (!n) { b.innerHTML = ''; return; }
    if (had) { b.querySelector('.ct').textContent = 'เลือกแล้ว ' + n + ' รายการ'; return; }
    b.innerHTML = `<button type="button" class="m-cart in" onclick="MR.step(3)"><span class="bk">${I('box', 25)}</span><span class="m-g1"><b class="ct" style="display:block">เลือกแล้ว ${n} รายการ</b><span style="font-size:15px;color:#D3EDE6">${esc(catNameOf(draftCat()))}</span></span><span class="nx">ถัดไป</span></button>`;
  };
  MR.note = function (id, v) { const it = draftItem(id); if (it) it.note = v; };
  function drawReview(quiet) {
    const W = MR.w, f = S.draft.form, cats = draftCats(), y = window.scrollY, a = quiet ? '' : 'm-en';
    put(MK.head({ title: 'ตรวจและบันทึก', sub: 'รอบ ' + W.round, step: 'ขั้นที่ 3 จาก 3', back: 'MR.leave()' }) + `<div class="m-bd m-hasfoot">
      ${cats.length > 1 ? `<p class="m-note m-c-r">ใบเบิกนี้มีวัสดุ ${cats.length} หมวด (${cats.map(k => esc(catNameOf(k))).join(', ')}) · 1 ใบเบิกได้ 1 หมวด กรุณาเอารายการหมวดอื่นออก</p>` : ''}
      ${S.draft.items.map((it, i) => { const m = matById(it.materialId) || { MaterialID: it.materialId, Name: it.name || '(วัสดุถูกปิดใช้งาน)', Unit: it.unit || '', StockState: 'OUT' };
        return `<div class="m-bx ${a}" style="--i:${i};padding:10px 12px"><div style="display:flex;align-items:center;gap:11px">${sq(m)}<span class="m-g1"><b style="display:block">${esc(m.Name)}</b><span class="m-mu">${seesQty() && m.Balance != null ? 'คงเหลือ ' + fmtQty(m.Balance) + ' ' + esc(m.Unit) : 'หน่วย ' + esc(m.Unit)}</span></span>${stepper(it, m.Name, m.Unit, true)}</div>
        <div style="display:flex;gap:8px;margin-top:8px"><input class="m-fi" style="min-height:46px;font-size:16px" aria-label="หมายเหตุ ${esc(m.Name)}" placeholder="หมายเหตุ (ถ้ามี)" value="${esc(it.note || '')}" oninput="MR.note('${esc(it.materialId)}',this.value)"><button type="button" class="m-lk" onclick="removeItem('${esc(it.materialId)}')">เอาออก</button></div>${m.StockState === 'OUT' ? '<p class="m-mu" style="color:#92281C;margin-top:6px">ของหมดในคลังตอนนี้ อาจไม่ได้รับ</p>' : ''}</div>`; }).join('')}
      <button type="button" class="m-lk" onclick="MR.step(2)">เพิ่มวัสดุอีก</button>
      <div class="m-bx ${a}" style="--i:4"><div class="m-h2" style="margin:0"><h2 style="font-size:18px">ข้อมูลใบเบิก</h2><button type="button" class="m-lk" onclick="MR.w.open=0;MR.step(1)">แก้ไข</button></div>
        <p class="m-mu">เพื่อใช้ในงาน</p><p style="margin:0 0 8px">${esc(f.purpose)}</p><p class="m-mu">ผู้รับพัสดุแทน</p><p style="margin:0 0 8px">${esc(f.recv)} · ${esc(f.recvPos)}</p><p class="m-mu">กลุ่มงาน · ต้องการใช้ภายใน</p><p style="margin:0">${esc(f.work)} · ${f.need ? thDate(f.need) : '-'}</p></div>
      <p class="m-mu" style="padding:2px 6px">${S.user.hasSignature ? 'บันทึกแล้วลงลายเซ็นของคุณให้ทันที' : 'ยังไม่ได้ลงทะเบียนลายเซ็น ใบเบิกนี้จะยังไม่มีลายเซ็น'} · แก้ไขได้ถึง ${thDate(W.close)}</p></div>
      <div class="m-foot"><button type="button" class="m-pri m-sh" id="saveReqBtn" onclick="MR.save()">บันทึกใบเบิก</button></div>`, true);
    if (quiet) window.scrollTo(0, y);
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
      MR.w = null; go('mine');
      MK.done({ title: D.reqId ? 'แก้ไขใบเบิกแล้ว' : 'บันทึกใบเบิกแล้ว', no: d.ReqNo, sub: d.Items.length + ' รายการ · แก้ไขได้ถึง ' + thDate(d.CloseKey), sig: d.Signs && d.Signs.REQUESTER ? ((S.mySig && S.mySig.image) || true) : null, btn: 'ดูใบเบิกของฉัน', alt: 'เขียนใบใหม่', altGo: () => go('create') });
    } catch (e) { setBusy(btn, false); toast(e.message, true); }
    MK.saving = false;
  };

  /* ---------- รายการใบเบิก ---------- */
  reqTable = function (rows, mode) {
    if (!mob()) return O.reqTable(rows, mode); if (!rows.length) return MK.none('doc', 'ไม่มีใบเบิก');
    return rows.map((r, i) => { const own = mode === 'mine', k = { OPEN: 1, PENDING: 2, APPROVED: 3, ISSUED: 4 }[r.Status];
      const nx = r.Status === 'OPEN' ? 'แก้ไขได้ถึง ' + thDate(r.CloseKey) : (r.Status === 'PENDING' ? 'รอผู้สั่งจ่ายอนุมัติ' : (r.Status === 'APPROVED' ? (own ? 'รับของได้ภายใน ' : 'จ่ายภายใน ') + thDate(r.IssueDueKey) : (r.Status === 'ISSUED' ? 'จ่ายเมื่อ ' + thDate(r.IssuedAt) : '')));
      return `<button type="button" class="m-bx m-en" style="--i:${Math.min(i, 8)};display:block;width:100%;border:0;text-align:left;font:inherit;color:inherit;cursor:pointer" onclick="openReq('${esc(r.ReqID)}')"><span style="display:flex;align-items:center;gap:8px"><b class="m-g1" style="font-size:18px">${esc(r.ReqNo)}</b>${r.IssueOverdue ? '<span class="m-tag m-c-r">เลยกำหนด</span>' : ''}${tag(r.Status, own)}</span>
        <span style="display:block;margin-top:3px">${esc(r.Purpose)}</span><span class="m-mu" style="display:block">${own ? '' : esc(r.WorkGroup) + ' · ' + esc(r.RequesterName) + ' · '}รอบ ${esc(r.RoundLabel)}</span>${k ? MK.bar(4, k) : ''}${nx ? `<b style="display:block;margin-top:7px;font-size:16px">${esc(nx)}</b>` : ''}</button>`; }).join('');
  };
  MR.toggleFind = function () { MR.find = !MR.find; $('mFind').hidden = !MR.find; if (MR.find) $('lQ').focus(); };
  renderList = async function (mode, title, desc, statuses, defaultStatus, extra) {
    if (!mob()) return O.renderList(mode, title, desc, statuses, defaultStatus, extra);
    const f = S.lists[mode] || (S.lists[mode] = { status: defaultStatus, round: '', q: '' }), page = S.page; MR.find = !!(f.round || f.q);
    const short = statuses.map(s => [s[0], s[0] ? (mode === 'mine' ? { APPROVED: 'รอรับของ', ISSUED: 'ได้รับแล้ว' }[s[0]] : '') || (s[0] === 'OPEN' && mode !== 'mine' ? 'กำลังเขียน' : LAB[s[0]]) : 'ทั้งหมด']);
    const rounds = await loadRoundOptions(); if (S.page !== page || MR.more || !mob()) return;
    const frame = () => put(MK.head({ title, back: mode === 'mine' ? '' : "go('dashboard')", right: `<button type="button" class="m-ib" aria-label="ค้นหา" onclick="MR.toggleFind()">${I('search')}</button>`,
      extra: `<div id="mFind" ${MR.find ? '' : 'hidden'}><label class="m-find">${I('search', 20)}<input id="lQ" type="search" aria-label="ค้นหา" placeholder="เลขที่ / งาน / ผู้เบิก" value="${esc(f.q)}"></label><label class="m-find" style="margin-top:8px"><select id="lRound" aria-label="รอบ"><option value="">ทุกรอบ</option>${rounds.map(r => `<option value="${esc(r.key)}" ${f.round === r.key ? 'selected' : ''}>รอบ ${esc(r.label)}</option>`).join('')}</select></label></div>` + MK.strip(short, f.status, 'MR.status', 'สถานะ') }) +
      `<div class="m-bd">${mode === 'issue' ? '<button type="button" class="m-lk" onclick="openRoundSummary()">ใบสรุปการจ่ายประจำรอบ</button>' : ''}<div id="listBox">${phcSk(4)}</div></div>`);
    frame();
    const draw = d => { if (S.page !== page || MR.more || !$('listBox')) return; $('listBox').innerHTML = reqTable(d.rows, mode) + (d.total > d.rows.length ? `<p class="m-mu">แสดง ${d.rows.length} จาก ${d.total} ใบ</p>` : ''); };
    let run = 0; const reload = async () => { const k = ++run; f.round = $('lRound').value; f.q = $('lQ').value.trim(); $('listBox').innerHTML = phcSk(4);
      try { const d = await api('apiReqList', { mode, status: f.status, roundKey: f.round, q: f.q }); if (k === run) draw(d); } catch (e) { if (k === run && $('listBox')) $('listBox').innerHTML = `<p class="m-note m-c-r">${esc(e.message)}</p>`; } };
    MR.status = v => { f.status = v; document.querySelectorAll('.m-strip button').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); MK.after(); reload(); };
    $('lRound').onchange = reload; let tm; $('lQ').oninput = () => { clearTimeout(tm); tm = setTimeout(reload, 350); };
    S.reloadList = reload; S.drawList = draw; S.listMode = mode;
    if (S.preList && S.preList.mode === mode) { const d = S.preList.data; S.preList = null; draw(d); } else reload();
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
    const foot = mode === 'approve' ? `<button type="button" class="m-sec bad" onclick="doApprove(true)" ${sig ? '' : 'disabled'}>ไม่อนุมัติ</button><button type="button" class="m-pri m-sh" id="apBtn" onclick="doApprove(false)" ${sig ? '' : 'disabled'}>อนุมัติและลงนาม</button>` : (mode === 'issue' ? '<button type="button" class="m-pri m-sh" id="isBtn" onclick="doIssue()">จ่ายพัสดุ</button>' : (d.CanEdit ? '<button type="button" class="m-sec" onclick="closeModal()">ปิด</button><button type="button" class="m-pri" onclick="editReq()">แก้ไขใบเบิก</button>' : '<button type="button" class="m-pri" onclick="closeModal()">ปิด</button>'));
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
