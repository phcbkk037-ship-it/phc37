/* PHC37 REF-W 2.0.0 (PWA 2.77.0 · 29/12/2569) — ระบบส่งต่อกลาง: หน้า "งานส่งต่อ" แบบ ก+ข (ผู้ใช้เลือก 29 ธ.ค. 2569)
   - คอมพิวเตอร์/ไอแพตแนวนอน: สามช่อง รอรับทราบ | รับทราบ | เสร็จแล้ว ปุ่มอยู่บนการ์ด กดแล้วการ์ดเคลื่อนข้ามช่อง · กดชื่อ = รายละเอียดด้านขวา
   - มือถือ/ไอแพตแนวตั้ง (mkit): 1 คน 1 แถว มีเส้นทาง 3 ขั้น กดแล้วไอคอนวิ่ง · กดชื่อ = ขยายในแถว
   - ฟอร์มผลของแต่ละกลุ่มงาน (ช่องเดิมทุกช่อง) เปิดในใบเดิม · วาดหน้าใหม่แล้วข้อความที่พิมพ์ไม่หาย
   - โหลดเฉพาะใบที่ยังไม่จบ (refcUiWork) · ใบที่จบ 30 ใบล่าสุดโหลดครั้งเดียว ไม่โหลดซ้ำถ้าจำนวนไม่เปลี่ยน
   - ส่งใบใหม่ / แก้ไขและส่งใหม่: จดหมายเข้าซอง = กำลังบันทึก · ซองบิน = เซิร์ฟเวอร์ตอบว่าส่งแล้วเท่านั้น
   - กติกา สิทธิ์ ใบพิมพ์ ใช้ของ ref.html เดิมทั้งหมด · Edge รุ่นเก่า (ยังไม่มี refcUiWork) = กลับไปใช้หน้าเดิมเอง
   ไฟล์นี้โหลดหลัง ref-addon.js และก่อน init() */
window.RW = {};
(function () {
  'use strict';
  if (typeof state === 'undefined' || typeof loadReferralWorkspace !== 'function') return;
  const W = window.RW, O = {};
  ['loadReferralWorkspace', 'searchReferralWorkspace', 'setPage', 'renderCreate', 'renderCreateSuccess_', 'run', 'alertBox', 'doAction', 'submitResultForm', 'submitResultEdit', 'submitEditReferral', 'actCancel', 'actDeleteReferral', 'phc37OpenDetail', 'refcPrefetchWorkspace_', 'sourceDataHtml_', 'renderResultModal', 'closeResultModal', 'openResultForm', 'collectResultFormPayload'].forEach(k => { O[k] = window[k]; });
  Object.assign(W, { rows: null, done: { in: 0, out: 0 }, cancelled: { in: 0, out: 0 }, batch: 0, me: null, way: 'in', sel: '', kw: '', find: null, dl: {}, kind: 'done', one: null, full: {}, at: 0, off: false, hint: '', lock: false, cid: '', hist: '', more: false, form: null, fw: '', inl: '', kept: {}, ord: null, mv: '', older: false, showDone: false });
  const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches, mob = () => !!(window.MK && MK.on), z = n => String(n).padStart(2, '0'), wait = ms => new Promise(r => setTimeout(r, ms)), page = () => $('page-workspace');
  const onWork = () => state.currentPage === 'workspace' && !W.more && !W.off, call = (fn, q, bg) => run(fn, [state.sessionToken, q], bg ? { background: true } : undefined);

  /* ---------- วันที่ ---------- */
  function dt(s) { s = String(s || '').trim(); const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2}))?/); if (m) { let y = +m[3]; if (y > 2400) y -= 543; return new Date(y, +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)); } const d = s ? new Date(s) : null; return d && !isNaN(d) ? d : null; }
  const day = (s, t) => { const d = dt(s); return d ? z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + (d.getFullYear() + 543) + (t && /\d:\d/.test(String(s)) ? ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) : '') : ''; };
  const nowText = () => { const n = new Date(); return z(n.getDate()) + '/' + z(n.getMonth() + 1) + '/' + n.getFullYear() + ' ' + z(n.getHours()) + ':' + z(n.getMinutes()) + ':' + z(n.getSeconds()); };
  function days(r) { const d = dt(r.again || r.at); if (!d) return 0; const n = new Date(); return Math.max(0, Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5)); }

  /* ---------- ขั้นของงาน: 1 รอรับทราบ · 2 รับทราบ · 3 เสร็จ · 4 ส่งกลับ · 5 ยกเลิก ---------- */
  const step = r => ({ draft: 1, sent: 1, accepted: 2, in_progress: 2, completed: 3, pulled_back: 3, returned: 4, cancelled: 5 })[r.st] || 1;
  const all = () => !!(W.me && W.me.all), ways = () => all() ? [['in', 'งานทั้งศูนย์']] : [['in', 'งานเข้า'], ['out', 'งานที่เราส่ง']];
  const mine = w => (W.rows || []).filter(r => w === 'in' ? r.inn : r.out), cnt = (w, s) => s === 3 ? W.done[w] : mine(w).filter(r => step(r) === s).length, open = w => cnt(w, 1) + cnt(w, 2) + (w === 'out' || all() ? cnt(w, 4) : 0);
  const urgent = r => r.pri === 'urgent' || r.pri === 'high';
  const canEdit = () => { const p = state.permission || {}; return !(p.canEdit === false || p.edit === false); };
  const why = r => r.why || r.title || r.type || '-';
  const dlKey = () => W.way + ':' + W.kind;

  /* ---------- โหลดข้อมูล ---------- */
  function take(res) {
    const same = W.rows && JSON.stringify([W.done, W.cancelled]) === JSON.stringify([res.done, res.cancelled]);   // จำนวนที่จบไม่เปลี่ยน = ใช้รายการที่จบชุดเดิม ไม่โหลดซ้ำ
    W.rows = res.rows || []; W.done = res.done || W.done; W.cancelled = res.cancelled || W.cancelled; W.batch = res.batchOpen || 0; W.me = res.me || {}; W.at = Date.now(); if (!same) W.dl = {};
    W.kept = {}; W.mv = ''; W.ord = null;
    const f = W.form && W.rows.find(r => r.id === W.form.id); if (W.form && (!f || step(f) !== 2)) { W.form = null; say('ใบที่กำลังกรอกผล มีคนในกลุ่มงานทำไปแล้ว', 1); }
  }
  async function load(bg) {
    let res; try { res = await call('refcUiWork', { tab: 'open' }, bg); } catch (e) { res = { success: false, message: e && e.message || String(e) }; }
    if (!ok(res)) { if (/ไม่รู้จักคำสั่ง/.test(res && res.message || '')) W.off = true; return res || {}; }
    take(res); return res;
  }
  /** ใบที่จบแล้ว 30 ใบล่าสุด: คอมพิวเตอร์โหลดหลังงานค้างขึ้นแล้ว · มือถือโหลดเมื่อกดดู */
  async function loadDone(moreRows) {
    const k = dlKey(), had = W.dl[k], off = moreRows && had ? had.rows.length : 0; if ((had && !had.err && !moreRows) || !W.me) return;
    let res; try { res = await call('refcUiWork', { tab: 'done', kind: W.kind, dir: W.way, wg: W.me.workGroup, all: all(), offset: off }, true); } catch (e) { res = { message: e && e.message || String(e) }; }
    if (!ok(res)) { W.dl[k] = Object.assign({ rows: [], total: 0 }, had, { err: res.message || 'โหลดไม่สำเร็จ' }); return; }
    const now = W.dl[k]; W.dl[k] = { rows: (off && now ? now.rows : []).concat(res.rows || []), total: res.total, more: res.more };
  }
  const wantDone = () => { if (W.kw || W.rows === null || (mob() && !W.showDone)) return; const k = dlKey(); if (W.dl[k] && !W.dl[k].err) return; loadDone().then(() => { if (dlKey() === k && onWork()) list(); }); };
  async function loadOne(id) { try { const r = await call('refcUiWork', { tab: 'one', id: id }, true); return ok(r) ? r.row : null; } catch (e) { return undefined; } }
  let findT = 0, findN = 0;
  async function find(deep) {
    const k = W.kw, n = ++findN; if (k.length < 2) { W.find = null; draw(true); return; }
    W.find = { wait: true }; frame(); list(); let res; try { res = await call('refcUiWorkFind', { keyword: k, deep: !!deep }, true); } catch (e) { res = { message: e && e.message || String(e) }; }
    if (n !== findN) return; W.find = ok(res) ? { rows: res.rows, total: res.total, deep: !!deep } : { rows: [], err: res.message || 'ค้นหาไม่สำเร็จ' }; frame(); list();
  }

  /* ---------- แถวของแต่ละขั้น ---------- */
  const srt = (a, b) => (urgent(b) ? 1 : 0) - (urgent(a) ? 1 : 0) || days(b) - days(a) || (a.id < b.id ? -1 : 1);
  const doneDays = r => { const d = dt(r.doneAt || r.upd || r.at); return d ? (Date.now() - d) / 864e5 : 0; };
  const back4 = () => W.way === 'out' && !all();   // ใบที่ถูกส่งกลับ: ต้นทางต้องแก้ = อยู่บนสุด · ฝั่งรับ/ทั้งศูนย์ = รอแก้ อยู่ท้าย
  /** แถวในช่องที่ n (1 รอ · 2 รับทราบ · 3 จบ) · null = ยังไม่ได้โหลด */
  function col(n) {
    if (W.kw) { const L = W.find && W.find.rows || []; return L.filter(r => { const s = step(r); return n === 1 ? s === 1 || s === 4 : n === 2 ? s === 2 : s === 3 || s === 5; }); }
    if (n === 3) { const d = W.dl[dlKey()]; return d ? (W.older || W.kind === 'cancelled' ? d.rows : d.rows.filter(r => doneDays(r) <= 31)) : null; }
    const L = mine(W.way), g = s => L.filter(r => step(r) === s).sort(srt); let R = n === 2 ? g(2) : back4() ? g(4).concat(g(1)) : g(1).concat(g(4));
    if (W.mv) R = R.filter(r => r.id === W.mv).concat(R.filter(r => r.id !== W.mv)); return R;
  }
  /** มือถือ: ลำดับคงที่จนกว่าจะโหลดใหม่ ใบที่กดแล้วอยู่ที่เดิม */
  function order() {
    if (!W.ord) W.ord = col(1).filter(r => step(r) === (back4() ? 4 : 1)).concat(back4() ? col(1).filter(r => step(r) === 1) : [], col(2), back4() ? [] : col(1).filter(r => step(r) === 4)).map(r => r.id);
    const L = W.ord.map(id => W.kept[id] || mine(W.way).find(r => r.id === id)).filter(Boolean); return L.concat(mine(W.way).filter(r => W.ord.indexOf(r.id) < 0 && step(r) !== 3 && step(r) !== 5));
  }
  const byId = id => id ? (W.one && W.one.id === id ? W.one : W.kept[id] || (W.rows || []).find(r => r.id === id) || (W.find && W.find.rows || []).find(r => r.id === id) || Object.keys(W.dl).reduce((x, k) => x || W.dl[k].rows.find(r => r.id === id), null) || null) : null;

  /* ---------- วาดหน้า ---------- */
  const PLANE = (s) => `<svg width="${s || 19}" height="${s || 19}" viewBox="0 0 54 54" aria-hidden="true"><path fill="currentColor" d="M2 27L6 6l46 21L6 48z"/></svg>`, L_ = (d, s, w) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const MV = { 1: PLANE(22), 2: L_('<path d="M7 4h10v17H7z"/><path d="M10 10l1.5 1.5L14 9M10 16h4"/>', 23), 3: L_('<path d="M4 12l5 5L20 6"/>', 23, 3.4), 4: L_('<path d="M9 5l-6 6 6 6M3 11h11a6 6 0 0 1 0 8"/>', 23, 2.6), 5: L_('<path d="M6 6l12 12M18 6L6 18"/>', 22, 3) };
  const PIC = {
    1: '<svg width="60" height="52" viewBox="0 0 66 58" aria-hidden="true"><path d="M6 22L33 4l27 18v30H6z" fill="#8A4B00"/><path d="M13 10h40v30H13z" fill="#fff"/><path d="M19 17h28M19 23h28M19 29h18" stroke="#F2C27B" stroke-width="3" stroke-linecap="round"/><path d="M6 22l27 19 27-19v30H6z" fill="#FFE2B0"/><path d="M6 52l21-16M60 52L39 36" stroke="#D08E35" stroke-width="2"/></svg>',
    2: '<svg width="60" height="52" viewBox="0 0 66 58" aria-hidden="true"><rect x="12" y="8" width="42" height="48" rx="6" fill="#0E3260"/><rect x="9" y="5" width="42" height="48" rx="6" fill="#fff"/><rect x="20" y="1" width="20" height="10" rx="4" fill="#8DBBF0"/><path d="M17 21l3 3 5-6M17 34l3 3 5-6" stroke="#1F5FA8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 21h14M30 34h14M17 46h27" stroke="#C6D8EC" stroke-width="3" stroke-linecap="round"/></svg>',
    3: '<svg width="60" height="52" viewBox="0 0 66 58" aria-hidden="true"><path d="M22 34l-7 22 11-5 7 7 7-7 11 5-7-22z" fill="#0A4A24"/><circle cx="33" cy="24" r="22" fill="#FFD766"/><circle cx="33" cy="24" r="16" fill="#fff"/><path d="M25 24l6 6 11-12" stroke="#15703A" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function shell() {
    const p = page(); if (p.querySelector('.rw')) return; p.classList.add('rw-on');
    p.innerHTML = '<div class="rw" data-fx="off"><div class="rw-hd"><h1>งานส่งต่อ</h1><nav class="rw-way" role="tablist" aria-label="ทิศทางงาน"></nav><div class="rw-q">' + L_('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', 20, 2.4) + '<input type="search" id="rwQ" placeholder="ชื่อ HN หรือเลขใบ" aria-label="ค้นหาทุกสถานะ" autocomplete="off"><button type="button" data-rw="clear" aria-label="ล้างคำค้น" hidden>×</button></div>' +
      '<button type="button" class="rw-b rw-ic" data-rw="sync" aria-label="โหลดข้อมูลล่าสุด" title="โหลดข้อมูลล่าสุด">' + L_('<path d="M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4"/>', 21) + '</button><button type="button" class="rw-new" data-rw="new">' + PLANE(21) + 'ส่งต่อรายใหม่</button></div>' +
      '<div class="rw-note" hidden></div><button type="button" class="rw-bat" data-rw="batch" hidden></button><div class="rw-main"></div><div class="rw-over" hidden><button type="button" class="rw-dim" data-rw="x" tabindex="-1" aria-label="ปิดรายละเอียด"></button><aside class="rw-dw" role="dialog" aria-label="รายละเอียดใบส่งต่อ" tabindex="-1"></aside></div></div>';
    p.addEventListener('click', onClick);
    p.addEventListener('input', e => { if (W.form && W.form.el.contains(e.target)) W.form.dirty = true; });
    $('rwQ').addEventListener('input', e => { W.kw = e.target.value.trim(); q('[data-rw=clear]').hidden = !e.target.value; clearTimeout(findT); if (!W.kw) { findN++; W.find = null; draw(true); return; } findT = setTimeout(find, 450); });
    $('rwQ').addEventListener('keydown', e => { if (e.key === 'Enter' && W.kw) { clearTimeout(findT); find(true); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && W.sel && !mob() && onWork() && !$('modalHost').innerHTML && !$('actionModalHost').innerHTML && !$('rwFx')) closeOne(); });
  }
  const q = s => page().querySelector(s);
  function fit() { const el = q('.rw'); if (!el || mob()) return; el.style.setProperty('--rwh', Math.max(440, window.innerHeight - (el.getBoundingClientRect().top + window.scrollY) - 1) + 'px'); }
  function frame() {
    if (!q('.rw')) return;
    q('.rw-way').innerHTML = ways().map(([k, l]) => `<button type="button" role="tab" data-way="${k}" aria-selected="${W.way === k}">${l} ${W.rows ? open(k) : ''}</button>`).join('');
    const b = q('.rw-bat'); b.hidden = !W.batch || !!W.kw; if (W.batch) b.innerHTML = `<span>งานประเมินผ้าอ้อมค้าง ${W.batch} งาน</span><span>เปิด ›</span>`;
    const n = q('.rw-note'), F = W.find; n.hidden = !W.kw || !!(F && F.wait);
    if (!n.hidden) n.innerHTML = !F ? '<span>พิมพ์อย่างน้อย 2 ตัวอักษร</span>' : F.err ? `<span>${esc(F.err)}</span><button type="button" class="rw-lk" data-rw="refind">ลองใหม่</button>` : `<span>${F.total ? 'พบ ' + F.total + ' ใบ' + (F.total > F.rows.length ? ' แสดง ' + F.rows.length + ' ใบแรก' : '') : 'ไม่พบใบส่งต่อที่ตรงกับ "' + esc(W.kw) + '"'}</span>${F.deep ? '' : '<button type="button" class="rw-lk" data-rw="deep">ค้นชื่อจากเวชระเบียนกลางด้วย</button>'}`;
    bars();
  }
  /* คำบนการ์ด */
  const dd = s => day(s) || '', old = r => (step(r) === 1 || step(r) === 2) && days(r) > 30;
  const when = r => { const s = step(r), d = days(r); return s === 3 ? 'เสร็จ ' + dd(r.doneAt || r.upd) : s === 5 ? 'ยกเลิก ' + dd(r.canAt || r.upd) : s === 4 ? 'ส่งกลับ ' + dd(r.retAt || r.upd) : d > 30 ? 'ค้าง ' + d + ' วัน' : !d ? 'ส่งวันนี้' : (all() ? 'ส่งแล้ว ' : W.way === 'out' ? 'ส่งไป ' : 'ส่งมา ') + d + ' วัน'; };
  const way2 = r => all() || W.kw ? esc(r.from || '-') + ' ส่งถึง ' + esc(r.to || '-') : W.way === 'out' ? 'ส่งถึง ' + esc(r.to || '-') : 'จาก ' + esc(r.from || '-');
  const chip = r => { const s = step(r); return (r.pri === 'urgent' && s < 3 ? '<em class="u">ด่วนมาก</em>' : r.pri === 'high' && s < 3 ? '<em class="u">เร่งด่วน</em>' : '') + (s === 4 ? `<em class="r">${!all() && r.out && (W.way === 'out' || !r.inn) ? 'ถูกส่งกลับ' : 'ส่งกลับแล้ว'}</em>` : s === 5 ? '<em class="g">ยกเลิก</em>' : ''); };
  /** ปุ่มหลักของใบ [ข้อความ, คำสั่ง] · ไม่มีสิทธิ์ทำ = null */
  function todo(r) { const s = step(r); if (s === 1 && r.inn && canEdit()) return ['รับทราบ', 'take']; if (s === 2 && r.inn && canEdit()) return ['บันทึกผล', 'done']; if (s === 4 && r.out && (r.cap || {}).canResend) return ['แก้ไขและส่งใหม่', 'again']; return null; }
  const go = r => { const t = todo(r); return t ? `<button type="button" class="rw-go" data-go="${t[1]}" data-id="${esc(r.id)}">${t[0]}</button>` : ''; };
  const waitText = r => { const s = step(r); return s === 1 ? 'รอ ' + esc(r.to) + ' รับทราบ' : s === 2 ? esc(r.to) + ' รับทราบแล้ว รอผล' : s === 4 ? 'รอ ' + esc(r.from) + ' แก้ไขและส่งใหม่' : ''; };
  const line2 = r => { const s = step(r); return s === 3 ? `<span class="k res">${esc(r.res || 'บันทึกผลแล้ว')}</span>` : `<span class="k">${esc(why(r))}</span>` + (s === 4 && r.retWhy ? `<span class="k bk">เหตุผล: ${esc(r.retWhy)}</span>` : s === 5 && r.canWhy ? `<span class="k">เหตุผล: ${esc(r.canWhy)}</span>` : ''); };
  const card = r => { const s = step(r); return `<article class="rw-cd s${s}" data-card="${esc(r.id)}"><button type="button" class="rw-op" data-open="${esc(r.id)}"><span class="h"><b>${esc(r.name || '-')}</b>${chip(r)}</span>${line2(r)}</button><div class="f"><small>${way2(r)}${s === 3 || s === 5 || ((all() || W.kw) && !todo(r)) ? ' · ' : '<br>'}<span class="${old(r) ? 'o' : ''}">${when(r)}</span></small>${go(r)}</div></article>`; };
  /* เส้นทาง 3 ขั้น · from = ขั้นเดิม (ให้ไอคอนวิ่งจากตรงนั้น) · full = มีเวลาและชื่อผู้ทำ */
  const POS = { 1: 0, 2: 50, 3: 100, 4: 50, 5: 0 };
  function track(r, from, full) {
    const s = step(r), T = x => esc(day(x, full)), by = n => full && n ? '<br>' + esc(n) : '', p = POS[from || s];
    const a = [`${esc(r.from || 'ต้นทาง')} ส่ง${r.again ? 'ใหม่' : ''}`, T(r.again || r.at) + (full && r.again ? '<br>ส่งครั้งแรก ' + esc(day(r.at)) : by(r.by))];
    const b = s === 4 ? [esc(r.to || 'ปลายทาง') + ' ส่งกลับ', T(r.retAt) + by(r.retBy)] : [esc(r.to || 'ปลายทาง') + ' รับทราบ', s === 2 || s === 3 ? (T(r.accAt) || 'แล้ว') + by(r.accBy) : s === 5 ? '-' : 'รอ'];
    const c = s === 5 ? ['ยกเลิก', T(r.canAt) + by(r.canBy)] : ['เสร็จแล้ว', s === 3 ? T(r.doneAt || r.upd) + by(r.doneBy) : 'รอ'];
    return `<div class="rw-trk s${from || s}"><div class="bar"><i></i><i class="run" style="width:${p}%"></i><u style="left:0"></u><u style="left:50%"></u><u style="left:100%"></u><span class="mv" style="left:${p}%">${MV[s]}</span></div><ol>${[a, b, c].map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol></div>`;
  }
  const rowM = (r, from) => { const s = step(r), on = r.id === W.sel, h = go(r); return `<article class="rw-rw s${s}" data-card="${esc(r.id)}"><button type="button" class="rw-op" data-open="${esc(r.id)}" aria-expanded="${on}"><span class="h"><b>${esc(r.name || '-')}</b>${chip(r)}${old(r) ? `<em class="o">ค้าง ${days(r)} วัน</em>` : ''}</span><span class="k">${esc(why(r))}</span>${s === 4 && r.retWhy ? `<span class="k bk">เหตุผล: ${esc(r.retWhy)}</span>` : ''}</button>${track(r, from)}<div class="bt">${on && W.form && W.form.id === r.id ? '' : h || (s === 3 ? `<p class="res">${esc(r.res || 'บันทึกผลแล้ว')}</p>` : s === 5 ? `<p>${esc(r.canWhy || 'ยกเลิกแล้ว')}</p>` : `<p>${waitText(r)}</p>`)}</div>${on ? `<div class="ex">${body(r)}</div>` : ''}</article>`; };
  const SK = '<div role="status" aria-label="กำลังโหลด">' + [70, 52, 64].map(w => `<div class="rw-sk"><i style="width:${w}%"></i><i style="width:${w + 22}%"></i></div>`).join('') + '</div>';
  const none = (t, b) => `<div class="rw-none"><p>${esc(t)}</p>${b || ''}</div>`;
  /** ท้ายรายการที่จบแล้ว: ก่อนหน้านี้ / ดูเพิ่ม / ยกเลิก */
  function doneFoot() {
    const d = W.dl[dlKey()], c = W.cancelled[W.way] || 0, B = (k, t, l) => `<button type="button" class="${l ? 'rw-lk' : 'rw-b'}" data-rw="${k}">${t}</button>`; if (!d || W.kw) return ''; if (d.err) return none(d.err, B('redone', 'ลองใหม่'));
    const n = col(3).length, hid = d.rows.length - n; let h = '';
    if (hid > 0 || (!W.older && W.kind === 'done' && d.more && n === d.rows.length && n)) h += B('older', hid > 0 ? 'ดูใบก่อนหน้านี้' : 'ดูเพิ่ม'); else if (d.more) h += B('more', `ดูเพิ่ม (เหลือ ${d.total - d.rows.length} ใบ)`);
    h += W.kind === 'cancelled' ? B('kd', 'กลับไปดูใบที่เสร็จแล้ว', 1) : c ? B('kc', `ดูใบที่ยกเลิก (${c})`, 1) : ''; return h ? `<div class="rw-more">${h}</div>` : '';
  }
  function head(n) {
    const L = col(n), r4 = !W.kw && n === 1 ? cnt(W.way, 4) : 0, o = !W.kw && n === 2 ? L.filter(old).length : 0, d = W.dl[dlKey()];
    const t = n === 1 ? (W.way === 'out' && !W.kw ? 'รอปลายทาง' : 'รอรับทราบ') : n === 2 ? 'รับทราบ' : W.kind === 'cancelled' && !W.kw ? 'ยกเลิกแล้ว' : 'เสร็จแล้ว';
    const sub = r4 ? (back4() ? `ถูกส่งกลับ ${r4} ใบ` : `ส่งกลับแล้ว ${r4} ใบ รอแก้`) : o ? `ค้างเกิน 30 วัน ${o} ราย` : n === 3 && !W.kw && W.kind === 'done' && !W.older ? '30 วันล่าสุด' : '';
    const c = W.rows === null || (W.kw && W.find && W.find.wait) ? '' : n === 1 && !W.kw ? cnt(W.way, 1) + (back4() ? r4 : 0) : n === 3 && !W.kw ? (!d ? '' : W.older || W.kind === 'cancelled' ? d.total : L.length + (d.more && L.length === d.rows.length ? '+' : '')) : L.length;
    return `<header class="ch">${window.MK && MK.pic && MK.pic('c' + n) || PIC[n]}<h2>${t}${sub ? `<small>${sub}</small>` : ''}</h2><b>${c}</b></header>`;
  }
  function list() {
    const m = q('.rw-main'); if (!m) return; const f = keepFocus(), wait = W.rows === null || (W.kw && W.find && W.find.wait);
    if (mob()) {
      let h; if (wait) h = SK; else if (W.kw) { const L = W.find && W.find.rows || []; h = L.map(r => rowM(r)).join(''); }
      else {
        const L = order(), one = W.one && !L.some(r => r.id === W.one.id) ? rowM(W.one) : '', n = (W.done[W.way] || 0), D = W.showDone ? col(3) : null, sh = L.map(r => r.id).concat(W.one ? [W.one.id] : []);
        h = one + (L.length ? L.map(r => rowM(r)).join('') : one ? '' : none(W.way === 'in' ? 'ไม่มีงานค้าง' : 'ไม่มีใบที่รอปลายทาง'));
        if (W.showDone) h += `<h3>${W.kind === 'cancelled' ? 'ใบที่ยกเลิก' : 'เสร็จแล้ว' + (W.older ? '' : ' 30 วันล่าสุด')}</h3>` + (D === null ? SK : (D.filter(r => sh.indexOf(r.id) < 0).map(r => rowM(r)).join('') || none(W.kind === 'cancelled' ? 'ไม่มีใบที่ยกเลิก' : 'ไม่มีใบอื่นที่เสร็จใน 30 วันนี้')) + doneFoot());
        else if (n || W.cancelled[W.way]) h += `<div class="rw-more"><button type="button" class="rw-b" data-rw="sd">ดูงานที่เสร็จแล้ว</button></div>`;
      }
      m.className = 'rw-main rw-rows'; m.innerHTML = h;
    } else {
      const Y = [...m.querySelectorAll('.scr')].map(x => x.scrollTop), E = { 1: W.way === 'in' ? 'ไม่มีงานรอรับทราบ' : 'ไม่มีใบที่รอปลายทาง', 2: W.way === 'in' ? 'ไม่มีงานที่รอบันทึกผล' : 'ไม่มีใบที่รอผล', 3: W.kind === 'cancelled' ? 'ไม่มีใบที่ยกเลิก' : 'ไม่มีใบที่เสร็จใน 30 วันนี้' };
      m.className = 'rw-main rw-cols'; m.innerHTML = [1, 2, 3].map(n => { const L = wait ? null : col(n), d = W.dl[dlKey()]; return `<section class="rw-col c${n}" aria-label="${n === 1 ? 'รอรับทราบ' : n === 2 ? 'รับทราบ' : 'เสร็จแล้ว'}">${wait ? head(n).replace(/<b>.*<\/b>/, '<b></b>') : head(n)}<div class="scr">${L === null ? SK : (L.length ? L.map(card).join('') : W.kw || (n === 3 && d && d.err) ? '' : none(E[n])) + (n === 3 ? doneFoot() : '')}</div></section>`; }).join('');
      m.querySelectorAll('.scr').forEach((x, i) => { x.scrollTop = Y[i] || 0; });
    }
    putForm(); keepFocus(f); wantDone();
  }
  /** จำปุ่มที่โฟกัสอยู่ข้ามการวาดใหม่ */
  function keepFocus(k) { if (k === undefined) { const a = document.activeElement; return a && a !== document.body && page().contains(a) && a.dataset ? (a.dataset.open ? `[data-open="${CSS.escape(a.dataset.open)}"]` : a.dataset.go ? `[data-go][data-id="${CSS.escape(a.dataset.id)}"],[data-open="${CSS.escape(a.dataset.id)}"]` : a.dataset.rw && !a.closest('.rw-hd') ? `[data-rw="${a.dataset.rw}"]` : '') : ''; } if (k) { const e = q('.rw-main').querySelector(k); if (e) e.focus({ preventScroll: true }); } }
  /* ---------- รายละเอียด 1 ใบ (คอมพิวเตอร์ = แผ่นด้านขวา · มือถือ = ขยายในแถว) ---------- */
  const TOP = ['โรค', 'อาการ / Lab', 'การรักษา', 'ที่อยู่', 'ชุมชน', 'โทรศัพท์'], LAST = ['ศาสนา'], rank = l => TOP.indexOf(l) >= 0 ? TOP.indexOf(l) : LAST.indexOf(l) >= 0 ? 99 : 50, sorted = L => L.map((x, i) => [x, i]).sort((a, b) => rank(a[0].label) - rank(b[0].label) || a[1] - b[1]).map(x => x[0]);
  const HIDE = ['หน่วยงานที่ส่ง → ถึง', 'วันที่ส่ง', 'อายุ', 'เพศ', 'ปัญหา / ความต้องการ'];
  const kv = L => '<dl class="rw-kv">' + L.map(x => `<dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd>`).join('') + '</dl>';
  function whoLine(r) { const f = r.form || {}, full = W.full[r.id], t = [f.age ? 'อายุ ' + esc(f.age) + ' ปี' : '', esc(f.gender || ''), r.hn ? 'HN ' + esc(r.hn) : '', esc(r.sn || '')].filter(Boolean).join(' · '); return t + (r.cid ? (t ? '<br>' : '') + '<span>บัตร ' + esc(W.cid === r.id && full ? full.cid : r.cid.replace(/x/g, '•')) + `<button type="button" data-do="cid">${W.cid === r.id ? 'ซ่อน' : 'แสดง'}</button></span>` : ''); }
  function body(r) {
    const C = r.cap || {}, src = r.src || [], full = W.full[r.id], s = step(r), m = mob(), B = (a, t, c) => `<button type="button" class="rw-b${c || ''}" data-do="${a}">${t}</button>`;
    const sec = src.map(x => [x, sorted((x.rows || []).filter(y => HIDE.indexOf(y.label) < 0))]).filter(x => x[1].length), has = l => src.some(x => (x.rows || []).some(y => y.label === l)), base = [['ที่อยู่', r.addr], ['ชุมชน', r.com], ['โทรศัพท์', r.phone]].filter(x => x[1] && !has(x[0])).map(x => ({ label: x[0], value: x[1] }));
    if (base.length && !r.part) sec.push([{ title: 'ข้อมูลติดต่อ' }, base]);
    const form = W.form && W.form.id === r.id ? '<div data-fh></div>' : W.fw === r.id ? '<div class="rw-form">' + SK + '</div>' : '', t = todo(r);
    const box = s === 3 ? `<div class="rw-box g"><h3>ผลจาก ${esc(r.to)}</h3><p>${esc(r.res || 'บันทึกผลแล้ว')}</p><div>${B('view', 'ดูผลทั้งหมด')}${C.canEditResult ? B('fix', 'แก้ไขผล') : ''}</div></div>` : s === 4 ? `<div class="rw-box r"><h3>${esc(r.to)} ส่งกลับ</h3><p>${esc(r.retWhy || '-')}</p>${r.out && !C.canResend ? '<p>ใบนี้ส่งมาจากระบบอื่น แก้ไขและส่งใหม่ที่ระบบต้นทาง</p>' : ''}</div>` : s === 5 ? `<div class="rw-box"><h3>ยกเลิกแล้ว ${esc(day(r.canAt))}</h3><p>${esc(r.canWhy || '-')}</p></div>` : !t && !m ? `<div class="rw-box b"><h3>${waitText(r)}</h3><p>เมื่อบันทึกผลจะแจ้งเตือนที่กระดิ่ง</p></div>` : '';
    const more = `${s === 1 || s === 2 ? (r.inn && canEdit() ? B('back', 'ส่งกลับต้นทาง') : '') : ''}${B('pdf', 'พิมพ์ใบส่งต่อ')}${C.canEditReferral && s !== 4 ? B('edit', 'แก้ไข') : ''}${B('file', 'ใบอื่นของผู้ป่วยคนนี้')}${C.canCancel ? B('cancel', 'ยกเลิกใบนี้', ' x') : ''}${C.canDelete ? B('del', 'ลบ', ' x') : ''}`;
    return (m ? `<p class="rw-who">${whoLine(r)}</p>` : '') + box + form + (t && !m && !form ? `<button type="button" class="rw-go big" data-go="${t[1]}" data-id="${esc(r.id)}">${t[0]}</button>` : '') +
      (r.part ? SK : sec.map(x => `<div class="rw-sec">${sec.length > 1 || x[0].title !== 'แบบส่งต่อภายใน' ? `<h3>${esc(x[0].title)}</h3>` : ''}${kv(x[1])}</div>`).join('')) + `<div class="rw-act">${more}</div><div class="rw-hs">${W.hist === r.id ? hist(full) : '<button type="button" class="rw-lk" data-do="hist">ดูประวัติของใบนี้</button>'}</div>`;
  }
  function detail(keep) {
    const ov = q('.rw-over'); if (!ov) return; const r = byId(W.sel), was = !ov.hidden; if (mob()) { ov.hidden = true; const e = r && q(`[data-card="${CSS.escape(r.id)}"]`); if (e) { e.outerHTML = rowM(r); putForm(); } return; }
    ov.hidden = !r; if (!r) return; const el = q('.rw-dw'), y = el.scrollTop, s = step(r); el.className = 'rw-dw s' + s;
    el.innerHTML = `<div class="rw-top"><div><h2>${esc(r.name || '-')} ${chip(r)}</h2><p class="rw-who">${whoLine(r)}</p></div><button type="button" class="rw-x" data-rw="x" aria-label="ปิด">${L_('<path d="M5 5l14 14M19 5L5 19"/>', 20, 2.8)}</button></div><p class="rw-ask">${esc(why(r))}</p>${track(r, 0, 1)}${body(r)}`;
    putForm(); el.scrollTop = keep ? y : 0; if (!was) el.focus({ preventScroll: true });
  }
  /** ฟอร์มที่กรอกค้างเป็นชิ้นเดิมเสมอ วาดหน้าใหม่แล้วข้อความไม่หาย */
  function putForm() { if (!W.form) return; const h = page().querySelector('[data-fh]'); if (h) h.replaceWith(W.form.el); }
  function hist(x) {
    if (!x) return '<h3>ประวัติของใบนี้</h3>' + SK; if (x.err) return `<h3>ประวัติของใบนี้</h3><p>${esc(x.err)}</p>`;
    return '<h3>ประวัติของใบนี้</h3><ul>' + x.acts.map(a => `<li><time>${esc(day(a.CreatedAt, 1))}</time><span>${esc(actionText(a.ActivityType || a.Action || '') || statusText(a.ToStatus))}${a.CreatedByName ? ' · ' + esc(a.CreatedByName) : ''}${a.ActionNote ? `<small>${esc(a.ActionNote)}</small>` : ''}</span></li>`).join('') + '</ul>';
  }
  async function loadFull(id) {
    if (W.full[id] && !W.full[id].err) return W.full[id]; let res; try { res = await run('refcUiGetReferralDetail', [state.sessionToken, id], { background: true }); } catch (e) { res = { message: e && e.message || String(e) }; }
    W.full[id] = ok(res) && res.referral ? { cid: res.referral.CID || '-', acts: res.activities || [] } : { err: (res && res.message) || 'โหลดไม่สำเร็จ', cid: '-', acts: [] }; return W.full[id];
  }
  function draw(keep) { if (state.currentPage !== 'workspace' || W.off) return; shell(); frame(); list(); if (!mob()) detail(keep); else q('.rw-over').hidden = true; fit(); }
  const reset = () => { W.one = null; W.sel = ''; W.cid = ''; W.hist = ''; W.form = null; W.fw = ''; };
  /** ฟอร์มผลที่พิมพ์ค้าง: กดครั้งแรกเตือน กดซ้ำใน 4 วินาทีจึงทิ้ง */
  let dirtyT = 0;
  function held() { if (!W.form || !W.form.dirty || Date.now() - dirtyT < 4000) { dirtyT = 0; return false; } dirtyT = Date.now(); say('ยังไม่ได้บันทึกผล กดอีกครั้งถ้าต้องการทิ้งข้อความ', 1); return true; }
  W.setWay = function (w) { if (held()) { bars(); return; } W.way = w; W.kind = 'done'; W.older = false; W.showDone = false; W.mv = ''; W.ord = null; W.kept = {}; W.kw = ''; W.find = null; findN++; if ($('rwQ')) { $('rwQ').value = ''; q('[data-rw=clear]').hidden = true; } reset(); draw(); if (mob()) MK.box && ($('content').scrollTop = 0); };
  async function openRow(id) {
    const r = byId(id); if (!r) return; if (W.sel === id && mob()) { closeOne(); return; } if (W.sel !== id && held()) return; const prev = W.sel;
    W.sel = id; if (W.one && W.one.id !== id) W.one = null; W.cid = ''; W.hist = ''; W.form = null; W.fw = '';
    if (mob() && prev) { const o = q(`[data-card="${CSS.escape(prev)}"]`), x = byId(prev); if (o && x) o.outerHTML = rowM(x); } detail(); if (mob()) keepFocus(`[data-open="${CSS.escape(id)}"]`);
    if (r.part) { const x = await loadOne(id); if (x) { if (W.find && W.find.rows) W.find.rows = W.find.rows.map(y => y.id === id ? x : y); if (W.one && W.one.id === id) W.one = x; } else { r.part = false; r.src = []; } if (W.sel === id) detail(true); }
  }
  function closeOne() { if (held()) return; const id = W.sel; reset(); list(); detail(); if (id) keepFocus(`[data-open="${CSS.escape(id)}"]`); }

  /* ---------- ปุ่มต่าง ๆ ---------- */
  function onClick(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.way) { W.setWay(d.way); return; } if (d.open) { openRow(d.open); return; } if (d.go) { press(d.go, d.id, b); return; } if (d.do) { act(d.do, W.sel, b); return; } if (!d.rw) return;
    if (d.rw === 'x') closeOne(); else if (d.rw === 'new') setPage('create'); else if (d.rw === 'sync') W.refresh(b); else if (d.rw === 'batch') setPage('diaper'); else if (d.rw === 'clear') { W.kw = ''; W.find = null; findN++; $('rwQ').value = ''; b.hidden = true; draw(true); $('rwQ').focus(); }
    else if (d.rw === 'refind' || d.rw === 'deep') find(true); else if (d.rw === 'redone') { delete W.dl[dlKey()]; list(); } else if (d.rw === 'kc' || d.rw === 'kd') { W.kind = d.rw === 'kc' ? 'cancelled' : 'done'; W.older = false; list(); }
    else if (d.rw === 'sd') { W.showDone = true; list(); } else if (d.rw === 'older') { W.older = true; list(); } else if (d.rw === 'more') { busy(b, 1); loadDone(true).then(list); }
  }
  function busy(b, on) { if (!b) return; b.disabled = !!on; if (on) b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy'); }
  W.refresh = async function (b) { busy(b, 1); const r = await load(true); busy(b, 0); if (!ok(r)) { say(r.message || 'โหลดไม่สำเร็จ', 1); return; } if (W.sel && !byId(W.sel)) reset(); draw(true); say('ข้อมูลล่าสุดแล้ว'); };
  /** ปุ่มหลักบนการ์ด/แถว */
  function press(a, id, b) {
    const r = byId(id); if (!r || W.lock) return; if (a !== 'done') { act(a, id, b); return; }
    if (W.sel !== id) { if (held()) return; const prev = W.sel; reset(); W.sel = id; if (mob() && prev) { const o = q(`[data-card="${CSS.escape(prev)}"]`), x = byId(prev); if (o && x) o.outerHTML = rowM(x); } } openForm(id);
  }
  /** ฟอร์มผลของกลุ่มงานนั้น (ช่องเดิมทุกช่อง) เปิดในใบเดิม ไม่ขึ้นหน้าต่างใหม่ */
  async function openForm(id) {
    W.fw = id; W.form = null; W.inl = id; W.hint = id; detail(true); const r = byId(id); if (r && r.part) loadOne(id).then(x => { if (x) { swap(x); } });
    try { await openResultForm(id); } finally { W.inl = ''; if (W.fw === id) { W.fw = ''; if (!W.form && W.sel === id) detail(true); } }
  }
  window.renderResultModal = function (res, opts) {
    const id = W.inl, r = res.referral || {}, t = res.template || {}; if (!id || (opts && opts.edit) || !onWork()) return O.renderResultModal(res, opts); W.inl = ''; if (W.sel !== id) return;
    const el = document.createElement('div'); el.className = 'rw-form'; el.innerHTML = `<h3>บันทึกผล${t.TemplateName ? ` <small>${esc(t.TemplateName)}</small>` : ''}</h3><input type="hidden" id="ResultTemplateID" value="${esc(t.TemplateID || '')}"><div class="grid form-card">${(res.fields || []).map(renderDynamicField).join('')}</div><div id="resultFormMsg" role="alert"></div><button type="button" class="rw-go big" data-do="save">บันทึกผลและส่งกลับให้ ${esc(r.FromWorkGroup || 'ต้นทาง')}</button>`;
    hydrateIcons(el); W.form = { id: id, el: el, dirty: false }; W.fw = ''; detail(true); const f = el.querySelector('textarea,select,input:not([type=hidden])'); el.scrollIntoView({ block: mob() ? 'start' : 'nearest' }); if (f && !mob()) f.focus({ preventScroll: true });
  };
  window.closeResultModal = function () { if (W.form && !$('modalHost').innerHTML) W.form = null; O.closeResultModal(); };
  async function act(a, id, b) {
    const r = byId(id); if (!r || W.lock) return;
    if (a === 'pdf') { busy(b, 1); try { await exportReferralPdf(id); } finally { busy(b, 0); } }
    else if (a === 'cid') { if (W.cid === id) { W.cid = ''; detail(true); return; } busy(b, 1); const x = await loadFull(id); busy(b, 0); if (x.err) { say(x.err, 1); return; } W.cid = id; if (W.sel === id) detail(true); }
    else if (a === 'hist') { W.hist = id; detail(true); await loadFull(id); if (W.sel === id) detail(true); }
    else if (a === 'file') { if (held()) return; const k = r.hn || r.sn; setPage('history'); const i = $('histKey'); if (i) i.value = k; loadDetail(k); }
    else if (a === 'view') { busy(b, 1); try { await openResultView(id); } finally { busy(b, 0); } }
    else if (a === 'fix') { W.hint = id; busy(b, 1); try { await openResultEdit(id); } finally { busy(b, 0); } }
    else if (a === 'save') { W.lock = true; busy(b, 1); W.as = 'ส่งผลกลับให้ ' + (r.from || 'ต้นทาง') + ' แล้ว'; try { await submitResultForm(id); } catch (e) { const m = $('resultFormMsg'); if (m) m.innerHTML = `<div class="alert err">${esc(netErr(e))}</div>`; } finally { W.as = ''; W.lock = false; busy(b, 0); } }
    else if (a === 'again' || a === 'edit') { W.hint = id; busy(b, 1); try { await openEditReferral(id, a === 'again'); } finally { busy(b, 0); } }
    else if (a === 'cancel') actCancel(id); else if (a === 'del') actDeleteReferral(id, r.sn);
    else if (a === 'take') write(b, 'refcUiAcceptReferral', [state.sessionToken, id, 'รับทราบ'], r, { st: 'accepted', accAt: nowText(), accBy: state.user.fullName || state.user.username || '' }, 'รับทราบแล้ว ' + (r.from || 'ต้นทาง') + ' เห็นทันที');
    else if (a === 'back') { const t = await openActionDialog({ title: 'ส่งกลับให้ ' + (r.from || 'ต้นทาง'), subtitle: r.name || '', message: 'บอกสิ่งที่ต้องแก้ ต้นทางจะเห็นข้อความนี้', label: 'เหตุผล', value: '', placeholder: 'เช่น ขอเบอร์โทรผู้ดูแลที่ติดต่อได้', required: true, tone: 'returned', submitText: 'ส่งกลับ' }); if (t) write(b, 'refcUiReturnReferral', [state.sessionToken, id, t], r, { st: 'returned', retAt: nowText(), retWhy: t, retBy: state.user.fullName || state.user.username || '' }, 'ส่งกลับให้ ' + (r.from || 'ต้นทาง') + ' แล้ว'); }
  }
  /** บันทึกแล้วจึงย้ายขั้น · ไม่สำเร็จ = บอกเหตุผลและโหลดสถานะจริงของใบนั้น */
  async function write(b, fn, args, r, patch, msg) {
    W.lock = true; busy(b, 1); let res; try { res = await run(fn, args); } catch (e) { res = { success: false, message: e && e.message || String(e) }; } W.lock = false; busy(b, 0);
    if (!ok(res)) {   // ไม่สำเร็จ: ดูสถานะจริงก่อน อาจมีคนในกลุ่มงานทำไปแล้ว
      const x = await loadOne(r.id), ch = x && step(x) !== step(r); say(ch ? 'ใบนี้' + (step(x) === 2 ? 'รับทราบไปแล้ว' + (x.accBy ? ' โดย ' + x.accBy : '') : 'เปลี่ยนเป็น ' + statusText(x.st) + ' แล้ว') : res.message || 'บันทึกไม่สำเร็จ', !ch); if (x) move(r, x, ''); else if (x === null) move(r, null, ''); return;
    }
    refcInvalidateAfterMutation_(); move(r, Object.assign({}, r, patch), msg); const x = await loadOne(r.id); if (x) { swap(x); soft(x.id); }
  }
  function swap(x) { const m = y => y.id === x.id ? x : y; W.rows = (W.rows || []).map(m); if (W.one && W.one.id === x.id) W.one = x; if (W.kept[x.id]) W.kept[x.id] = x; Object.keys(W.dl).forEach(k => { W.dl[k].rows = W.dl[k].rows.map(m); }); if (W.find && W.find.rows) W.find.rows = W.find.rows.map(m); delete W.full[x.id]; }
  /** ปรับข้อความของใบเดียวหลังเอฟเฟกต์จบ */
  function soft(id) { setTimeout(() => { const r = byId(id), e = r && onWork() && q(`[data-card="${CSS.escape(id)}"]`); if (e && !e.classList.contains('hid')) { const f = keepFocus(); e.outerHTML = mob() ? rowM(r) : card(r); putForm(); keepFocus(f); } if (r && W.sel === id && !mob() && onWork()) detail(true); }, RM() ? 0 : 850); }
  /** ย้ายใบไปขั้นใหม่ · คอมพิวเตอร์ = การ์ดเคลื่อนข้ามช่อง · มือถือ = ไอคอนวิ่งไปขั้นถัดไป · n = null คือถูกลบ */
  function move(r, n, msg) {
    const id = r.id, os = step(r), ns = n ? step(n) : 0, stay = n && os === ns, was = q(`[data-card="${CSS.escape(id)}"]`), from = was && was.offsetParent && !mob() ? was.getBoundingClientRect() : null, sc = was && was.closest('.scr');
    const seen = from && sc && from.bottom > sc.getBoundingClientRect().top && from.top < sc.getBoundingClientRect().bottom, bump = (o, by) => { if (r.inn) o.in = Math.max(0, (o.in || 0) + by); if (r.out) o.out = Math.max(0, (o.out || 0) + by); };
    if (!stay) { if (os === 3) bump(W.done, -1); if (ns === 3) bump(W.done, 1); if (os === 5) bump(W.cancelled, -1); if (ns === 5) bump(W.cancelled, 1); }
    const inRows = (W.rows || []).some(x => x.id === id); if (!n || ns === 3 || ns === 5) W.rows = (W.rows || []).filter(x => x.id !== id); else if (inRows) W.rows = W.rows.map(x => x.id === id ? n : x); else if (n) W.rows = (W.rows || []).concat([n]);
    if (W.find && W.find.rows) W.find.rows = n ? W.find.rows.map(x => x.id === id ? n : x) : W.find.rows.filter(x => x.id !== id);
    Object.keys(W.dl).forEach(k => { const D = W.dl[k], hit = D.rows.some(x => x.id === id), fits = n && k.split(':')[1] === (ns === 5 ? 'cancelled' : ns === 3 ? 'done' : '-') && (k.indexOf('in') === 0 ? n.inn : n.out); if (hit) D.rows = fits ? D.rows.map(x => x.id === id ? n : x) : D.rows.filter(x => x.id !== id); else if (fits) D.rows = [n].concat(D.rows); if (hit !== !!fits) D.total = Math.max(0, (D.total || 0) + (fits ? 1 : -1)); });
    delete W.full[id]; delete W.kept[id]; if (n && (ns === 3 || ns === 5) && W.ord && W.ord.indexOf(id) >= 0) W.kept[id] = n;
    if (W.sel === id && !stay) reset(); else if (W.one && W.one.id === id) W.one = n; if (!stay) W.mv = n ? id : '';
    draw(true); if (msg) say(msg); const el = n && q(`[data-card="${CSS.escape(id)}"]`); if (!el) return; if (mob()) el.scrollIntoView({ block: 'nearest' }); if (stay || RM()) return;
    if (mob()) { if (POS[os] !== POS[ns] || os !== ns) { el.outerHTML = rowM(n, os); const t = q(`[data-card="${CSS.escape(id)}"] .rw-trk`); void t.offsetWidth; t.classList.add('ani'); t.classList.remove('s' + os); t.classList.add('s' + ns); t.querySelector('.mv').style.left = t.querySelector('.run').style.width = POS[ns] + '%'; } return; }
    if (!seen) return; const box = q('.rw').getBoundingClientRect(), cc = el.closest('.scr'); cc.scrollTop = 0; const to = el.getBoundingClientRect(), g = document.createElement('div'); el.classList.add('hid');
    g.className = 'rw-cd rw-fly s' + ns; g.setAttribute('aria-hidden', 'true'); g.style.cssText = `left:${from.left - box.left}px;top:${from.top - box.top}px;width:${to.width}px`; g.innerHTML = `<span class="mv">${PLANE(22)}</span><b>${esc(n.name || '-')}</b>`; q('.rw').appendChild(g); void g.offsetWidth;
    g.style.transform = `translate(${to.left - from.left}px,${to.top - from.top}px)`; setTimeout(() => { g.remove(); const e = q(`[data-card="${CSS.escape(id)}"]`); if (e) { e.classList.remove('hid'); e.classList.add('drop'); } }, 540);
  }
  /** หลังทำรายการด้วยหน้าต่างเดิม (บันทึกผล แก้ไข ยกเลิก ลบ): อ่านใบนั้นใหม่ใบเดียว */
  async function sync(id, msg, quiet) {
    const r = byId(id), n = await loadOne(id); if (n === undefined) { if (!quiet) { const x = await load(true); if (ok(x)) draw(true); } return; }
    if (!r) { if (n) { W.rows = (W.rows || []).filter(x => x.id !== id); if (step(n) !== 3 && step(n) !== 5) W.rows.push(n); draw(true); } if (msg) say(msg); return; }
    move(r, n, msg);
  }
  let okT = 0;
  function say(t, er) {
    let e = $('rwOk'); if (!e) { e = document.createElement('div'); e.id = 'rwOk'; e.className = 'rw-ok'; e.setAttribute('role', 'status'); e.setAttribute('data-fx', 'off'); document.body.appendChild(e); }
    e.innerHTML = (er ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 7v6M12 17h.01"/><circle cx="12" cy="12" r="9.5"/></svg>' : '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path class="rwTick" style="--d:.05s" pathLength="100" d="M5 12.5l4.5 4.5L19 7"/></svg>') + '<span></span>';
    e.lastChild.textContent = t; e.hidden = false; e.className = 'rw-ok' + (er ? ' er' : ''); void e.offsetWidth; e.classList.add('rwUp'); clearTimeout(okT); okT = setTimeout(() => { e.hidden = true; }, er ? 6000 : 2600);
  }
  W.say = say;

  /* ---------- ต่อกับหน้าเดิม ---------- */
  /** ไปที่ฝั่ง/รายการที่ขอ (จากภาพรวม กระดาน แจ้งเตือน) */
  function aim(w) { W.way = all() ? 'in' : w ? w.way : (open('in') || !open('out')) ? 'in' : 'out'; W.kind = w && w.kind || 'done'; W.showDone = !!(w && w.done); W.older = false; W.mv = ''; W.ord = null; }
  window.loadReferralWorkspace = async function (role) {
    if (W.off) return O.loadReferralWorkspace(role); state.workspaceRole = role || state.workspaceRole || 'received';
    const w = W.ask; W.ask = null; const fresh = W.rows && Date.now() - W.at < 60000;
    if (W.rows) { if (w) { reset(); aim(w); } draw(true); if (fresh) return; const r = await load(true); if (ok(r)) { if (W.sel && !byId(W.sel)) reset(); draw(true); } return; }
    draw(); const res = await load();
    if (W.off) { page().classList.remove('rw-on'); page().innerHTML = ''; return O.loadReferralWorkspace(role); }
    if (!ok(res)) { const el = q('.rw-main'); if (el) el.innerHTML = none(res.message || 'โหลดไม่สำเร็จ', '<button type="button" class="rw-b" onclick="RW.retry()">ลองใหม่</button>'); return; }
    if (!W.one) aim(w); draw();
  };
  W.retry = () => loadReferralWorkspace(state.workspaceRole);
  window.searchReferralWorkspace = async function (force) {
    if (W.off) return O.searchReferralWorkspace(force); const id = W.hint; W.hint = ''; const m = W.msg; W.msg = '';
    if (id && W.rows) return sync(id, m); const r = await load(true); if (ok(r)) { if (W.sel && !byId(W.sel)) reset(); draw(true); }
  };
  window.openWorkspaceFiltered = function (role, status) { state.workspaceRole = role || 'received'; state.workspaceStatus = status || 'active'; W.ask = { way: role === 'sent' ? 'out' : 'in', done: status === 'completed' || status === 'cancelled', kind: status === 'cancelled' ? 'cancelled' : 'done' }; setPage('workspace'); };
  window.refcPrefetchWorkspace_ = function () { if (W.off) O.refcPrefetchWorkspace_(); };
  /* ข้อความแจ้งของหน้าเดิม: หน้างานส่งต่อใช้แถบสั้นด้านล่าง ไม่ดันหน้าจอ */
  window.alertBox = function (msg, type) { if (onWork() && msg) { if (type === 'err') say(msg, 1); else if (type === 'ok') { if (W.hint) W.msg = W.as || msg; else say(msg); } return; } O.alertBox(msg, type); };
  const hinted = (fn, i) => { const o = O[fn]; window[fn] = async function () { W.hint = arguments[i]; return o.apply(this, arguments); }; };
  /* ฟอร์มที่เปิดในใบเดิม: อ่านค่าจากฟอร์มนั้น (กติกาตรวจช่องเดิม) */
  window.collectResultFormPayload = function () { const h = W.form && W.form.el; if (!h || !h.isConnected) return O.collectResultFormPayload(); state.resultRoot = h; try { return O.collectResultFormPayload(); } finally { state.resultRoot = null; } };
  hinted('submitResultForm', 0); hinted('submitResultEdit', 0); hinted('actCancel', 0); hinted('actDeleteReferral', 0);
  window.doAction = async function (fn, args) { if (onWork()) W.hint = args[1]; W.as = fn === 'refcUiCancelReferral' ? 'ยกเลิกใบนี้แล้ว' : ''; try { return await O.doAction(fn, args); } finally { W.as = ''; } };
  window.submitEditReferral = async function (id, resend) {
    W.hint = id; W.to = formValue('EdToWorkGroup'); W.nm = formValue('EdPatientName');
    try { return await O.submitEditReferral(id, resend); } catch (e) { const m = $('editReferralMsg'); if (m) m.innerHTML = `<div class="alert err" role="alert">${esc(e && e.message || String(e))}</div>`; }
  };
  /* หน้าต่างบันทึกผล/ดูผลที่เปิดจากหน้านี้: ข้อมูลต้นทางเพิ่งอ่านไปแล้ว พับไว้ก่อน ช่องกรอกอยู่บนสุด */
  window.sourceDataHtml_ = function (r) { const h = O.sourceDataHtml_(r); return h && onWork() ? '<details class="details-box rw-src"><summary>ดูข้อมูลจากต้นทางอีกครั้ง</summary>' + h + '</details>' : h; };
  /** เปิดใบจากการแจ้งเตือน / ปุ่มดูใบนี้: หน้าเดียวกับงานส่งต่อ (ใบของงานชุดใช้หน้าประวัติเดิม) */
  window.phc37OpenDetail = async function (k) {
    k = String(k || '').trim(); if (W.off || !/^[A-Za-z0-9_.\-]{1,100}$/.test(k) || !state.sessionToken) return O.phc37OpenDetail(k);
    const r = await loadOne(k); if (!r || r.batch) return O.phc37OpenDetail(k); const s = step(r); more(false); state.resumeDetailKey = '';
    reset(); W.way = r.inn ? 'in' : 'out'; W.kind = s === 5 ? 'cancelled' : 'done'; W.kw = ''; W.find = null; findN++; if ($('rwQ')) $('rwQ').value = ''; W.showDone = false; W.older = false; W.mv = ''; W.ord = null; W.sel = r.id; W.one = r;
    state.currentPage = 'workspace'; document.querySelectorAll('#content > section').forEach(x => x.classList.toggle('hide', x.id !== 'page-workspace')); document.querySelectorAll('#sideMenu button').forEach(b => b.classList.toggle('active', b.dataset.page === 'workspace')); refcSaveResumeView_();
    if (!W.rows || Date.now() - W.at > 60000) { if (!W.rows) W.at = 0; draw(); await load(true); if (all()) W.way = 'in'; } else if (W.rows.some(x => x.id === r.id)) swap(r); W.sel = r.id; W.one = r; draw(); if (!mob()) window.scrollTo(0, 0); else { const e = q(`[data-card="${CSS.escape(r.id)}"]`); if (e) e.scrollIntoView({ block: 'start' }); } return true;
  };

  /* ---------- ฟอร์มส่งต่อรายใหม่: สลับเมนูแล้วข้อความไม่หาย ---------- */
  const dirty = () => { const p = $('page-create'); return !!(p && $('createBtn') && [...p.querySelectorAll('input:not([type=hidden]):not([type=radio]),textarea')].some(i => i.value.trim())); };
  window.renderCreate = function () { if (W.nav && dirty()) return; O.renderCreate(); };
  window.setPage = function (p) { more(false); W.nav = true; try { O.setPage(p); } finally { W.nav = false; } bars(); if (!mob()) window.scrollTo(0, 0); };

  /* ---------- เอฟเฟกต์ตอนส่ง ---------- */
  const MAIL = '<svg width="170" height="120" viewBox="0 0 120 85"><path class="bk" fill="#3DA852" stroke="#15703A" stroke-width="2.5" stroke-linejoin="round" d="M6 24h108L60-10z"/><path fill="#CFE3D4" d="M6 24h108v56H6z"/><path class="letter" fill="#fff" stroke="#9CCBA8" stroke-width="2" d="M18 14h84v52H18z"/><path fill="#EAF6EC" stroke="#15703A" stroke-width="2.5" stroke-linejoin="round" d="M6 24l54 34 54-34v56H6z"/><path class="flap" fill="#3DA852" stroke="#15703A" stroke-width="2.5" stroke-linejoin="round" d="M6 24h108L60 60z"/></svg>';
  const FX = W.fx = { el: null, t: 0,
    show(to) {
      let d = $('rwFx'); if (d) d.remove(); d = document.createElement('dialog'); d.id = 'rwFx'; d.className = 'rwfx'; d.setAttribute('data-fx', 'off'); d.setAttribute('aria-label', 'ส่งต่อ'); d.innerHTML = `<div class="in"><div class="mail wait" aria-hidden="true">${MAIL}</div><p class="sv" role="status">กำลังส่งถึง ${esc(to || 'ปลายทาง')}</p></div>`;
      document.body.appendChild(d); FX.el = d; FX.t = Date.now(); FX.busy = true; d.addEventListener('cancel', e => { if (FX.busy) e.preventDefault(); }); d.addEventListener('close', () => { if (FX.el === d) FX.el = null; d.remove(); });
      d.addEventListener('click', e => { if (e.target === d && !FX.busy) { d.close(); return; } const b = e.target.closest('button'); if (b && FX.on) FX.on(b.dataset.a, b); });
      try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    },
    close() { FX.busy = false; const d = FX.el; FX.el = null; if (d) { try { d.close(); } catch (e) {} d.remove(); } },
    async min() { if (!RM()) await wait(Math.max(0, 1150 - (Date.now() - FX.t))); },
    async bad() { const m = FX.el && FX.el.querySelector('.mail'); if (m && !RM()) { m.classList.remove('wait'); m.classList.add('bad'); await wait(480); } FX.close(); setTimeout(() => { const e = document.querySelector('#editReferralMsg .alert, #createResult .alert'); if (e) e.scrollIntoView({ block: 'center' }); }, 60); },
    async sent(o) {   // o = {name, sn, id, to, replay}
      const d = FX.el; if (!d) return; const m = d.querySelector('.mail'); if (m && !RM()) { m.classList.remove('wait'); m.classList.add('go'); await wait(460); } if (FX.el !== d) return; FX.busy = false;
      const li = (n, g, t, s, x) => `<li class="rwUp" style="--d:${x}s"><span class="dot ${g ? 'g' : ''}">${g ? '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path class="rwTick" style="--d:.95s" pathLength="100" d="M5 12.5l4.5 4.5L19 7"/></svg>' : n}</span><b>${t}</b><small>${s}</small></li>`;
      d.querySelector('.in').innerHTML = `<div class="plane" aria-hidden="true"><svg width="316" height="150" viewBox="0 0 316 150"><path class="trail" d="M20 118C90 128 120 20 185 58S270 60 316 2"/></svg><svg class="fly" viewBox="0 0 54 54"><path fill="#3DA852" d="M2 27L6 6l46 21L6 48z"/><path fill="#15703A" d="M2 27h50L6 48z"/></svg></div><div role="status"><h2 class="rwUp" style="--d:.5s">${o.replay ? 'ใบนี้ส่งไปแล้ว' : 'ส่งต่อแล้ว'}</h2><p class="rwUp" style="--d:.55s">${esc(o.name || '')} เลขใบ <b>${esc(o.sn)}</b></p></div><ul class="stp">${li(1, 1, 'ส่งถึง ' + esc(o.to), 'เมื่อสักครู่', .62)}${li(2, 0, esc(o.to) + 'รับทราบ', 'ดูสถานะได้ที่ งานที่เราส่ง', .7)}${li(3, 0, 'ได้ผลกลับมา', 'แจ้งเตือนที่กระดิ่ง', .78)}</ul><div class="bt rwUp" style="--d:.9s"><button type="button" class="rw-b" data-a="pdf">พิมพ์ใบส่งต่อ</button><button type="button" class="rw-b" data-a="see">ดูใบนี้</button>${o.again ? '<button type="button" class="rw-b p" data-a="x">ปิด</button>' : '<button type="button" class="rw-b p" data-a="next">ส่งรายต่อไป</button>'}</div>`;
      d.scrollTop = 0; const f = d.querySelector('.rw-b.p'); if (f) f.focus({ preventScroll: true });
      FX.on = async (a, b) => { if (a === 'pdf') { busy(b, 1); try { await exportReferralPdf(o.id); } finally { busy(b, 0); } } else { FX.close(); if (a === 'see') phc37OpenDetail(o.id); else if (a === 'next') { if (state.currentPage !== 'create') setPage('create'); const i = $('ptSearch'); try { if (window.MK && MK.on) MK.box().scrollTop = 0; else window.scrollTo(0, 0); } catch (e) {} if (i) i.focus({ preventScroll: true }); } } };
    } };
  const netErr = e => { const m = String(e && e.message || e || ''); return navigator.onLine === false || /network|fetch|load failed|เชื่อมต่อ|เครือข่าย/i.test(m) ? 'ยังไม่ได้ส่ง อินเทอร์เน็ตหลุด ข้อความยังอยู่ครบ กดส่งอีกครั้งได้' : m + (/ข้อความยังอยู่ครบ/.test(m) ? '' : ' · ข้อความยังอยู่ครบ กดส่งอีกครั้งได้ ระบบไม่สร้างใบซ้ำ'); };
  window.run = function (fn, args, opts) {
    const mk = fn === 'refcUiCreateReferral', rs = fn === 'refcUiUpdateReferral' && args && args[3] && args[3].resend; if (!mk && !rs) return O.run(fn, args, opts);
    const f = args[mk ? 1 : 2] || {}; FX.show(f.ToWorkGroup);
    return O.run(fn, args, opts).then(async res => {
      if (res && res.duplicateConfirm) { FX.close(); return res; } await FX.min(); if (!ok(res)) { await FX.bad(); return res; }
      const r = res.referral || {}; W.at = 0; FX.sent({ id: res.ReferralID || r.ReferralID || args[1], sn: res.ReferralSN || r.ReferralSN || '', name: f.PatientName || r.PatientName || '', to: f.ToWorkGroup || r.ToWorkGroup || 'ปลายทาง', replay: !!res.idempotencyReplay, again: !!rs }); return res;
    }, async e => { await FX.min(); await FX.bad(); const x = new Error(netErr(e)); x.code = e && e.code; throw x; });
  };
  const RF = window.applyReportFilters; window.applyReportFilters = function () { const r = RF.apply(this, arguments); if (mob()) { state.reportFiltersOpen = false; renderReportFilters(); } return r; };
  window.renderCreateSuccess_ = function () { state.createRequestId = ''; W.nav = false; O.renderCreate(); W.at = 0; };

  /* ---------- มือถือ: แถบบน แถบรอง ปุ่มหลัก เมนูล่าง ---------- */
  const TT = { dashboard: 'ภาพรวม', create: 'ส่งต่อรายใหม่', diaper: 'งานประเมินผ้าอ้อม', batches: 'ชุดงานส่งต่อ', history: 'ประวัติ', reports: 'รายงาน', workspace: 'งานส่งต่อ' };
  /** มือถือ: ข้อความใต้ฟอร์ม (อยู่ล่างสุด มองไม่เห็นตอนกดปุ่มที่ค้างอยู่ด้านล่าง) → แสดงข้างปุ่มหลักด้วย */
  function say() {
    const r = $('createResult'), p = document.querySelector('.m-act p'); if (!r || !p) return;
    const put = () => { const t = r.textContent.replace(/\s+/g, ' ').trim(), bad = !!r.querySelector('.err'); MK.note(bad ? t : 'ช่องที่มี * ต้องกรอก'); p.classList.toggle('er', bad); if (bad && document.activeElement === document.body) r.scrollIntoView({ block: 'center' }); };
    if (!r._m) { r._m = 1; new MutationObserver(put).observe(r, { childList: true, subtree: true }); } put();
  }
  /** งานประเมินผ้าอ้อม: ปุ่มบันทึกผลของชุดที่เปิดอยู่ = ปุ่มหลักด้านล่าง (ปุ่มเดิมซ่อนไว้และเป็นตัวทำงานจริง) */
  function dpAct() { const b = $('dpSaveBtn'), g = $('dpMsg'); return b && !b.closest('.hide') ? { btn: b.textContent.trim(), note: g && g.textContent.trim() || 'ผลที่เลือกยังไม่ถูกบันทึก', off: b.disabled, go: () => { const x = $('dpSaveBtn'); if (x && !x.disabled) x.click(); } } : null; }
  const DPG = $('page-diaper'); if (DPG) { let t = 0; new MutationObserver(() => { if (!mob() || t || state.currentPage !== 'diaper' || W.more) return; t = 1; requestAnimationFrame(() => { t = 0; if (mob() && state.currentPage === 'diaper' && !W.more) MK.act(dpAct()); }); }).observe(DPG, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled'] }); }
  /** หน้าต่างเดิมบนมือถือ (แก้ไขใบ · บันทึกผล): แถวปุ่มท้ายฟอร์มอยู่กับที่ด้านล่าง เลื่อนเฉพาะคำถาม · ข้อความแจ้งเลื่อนมาให้เห็น */
  const MH = $('modalHost'); if (MH) new MutationObserver(() => {
    if (!mob()) return; const m = MH.querySelector('.modal-backdrop>.modal'), b = m && m.querySelector(':scope>.modal-body'); if (!b || m._f) return;
    const L = [...b.children], a = L.filter(x => x.matches('.actions') && x.querySelector('.btn-primary')).pop(); if (!a || L.indexOf(a) < L.length - 3) return; m._f = 1; a.classList.add('m-shf'); m.appendChild(a);
    const g = b.lastElementChild; if (g && g.id) new MutationObserver(() => { if (g.textContent.trim()) g.scrollIntoView({ block: 'nearest' }); }).observe(g, { childList: true, subtree: true, characterData: true });
  }).observe(MH, { childList: true, subtree: true });
  W.kwm = v => { const i = $('rwQ'); if (!i) return; i.value = v; i.dispatchEvent(new Event('input')); };
  function bars() {
    if (!mob()) return; const p = state.currentPage || 'workspace', legacy = W.more || p !== 'workspace' || W.off, box = $('content'); box.classList.toggle('m-legacy', legacy);
    if (W.more) MK.page({ key: 'more', title: 'เพิ่มเติม', back: () => setPage('workspace') });
    else if (legacy) MK.page({ key: p, title: TT[p] || 'ระบบส่งต่อกลาง', back: () => setPage('workspace'), backLabel: 'กลับไปงานส่งต่อ', pin: p === 'reports' ? $('reportTabs') : null, act: p === 'create' && $('createBtn') ? { btn: 'บันทึกและส่งต่อ', note: 'ช่องที่มี * ต้องกรอก', go: () => { $('createBtn').click(); say(); } } : p === 'diaper' ? dpAct() : null });
    else {
      MK.page({ key: 'ws', title: 'งานส่งต่อ', right: [{ ic: 'sync', label: 'โหลดข้อมูลล่าสุด', go: () => W.refresh() }], tabs: W.me && ways().length > 1 ? MK.strip(ways().map(([k, l]) => [k, l + ' ' + open(k)]), W.way, 'RW.setWay', 'ทิศทางงาน') : '', sub: MK.find('ชื่อ HN หรือเลขใบ', 'RW.kwm', '') }); MK.findSet(W.kw ? ($('rwQ') || {}).value : '');
    }
    const k = W.more ? 'more' : TT[p] && ['workspace', 'create', 'history'].indexOf(p) >= 0 ? p : 'more', n = W.rows ? mine('in').filter(r => step(r) === 1).length : 0;
    MK.nav([{ k: 'workspace', t: 'งานส่งต่อ', ic: 'doc', n: n || '', go: () => setPage('workspace') }, { k: 'create', t: 'ส่งต่อรายใหม่', plus: 1, go: () => setPage('create') }, { k: 'history', t: 'ประวัติ', ic: 'search', go: () => setPage('history') }, { k: 'more', t: 'เพิ่มเติม', ic: 'more', go: () => more(true) }], k, W.more ? true : k !== 'more');
  }
  function more(on) {
    const p = $('page-more'); if (!on) { W.more = false; if (p) p.classList.add('hide'); return; }
    W.more = true; document.querySelectorAll('#content > section').forEach(x => x.classList.add('hide'));
    const L = [['diaper', 'งานประเมินผ้าอ้อม', W.batch ? 'ค้าง ' + W.batch + ' งาน' : 'ใบประเมินของชุมชน', 'home', 'p'], ['batches', 'ชุดงานส่งต่อ', 'ใบส่งต่อที่ส่งเป็นชุด', 'box', 'b'], ['dashboard', 'ภาพรวม', 'จำนวนใบส่งต่อของปีงบ', 'chart', 'g'], ['reports', 'รายงาน', 'สรุปตามช่วงวันที่', 'clip', 'y']].filter(r => !(r[0] === 'dashboard' && window.PHC37_OFF && PHC37_OFF()));
    let s = p; if (!s) { s = document.createElement('section'); s.id = 'page-more'; s.setAttribute('data-fx', 'off'); $('content').appendChild(s); s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) setPage(b.dataset.p); else goGateway(); }); }
    s.className = 'm-bd'; s.innerHTML = `<p class="m-who">${esc((state.user || {}).fullName || '')}${(state.user || {}).workGroup ? ' · ' + esc(state.user.workGroup) : ''}</p>` + L.map(r => `<button type="button" class="m-it" data-p="${r[0]}"><span class="m-sq m-c-${r[4]}">${MK.icon(r[3], 24)}</span><span class="g1"><b>${r[1]}</b><span class="m-mu">${esc(r[2])}</span></span></button>`).join('') + `<button type="button" class="m-it"><span class="m-sq m-c-w">${MK.icon('back', 24)}</span><span class="g1"><b>กลับหน้าหลัก</b><span class="m-mu">ออกจากระบบส่งต่อกลาง</span></span></button>`; if (MK.rows) MK.rows(s);
    bars();
  }
  if (window.MK) { MK.apply(); MK.onChange = () => { $('content').classList.remove('m-legacy'); if (W.more && !MK.on) { setPage(state.currentPage || 'workspace'); return; } if (state.currentPage === 'workspace' && !W.off) draw(true); else bars(); }; }
  window.addEventListener('resize', fit);
  document.addEventListener('visibilitychange', async () => { if (document.hidden || !onWork() || !W.rows || W.lock || W.kw || W.form || Date.now() - W.at < 300000 || $('modalHost').innerHTML || $('actionModalHost').innerHTML) return; const r = await load(true); if (ok(r) && onWork()) { if (W.sel && !byId(W.sel)) reset(); draw(true); } });
  /* เมนูซ้ายแบบแคบ (คอมพิวเตอร์): ไอคอน + ชื่อสั้น ให้งานได้พื้นที่ · มือถือใช้เมนูล่างของ mkit */
  const RAIL = { gateway: ['หน้าหลัก', '<path d="M4 11l8-7 8 7v9H4z"/>'], dashboard: ['ภาพรวม', '<path d="M4 4v16h16M8 16v-4M13 16V8M18 16v-6"/>'], create: ['ส่งต่อใหม่', '<path d="M12 5v14M5 12h14"/>'], workspace: ['งานส่งต่อ', '<path d="M3 6h18v13H3z"/><path d="M3 7l9 7 9-7"/>'], diaper: ['ประเมิน<br>ผ้าอ้อม', '<path d="M6 3h12v18H6z"/><path d="M9 9l1.500 1.500L13 8M9 15h6"/>'], batches: ['ชุดงาน', '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>'], history: ['ประวัติ', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'], reports: ['รายงาน', '<path d="M5 20V10M12 20V4M19 20v-7"/>'] };
  document.querySelectorAll('#sideMenu button').forEach(b => { const x = RAIL[b.dataset.page || b.dataset.action]; if (!x || b.querySelector('.rw-ri')) return; const e = document.createElement('span'); e.className = 'rw-ri'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = L_(x[1], 25, 2) + '<i>' + x[0] + '</i>'; b.appendChild(e); });
  document.documentElement.classList.add('rw-rail');
  window.REFW_READY = 'REF-W 2.0.0';
})();
