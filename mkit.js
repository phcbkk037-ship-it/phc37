/* PHC37 MKIT 1.0.0 (PWA 2.66.0 · 22/12/2569) — ชุดกลางหน้าจอมือถือ แบบ A+C ใช้ร่วมทุกระบบ (คู่กับ mkit.css)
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
    pc: 'M3 4h18v12H3zM9 20h6M12 16v4', warn: 'M12 4 2.500 20h19zM12 10v4M12 17h.01', print: 'M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z'
  };
  function icon(k, s, w) { return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + (I[k] || k) + '"/></svg>'; }
  /** o = {title, sub, back:'คำสั่ง', step, right:html, extra:html, tall} · title/sub เป็นข้อความธรรมดา */
  function head(o) {
    return '<div class="m-hd' + (o.tall ? ' m-tall' : '') + '"><div class="m-hr">' + (o.back ? '<button type="button" class="m-ib" aria-label="' + esc(o.backLabel || 'กลับ') + '" onclick="' + esc(o.back) + '">' + icon('back') + '</button>' : '') +
      '<div>' + (o.subTop && o.sub ? '<p>' + esc(o.sub) + '</p>' : '') + '<h1>' + esc(o.title) + '</h1>' + (!o.subTop && o.sub ? '<p>' + esc(o.sub) + '</p>' : '') + '</div>' + (o.step ? '<span class="m-step">' + esc(o.step) + '</span>' : '') + (o.right || '') + '</div>' + (o.extra || '') + '</div>';
  }
  /** แถบตัวกรอง: items = [[ค่า, ข้อความ]] · fn = ชื่อฟังก์ชันที่รับค่า */
  function strip(items, cur, fn, label) {
    return '<div class="m-strip" role="group" aria-label="' + esc(label || 'ตัวกรอง') + '">' + items.map(function (x) {
      return '<button type="button" class="' + (String(cur) === String(x[0]) ? 'on' : '') + '" aria-pressed="' + (String(cur) === String(x[0])) + '" data-v="' + esc(x[0]) + '" onclick="' + fn + '(this.dataset.v)">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }
  /** หลังวาดหน้า: เลื่อนตัวที่เลือกให้เห็น (เลื่อนเฉพาะแถบ ไม่เลื่อนหน้า) */
  function after() {
    [].forEach.call(document.querySelectorAll('.m-strip'), function (el) { var b = el.querySelector('.on'); if (b) el.scrollLeft = Math.max(0, b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2); });
  }
  function bar(n, done) { var h = '<div class="m-bar" aria-hidden="true" style="grid-template-columns:repeat(' + n + ',minmax(0,1fr))">'; for (var i = 0; i < n; i++) h += '<i class="' + (i < done ? 'on' : '') + '"></i>'; return h + '</div>'; }
  function none(ic, t) { return '<div class="m-none m-en">' + icon(ic, 54, 1.4) + esc(t) + '</div>'; }
  /** เมนูล่าง: items = [{k, t, ic, n, go:'คำสั่ง', plus:1, wide:1}] */
  function nav(items, cur) {
    if (!NAV) { NAV = document.createElement('nav'); NAV.className = 'm-nav'; NAV.setAttribute('aria-label', 'เมนูหลัก'); NAV.setAttribute('data-fx', 'off'); document.body.appendChild(NAV); }
    NAV.innerHTML = items.map(function (x) {
      var on = x.k === cur, at = ' type="button" data-k="' + esc(x.k) + '" onclick="' + esc(x.go) + '"' + (on ? ' aria-current="page"' : '');
      if (x.wide) return '<button' + at + ' class="wd">' + icon('plus', 22, 2.6) + esc(x.t) + '</button>';
      if (x.plus) return '<button' + at + ' aria-label="' + esc(x.t) + '"><span class="pl">' + icon('plus', 26, 2.6) + '</span></button>';
      return '<button' + at + ' class="' + (on ? 'on' : '') + '">' + icon(x.ic, 23) + esc(x.t) + (x.n ? '<em>' + esc(x.n) + '</em>' : '') + '</button>';
    }).join('');
  }
  function noNav(on) { root.classList.toggle('mk-nonav', !!on); }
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
  /** ของลอยจากปุ่มไปที่ตะกร้า */
  function fly(from, to, html, cls) {
    if (RM.matches || !from || !from.animate) { hit(to); return; }
    var a = from.getBoundingClientRect(), b = to ? to.getBoundingClientRect() : { left: 26, top: innerHeight - 74, width: 48, height: 48 };
    var el = document.createElement('span'); el.className = 'm-fly ' + (cls || 'm-c-b'); el.setAttribute('aria-hidden', 'true'); el.innerHTML = html;
    var x = a.left + a.width / 2 - 27, y = a.top - 70; el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.appendChild(el);
    el.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .85 }, { transform: 'translate(' + (b.left + b.width / 2 - 27 - x) + 'px,' + (b.top + b.height / 2 - 27 - y) + 'px) scale(.35) rotate(200deg)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.5,-.25,.7,1)' }).onfinish = function () { el.remove(); hit(document.querySelector('.m-cart .bk')); };
  }
  function hit(el) { if (!el) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }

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
  /* แป้นพิมพ์ขึ้น = ซ่อนเมนูล่าง ไม่ให้บังช่องกรอก */
  function typing(t) { return t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && !/^(checkbox|radio|file|button)$/.test(t.type) && !t.readOnly; }
  document.addEventListener('focusin', function (e) { if (MK.on && typing(e.target)) root.classList.add('mk-kb'); });
  document.addEventListener('focusout', function () { setTimeout(function () { if (!typing(document.activeElement)) root.classList.remove('mk-kb'); }, 80); });

  var MK = window.MK = { on: false, esc: esc, icon: icon, head: head, strip: strip, after: after, bar: bar, none: none, nav: nav, noNav: noNav, done: done, fly: fly, scan: scan, buzz: buzz, hold: null, onChange: null,
    /** ตั้งโหมดตามขนาดจอ · คืน true ถ้าโหมดเปลี่ยน */
    apply: function () { var v = detect(), ch = v !== MK.on; MK.on = v; root.classList.toggle('mk', v); if (NAV) NAV.style.display = v ? '' : 'none'; return ch; } };
  MK.apply();
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (MK.hold && MK.hold()) return; if (MK.apply() && MK.onChange) MK.onChange(); }, 200); });
})();
