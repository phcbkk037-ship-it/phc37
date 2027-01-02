/* PHC37 MKIT 1.5.0 (PWA 2.83.0 · 31/12/2569 · 1.5 ไอคอนเมนูในทุกระบบใช้ชุดเดียวกับหน้าหลัก (icons.js) ทั้งคอมและมือถือ · 1.4 แถบหัวข้อค้างใต้แถบบน · แถบไม่หายตอนโหลด · ช่องกรอกพ้นแป้นพิมพ์ทุกหน้าและทุกแผ่น · ปุ่มบันทึกปุ่มเดียวของหน้าตั้งค่านิ่งด้านล่าง · 1.3 MK.app() แปลงหน้าเดิมทั้งระบบให้อยู่ในโครงนี้เอง · 1.2 เพิ่มแบบกลางของหน้ารายชื่อ ตัวกรอง ฟอร์ม และตาราง→การ์ด ใช้เมื่อระบบเรียกเท่านั้น) — ชุดกลางหน้าจอมือถือ "แบบนิ่ง" ใช้ร่วมทุกระบบ (คู่กับ mkit.css)
   โครง 4 ส่วนตายตัว: แถบบน · แถบรอง · ปุ่มหลัก · เมนูล่าง — เลื่อนเฉพาะ #content · แถบไม่ถูกวาดใหม่ตอนเปลี่ยนหน้า
   แถบบนใช้แถบเดียวกับ PHC37 (window.parent.PHC37.childBar) · เปิดหน้านี้เดี่ยว ๆ จะวาดแถบบนเอง
   มือถือ = หน้าต่างแอปกว้างไม่เกิน 860px หรือเครื่องจอสัมผัสขนาดมือถือ (หมุนแนวนอนยังเป็นแบบมือถือ) · คอมพิวเตอร์ไม่ถูกแตะ
   ไม่เรียกข้อมูลจากเซิร์ฟเวอร์ · ภาพจากกล้องอ่านในเครื่องเท่านั้น ไม่เก็บ ไม่ส่งออก */
(function () {
  'use strict';
  if (window.MK) return;
  var root = document.documentElement, NAV = null;
  var RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function width() { try { if (window.parent !== window) return window.parent.innerWidth; } catch (e) {} return window.innerWidth; }
  function detect() {
    var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    return width() <= 860 || (coarse && Math.min(screen.width, screen.height) <= 600);
  }
  var I = {
    back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7', x: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-3.500-3.500',
    home: 'M3 10.500 12 3l9 7.500V21h-6v-6H9v6H3z', doc: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7', check: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 14l2 2 4-4', more: 'M4 7h16M4 12h16M4 17h16', out: 'M12 15V4M8 8l4-4 4 4M4 14v6h16v-6',
    box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8', chart: 'M4 4v16h16M8 16v-4M13 16V8M18 16v-6', pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', gear: 'M5 7h14M5 12h14M5 17h14M9 5v4M15 10v4M8 15v4',
    clip: 'M8 12V7a4 4 0 0 1 8 0v9a6 6 0 0 1-12 0V8M12 8v8', broom: 'M10 3h4v4l3 3v11H7V10l3-3zM7 14h10', med: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', qr: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM14 14h2v2',
    tool: 'M14 7a4 4 0 0 0 5 5l-8 8a2.800 2.800 0 0 1-4-4l8-8a4 4 0 0 1 4-5l-2 3 2 2 3-2', phone: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2', sync: 'M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4',
    pc: 'M3 4h18v12H3zM9 20h6M12 16v4', warn: 'M12 4 2.500 20h19zM12 10v4M12 17h.01', print: 'M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z',
    filter: 'M4 6h16M7 12h10M10 18h4', pulse: 'M3 12h4l3-7 4 14 3-7h4', send: 'M4 12 20 4l-5 16-4-7zM11 13l9-9', pin: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11M12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4', pill: 'M9 4h6a5 5 0 0 1 0 0M5 13l8-8a4.200 4.200 0 0 1 6 6l-8 8a4.200 4.200 0 0 1-6-6M9 9l6 6', drop: 'M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12', bug: 'M8 9h8v7a4 4 0 0 1-8 0zM9 9a3 3 0 0 1 6 0M4 12h4M16 12h4M5 19l3-2M19 19l-3-2M5 6l3 2M19 6l-3 2', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.500-6 8-6s8 2 8 6', flag: 'M6 21V4h11l-2 4 2 4H6', cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', dots: 'M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M19 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2', prev: 'M15 5l-7 7 7 7', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6'
  };
  function icon(k, s, w) { return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + (I[k] || k) + '"/></svg>'; }
  /** แถบตัวกรอง: items = [[ค่า, ข้อความ]] · fn = ชื่อฟังก์ชันที่รับค่า */
  function strip(items, cur, fn, label) {
    return '<div class="m-strip" role="group" aria-label="' + esc(label || 'ตัวกรอง') + '">' + items.map(function (x) {
      return '<button type="button" class="' + (String(cur) === String(x[0]) ? 'on' : '') + '" aria-pressed="' + (String(cur) === String(x[0])) + '" data-v="' + esc(x[0]) + '" onclick="' + fn + '(this.dataset.v)">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }
  function bar(n, done) { var h = '<div class="m-bar" aria-hidden="true" style="grid-template-columns:repeat(' + n + ',minmax(0,1fr))">'; for (var i = 0; i < n; i++) h += '<i class="' + (i < done ? 'on' : '') + '"></i>'; return h + '</div>'; }
  function none(ic, t) { return '<div class="m-none">' + icon(ic, 54, 1.4) + esc(t) + '</div>'; }
  /* ---------- 1.1 โครงหน้าแบบนิ่ง ---------- */
  var SH = null, CUR = '', SC = {}, WANT = null, WAT = 0, SPEC = null, SUBH = null, TABH = null, LP = null, MDIRTY = false, ITEMS = [], SIG = '';
  function mk(tag, cls) { var e = document.createElement(tag); e.className = cls; e.setAttribute('data-fx', 'off'); return e; }
  function shell() {
    if (SH) return SH;
    var box = document.getElementById(AP && AP.boxId || 'content'), main = box.parentNode; SH = { box: box, top: mk('header', 'm-top'), tabs: mk('div', 'm-subbar m-tabbar'), sub: mk('div', 'm-subbar'), act: mk('div', 'm-act') };
    SH.act.innerHTML = '<p role="status"></p><button type="button" class="m-pri"></button>';
    SH.top.hidden = SH.tabs.hidden = SH.sub.hidden = SH.act.hidden = true;
    main.insertBefore(SH.top, box); main.insertBefore(SH.tabs, box); main.insertBefore(SH.sub, box);
    SH.tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.dataset.i == null) return; if (LP) { var x = tabBtns(LP)[Number(b.dataset.i)]; if (x) x.click(); SH.box.scrollTop = 0; } else tabGo(Number(b.dataset.i)); }); main.insertBefore(SH.act, box.nextSibling);
    SH.top.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'b') goBack(); else run(SPEC.right[Number(b.dataset.a)].go); });
    SH.act.lastChild.addEventListener('click', function () { if (SPEC && SPEC.act && !this.disabled) run(SPEC.act.go); });
    /* ข้อมูลมาทีหลัง (โครงกระดูก → ของจริง): คืนตำแหน่งที่เลื่อนค้างไว้ของหน้านั้น · ผู้ใช้เลื่อนเองแล้วเลิกคืน */
    new MutationObserver(function () { if (WANT != null) back2(); }).observe(box, { childList: true, subtree: true });
    var mr = document.getElementById('modalRoot');   // แผ่นที่กรอกค้างอยู่ (กดเมนูล่างแล้วถามก่อน)
    if (mr) { mr.addEventListener('input', function (e) { if (e.isTrusted) MDIRTY = true; }); new MutationObserver(function (l) { if (l.some(function (x) { return x.target === mr; })) MDIRTY = false; }).observe(mr, { childList: true }); }
    ['touchstart', 'wheel', 'pointerdown'].forEach(function (n) { box.addEventListener(n, function () { WANT = null; }, { passive: true }); });
    return SH;
  }
  function back2() { if (Date.now() > WAT) { WANT = null; return; } SH.box.scrollTop = WANT; if (WANT > 0 && !AP && Math.abs(SH.box.scrollTop - WANT) < 2) WANT = null; }
  /** เรียกคำสั่งแบบเดียวกับ onclick ในหน้า (ไม่ใช้ eval) */
  function run(cmd) { if (typeof cmd === 'function') { cmd(); return; } var b = document.createElement('button'); b.setAttribute('onclick', cmd); b.click(); }
  /** ออกจากหน้าที่กรอกค้าง: MK.guard คืน Promise<true> = ออกได้ · คืนค่าว่าง = ไม่มีอะไรค้าง */
  function leave(next) { var p = MK.guard ? MK.guard() : null; if (!p && MDIRTY && document.querySelector('#modalRoot .modal-wrap')) p = ask(); if (!p) { next(); return; } p.then(function (ok) { if (ok) { MDIRTY = false; next(); } }); }
  function ask(what) { var t = document.getElementById('toasts'); if (t) t.innerHTML = ''; return Promise.resolve(window.confirmBox('ยังไม่ได้บันทึก', '<p>' + esc(what || 'ข้อมูลที่กรอกไว้') + 'จะหายไปถ้าออกตอนนี้</p>', 'ออกโดยไม่บันทึก', true)).then(function (r) { return r === true || !!(r && r.ok); }); }
  function goBack() {
    if (AP && AP.esc && AP.esc()) return;
    var d = document.querySelector('.m-dn'), c = document.querySelector('.m-sc'), m = document.querySelectorAll('.modal-wrap');
    if (d) { d.querySelector('button').click(); return; }
    if (c) { c.querySelector('[data-a=x]').click(); return; }
    if (m.length) { var x = m[m.length - 1].querySelector('[data-a="0"]'); if (x) x.click(); else if (window.closeModal) window.closeModal(); return; }
    if (SPEC && SPEC.back) { if (SPEC.ask === false) run(SPEC.back); else leave(function () { run(SPEC.back); }); }
  }
  function host() { try { return window.parent !== window && window.parent.PHC37 && window.parent.PHC37.childBar ? window.parent.PHC37 : null; } catch (e) { return null; } }
  function drawTop() {
    var h = host(), t = SH.top, o = MK.on ? SPEC : null;
    if (h) {
      var r = h.childBar(window, o && { title: o.title, dash: o.key === 'dashboard', back: o.back ? goBack : null, backLabel: o.backLabel || 'กลับ', right: (o.right || []).map(function (x) { return { svg: icon(x.ic, 23), label: x.label, on: !!x.on, fn: function () { run(x.go); } }; }) });
      if (r) { t.hidden = true; root.style.setProperty('--sab', (r.sab || 0) + 'px'); return; }
    }
    root.style.setProperty('--sab', 'env(safe-area-inset-bottom,0px)');
    t.hidden = !o; if (!o) return;
    t.innerHTML = (o.back ? '<button type="button" data-a="b" aria-label="' + esc(o.backLabel || 'กลับ') + '">' + icon('back', 24, 2.2) + '</button>' : '') + '<h1>' + esc(o.title) + '</h1>' +
      (o.right || []).map(function (x, i) { return '<button type="button" data-a="' + i + '" class="' + (x.on ? 'on' : '') + '" aria-label="' + esc(x.label) + '">' + icon(x.ic, 23) + '</button>'; }).join('');
  }
  /** ตั้งแถบของหน้า · o = {key:'ชื่อหน้า (จำตำแหน่งเลื่อน)', title, back:'คำสั่ง', backLabel, ask:false, right:[{ic,label,go,on}], sub:html, act:{note, btn, go, off, id}}
      เรียกก่อนเปลี่ยนเนื้อหา: หน้าเดิม = อยู่ที่เดิม · หน้าอื่น = กลับไปตำแหน่งที่เลื่อนค้างไว้ */
  function page(o) {
    var s = shell(), b = s.box, was = SPEC; SPEC = o;
    if (o.key !== CUR) { if (CUR) SC[CUR] = AP && CLK && CLK.k === CUR ? CLK.y : b.scrollTop; CUR = o.key; WANT = SC[CUR] || 0; WAT = Date.now() + 5000; if (!WANT) b.scrollTop = 0; }
    drawTop();
    var h = o.sub || ''; if (h !== SUBH) { var st = s.sub.querySelector('.m-strip'), x = st && was && was.key === o.key ? st.scrollLeft : 0; SUBH = h; s.sub.innerHTML = h; seen(x); }
    s.sub.hidden = !h; act(o.act);
    if (AP && !AP.light) return;   /* ระบบที่วาดแถบเอง: o.tabs = html ของแถวบนสุด (หัวข้อ / ขั้นที่) · o.pin = แท็บจริงในหน้า */
    var pin = o.pin && o.pin.isConnected ? o.pin : null, t = pin ? '' : o.tabs || ''; LP = pin;
    if (pin) { TABH = null; tabDraw(s.tabs, pin, o.key, function () { if (LP === pin && MK.on) tabDraw(s.tabs, pin, o.key); }); return; }
    if (t !== TABH) { var ts = s.tabs.querySelector('.m-strip'), y = ts && was && was.key === o.key ? ts.scrollLeft : 0; TABH = t; s.tabs.innerHTML = t; delete s.tabs.dataset.pg; seen(y, s.tabs); } s.tabs.inert = false; s.tabs.hidden = !t;
  }
  function act(a) {
    var s = shell(), p = s.act.firstChild, b = s.act.lastChild; if (SPEC) SPEC.act = a || null; s.act.hidden = !a; root.classList.toggle('mk-act', !!a); if (!a) return;
    if (p.textContent !== a.note) p.textContent = a.note || ''; if (a.busy) return; b.disabled = false; b.removeAttribute('aria-busy'); delete b.dataset.busy; delete b.dataset.t; if (b.textContent !== a.btn) b.textContent = a.btn;
    b.id = a.id || ''; b.classList.toggle('off', !!a.off); 
  }
  /** เปลี่ยนเฉพาะข้อความข้างปุ่มหลัก (เช่น ผลรวมที่คำนวณสด) */
  function note(t) { if (!SPEC || !SPEC.act) return; SPEC.act.note = t; var p = shell().act.firstChild; if (p.textContent !== t) p.textContent = t || ''; }
  /** วาดเนื้อหา โดยไม่ให้ตำแหน่งเลื่อนกระโดด */
  function put(html) { var b = shell().box, y = b.scrollTop; if (WANT == null && y > 0) { WANT = y; WAT = Date.now() + 5000; } b.innerHTML = html; rowPics(b); if (WANT != null) back2(); }
  function forget(k) { Object.keys(SC).forEach(function (x) { if (x === k || x.indexOf(k + ':') === 0) delete SC[x]; }); if (CUR === k || CUR.indexOf(k + ':') === 0) CUR = ''; }
  /** ตัวกรองที่เลือกอยู่ต้องมองเห็น (เลื่อนเฉพาะแถบ) */
  function seen(x, h) { var el = SH && (h || SH.sub).querySelector('.m-strip'); if (!el) return; if (x) el.scrollLeft = x; var b = el.querySelector('.on'); if (!b) return; var l = b.offsetLeft - el.offsetLeft, r = l + b.offsetWidth; if (l < el.scrollLeft || r > el.scrollLeft + el.clientWidth - 44) el.scrollLeft = Math.max(0, l - (el.clientWidth - b.offsetWidth) / 2); }
  function steps(n, t) { var h = '<span>ขั้นที่ ' + n + ' จาก ' + t + '</span><span class="m-sg" aria-hidden="true">'; for (var i = 1; i <= t; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return h + '</span>'; }
  /** เมนูล่าง: items = [{k, t, ic, n, go:'คำสั่ง', plus:1}] · cur = ช่องที่เลือก · here = อยู่ที่หน้านั้นจริง (กดซ้ำ = กลับขึ้นบน) */
  function nav(items, cur, here) {
    if (!NAV) {
      NAV = mk('nav', 'm-nav'); NAV.setAttribute('aria-label', 'เมนูหลัก'); document.body.appendChild(NAV);
      NAV.addEventListener('click', function (e) {
        var b = e.target.closest('button'), it = b && ITEMS[Number(b.dataset.i)]; if (!it) return;
        var open = document.querySelector('#modalRoot .modal-wrap');
        if (it.here && !open) { SH.box.scrollTop = 0; return; }
        leave(function () { if (it.here) window.closeModal(); else run(it.go); });
      });
    }
    var sig = JSON.stringify(items.map(function (x) { return [x.k, x.t, x.ic, x.plus]; }));
    if (sig !== SIG) { SIG = sig; NAV.innerHTML = items.map(function (x, i) { return '<button type="button" data-i="' + i + '" data-k="' + esc(x.k) + '"' + (x.plus ? ' aria-label="' + esc(x.t) + '"><span class="pl">' + icon('plus', 26, 2.6) + '</span>' : '>' + icon(x.ic, 23) + '<span>' + esc(x.t) + '</span>') + '<em hidden></em></button>'; }).join(''); }
    ITEMS = items;
    items.forEach(function (x, i) {
      var b = NAV.children[i], on = x.k === cur, m = b.lastChild, n = x.n ? String(x.n) : ''; x.here = on && here !== false;
      b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      m.hidden = !n; if (m.textContent !== n) m.textContent = n;
    });
  }
  function buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
  function confetti(cv) {
    if (RM.matches) return;
    var g = cv.getContext('2d'), w = cv.width = cv.offsetWidth || 390, h = cv.height = cv.offsetHeight || 800, C = ['#FFD98A', '#FF8A6B', '#FFFFFF', '#A9F2D6'], A = [], n = 0;
    for (var i = 0; i < 70; i++) { var a = Math.random() * 6.28, v = 3 + Math.random() * 8; A.push([w / 2, h * .36, Math.cos(a) * v, Math.sin(a) * v - 4, 4 + Math.random() * 6, C[i % 4], Math.random() * 6]); }
    (function f() {
      if (!cv.isConnected) return; g.clearRect(0, 0, w, h); if (++n > 170) return;
      if (n > 18) A.forEach(function (p) { p[0] += p[2]; p[1] += p[3]; p[2] *= .985; p[3] += .17; p[6] += .12; g.save(); g.globalAlpha = Math.max(0, 1 - n / 170); g.translate(p[0], p[1]); g.rotate(p[6]); g.fillStyle = p[5]; g.fillRect(-p[4] / 2, -p[4] / 3, p[4], p[4] * .66); g.restore(); });
      requestAnimationFrame(f);
    })();
  }
  /** หน้าสำเร็จเต็มจอ (เรียกหลังเซิร์ฟเวอร์ตอบว่าบันทึกแล้วเท่านั้น) o = {title, no, sub, sig:true|dataUrl, btn, go:fn, alt, altGo:fn} */
  function done(o) {
    var d = document.createElement('div'); d.className = 'm-dn'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', o.title);
    var sig = !o.sig ? '' : '<div class="sig m-en" style="--i:9">' + (typeof o.sig === 'string' ? '<img src="' + esc(o.sig) + '" alt="ลายเซ็นของคุณ">' : '<svg width="170" height="26" viewBox="0 0 170 26" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path class="m-sg" d="M6 18c40-14 70 12 158-8"/></svg>') + '<span style="font-size:15.5px;color:#4A403B">ลงลายเซ็นของคุณแล้ว</span></div>';
    d.innerHTML = '<canvas aria-hidden="true"></canvas><span class="m-rg"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="m-ck" d="M5 12.500l4.500 4.500L19 7"/></svg></span>' +
      '<h2 class="m-en" style="--i:6">' + esc(o.title) + '</h2>' + (o.no ? '<p class="no m-en" style="--i:7">' + esc(o.no) + '</p>' : '') + (o.sub ? '<p class="su m-en" style="--i:8">' + esc(o.sub) + '</p>' : '') + sig +
      '<button type="button" class="m-en" style="--i:10" data-a="1">' + esc(o.btn || 'ตกลง') + '</button>' + (o.alt ? '<button type="button" class="al m-en" style="--i:11" data-a="2">' + esc(o.alt) + '</button>' : '');
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; d.remove(); if (b.dataset.a === '2') { if (o.altGo) o.altGo(); } else if (o.go) o.go(); });
    confetti(d.querySelector('canvas')); buzz([30, 50, 30]);
    try { d.querySelector('button').focus({ preventScroll: true }); } catch (e) {}
  }
  /* ---------- 1.2 แบบกลาง: รายชื่อ · ตัวกรอง · ตาราง→การ์ด ---------- */
  /** แถบค้นหา + ปุ่มตัวกรอง (ใส่ใน sub ของ MK.page) · fn(คำค้น) · go = เปิดแผ่นตัวกรอง · ข้อความในช่องตั้งด้วย MK.findSet */
  function find(ph, fn, go) {
    return '<label class="m-find">' + icon('search', 20, 2.1) + '<input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" oninput="' + fn + '(this.value);this.nextSibling.hidden=!this.value" onkeydown="if(event.key===\'Enter\'){MK.enter&&MK.enter();this.blur()}"><button type="button" class="m-cx" aria-label="ล้างคำค้น" hidden onclick="var i=this.previousSibling;i.value=\'\';this.hidden=true;' + fn + '(\'\');i.focus()">' + icon('x', 18, 2.3) + '</button></label>' +
      (go ? '<button type="button" class="m-fb" aria-label="ตัวกรอง" onclick="' + go + '">' + icon('filter', 23, 2.2) + '<em hidden></em></button>' : '');
  }
  function findSet(v, n) {
    var i = SH && SH.sub.querySelector('.m-find input'), f = SH && SH.sub.querySelector('.m-fb'); if (i && document.activeElement !== i && i.value !== (v || '')) i.value = v || ''; if (i) i.nextSibling.hidden = !i.value;
    if (f) { f.classList.toggle('on', !!n); f.lastChild.hidden = !n; f.lastChild.textContent = n || ''; f.setAttribute('aria-label', 'ตัวกรอง' + (n ? ' เลือกไว้ ' + n + ' อย่าง' : '')); }
  }
  /** แผ่นตัวกรอง · defs = [{k, l, o:[[ค่า,ข้อความ]], sel:1 (dropdown), def:'ค่าเริ่มต้น'}] · count(vals) → จำนวน · done(vals) */
  function filters(title, defs, vals, count, done, unit) {
    var v = {}; defs.forEach(function (d) { v[d.k] = vals[d.k] == null ? '' : String(vals[d.k]); });
    function body() {
      return defs.map(function (d) {
        return '<div class="m-fg"><span class="m-lb" id="mf_' + d.k + '">' + esc(d.l) + '</span>' + (d.sel ? '<select class="m-fi" aria-labelledby="mf_' + d.k + '" data-k="' + d.k + '">' + d.o.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (v[d.k] === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'
          : '<div class="m-chs" role="group" aria-labelledby="mf_' + d.k + '">' + d.o.map(function (o) { var on = v[d.k] === String(o[0]); return '<button type="button" class="m-ch' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-k="' + d.k + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>') + '</div>';
      }).join('');
    }
    window.openModal(title, '<div id="mFilt">' + body() + '</div>', '<button type="button" class="m-sec" id="mFiltX">ล้างตัวกรอง</button><button type="button" class="m-pri" id="mFiltGo"></button>', 'sm');
    var root = document.getElementById('mFilt'), go = document.getElementById('mFiltGo');
    function n() { if (count) { var c = count(v); go.textContent = 'ดู ' + c + ' ' + (unit || 'คน'); } else go.textContent = 'แสดงผล'; }
    root.addEventListener('click', function (e) { var b = e.target.closest('.m-ch'); if (!b) return; v[b.dataset.k] = b.dataset.v; Array.prototype.forEach.call(b.parentNode.children, function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); n(); });
    root.addEventListener('change', function (e) { if (e.target.dataset.k) { v[e.target.dataset.k] = e.target.value; n(); } });
    document.getElementById('mFiltX').addEventListener('click', function () { defs.forEach(function (d) { v[d.k] = d.def == null ? '' : String(d.def); }); root.innerHTML = body(); n(); });
    go.addEventListener('click', function () { window.closeModal(); done(v); }); n();
  }
  /** จำนวนตัวกรองที่ไม่ใช่ค่าเริ่มต้น */
  function filtN(defs, vals) { return defs.filter(function (d) { return String(vals[d.k] == null ? '' : vals[d.k]) !== String(d.def == null ? '' : d.def); }).length; }
  /** รายการยาว: วาดทีละ 30 · เลื่อนใกล้ท้ายแล้วต่อเอง · กลับมาหน้าเดิมเห็นเท่าเดิม (จำตามชื่อ key) */
  var SHOWN = {}, IO = null;
  function list(host, rows, card, key, empty) {
    if (IO) { IO.disconnect(); IO = null; }
    if (!rows.length) { host.innerHTML = none('search', empty || 'ไม่พบรายชื่อ'); return; }
    var n = Math.min(rows.length, Math.max(30, (key && SHOWN[key]) || 0));
    host.innerHTML = '<div class="m-list">' + rows.slice(0, n).map(card).join('') + '</div><div class="m-mr"></div>';
    var L = host.firstChild, M = host.lastChild;
    function foot() { M.innerHTML = n < rows.length ? '<button type="button" class="m-sec">ดูเพิ่ม (เหลือ ' + (rows.length - n) + ')</button>' : (rows.length > 8 ? 'ครบ ' + rows.length + ' รายการแล้ว' : ''); if (n < rows.length) M.firstChild.onclick = add; }
    function add() { var t = n; n = Math.min(rows.length, n + 30); if (key) SHOWN[key] = n; L.insertAdjacentHTML('beforeend', rows.slice(t, n).map(card).join('')); foot(); if (n >= rows.length && IO) { IO.disconnect(); IO = null; } }
    foot(); if (n < rows.length && window.IntersectionObserver) { IO = new IntersectionObserver(function (e) { if (e[0].isIntersecting && L.isConnected) add(); }, { root: shell().box, rootMargin: '500px' }); IO.observe(M); }
  }
  function listReset(key) { delete SHOWN[key]; }
  function tel(p) { var m = String(p || '').replace(/\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}[:.]\d{2}(?!\d)/g, '|').replace(/[^0-9 \-]/g, '|').replace(/(\d)[ \-](?=\d)/g, '$1').match(/(^|\D)(0[2-9]\d{7,8})(?!\d)/); return m ? m[2] : ''; }   // วันที่ + เวลา ไม่ใช่เบอร์
  /** การ์ดบุคคล o = {t:'ชื่อ', tags:html, l:['บรรทัด'], red:'ข้อความแดงต่อท้ายบรรทัดสุดท้าย', warn:'บรรทัดเตือน (1 บรรทัด)', tel:'เบอร์', go:'คำสั่ง', btn:html} */
  function card(o) {
    var p = tel(o.tel);
    return '<div class="m-cd" role="button" tabindex="0" onclick="' + esc(o.go) + '"><div class="m-cb"><b>' + esc(o.t) + '</b>' + (o.tags ? '<div class="m-tags">' + o.tags + '</div>' : '') + (o.l || []).filter(Boolean).map(function (x, i, l) { return '<p>' + esc(x) + (o.red && i === l.length - 1 ? '<span class="w"> · ' + esc(o.red) + '</span>' : '') + '</p>'; }).join('') + (o.warn ? '<p class="w one">' + esc(o.warn) + '</p>' : '') + (o.btn || '') + '</div>' +
      (p ? '<a class="m-call" href="tel:' + p + '" onclick="event.stopPropagation()" aria-label="โทร ' + esc(o.t) + '">' + icon('phone', 22) + '</a>' : '') + '</div>';
  }
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('m-cd')) { e.preventDefault(); e.target.click(); } });
  function tag(t, c) { return '<span class="m-tag m-c-' + (c || 'w') + '">' + esc(t) + '</span>'; }
  /** แถวในแผ่น "เพิ่มเติม" · it = [[ข้อความ, คำสั่ง, ไอคอน, เลขเตือน, อันตราย]] */
  function menu(title, it) { window.openModal(title, it.filter(Boolean).map(function (x) { return '<button type="button" class="m-it' + (x[4] ? ' bad' : '') + '" style="min-height:58px" onclick="' + esc(x[1]) + '">' + icon(x[2] || 'next', 22) + '<b class="m-g1">' + esc(x[0]) + '</b>' + (x[3] ? tag(x[3], 'r') : '') + icon('next', 18) + '</button>'; }).join(''), '', 'sm'); rowPics(document.body); }
  /** ตารางเกิน 6 ช่อง: ย่อเหลือช่องที่ <th data-m> (ไม่มี = 3 ช่องแรก) กับช่องสุดท้าย แตะเพื่อดูครบ
   *  หน้าเดิมที่ยังเป็นตาราง: ตารางกว้าง (4 ช่องขึ้นไป หรือล้นจอ) → การ์ดมีชื่อช่องกำกับ · ปุ่มและหัวข้อไม่ใช้อีโมจิ · เรียก MK.auto() ครั้งเดียวต่อระบบ */
  var EMO = /^[\p{Extended_Pictographic}\uFE0F\u200D\u21BB\u2795\u25B6]+\s*/u;
  function tidy(root) {
    if (!MK.on || !root.querySelectorAll) return;
    if (root.closest && root.closest('table[data-mc]') && !root.matches('table')) { var o = root.closest('table'); delete o.dataset.mc; root = o.parentNode; if (!root) return; }
    Array.prototype.forEach.call(root.querySelectorAll('table:not(.stk):not([data-mc])'), function (t) {
      if (!(t.classList.contains('t') || t.classList.contains('table') || (AP && AP.tables && t.matches(AP.tables))) || t.closest('.phc-p-frame,.m-raw') || (AP && AP.own && t.matches(AP.own))) return;
      t.dataset.mc = '1'; var hx = t.querySelectorAll('thead th'), mk = !!t.querySelector('thead th[data-m]'), h = heads(t, hx), w = t.parentNode;
      if (!h.length) return; var nx = t.querySelectorAll('thead th.n').length, nn = t.querySelectorAll('thead th.num,thead th.orp-num').length + (nx * 2 > h.length ? nx : 0), people = AP && !t.closest('.m-num-t') && (h[0] === 'ข้อ' || !!t.querySelector('tbody tr.click,tbody tr[onclick]') || (nn < 2 && (t.classList.contains('rt') || h.length > 3)));
      if (!people && h.length < 4 && !(w && w.clientWidth && t.scrollWidth > w.clientWidth + 2)) return;
      t.classList.remove('rt'); if (people) { t.classList.add('m-pc'); Array.prototype.forEach.call(t.querySelectorAll('tbody tr'), function (r) { person(r, h); }); limit(t); return; }
      t.style.setProperty('--tc', nn === 2 || nn === 4 ? 2 : 3); t.classList.add('m-tc'); if (h.length > 6) t.classList.add('m-tw');
      Array.prototype.forEach.call(t.querySelectorAll('tbody tr'), function (r) { Array.prototype.forEach.call(r.children, function (c, i) { if (c.colSpan < 2 && h[i]) c.dataset.l = h[i]; if (h.length > 6 && c.colSpan < 2 && i && i < h.length - 1 && !(mk ? hx[i].hasAttribute('data-m') : i < 4)) c.classList.add('m-x'); }); var z = AP && r.children.length > 3 && !r.closest('tfoot') && Array.prototype.slice.call(r.children, 1).every(function (c) { return /^[\s0\-–—%.,/()]*$|^ยังไม่มีผล$/.test(c.textContent) || (c.textContent.trim().length < 12 && /^0+(\s*[/(]|$)/.test(c.textContent.trim())); }); if (z) r.classList.add('m-z'); if (!z && h.length > 6 && r.children.length > 6 && !r.hasAttribute('onclick')) { r.classList.add('m-tg'); } });
      limit(t);
    });
    if (AP) { forms(root); plain(root); bump(root); }
    Array.prototype.forEach.call(root.querySelectorAll('button:not([data-me]),h2:not([data-me]),h3:not([data-me])'), function (b) {
      if (b.closest('[data-raw]')) return;
      b.dataset.me = '1'; var c = b.firstChild; if (b.classList.contains('cal-btn')) { b.innerHTML = icon('cal', 22); return; }
      var solo = b.tagName === 'BUTTON' && !b.children.length && BIC[b.textContent.replace(/\uFE0F/g, '').trim()]; if (solo) { if (!b.title && !b.getAttribute('aria-label')) b.setAttribute('aria-label', solo[1]); else if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', b.title); b.innerHTML = icon(solo[0], 21, 2); return; }
      if (c && c.nodeType === 3 && EMO.test(c.nodeValue)) { var v = c.nodeValue.replace(EMO, ''); if (v.trim() || b.children.length) c.nodeValue = v; }
    });
  }
  var BIC = { '\u270F': ['pen', 'แก้ไข'], '\uD83D\uDDD1': ['trash', 'ลบ'], '\uD83D\uDDA8': ['print', 'พิมพ์'], '\u2795': ['plus', 'เพิ่ม'], '\uD83D\uDD04': ['sync', 'โหลดใหม่'], '\u21BB': ['sync', 'โหลดใหม่'], '\uD83D\uDD0D': ['search', 'ค้นหา'], '\uD83D\uDD0E': ['search', 'ค้นหา'], '\u274C': ['x', 'ปิด'], '\u2716': ['x', 'ปิด'], '\uD83D\uDC41': ['eye', 'ดู'], '\uD83D\uDCDE': ['phone', 'โทร'], '\uD83D\uDCC5': ['cal', 'เลือกวันที่'], '\u25A3': ['cal', 'เลือกวันที่'], '\u2B07': ['out', 'ดาวน์โหลด'] };
  /** ชื่อช่องของแต่ละคอลัมน์ · หัวตาราง 2 ชั้น (colspan/rowspan) = ต่อชื่อกลุ่มกับชื่อช่อง เช่น "DM · คน" */
  function heads(t, hx) {
    var R = t.tHead ? t.tHead.rows : [], T = function (x) { return Array.prototype.map.call(x.childNodes, function (n) { return n.textContent; }).join(' ').replace(/\s+/g, ' ').trim(); }; if (R.length < 2) return Array.prototype.map.call(hx, T);
    var g = [], out = []; for (var y = 0; y < R.length; y++) { g[y] = g[y] || []; var x = 0; Array.prototype.forEach.call(R[y].cells, function (c) { while (g[y][x] != null) x++; for (var a = 0; a < (c.rowSpan || 1); a++) for (var b = 0; b < (c.colSpan || 1); b++) { g[y + a] = g[y + a] || []; g[y + a][x + b] = a ? '' : T(c); } x += c.colSpan || 1; }); }
    for (var k = 0; k < g[0].length; k++) out.push(g.map(function (r) { return r[k]; }).filter(function (v, i, l) { return v && l.indexOf(v) === i; }).join(' · ')); return out;
  }
  /** แถวรายชื่อ → การ์ดบุคคล: ช่องแรก = ชื่อ · ป้ายสี · บรรทัดข้อมูล (มีชื่อช่องกำกับเมื่อจำเป็น) · ปุ่ม · ปุ่มโทร */
  var PLAIN = /^(ชื่อ|เพศ|อายุ|ชุมชน|ที่อยู่|HN|สถานะ|ผู้ป่วย|เบอร์|โทร|#|จัดการ|เรื่อง|รายการ|วันที่$)/;
  function person(r, h) {
    if (r.dataset.mp) return; r.dataset.mp = '1'; var no = /^(ข้อ|ลำดับ|ลำดับที่|ที่|#|No\.?)$/.test(h[0]) && r.children[1];
    var phone = '', cs = r.children, pi = Array.prototype.findIndex.call(cs, function (c, i) { return /^(ชื่อ|ผู้ป่วย|ผู้รับ|เด็ก|ผู้ใช้|ผู้สูงอายุ|อสส)/.test(h[i] || '') && !/^[-–—\s\d.,/]*$/.test(c.textContent); }), ti = no ? 1 : pi > 0 ? pi : 0; if (cs.length < 2 && cs[0] && cs[0].colSpan > 1) { cs[0].classList.add('m-full'); return; }
    Array.prototype.forEach.call(cs, function (c, i) {
      var tx = c.textContent.replace(/\s+/g, ' ').trim(), hd = c.dataset.l || h[i] || ''; if (i === ti && !(/^[\d.]{1,4}$/.test(tx))) { c.classList.add('m-nm'); phone = phone || tel(tx); return; }
      if (!tx && c.querySelector('input[type=checkbox]') && c.querySelectorAll('input,button,select').length === 1) { c.classList.add('m-ck'); return; }
      if (c.querySelector('button,a.phc-btn,select,input,textarea')) { c.classList.add('m-bt'); return; }
      if (!tx || /^[-–—•\s]+$/.test(tx)) { c.classList.add('m-no'); return; }
      var chips = c.querySelectorAll('.chip,.phc-badge,.badge,.tag,.m-tag,.dz,.st,.lv,.pill,.hx-tag,.v2-tag'); if (chips.length && tx.length < 60) { c.classList.add('m-chp'); }
      if (hd && (!PLAIN.test(hd) || c.classList.contains('num') || /^[\d.,]+$/.test(tx))) c.dataset.l = hd; phone = phone || tel(tx);
    });
    if (no) { cs[0].classList.add('m-no'); var nt = cs[0].textContent.trim(); if (nt && h[0] === 'ข้อ') { var ni = document.createElement('i'); ni.className = 'm-code'; ni.textContent = nt; cs[1].insertBefore(ni, cs[1].firstChild); } }
    if (!r.querySelector('.m-nm') && cs[1]) { cs[0].classList.add('m-no'); cs[1].classList.add('m-nm'); cs[1].classList.remove('m-chp', 'm-bt'); }
    if (phone && !r.querySelector('.m-call')) { var d = document.createElement('td'); d.className = 'm-cl'; d.innerHTML = '<a class="m-call" href="tel:' + phone + '" onclick="event.stopPropagation()" aria-label="โทร ' + phone + '">' + icon('phone', 22) + '</a>'; r.appendChild(d); }
    if (r.hasAttribute('onclick') && !r.hasAttribute('tabindex')) { r.tabIndex = 0; r.setAttribute('role', 'button'); }
  }
  /** ตารางยาว: แสดงทีละ 30 แถว เลื่อนใกล้ท้ายแล้วต่อเอง · จำจำนวนที่เปิดไว้ของหน้านั้น */
  function limit(t) {
    var ol = t.parentNode && t.parentNode.nextElementSibling; if (ol && ol.className === 'm-mr') ol.remove();
    var few = AP && AP.few && t.closest(AP.few), b = t.tBodies[0]; if (!b || b.rows.length <= (few ? 8 : 40)) return; var key = CUR + '#' + (few ? few.id || few.className : t.id || t.className), n = Math.max(few ? 5 : 30, SHOWN[key] || 0), R = b.rows, all = R.length;
    for (var i = n; i < all; i++) R[i].classList.add('m-late');
    var M = document.createElement('div'); M.className = 'm-mr'; var w = t.parentNode; if (!w || !w.parentNode) return; w.parentNode.insertBefore(M, w.nextSibling);
    function foot() { M.innerHTML = n < all ? '<button type="button" class="m-sec" data-me="1">ดูเพิ่ม (เหลือ ' + (all - n) + ')</button>' : 'ครบ ' + all + ' รายการแล้ว'; if (n < all) M.firstChild.onclick = more; }
    function more() { var e = Math.min(all, n + 30); for (; n < e; n++) R[n].classList.remove('m-late'); SHOWN[key] = n; foot(); if (n >= all && io) { io.disconnect(); io = null; } }
    foot(); var io = null; if (n < all && !few && window.IntersectionObserver) { io = new IntersectionObserver(function (e) { if (!M.isConnected) { io.disconnect(); return; } if (e[0].isIntersecting) more(); }, { root: t.closest('.modal-body') || (AP && AP.view ? AP.view() : shell().box), rootMargin: '500px' }); io.observe(M); }
  }
  /** ตัวหนังสือที่หน้าเดิมกำหนดไว้เล็กกว่ามาตรฐาน → 14.5px */
  function bump(root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, l = [], n = 0; while ((t = w.nextNode()) && n < 6000) { if (!t.nodeValue.trim()) continue; n++; var e = t.parentNode; if (e.namespaceURI !== 'http://www.w3.org/1999/xhtml' || /^(SCRIPT|STYLE|OPTION)$/.test(e.tagName) || e.closest('.leaflet-container')) continue; if (parseFloat(getComputedStyle(e).fontSize) < 14) l.push(e); } l.forEach(function (e) { e.style.fontSize = '14.5px'; }); }
  /** เอาอีโมจิที่ปนในข้อความออก (คงไว้ถ้าทั้งชิ้นมีแค่อีโมจิ) */
  var EMG = /[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu, KEEP = /[\u2713\u2714\u2716\u00a9\u00ae\u2122\u2194-\u21aa]/;
  function plain(root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t; while ((t = w.nextNode())) { var v = t.nodeValue; if (v.length < 2 || (!EMG.test(v) && v.indexOf('แล้วกด “ค้นหา”') < 0)) { EMG.lastIndex = 0; continue; } EMG.lastIndex = 0; if (/^(SCRIPT|STYLE|TEXTAREA|OPTION|BUTTON)$/.test(t.parentNode.tagName)) continue; var n = v.replace(EMG, function (x) { return KEEP.test(x) ? x : ''; }).replace(/ ?แล้วกด “ค้นหา”/, ' ที่ช่องด้านบน'); if (n === v) continue; if (n.trim() || t.parentNode.textContent.trim() !== v.trim()) t.nodeValue = n; else if (parseFloat(getComputedStyle(t.parentNode).fontSize) > 19) t.parentNode.style.display = 'none'; else { var c = DOT[v.trim().replace(/\uFE0F/g, '')]; if (!c && !/^(TD|TH)$/.test(t.parentNode.tagName)) { t.parentNode.style.display = 'none'; continue; } t.nodeValue = c === 1 ? '\u2713' : c === 2 ? '\u2717' : '\u25CF'; if (c !== 1 && c !== 2) { t.parentNode.style.color = c || '#8A938E'; t.parentNode.style.fontSize = '15px'; } } } }
  var DOT = { '\u2705': 1, '\u274C': 2, '\u26D4': 2, '\uD83D\uDD34': '#C4472B', '\uD83D\uDFE5': '#C4472B', '\uD83D\uDFE0': '#D98324', '\uD83D\uDFE7': '#D98324', '\uD83D\uDFE1': '#E0A526', '\uD83D\uDFE8': '#E0A526', '\uD83D\uDFE2': '#2E8B57', '\uD83D\uDFE9': '#2E8B57', '\uD83D\uDD35': '#2F6FB0', '\uD83D\uDFE6': '#2F6FB0' };
  /** ฟอร์มเดิม: 2 ตัวเลือก = คู่กัน · คะแนนตัวเลข = แถวเดียว · 3 ตัวเลือกขึ้นไป = แถวเต็ม มีเลขนำ · ช่องตัวเลขอยู่คู่กัน */
  function forms(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.seg:not([data-ms])'), function (g) {
      g.dataset.ms = '1'; if (g.closest('.toolbar,.page-head,.m-raw,.rpt-filters')) return; var b = Array.prototype.slice.call(g.querySelectorAll('button')), t = b.map(function (x) { return x.textContent.trim(); });
      if (b.length < 3 || t.every(function (x) { return /^[\d.+]{1,3}$/.test(x); })) return; if (!g.closest('.ff,.form-grid,.q,.phc-field,.modal') && t.every(function (x) { return x.length <= 12; })) return; g.classList.add('m-rows');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.ff>.q:not([data-mn]),.form-grid>.phc-field:not([data-mn]),.head-grid>.phc-field:not([data-mn]),.vac-in>.phc-field:not([data-mn]),:is(.grid2,.grid3,.grid4,.form-grid,.v2-grid)>.field:not([data-mn])'), function (q) { q.dataset.mn = '1'; var i = q.querySelectorAll('input,select,textarea,button'); if (i.length === 1 && (i[0].type === 'number' || /^(decimal|numeric)$/.test(i[0].inputMode || '')) && !(i[0].maxLength > 6) && !q.querySelector('.date-field') && !Array.prototype.some.call(q.querySelectorAll('.hint,small,.muted'), function (x) { return x.textContent.trim().length > 14; })) q.classList.add('m-num'); });
  }
  /* ---------- 1.3 MK.app: หน้าเดิมทั้งระบบ → โครงแบบนิ่ง ----------
     cfg = { nav:[[หน้า, ชื่อสั้น, ไอคอน]] (ไม่เกิน 4 · ที่เหลือไปอยู่ "เพิ่มเติม" เอง), land:'หน้าแรก', plus:{t, go, can:fn}, titles:{}, fold:['reports'],
             act:{หน้า:{sel, note}} ปุ่มบันทึกในหน้า → ปุ่มหลักด้านล่าง, unit:{หน้า:'คน'}, tables:'ตัวเลือกตารางอื่น' }
     อ่านหน้าที่ระบบเดิมวาด แล้วย้าย: เมนู → แถบล่าง · ช่องค้นหา/ตัวกรอง → แถบค้นหา + แผ่นตัวกรอง · ปุ่มหัวหน้า → ไอคอนบน/⋯ · ตาราง → การ์ด
     ตัวควบคุมเดิมยังอยู่ในหน้า (ซ่อนไว้) และเป็นตัวสั่งงานจริง ตรรกะเดิมจึงไม่เปลี่ยน */
  var AP = null, CLK = null, FD = {}, HD = null;
  /** ส่วนของหน้าที่เปิดอยู่ (ระบบที่ทุกหน้าอยู่ในเอกสารพร้อมกัน บอกเองด้วย AP.root) · ที่อยู่ของปุ่มเมนูเดิม */
  function RT() { return AP && AP.root && AP.root() || SH.box; }
  function NV(x) { var n = AP.navSel || '#nav'; return x.split(',').map(function (y) { return n + ' ' + y; }).join(','); }
  function $S() { try { return S; } catch (e) { return null; } }
  function T(k) { var t = (AP.titles || {})[k]; if (t) return t; try { return TITLES[k] || ''; } catch (e) { return ''; } }
  function shown(el) { for (var e = el; e && e !== document.body; e = e.parentElement) { if (e.hidden || e.classList.contains('hidden')) return false; } return getComputedStyle(el).display !== 'none' || el.classList.contains('m-h'); }
  function navOf(k) { return document.querySelector(NV('[data-page="' + k + '"],[data-view="' + k + '"]')); }
  function navOn(k) { var b = navOf(k); return !!b && !b.hidden && !b.classList.contains('hidden') && getComputedStyle(b).display !== 'none'; }
  function cnt(k) { var b = navOf(k), c = b && b.querySelector('.count,.phc-badge,.nav-badge,.nbadge,.nav-count,em'); return c && !c.classList.contains('hidden') && !c.hidden ? c.textContent.trim() : ''; }
  function txt(b) { var c = b.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('.count,.ico,svg,em,.nav-icon,.nav-badge,.nbadge,.nav-count,.ui-icon'), function (x) { x.remove(); }); return c.textContent.replace(EMO, '').replace(/^\s*[\uFF0B+]\s*/, '').replace(/\s+/g, ' ').trim(); }
  function goTo(k) { var b = navOf(k); if (b && !(AP.go)) b.click(); else (AP.go || window.go)(k); }
  function pageKey() { var s = $S(); return AP.page ? AP.page() : (s ? s.page : ''); }
  function appNav() {
    var p = pageKey(), it = AP.nav.filter(function (x) { return navOn(x[0]); }).slice(0, AP.plus && (!AP.plus.can || AP.plus.can()) ? 3 : 4).map(function (x) { return { k: x[0], t: x[1], ic: x[2], n: cnt(x[0]), go: function () { goTo(x[0]); } }; });
    if (AP.plus && (!AP.plus.can || AP.plus.can())) it.splice(2, 0, { k: 'add', t: AP.plus.t, plus: 1, go: AP.plus.go });
    it.push({ k: 'more', t: 'เพิ่มเติม', ic: 'more', go: appMore });
    var act = document.querySelector(NV('.active[data-page],.active[data-view]')), a = AP.sub && AP.sub(p) && LASTB ? LASTB : act ? (act.dataset.page || act.dataset.view) : navOf(p) ? p : ($S() || {}).back || LASTB || p, has = it.some(function (x) { return x.k === a; });
    nav(it, has ? a : AP.plus && AP.plus.page === p ? 'add' : 'more', has && a === p);
  }
  var NIC = { dashboard: 'home', home: 'home', registry: 'user', patients: 'user', cases: 'user', clients: 'user', board: 'check', follow: 'flag', reports: 'chart', report: 'chart', settings: 'gear', map: 'pin', history: 'doc', inbox: 'box', line: 'phone' };
  function appMore() {
    var inBar = AP.nav.filter(function (x) { return navOn(x[0]); }).slice(0, AP.plus && (!AP.plus.can || AP.plus.can()) ? 3 : 4).map(function (x) { return x[0]; });
    var it = Array.prototype.filter.call(document.querySelectorAll(NV('[data-page],[data-view]')), function (b) { var k = b.dataset.page || b.dataset.view; return inBar.indexOf(k) < 0 && navOn(k); }).map(function (b) { var k = b.dataset.page || b.dataset.view; return [txt(b), "MK.go('" + k + "')", (AP.icons || {})[k] || NIC[k] || 'doc', cnt(k)]; });
    menu('เพิ่มเติม', it.concat([['กลับเมนูหลัก PHC37', 'closeModal();goGateway()', 'home']]));
  }
  /** ตัวควบคุมของหน้านี้ (ตัวจริงในหน้าเดิม) */
  function ctl() {
    var b = RT(), o = { q: null, sel: [], btn: [] }, bx = (AP.box || {})[pageKey()]; if (typeof bx === 'function') bx = bx(); var B = bx && b.querySelector(bx), kp = (AP.keep || {})[pageKey()];
    if (B) { o.box = B; o.q = Array.prototype.filter.call(B.querySelectorAll('input'), function (e) { return /^(text|search|)$/.test(e.type) && !e.closest('.date-field,.date-box') && /ค้น|ชื่อ|HN|พิมพ์/.test(e.placeholder || ''); })[0] || null; }
    Array.prototype.forEach.call(b.querySelectorAll((AP.bars || '.toolbar,.page-head .actions,.rpt-filters,.ppl-filters,.vhead .actions,.ahead .actions') + ((AP.more || {})[pageKey()] ? ',' + AP.more[pageKey()] : '')), function (t) {
      if (t.closest('.m-raw') || (AP.skip || ['settings', 'line']).indexOf(pageKey()) >= 0 && !t.closest('.page-head') || t === B || kp && t.matches(kp) || t.querySelector('.date-box,.date-field')) return;
      Array.prototype.forEach.call(t.querySelectorAll('input,select,button,a.phc-btn'), function (e) {
        if (e.closest('.seg,.tabs,.date-field,.cal,.m-keep')) return; if (!shown(e) && !e.classList.contains('m-h')) return;
        if (e.tagName === 'SELECT') { if (e.options.length > 1) o.sel.push(e); else e.classList.add('m-h'); } else if (e.tagName === 'INPUT') { if (/^(text|search|)$/.test(e.type) && !o.q && (e.type === 'search' || /ค้น|พิมพ์|ชื่อ|HN/.test(e.placeholder || ''))) o.q = e; } else if (/ล้างตัวกรอง|^\s*\S{0,3}\s*ค้นหา$/.test(e.textContent)) e.classList.add('m-h'); else o.btn.push(e);
      });
    });
    return o;
  }
  function selLabel(e) { var l = e.getAttribute('aria-label') || e.title || ''; if (!l) { var p = e.closest('label,.field,.phc-field'), x = p && p.querySelector('span,label,.phc-label'); l = x ? x.textContent.trim() : ''; } if (!l) { var f = e.options[0].textContent.trim(); l = /ปีงบ|^25\d\d$/.test(f) ? 'ปีงบประมาณ' : f.replace(/^(ทุก|ทั้งหมด:?|เลือก)\s*/, '').replace(/[:：]\s*(ทั้งหมด|ทุก.*)$/, '') || 'ตัวกรอง'; } return l.replace(EMO, ''); }
  function defOf(e, i) { var k = pageKey() + '|' + tabKey() + '|' + i + '|' + selLabel(e); if (FD[k] == null) FD[k] = /ปีงบ|เดือน|รอบ|^25\d\d/.test(selLabel(e) + e.options[0].textContent) || (e.options[0].value !== '' && !/ทุก|ทั้งหมด/.test(e.options[0].textContent) && !(AP.first)) ? (/ปีงบ|เดือน|รอบ|^25\d\d/.test(selLabel(e) + e.options[0].textContent) ? e.value : e.options[0].value) : e.options[0].value; return FD[k]; }
  function tabKey() { var a = RT().querySelector(':scope>.tabs .active,:scope>.tabs .on'); return a ? txt(a).replace(/[\d,()]+/g, '').trim() : ''; }
  function rowsN() { var t = RT().querySelector('table.m-pc,table.m-tc'); if (!t) { var c = RT().querySelectorAll('.m-count'); return c.length ? c.length : null; } return Array.prototype.filter.call(t.tBodies[0] ? t.tBodies[0].rows : [], function (r) { return !r.querySelector('td.empty,.m-full') && !r.classList.contains('fp-item'); }).length; }
  function set(e, v) { if (e.value === v) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
  /** ช่องค้นหาที่ต้องกดค้นหาเอง (ถามเซิร์ฟเวอร์): หยุดพิมพ์ 0.8 วินาที หรือกดค้นหาบนแป้นพิมพ์ */
  var QT = 0;
  function fire() { clearTimeout(QT); QT = 0; var q = ctl().q, ak = (AP.ask || {})[pageKey()]; if (!q) return; if (ak) { ak(); return; } if (q.form) { q.form.requestSubmit ? q.form.requestSubmit() : q.form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); } else if (q.hasAttribute('onchange')) q.dispatchEvent(new Event('change', { bubbles: true })); else if (/Enter/.test(q.getAttribute('onkeydown') || '')) q.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }
  function asks(q) { return !!(AP.ask || {})[pageKey()] || !!q.form || q.hasAttribute('onchange') || /Enter/.test(q.getAttribute('onkeydown') || ''); }
  function appQ(v) { WANT = null; var c = ctl(); if (!c.q) return; if (asks(c.q)) { c.q.value = v; c.q.dispatchEvent(new Event('input', { bubbles: true })); clearTimeout(QT); QT = v.trim().length === 1 ? 0 : setTimeout(fire, 800); return; } Object.keys(SHOWN).forEach(function (k) { if (k.indexOf(CUR + '#') === 0) delete SHOWN[k]; }); SH.box.scrollTop = 0; c.q.value = v; c.q.dispatchEvent(new Event('input', { bubbles: true })); }
  /** ตัวกรองที่เป็นฟอร์ม (มีช่วงวันที่/ปุ่มแสดงผล): พับไว้ แตะไอคอนตัวกรองแล้วเปิดในหน้า */
  var BXO = {};
  function boxGo() { WANT = null; var k = pageKey(); BXO[k] = !BXO[k]; SH.box.scrollTop = 0; frame(); }
  function hideUp(e) { for (; e && e !== SH.box && e !== RT(); e = e.parentElement) { if (Array.prototype.some.call(e.children, function (x) { return !x.classList.contains('m-h') && x.tagName !== 'BR' && !(x.children.length === 0 && !x.textContent.trim() && !x.id) && !x.matches('p.xs'); })) return; e.classList.add('m-h'); } }
  /** แผ่นตัวกรอง: เลือกแล้วมีผลกับรายการด้านหลังทันที ปุ่มล่างบอกจำนวน */
  function appFilt() {
    var unit = (AP.unit || {})[pageKey()] || 'รายการ'; window.openModal('ตัวกรอง', '<div id="mAF"></div>', '<button type="button" class="m-sec" id="mAFx">ล้างตัวกรอง</button><button type="button" class="m-pri" id="mAFg"></button>', 'sm');
    var R = document.getElementById('mAF'), G = document.getElementById('mAFg'), tm;
    function draw() {
      var c = ctl().sel; if (!c.length) { G.textContent = 'กำลังโหลด…'; return; }
      R.innerHTML = c.map(function (e, i) { var o = Array.prototype.slice.call(e.options), short = o.length <= 6 && o.every(function (x) { return x.textContent.trim().length <= 26; }); return '<div class="m-fg"><span class="m-lb">' + esc(selLabel(e)) + '</span>' + (short ? '<div class="m-chs">' + o.map(function (x) { return '<button type="button" data-me="1" class="m-ch' + (x.value === e.value ? ' on' : '') + '" aria-pressed="' + (x.value === e.value) + '" data-i="' + i + '" data-v="' + esc(x.value) + '">' + esc(x.textContent.trim()) + '</button>'; }).join('') + '</div>' : '<select class="m-fi" data-i="' + i + '" aria-label="' + esc(selLabel(e)) + '">' + o.map(function (x) { return '<option value="' + esc(x.value) + '"' + (x.value === e.value ? ' selected' : '') + '>' + esc(x.textContent.trim()) + '</option>'; }).join('') + '</select>') + '</div>'; }).join('');
      count();
    }
    function count() { var n = rowsN(); G.textContent = RT().querySelector('[aria-busy=true]') ? 'กำลังโหลด…' : n == null ? 'แสดงผล' : 'ดู ' + n + ' ' + unit; }
    SHEET = function () { if (!R.isConnected) { SHEET = null; return; } count(); };
    function pick(i, v) { WANT = null; var e = ctl().sel[i]; if (!e) return; Object.keys(SHOWN).forEach(function (k) { if (k.indexOf(CUR + '#') === 0) delete SHOWN[k]; }); set(e, v); var ak = (AP.ask || {})[pageKey()]; if (ak) ak(); SH.box.scrollTop = 0; clearTimeout(tm); var n = 0; (function w() { if (!R.isConnected) return; if (RT().querySelector('[aria-busy=true]') || !ctl().sel.length) { G.textContent = 'กำลังโหลด…'; if (n++ < 100) tm = setTimeout(w, 150); return; } draw(); })(); }
    R.addEventListener('click', function (e) { var b = e.target.closest('.m-ch'); if (b) pick(+b.dataset.i, b.dataset.v); }); R.addEventListener('change', function (e) { if (e.target.dataset.i) pick(+e.target.dataset.i, e.target.value); });
    document.getElementById('mAFx').addEventListener('click', function () { var n = 0; (function next() { var c = ctl().sel, i = c.findIndex(function (e, k) { return e.value !== defOf(e, k); }); if (i < 0 || n++ > 12) { var ak = (AP.ask || {})[pageKey()]; if (ak && n) ak(); draw(); return; } set(c[i], defOf(c[i], i)); setTimeout(next, RT().querySelector('[aria-busy=true]') ? 400 : 0); })(); });
    G.addEventListener('click', function () { window.closeModal(); }); draw();
  }
  function appHead() { menu('คำสั่งในหน้านี้', HD.map(function (b, i) { return [txt(b) || b.title || b.getAttribute('aria-label') || 'คำสั่ง', 'MK.hd(' + i + ')', /พิมพ์|PDF/.test(b.textContent) ? 'print' : /ส่งออก|Excel|ดาวน์โหลด|CSV/i.test(b.textContent) ? 'out' : /เพิ่ม|ลงทะเบียน|สร้าง|บันทึก/.test(b.textContent) ? 'plus' : /แก้ไข/.test(b.textContent) ? 'pen' : /ลบ|จำหน่าย/.test(b.textContent) ? 'trash' : /โหลด|รีเฟรช|ล่าสุด/.test(b.textContent) ? 'sync' : 'next', '', /danger/.test(b.className)]; })); }
  /** ปุ่มกลับ/ยกเลิกของหน้าย่อยที่ระบบเดิมวาดไว้ในหน้า → ใช้เป็นปุ่มกลับบนแถบหัว */
  function lback(b) { var l = Array.prototype.filter.call(b.querySelectorAll('button,a'), function (x) { var t = x.textContent.trim(); return !x.closest('.m-raw,.modal,table') && (/^[←‹]\s*\S/.test(t) && !/^[←‹]\s*(สัปดาห์|เดือน|ก่อน|วัน)/.test(t) || (/^ยกเลิก$/.test(t) && x.closest('.save-bar'))); })[0]; if (l) l.classList.add('m-h'); return l || null; }
  var BUSY = false, OBS = null, LASTB = '', SHEET = null;
  function frame() {
    var s = $S(); if (!MK.on || BUSY || !(AP.ready ? AP.ready() : s && s.user)) return; BUSY = true;
    try {
      var w = shell().box, b = RT(), p = pageKey(), raw = !!(AP.raw && AP.raw(p)); w.classList.toggle('m-raw', raw); var load = !!b.querySelector(':scope>[aria-busy=true]') || pend(b, p), c = load ? { q: null, sel: [], btn: [] } : ctl(), bl = raw ? null : b.querySelector('.backlink') || lback(b), land = (AP.nav[0] || [])[0]; if (AP.land) land = navOn(AP.land) ? AP.land : land; var base = !!navOf(AP.nk ? AP.nk(p) : p) && !(AP.up && AP.up[p]) && !(AP.sub && AP.sub(p)) && !(bl && !bl.classList.contains('backlink'));
      w.classList.toggle('m-legacy', !raw); w.classList.toggle('m-ap', !raw); w.dataset.pg = p; w.classList.toggle('m-lst', !!c.q || (load && !!held('s', p))); w.classList.toggle('m-sub', !base); if (base) LASTB = p;
      c.sel.concat(c.q || []).forEach(function (e) { e.classList.add('m-h'); });
      var plus = AP.plus && (!AP.plus.can || AP.plus.can()) ? String(AP.plus.go) : '', pr = null; HD = c.btn.filter(function (x) { x.classList.add('m-h'); if (plus && x.getAttribute('onclick') === plus) return false; if (!pr && /พิมพ์|PDF/.test(x.textContent)) { pr = x; return false; } return true; });
      if (c.box) { var bq = c.q && (c.q.closest('.phc-field,.field') || c.q); if (bq) bq.classList.add('m-h'); c.box.classList.add('m-bx'); c.box.classList.toggle('m-h', !BXO[p]); var bp = c.box.parentElement; if (bp !== b && bp !== w) { if (BXO[p]) bp.classList.remove('m-h'); else if (!Array.prototype.some.call(bp.children, function (x) { return !x.classList.contains('m-h') && x.textContent.trim(); })) bp.classList.add('m-h'); } if (!c.box._mb) { c.box._mb = 1; c.box.addEventListener('click', function (e) { var x = e.target.closest('button'); if (x && !x.closest('.seg,.date-field,.date-box,.cal') && !x.classList.contains('cal-btn') && x.closest('.m-bx')) setTimeout(function () { BXO[p] = false; if (c.box.isConnected) frame(); }, 0); }); } }
      c.sel.concat(c.btn, c.q && !c.box ? c.q : []).forEach(function (e) { if (e.parentElement && !e.closest('.page-head')) hideUp(e.parentElement); });
      var right = []; if (pr) right.push({ ic: 'print', label: txt(pr) || 'พิมพ์', go: function () { pr.isConnected ? pr.click() : 0; } });
      if (HD.length === 1 && !/danger/.test(HD[0].className)) { var one = HD[0], ot = one.textContent; right.push({ ic: /โหลด|รีเฟรช|ล่าสุด/.test(ot) ? 'sync' : /ส่งออก|Excel|ดาวน์โหลด|CSV/i.test(ot) ? 'out' : /แก้ไข/.test(ot) ? 'pen' : /เพิ่ม|ลงทะเบียน|สร้าง|บันทึก/.test(ot) ? 'plus' : 'dots', label: txt(one), go: /เพิ่ม|ลงทะเบียน|สร้าง|บันทึก|แก้ไข|โหลด|รีเฟรช|ล่าสุด|ส่งออก|Excel|ดาวน์โหลด|CSV/i.test(ot) ? function () { HD[0].click(); } : appHead }); } else if (HD.length) right.push({ ic: 'dots', label: 'คำสั่งอื่น', go: appHead });
      if (!c.q && c.box) right.push({ ic: 'filter', label: 'ตัวกรอง', go: boxGo, on: !!BXO[p] }); else if (!c.q && c.sel.length) right.push({ ic: 'filter', label: 'ตัวกรอง', go: appFilt, on: c.sel.some(function (e, i) { return e.value !== defOf(e, i); }) });
      if (AP.extra) right = (AP.extra(p) || []).concat(right);
      var A = (AP.act || {})[p] || (!raw && (AP.save1 || ['settings', 'line']).indexOf(p) >= 0 ? { sel: save1 } : null), as = A && (typeof A.sel === 'function' ? A.sel(b) : A.sel), ab = as && !load && (as.nodeType ? as : b.querySelector(as)); if (ab) { ab.classList.add('m-h'); var aw = ab.closest('.save-bar,.formbar'); if (aw && !Array.prototype.some.call(aw.querySelectorAll('button'), function (x) { return x !== ab && !x.classList.contains('m-h'); })) aw.classList.add('m-h'); follow(ab, A); }
      var spec = { key: AP.key ? AP.key(p) : p + (base ? '' : ':' + (AP.id ? AP.id() : '')), title: (AP.title && AP.title(p)) || T(p) || (document.getElementById('pageTitle') || {}).textContent || '', back: base ? (p === land ? function () { window.goGateway(); } : function () { goTo(land); }) : (bl ? function () { var x = RT().querySelector('.backlink') || lback(RT()); x ? x.click() : goTo(land); } : function () { var up = AP.up && AP.up[p]; if (up && !navOf(up)) window.go ? window.go(up) : AP.go(up); else goTo(up || ($S() || {}).back || (navOf(LASTB) && LASTB) || land); }), backLabel: base && p === land ? 'กลับหน้าหลัก' : 'กลับ',
        sub: load && !c.q ? held('s', p) : c.q ? find((c.q.placeholder || 'ค้นหา').replace(EMO, '').replace(/\s*\/\s*/g, ' ').replace(/^ค้นหา?\s*/, 'ค้นหา '), 'MK.q', c.box ? 'MK.bx()' : c.sel.length ? 'MK.filt()' : '') : '', right: right, act: ab ? { note: noteOf(A), btn: btnOf(A, ab), go: function () { var x = as.nodeType ? (as.isConnected ? as : save1(RT())) : RT().querySelector(as); if (x) x.click(); } } : null }; if (!load && !c.q) { var jq = (AP.step || {})[p], je = jq && b.querySelector(jq); if (je && shown(je)) { je.classList.add('m-h'); spec.sub = '<div class="m-strip" role="group" aria-label="ไปที่หัวข้อ">' + tabBtns(je).map(function (x, i) { return '<button type="button" data-me="1" aria-label="' + esc(x.title || tabTx(x)) + '" onclick="MK.step(' + i + ')">' + esc(tabTx(x)) + '</button>'; }).join('') + '</div>'; } }
      if (AP.patch) spec = AP.patch(p, spec) || spec; page(spec); SH.sub.inert = load; pins(load, raw); if (!load && !raw) { LAY[layK(p)] = Object.assign({}, LAY[layK(p)], { s: spec.sub || '' }); }
      if (c.q) findSet(c.q.value, c.sel.filter(function (e, i) { return e.value !== defOf(e, i); }).length || (c.box && BXO[p] ? '' : 0));
      if (!load) { var hn = (AP.hint || {})[p]; if (hn && !b.querySelector('.m-none') && !Array.prototype.some.call(b.children, function (x) { return !x.classList.contains('page-head') && !x.classList.contains('m-h') && x.textContent.trim(); })) { var ho = document.createElement('div'); ho.className = 'm-none-h'; ho.innerHTML = none(hn[0], hn[1]); b.appendChild(ho); } tidy(b); said(c); var ph = b.querySelector('.page-head'); if (ph && (AP.head || []).indexOf(p) < 0) { ph.classList.remove('m-h'); if (!Array.prototype.some.call(ph.querySelectorAll('*'), function (x) { return !x.children.length && x.getClientRects().length && (x.textContent.trim() || /^(INPUT|SELECT|IMG|svg)$/i.test(x.tagName)); })) ph.classList.add('m-h'); } if ((AP.fold || ['reports', 'report']).indexOf(p) >= 0) fold(b, p + tabKey()); if (AP.after) AP.after(p, b); tabSeen(b); }
      appNav(); if (SHEET && !load) SHEET(); if (WANT != null && !load) back2();
    } finally { BUSY = false; if (OBS) OBS.takeRecords(); }
  }
  /** หน้าตั้งค่า: มีปุ่มบันทึกปุ่มเดียวทั้งหน้า → เป็นปุ่มหลักด้านล่าง · มีหลายการ์ด (หลายปุ่ม) → ปุ่มอยู่กับการ์ดของตัวเอง */
  function save1(b) {
    var l = Array.prototype.filter.call(b.querySelectorAll('button'), function (x) { return /^บันทึก/.test(x.textContent.replace(EMO, '').trim()) && !x.closest('.m-raw,.modal,.toolbar') && shown(x); });
    return l.length === 1 && !l[0].closest('table,li,.seg') ? l[0] : null;
  }
  /* ---------- 1.4 แถบหัวข้อ (แท็บ) ของแฟ้ม รายงาน และหน้าตั้งค่า: ค้างใต้แถบบน ----------
     แท็บจริงอยู่ในหน้าเดิม (ซ่อนไว้) และเป็นตัวสั่งงานจริง · AP.pin = {หน้า: ตัวเลือก | false} · ไม่บอก = .tabs ชั้นบนสุดของหน้าที่ไม่มีช่องค้นหา
     AP.lay = {หน้า: 's' ช่องค้นหา | 't' แท็บ | 'ts'} = แถบที่หน้านั้นมี ใช้จองที่ไว้ตอนโหลดครั้งแรก เนื้อหาจะได้ไม่กระโดด */
  var LAY = {}, TGO = null;
  function layK(p) { var x = SH.tabs.dataset.pg === p ? SH.tabs.querySelector('.on') : null; return p + '#' + (TGO ? TGO.i : x ? x.dataset.i : ''); }
  /** หน้าที่ควรมีช่องค้นหา/แท็บ (AP.lay) แต่ยังวาดไม่เสร็จ = กำลังโหลด */
  function pend(b, p) { var l = (AP.lay || {})[p]; if (!l || !AP.root || (l.indexOf('s') >= 0 ? ctl().q : tabSrc())) return false; return !!b.querySelector('[aria-busy=true],.loading,.phc-sk,.skeleton,.sk,.spinner') || b.textContent.replace(/\s+/g, '').length < 60; }
  function held(k, p) { var l = k === 't' ? LAY[p] : LAY[layK(p)]; if (l && l[k] != null) return l[k]; if (k === 's' && LAY[p]) return LAY[p].n || ''; return ((AP.lay || {})[p] || '').indexOf(k) < 0 ? '' : k === 's' ? find('ค้นหา', 'MK.q', '') : ' '; }
  function tabSrc() {
    var p = pageKey(), c = AP.pin && p in AP.pin ? AP.pin[p] : null; if (c === false || (c == null && SPEC && SPEC.sub)) return null;
    return Array.prototype.filter.call(RT().querySelectorAll(c || ':scope>.tabs'), function (t) { return !t.closest('.m-raw,.modal') && shown(t) && (!t.parentElement || t.parentElement === SH.box || t.classList.contains('m-pin') || t.getClientRects().length); })[0] || null;
  }
  function tabBtns(t) { return Array.prototype.filter.call(t.querySelectorAll('button,a,[role=tab]'), function (b) { return !b.hidden && getComputedStyle(b).display !== 'none' && /[\u0E00-\u0E7FA-Za-z0-9]/.test(b.textContent); }); }
  function tabOn(b) { return b.matches('.active,.on,[aria-selected=true],[aria-pressed=true]'); }
  function tabTx(b) { return Array.prototype.map.call(b.childNodes, function (n) { return n.nodeType === 1 && (n.hidden || /^(svg|style)$/i.test(n.tagName)) ? '' : n.nodeType === 1 && n.children.length ? tabTx(n) : n.textContent; }).join(' ').replace(EMG, '').replace(/\s*[›‹]\s*/g, ' ').replace(/\s+/g, ' ').trim(); }
  function pins(load, raw) {
    if (!AP || AP.light || !SH) return; var p = pageKey(), T = SH.tabs, t = MK.on && !raw ? tabSrc() : null;
    if (!t) { var h = load ? held('t', p) : ''; if (h && T.innerHTML !== h) T.innerHTML = h; T.hidden = !h; T.inert = true; return; }
    var now = tabDraw(T, t, p, function () { if (t.isConnected && MK.on && tabSrc() === t) pins(); }); if (now === false) return; LAY[p] = Object.assign({}, LAY[p], { t: T.innerHTML });
    if (TGO && now && Number(now.dataset.i) === TGO.i && Date.now() < TGO.t) { TGO = null; setTimeout(tabTop, 0); }
  }
  /** วาดแท็บจริง (t) ลงในแถบ T · ซ่อนตัวจริงไว้ · คืนปุ่มที่เลือกอยู่ (false = ไม่มีแท็บให้เลือก) · again = เรียกเมื่อแท็บจริงเปลี่ยน */
  function tabDraw(T, t, key, again) {
    var B = tabBtns(t); if (B.length < 2) { T.hidden = true; return false; } if (!t.matches('.m-h.m-pin')) t.classList.add('m-h', 'm-pin'); T.inert = false;
    var st = T.firstElementChild; if (!st || st.children.length !== B.length || T.dataset.pg !== key) { T.dataset.pg = key; T.innerHTML = '<div class="m-strip" role="tablist">' + B.map(function (b, i) { return '<button type="button" role="tab" data-me="1" data-i="' + i + '"></button>'; }).join('') + '</div>'; st = T.firstElementChild; }
    var was = st.querySelector('.on'), now = null; B.forEach(function (b, i) { var x = st.children[i], on = tabOn(b), tx = tabTx(b); if (x.textContent !== tx) x.textContent = tx; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); if (on) now = x; });
    T.hidden = false; if (now !== was) seen(0, T);
    if (!t._mt) { t._mt = 1; var ob = new MutationObserver(function () { again(); ob.takeRecords(); }); ob.observe(t, { attributes: true, subtree: true, childList: true, characterData: true, attributeFilter: ['class', 'aria-selected', 'aria-pressed', 'hidden'] }); }
    return now;
  }
  function tabGo(i) { var t = tabSrc(), b = t && tabBtns(t)[i]; if (!b) return; if (tabOn(b)) { tabTop(); return; } TGO = { i: i, t: Date.now() + 8000 }; WANT = null; b.click(); setTimeout(function () { if (MK.on) pins(!!RT().querySelector(':scope>[aria-busy=true]'), SH.box.classList.contains('m-raw')); }, 0); }
  /** กดหัวข้อแล้วเนื้อหาของหัวข้อนั้นเริ่มที่ขอบบน · ถ้าหัวข้ออยู่ใกล้ต้นหน้าอยู่แล้วให้กลับไปบนสุด */
  function tabTop() {
    var t = tabSrc(), n = null, x = t; if (!t) return; while (x && x !== SH.box && x !== RT()) { for (n = x.nextElementSibling; n && !n.getClientRects().length; n = n.nextElementSibling); if (n) break; x = x.parentElement; }
    if (!n) return; var y = Math.round(n.getBoundingClientRect().top - SH.box.getBoundingClientRect().top + SH.box.scrollTop - 12); if (y < SH.box.clientHeight * .45) y = 0; WANT = y; WAT = Date.now() + 2500; SH.box.scrollTop = y;
  }
  function btnOf(A, ab) { var t = typeof A.btn === 'function' ? A.btn() : A.btn; return t && !ab.disabled ? t : txt(ab); }
  function noteOf(A) { if (typeof A.note === 'function') return A.note(); if (A.live) { var e = RT().querySelector(A.live); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; } return A.note || ''; }
  function follow(ab, A) {
    if (!ab._mf) { ab._mf = 1; new MutationObserver(function () { if (!ab.isConnected || !SPEC || !SPEC.act) return; var b = SH.act.lastChild; b.disabled = ab.disabled; var t = btnOf(A, ab); if (b.textContent !== t) b.textContent = t; }).observe(ab, { attributes: true, attributeFilter: ['disabled'], childList: true, characterData: true, subtree: true }); }
    var e = A.live && RT().querySelector(A.live); if (e && !e._mf) { e._mf = 1; new MutationObserver(function () { if (e.isConnected) note(noteOf(A)); }).observe(e, { childList: true, characterData: true, subtree: true }); }
  }
  /** แท็บที่เลือกต้องมองเห็น */
  function tabSeen(b) { Array.prototype.forEach.call(b.querySelectorAll('.tabs,.m-tabs'), function (t) { var a = t.querySelector('.active,.on'); if (!a || t.scrollWidth <= t.clientWidth) return; var l = a.offsetLeft - t.offsetLeft, r = l + a.offsetWidth; if (r > t.clientWidth - 40 + t.scrollLeft || l < t.scrollLeft) t.scrollLeft = Math.max(0, l - (t.clientWidth - a.offsetWidth) / 2); }); }
  /** บรรทัดบอกจำนวน + ตัวกรองที่เลือก */
  function said(c) {
    var b = RT(), e = b.querySelector(':scope>.m-cn'); if (!c.q) { if (e) e.remove(); return; } var n = rowsN(), f = c.sel.filter(function (x, i) { return x.value !== defOf(x, i); }).map(function (x) { return (x.options[x.selectedIndex] || {}).textContent || ''; });
    var own = false; Array.prototype.forEach.call(b.querySelectorAll('p,small,span,div'), function (x) { if (x.children.length || x === e || x.closest('table,.card,.stat,.tabs,.m-late')) return; var t = x.textContent.trim(); if (/^[\d,]+ (ราย|รายการ|คน|งาน|ครั้ง|นัด|เด็ก|จุด|แผ่น|ใบ)$/.test(t)) x.classList.add('m-h'); else if (/(^|— )พบ [\d,]+/.test(t)) own = true; }); if (own) n = null;
    var h = (n == null ? '' : n + ' ' + ((AP.unit || {})[pageKey()] || 'รายการ')) + (f.length ? (n == null ? '' : ' · ') + f.join(' · ') : ''); var ca = (AP.cnAt || {})[pageKey()]; ca = !h && ca && b.querySelector(ca); if (ca) h = /กำลัง/.test(ca.textContent) ? 'กำลังโหลด…' : '0 ' + ((AP.unit || {})[pageKey()] || 'รายการ'); if (!h) { if (e) e.remove(); return; }
    if (!e) { e = document.createElement('div'); e.className = 'm-cn'; var t = b.querySelector('table.m-pc,table.m-tc'), at = t; while (at && at.parentNode !== b) at = at.parentNode; if (!at && ca) { at = ca; while (at.parentNode !== b) at = at.parentNode; } b.insertBefore(e, at || null); if (!at) { e.remove(); return; } } if (e.textContent !== h) e.textContent = h;
  }
  function app(cfg) {
    AP = cfg; BXO = Object.assign({}, cfg.opened); auto(); var b = shell().box, q = 0; root.classList.add('mk3');
    window.addEventListener('click', function () { if (CUR) CLK = { k: CUR, y: SH.box.scrollTop }; }, true);
    OBS = new MutationObserver(function (l) { if (!MK.on || BUSY) return; if (AP.root) { if (!q) { q = 1; requestAnimationFrame(function () { q = 0; frame(); }); } return; } if (l.some(function (x) { return x.target === b || (x.target.nodeType === 1 && x.addedNodes.length && !x.target.closest('.m-mr,.m-cn')); })) { if (l.some(function (x) { return x.target === b && Array.prototype.some.call(x.addedNodes, function (n) { return n.nodeType === 1 && !/^m-(cn|mr|none)/.test(n.className); }) || (x.target.closest && x.target.closest('.page-head,.toolbar')); })) frame(); else if (!q) { q = 1; Promise.resolve().then(function () { q = 0; var c = ctl(); BUSY = true; try { tidy(b); pins(false, b.classList.contains('m-raw')); said(c); if (c.q) findSet(c.q.value, c.sel.filter(function (e, i) { return e.value !== defOf(e, i); }).length || (c.box && BXO[pageKey()] ? '' : 0)); if (SHEET) SHEET(); } finally { BUSY = false; OBS.takeRecords(); } if (WANT != null) back2(); }); } } }); OBS.observe(b, { childList: true, subtree: true });
    var nv = document.querySelector(AP.navSel || '#nav'); if (nv) new MutationObserver(function () { if (MK.on && NAV && (AP.ready ? AP.ready() : ($S() || {}).user)) appNav(); }).observe(nv, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    MK.onChange = function () { var s = $S(); if (!(AP.ready ? AP.ready() : s && s.user)) return; b.classList.remove('m-legacy', 'm-ap', 'm-lst', 'm-sub', 'm-raw'); if (AP.redraw) AP.redraw(MK.on); else { var p = pageKey(); goTo(navOf(p) ? p : ((s && s.back) || (AP.nav[0] || [])[0])); } if (MK.on) frame(); };
    (AP.hook || []).forEach(function (n) { var f = window[n]; if (typeof f === 'function') window[n] = function () { var r = f.apply(this, arguments); frame(); return r; }; });
    if (AP.guard) MK.guard = AP.guard; if (AP.hold) MK.hold = AP.hold; frame();
  }
  /** หน้ารายงาน: แต่ละหัวข้อ (h3) ในการ์ดเป็นแถวพับได้ · เปิดหัวข้อแรกไว้ · จำหัวข้อที่เปิด */
  var FOPEN = {};
  function fold(root, key) {
    var n = 0; Array.prototype.forEach.call(root.querySelectorAll('.card'), function (c) {
      if (!Array.prototype.some.call(c.children, function (x) { return x.tagName === 'H3'; })) return; var cur = null, box = null;
      Array.prototype.slice.call(c.children).forEach(function (x) {
        if (x.tagName === 'H3') {
          var id = (key || '') + '|' + x.textContent.replace(/[0-9(].*$/, '').trim(), op = FOPEN[id] == null ? n === 0 : FOPEN[id]; n++;
          cur = document.createElement('section'); cur.className = 'm-fo' + (op ? ' open' : ''); box = document.createElement('div'); box.className = 'm-fc';
          var b = document.createElement('button'); b.type = 'button'; b.className = 'm-fh'; b.setAttribute('aria-expanded', op); b.innerHTML = '<span>' + x.innerHTML + '</span>' + icon('down', 20, 2.2);
          b.addEventListener('click', function () { var s = this.parentNode, o = s.classList.toggle('open'); FOPEN[id] = o; this.setAttribute('aria-expanded', o); });
          c.insertBefore(cur, x); cur.appendChild(b); cur.appendChild(box); x.remove();
        } else if (box) box.appendChild(x);
      });
      c.classList.add('m-fcard');
    });
  }
  var AUTO = false;
  function auto(o) {
    if (o) { AP = Object.assign({ light: 1 }, o); root.classList.add('mk3'); }
    if (AUTO) return; AUTO = true; root.classList.add('mk2');
    new MutationObserver(function (l) { if (!MK.on) return; var s = []; l.forEach(function (x) { var t = x.target; if (!x.addedNodes.length || !t.isConnected) return; if (t.tagName === 'BUTTON' && EMO.test(t.textContent)) { delete t.dataset.me; t = t.parentNode; } if (s.indexOf(t) < 0) s.push(t); }); s.forEach(tidy); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', function (e) { var r = MK.on && e.target.closest && e.target.closest('tr.m-tg'); if (r && !e.target.closest('button,a')) r.classList.toggle('open'); });
    tidy(document.body);
  }
  /** แผ่นฟอร์มเดิมที่หัว คำถาม ปุ่ม อยู่ในกล่องเลื่อนเดียวกัน → หัวกับแถวปุ่มนิ่ง เลื่อนเฉพาะคำถาม · foot = แถวปุ่ม (ไม่มี = ไม่มีแถวปุ่ม) */
  function sheet(w, foot) {
    if (!w || !w.children.length) return null; var d = w.querySelector(':scope>.m-shb'); if (d) return d; var k = Array.prototype.slice.call(w.children), f = foot && foot.parentNode === w ? foot : null;
    d = document.createElement('div'); d.className = 'm-shb'; w.insertBefore(d, k[1] || null); k.slice(1).forEach(function (x) { if (x !== f) d.appendChild(x); }); k[0].classList.add('m-shh'); if (f) { f.classList.add('m-shf'); w.appendChild(f); } w.classList.add('m-sht'); return d;
  }
  /* ---------- สแกน QR: กล้องหลัง → อ่านในเครื่อง (BarcodeDetector ถ้ามี · ไม่มีใช้ jsqr.js โหลดตอนกดสแกน) ---------- */
  var jsqrP = null;
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve();
    if (!jsqrP) jsqrP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = res; s.onerror = function () { jsqrP = null; rej(new Error('โหลดตัวอ่าน QR ไม่สำเร็จ')); }; document.head.appendChild(s); });
    return jsqrP;
  }
  /** o = {title, hint, manual:'ข้อความปุ่ม', onManual:fn, onText:function(text){ return true ถ้าใช้ได้ | ข้อความเตือน }} */
  function scan(o) {
    var d = document.createElement('div'), stop = false, stream = null, track = null, lastBad = 0;
    d.className = 'm-sc'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', o.title);
    d.innerHTML = '<video playsinline muted autoplay></video><div class="tp"><button type="button" class="m-ib" data-a="x" aria-label="ปิดกล้อง">' + icon('x') + '</button><b>' + esc(o.title) + '</b><button type="button" class="m-ib" data-a="t" aria-label="ไฟฉาย" hidden>' + icon('bolt') + '</button></div>' +
      '<div class="md"><div class="m-fr"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 24V13A10 10 0 0 1 13 3h11M76 3h11a10 10 0 0 1 10 10v11M97 76v11a10 10 0 0 1-10 10H76M24 97H13A10 10 0 0 1 3 87V76"/></svg><i></i></div></div>' +
      '<div class="bt"><p role="status">กำลังเปิดกล้อง…</p><button type="button" data-a="m">' + esc(o.manual || 'ค้นหาเอง') + '</button></div>';
    document.body.appendChild(d);
    var v = d.querySelector('video'), msg = d.querySelector('.bt p'), torch = d.querySelector('[data-a=t]'), on = false;
    function say(t, er) { msg.textContent = t; msg.className = er ? 'er' : ''; }
    function end() { stop = true; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); d.remove(); document.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', end); }
    function vis() { if (document.hidden) end(); }   // สลับแอป = ปิดกล้องทันที
    document.addEventListener('visibilitychange', vis); window.addEventListener('pagehide', end);
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 't') { on = !on; track.applyConstraints({ advanced: [{ torch: on }] }).catch(function () {}); return; }
      end(); if (b.dataset.a === 'm' && o.onManual) o.onManual();
    });
    function got(t) {
      if (stop) return true;
      var r = o.onText(t, end);
      if (r === true) { buzz(60); return true; }
      if (Date.now() - lastBad > 1500) { lastBad = Date.now(); say(r || 'QR นี้ใช้กับระบบนี้ไม่ได้', true); buzz(120); setTimeout(function () { if (!stop) say(o.hint); }, 2600); }
      return false;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say('เบราว์เซอร์นี้เปิดกล้องไม่ได้ · ใช้แอปกล้องของมือถือสแกนแทนได้', true); return { end: end }; }
    var det = null;
    var ready = ('BarcodeDetector' in window ? BarcodeDetector.getSupportedFormats().then(function (f) { if (f.indexOf('qr_code') >= 0) det = new BarcodeDetector({ formats: ['qr_code'] }); }).catch(function () {}) : Promise.resolve())
      .then(function () { return det ? null : loadJsQR(); });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }).then(function (s) {
      stream = s; if (stop) { s.getTracks().forEach(function (t) { t.stop(); }); return null; }
      v.srcObject = s; track = s.getVideoTracks()[0];
      try { if (track.getCapabilities && track.getCapabilities().torch) torch.hidden = false; } catch (e) {}
      return Promise.all([v.play(), ready]);
    }).then(function (x) {
      if (!x || stop) return; say(o.hint);
      var cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
      (function tick() {
        if (stop) return;
        var go = function () { setTimeout(tick, 140); };
        if (v.readyState < 2 || !v.videoWidth) return go();
        if (det) { det.detect(v).then(function (r) { if (r && r[0] && r[0].rawValue && got(r[0].rawValue)) return; go(); }, function () { det = null; loadJsQR().then(go, function (e) { say(e.message, true); }); }); return; }
        var side = Math.min(v.videoWidth, v.videoHeight), out = Math.min(480, side); cv.width = cv.height = out;   // อ่านเฉพาะส่วนกลางภาพ
        g.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, out, out);
        var im = g.getImageData(0, 0, out, out), r = window.jsQR(im.data, out, out, { inversionAttempts: 'dontInvert' });
        if (r && r.data && got(r.data)) return; go();
      })();
    }).catch(function (e) {
      if (stop) return; var n = e && e.name;
      say(n === 'NotAllowedError' || n === 'SecurityError' ? 'ยังไม่ได้อนุญาตให้ใช้กล้อง · เปิดสิทธิ์กล้องในการตั้งค่าเบราว์เซอร์ หรือใช้แอปกล้องสแกนแทน' : (n === 'NotFoundError' ? 'ไม่พบกล้องในเครื่องนี้' : (n === 'NotReadableError' ? 'กล้องถูกแอปอื่นใช้อยู่ ปิดแอปนั้นแล้วลองใหม่' : (e && e.message) || 'เปิดกล้องไม่สำเร็จ')), true);
      d.querySelector('.m-fr').style.visibility = 'hidden';
    });
    return { end: end };
  }

  /* แถบตัวกรอง: ลากด้วยเมาส์ + ล้อเมาส์ (นิ้วใช้การเลื่อนของเครื่อง) */
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || !e.target.closest) return;
    var el = e.target.closest('.m-strip'); if (!el) return;
    var x0 = e.clientX, s0 = el.scrollLeft, mv = false;
    function mm(v) { var dx = v.clientX - x0; if (Math.abs(dx) > 5) mv = true; if (mv) el.scrollLeft = s0 - dx; }
    function up() { window.removeEventListener('pointermove', mm); window.removeEventListener('pointerup', up); if (!mv) return; var k = function (c) { c.stopPropagation(); c.preventDefault(); }; el.addEventListener('click', k, true); setTimeout(function () { el.removeEventListener('click', k, true); }, 0); }
    window.addEventListener('pointermove', mm); window.addEventListener('pointerup', up);
  });
  document.addEventListener('wheel', function (e) { var el = e.target.closest && e.target.closest('.m-strip'); if (!el || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; var b = el.scrollLeft; el.scrollLeft += e.deltaY; if (el.scrollLeft !== b) e.preventDefault(); }, { passive: false });
  /* แป้นพิมพ์มือถือขึ้น: แถบอยู่ที่เดิม (อยู่หลังแป้นพิมพ์) · เผื่อที่ว่างท้ายหน้าแล้วเลื่อนช่องที่กรอกขึ้นมาให้เห็น */
  function typing(t) { return t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && !/^(checkbox|radio|file|button|range|color)$/.test(t.type) && !t.readOnly; }
  var KB = null;
  function kbBox(t) {
    var m = t.closest('.modal,[role=dialog],dialog'); for (var e = t.parentElement; e && e !== document.documentElement; e = e.parentElement) { if (/(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.clientHeight > 90 && !/^(TEXTAREA|SELECT)$/.test(e.tagName)) return e; if (e === m) return null; }
    return null;
  }
  function kbOff() { if (KB) KB.classList.remove('mk-kbx'); KB = null; root.classList.remove('mk-kb'); }
  document.addEventListener('focusin', function (e) {
    var still = MK.on || root.classList.contains('gw7-still') || root.classList.contains('mk-still'), x = e.target;
    if (!still || !typing(x) || x.closest('.m-subbar,.m-top') || !(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
    var b = kbBox(x); if (!b) return; if (KB && KB !== b) KB.classList.remove('mk-kbx'); KB = b; b.classList.add('mk-kbx'); root.classList.add('mk-kb');
    var r = x.getBoundingClientRect(), top = Math.max(0, b.getBoundingClientRect().top), H = window.innerHeight;
    if (r.bottom > H * .46) { if (SH && b === SH.box) WANT = null; b.scrollTop += r.top - top - Math.min(72, Math.max(8, H * .46 - top - r.height)); }
  });
  document.addEventListener('focusout', function () { setTimeout(function () { if (!typing(document.activeElement)) kbOff(); }, 80); });

  /* ---------- 1.5 ไอคอนเมนูในระบบ: รูปชุดเดียวกับหน้าหลัก (icons.js ของหน้าแอป) ใช้ทั้งคอมและมือถือ ----------
     จับคู่ด้วยชื่อไฟล์ของระบบ + ชื่อหน้า · ไม่มีรูปในชุด / เปิดหน้านี้เดี่ยว ๆ = ไอคอนเดิม · แถบล่างและปุ่มบนมือถือยังเป็นเส้น */
  var HM = window.MK_SHELL && window.parent === window;   // หน้าแอปหลัก (ระบบแบบสอบถามกลางตั้ง MK_SHELL ด้วยแต่เป็นเว็บลูก)
  var PK = HM ? 'home' : (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  function PI() { var w = null; try { w = HM ? window : window.parent !== window ? window.parent : null; return w && w.PHC37Icons && w.PHC37Icons.nav ? w.PHC37Icons : null; } catch (e) { return null; } }
  var PCS = {};
  function pic(k) { var I = PI(), n = I && k && I.nav(PK, k), x = n && I.part(n);
    if (!x) return ''; if (!PCS[x.id]) { PCS[x.id] = 1; var c = document.createElement('style'); c.textContent = x.css; document.head.appendChild(c); }
    return '<span class="phi" aria-hidden="true">' + x.svg + '</span>'; }
  var SIDE = '.sidebar [data-page],.sidebar [data-view],.sidebar [data-tab],.side .nav [data-v],.sb .nv[data-page]', SLOT = '.ico,.nav-icon,.menu-icon,.rw-ri,.ic';
  function pics() {
    Array.prototype.forEach.call(document.querySelectorAll(SIDE), function (b) {
      var s = b.querySelectorAll(SLOT), k = b.dataset.page || b.dataset.view || b.dataset.tab || b.dataset.v; if (!s.length || b.querySelector('.phi')) return;
      var h = pic(k); if (!h) return; b.classList.add('cute', 'has-pic');
      Array.prototype.forEach.call(s, function (x, i) { if (x.classList.contains('rw-ri')) { var g = x.querySelector('svg'); if (g) g.outerHTML = i ? pic(k) : h; } else { x.innerHTML = i ? pic(k) : h; x.classList.add('pic'); } });
    });
  }
  /** แถวในหน้า/แผ่น "เพิ่มเติม" (.m-it) ที่พาไปหน้าอื่นของระบบ */
  function rowPics(root) {
    if (!root || !PI()) return;
    Array.prototype.forEach.call(root.querySelectorAll('button.m-it'), function (b) {
      if (b.querySelector('.phi')) return;
      var m = /(?:^|[;.])(?:go|goTo|showPage|setPage)\('([\w-]+)'\)/.exec(b.getAttribute('onclick') || ''), h = pic(b.dataset.k || b.dataset.p || b.dataset.g || (m && m[1])); if (!h) return;
      var q = b.querySelector('.m-sq'), g = q ? null : b.querySelector('svg'); if (q) { if (q.querySelector('img')) return; q.className = 'm-sq m-pic'; q.innerHTML = h; } else if (g && g.parentNode === b) { g.outerHTML = '<span class="m-pic">' + h + '</span>'; b.parentNode.classList.add('m-pics'); }
    });
    Array.prototype.forEach.call(root.querySelectorAll('.m-pics>button.m-it'), function (b) { var g = b.firstElementChild; if (g && g.tagName.toLowerCase() === 'svg') { var x = document.createElement('span'); x.className = 'm-pic m-ln'; b.insertBefore(x, g); x.appendChild(g); } });
  }
  function picOn() {
    if (!PI()) return; pics();
    var t = 0, a = document.querySelector('.sidebar,.side,.sb'), w = a && !a.classList.contains('sb') ? a : document.getElementById('app') || document.body;   // เมนูที่วาดใหม่ทั้งชุด → ใส่รูปอีกครั้ง
    new MutationObserver(function () { if (!t) t = requestAnimationFrame(function () { t = 0; pics(); }); }).observe(w, { childList: true, subtree: w === a });
  }
  if (!HM) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', picOn); else picOn(); }
  var MK = window.MK = { on: false, detect: detect, esc: esc, icon: icon, strip: strip, bar: bar, none: none, nav: nav, page: page, act: act, note: note, put: put, ask: ask, steps: steps, forget: forget, back: goBack, leave: leave, done: done, scan: scan, buzz: buzz, find: find, findSet: findSet, filters: filters, filtN: filtN, list: list, listReset: listReset, card: card, tag: tag, tel: tel, menu: menu, pic: pic, rows: rowPics, fold: fold, sheet: sheet, tabDraw: tabDraw, tabBtns: tabBtns, auto: auto, app: app, frame: frame, go: function (k) { window.closeModal(); goTo(k); }, q: appQ, enter: function () { if (AP && QT) fire(); }, bx: boxGo, filt: appFilt, step: function (i) { var e = RT().querySelector((AP.step || {})[pageKey()]), x = e && tabBtns(e)[i]; if (x) x.click(); }, hd: function (i) { window.closeModal(); HD[i].click(); }, tidy: tidy, guard: null, hold: null, onChange: null,
    box: function () { return shell().box; },
    /** ตั้งโหมดตามขนาดจอ · คืน true ถ้าโหมดเปลี่ยน */
    apply: function () {
      var v = detect(), ch = v !== MK.on; MK.on = v; root.classList.toggle('mk', v); root.classList.toggle('mk-fix', v);
      if (ch && !v && SH) { SH.tabs.hidden = SH.sub.hidden = SH.act.hidden = SH.top.hidden = true; root.classList.remove('mk-act'); CUR = ''; drawTop(); }
      return ch;
    } };
  if (!window.MK_SHELL) MK.apply();   /* โครงหลัก PHC37: shell-m.js เปิดเองเฉพาะหน้ากลาง */
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (MK.hold && MK.hold()) return; if (MK.apply()) { if (MK.onChange) MK.onChange(); } else if (MK.on && SPEC) drawTop(); }, 200); });
})();

/* วันหยุดราชการชุดกลาง (1.6.0 · 2 ม.ค. 2570): เลือกวันนัดตรงวันหยุด → บอกใต้ช่องทันที (ไม่ห้ามบันทึก) · ปฏิทินทำเครื่องหมายวันหยุด
 * ใช้กับทุกระบบที่เปิดในหน้าหลัก · คลินิกเด็กดีมีของตัวเองอยู่แล้ว · วัคซีนดูวันปิดจากหน้าจอง */
(function () {
  'use strict';
  var P = null; try { P = window.parent !== window && window.parent.PHC37; } catch (e) {}
  if (!P || !P.holidays || /\/(vac|svy|wbc|omrs)\.html/.test(location.pathname)) return;
  var H = null, tm = 0, tm2 = 0, YES = /นัด|ครั้งถัดไป|ครั้งต่อไป|เยี่ยม|กำหนด|แจก|รอบ|ติดตาม|อบรม|ประชุม|สำรวจ|ตรวจซ้ำ|วันที่จะ/, NO = /หมดอายุ|วันเกิด|ผลิต/;
  function key(e) {
    var v = e.getAttribute('data-key') || e.value || '', m;
    if ((m = /^(\d{4}-\d{2}-\d{2})/.exec(v))) return m[1];
    if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(v))) return (Number(m[3]) > 2400 ? Number(m[3]) - 543 : m[3]) + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return '';
  }
  function scan() {
    if (!H) return; var t = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    [].forEach.call(document.querySelectorAll('.date-field input,.thai-date-control input,input[type=date]'), function (e) {
      var w = e.closest('.date-field,.thai-date-control') || (e.nextElementSibling && /thd/.test(e.nextElementSibling.className || '') ? e.nextElementSibling : e), f = w.parentNode && w.parentNode.closest ? w.parentNode.closest('[class*=field],label,td,.form-row') : null, k = key(e), n = k >= t ? H[k] : '', old = w.nextElementSibling && w.nextElementSibling.classList.contains('mk-hol') ? w.nextElementSibling : null;
      if (n) { var lb = f ? (f.querySelector('label') || f).textContent : ''; if (!YES.test(lb) || NO.test(lb)) n = ''; }
      if (!n) { if (old) old.remove(); return; }
      if (!old) { old = document.createElement('div'); old.className = 'mk-hol'; old.setAttribute('role', 'status'); w.insertAdjacentElement('afterend', old); }
      var x = 'ตรงวันหยุด: ' + n; if (old.textContent !== x) old.textContent = x;
    });
    [].forEach.call(document.querySelectorAll('#calPop button[onclick*="setDate("]'), function (b) { var m = /'(\d{4}-\d{2}-\d{2})'/.exec(b.getAttribute('onclick')); if (m && H[m[1]] && !b.closest('.cal-foot')) { b.classList.add('mk-hd'); b.title = H[m[1]]; } });
    [].forEach.call(document.querySelectorAll('.thd-pop button[data-d]'), function (b) { var n = H[b.getAttribute('data-d')]; if (n) { b.classList.add('mk-hd'); b.title = n; } });
    var T = null; try { T = typeof THAI_DATE_PICKER !== 'undefined' ? THAI_DATE_PICKER : null; } catch (e) {}
    if (T) [].forEach.call(document.querySelectorAll('.thai-calendar-day:not(.blank)'), function (b) { var n = H[T.year + '-' + ('0' + (T.month + 1)).slice(-2) + '-' + ('0' + b.textContent.trim()).slice(-2)]; if (n) { b.classList.add('mk-hd'); b.title = n; } });
  }
  function soon() { clearTimeout(tm); clearTimeout(tm2); tm = setTimeout(scan, 160); tm2 = setTimeout(scan, 1100); }
  function start() { P.holidays().then(function (o) { H = o; if (!Object.keys(o).length) return; var s = document.createElement('style'); s.textContent = '.mk-hol{margin-top:6px;padding:6px 10px;border-radius:8px;background:#FFF1E2;color:#7A3E00;font-size:15px;font-weight:600;line-height:1.4}#calPop button.mk-hd:not(.sel),.thd-pop button.mk-hd:not(.s),.thai-calendar-day.mk-hd:not(.selected){color:#B42318;font-weight:700;box-shadow:inset 0 -3px 0 #F2B8A0}'; document.head.appendChild(s); ['click', 'change', 'input'].forEach(function (ev) { document.addEventListener(ev, soon, true); }); soon(); }); }
  if (document.readyState === 'complete') setTimeout(start, 1500); else window.addEventListener('load', function () { setTimeout(start, 1500); });
})();
