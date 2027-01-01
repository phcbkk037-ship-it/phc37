/* PHC37 IT-M 1.1.0 (PWA 2.74.0 · 28/12/2569) — ครุภัณฑ์คอมพิวเตอร์และแจ้งซ่อม หน้าจอมือถือ "แบบนิ่ง" (โครงจาก mkit 1.1) + สแกน QR ในระบบ
   ทับเฉพาะการแสดงผลตอน MK.on (มือถือ) · คำสั่ง กติกา สิทธิ์ ใช้ของ it.html เดิมทั้งหมด · หน้าคอมพิวเตอร์ทำงานเหมือนเดิม */
const IM = { more: false, qk: [], sc: null };
(function () {
  const O = { go, rerender, setNav, updateBadges, openFile, startReport, renderDashboard, renderJobs, renderReport, renderMine, repList, repKeep, sendReport, saveClose, applyState };
  const I = MK.icon, mob = () => MK.on, box = $('content');
  const TT = { PC: 'b', LAPTOP: 'b', PRINTER: 'y', UPS: 'g', MONITOR: 'b', NETWORK: 'w', TABLET: 'p', PHONE: 'p', OTHER: 'w' };
  const LEG = { assets: 'ทะเบียนเครื่อง', file: 'แฟ้มเครื่อง', reports: 'รายงาน', settings: 'ตั้งค่า' };
  const sq = t => `<span class="m-sq m-c-${TT[t] || 'w'}">${svg(ICON[t] || ICON.OTHER, 27)}</span>`;
  const js = v => esc(JSON.stringify(String(v)));
  const SYNC = { ic: 'sync', label: 'โหลดข้อมูลล่าสุด', go: 'IM.sync()' };
  /** o = แถบของหน้า (MK.page) · วาดเฉพาะเนื้อหา แถบอื่นอยู่ที่เดิม */
  function put(o, html) { cbClose(); box.classList.remove('m-legacy'); MK.page(o); MK.put('<div class="m-bd">' + html + '</div>'); }
  function nav() {
    if (!mob() || !S.user) return; const m = S.user.isManager, nw = S.jobs.filter(j => j.Status === 'NEW').length, my = S.jobs.filter(j => isMine(j) && isOpenJob(j)).length, p = IM.more ? 'more' : S.page;
    const x = m ? [{ k: 'dashboard', t: 'ภาพรวม', ic: 'home', go: "go('dashboard')" }, { k: 'jobs', t: 'งานซ่อม', ic: 'tool', n: nw || '', go: "go('jobs')" }, { k: 'report', t: 'แจ้งซ่อม', plus: 1, go: "startReport('')" }, { k: 'mine', t: 'งานที่แจ้ง', ic: 'doc', n: my || '', go: "go('mine')" }, { k: 'more', t: 'เพิ่มเติม', ic: 'more', go: 'IM.showMore()' }]
      : [{ k: 'report', t: 'แจ้งซ่อม', ic: 'tool', go: "startReport('')" }, { k: 'mine', t: 'งานที่ฉันแจ้ง', ic: 'doc', n: my || '', go: "go('mine')" }];
    const has = x.some(i => i.k === p); MK.nav(x, has ? p : 'more', has && !(p === 'report' && S.rep && (S.rep.assetId || S.rep.other)));
  }
  function frame() {   // ก่อนวาดทุกหน้า: แถบของหน้าที่ยังใช้โครงเนื้อหาเดิม
    if (IM.sc) { IM.sc.end(); IM.sc = null; }
    const on = mob() && LEG[S.page] && !IM.more; box.classList.toggle('m-legacy', !!on);
    if (on) MK.page({ key: S.page === 'file' ? 'file:' + S.fileId : S.page, title: LEG[S.page], back: S.page === 'file' ? "go('assets')" : 'IM.showMore()' });
  }
  IM.showMore = function () {
    closeModal(); IM.more = true; frame(); const st = stats();
    const L = [['assets', 'ทะเบียนเครื่อง', st.total + ' เครื่อง · มีปัญหา ' + (st.issue + st.down), 'pc', 'b'], ['reports', 'รายงาน', 'สรุปเครื่องและงานซ่อมตามปีงบ', 'chart', 'g'], ['settings', 'ตั้งค่า', 'อาการที่พบบ่อย สิทธิ์ และหน้า QR', 'gear', 'w']];
    put({ key: 'more', title: 'เพิ่มเติม', back: "go('dashboard')" }, `<p class="m-who">${esc(S.user.fullName)}</p>` + L.map((r, i) => `<button type="button" class="m-it" onclick="go('${r[0]}')"><span class="m-sq m-c-${r[4]}">${I(r[3], 24)}</span><span class="g1"><b>${r[1]}</b><span class="m-mu">${esc(r[2])}</span></span>${I('next', 20)}</button>`).join('') +
      `<button type="button" class="m-it" onclick="refresh(this)"><span class="m-sq m-c-y">${I('sync', 24)}</span><span class="g1"><b>โหลดข้อมูลล่าสุด</b><span class="m-mu">ดึงทะเบียนและงานซ่อมใหม่</span></span></button><button type="button" class="m-it" onclick="goGateway()"><span class="m-sq m-c-g">${I('home', 24)}</span><span class="g1"><b>กลับเมนูหลัก</b><span class="m-mu">ไปหน้าหลักของ PHC37</span></span>${I('next', 20)}</button>`);
    nav();
  };
  go = function (p) { IM.more = false; MK.apply(); if (!pageAllowed(p)) p = S.user.isManager ? 'dashboard' : 'report'; S.page = p; frame(); O.go(p); nav(); };
  rerender = function () { if (IM.more && mob()) { IM.showMore(); return; } frame(); O.rerender(); nav(); };
  openFile = function (id) { if (S.byId[id]) { IM.more = false; S.page = 'file'; S.fileId = id; frame(); } O.openFile(id); nav(); };
  updateBadges = function () { O.updateBadges(); nav(); };
  startReport = function (id) { IM.more = false; MK.forget('report'); IM.qk = []; S.page = 'report'; frame(); O.startReport(id); nav(); };

  /* ---------- แจ้งซ่อม: 1 เลือกเครื่อง (สแกน / ค้นหา / ของกลุ่มงาน) → 2 บอกอาการ ---------- */
  function codeOf(t) { t = String(t || '').trim(); let c = ''; try { const u = new URL(t); c = u.searchParams.get('a') || u.searchParams.get('asset') || ''; } catch (e) { c = t; } c = c.toUpperCase(); return /^IT-\d{1,9}$/.test(c) ? c : ''; }
  IM.codeOf = codeOf;
  IM.scan = function () {
    repKeep(); IM.sc = MK.scan({ title: 'สแกน QR ที่ตัวเครื่อง', hint: 'วาง QR ให้อยู่ในกรอบ', manual: 'ค้นหาเครื่องเอง', onManual: () => { IM.sc = null; const e = $('rQ'); if (e) e.focus(); },
      onText: (t, end) => { const c = codeOf(t); if (!c) return 'QR นี้ไม่ใช่ของเครื่องในทะเบียน'; const a = assetByCode(c); if (!a) return 'ไม่พบเครื่องรหัส ' + c + ' ในทะเบียน'; end(); IM.sc = null; startReport(a.AssetID); toast('เลือก ' + assetTitle(a)); return true; } });
  };
  /** กรอกแจ้งซ่อมค้างอยู่: ถามก่อนออก (เมนูล่าง ปุ่มกลับจากขั้นแรก) */
  MK.guard = () => { if (S.page !== 'report' || IM.more || !S.rep) return null; repKeep(); const r = S.rep; return r.symptom.trim() || r.device.trim() || r.loc.trim() || IM.qk.length ? MK.ask('เรื่องที่กรอกไว้') : null; };
  IM.back = function () { const r = S.rep; if (r && (r.assetId || r.other)) { repKeep(); r.assetId = ''; r.other = false; renderReport(); return; } MK.leave(() => { S.rep = null; IM.qk = []; if (S.user.isManager) go('dashboard'); else goGateway(); }); };
  repList = function () {
    if (!mob()) return O.repList(); const q = norm(S.rep.q), b = $('rList'); if (!b) return;
    let rows = S.assets.filter(a => a.Condition !== 'RETIRE');
    if (q) rows = rows.filter(a => norm([a.AssetCode, a.AssetNo, a.Brand, a.Model, a.WorkGroup, a.Location, a.UserName, typeName(a.Type)].join(' ')).indexOf(q) >= 0);
    else { const w = norm(S.user.workGroup), me = norm(S.user.fullName), own = a => me && norm(a.UserName) && me.indexOf(norm(a.UserName)) >= 0; rows = rows.filter(a => (w && norm(a.WorkGroup).indexOf(w) >= 0) || own(a)).sort((x, y) => (own(y) ? 1 : 0) - (own(x) ? 1 : 0)); }
    const total = rows.length; rows = rows.slice(0, 30);
    b.innerHTML = `<div class="m-h2"><h2>${q ? 'ผลค้นหา ' + total + ' เครื่อง' : (total ? 'เครื่องของคุณและกลุ่มงาน' : 'เลือกเครื่องที่มีปัญหา')}</h2></div>` +
      (rows.length ? rows.map((a, i) => `<button type="button" class="m-it" data-id="${esc(a.AssetID)}" onclick="IM.pick(this.dataset.id)">${sq(a.Type)}<span class="g1"><b>${esc([typeName(a.Type), a.Location].filter(Boolean).join(' · '))}</b><span class="m-mu">${esc([[a.Brand, a.Model].filter(Boolean).join(' '), a.AssetNo || a.AssetCode, a.UserName].filter(Boolean).join(' · '))}</span></span>${I('next', 20)}</button>`).join('') + (total > rows.length ? `<p class="m-mu" style="padding:2px 6px 8px">แสดง 30 จาก ${total} เครื่อง พิมพ์คำค้นเพิ่ม</p>` : '')
        : `<p class="m-mu" style="padding:0 6px 10px">${q ? 'ไม่พบเครื่องที่ตรงกับคำค้น' : 'สแกน QR หรือพิมพ์เลขครุภัณฑ์ ห้อง หรือชื่อผู้ใช้ เพื่อค้นหา'}</p>`) +
      `<button type="button" class="m-it" onclick="IM.other()">${sq('NETWORK')}<span class="g1"><b>อุปกรณ์อื่น หรืออินเทอร์เน็ต</b><span class="m-mu">ไม่อยู่ในทะเบียน</span></span>${I('next', 20)}</button>`;
  };
  IM.pick = function (id) { repKeep(); S.rep.assetId = id; S.rep.other = false; renderReport(); };
  IM.other = function () { repKeep(); S.rep.other = true; S.rep.assetId = ''; renderReport(); };
  IM.quick = function (t) { repKeep(); const i = IM.qk.indexOf(t); if (i >= 0) IM.qk.splice(i, 1); else IM.qk.push(t); document.querySelectorAll('[data-qk]').forEach(b => { const on = IM.qk.indexOf(b.dataset.qk) >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); MK.buzz(15); };
  /* ตั้งค่า: ปุ่มบันทึกปุ่มเดียวทั้งหน้า → นิ่งด้านล่าง */
  const RS = renderSettings; renderSettings = function () { RS(); const b = mob() && box.querySelector('[onclick="saveSettings(this)"]'); if (!b) return; b.parentNode.style.display = 'none'; MK.act({ note: 'มีผลกับทุกคนที่ใช้ระบบ', btn: 'บันทึก', go: () => { if (!b.disabled) b.click(); } }); };
  renderReport = function () {
    if (!mob()) return O.renderReport();
    $('toasts').innerHTML = ''; if (S.repDone) { S.repDone = null; S.rep = null; }
    if (!S.rep) { S.rep = { assetId: '', other: false, urgency: 'NORMAL', symptom: '', phone: '', device: '', loc: '', q: '' }; IM.qk = []; }
    const r = S.rep, a = r.assetId ? S.byId[r.assetId] : null;
    if (!a && !r.other) {
      put({ key: 'report:1', title: 'เครื่องไหนมีปัญหา', back: 'IM.back()', ask: false, backLabel: S.user.isManager ? 'กลับ' : 'กลับเมนูหลัก', tabs: MK.steps(1, 2), sub: `<label class="m-find">${I('search', 20)}<input id="rQ" type="search" aria-label="ค้นหาเครื่อง" placeholder="เลขครุภัณฑ์ ห้อง หรือชื่อผู้ใช้" oninput="S.rep.q=this.value;repList()"></label>` },
        `<button type="button" class="m-it m-c-p" onclick="IM.scan()">${I('qr', 40)}<span class="g1"><b style="font-size:19px">สแกน QR ที่ตัวเครื่อง</b>แตะเพื่อเปิดกล้อง ไม่ต้องค้นหา</span></button><div id="rList"></div>`);
      if ($('rQ').value !== r.q) $('rQ').value = r.q || ''; repList(); nav(); return;
    }
    const near = []; if (a) {
      const ups = S.upsOf[a.AssetID] || [], host = a.Type === 'UPS' ? S.byId[a.LinkedAssetID] : null;
      if (ups.length) near.push([ups[0], 'เครื่องสำรองไฟ (UPS)']); (S.printersOf[a.AssetID] || []).slice(0, 4).forEach(p => near.push([p, 'เครื่องพิมพ์ ' + ([p.Brand, p.Model].filter(Boolean).join(' ') || p.AssetCode)])); if (host) near.push([host, 'เครื่องหลักที่ UPS นี้ต่ออยู่']);
    }
    put({ key: 'report:2', title: 'อาการเป็นอย่างไร', back: 'IM.back()', ask: false, backLabel: 'กลับไปเลือกเครื่อง', tabs: MK.steps(2, 2), act: { note: a && a.OpenJobs ? 'มีงานค้างอยู่ ' + a.OpenJobs + ' งาน' : 'ขั้นสุดท้าย', btn: 'ส่งแจ้งซ่อม', id: 'rSend', go: "sendReport(document.getElementById('rSend'))" } }, `
      ${a ? `<div class="m-it" id="rDevBox">${sq(a.Type)}<span class="g1"><b>${esc(assetTitle(a))}</b><span class="m-mu">${esc([a.Location, a.WorkGroup, a.AssetNo || a.AssetCode].filter(Boolean).join(' · '))}</span></span><button type="button" class="m-lk" onclick="IM.back()">เปลี่ยน</button></div>`
        : `<div class="m-bx" id="rDevBox"><div style="display:flex;align-items:center;gap:12px">${sq('NETWORK')}<b class="m-g1" style="font-size:18px">อุปกรณ์ที่ไม่อยู่ในทะเบียน</b></div><label class="m-lb" for="rDev">อุปกรณ์ที่มีปัญหา</label><input class="m-fi" id="rDev" maxlength="200" value="${esc(r.device)}" placeholder="เช่น อินเทอร์เน็ตทั้งห้อง"><label class="m-lb" for="rLoc">จุดที่ใช้งาน</label><input class="m-fi" id="rLoc" maxlength="160" value="${esc(r.loc)}" placeholder="เช่น ห้องตรวจ 2"></div>`}
      ${a && a.OpenJobs ? `<p class="m-note m-c-y">เครื่องนี้มีงานซ่อมค้างอยู่ ${a.OpenJobs} งาน ถ้าเป็นอาการเดียวกัน ไม่ต้องแจ้งซ้ำ</p>` : ''}${a && a.Type === 'PRINTER' && (a.SharedWith || []).length ? `<p class="m-note m-c-b">เครื่องพิมพ์นี้ใช้ร่วมกัน ${a.SharedWith.length} เครื่อง</p>` : ''}
      ${(S.options.quick || []).length ? `<p class="m-lb">อาการที่พบบ่อย แตะเลือกได้เลย</p><div class="m-chs">${S.options.quick.map(q => `<button type="button" class="m-ch ${IM.qk.indexOf(q) >= 0 ? 'on' : ''}" aria-pressed="${IM.qk.indexOf(q) >= 0}" data-qk="${esc(q)}" onclick="IM.quick(this.dataset.qk)">${esc(q)}</button>`).join('')}</div>` : ''}
      <label class="m-lb" for="rSym">${(S.options.quick || []).length ? 'เล่าเพิ่มเติม (ถ้ามี)' : 'อาการที่พบ'}</label><textarea class="m-fi" id="rSym" maxlength="900" placeholder="เช่น เป็นมาตั้งแต่เช้า">${esc(r.symptom)}</textarea>
      <p class="m-lb">ความเร่งด่วน</p><div class="m-2"><button type="button" class="m-op ${r.urgency !== 'URGENT' ? 'on' : ''}" onclick="IM.urg('NORMAL',this)">ปกติ ยังพอใช้ได้</button><button type="button" class="m-op hot ${r.urgency === 'URGENT' ? 'on' : ''}" onclick="IM.urg('URGENT',this)">ด่วน ทำงานไม่ได้</button></div>
      <label class="m-lb" for="rPhone">เบอร์ติดต่อกลับ</label><input class="m-fi" id="rPhone" maxlength="40" inputmode="tel" value="${esc(r.phone)}" placeholder="เบอร์ภายใน / มือถือ">
      ${near.length ? `<p class="m-lb">ปัญหาอยู่ที่เครื่องอื่นหรือไม่</p><div class="m-chs">${near.map(x => `<button type="button" class="m-ch" data-id="${esc(x[0].AssetID)}" onclick="IM.pick(this.dataset.id)">แจ้งที่${esc(x[1])}</button>`).join('')}</div>` : ''}
      <p class="m-mu" style="margin-top:12px">ผู้แจ้ง: ${esc(S.user.fullName)}${S.user.workGroup ? ' · ' + esc(S.user.workGroup) : ''}</p>`); nav();
  };
  IM.urg = function (v, b) { S.rep.urgency = v; b.parentNode.querySelectorAll('.m-op').forEach(x => x.classList.toggle('on', x === b)); };
  sendReport = async function (btn) {
    if (!mob()) return O.sendReport(btn); repKeep(); const r = S.rep, a = r.assetId ? S.byId[r.assetId] : null, sym = IM.qk.concat(r.symptom.trim() || []).join(' · ').slice(0, 1000);
    const p = { AssetID: a ? a.AssetID : '', DeviceText: a ? '' : r.device.trim(), Location: a ? '' : r.loc.trim(), Symptom: sym, Urgency: r.urgency, ContactPhone: r.phone.trim() };
    if (!a && p.DeviceText.length < 2) { toast('กรุณาระบุอุปกรณ์ที่มีปัญหา', true); $('rDev').focus(); return; } if (sym.length < 3) { toast('แตะเลือกอาการ หรือพิมพ์อาการที่พบ', true); return; }
    const d = await act(btn, 'apiReport', p); if (!d) return; const name = a ? assetTitle(a) : p.DeviceText; S.rep = null; IM.qk = []; S.repDone = null; $('toasts').innerHTML = ''; go('mine');
    MK.done({ title: 'ส่งเรื่องแล้ว', no: d.RepairNo, sub: name + ' · ' + sym.slice(0, 80), btn: 'ติดตามงานนี้', alt: 'แจ้งเครื่องอื่น', altGo: () => startReport('') });
  };

  /* ---------- งานที่ฉันแจ้ง ---------- */
  const TAG = { NEW: ['y', 'รอรับเรื่อง'], ACCEPTED: ['b', 'รับเรื่องแล้ว'], DONE: ['g', 'เสร็จแล้ว'], CANCELLED: ['w', 'ยกเลิก'] };
  const tag = (j, hot) => { const u = hot && j.Urgency === 'URGENT' && j.Status === 'NEW', t = TAG[j.Status] || ['w', j.Status]; return `<span class="m-tag m-c-${u ? 'r' : t[0]}">${u ? 'ด่วน' : t[1]}</span>`; };
  renderMine = function () {
    if (!mob()) return O.renderMine(); const rows = S.jobs.filter(isMine);
    put({ key: 'mine', title: 'งานที่ฉันแจ้ง', back: S.user.isManager ? "go('dashboard')" : 'goGateway()', right: [SYNC] }, (rows.length ? `<p class="m-who">ทั้งหมด ${rows.length} งาน</p>` + rows.map((j, i) => { const n = { NEW: 1, ACCEPTED: 2, DONE: 3 }[j.Status];
      const note = j.Status === 'NEW' ? 'ส่งเรื่องแล้ว รอเจ้าหน้าที่รับเรื่อง' : (j.Status === 'ACCEPTED' ? 'รับเรื่องโดย ' + j.AcceptedByName + ' · ' + thDateTime(j.AcceptedAt) + (j.AcceptNote ? ' · ' + j.AcceptNote : '') : (j.Status === 'DONE' ? 'ผลการซ่อม: ' + j.FixText + ' · ' + j.DoneByName + ' ' + thDateTime(j.DoneAt) : 'ยกเลิก: ' + j.CancelReason));
      return `<div class="m-bx"><div style="display:flex;align-items:center;gap:12px">${sq(j.AssetType || 'OTHER')}<span class="m-g1"><b style="display:block;overflow-wrap:anywhere">${j.Urgency === 'URGENT' && isOpenJob(j) ? '<span style="color:#92281C">ด่วน · </span>' : ''}${esc(j.Symptom)}</b><span class="m-mu">${esc(j.AssetLabel || '')}</span></span>${tag(j)}</div>
        ${n ? MK.bar(3, n) + '<div style="display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:15px;margin-top:3px"><span>แจ้งแล้ว</span><span>รับเรื่อง</span><span>เสร็จ</span></div>' : ''}<p class="m-note" style="background:var(--m-ground);margin:9px 0 0">${esc(note)}</p>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px"><span class="m-mu">${esc(j.RepairNo)} · แจ้ง ${esc(shortDate(j.ReportedAt))}</span>${j.Status === 'NEW' ? `<button type="button" class="m-lk" onclick="cancelJob(${js(j.RepairID)})">ยกเลิกงาน</button>` : ''}</div></div>`; }).join('') : MK.none('doc', 'ยังไม่มีงานที่แจ้งไว้')));
  };
  let syncing = false;
  IM.sync = async function () { if (syncing) return; syncing = true; toast('กำลังโหลดข้อมูลล่าสุด'); try { const d = await api('apiRefresh'); applyState(d.state); rerender(); $('toasts').innerHTML = ''; toast('ข้อมูลล่าสุดแล้ว'); } catch (e) { toast(e.message, true); } syncing = false; };

  /* ---------- ฝั่งผู้ดูแล ---------- */
  IM.tab = function (t) { S.jobTab = t; go('jobs'); };
  function jobMini(j, i) { return `<button type="button" class="m-it" onclick="IM.tab('open')">${sq(j.AssetType || 'OTHER')}<span class="g1"><b>${esc(j.Symptom)}</b><span class="m-mu">${esc([j.Location || j.AssetLabel, ageText(j.ReportedAt).t].filter(Boolean).join(' · '))}</span></span>${tag(j, true)}</button>`; }
  renderDashboard = function () {
    if (!mob()) return O.renderDashboard(); const st = stats(), open = S.jobs.filter(isOpenJob).sort(jobSort);
    const warn = []; if (st.upsBad.length) warn.push(["assetFilter({t:'UPS',c:'BAD'})", 'UPS มีปัญหา ' + st.upsBad.length + ' เครื่อง', st.upsBad.slice(0, 2).map(a => a.Location || a.AssetCode).join(' · '), 'r']); if (st.pcNoUps.length) warn.push(["assetFilter({u:'NO'})", 'PC ไม่มี UPS ' + st.pcNoUps.length + ' เครื่อง', 'เสี่ยงข้อมูลเสียหายเมื่อไฟดับ', 'y']);
    put({ key: 'dashboard', title: 'ครุภัณฑ์และแจ้งซ่อม', back: 'goGateway()', backLabel: 'กลับเมนูหลัก', right: [SYNC] }, `
      <div class="m-sum"><p class="m-mu">งานซ่อมที่ยังค้าง</p><p class="m-big" style="font-size:40px">${st.open} <span style="font-size:19px;color:var(--m-ink2)">งาน</span></p><div class="m-3"><button type="button" class="m-c-r" onclick="IM.tab('open')">ด่วน<b>${st.urgent}</b></button><button type="button" class="m-c-y" onclick="IM.tab('NEW')">รอรับเรื่อง<b>${st.newJobs}</b></button><button type="button" class="m-c-b" onclick="IM.tab('open')">เกิน ${st.staleDays} วัน<b>${st.stale}</b></button></div></div>
      <div class="m-h2"><h2>ควรทำก่อน</h2><button type="button" class="m-lk" onclick="IM.tab('open')">ดูทั้งหมด</button></div>${open.length ? open.slice(0, 3).map((j, i) => jobMini(j, i + 1)).join('') : MK.none('check', 'ไม่มีงานซ่อมค้าง')}
      ${warn.map(w => `<button type="button" class="m-it" onclick="${esc(w[0])}"><span class="m-sq m-c-${w[3]}">${I('warn', 25)}</span><span class="g1"><b>${esc(w[1])}</b><span class="m-mu">${esc(w[2])}</span></span>${I('next', 20)}</button>`).join('')}
      <div class="m-h2"><h2>ทะเบียนเครื่อง ${st.total}</h2><button type="button" class="m-lk" onclick="assetFilter({})">ดูทั้งหมด</button></div><div class="m-2">${S.types.filter(t => (st.byType[t[0]] || {}).n).map((t, i) => `<button type="button" class="m-it" style="margin:0" onclick="assetFilter({t:'${esc(t[0])}'})">${sq(t[0])}<span class="g1"><b style="font-size:21px;line-height:1.2">${st.byType[t[0]].n}</b><span class="m-mu">${esc(t[1])}${st.byType[t[0]].bad ? '<br><span style="color:#92281C">มีปัญหา ' + st.byType[t[0]].bad + '</span>' : ''}</span></span></button>`).join('')}</div>`);
  };
  renderJobs = function () {
    if (!mob()) return O.renderJobs(); const J = S.jobs, t = S.jobTab, cnt = k => J.filter(j => k === 'open' ? isOpenJob(j) : j.Status === k).length;
    let rows = J.filter(j => t === 'open' ? isOpenJob(j) : j.Status === t); if (t === 'open' || t === 'NEW' || t === 'ACCEPTED') rows.sort(jobSort); else rows = rows.slice(0, 200);
    put({ key: 'jobs:' + t, title: 'งานซ่อม', back: "go('dashboard')", right: [SYNC], sub: MK.strip([['open', 'ค้าง ' + cnt('open')], ['NEW', 'รอรับ ' + cnt('NEW')], ['ACCEPTED', 'รับแล้ว ' + cnt('ACCEPTED')], ['DONE', 'เสร็จ ' + cnt('DONE')], ['CANCELLED', 'ยกเลิก ' + cnt('CANCELLED')]], t, 'IM.setTab', 'สถานะงาน') }, (rows.length ? rows.map((j, i) => {
      const op = isOpenJob(j), age = ageText(j.ReportedAt), ja = S.byId[j.AssetID], tel = String(j.ContactPhone || '').replace(/[^0-9+]/g, ''), call = tel.length >= 9; let imp = '';
      if (op && ja) { if (ja.Type === 'PRINTER' && (ja.SharedWith || []).length) imp = 'กระทบ ' + ja.SharedWith.length + ' เครื่องที่ใช้ร่วม'; else if ((S.hostOf[ja.AssetID] || []).length) imp = 'เป็นเครื่องหลักของเครื่องพิมพ์ ' + S.hostOf[ja.AssetID].length + ' เครื่อง'; }
      return `<div class="m-bx"><div style="display:flex;align-items:center;gap:12px">${sq(j.AssetType || 'OTHER')}<span class="m-g1"><b style="display:block;overflow-wrap:anywhere">${esc(j.Symptom)}</b><span class="m-mu">${esc(j.AssetLabel || 'ไม่ระบุเครื่อง')}</span></span>${tag(j, true)}</div>
        <p style="margin:8px 0 0;font-weight:700">${esc(j.Location || '-')}</p><p class="m-mu">${esc(j.ReportedByName)}${j.ReporterWorkGroup ? ' · ' + esc(j.ReporterWorkGroup) : ''}${j.ContactPhone ? ' · ' + esc(j.ContactPhone) : ''}</p><p class="m-mu">${esc(j.RepairNo)} · ${op ? `<b style="color:${age.days >= Number(S.settings.STALE_DAYS || 3) ? '#92281C' : 'inherit'}">${esc(age.t)}</b>` : esc(shortDate(j.ReportedAt))}${j.Source === 'QR' ? ' · แจ้งผ่าน QR' : ''}</p>${imp ? `<p class="m-mu" style="color:#92281C">${esc(imp)}</p>` : ''}
        ${j.Status === 'ACCEPTED' ? `<p class="m-note" style="background:var(--m-ground);margin:8px 0 0">รับเรื่องโดย ${esc(j.AcceptedByName)} · ${esc(thDateTime(j.AcceptedAt))}</p>` : ''}${j.Status === 'DONE' ? `<p class="m-note" style="background:var(--m-ground);margin:8px 0 0">วิธีแก้: ${esc(j.FixText)} · ${esc(j.DoneByName)} ${esc(thDateTime(j.DoneAt))} · ${esc(S.text.cond[j.ConditionAfter] || '')}</p>` : ''}${j.Status === 'CANCELLED' ? `<p class="m-note" style="background:var(--m-ground);margin:8px 0 0">ยกเลิก: ${esc(j.CancelReason)}</p>` : ''}
        ${op ? `<div style="display:flex;gap:8px;margin-top:11px">${call ? `<a class="m-ac m-c-b" href="tel:${esc(tel)}">${I('phone', 19)}โทร</a>` : ''}${j.Status === 'NEW' ? `<button type="button" class="m-ac dk" onclick="acceptJob(this,${js(j.RepairID)})">รับเรื่อง</button><button type="button" class="m-ac m-c-g" onclick="closeJobBox(${js(j.RepairID)})">ปิดงาน</button>` : `<button type="button" class="m-ac dk" onclick="closeJobBox(${js(j.RepairID)})">ปิดงาน</button>`}</div>` : ''}
        <div style="display:flex;justify-content:space-between">${ja ? `<button type="button" class="m-lk" onclick="openFile(${js(j.AssetID)})">แฟ้มเครื่อง</button>` : '<span></span>'}${op ? `<button type="button" class="m-lk" onclick="cancelJob(${js(j.RepairID)})">ยกเลิกงาน</button>` : ''}</div></div>`; }).join('') : MK.none('tool', 'ไม่มีงานในกลุ่มนี้')));
  };
  IM.setTab = function (t) { S.jobTab = t; renderJobs(); };
  saveClose = async function (btn, id) {
    if (!mob()) return O.saveClose(btn, id); const j = S.jobs.find(x => x.RepairID === id), no = j ? j.RepairNo : '', t0 = S.jobs; await O.saveClose(btn, id);
    const k = S.jobs.find(x => x.RepairID === id); if (S.jobs !== t0 && k && k.Status === 'DONE') { $('toasts').innerHTML = ''; MK.done({ title: 'ปิดงานเรียบร้อย', no, sub: 'ผู้แจ้งเห็นผลการซ่อมทันที', btn: 'กลับไปงานซ่อม' }); }
  };

  /* ---------- เริ่ม ---------- */
  MK.hold = () => S.page === 'report' && !!S.rep && !!(S.rep.assetId || S.rep.other);   // กำลังกรอกอาการ: ไม่สลับแบบหน้าจอกลางคัน
  MK.onChange = () => { if (window.__itaBooted) rerender(); };
  if (window.__itaBooted && S.page) rerender();
})();
