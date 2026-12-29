/* PHC37 REF-W 1.0.0 (PWA 2.75.0 · 28/12/2569) — ระบบส่งต่อกลาง: หน้า "งานส่งต่อ" แบบใหม่
   - รายชื่อซ้าย รายละเอียดขวา · แต่ละใบมีปุ่มหลักปุ่มเดียว (รับทราบ → บันทึกผล) · มือถือใช้แถบแบบนิ่ง (mkit)
   - โหลดเฉพาะใบที่ยังไม่จบ (refcUiWork) · ใบที่จบแล้ว/ประวัติ/ค้นหา โหลดเมื่อเปิดดู
   - ส่งใบใหม่ / แก้ไขและส่งใหม่: จดหมายเข้าซอง = กำลังบันทึก · ซองบิน = เซิร์ฟเวอร์ตอบว่าส่งแล้วเท่านั้น
   - ฟอร์ม กติกา สิทธิ์ ใบพิมพ์ ใช้ของ ref.html เดิมทั้งหมด · Edge รุ่นเก่า (ยังไม่มี refcUiWork) = กลับไปใช้หน้าเดิมเอง
   ไฟล์นี้โหลดหลัง ref-addon.js และก่อน init() */
window.RW = {};
(function () {
  'use strict';
  if (typeof state === 'undefined' || typeof loadReferralWorkspace !== 'function') return;
  const W = window.RW, O = {};
  ['loadReferralWorkspace', 'searchReferralWorkspace', 'setPage', 'renderCreate', 'renderCreateSuccess_', 'run', 'alertBox', 'doAction', 'submitResultForm', 'submitResultEdit', 'submitEditReferral', 'actCancel', 'actDeleteReferral', 'phc37OpenDetail', 'refcPrefetchWorkspace_', 'sourceDataHtml_'].forEach(k => { O[k] = window[k]; });
  Object.assign(W, { rows: null, done: { in: 0, out: 0 }, cancelled: { in: 0, out: 0 }, batch: 0, me: null, way: 'in', st: 0, sel: '', kw: '', find: null, dl: {}, kind: 'done', one: null, full: {}, at: 0, off: false, hint: '', lock: false, cid: '', hist: '', more: false });
  const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches, mob = () => !!(window.MK && MK.on), z = n => String(n).padStart(2, '0'), wait = ms => new Promise(r => setTimeout(r, ms)), page = () => $('page-workspace');
  const onWork = () => state.currentPage === 'workspace' && !W.more && !W.off, call = (fn, q, bg) => run(fn, [state.sessionToken, q], bg ? { background: true } : undefined);

  /* ---------- วันที่ ---------- */
  function dt(s) { s = String(s || '').trim(); const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2}))?/); if (m) { let y = +m[3]; if (y > 2400) y -= 543; return new Date(y, +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)); } const d = s ? new Date(s) : null; return d && !isNaN(d) ? d : null; }
  const day = (s, t) => { const d = dt(s); return d ? z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + (d.getFullYear() + 543) + (t && /\d:\d/.test(String(s)) ? ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) : '') : ''; };
  const nowText = () => { const n = new Date(); return z(n.getDate()) + '/' + z(n.getMonth() + 1) + '/' + n.getFullYear() + ' ' + z(n.getHours()) + ':' + z(n.getMinutes()) + ':' + z(n.getSeconds()); };
  function days(r) { const d = dt(r.again || r.at); if (!d) return 0; const n = new Date(); return Math.max(0, Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5)); }

  /* ---------- ขั้นของงาน: 1 รอรับทราบ · 2 รับทราบ · 3 เสร็จ · 4 ส่งกลับ · 5 ยกเลิก ---------- */
  const step = r => ({ draft: 1, sent: 1, accepted: 2, in_progress: 2, completed: 3, pulled_back: 3, returned: 4, cancelled: 5 })[r.st] || 1;
  const NM = { in: { 1: 'รอรับทราบ', 2: 'รับทราบ', 3: 'เสร็จแล้ว', 4: 'ส่งกลับแล้ว' }, out: { 1: 'รอรับทราบ', 2: 'รับทราบแล้ว', 3: 'ได้ผลแล้ว', 4: 'ถูกส่งกลับ' } };
  const all = () => !!(W.me && W.me.all), ways = () => all() ? [['in', 'งานทั้งศูนย์']] : [['in', 'งานเข้า'], ['out', 'งานที่เราส่ง']];
  const mine = w => (W.rows || []).filter(r => w === 'in' ? r.inn : r.out), cnt = (w, s) => s === 3 ? W.done[w] : mine(w).filter(r => step(r) === s).length, open = w => cnt(w, 1) + cnt(w, 2) + (w === 'out' || all() ? cnt(w, 4) : 0);
  const urgent = r => r.pri === 'urgent' || r.pri === 'high', U = r => r.pri === 'urgent' ? '<span class="rw-u">ด่วนมาก </span>' : r.pri === 'high' ? '<span class="rw-u">เร่งด่วน </span>' : '';
  const canEdit = () => { const p = state.permission || {}; return !(p.canEdit === false || p.edit === false); };
  const first = () => { const L = W.way === 'out' ? [4, 1, 2] : [1, 2, 4]; return L.find(s => cnt(W.way, s)) || (cnt(W.way, 3) ? 3 : 1); };
  const why = r => r.why || r.title || r.type || '-';
  const dlKey = () => W.way + ':' + W.kind;

  /* ---------- โหลดข้อมูล ---------- */
  function take(res) { W.rows = res.rows || []; W.done = res.done || W.done; W.cancelled = res.cancelled || W.cancelled; W.batch = res.batchOpen || 0; W.me = res.me || {}; W.at = Date.now(); W.dl = {}; }
  async function load(bg) {
    let res; try { res = await call('refcUiWork', { tab: 'open' }, bg); } catch (e) { res = { success: false, message: e && e.message || String(e) }; }
    if (!ok(res)) { if (/ไม่รู้จักคำสั่ง/.test(res && res.message || '')) W.off = true; return res || {}; }
    take(res); return res;
  }
  async function loadDone(moreRows) {
    const k = dlKey(), had = W.dl[k], off = moreRows && had ? had.rows.length : 0; if (had && !moreRows) return;
    let res; try { res = await call('refcUiWork', { tab: 'done', kind: W.kind, dir: W.way, wg: W.me.workGroup, all: all(), offset: off }, true); } catch (e) { res = { message: e && e.message || String(e) }; }
    if (!ok(res)) { W.dl[k] = Object.assign({ rows: [], total: 0 }, had, { err: res.message || 'โหลดไม่สำเร็จ' }); return; }
    const now = W.dl[k]; W.dl[k] = { rows: (off && now ? now.rows : []).concat(res.rows || []), total: res.total, more: res.more };
  }
  async function loadOne(id) { try { const r = await call('refcUiWork', { tab: 'one', id: id }, true); return ok(r) ? r.row : null; } catch (e) { return undefined; } }
  let findT = 0, findN = 0;
  async function find(deep) {
    const k = W.kw, n = ++findN; if (k.length < 2) { W.find = null; list(); return; }
    W.find = { wait: true }; frame(); list(); let res; try { res = await call('refcUiWorkFind', { keyword: k, deep: !!deep }, true); } catch (e) { res = { message: e && e.message || String(e) }; }
    if (n !== findN) return; W.find = ok(res) ? { rows: res.rows, total: res.total, deep: !!deep } : { rows: [], err: res.message || 'ค้นหาไม่สำเร็จ' }; list();
  }
  function shown() {   // แถวที่กำลังแสดงในรายการ (เรียงแล้ว)
    if (W.kw) return W.find && W.find.rows || [];
    if (W.st === 3) return (W.dl[dlKey()] || {}).rows || [];
    return mine(W.way).filter(r => step(r) === W.st).sort((a, b) => (urgent(b) ? 1 : 0) - (urgent(a) ? 1 : 0) || days(b) - days(a) || (a.id < b.id ? -1 : 1));
  }
  const byId = id => id ? (W.one && W.one.id === id ? W.one : (W.rows || []).find(r => r.id === id) || shown().find(r => r.id === id) || null) : null;

  /* ---------- วาดหน้า ---------- */
  const PLANE = '<svg width="19" height="19" viewBox="0 0 54 54" aria-hidden="true"><path fill="currentColor" d="M2 27L6 6l46 21L6 48z"/></svg>';
  function shell() {
    const p = page(); if (p.querySelector('.rw')) return; p.classList.add('rw-on');
    p.innerHTML = '<div class="rw" data-fx="off"><div class="rw-hd"><nav class="rw-way" role="tablist" aria-label="ทิศทางงาน"></nav><button type="button" class="rw-b" data-rw="sync">โหลดล่าสุด</button><button type="button" class="rw-b p" data-rw="new">' + PLANE + 'ส่งต่อรายใหม่</button></div>' +
      '<div class="rw-two"><section class="rw-list" aria-label="รายการส่งต่อ"><div class="rw-lh"><div class="rw-stp" role="group" aria-label="ขั้นของงาน"></div><div class="rw-q"><input type="search" id="rwQ" placeholder="ค้นหาทุกสถานะ: ชื่อ HN หรือเลขใบ" aria-label="ค้นหาทุกสถานะ" autocomplete="off"><button type="button" data-rw="clear" aria-label="ล้างคำค้น" hidden>×</button></div><button type="button" class="rw-bat" data-rw="batch" hidden></button></div><div class="rw-rows"></div></section><article class="rw-det" aria-live="polite"></article></div></div>';
    p.addEventListener('click', onClick);
    $('rwQ').addEventListener('input', e => { W.kw = e.target.value.trim(); p.querySelector('[data-rw=clear]').hidden = !e.target.value; clearTimeout(findT); if (!W.kw) { findN++; W.find = null; pick(); draw(); return; } findT = setTimeout(find, 450); });
    $('rwQ').addEventListener('keydown', e => { if (e.key === 'Enter' && W.kw) { clearTimeout(findT); find(true); } });
  }
  const q = s => page().querySelector(s);
  function fit() { const el = q('.rw'); if (!el || mob()) return; el.style.setProperty('--rwh', Math.max(480, window.innerHeight - (el.getBoundingClientRect().top + window.scrollY) - 22) + 'px'); }
  function frame() {
    if (!q('.rw')) return;
    q('.rw-way').innerHTML = ways().map(([k, l]) => `<button type="button" role="tab" data-way="${k}" aria-selected="${W.way === k}">${l} ${open(k)}</button>`).join('');
    const ss = [1, 2, 3]; if (cnt(W.way, 4)) { if (W.way === 'out') ss.unshift(4); else ss.push(4); }
    q('.rw-stp').innerHTML = ss.map(s => `<button type="button" data-st="${s}" class="${s === 4 ? 'back' : ''}" aria-pressed="${!W.kw && W.st === s}"><b>${Number(cnt(W.way, s) || 0).toLocaleString('th-TH')}</b>${all() && s === 4 ? 'ส่งกลับ' : NM[W.way][s]}</button>`).join('');
    const b = q('.rw-bat'); b.hidden = !W.batch; if (W.batch) b.innerHTML = `<span>งานประเมินผ้าอ้อมค้าง ${W.batch} งาน</span><span>เปิด ›</span>`;
    bars();
  }
  const tag = r => { const s = step(r); if (s === 3) return [day(r.doneAt || r.upd).slice(0, 5) ? 'เสร็จ ' + day(r.doneAt || r.upd).slice(0, 5) : 'เสร็จ', '']; if (s === 5) return ['ยกเลิก', '']; const d = days(r); return [d ? d + ' วันแล้ว' : 'วันนี้', d > 30 ? 'o' : '']; };
  const item = r => { const t = tag(r); return `<button type="button" class="rw-it" data-id="${esc(r.id)}" aria-current="${r.id === W.sel}"><b>${esc(r.name || '-')}</b><em class="${t[1]}">${t[0]}</em><p>${U(r)}${esc(why(r))}</p><small>${esc(r.from || '-')} ส่งถึง ${esc(r.to || '-')} · ${esc(r.sn)}${W.kw ? ' · ' + esc(statusText(r.st)) : ''}</small></button>`; };
  const SK = '<div role="status" aria-label="กำลังโหลด">' + [70, 52, 64, 48].map(w => `<div class="rw-sk"><i style="width:${w}%"></i><i style="width:${w + 22}%"></i></div>`).join('') + '</div>';
  const none = (t, b) => `<div class="rw-none"><p>${esc(t)}</p>${b || ''}</div>`;
  function list() {
    const el = q('.rw-rows'); if (!el) return; const d = W.dl[dlKey()], L = shown();
    if (W.rows === null || (W.kw ? W.find && W.find.wait : W.st === 3 && !d)) { el.innerHTML = SK; return; }
    const err = W.kw ? W.find && W.find.err : W.st === 3 && d && d.err; if (err) { el.innerHTML = none(err, `<button type="button" class="rw-b" data-rw="${W.kw ? 'refind' : 'redone'}">ลองใหม่</button>`); return; }
    if (W.kw && !W.find) { el.innerHTML = none('พิมพ์อย่างน้อย 2 ตัวอักษร'); return; }
    let h = '';
    if (W.kw) h = L.length ? `<h3>พบ ${W.find.total} ใบ${W.find.total > L.length ? ' แสดง ' + L.length + ' ใบแรก' : ''}</h3>` + L.map(item).join('') : none('ไม่พบใบส่งต่อที่ตรงกับ "' + W.kw + '"', W.find.deep ? '' : '<button type="button" class="rw-b" data-rw="deep">ค้นชื่อจากเวชระเบียนกลางด้วย</button>');
    else if (W.st === 3) {
      const c = W.cancelled[W.way] || 0;
      h = (W.kind === 'cancelled' ? `<h3>ใบที่ยกเลิก (${d.total})</h3>` : '') + (L.length ? L.map(item).join('') : none(W.kind === 'cancelled' ? 'ไม่มีใบที่ยกเลิก' : 'ยังไม่มีใบที่เสร็จ')) + '<div class="rw-more">' + (d.more ? `<button type="button" class="rw-b" data-rw="more">ดูเพิ่ม (เหลือ ${d.total - L.length} ใบ)</button>` : '') +
        (W.kind === 'cancelled' ? '<button type="button" class="rw-lk" data-rw="kd">กลับไปดูใบที่เสร็จแล้ว</button>' : c ? `<button type="button" class="rw-lk" data-rw="kc">ดูใบที่ยกเลิก (${c})</button>` : '') + '</div>';
    } else if (!L.length) h = none({ 1: W.way === 'in' ? 'ไม่มีงานใหม่รอรับทราบ' : 'ไม่มีใบที่รอปลายทางรับทราบ', 2: W.way === 'in' ? 'ไม่มีงานที่รอบันทึกผล' : 'ไม่มีใบที่รอผล', 4: 'ไม่มีใบที่ถูกส่งกลับ' }[W.st]);
    else h = [['ค้างเกิน 30 วัน', r => days(r) > 30, 'o'], ['8 ถึง 30 วัน', r => days(r) > 7 && days(r) <= 30, ''], ['ไม่เกิน 7 วัน', r => days(r) <= 7, '']].map(([t, f, c]) => { const g = L.filter(f); return g.length ? `<h3 class="${c}">${t} (${g.length})</h3>` + g.map(item).join('') : ''; }).join('');
    const y = el.scrollTop; el.innerHTML = h; el.scrollTop = y;
  }
  const TOP = ['โรค', 'อาการ / Lab', 'การรักษา', 'ที่อยู่', 'ชุมชน', 'โทรศัพท์'], LAST = ['ศาสนา'], rank = l => TOP.indexOf(l) >= 0 ? TOP.indexOf(l) : LAST.indexOf(l) >= 0 ? 99 : 50, sorted = L => L.map((x, i) => [x, i]).sort((a, b) => rank(a[0].label) - rank(b[0].label) || a[1] - b[1]).map(x => x[0]);
  const HIDE = ['หน่วยงานที่ส่ง → ถึง', 'วันที่ส่ง', 'อายุ', 'เพศ', 'ปัญหา / ความต้องการ'];
  function main(r) {   // กล่องงานหลัก: [html, ปุ่มหลักของมือถือ]
    const s = step(r), rc = r.inn && canEdit(), sd = r.out, id = esc(r.id), C = r.cap || {}, d = days(r), P = (a, t) => `<button type="button" class="rw-b p" data-do="${a}">${t}</button>`, back = '<button type="button" class="rw-b" data-do="back">ส่งกลับ</button>';
    const box = (c, h, p, b, act) => [`<div class="rw-nx ${c}${act ? ' act-out' : ''}" data-id="${id}"><div><h3>${h}</h3>${p ? `<p${c === 'w res' ? ' class="res"' : ''}>${p}</p>` : ''}</div>${b || ''}</div>`, act];
    if (s === 1 && rc) return box('', 'งานใหม่จาก ' + esc(r.from), 'กดรับทราบแล้ว ต้นทางเห็นทันที', back + P('take', 'รับทราบ'), { note: 'งานใหม่จาก ' + r.from, btn: 'รับทราบ', a: 'take' });
    if (s === 2 && rc) return box('', 'ทำเสร็จแล้วบันทึกผล', 'ผลจะส่งกลับไปที่ ' + esc(r.from), back + P('done', 'บันทึกผล'), { note: 'ผลจะส่งกลับไปที่ ' + r.from, btn: 'บันทึกผล', a: 'done' });
    if (s === 4 && sd) return C.canResend ? box('r', esc(r.to) + 'ส่งกลับมาให้แก้', esc(r.retWhy || ''), P('again', 'แก้ไขและส่งใหม่'), { note: r.to + 'ส่งกลับมาให้แก้', btn: 'แก้ไขและส่งใหม่', a: 'again' }) : box('r', esc(r.to) + 'ส่งกลับมา', esc(r.retWhy || '') + '\nใบนี้ส่งมาจากระบบอื่น แก้ไขและส่งใหม่ที่ระบบต้นทาง');
    if (s === 3) return box('w res', 'ผลจาก ' + esc(r.to), esc(r.res || 'บันทึกผลแล้ว'), `<button type="button" class="rw-b" data-do="view">ดูผลทั้งหมด</button>${C.canEditResult ? '<button type="button" class="rw-b" data-do="fix">แก้ไขผล</button>' : ''}`);
    if (s === 5) return box('w', 'ยกเลิกแล้ว ' + esc(day(r.canAt)), esc(r.canWhy || ''));
    if (s === 4) return box('w', 'ส่งกลับให้ ' + esc(r.from) + ' แล้ว', esc(r.retWhy || ''));
    return box('w', s === 1 ? 'รอ ' + esc(r.to) + ' รับทราบ' : esc(r.to) + ' รับทราบแล้ว รอผล', (d ? 'ส่งไป ' + d + ' วันแล้ว' : 'ส่งวันนี้') + ' เมื่อบันทึกผลจะแจ้งเตือนที่กระดิ่ง');
  }
  function track(r) {
    const s = step(r), by = n => n ? '<br>' + esc(n) : '', T = [r.again ? ['ส่งใหม่แล้ว', esc(day(r.again, 1)) + '<br>ส่งครั้งแรก ' + esc(day(r.at)), 'd'] : ['ส่งแล้ว', esc(day(r.at, 1)) + by(r.by), 'd']];
    T.push(s === 2 || s === 3 ? ['รับทราบ', (esc(day(r.accAt, 1)) || 'รับทราบแล้ว') + by(r.accBy), 'd'] : s === 4 ? ['ส่งกลับ', esc(day(r.retAt, 1)) + by(r.retBy), 'r'] : ['รับทราบ', s === 5 ? 'ยกเลิกก่อน' : 'ยังไม่รับทราบ', s === 1 ? 'n' : '']);
    T.push(s === 3 ? ['บันทึกผล', esc(day(r.doneAt, 1)) + by(r.doneBy), 'd'] : ['บันทึกผล', 'ยังไม่มีผล', s === 2 ? 'n' : '']);
    return '<ol class="rw-trk">' + T.map((t, i) => `<li data-n="${i + 1}" class="${t[2]}"><b>${t[0]}</b>${t[1]}</li>`).join('') + '</ol>';
  }
  const kv = L => '<dl class="rw-kv">' + L.map(x => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('') + '</dl>';
  function detail(keep) {
    const el = q('.rw-det'); if (!el) return; const r = byId(W.sel); q('.rw').classList.toggle('one', !!r);
    if (!r) { el.innerHTML = W.rows === null ? '' : none(shown().length ? 'เลือกรายชื่อทางซ้ายเพื่อดูรายละเอียด' : 'ไม่มีใบส่งต่อในขั้นนี้'); return; }
    const f = r.form || {}, C = r.cap || {}, src = r.src || [], full = W.full[r.id], s = step(r), m = main(r);
    const sec = src.map((x, i) => [x, sorted((x.rows || []).filter(y => HIDE.indexOf(y.label) < 0)), i]).filter(x => x[1].length);
    const has = l => src.some(x => (x.rows || []).some(y => y.label === l)), base = [['ที่อยู่', r.addr], ['ชุมชน', r.com], ['โทรศัพท์', r.phone]].filter(x => x[1] && !has(x[0])).map(x => ({ label: x[0], value: x[1] }));
    if (base.length && !r.part) sec.push([{ title: 'ข้อมูลติดต่อ' }, base, sec.length]);
    const who = [f.age ? 'อายุ ' + esc(f.age) + ' ปี' : '', esc(f.gender || ''), r.hn ? 'HN ' + esc(r.hn) : ''].filter(Boolean).join(' · ');
    const more = `<button type="button" class="rw-b" data-do="pdf">พิมพ์ใบส่งต่อ</button>${C.canEditReferral && s !== 4 ? '<button type="button" class="rw-b" data-do="edit">แก้ไข</button>' : ''}<button type="button" class="rw-b" data-do="file">ใบอื่นของผู้ป่วยคนนี้</button>${C.canCancel ? '<button type="button" class="rw-b x" data-do="cancel">ยกเลิกใบนี้</button>' : ''}${C.canDelete ? '<button type="button" class="rw-b x" data-do="del">ลบ</button>' : ''}`;
    const y = el.scrollTop;
    el.innerHTML = `<div class="rw-din"><div class="rw-who"><h2>${esc(r.name || '-')}</h2><p>${who}${r.cid ? (who ? ' · ' : '') + '<span>บัตร ' + esc(W.cid === r.id && full ? full.cid : r.cid.replace(/x/g, '•')) + `<button type="button" data-do="cid">${W.cid === r.id ? 'ซ่อน' : 'แสดง'}</button></span>` : ''}</p></div>${track(r)}${m[0]}
      <div class="rw-ask"><h3>เรื่องที่ขอให้ทำ</h3><p>${U(r)}${esc(why(r))}</p></div>${r.part ? '<div class="rw-sec">' + SK + '</div>' : sec.map((x, i) => `<div class="rw-sec">${sec.length > 1 || x[0].title !== 'แบบส่งต่อภายใน' ? `<h3>${esc(x[0].title)}</h3>` : ''}${kv(x[1])}</div>`).join('')}
      <div class="rw-act">${more}</div><div class="rw-hs">${W.hist === r.id ? hist(full) : '<button type="button" class="rw-lk" data-do="hist" style="padding:0">ดูประวัติของใบนี้</button>'}</div></div>`;
    el.scrollTop = keep ? y : 0;
  }
  function hist(x) {
    if (!x) return '<h3>ประวัติของใบนี้</h3>' + SK; if (x.err) return `<h3>ประวัติของใบนี้</h3><p>${esc(x.err)}</p>`;
    return '<h3>ประวัติของใบนี้</h3><ul>' + x.acts.map(a => `<li><time>${esc(day(a.CreatedAt, 1))}</time><span>${esc(actionText(a.ActivityType || a.Action || '') || statusText(a.ToStatus))}${a.CreatedByName ? ' · ' + esc(a.CreatedByName) : ''}${a.ActionNote ? `<small>${esc(a.ActionNote)}</small>` : ''}</span></li>`).join('') + '</ul>';
  }
  async function loadFull(id) {
    if (W.full[id] && !W.full[id].err) return W.full[id]; let res; try { res = await run('refcUiGetReferralDetail', [state.sessionToken, id], { background: true }); } catch (e) { res = { message: e && e.message || String(e) }; }
    W.full[id] = ok(res) && res.referral ? { cid: res.referral.CID || '-', acts: res.activities || [] } : { err: (res && res.message) || 'โหลดไม่สำเร็จ', cid: '-', acts: [] }; return W.full[id];
  }
  function draw(keep) { if (state.currentPage !== 'workspace' || W.off) return; shell(); frame(); list(); detail(keep); fit(); }
  /** เลือกใบแรกของรายการให้เอง (เฉพาะจอที่เห็นสองฝั่ง) */
  function pick() { W.one = null; W.sel = mob() ? '' : (ordered()[0] || {}).id || ''; }
  function ordered() { const L = shown(); if (W.kw || W.st === 3) return L; const f = [r => days(r) > 30, r => days(r) > 7 && days(r) <= 30, r => days(r) <= 7]; return [].concat(...f.map(x => L.filter(x))); }
  async function goto(st) { W.st = st; W.kw = ''; findN++; if ($('rwQ')) { $('rwQ').value = ''; q('[data-rw=clear]').hidden = true; } if (st === 3 && !W.dl[dlKey()]) { W.sel = ''; W.one = null; draw(); await loadDone(); if (W.st !== 3 || W.kw || W.sel) { list(); return; } } pick(); draw(); }
  W.setWay = function (w) { W.way = w; W.kind = 'done'; goto(first()); };
  async function openRow(id) {
    const r = byId(id); if (!r) return; W.sel = id; if (W.one && W.one.id !== id) W.one = null; W.cid = ''; W.hist = ''; page().querySelectorAll('.rw-it').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === id))); detail(); bars();
    if (r.part) { const x = await loadOne(id); if (x) { if (W.find && W.find.rows) W.find.rows = W.find.rows.map(y => y.id === id ? x : y); if (W.one && W.one.id === id) W.one = x; if (W.sel === id) { detail(true); bars(); } } else if (W.sel === id) { r.part = false; r.src = []; detail(true); } }
  }
  function closeOne() { W.sel = ''; W.one = null; list(); detail(); bars(); }

  /* ---------- ปุ่มต่าง ๆ ---------- */
  function onClick(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.way) { W.setWay(d.way); return; } if (d.st) { W.kind = 'done'; goto(+d.st); return; } if (d.id) { openRow(d.id); return; } if (d.do) { act(d.do, b); return; }
    if (d.rw === 'new') setPage('create'); else if (d.rw === 'sync') W.refresh(b); else if (d.rw === 'batch') setPage('diaper'); else if (d.rw === 'clear') { goto(W.st); $('rwQ').focus(); }
    else if (d.rw === 'refind' || d.rw === 'deep') find(true); else if (d.rw === 'redone') { delete W.dl[dlKey()]; goto(3); } else if (d.rw === 'kc' || d.rw === 'kd') { W.kind = d.rw === 'kc' ? 'cancelled' : 'done'; goto(3); q('.rw-rows').scrollTop = 0; }
    else if (d.rw === 'more') { busy(b, 1); loadDone(true).then(list); }
  }
  function busy(b, on) { if (!b) return; b.disabled = !!on; if (on) b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy'); }
  W.refresh = async function (b) { busy(b, 1); const r = await load(true); busy(b, 0); if (!ok(r)) { say(r.message || 'โหลดไม่สำเร็จ', 1); return; } if (W.st === 3) await loadDone(); if (W.sel && !byId(W.sel)) pick(); draw(true); say('ข้อมูลล่าสุดแล้ว'); };
  async function act(a, b) {
    const r = byId(W.sel); if (!r || W.lock) return; const id = r.id;
    if (a === 'pdf') { busy(b, 1); try { await exportReferralPdf(id); } finally { busy(b, 0); } }
    else if (a === 'cid') { if (W.cid === id) { W.cid = ''; detail(true); return; } busy(b, 1); const x = await loadFull(id); busy(b, 0); if (x.err) { say(x.err, 1); return; } W.cid = id; if (W.sel === id) detail(true); }
    else if (a === 'hist') { W.hist = id; detail(true); await loadFull(id); if (W.sel === id) detail(true); }
    else if (a === 'file') { const k = r.hn || r.sn; setPage('history'); const i = $('histKey'); if (i) i.value = k; loadDetail(k); }
    else if (a === 'view') { busy(b, 1); try { await openResultView(id); } finally { busy(b, 0); } }
    else if (a === 'fix') { W.hint = id; busy(b, 1); try { await openResultEdit(id); } finally { busy(b, 0); } }
    else if (a === 'done') { W.hint = id; busy(b, 1); try { await openResultForm(id); } finally { busy(b, 0); } }
    else if (a === 'again' || a === 'edit') { W.hint = id; busy(b, 1); try { await openEditReferral(id, a === 'again'); } finally { busy(b, 0); } }
    else if (a === 'cancel') actCancel(id); else if (a === 'del') actDeleteReferral(id, r.sn);
    else if (a === 'take') write(b, 'refcUiAcceptReferral', [state.sessionToken, id, 'รับทราบ'], r, { st: 'accepted', accAt: nowText(), accBy: state.user.fullName || state.user.username || '' }, 'รับทราบแล้ว ' + (r.from || 'ต้นทาง') + ' เห็นแล้ว');
    else if (a === 'back') { const t = await openActionDialog({ title: 'ส่งกลับให้ ' + (r.from || 'ต้นทาง'), subtitle: r.name || '', message: 'บอกสิ่งที่ต้องแก้ ต้นทางจะเห็นข้อความนี้', label: 'เหตุผล', value: '', placeholder: 'เช่น ขอเบอร์โทรผู้ดูแลที่ติดต่อได้', required: true, tone: 'returned', submitText: 'ส่งกลับ' }); if (t) write(b, 'refcUiReturnReferral', [state.sessionToken, id, t], r, { st: 'returned', retAt: nowText(), retWhy: t, retBy: state.user.fullName || state.user.username || '' }, 'ส่งกลับให้ ' + (r.from || 'ต้นทาง') + ' แล้ว'); }
  }
  /** บันทึกแล้วจึงย้ายขั้น · ไม่สำเร็จ = บอกเหตุผลและโหลดสถานะจริงของใบนั้น */
  async function write(b, fn, args, r, patch, msg) {
    W.lock = true; busy(b, 1); if (mob() && MK.act) { const p = document.querySelector('.m-act .m-pri'); busy(p, 1); }
    let res; try { res = await run(fn, args); } catch (e) { res = { success: false, message: e && e.message || String(e) }; } W.lock = false; busy(b, 0);
    if (!ok(res)) {   // ไม่สำเร็จ: ดูสถานะจริงก่อน อาจมีคนในกลุ่มงานทำไปแล้ว
      bars(); const x = await loadOne(r.id), ch = x && step(x) !== step(r); say(ch ? 'ใบนี้' + (step(x) === 2 ? 'รับทราบไปแล้ว' + (x.accBy ? ' โดย ' + x.accBy : '') : 'เปลี่ยนเป็น ' + statusText(x.st) + ' แล้ว') : res.message || 'บันทึกไม่สำเร็จ', !ch); if (x) move(r, x, ''); else if (x === null) move(r, null, ''); return;
    }
    refcInvalidateAfterMutation_(); move(r, Object.assign({}, r, patch), msg); const x = await loadOne(r.id); if (x) { swap(x); if (W.sel === x.id) detail(true); }
  }
  function swap(x) { W.rows = (W.rows || []).map(y => y.id === x.id ? x : y); if (W.one && W.one.id === x.id) W.one = x; delete W.full[x.id]; }
  /** ย้ายใบไปขั้นใหม่: แถวเลื่อนออก แล้วเลือกใบถัดไปให้ · n = null คือถูกลบ */
  function move(r, n, msg) {
    const L = ordered().map(x => x.id), i = L.indexOf(r.id), nx = L[i + 1] || L[i - 1] || '', os = step(r), ns = n ? step(n) : 0, row = q(`.rw-it[data-id="${CSS.escape(r.id)}"]`), stay = n && os === ns;
    const bump = (o, k, by) => { if (r.inn) o.in = Math.max(0, (o.in || 0) + by); if (r.out) o.out = Math.max(0, (o.out || 0) + by); };
    const go = () => {
      const inRows = (W.rows || []).some(x => x.id === r.id);
      if (!stay) { if (os === 3) bump(W.done, 0, -1); if (ns === 3) bump(W.done, 0, 1); if (os === 5) bump(W.cancelled, 0, -1); if (ns === 5) bump(W.cancelled, 0, 1); if (os === 3 || ns === 3 || os === 5 || ns === 5) W.dl = {}; }
      if (!n || ns === 3 || ns === 5) W.rows = (W.rows || []).filter(x => x.id !== r.id); else if (inRows) W.rows = W.rows.map(x => x.id === r.id ? n : x); else W.rows = (W.rows || []).concat([n]);
      if (W.find && W.find.rows) W.find.rows = n ? W.find.rows.map(x => x.id === r.id ? n : x) : W.find.rows.filter(x => x.id !== r.id);
      Object.keys(W.dl).forEach(k => { if (n) W.dl[k].rows = W.dl[k].rows.map(x => x.id === r.id ? n : x); });
      delete W.full[r.id];
      if (!stay && !W.kw) { W.one = null; W.sel = mob() ? '' : nx; if (!cnt(W.way, W.st) && W.st !== 3) { W.st = first(); if (W.st === 3) { goto(3); if (msg) say(msg); return; } if (!mob()) W.sel = (ordered()[0] || {}).id || ''; } } else if (W.one && W.one.id === r.id) W.one = n;
      draw(stay || !!W.kw); if (msg) say(msg);
    };
    if (row && !stay && !W.kw && !RM() && row.offsetParent) { row.classList.add('out'); setTimeout(go, 280); } else go();
  }
  /** หลังทำรายการด้วยหน้าต่างเดิม (บันทึกผล แก้ไข ยกเลิก ลบ): อ่านใบนั้นใหม่ใบเดียว */
  async function sync(id, msg, quiet) {
    const r = byId(id) || (W.rows || []).find(x => x.id === id), n = await loadOne(id); if (n === undefined) { if (!quiet) { const x = await load(true); if (ok(x)) draw(true); } return; }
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
  const ST = { sent: 1, draft: 1, accepted: 2, in_progress: 2, completed: 3, returned: 4, cancelled: 3 };
  window.loadReferralWorkspace = async function (role) {
    if (W.off) return O.loadReferralWorkspace(role); state.workspaceRole = role || state.workspaceRole || 'received';
    const w = W.ask; W.ask = null; const fresh = W.rows && Date.now() - W.at < 60000;
    if (W.rows) { if (w) { W.way = all() ? 'in' : w.way; W.kind = w.kind || 'done'; await goto(w.st && (w.st === 3 || cnt(W.way, w.st)) ? w.st : first()); } else draw(true); if (fresh) return; const r = await load(true); if (ok(r)) { if (W.st === 3) await loadDone(); if (W.sel && !byId(W.sel)) pick(); draw(true); } return; }
    draw(); const res = await load();
    if (W.off) { page().classList.remove('rw-on'); page().innerHTML = ''; return O.loadReferralWorkspace(role); }
    if (!ok(res)) { const el = q('.rw-rows'); if (el) el.innerHTML = none(res.message || 'โหลดไม่สำเร็จ', '<button type="button" class="rw-b" onclick="RW.retry()">ลองใหม่</button>'); return; }
    W.way = all() ? 'in' : w ? w.way : (open('in') || !open('out')) ? 'in' : 'out'; W.kind = w && w.kind || 'done'; const s = w && w.st && (w.st === 3 || cnt(W.way, w.st)) ? w.st : first();
    if (W.sel && byId(W.sel)) { W.st = step(byId(W.sel)); draw(); return; } await goto(s);
  };
  W.retry = () => loadReferralWorkspace(state.workspaceRole);
  window.searchReferralWorkspace = async function (force) {
    if (W.off) return O.searchReferralWorkspace(force); const id = W.hint; W.hint = ''; const m = W.msg; W.msg = '';
    if (id && W.rows) return sync(id, m); const r = await load(true); if (ok(r)) { if (W.st === 3) await loadDone(); if (W.sel && !byId(W.sel)) pick(); draw(true); }
  };
  window.openWorkspaceFiltered = function (role, status) { state.workspaceRole = role || 'received'; state.workspaceStatus = status || 'active'; W.ask = { way: role === 'sent' ? 'out' : 'in', st: ST[status] || 0, kind: status === 'cancelled' ? 'cancelled' : 'done' }; setPage('workspace'); };
  window.refcPrefetchWorkspace_ = function () { if (W.off) O.refcPrefetchWorkspace_(); };
  /* ข้อความแจ้งของหน้าเดิม: หน้างานส่งต่อใช้แถบสั้นด้านล่าง ไม่ดันหน้าจอ */
  window.alertBox = function (msg, type) { if (onWork() && msg) { if (type === 'err') say(msg, 1); else if (type === 'ok') { if (W.hint) W.msg = W.as || msg; else say(msg); } return; } O.alertBox(msg, type); };
  const hinted = (fn, i) => { const o = O[fn]; window[fn] = async function () { W.hint = arguments[i]; return o.apply(this, arguments); }; };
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
    W.way = r.inn ? 'in' : 'out'; W.kind = s === 5 ? 'cancelled' : 'done'; W.kw = ''; W.st = s === 5 ? 3 : s; W.sel = r.id; W.one = r; W.cid = ''; W.hist = '';
    if (!W.rows) W.at = 0;
    state.currentPage = 'workspace'; document.querySelectorAll('#content > section').forEach(x => x.classList.toggle('hide', x.id !== 'page-workspace')); document.querySelectorAll('#sideMenu button').forEach(b => b.classList.toggle('active', b.dataset.page === 'workspace')); refcSaveResumeView_();
    if (!W.rows || Date.now() - W.at > 60000) { draw(); await load(true); } else if ((W.rows.some(x => x.id === r.id))) swap(r); if (W.st === 3 && !W.dl[dlKey()]) loadDone().then(list); W.sel = r.id; W.one = r; draw(); if (!mob()) window.scrollTo(0, 0); return true;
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
  window.renderCreateSuccess_ = function () { state.createRequestId = ''; W.nav = false; O.renderCreate(); W.at = 0; };

  /* ---------- มือถือ: แถบบน แถบรอง ปุ่มหลัก เมนูล่าง ---------- */
  const TT = { dashboard: 'ภาพรวม', create: 'ส่งต่อรายใหม่', diaper: 'งานประเมินผ้าอ้อม', batches: 'ชุดงานส่งต่อ', history: 'ประวัติ', reports: 'รายงาน', workspace: 'งานส่งต่อ' };
  function bars() {
    if (!mob()) return; const p = state.currentPage || 'workspace', legacy = W.more || p !== 'workspace' || W.off, box = $('content'); box.classList.toggle('m-legacy', legacy);
    if (W.more) MK.page({ key: 'more', title: 'เพิ่มเติม', back: () => setPage('workspace') });
    else if (legacy) MK.page({ key: p, title: TT[p] || 'ระบบส่งต่อกลาง', back: () => setPage('workspace'), backLabel: 'กลับไปงานส่งต่อ' });
    else {
      const r = byId(W.sel); if (r) { const a = main(r)[1]; MK.page({ key: 'one:' + r.id, title: r.sn || 'ใบส่งต่อ', back: closeOne, backLabel: 'กลับไปรายการ', act: a ? { note: a.note, btn: a.btn, go: () => act(a.a, document.querySelector('.m-act .m-pri')) } : null }); }
      else MK.page({ key: 'ws', title: 'งานส่งต่อ', right: [{ ic: 'sync', label: 'โหลดข้อมูลล่าสุด', go: () => W.refresh() }], sub: W.me && ways().length > 1 ? MK.strip(ways().map(([k, l]) => [k, l + ' ' + open(k)]), W.way, 'RW.setWay', 'ทิศทางงาน') : '' });
    }
    const k = W.more ? 'more' : TT[p] && ['workspace', 'create', 'history'].indexOf(p) >= 0 ? p : 'more', n = W.rows ? mine('in').filter(r => step(r) === 1).length : 0;
    MK.nav([{ k: 'workspace', t: 'งานส่งต่อ', ic: 'doc', n: n || '', go: () => { W.sel = ''; W.one = null; setPage('workspace'); } }, { k: 'create', t: 'ส่งต่อรายใหม่', plus: 1, go: () => setPage('create') }, { k: 'history', t: 'ประวัติ', ic: 'search', go: () => setPage('history') }, { k: 'more', t: 'เพิ่มเติม', ic: 'more', go: () => more(true) }], k, W.more ? true : k !== 'more' && !(k === 'workspace' && W.sel));
  }
  function more(on) {
    const p = $('page-more'); if (!on) { W.more = false; if (p) p.classList.add('hide'); return; }
    W.more = true; document.querySelectorAll('#content > section').forEach(x => x.classList.add('hide'));
    const L = [['diaper', 'งานประเมินผ้าอ้อม', W.batch ? 'ค้าง ' + W.batch + ' งาน' : 'ใบประเมินของชุมชน', 'home', 'p'], ['batches', 'ชุดงานส่งต่อ', 'ใบส่งต่อที่ส่งเป็นชุด', 'box', 'b'], ['dashboard', 'ภาพรวม', 'จำนวนใบส่งต่อของปีงบ', 'chart', 'g'], ['reports', 'รายงาน', 'สรุปตามช่วงวันที่', 'clip', 'y']].filter(r => !(r[0] === 'dashboard' && window.PHC37_OFF && PHC37_OFF()));
    let s = p; if (!s) { s = document.createElement('section'); s.id = 'page-more'; s.setAttribute('data-fx', 'off'); $('content').appendChild(s); s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) setPage(b.dataset.p); else goGateway(); }); }
    s.className = 'm-bd'; s.innerHTML = `<p class="m-who">${esc((state.user || {}).fullName || '')}${(state.user || {}).workGroup ? ' · ' + esc(state.user.workGroup) : ''}</p>` + L.map(r => `<button type="button" class="m-it" data-p="${r[0]}"><span class="m-sq m-c-${r[4]}">${MK.icon(r[3], 24)}</span><span class="g1"><b>${r[1]}</b><span class="m-mu">${esc(r[2])}</span></span></button>`).join('') + `<button type="button" class="m-it"><span class="m-sq m-c-w">${MK.icon('back', 24)}</span><span class="g1"><b>กลับหน้าหลัก</b><span class="m-mu">ออกจากระบบส่งต่อกลาง</span></span></button>`;
    bars();
  }
  if (window.MK) { MK.apply(); MK.onChange = () => { $('content').classList.remove('m-legacy'); if (W.more && !MK.on) { setPage(state.currentPage || 'workspace'); return; } if (state.currentPage === 'workspace' && !W.off) { if (!MK.on && !W.sel) pick(); draw(true); } else bars(); }; }
  window.addEventListener('resize', fit);
  document.addEventListener('visibilitychange', async () => { if (document.hidden || !onWork() || !W.rows || W.lock || W.kw || Date.now() - W.at < 300000 || $('modalHost').innerHTML || $('actionModalHost').innerHTML) return; const r = await load(true); if (ok(r) && onWork()) { if (W.st === 3) await loadDone(); if (W.sel && !byId(W.sel)) pick(); draw(true); } });
  window.REFW_READY = 'REF-W 1.0.0';
})();
