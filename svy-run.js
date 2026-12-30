/* PHC37 PWA — svy-run.js (PHC37-SVY-RUN-1.5.1 · 29 ธ.ค. 2569 · 1.5.1 หน้าแรกไม่แสดงชื่อผู้ดูรายตำแหน่ง · 1.5.0 ข้อถามตำแหน่ง: เลือกจากรายการ + แจ้งผู้ตอบตรง ๆ ในหน้าแรกก่อนยินยอม · 1.4.1 หัวและแถบปุ่มล่างอยู่กับที่ เลื่อนเฉพาะคำถาม · ตัวเลือกทุกข้อเป็นแถวแบบเดียวกัน ไม่ยุบ ไม่ดันข้ออื่น · 1.4.0 ตอบทีละหมวด (ชุดยาว) · พักแล้วทำต่อ (เก็บในเครื่อง 7 วัน) · คำถามตัวเลข · ประโยคที่ผู้สร้างแก้เอง · ขอให้ติดต่อกลับก่อนส่ง · 1.3.0 อื่น ๆ (ระบุ) · ข้อที่มีเงื่อนไขแสดงในหน้าเดียวกับข้อที่ติ๊ก · คำถามวันที่ (พ.ศ.) · เบอร์โทรติดต่อกลับ (Edge 2.44.0) · 1.2.0 ตัวอย่างสดในตัวสร้าง (opt.start · opt.noScroll) · 1.1.0 ธีมตามกลุ่มงาน 9 แบบ + หน้าประเมินเจ้าหน้าที่รายบุคคล · 1.0.0 23 พ.ย. 2569) : ตัวแสดงหน้าตอบแบบสอบถาม (ใช้ร่วม survey.html ประชาชน + svy.html เจ้าหน้าที่)
 * ผู้ใช้ตัดสินใจ 23 พ.ย.: ทีละข้อทีละหน้าจอ · โหมดสดใส/เรียบ · หมอน้อย A/B/D · หน้าอารมณ์ 5 หรือ 3 หน้า + ดาวแบบมีมิติ + ระดับคำ
 *   คะแนนต่ำ = หมอน้อยพยักหน้ารับฟัง + ข้อความ "ขอบคุณที่แสดงความคิดเห็น" (ผู้สร้างตั้งข้อความเองได้) — ไม่ให้ความสนุกบิดคำตอบ
 *   ไม่ใส่เสียง · สั่นเบา ๆ (Android) · ปิดการเคลื่อนไหวเมื่อเครื่องตั้ง "ลดการเคลื่อนไหว"
 * ใช้: SvyRun.mount(กล่อง, ข้อมูลจาก svy.form/svy.pubForm, { submit(payload) → Promise<res>, kiosk, onDone, doneLabel })
 * ข้อความจากผู้สร้างใส่ด้วย textContent เท่านั้น */
(function () {
  'use strict';
  var INK = '#3F2617';
  var BRAND = 'ศบส.37 ประสงค์ - สุดสาคร ตู้จินดา';
  var FACE_L5 = ['ไม่พอใจมาก', 'ไม่พอใจ', 'เฉย ๆ', 'พอใจ', 'พอใจมาก'];
  var FACE_L3 = ['ไม่พอใจ', 'เฉย ๆ', 'พอใจ'];
  var LEVEL_L = ['น้อยที่สุด', 'น้อย', 'ปานกลาง', 'มาก', 'มากที่สุด'];
  var REDUCE = false;
  try { REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var gid = 0;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; }
  function html(tag, cls, markup) { var e = el(tag, cls); e.innerHTML = markup; return e; }
  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  // ---------- หมอน้อย (ออกแบบเอง) ----------
  function mzEyes(m, dy) {
    dy = dy || 0; var y = 46 + dy;
    if (m === 'happy') return '<g class="sr-eyes"><path d="M37 ' + y + ' Q42 ' + (y - 6) + ' 47 ' + y + ' M53 ' + y + ' Q58 ' + (y - 6) + ' 63 ' + y + '" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
    return '<g class="sr-eyes"><ellipse cx="42" cy="' + y + '" rx="3.4" ry="4.4" fill="' + INK + '"/><ellipse cx="58" cy="' + y + '" rx="3.4" ry="4.4" fill="' + INK + '"/><circle cx="43.3" cy="' + (y - 1.7) + '" r="1.3" fill="#fff"/><circle cx="59.3" cy="' + (y - 1.7) + '" r="1.3" fill="#fff"/></g>';
  }
  function mzMouth(m) {
    if (m === 'happy') return '<path d="M41 55 Q50 67 59 55Z" fill="' + INK + '"/><ellipse cx="50" cy="61" rx="4.6" ry="2.4" fill="#FF7B7B"/>';
    if (m === 'listen') return '<path d="M45 57 Q50 60 55 57" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    return '<path d="M43 56 Q50 63 57 56" stroke="' + INK + '" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  }
  function mzCheeks() { return '<ellipse cx="35" cy="54" rx="4.5" ry="2.8" fill="#FF8A8A" opacity=".45"/><ellipse cx="65" cy="54" rx="4.5" ry="2.8" fill="#FF8A8A" opacity=".45"/>'; }
  function mzDefs(id) {
    return '<defs><radialGradient id="sk' + id + '" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFE8D3"/><stop offset="1" stop-color="#F0B588"/></radialGradient>' +
      '<linearGradient id="ct' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8E4DC"/></linearGradient>' +
      '<radialGradient id="ht' + id + '" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#FFB3C4"/><stop offset=".6" stop-color="#FF5C80"/><stop offset="1" stop-color="#C9294F"/></radialGradient>' +
      '<radialGradient id="hl' + id + '"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  }
  function mzSteth(c) { return '<path d="M40 76 Q34 92 44 97" stroke="' + c + '" stroke-width="2.6" fill="none"/><circle cx="45" cy="98" r="3.6" fill="#C9D3DC" stroke="' + c + '" stroke-width="1.6"/>'; }
  function mascotSvg(kind, m) {
    var id = 'm' + (gid++);
    var sh = '<ellipse cx="50" cy="107" rx="26" ry="3" fill="#000" opacity=".1"/>';
    if (kind === 'D') {
      return '<svg viewBox="0 0 100 110" aria-hidden="true">' + mzDefs(id) + '<ellipse cx="50" cy="107" rx="22" ry="3" fill="#000" opacity=".1"/><g class="sr-who">' +
        '<path d="M40 92 L38 104 M60 92 L62 104" stroke="#C9294F" stroke-width="5" stroke-linecap="round"/>' +
        '<g class="sr-arm"><path d="M80 52 Q90 46 88 34" stroke="#FF5C80" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="88" cy="32" r="4.6" fill="#fff" stroke="#E6B8C4"/></g>' +
        '<path d="M20 52 Q10 54 12 66" stroke="#FF5C80" stroke-width="7" stroke-linecap="round" fill="none"/>' +
        '<g class="sr-head sr-breathe"><path d="M50 96 Q14 72 14 44 Q14 22 32 22 Q44 22 50 34 Q56 22 68 22 Q86 22 86 44 Q86 72 50 96Z" fill="url(#ht' + id + ')"/>' +
        '<ellipse cx="32" cy="34" rx="10" ry="6" fill="url(#hl' + id + ')" transform="rotate(-25 32 34)"/><path d="M18 30 Q50 20 82 30" stroke="#9AA7B2" stroke-width="2.4" fill="none"/>' +
        '<circle cx="50" cy="24" r="6" fill="#DDE4EA" stroke="#9AA7B2" stroke-width="1.5"/><circle cx="48.5" cy="22.5" r="1.8" fill="#fff"/>' +
        '<path d="M34 70 Q30 84 40 88" stroke="#2F4B66" stroke-width="2.4" fill="none"/><circle cx="41" cy="88.5" r="3.4" fill="#C9D3DC" stroke="#2F4B66" stroke-width="1.4"/>' +
        mzEyes(m, 4) + '<g transform="translate(0 6)">' + mzMouth(m) + '</g>' +
        '<ellipse cx="33" cy="60" rx="4.5" ry="2.8" fill="#fff" opacity=".35"/><ellipse cx="67" cy="60" rx="4.5" ry="2.8" fill="#fff" opacity=".35"/></g></g></svg>';
    }
    var girl = kind === 'B';
    var coatLine = girl ? '#D9C4CC' : '#B9CBBF', collar = girl ? '#FFB3C4' : '#7FC8A0', sleeve = girl ? '#F3ECEF' : '#E6EEE9';
    var hair = girl
      ? '<circle cx="78" cy="34" r="9" fill="#5A3A2A"/><path d="M75 26 Q86 20 88 30" stroke="#FF8FB1" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : '';
    var hairTop = girl
      ? '<path d="M23 50 Q20 18 50 17 Q80 18 77 50 Q74 34 62 29 Q50 36 34 30 Q26 36 23 50Z" fill="#5A3A2A"/><g transform="translate(36 25)"><rect x="-4" y="-1.4" width="8" height="2.8" rx="1" fill="#FF5C80"/><rect x="-1.4" y="-4" width="2.8" height="8" rx="1" fill="#FF5C80"/></g>'
      : '<path d="M24 42 Q25 16 50 16 Q75 16 76 42 Q70 28 50 27 Q32 27 24 42Z" fill="#3B2A20"/><circle cx="50" cy="26" r="7" fill="#DDE4EA" stroke="#9AA7B2" stroke-width="1.6"/><circle cx="48" cy="24" r="2" fill="#fff"/>';
    return '<svg viewBox="0 0 100 110" aria-hidden="true">' + mzDefs(id) + sh + '<g class="sr-who"><g class="sr-breathe">' +
      '<path d="M24 106 Q24 78 50 74 Q76 78 76 106Z" fill="url(#ct' + id + ')" stroke="' + coatLine + '"/><path d="M43 75 L50 88 L57 75" fill="' + collar + '"/>' +
      '<line x1="50" y1="88" x2="50" y2="106" stroke="' + coatLine + '"/>' + mzSteth(girl ? '#D4537E' : '#2F4B66') +
      (girl ? '' : '<rect x="58" y="90" width="9" height="7" rx="1.5" fill="#E9F2EC" stroke="#B9CBBF"/>') + '</g>' +
      '<g class="sr-arm"><path d="M72 84 Q84 74 82 60" stroke="' + sleeve + '" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="82" cy="58" r="5.2" fill="#F2C29A"/></g>' +
      '<g class="sr-head">' + hair + '<circle cx="50" cy="46" r="26" fill="url(#sk' + id + ')"/>' + hairTop + mzCheeks() + mzEyes(m) + mzMouth(m) + '</g></g></svg>';
  }

  // ---------- หน้าอารมณ์ / ดาว (มีมิติ) ----------
  var FC = { 1: ['#FF8A7A', '#E53935', '#A61B1B'], 2: ['#FFB570', '#F57C1F', '#B4500C'], 3: ['#FFE680', '#F5C518', '#B8860B'], 4: ['#C8F07A', '#8BC34A', '#4E7F1E'], 5: ['#7EE08F', '#2EAD4B', '#17702C'] };
  function faceSvg(s) {
    var id = 'f' + (gid++), c = FC[s], l = c[0], m = c[1], d = c[2], brow = '', mouth = '', extra = '';
    if (s === 1) { brow = '<path d="M17 20 L25 24 M47 20 L39 24" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>'; mouth = '<path d="M21 48 Q32 36 43 48 Q32 44 21 48Z" fill="' + INK + '"/>'; }
    if (s === 2) { brow = '<path d="M18 21 Q22 19 26 21 M38 21 Q42 19 46 21" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>'; mouth = '<path d="M22 46 Q32 39 42 46" stroke="' + INK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>'; }
    if (s === 3) mouth = '<path d="M23 44 L41 44" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>';
    if (s === 4) { mouth = '<path d="M21 40 Q32 51 43 40" stroke="' + INK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>'; extra = '<ellipse cx="17" cy="38" rx="5" ry="3" fill="#FF6F6F" opacity=".35"/><ellipse cx="47" cy="38" rx="5" ry="3" fill="#FF6F6F" opacity=".35"/>'; }
    if (s === 5) { mouth = '<path d="M19 37 Q32 37 45 37 Q44 53 32 54 Q20 53 19 37Z" fill="' + INK + '"/><path d="M21 38 L43 38 Q43 41 41 42 L23 42 Q21 41 21 38Z" fill="#fff"/><ellipse cx="32" cy="49" rx="7" ry="4" fill="#FF6B6B"/>'; extra = '<ellipse cx="15" cy="38" rx="5" ry="3" fill="#FF6F6F" opacity=".4"/><ellipse cx="49" cy="38" rx="5" ry="3" fill="#FF6F6F" opacity=".4"/>'; }
    var eyes = s === 5 ? '<path d="M17 28 Q22 21 27 28 M37 28 Q42 21 47 28" stroke="' + INK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
      : '<ellipse cx="22" cy="29" rx="3.6" ry="4.6" fill="' + INK + '"/><ellipse cx="42" cy="29" rx="3.6" ry="4.6" fill="' + INK + '"/><circle cx="23.3" cy="27.4" r="1.4" fill="#fff"/><circle cx="43.3" cy="27.4" r="1.4" fill="#fff"/>';
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="' + l + '"/><stop offset=".6" stop-color="' + m + '"/><stop offset="1" stop-color="' + d + '"/></radialGradient>' +
      '<radialGradient id="' + id + 'h"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="32" cy="61" rx="18" ry="2.5" fill="#000" opacity=".12"/><circle cx="32" cy="32" r="27" fill="url(#' + id + ')"/>' +
      '<ellipse cx="23" cy="15" rx="11" ry="6" fill="url(#' + id + 'h)" transform="rotate(-20 23 15)"/>' + extra + brow + eyes + mouth + '</svg>';
  }
  var SP = 'M32 4 L40.2 22.6 L60.4 24.6 L45.2 38.2 L49.6 58.2 L32 47.8 L14.4 58.2 L18.8 38.2 L3.6 24.6 L23.8 22.6Z';
  function starSvg() {
    var id = 's' + (gid++);
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#FFC824"/><stop offset="1" stop-color="#D98A00"/></radialGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F2F2"/><stop offset="1" stop-color="#CFCFCF"/></linearGradient><clipPath id="' + id + 'c"><path d="' + SP + '"/></clipPath></defs>' +
      '<ellipse cx="32" cy="61" rx="16" ry="2.2" fill="#000" opacity=".1"/><path d="' + SP + '" fill="url(#' + id + 'b)" stroke="#BDBDBD" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<g class="sr-fill"><path d="' + SP + '" fill="url(#' + id + ')" stroke="#C77E00" stroke-width="1.5" stroke-linejoin="round"/><path d="M32 10 L37.5 23 L32 30 L26.5 23Z" fill="#fff" opacity=".45"/>' +
      '<g clip-path="url(#' + id + 'c)"><rect class="sr-shine" x="10" y="-10" width="10" height="90" fill="#fff" opacity=".55" transform="rotate(25 32 32)"/></g></g></svg>';
  }
  function plantSvg(p) {
    var h = 6 + Math.round(p * 26), lv = p >= 0.34, lv2 = p >= 0.67, fl = p >= 1, top = 34 - h;
    return '<svg viewBox="0 0 46 46" aria-hidden="true"><path d="M12 36 L34 36 L31 45 L15 45Z" fill="#C8763E"/><rect x="10" y="33" width="26" height="4" rx="2" fill="#A85F2E"/>' +
      '<path d="M23 34 L23 ' + top + '" stroke="#3DA852" stroke-width="2.6" stroke-linecap="round"/>' +
      (lv ? '<path d="M23 28 Q15 24 14 18 Q21 19 23 26" fill="#5CC46F"/>' : '') + (lv2 ? '<path d="M23 22 Q31 18 33 12 Q25 13 23 20" fill="#5CC46F"/>' : '') +
      (fl ? '<g transform="translate(23 ' + top + ')"><circle r="3" cx="0" cy="-4" fill="#FF8FB1"/><circle r="3" cx="4" cy="0" fill="#FF8FB1"/><circle r="3" cx="0" cy="4" fill="#FF8FB1"/><circle r="3" cx="-4" cy="0" fill="#FF8FB1"/><circle r="2.6" fill="#FFD43B"/></g>'
        : '<circle cx="23" cy="' + top + '" r="2.2" fill="#8FD49B"/>') + '</svg>';
  }

  // ---------- เอฟเฟกต์ ----------
  var PC = { '❤': '#FF5A7A', '✦': '#F5C518', '💧': '#4FA3E0' };
  function burst(host, s, cx, cy) {
    if (REDUCE) return;
    var ring = el('div', 'sr-ring'); ring.style.borderColor = FC[s][1]; ring.style.left = cx + 'px'; ring.style.top = cy + 'px';
    host.appendChild(ring); setTimeout(function () { ring.remove(); }, 700);
    var set = s === 5 ? ['❤', '✦', '❤', '✦', '❤', '✦', '❤', '✦'] : (s === 4 ? ['✦', '✦', '✦', '✦'] : (s === 1 ? ['💧', '💧', '💧'] : []));
    set.forEach(function (ch, i) {
      var e = el('span', 'sr-pt', ch); e.style.color = PC[ch];
      var a = s === 1 ? (Math.PI / 2 + (i - 1) * 0.4) : (i / set.length) * Math.PI * 2, dist = s === 1 ? 34 : 44;
      e.style.left = (cx - 6) + 'px'; e.style.top = (cy - 8) + 'px';
      e.style.setProperty('--x', Math.round(Math.cos(a) * dist) + 'px');
      e.style.setProperty('--y', Math.round(Math.sin(a) * dist - (s === 1 ? 0 : 10)) + 'px');
      e.style.setProperty('--r', Math.round(Math.random() * 90 - 45) + 'deg');
      host.appendChild(e); setTimeout(function () { e.remove(); }, 950);
    });
  }
  function rain(host, cx) {
    if (REDUCE) return;
    var c = html('div', 'sr-cloud', '<svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true"><path d="M8 18 Q1 18 2 12 Q3 7 9 8 Q11 2 17 3 Q24 3 24 9 Q29 9 28 14 Q27 18 22 18Z" fill="#B7C7D4"/></svg>');
    c.style.left = (cx - 15) + 'px'; host.appendChild(c); setTimeout(function () { c.remove(); }, 1700);
    for (var k = 0; k < 4; k++) (function (k) {
      setTimeout(function () { var d = el('div', 'sr-drop'); d.style.left = (cx - 8 + k * 5) + 'px'; d.style.top = '18px'; host.appendChild(d); setTimeout(function () { d.remove(); }, 750); }, 300 + k * 150);
    })(k);
  }
  function confetti(host, colors) {
    if (REDUCE) return;
    var C = colors || ['#3DA852', '#FFC824', '#FF8FB1', '#4FA3E0', '#F57C1F'], w = host.clientWidth || 360;
    for (var k = 0; k < 44; k++) {
      var e = el('div', 'sr-conf'); e.style.left = Math.round(Math.random() * w) + 'px'; e.style.background = C[k % 5];
      e.style.animationDuration = (1.6 + Math.random() * 1.4).toFixed(2) + 's'; e.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
      host.appendChild(e);
      (function (e) { setTimeout(function () { e.remove(); }, 3800); })(e);
    }
  }

  // ---------- ธีมตามกลุ่มงาน (1.1.0 · ผู้ใช้เลือก 2 ธ.ค. 2569) ----------
  // มาสคอตของแต่ละธีม (มีมิติแบบเดียวกับหมอน้อย) · m = hi / happy / listen
  function tEyes(cx, cy, gap, m) {
    var a = cx - gap, b = cx + gap;
    if (m === 'happy') return '<g class="sr-eyes"><path d="M' + (a - 5) + ' ' + cy + ' Q' + a + ' ' + (cy - 6) + ' ' + (a + 5) + ' ' + cy + ' M' + (b - 5) + ' ' + cy + ' Q' + b + ' ' + (cy - 6) + ' ' + (b + 5) + ' ' + cy + '" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
    return '<g class="sr-eyes"><ellipse cx="' + a + '" cy="' + cy + '" rx="3.4" ry="4.4" fill="' + INK + '"/><ellipse cx="' + b + '" cy="' + cy + '" rx="3.4" ry="4.4" fill="' + INK + '"/><circle cx="' + (a + 1.3) + '" cy="' + (cy - 1.7) + '" r="1.3" fill="#fff"/><circle cx="' + (b + 1.3) + '" cy="' + (cy - 1.7) + '" r="1.3" fill="#fff"/></g>';
  }
  function tMouth(cx, cy, m) {
    if (m === 'listen') return '<path d="M' + (cx - 5) + ' ' + (cy + 2) + ' Q' + cx + ' ' + (cy + 5) + ' ' + (cx + 5) + ' ' + (cy + 2) + '" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if (m === 'happy') return '<path d="M' + (cx - 9) + ' ' + cy + ' Q' + cx + ' ' + (cy + 12) + ' ' + (cx + 9) + ' ' + cy + 'Z" fill="' + INK + '"/><ellipse cx="' + cx + '" cy="' + (cy + 6) + '" rx="4.2" ry="2.2" fill="#FF7B7B"/>';
    return '<path d="M' + (cx - 7) + ' ' + (cy + 1) + ' Q' + cx + ' ' + (cy + 8) + ' ' + (cx + 7) + ' ' + (cy + 1) + '" stroke="' + INK + '" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  }
  function tFace(cx, cy, gap, m) {
    return '<ellipse cx="' + (cx - gap - 7) + '" cy="' + (cy + 8) + '" rx="4.5" ry="2.8" fill="#FF8A8A" opacity=".45"/><ellipse cx="' + (cx + gap + 7) + '" cy="' + (cy + 8) + '" rx="4.5" ry="2.8" fill="#FF8A8A" opacity=".45"/>' +
      tEyes(cx, cy, gap, m) + tMouth(cx, cy + 9, m);
  }
  function tRg(id, a, b, c) { return '<radialGradient id="' + id + '" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="' + a + '"/><stop offset=".6" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
  function tHl(id) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'; }
  function tSvg(defs, body, arm) {
    return '<svg viewBox="0 0 100 110" aria-hidden="true"><defs>' + defs + '</defs><ellipse cx="50" cy="107" rx="24" ry="3" fill="#000" opacity=".12"/><g class="sr-who">' +
      (arm ? '<g class="sr-arm">' + arm + '</g>' : '') + '<g class="sr-head sr-breathe">' + body + '</g></g></svg>';
  }
  function tHand(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="4.6" fill="' + (c || '#fff') + '" stroke="#0002"/>'; }
  var TM = {
    tooth: function (m) { var i = 't' + (gid++);
      return tSvg(tRg(i, '#FFFFFF', '#E8FAF6', '#A9DCD2') + tHl(i + 'h'),
        '<path d="M20 56 Q10 60 12 70" stroke="#BFEDE3" stroke-width="7" stroke-linecap="round" fill="none"/>' +
        '<path d="M22 34 Q22 12 40 14 Q50 18 60 14 Q78 12 78 34 Q80 56 72 74 Q68 96 60 100 Q55 102 54 90 Q52 80 50 80 Q48 80 46 90 Q45 102 40 100 Q32 96 28 74 Q20 56 22 34Z" fill="url(#' + i + ')" stroke="#9CCFC4" stroke-width="1.4"/>' +
        '<ellipse cx="36" cy="26" rx="10" ry="6" fill="url(#' + i + 'h)" transform="rotate(-25 36 26)"/>' + tFace(50, 44, 9, m) + '<path d="M74 16 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#FFD43B"/>',
        '<path d="M80 52 Q92 44 90 30" stroke="#BFEDE3" stroke-width="7" stroke-linecap="round" fill="none"/><rect x="84" y="10" width="6" height="24" rx="3" fill="#38B2A0"/><rect x="82" y="6" width="10" height="8" rx="2" fill="#E8FFFA" stroke="#38B2A0"/>'); },
    pill: function (m) { var i = 'p' + (gid++);
      return tSvg(tRg(i + 'a', '#FFD9A8', '#FF9A3C', '#D86A10') + tRg(i + 'b', '#BFE4FF', '#4FA3E0', '#1F6FB0') + tHl(i + 'h'),
        '<path d="M22 64 Q12 66 14 78" stroke="#FF9A3C" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M42 96 L40 104 M58 96 L60 104" stroke="#1F6FB0" stroke-width="5" stroke-linecap="round"/>' +
        '<g transform="rotate(-12 50 56)"><path d="M28 56 L28 34 Q28 12 50 12 Q72 12 72 34 L72 56Z" fill="url(#' + i + 'b)"/><path d="M28 56 L72 56 L72 78 Q72 100 50 100 Q28 100 28 78Z" fill="url(#' + i + 'a)"/>' +
        '<ellipse cx="40" cy="24" rx="8" ry="5" fill="url(#' + i + 'h)" transform="rotate(-25 40 24)"/>' + tFace(50, 52, 9, m) + '</g>',
        '<path d="M78 56 Q90 50 88 36" stroke="#4FA3E0" stroke-width="6" stroke-linecap="round" fill="none"/>' + tHand(88, 34)); },
    move: function (m) { var i = 'v' + (gid++);
      return tSvg(tRg(i, '#FFD9A8', '#FF8A3C', '#C9550E') + tHl(i + 'h'),
        '<path d="M30 50 Q14 34 18 14" stroke="#FF8A3C" stroke-width="7" stroke-linecap="round" fill="none"/>' + tHand(18, 12) +
        '<path d="M40 86 L32 104 M60 86 L68 104" stroke="#C9550E" stroke-width="7" stroke-linecap="round"/><ellipse cx="31" cy="104" rx="7" ry="3.5" fill="#fff" stroke="#0002"/><ellipse cx="69" cy="104" rx="7" ry="3.5" fill="#fff" stroke="#0002"/>' +
        '<circle cx="50" cy="58" r="30" fill="url(#' + i + ')"/><path d="M22 46 Q50 36 78 46 L78 52 Q50 42 22 52Z" fill="#3DA852"/><ellipse cx="38" cy="40" rx="9" ry="5" fill="url(#' + i + 'h)" transform="rotate(-25 38 40)"/>' + tFace(50, 62, 9, m === 'hi' ? 'happy' : m),
        '<path d="M70 50 Q86 34 82 14" stroke="#FF8A3C" stroke-width="7" stroke-linecap="round" fill="none"/>' + tHand(82, 12)); },
    mind: function (m) { var i = 'c' + (gid++);
      return tSvg(tRg(i, '#FFFFFF', '#EDE4FF', '#B9A5E6') + tRg(i + 'r', '#FFC2D1', '#FF6B8E', '#C9294F') + tHl(i + 'h'),
        '<path d="M18 92 Q4 92 6 76 Q8 62 22 64 Q22 44 42 42 Q52 26 68 34 Q86 34 86 54 Q98 58 94 76 Q92 92 78 92Z" fill="url(#' + i + ')" stroke="#B9A5E6" stroke-width="1.2"/>' +
        '<ellipse cx="40" cy="54" rx="10" ry="6" fill="url(#' + i + 'h)" transform="rotate(-20 40 54)"/>' + tFace(52, 66, 9, m), 
        '<path d="M70 92 C58 82 62 74 70 78 C78 74 82 82 70 92Z" fill="url(#' + i + 'r)" transform="translate(4 4)"/>'); },
    home: function (m) { var i = 'h' + (gid++);
      return tSvg(tRg(i, '#FFF4C2', '#FFD45C', '#D9A21A') + tRg(i + 'r', '#FFB08A', '#F2683C', '#B5411A') + tHl(i + 'h'),
        '<rect x="24" y="48" width="52" height="54" rx="6" fill="url(#' + i + ')"/><path d="M14 52 L50 18 L86 52 Q88 56 84 58 L50 28 L16 58 Q12 56 14 52Z" fill="url(#' + i + 'r)"/>' +
        '<rect x="64" y="24" width="8" height="16" rx="1.5" fill="#B5411A"/><rect x="42" y="78" width="16" height="24" rx="3" fill="#C9772A"/><circle cx="54" cy="91" r="1.6" fill="#FFE08A"/>' +
        '<ellipse cx="36" cy="56" rx="8" ry="4" fill="url(#' + i + 'h)"/>' + tFace(50, 60, 10, m) + '<path d="M8 104 Q10 92 16 96 Q18 88 24 96 Q28 92 28 104Z" fill="#5CC46F"/>', ''); },
    drop: function (m) { var i = 'd' + (gid++);
      return tSvg(tRg(i, '#E3F6FF', '#6CC7F2', '#1F87C2') + tRg(i + 'l', '#C8F07A', '#5CC46F', '#2E8A3E') + tHl(i + 'h'),
        '<path d="M50 14 Q24 50 22 70 Q22 100 50 100 Q78 100 78 70 Q76 50 50 14Z" fill="url(#' + i + ')"/>' +
        '<path d="M50 16 Q58 2 74 4 Q72 20 52 20Z" fill="url(#' + i + 'l)"/><path d="M52 19 Q62 10 72 6" stroke="#2E8A3E" stroke-width="1.2" fill="none"/>' +
        '<ellipse cx="38" cy="54" rx="7" ry="11" fill="url(#' + i + 'h)" transform="rotate(20 38 54)"/>' + tFace(50, 66, 9, m),
        '<path d="M80 70 Q90 64 90 52" stroke="#6CC7F2" stroke-width="6" stroke-linecap="round" fill="none"/>' + tHand(90, 50, '#E3F6FF')); },
    robot: function (m) { var i = 'r' + (gid++);
      var eyes = m === 'listen' ? '<circle cx="41" cy="45" r="3.4" fill="#6CF2C2"/><circle cx="59" cy="45" r="3.4" fill="#6CF2C2"/>' : '<path d="M36 46 Q41 40 46 46 M54 46 Q59 40 64 46" stroke="#6CF2C2" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
      return tSvg(tRg(i, '#E6F0FF', '#7FA8F0', '#2F5DB8') + '<linearGradient id="' + i + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20304F"/><stop offset="1" stop-color="#0E1A30"/></linearGradient>' + tHl(i + 'h'),
        '<line x1="50" y1="10" x2="50" y2="22" stroke="#2F5DB8" stroke-width="3"/><circle cx="50" cy="9" r="5" fill="#FFD43B" stroke="#C99400"/>' +
        '<rect x="36" y="76" width="28" height="22" rx="6" fill="url(#' + i + ')"/><path d="M42 98 L42 104 M58 98 L58 104" stroke="#2F5DB8" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="20" y="22" width="60" height="52" rx="16" fill="url(#' + i + ')"/><rect x="28" y="30" width="44" height="34" rx="10" fill="url(#' + i + 's)"/>' +
        '<ellipse cx="32" cy="28" rx="9" ry="4" fill="url(#' + i + 'h)"/><circle cx="16" cy="48" r="5" fill="#2F5DB8"/><circle cx="84" cy="48" r="5" fill="#2F5DB8"/>' + eyes +
        '<path d="M42 54 Q50 ' + (m === 'happy' ? 62 : 59) + ' 58 54" stroke="#6CF2C2" stroke-width="3" fill="none" stroke-linecap="round"/>',
        '<path d="M64 84 Q82 80 84 64" stroke="#7FA8F0" stroke-width="6" stroke-linecap="round" fill="none"/>' + tHand(84, 62, '#E6F0FF')); },
    office: function (m) { var i = 'o' + (gid++);
      return tSvg('<linearGradient id="' + i + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B7BA6"/><stop offset="1" stop-color="#223A5E"/></linearGradient>' + tHl(i + 'h'),
        '<path d="M42 96 L40 104 M58 96 L60 104" stroke="#223A5E" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="24" y="16" width="52" height="82" rx="8" fill="url(#' + i + ')"/><rect x="30" y="24" width="40" height="68" rx="4" fill="#FFFDF6"/>' +
        '<rect x="40" y="10" width="20" height="12" rx="3" fill="#C9D3DC" stroke="#8796A5"/>' + tFace(50, 44, 9, m) +
        '<path d="M36 72 h28 M36 79 h20 M36 86 h24" stroke="#C9D3DC" stroke-width="2.4" stroke-linecap="round"/>',
        '<path d="M76 60 Q88 54 86 40" stroke="#5B7BA6" stroke-width="6" stroke-linecap="round" fill="none"/>' + tHand(86, 38) + '<rect x="84" y="20" width="4" height="16" rx="1" fill="#F2B84B" transform="rotate(20 86 28)"/>'); }
  };
  // ไอคอนความคืบหน้าของแต่ละธีม (p = 0–1)
  function tFill(path, fill, line, p, extra) {
    var i = 'k' + (gid++), y = 44 - 38 * p;
    return '<svg viewBox="0 0 46 46" aria-hidden="true"><defs><clipPath id="' + i + '"><path d="' + path + '"/></clipPath></defs><path d="' + path + '" fill="#fff" stroke="' + line + '" stroke-width="2"/>' +
      '<g clip-path="url(#' + i + ')"><rect x="0" y="' + y + '" width="46" height="46" fill="' + fill + '"/></g>' + (extra || '') + '</svg>';
  }
  var TP = {
    tooth: function (p) { return tFill('M10 12 Q10 4 18 5 Q23 7 28 5 Q36 4 36 12 Q37 24 33 34 Q31 43 27 42 Q25 36 23 36 Q21 36 19 42 Q15 43 13 34 Q9 24 10 12Z', '#7FE0CB', '#38B2A0', p, p >= 1 ? '<path d="M36 6 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#FFD43B"/>' : ''); },
    pill: function (p) { return tFill('M12 16 h22 v24 q0 4 -4 4 h-14 q-4 0 -4 -4z', '#FF9A3C', '#4FA3E0', p, '<rect x="13" y="8" width="20" height="7" rx="2" fill="#4FA3E0"/>'); },
    move: function (p) { var n = Math.round(p * 5), s = ''; for (var k = 0; k < 5; k++) s += '<rect x="' + (3 + k * 8.4) + '" y="' + (38 - k * 7) + '" width="7.4" height="' + (6 + k * 7) + '" rx="2" fill="' + (k < n ? '#FF8A3C' : '#F1E2D6') + '"/>';
      var x = 6 + Math.max(0, n - 1) * 8.4, y = 32 - Math.max(0, n - 1) * 7; return '<svg viewBox="0 0 46 46" aria-hidden="true">' + s + '<circle cx="' + (x + 1) + '" cy="' + (y - 2) + '" r="3.4" fill="#3DA852"/></svg>'; },
    mind: function (p) { return tFill('M23 41 C6 30 4 18 10 12 C16 6 22 10 23 15 C24 10 30 6 36 12 C42 18 40 30 23 41Z', '#FF8FB1', '#B9A5E6', p); },
    home: function (p) { var n = Math.round(p * 4), w = [[14, 22], [26, 22], [14, 31], [26, 31]], s = '';
      w.forEach(function (q, k) { s += '<rect x="' + q[0] + '" y="' + q[1] + '" width="7" height="6" rx="1" fill="' + (k < n ? '#FFD43B' : '#E8E2D0') + '"/>'; });
      return '<svg viewBox="0 0 46 46" aria-hidden="true"><path d="M8 20 L23 7 L38 20 L38 42 L8 42Z" fill="#FFF6DA" stroke="#D9A21A" stroke-width="2"/>' + s + '</svg>'; },
    drop: function (p) { return tFill('M12 8 h22 l-3 34 q0 2 -2 2 h-12 q-2 0 -2 -2z', '#6CC7F2', '#1F87C2', p, '<path d="M36 4 Q32 10 32 12 Q32 15 35 15 Q38 15 38 12 Q38 10 36 4Z" fill="#6CC7F2"/>'); },
    robot: function (p) { return '<svg viewBox="0 0 46 46" aria-hidden="true"><rect x="6" y="14" width="32" height="18" rx="4" fill="#fff" stroke="#2F5DB8" stroke-width="2"/><rect x="38" y="19" width="3" height="8" rx="1" fill="#2F5DB8"/><rect x="9" y="17" width="' + Math.round(26 * p) + '" height="12" rx="2" fill="#6CF2C2"/>' +
      (p >= 1 ? '' : '<path d="M24 16 L19 24 H24 L21 31 L28 22 H23 Z" fill="#FFD43B" stroke="#C99400" stroke-width=".6"/>') + '</svg>'; },
    office: function (p) { var n = Math.round(p * 4), s = '';
      for (var k = 0; k < 4; k++) s += '<rect x="11" y="' + (11 + k * 8) + '" width="6" height="6" rx="1.2" fill="#fff" stroke="#5B7BA6"/>' + (k < n ? '<path d="M12 ' + (14 + k * 8) + ' l2 2 4 -5" stroke="#3DA852" stroke-width="2" fill="none"/>' : '') + '<path d="M20 ' + (14 + k * 8) + ' h14" stroke="#C9D3DC" stroke-width="2.2" stroke-linecap="round"/>';
      return '<svg viewBox="0 0 46 46" aria-hidden="true"><rect x="7" y="6" width="32" height="38" rx="4" fill="#FFFDF6" stroke="#223A5E" stroke-width="2"/>' + s + '</svg>'; }
  };
  function tPat(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  // สี · ลายพื้น · ข้อความ · สีพลุตอนจบ
  var THEMES = {
    health: { p: '#15703A', p2: '#3DA852', tint: '#EAF6EC', bg: '#F3FBEF', line: '#E1EDE3', pat: 'radial-gradient(#D9F0CF 1.5px,transparent 1.5px)', ps: '18px 18px', who: 'หมอน้อย', end: 'ครบแล้ว ต้นกล้าออกดอกแล้ว!', conf: ['#3DA852', '#FFC824', '#FF8FB1', '#4FA3E0', '#F57C1F'] },
    tooth: { p: '#138A7A', p2: '#38B2A0', tint: '#E3F8F4', bg: '#EFFBF8', line: '#CDEEE7', pat: tPat('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="8" cy="8" r="3" fill="#D3F2EB"/><circle cx="30" cy="26" r="5" fill="none" stroke="#D3F2EB" stroke-width="1.5"/><circle cx="34" cy="6" r="1.6" fill="#D3F2EB"/></svg>'), ps: '44px 44px', who: 'ฟันยิ้ม', end: 'ครบแล้ว ฟันขาวสะอาดเลย!', conf: ['#FFFFFF', '#7FE0CB', '#38B2A0', '#BFEDE3', '#FFD43B'] },
    pill: { p: '#1F6FB0', p2: '#FF9A3C', tint: '#E6F2FC', bg: '#F2F8FE', line: '#D3E6F6', pat: tPat('<svg xmlns="http://www.w3.org/2000/svg" width="46" height="46"><rect x="6" y="8" width="16" height="7" rx="3.5" fill="#DCEBF8" transform="rotate(-30 14 12)"/><circle cx="34" cy="32" r="4" fill="#FFE7CF"/></svg>'), ps: '46px 46px', who: 'น้องแคปซูล', end: 'ครบแล้ว ขวดยาเต็มแล้ว!', conf: ['#4FA3E0', '#FF9A3C', '#FFFFFF', '#BFE4FF', '#FFD9A8'] },
    move: { p: '#D9620F', p2: '#FF8A3C', tint: '#FFF0E3', bg: '#FFF7F0', line: '#F8E0CC', pat: tPat('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M0 30 Q10 22 20 30 T40 30" stroke="#FBE3D0" stroke-width="2" fill="none"/></svg>'), ps: '40px 40px', who: 'น้องขยับ', end: 'ครบแล้ว ขึ้นถึงยอดแล้ว!', conf: ['#FF8A3C', '#3DA852', '#FFC824', '#FFFFFF', '#C9550E'] },
    mind: { p: '#7A5CC8', p2: '#FF8FB1', tint: '#F1ECFC', bg: '#F8F5FF', line: '#E6DEF8', pat: tPat('<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52"><path d="M10 20 C4 15 6 10 10 12 C14 10 16 15 10 20Z" fill="#F2DDEA"/><path d="M30 42 q4 -6 10 -2 q6 -2 6 4 z" fill="#ECE5FA"/></svg>'), ps: '52px 52px', who: 'น้องเมฆ', end: 'ครบแล้ว ใจเต็มดวงเลย!', conf: ['#FF8FB1', '#B9A5E6', '#FFFFFF', '#FFC2D1', '#EDE4FF'] },
    home: { p: '#B5711A', p2: '#F2B84B', tint: '#FFF4DC', bg: '#FFFAEE', line: '#F4E6C4', pat: tPat('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><path d="M8 16 l6 -6 6 6 v7 h-12z" fill="#F7ECCF"/><circle cx="36" cy="36" r="2" fill="#F2DFAE"/></svg>'), ps: '48px 48px', who: 'บ้านน้อย', end: 'ครบแล้ว ไฟบ้านสว่างทุกดวง!', conf: ['#FFD43B', '#F2683C', '#5CC46F', '#FFFFFF', '#C9772A'] },
    drop: { p: '#1F87C2', p2: '#5CC46F', tint: '#E4F4FC', bg: '#F0FAF6', line: '#D2EBE4', pat: tPat('<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><path d="M0 40 Q12 34 25 40 T50 40" stroke="#D6EEF8" stroke-width="2" fill="none"/><path d="M14 10 Q20 2 28 4 Q26 12 16 12Z" fill="#DDF2DF"/></svg>'), ps: '50px 50px', who: 'น้องหยดน้ำ', end: 'ครบแล้ว น้ำเต็มแก้วเลย!', conf: ['#5CC46F', '#6CC7F2', '#C8F07A', '#FFFFFF', '#2E8A3E'] },
    robot: { p: '#2F5DB8', p2: '#6CF2C2', tint: '#E8EFFC', bg: '#F2F6FE', line: '#D6E1F6', pat: tPat('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><path d="M4 22 h10 v-10 h12 M30 40 v-8 h10" stroke="#DCE6F8" stroke-width="1.6" fill="none"/><circle cx="26" cy="12" r="2" fill="#DCE6F8"/><circle cx="40" cy="32" r="2" fill="#DCE6F8"/></svg>'), ps: '44px 44px', who: 'น้องบอท', end: 'ครบแล้ว ชาร์จเต็ม 100%!', conf: ['#6CF2C2', '#7FA8F0', '#FFD43B', '#FFFFFF', '#2F5DB8'] },
    office: { p: '#223A5E', p2: '#5B7BA6', tint: '#E9EEF5', bg: '#F5F7FA', line: '#DDE3EC', pat: 'radial-gradient(#E1E6EE 1.2px,transparent 1.2px)', ps: '18px 18px', who: 'น้องคลิปบอร์ด', end: 'ครบแล้ว ติ๊กถูกครบทุกข้อ!', conf: ['#5B7BA6', '#3DA852', '#F2B84B', '#FFFFFF', '#223A5E'] }
  };
  function themeKey(k) { return THEMES[k] ? k : 'health'; }

  // ---------- 1.4.0 ประโยคมาตรฐาน (ผู้สร้างแก้หรือซ่อนได้ · {นาที} = เวลาที่ใช้) ----------
  function defTexts(channel, theme, fun, title) {
    if (channel === 'staff') return { hi: 'สวัสดีค่ะ ขอเวลาสักครู่นะคะ', say: 'ตอบตามความรู้สึกจริงได้เลย ไม่มีถูกผิด', btn: 'เริ่มตอบ', send: 'ตรวจคำตอบได้ ถ้าพร้อมแล้วกดส่ง', thx: 'ขอบคุณที่สละเวลาตอบ', sub: 'คำตอบของคุณช่วยให้ที่ทำงานของเราน่าอยู่ขึ้น' };
    var who = THEMES[themeKey(theme)].who;
    return { hi: fun ? 'สวัสดีค่ะ ' + who + 'ขอเวลาแค่ {นาที} นาทีนะคะ' : (title || 'แบบสอบถาม'), say: 'มาช่วย' + who + 'ปรับปรุงบริการกันนะ', btn: 'เริ่มเลย', send: 'ตรวจคำตอบได้ด้วยปุ่มย้อนกลับ ถ้าพร้อมแล้วกดส่งได้เลย', thx: fun ? 'ขอบคุณมากนะคะ!' : 'ส่งแบบสอบถามแล้ว ขอบคุณค่ะ', sub: 'ความเห็นของคุณช่วยให้ ศบส.37 ดีขึ้นทุกวัน' };
  }
  /** เวลาที่ใช้โดยประมาณ (นาที) */
  var POS_BTN = 'ยินยอมและเริ่มตอบ';   // 1.5.0
  function minutes(nAsk, long) { var m = Math.max(1, Math.ceil(nAsk * (long ? 0.17 : 0.25))); return m > 7 ? Math.ceil(m / 5) * 5 : m; }
  function thDigits(v) { return String(v).replace(/[๐-๙]/g, function (c) { return '๐๑๒๓๔๕๖๗๘๙'.indexOf(c); }); }

  // ---------- ตัวแสดงหลัก ----------
  function mount(root, form, opt) {
    opt = opt || {};
    var S = form.survey || {}, QS = (form.questions || []).filter(function (q) { return !(q.kind === 'phone' && S.channel === 'staff'); });
    var fun = S.mode !== 'plain', mascot = S.mascot === 'B' || S.mascot === 'D' ? S.mascot : 'A';
    var TK = themeKey(S.theme), TH = THEMES[TK], PER = form.person || null;
    var R = S.reactions || {};
    var LONG = S.view === 'section' && !PER, CT = S.contact && (S.contact.list || []).length ? S.contact : null;   // 1.4.0
    var st = { i: 0, ans: {}, age: '', sending: false, timer: null, kioskTimer: null, bad: false, back: false, ct: { on: false, k: '', name: '', tel: '', msg: '', share: false } };
    // ขั้น: แนะนำ → (อายุ) → คำถาม (หัวข้อส่วนติดไปกับข้อถัดไป) → ส่ง → จบ
    var steps = [{ t: 'intro' }];
    if (S.askAge) steps.push({ t: 'age' });
    var sec = '', srcSec = null, bySeq = {}, stepOf = {};
    QS.forEach(function (q) { if (q.seq) bySeq[q.seq] = q; });
    QS.forEach(function (q) {
      if (q.kind === 'section') { sec = q.title; srcSec = q; return; }
      var par = q.cond && q.cond.seq ? bySeq[q.cond.seq] : null;
      if (par && stepOf[par.id]) { stepOf[par.id].kids.push(q); return; }   // 1.3.0 ข้อที่มีเงื่อนไข = อยู่ในหน้าเดียวกับข้อที่อ้าง
      var stp = { t: 'q', q: q, sec: sec, kids: [] }; stepOf[q.id] = stp;
      if (!LONG) { steps.push(stp); return; }
      var ls = steps[steps.length - 1];   // 1.4.0 ทีละหมวด: 1 หน้า = 1 หัวข้อส่วน
      if (ls.t !== 'sec' || ls.src !== srcSec) { ls = { t: 'sec', src: srcSec, title: sec || 'ข้อมูลทั่วไป', help: srcSec ? srcSec.help || '' : '', items: [] }; steps.push(ls); }
      ls.items.push(stp);
    });
    steps.push({ t: 'send' }); steps.push({ t: 'end' });
    var nAsk = steps.reduce(function (n, x) { return n + (x.t === 'sec' ? x.items.length : (x.t === 'q' || x.t === 'age' ? 1 : 0)); }, 0);
    var nMin = minutes(nAsk, LONG), secs = steps.filter(function (x) { return x.t === 'sec'; });
    if (opt.start) steps.forEach(function (x, k) { if (!st.i && ((x.t === 'q' && x.q.id === opt.start) || (x.t === 'sec' && x.items.some(function (it) { return it.q.id === opt.start; })))) st.i = k; });   // 1.5.0 ตัวอย่างสดในตัวสร้าง: เริ่มที่ข้อที่กำลังแก้

    // ประโยคบนหน้าตอบ
    var DT = defTexts(S.channel, TK, fun, S.title), TXS = S.texts || {}, HD = S.hide || {}; if (S.pos && S.identity !== 'named') DT.btn = POS_BTN;   // 1.5.0
    function tx(k) { return HD[k] ? '' : String(TXS[k] || DT[k]).replace(/\{นาที\}/g, nMin); }
    // 1.4.0 พักแล้วทำต่อ: เก็บคำตอบในเครื่องนี้เท่านั้น · ลบเมื่อส่ง หรือครบ 7 วัน (ไม่เก็บช่องขอให้ติดต่อกลับ)
    var SKEY = opt.saveKey ? 'svy.p.' + opt.saveKey : '', saveT = null;
    var SIG = QS.reduce(function (h, q) { for (var k = 0; k < q.id.length; k++) h = (h * 31 + q.id.charCodeAt(k)) | 0; return h; }, 7);
    function saveNow() { clearTimeout(saveT); if (!SKEY || st.sent) return; try { if (Object.keys(st.ans).length) localStorage.setItem(SKEY, JSON.stringify({ at: Date.now(), sig: SIG, i: st.i, ans: st.ans, age: st.age })); else localStorage.removeItem(SKEY); } catch (e) {} }
    function saveSoon() { if (!SKEY) return; clearTimeout(saveT); saveT = setTimeout(saveNow, 300); }
    function saveDrop() { clearTimeout(saveT); if (SKEY) try { localStorage.removeItem(SKEY); } catch (e) {} }
    if (SKEY) try {
      var sv = JSON.parse(localStorage.getItem(SKEY) || 'null');
      if (sv && (sv.sig !== SIG || Date.now() - sv.at > 7 * 86400000)) { saveDrop(); sv = null; }
      if (sv && sv.ans && Object.keys(sv.ans).length) { st.ans = sv.ans; st.age = sv.age || ''; st.i = Math.max(1, Math.min(steps.length - 2, sv.i || 1)); st.back = true; }
    } catch (e) {}

    root.textContent = '';
    var wrap = el('div', 'sr ' + (fun ? 'sr-fun' : 'sr-plain') + ' sr-th-' + TK + (LONG ? ' sr-long' : ''));
    root.classList.toggle('sr-lroot', LONG);
    [['--sr-green', TH.p], ['--sr-green2', TH.p2], ['--sr-tint', TH.tint], ['--sr-bg', TH.bg], ['--sr-line', TH.line], ['--sr-pat', TH.pat], ['--sr-ps', TH.ps]]
      .forEach(function (v) { wrap.style.setProperty(v[0], v[1]); });
    var top = el('div', 'sr-top');
    top.appendChild(el('div', 'sr-lg', '37'));
    var tt = el('div', 'sr-tt'); tt.appendChild(el('b', null, PER ? 'ประเมิน · ' + PER.name : (S.title || 'แบบสอบถาม'))); tt.appendChild(el('span', null, S.room ? '📍 ' + S.room.name : (S.qr ? 'ศบส.37 สำหรับเจ้าหน้าที่' : BRAND))); top.appendChild(tt);   // 1.x ห้องจาก QR
    var bk = el('button', 'sr-bk', '←'); bk.type = 'button'; bk.setAttribute('aria-label', 'ย้อนกลับ'); top.appendChild(bk);
    var pz = el('button', 'sr-pz', 'พักไว้ก่อน'); pz.type = 'button'; pz.hidden = true; top.appendChild(pz);
    pz.addEventListener('click', function () { st.back = true; saveNow(); render(); });
    var hdr = el('div', 'sr-hd'), prog = el('div'), stage = el('div', 'sr-stage'), foot = el('div', 'sr-ft'); foot.hidden = true;
    hdr.appendChild(top); hdr.appendChild(prog); wrap.appendChild(hdr); wrap.appendChild(stage); wrap.appendChild(foot);
    if (SKEY) { wrap.addEventListener('input', saveSoon); wrap.addEventListener('click', saveSoon); window.addEventListener('pagehide', saveNow); }
    root.appendChild(wrap);
    bk.addEventListener('click', function () {
      clearTimeout(st.timer);
      if (st.sending) return;
      if (st.i > 0 && steps[st.i].t !== 'end') { st.i--; st.bad = false; render(); }
    });

    function mz(mood, text) {
      if (!fun) return text ? el('p', 'sr-qs', text) : el('div');
      var box = el('div', 'sr-mz');
      var mm = mood === 'happy' ? 'happy' : (mood === 'listen' ? 'listen' : 'hi');
      var w = html('div', 'sr-m-' + mood + (TK === 'health' && mascot === 'D' ? ' sr-heart' : ''), TK === 'health' ? mascotSvg(mascot, mm) : TM[TK](mm));
      box.appendChild(w);
      if (text) box.appendChild(el('div', 'sr-bub', text));
      return box;
    }
    function reactFor(q, v) {
      var max = q.style === 'face3' ? 3 : 5;
      if ((max === 5 && v >= 4) || (max === 3 && v === 3)) return { mood: 'happy', text: R.hi || 'เย้! ขอบคุณมากนะคะ' };
      if ((max === 5 && v === 3) || (max === 3 && v === 2)) return { mood: 'listen', text: R.mid || 'ขอบคุณที่แสดงความคิดเห็นค่ะ' };
      return { mood: 'listen', text: R.lo || 'ขอบคุณที่แสดงความคิดเห็นค่ะ เราจะนำไปปรับปรุง' };
    }
    function next() { clearTimeout(st.timer); st.bad = false; if (st.i < steps.length - 1) { st.i++; render(); } }
    function later(ms) { clearTimeout(st.timer); st.timer = setTimeout(next, ms); }
    function progress() {
      var step = steps[st.i];
      if (LONG && !st.back && (step.t === 'sec' || step.t === 'send')) return longBar(step);
      prog.textContent = '';
      if (LONG) { lb = null; return; }
      if (step.t === 'intro' || st.back) { lb = null; return; }
      var done = 0;
      for (var k = 0; k < st.i; k++) if (steps[k].t === 'q' || steps[k].t === 'age') done++;
      var p = step.t === 'end' ? 1 : (nAsk ? done / nAsk : 1), left = nAsk - done;
      if (fun) {
        var b = el('div', 'sr-prog'); b.innerHTML = TK === 'health' ? plantSvg(p) : TP[TK](p);
        b.appendChild(el('div', 'sr-prog-t', step.t === 'end' ? TH.end : (step.t === 'send' ? 'ตอบครบแล้ว เหลือแค่กดส่ง' : (left <= 1 ? 'ข้อสุดท้ายแล้ว!' : 'อีก ' + left + ' ข้อก็เสร็จแล้ว'))));
        prog.appendChild(b);
      } else {
        var bar = el('div', 'sr-bar'), i = el('i'); i.style.width = Math.round(p * 100) + '%'; bar.appendChild(i); prog.appendChild(bar);
      }
    }
    function card() { var c = el('div', 'sr-card'); stage.textContent = ''; stage.appendChild(c); return c; }
    function title(c, step) {
      if (step.sec) c.appendChild(el('p', 'sr-sec', step.sec));
      var h = el('p', 'sr-q', step.q.title);
      if (step.q.required) { var r = el('span', 'sr-req', ' *'); r.setAttribute('aria-label', 'ข้อบังคับ'); h.appendChild(r); }
      c.appendChild(h);
      c.appendChild(el('p', 'sr-qs', step.q.help || hint(step.q)));
    }
    function hint(q) {
      if (q.kind === 'rating') return q.style === 'star' ? 'แตะดาว 1–5 ดวง' : (q.style === 'words' ? 'เลือก 1 ระดับ' : 'แตะหน้าที่ตรงกับความรู้สึก');
      if (q.kind === 'single') return 'เลือก 1 ข้อ';
      if (q.kind === 'multi') return 'เลือกได้หลายข้อ';
      if (q.kind === 'yesno') return 'เลือก 1 ข้อ';
      if (q.kind === 'text') return q.required ? 'พิมพ์คำตอบ' : 'ไม่บังคับ ข้ามได้';
      if (q.kind === 'date') return 'แตะ วันนี้ / เมื่อวาน หรือเลือกจากปฏิทิน';
      if (q.kind === 'phone') return 'ตัวเลข 9–10 หลัก';
      if (q.kind === 'number') { var nh = q.cfg || {}; return nh.min != null && nh.max != null ? 'กรอกตัวเลข ' + nh.min + ' ถึง ' + nh.max : 'กรอกเป็นตัวเลข'; }
      return '';
    }
    function skipBtn(c, q) {
      if (q.required) return;
      var s = el('button', 'sr-skip', 'ข้ามข้อนี้'); s.type = 'button';
      s.addEventListener('click', function () { delete st.ans[q.id]; next(); }); c.appendChild(s);
    }

    // ---------- 1.4.0 ตอบทีละหมวด ----------
    function segs() { var w = el('div', 'sr-segs'); w.setAttribute('aria-hidden', 'true'); secs.forEach(function (x) { var i = el('i'), u = el('u'), n = x.items.filter(okItem).length; u.style.width = Math.round(n * 100 / x.items.length) + '%'; i.appendChild(u); w.appendChild(i); }); return w; }
    function hasVal(q) { var v = st.ans[q.id]; return !(v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)); }
    function okItem(it) { return hasVal(it.q) && !checkStep(it); }
    function doneN() { return LONG ? secs.reduce(function (n, x) { return n + x.items.filter(okItem).length; }, 0) : steps.filter(function (x) { return (x.t === 'q' && okItem(x)) || (x.t === 'age' && st.age); }).length; }
    var lb = null;
    function longBar(step) {
      if (step.t !== 'sec' && step.t !== 'send') { lb = null; return; }
      if (!lb) { lb = { b: el('div', 'sr-lb'), s: segs(), l: el('span'), r: el('span') }; var p = el('p'); p.appendChild(lb.l); p.appendChild(lb.r); lb.b.appendChild(lb.s); lb.b.appendChild(p); }
      if (lb.b.parentNode !== prog) { prog.textContent = ''; prog.appendChild(lb.b); }
      secs.forEach(function (x, k) { lb.s.children[k].firstChild.style.width = Math.round(x.items.filter(okItem).length * 100 / x.items.length) + '%'; });
      var a = step.t === 'send' ? 'ตรวจก่อนส่ง' : 'หมวด ' + (secs.indexOf(step) + 1) + ' จาก ' + secs.length, c = 'ทั้งชุดตอบแล้ว ' + doneN() + ' จาก ' + secs.reduce(function (n, x) { return n + x.items.length; }, 0) + ' ข้อ';
      if (lb.l.textContent !== a) lb.l.textContent = a; if (lb.r.textContent !== c) lb.r.textContent = c;
    }
    /** แถบปุ่มล่าง: อยู่ที่เดิมทุกหน้า เปลี่ยนแค่ข้อความ · back = null คือปุ่มเดียวเต็มแถบ */
    var fb = null;
    function footer(back, label, go) {
      if (!fb) { fb = { w: el('div'), a: el('button', 'sr-go sr-ghost', 'ย้อนกลับ'), b: el('button', 'sr-go') }; fb.a.type = fb.b.type = 'button'; fb.a.addEventListener('click', function () { if (!st.sending) fb.back(); }); fb.b.addEventListener('click', function () { fb.go(); }); fb.w.appendChild(fb.a); fb.w.appendChild(fb.b); foot.appendChild(fb.w); }
      fb.back = back; fb.go = go; fb.a.hidden = !back; fb.w.classList.toggle('one', !back); fb.b.disabled = false; fb.b.classList.remove('sr-left'); fb.b.textContent = label; foot.hidden = false; return fb.b;
    }
    function prevStep() { st.i--; st.bad = false; render(); }
    function rSec(step) {
      stage.textContent = '';
      var h = el('div', 'sr-sh'); h.appendChild(el('h2', null, step.title)); h.appendChild(el('p', null, (step.help ? step.help + ' · ' : '') + step.items.length + ' ข้อ')); stage.appendChild(h);
      var c = el('div', 'sr-card sr-sc'); stage.appendChild(c);
      step.items.forEach(function (it) { c.appendChild(qBlock(it, step)); });
      var b2 = footer(prevStep, '', function () {
        var m = step.items.filter(function (it) { return checkStep(it); })[0];
        if (!m) return next();
        st.bad = true; Array.prototype.forEach.call(c.children, function (x) { x.srMark(); });
        var t = c.querySelector('[data-q="' + m.q.id + '"]'); if (t) toView(t);
      });
      st.sync = function () { var left = step.items.filter(function (it) { return checkStep(it); }).length, t = left ? 'เหลืออีก ' + left + ' ข้อ' : (steps[st.i + 1].t === 'sec' ? 'หมวดถัดไป' : 'ตรวจและส่ง'); if (b2.textContent !== t) b2.textContent = t; b2.classList.toggle('sr-left', left > 0); progress(); };
      st.sync();
    }
    /** เลื่อนเฉพาะเนื้อหาให้เห็นข้อ */
    function toView(t) { stage.scrollTop += t.getBoundingClientRect().top - stage.getBoundingClientRect().top - 12; }
    // แป้นพิมพ์มือถือขึ้น: แถบอยู่ที่เดิม · เผื่อที่ว่างท้ายเนื้อหาแล้วเลื่อนช่องที่กรอกขึ้นมา (แบบเดียวกับ mkit)
    function typing(t) { return t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && !/^(checkbox|radio|date)$/.test(t.type); }
    if (!opt.noScroll) {
      stage.addEventListener('focusin', function (e) {
        if (!typing(e.target) || !(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
        wrap.classList.add('sr-kb'); var a = e.target.getBoundingClientRect(), b = stage.getBoundingClientRect();
        if (a.bottom - b.top > b.height * .45) stage.scrollTop += a.top - b.top - Math.min(96, b.height * .2);
      });
      stage.addEventListener('focusout', function () { setTimeout(function () { if (typing(document.activeElement)) return; wrap.classList.remove('sr-kb'); try { window.scrollTo(0, 0); } catch (e) {} }, 80); });
    }
    function optList(q) { return q.kind === 'yesno' ? [{ label: 'ใช่', v: 1 }, { label: 'ไม่ใช่', v: 0 }] : (q.kind === 'rating' ? (q.style === 'face3' ? FACE_L3 : (q.style === 'star' || q.style === 'words' ? LEVEL_L : FACE_L5)).map(function (l, k) { return { label: l, v: k + 1 }; }) : (q.options || []).map(function (o, k) { return { label: o.label, icon: o.icon, other: o.other, v: k }; })); }
    /** ผู้สร้างพิมพ์เลขนำมาเองครบทุกตัวเลือก (1. 2. 3.) → ตัดออก เพราะระบบใส่เลขให้ทุกข้อแล้ว */
    function noNum(ls) { var rx = /^\s*(\d+)\s*[.)]\s*(\S.*)$/; return ls.every(function (t, k) { var m = rx.exec(t); return m && +m[1] === k + 1; }) ? ls.map(function (t) { return rx.exec(t)[2]; }) : ls; }
    /** 1.4.1 ตัวเลือกเป็นแถวเต็มความกว้างแบบเดียวกันทุกข้อ ทุกจอ · เลือกแล้วไม่ยุบ ไม่ขยับ */
    function rowOpts(w, name, os, multi, get, set) {
      var g = el('div', 'sr-ol' + (multi ? ' mu' : '')), ls = noNum(os.map(function (o) { return String(o.label || ''); })); g.setAttribute('role', multi ? 'group' : 'radiogroup'); g.setAttribute('aria-label', name);
      function on(o) { var v = get(); return multi ? (v || []).indexOf(o.v) >= 0 : v === o.v; }
      function sync() { os.forEach(function (o, k) { var x = g.children[k], y = on(o); x.classList.toggle('on', y); x.setAttribute(multi ? 'aria-pressed' : 'aria-checked', String(y)); }); }
      os.forEach(function (o, k) {
        var x = el('button'); x.type = 'button'; if (!multi) x.setAttribute('role', 'radio'); x.appendChild(el('i', null, String(k + 1))); x.appendChild(el('span', null, (o.icon ? o.icon + ' ' : '') + ls[k]));
        x.addEventListener('click', function () { if (multi) { var c = (get() || []).slice(), at = c.indexOf(o.v); if (at >= 0) c.splice(at, 1); else c.push(o.v); set(c.sort(function (p, q) { return p - q; })); } else set(o.v); sync(); vibrate(10); }); g.appendChild(x);
      });
      sync(); w.appendChild(g);
    }
    function pickOpts(w, q, after) { rowOpts(w, q.title, optList(q), q.kind === 'multi', function () { return st.ans[q.id]; }, function (v) { if (Array.isArray(v) && !v.length) delete st.ans[q.id]; else st.ans[q.id] = v; if (after) after(); }); }
    function qBlock(it, step) {
      var q = it.q, b = el('div', 'sr-qi'), body = el('div', 'sr-qb'), err = el('div', 'sr-qe'); b.dataset.q = q.id;
      var h = el('p', 'sr-qt', q.title); if (!q.required) h.appendChild(el('small', null, ' ไม่บังคับ')); b.appendChild(h);
      if (q.help || q.kind === 'multi') b.appendChild(el('p', 'sr-qh', (q.help || '') + (q.kind === 'multi' ? (q.help ? ' · ' : '') + 'เลือกได้หลายข้อ' : '')));
      b.appendChild(body); var ext = el('div', 'sr-ext'); b.appendChild(ext); b.appendChild(err); err.setAttribute('role', 'alert');
      b.srMark = function () {   // ข้อที่ขาด: พื้นสี + ข้อความ · ตอบแล้วเปลี่ยนเป็น "ตอบแล้ว" ที่บรรทัดเดิม ข้อถัดไปจึงไม่ขยับ
        var m = checkStep(it), bad = st.bad && !!m; if (bad) b.srWas = true; b.classList.toggle('bad', bad); err.classList.toggle('ok', !bad);
        var t = bad ? (hasVal(q) || !q.required ? m : 'ข้อนี้ยังไม่ได้ตอบ') : (b.srWas ? '✓ ตอบแล้ว' : ''); if (err.textContent !== t) err.textContent = t;
      };
      function changed() { extras(b, it); b.srMark(); if (st.sync) st.sync(); }
      function faces() {
        body.textContent = '';
        var v = st.ans[q.id], star = q.style === 'star', n3 = q.style === 'face3', row = el('div', star ? 'sr-stars' : 'sr-faces' + (n3 ? ' sr-n3' : '') + (v ? ' sr-dim' : ''));
        (n3 ? [1, 2, 3] : [1, 2, 3, 4, 5]).forEach(function (x) {
          var on = star ? v >= x : v === x, lab = star ? x + ' ดาว ' + LEVEL_L[x - 1] : (n3 ? FACE_L3 : FACE_L5)[x - 1], o = el('button', (star ? 'sr-st' : 'sr-f') + (on ? ' on' : '')); o.type = 'button';
          o.setAttribute('aria-label', lab); o.setAttribute('aria-pressed', String(v === x)); o.innerHTML = star ? starSvg() : faceSvg(n3 ? [1, 3, 5][x - 1] : x); if (!star) o.appendChild(el('span', null, lab));
          o.addEventListener('click', function () { st.ans[q.id] = x; vibrate(10); faces(); changed(); var f = body.querySelector('[aria-pressed=true]'); if (f) f.focus({ preventScroll: true }); }); row.appendChild(o);
        });
        body.appendChild(row); if (star) body.appendChild(el('div', 'sr-st-lab', v ? LEVEL_L[v - 1] : 'แตะดาวเพื่อให้คะแนน'));
      }
      if (q.kind === 'rating' && q.style !== 'words') faces(); else if (isPos(q)) posInput(body, q, changed); else if (q.kind === 'number') numInput(body, q); else if (q.kind === 'text' || q.kind === 'date' || q.kind === 'phone') kidInput(body, q); else pickOpts(body, q, changed);
      extras(b, it);
      b.addEventListener('input', function () { b.srMark(); if (st.sync) st.sync(); });
      b.addEventListener('click', function () { setTimeout(function () { if (b.isConnected) { b.srMark(); if (st.sync) st.sync(); } }, 0); });
      b.srMark();
      return b;
    }
    // ---------- 1.4.0 คำถามตัวเลข ----------
    function numInput(w, q) {
      var cf = q.cfg || {}, l = el('label', 'sr-nb'), inp = el('input'); inp.inputMode = cf.dec ? 'decimal' : 'numeric'; inp.maxLength = 10; inp.placeholder = '0'; inp.autocomplete = 'off';
      inp.setAttribute('aria-label', q.title + (cf.unit ? ' (' + cf.unit + ')' : '')); inp.value = st.ans[q.id] === undefined ? '' : st.ans[q.id];
      inp.addEventListener('input', function () {
        var v = thDigits(inp.value).replace(/[^0-9.\-]/g, ''); if (!cf.dec) v = v.replace(/\..*$/, ''); inp.value = v;
        if (v !== '' && isFinite(Number(v))) st.ans[q.id] = v; else delete st.ans[q.id];
      });
      l.appendChild(inp); if (cf.unit) l.appendChild(el('span', null, cf.unit)); w.appendChild(l);
    }
    // ---------- 1.5.0 ข้อถามตำแหน่ง: รายการยาว ใช้ตัวเลือกของเครื่อง แยกตามหมวด ----------
    function isPos(q) { return q.kind === 'single' && !!q.cfg && q.cfg.pos === true; }
    function posInput(w, q, after) {
      var l = el('label', 'sr-sel'), s = el('select'), z = el('option', null, 'แตะเพื่อเลือกตำแหน่ง'), g = null, last = null; s.setAttribute('aria-label', q.title); z.value = ''; s.appendChild(z);
      (q.options || []).forEach(function (o, k) {
        var ct = o.cat || ''; if (ct && ct !== last) { g = el('optgroup'); g.label = ct; s.appendChild(g); last = ct; }
        var x = el('option', null, o.label); x.value = String(k); (ct ? g : s).appendChild(x);
      });
      s.value = st.ans[q.id] === undefined ? '' : String(st.ans[q.id]); l.classList.toggle('on', s.value !== '');
      s.addEventListener('change', function () { if (s.value === '') delete st.ans[q.id]; else st.ans[q.id] = +s.value; l.classList.toggle('on', s.value !== ''); if (after) after(); });
      l.appendChild(s); w.appendChild(l);
    }
    function rPosStep(c, q) { posInput(c, q); simpleGo(c, q); skipBtn(c, q); }
    /** หน้าแรก: บอกตรง ๆ ว่าถามตำแหน่ง ใครเปิดดูได้ และขอความยินยอม */
    function posNote(c) {
      var w = el('div', 'sr-pn'), u = el('ul'), who = (S.pos && S.pos.who) || []; w.appendChild(el('b', null, 'ก่อนเริ่ม โปรดอ่าน'));
      ['แบบสอบถามนี้ไม่ถามชื่อ แต่ถามตำแหน่งของคุณ เพื่อให้ทีมงานติดตามดูแลได้', 'ถ้าตำแหน่งของคุณมีคนเดียวหรือไม่กี่คน ทีมงานอาจรู้ว่าเป็นคุณ',
        who.length ? 'ทีมงานที่ได้รับมอบหมายเปิดดูคำตอบตามตำแหน่งได้ คนอื่นเห็นแค่ยอดรวม' : 'ผลแสดงเป็นยอดรวมเท่านั้น'].forEach(function (t) { u.appendChild(el('li', null, t)); });
      w.appendChild(u); w.appendChild(el('p', null, 'กด "' + (tx('btn') || DT.btn) + '"' + ' เมื่อยินยอมให้เก็บและใช้คำตอบตามนี้ ถ้าไม่สะดวก ปิดหน้านี้ได้')); c.appendChild(w);
    }
    function rNumStep(c, q) { numInput(c, q); simpleGo(c, q); skipBtn(c, q); }
    // ---------- 1.4.0 ทำค้างไว้ ----------
    function rBack(c) {
      c.appendChild(el('p', 'sr-q', 'ทำค้างไว้ ' + doneN() + ' จาก ' + nAsk + ' ข้อ'));
      c.appendChild(el('p', 'sr-qs', 'คำตอบเก็บไว้ในเครื่องนี้เท่านั้น ยังไม่ได้ส่ง ปิดหน้านี้ได้ แล้วเปิดลิงก์หรือสแกน QR เดิมเพื่อทำต่อ ระบบลบเองเมื่อครบ 7 วัน'));
      if (LONG) c.appendChild(segs());
      var goOn = function () { st.back = false; render(); }, x = el('button', 'sr-go sr-ghost', 'ลบคำตอบแล้วเริ่มใหม่'); x.type = 'button';
      if (LONG) footer(null, 'ทำต่อ', goOn); else { var g = el('button', 'sr-go', 'ทำต่อ'); g.type = 'button'; g.addEventListener('click', goOn); c.appendChild(g); }
      x.addEventListener('click', function () { saveDrop(); st.back = false; st.i = 0; st.ans = {}; st.age = ''; st.bad = false; render(); });
      c.appendChild(x);
      c.appendChild(el('div', 'sr-warn', 'ถ้าใช้เครื่องร่วมกับคนอื่น ให้ลบคำตอบก่อนลุกจากเครื่อง'));
    }
    // ---------- 1.4.0 ขอให้ติดต่อกลับ (ผู้ตอบเลือกเอง ไม่บังคับ) ----------
    function contactBox(c) {
      var w = el('div', 'sr-ct'), t = el('button', 'sr-tg'), sw = el('i'); t.type = 'button'; t.setAttribute('role', 'switch'); sw.appendChild(el('u')); t.appendChild(sw); t.appendChild(el('b', null, 'อยากให้มีคนติดต่อกลับ'));
      w.appendChild(t); w.appendChild(el('p', 'sr-ch', 'มีเรื่องที่อยากเล่าหรือขอความช่วยเหลือ ไม่บังคับ'));
      var bx = el('div'); w.appendChild(bx); c.appendChild(w);
      var F = st.ct; if (!F.k && CT.list.length === 1) F.k = CT.list[0].k;
      function inp(label, key, max, area) { var l = el('label', 'sr-cl', label), i = el(area ? 'textarea' : 'input', area ? 'sr-ta sr-ta-s' : 'sr-in'); i.maxLength = max; i.value = F[key]; i.autocomplete = key === 'tel' ? 'tel' : (key === 'name' ? 'nickname' : 'off'); i.addEventListener('input', function () { F[key] = i.value; }); l.appendChild(i); bx.appendChild(l); }
      function draw() {
        t.setAttribute('aria-checked', String(F.on)); bx.textContent = ''; if (!F.on) return;
        bx.appendChild(el('p', 'sr-cl', 'อยากคุยกับใคร'));
        rowOpts(bx, 'อยากคุยกับใคร', CT.list.map(function (p) { return { label: p.label, v: p.k }; }), false, function () { return F.k; }, function (v) { F.k = v; });
        inp('ชื่อที่ให้เรียก', 'name', 60); inp('เบอร์โทรหรือไลน์', 'tel', 60); inp('อยากบอกอะไรไว้ก่อน (ไม่บังคับ)', 'msg', 500, true);
        var l2 = el('label', 'sr-ck'), k2 = el('input'); k2.type = 'checkbox'; k2.checked = F.share; k2.addEventListener('change', function () { F.share = k2.checked; note(); }); l2.appendChild(k2); l2.appendChild(el('span', null, 'ให้เขาเห็นคำตอบของฉันด้วย จะได้ไม่ต้องเล่าซ้ำ')); bx.appendChild(l2);
        var nt = el('div', 'sr-note'); bx.appendChild(nt);
        function note() { nt.textContent = 'เห็นเฉพาะคนที่คุณเลือก ' + (F.share ? 'เขาจะเห็นคำตอบทั้งชุดของคุณด้วย' : (S.pos ? 'เก็บแยกจากคำตอบ' : 'เก็บแยกจากคำตอบ คนรับเรื่องจะไม่เห็นว่าคุณตอบอะไร')) + ' ชื่อและเบอร์ถูกลบเมื่อดูแลแล้ว หรือครบ 90 วัน'; }
        note();
      }
      t.addEventListener('click', function () { F.on = !F.on; draw(); });
      draw();
    }
    function contactBad() { var F = st.ct; if (!CT || !F.on) return ''; if (!F.k) return 'เลือกคนที่อยากคุยด้วยก่อนค่ะ'; if (!F.name.trim()) return 'พิมพ์ชื่อที่ให้เรียกก่อนค่ะ'; if (!F.tel.trim()) return 'พิมพ์เบอร์โทรหรือไลน์ที่ติดต่อได้ก่อนค่ะ'; return ''; }

    function render() {
      clearTimeout(st.timer); clearTimeout(st.kioskTimer);
      var step = steps[st.i];
      st.sync = null; foot.hidden = true;
      bk.hidden = step.t === 'intro' || step.t === 'end' || LONG || st.back;
      pz.hidden = !SKEY || st.back || step.t === 'intro' || step.t === 'end' || (step.t === 'send' && !LONG); bk.classList.toggle('gone', LONG && bk.hidden);
      progress();
      if (step.t === 'sec' && !st.back) {
        rSec(step); stage.scrollTop = 0; var b0 = st.bad && stage.querySelector('.sr-qi.bad'); if (b0) toView(b0); return;
      }
      var c = card();
      if (st.back) return rBack(c);
      stage.scrollTop = 0;   // 1.4.1 หัวอยู่กับที่ เลื่อนเฉพาะเนื้อหา
      if (step.t === 'intro') return rIntro(c);
      if (step.t === 'age') return rAge(c);
      if (step.t === 'send') return rSend(c);
      if (step.t === 'end') return rEnd(c);
      var q = step.q;
      st.step = step;
      title(c, step);
      if (q.kind === 'rating') { if (q.style === 'star') rStars(c, q); else if (q.style === 'words') rWords(c, q); else rFaces(c, q); }
      else if (isPos(q)) rPosStep(c, q);
      else if (q.kind === 'single' || q.kind === 'multi') rChoice(c, q);
      else if (q.kind === 'yesno') rYesNo(c, q);
      else if (q.kind === 'text') rText(c, q);
      else if (q.kind === 'date') rDateStep(c, q);
      else if (q.kind === 'phone') rPhoneStep(c, q);
      else if (q.kind === 'number') rNumStep(c, q);
      if (hold(step)) { st.step = step; extras(c, step); holdGo(c, step); }
    }
    // ---------- 1.3.0 อื่น ๆ (ระบุ) · ข้อที่มีเงื่อนไข (หน้าเดียวกัน) · วันที่ · เบอร์โทร ----------
    function holdNow() { return !!(st.step && st.step.q && hold(st.step) && steps[st.i] === st.step); }
    function hold(step) { return step.t === 'q' && (step.kids.length > 0 || (step.q.options || []).some(function (o) { return o.other; })); }
    function picked(q) { var v = st.ans[q.id]; return v === undefined || v === null ? [] : (Array.isArray(v) ? v : [v]); }
    function shown(kid) { var p = bySeq[kid.cond.seq]; if (!p) return false; var v = picked(p); return v.some(function (x) { return kid.cond.opts.indexOf(x) >= 0; }); }
    function otherOn(q) { var v = picked(q); return (q.options || []).filter(function (o, k) { return o.other && v.indexOf(k) >= 0; })[0] || null; }
    function extras(c, step) {
      var box = c.querySelector('.sr-ext'); if (!box) { box = el('div', 'sr-ext'); var g0 = c.querySelector('.sr-mzbox'); c.insertBefore(box, g0 || null); }
      box.textContent = '';
      var q = step.q, oo = otherOn(q);
      if (oo) {
        var w = el('div', 'sr-oth'), lb = el('label', null, 'โปรดระบุ "' + oo.label + '"'), inp = el('input', 'sr-in');
        inp.id = 'sro-' + q.id; lb.htmlFor = inp.id; inp.maxLength = 200; inp.value = st.ans[q.id + '_o'] || '';
        inp.addEventListener('input', function () { if (inp.value.trim()) st.ans[q.id + '_o'] = inp.value.trim(); else delete st.ans[q.id + '_o']; errOf(c).textContent = ''; });
        w.appendChild(lb); w.appendChild(inp); box.appendChild(w);
      } else delete st.ans[q.id + '_o'];
      step.kids.forEach(function (k) {
        if (!shown(k)) { delete st.ans[k.id]; delete st.ans[k.id + '_o']; return; }
        var w2 = el('div', 'sr-kid');
        var h = el('p', 'sr-kq', k.title); if (k.required) h.appendChild(el('span', 'sr-req', ' *')); w2.appendChild(h);
        if (k.help) w2.appendChild(el('p', 'sr-qs', k.help));
        kidInput(w2, k); box.appendChild(w2);
      });
    }
    function errOf(c) { var e = c.querySelector('.sr-err.sr-hold'); if (!e) { e = el('div', 'sr-err sr-hold'); c.appendChild(e); } return e; }
    function holdGo(c, step) {
      var old = c.querySelector('.sr-go'); if (old && step.q.kind === 'multi') old.remove();
      var go = el('button', 'sr-go', 'ถัดไป'); go.type = 'button';
      var skip = c.querySelector('.sr-skip'); c.insertBefore(go, skip || null);
      errOf(c);
      go.addEventListener('click', function () {
        var m = checkStep(step);
        if (m) { errOf(c).textContent = m; return; }
        next();
      });
    }
    function kidInput(w, k) {
      if (k.kind === 'text') {
        var ta = el('textarea', 'sr-ta sr-ta-s'); ta.maxLength = 1000; ta.value = st.ans[k.id] || ''; ta.setAttribute('aria-label', k.title);
        ta.addEventListener('input', function () { var v = ta.value.trim(); if (v) st.ans[k.id] = v; else delete st.ans[k.id]; });
        w.appendChild(ta); w.appendChild(el('div', 'sr-warn', 'อย่าใส่ชื่อ เบอร์โทร หรือเลขบัตรประชาชนนะคะ'));
      } else if (k.kind === 'date') dateInput(w, k);
      else if (k.kind === 'phone') phoneInput(w, k);
      else if (k.kind === 'number') numInput(w, k);
      else if (k.kind === 'yesno' || k.kind === 'single' || k.kind === 'multi' || k.kind === 'rating') {
        if (LONG) return pickOpts(w, k);
        var multi = k.kind === 'multi', opts = k.kind === 'yesno' ? [{ label: 'ใช่' }, { label: 'ไม่ใช่' }] : (k.kind === 'rating' ? [5, 4, 3, 2, 1].map(function (v) { return { label: LEVEL_L[v - 1], v: v }; }) : (k.options || []));
        var box = el('div', 'sr-chips sr-one sr-mini');
        opts.forEach(function (o, i) {
          var val = k.kind === 'yesno' ? (i === 0 ? 1 : 0) : (k.kind === 'rating' ? o.v : i);
          var on = function () { var v = st.ans[k.id]; return multi ? (v || []).indexOf(val) >= 0 : v === val; };
          var b = el('button', 'sr-chip' + (on() ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', String(on()));
          if (multi) b.appendChild(el('span', 'sr-box', on() ? '✓' : ''));
          b.appendChild(el('span', null, o.label));
          b.addEventListener('click', function () {
            if (multi) { var cur = (st.ans[k.id] || []).slice(), at = cur.indexOf(val); if (at >= 0) cur.splice(at, 1); else cur.push(val); if (cur.length) st.ans[k.id] = cur.sort(); else delete st.ans[k.id]; }
            else st.ans[k.id] = val;
            Array.prototype.forEach.call(box.children, function (x, j) {
              var v2 = k.kind === 'yesno' ? (j === 0 ? 1 : 0) : (k.kind === 'rating' ? opts[j].v : j), o2 = multi ? (st.ans[k.id] || []).indexOf(v2) >= 0 : st.ans[k.id] === v2;
              x.classList.toggle('on', o2); x.setAttribute('aria-pressed', String(o2)); var bx = x.querySelector('.sr-box'); if (bx) bx.textContent = o2 ? '✓' : '';
            });
            vibrate(12);
          });
          box.appendChild(b);
        });
        w.appendChild(box);
      }
    }
    function bkk(days) { var d = new Date(Date.now() + 7 * 3600000 + (days || 0) * 86400000); return d.toISOString().slice(0, 10); }
    function be(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? m[3] + '/' + m[2] + '/' + (+m[1] + 543) : ''; }
    function dateInput(w, q) {
      var cf = q.cfg || { noFuture: true, back: 90 };
      var row = el('div', 'sr-date'), inp = el('input', 'sr-in'); inp.type = 'date'; inp.setAttribute('aria-label', q.title);
      if (cf.noFuture) inp.max = bkk(0); if (cf.back) inp.min = bkk(-cf.back);
      inp.value = st.ans[q.id] || '';
      var show = el('div', 'sr-dshow', st.ans[q.id] ? 'วันที่ ' + be(st.ans[q.id]) : 'ยังไม่ได้เลือกวันที่');
      var set = function (v) { if (v) st.ans[q.id] = v; else delete st.ans[q.id]; inp.value = v || ''; show.textContent = v ? 'วันที่ ' + be(v) : 'ยังไม่ได้เลือกวันที่'; sync(); };
      inp.addEventListener('change', function () { set(inp.value); });
      var quick = el('div', 'sr-dq'), btns = [];
      [['วันนี้', 0], ['เมื่อวาน', -1]].forEach(function (x) {
        if (cf.back && -x[1] > cf.back) return;
        var b = el('button', 'sr-chip'); b.type = 'button'; b.appendChild(el('span', null, x[0])); b.dataset.d = bkk(x[1]);
        b.addEventListener('click', function () { set(b.dataset.d); vibrate(12); }); quick.appendChild(b); btns.push(b);
      });
      function sync() { btns.forEach(function (b) { var on = b.dataset.d === st.ans[q.id]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); }
      row.appendChild(inp); w.appendChild(quick); w.appendChild(row); w.appendChild(show); sync();
    }
    function phoneInput(w, q) {
      var inp = el('input', 'sr-in sr-ph'); inp.type = 'tel'; inp.inputMode = 'tel'; inp.autocomplete = 'tel'; inp.maxLength = 12; inp.placeholder = '08x-xxx-xxxx';
      inp.setAttribute('aria-label', q.title); inp.value = st.ans[q.id] || '';
      inp.addEventListener('input', function () { var d = inp.value.replace(/\D/g, '').slice(0, 10); inp.value = d.length > 6 ? d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6) : (d.length > 3 ? d.slice(0, 3) + '-' + d.slice(3) : d); if (d) st.ans[q.id] = d; else delete st.ans[q.id]; });
      w.appendChild(inp);
      w.appendChild(el('div', 'sr-lock', '🔒 เบอร์นี้เข้ารหัสไว้ เห็นได้เฉพาะเจ้าหน้าที่ผู้รับเรื่อง และจะถูกลบเมื่อดำเนินการเสร็จ หรือครบ 30 วัน'));
    }
    function badVal(q) {
      var v = st.ans[q.id];
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return q.required ? 'กรุณาตอบข้อ "' + q.title + '"' : '';
      if (q.kind === 'number') {
        var nc = q.cfg || {}, nv = Number(v);
        if (!isFinite(nv) || (nc.min != null && nv < nc.min) || (nc.max != null && nv > nc.max)) return 'กรอกได้ตั้งแต่ ' + (nc.min == null ? '…' : nc.min) + ' ถึง ' + (nc.max == null ? '…' : nc.max) + (nc.unit ? ' ' + nc.unit : '');
      }
      if (q.kind === 'phone' && !/^0\d{8,9}$/.test(String(v))) return 'เบอร์โทรต้องเป็นตัวเลข 9–10 หลัก ขึ้นต้นด้วย 0';
      if (q.kind === 'date') { var cf = q.cfg || {}; if (cf.noFuture && v > bkk(0)) return 'เลือกวันในอนาคตไม่ได้'; if (cf.back && v < bkk(-cf.back)) return 'เลือกย้อนหลังได้ไม่เกิน ' + cf.back + ' วัน'; }
      return '';
    }
    function checkStep(step) {
      var q = step.q, m = badVal(q); if (m) return m;
      var oo = otherOn(q); if (oo && !String(st.ans[q.id + '_o'] || '').trim()) return 'กรุณาระบุ "' + oo.label + '"';
      for (var k = 0; k < step.kids.length; k++) {
        var kid = step.kids[k]; if (!shown(kid)) continue;
        m = badVal(kid); if (m) return m;
      }
      return '';
    }
    function rDateStep(c, q) { dateInput(c, q); simpleGo(c, q); skipBtn(c, q); }
    function rPhoneStep(c, q) { phoneInput(c, q); simpleGo(c, q); skipBtn(c, q); }
    function simpleGo(c, q) {
      var err = el('div', 'sr-err'); c.appendChild(err);
      var go = el('button', 'sr-go', 'ถัดไป'); go.type = 'button'; c.appendChild(go);
      go.addEventListener('click', function () { var m = badVal(q); if (m) { err.textContent = m; return; } next(); });
    }
    function rIntro(c) {
      if (PER) {   // ประเมินเจ้าหน้าที่รายบุคคล: ชื่อจริงเต็ม + ตำแหน่ง (ไม่มีรูป · ผู้ใช้ตัดสินใจ 2 ธ.ค. 2569)
        c.appendChild(el('p', 'sr-qs', 'คุณกำลังประเมินการให้บริการของ'));
        var pc = el('div', 'sr-person');
        pc.appendChild(el('b', null, PER.name)); pc.appendChild(el('span', null, PER.position || ''));
        if (PER.group) pc.appendChild(el('i', null, PER.group));
        c.appendChild(pc);
        c.appendChild(el('div', 'sr-note', 'ใช้เวลาไม่ถึง ' + nMin + ' นาที · ไม่ถามชื่อ เบอร์โทร หรือเลขบัตรประชาชน เก็บแค่อายุ'));
        c.appendChild(mz('hi', fun ? 'ช่วยบอกหน่อยนะ บริการเป็นอย่างไรบ้าง' : ''));
        var g0 = el('button', 'sr-go', 'เริ่มประเมิน'); g0.type = 'button'; g0.addEventListener('click', next); c.appendChild(g0);
        return;
      }
      var hi = tx('hi') || S.title || 'แบบสอบถาม';
      c.appendChild(el('p', 'sr-q', hi));
      if (hi !== S.title && S.title) c.appendChild(el('p', 'sr-qs', S.title));
      if (LONG) c.appendChild(el('p', 'sr-qs', nAsk + ' ข้อ ใช้เวลาราว ' + nMin + ' นาที' + (SKEY ? ' พักแล้วกลับมาทำต่อได้' : '')));
      if (S.room) c.appendChild(el('div', 'sr-room', '📍 ' + S.room.name));   // แบบสอบถามรายห้อง: ชื่อห้องมากับ QR
      if (S.description) c.appendChild(el('p', 'sr-qs sr-desc', S.description));
      if (S.channel === 'public') c.appendChild(el('div', 'sr-note', 'ไม่ถามชื่อ เลขบัตรประชาชน หรือเบอร์โทร เก็บแค่อายุเพื่อดูภาพรวม' + (CT ? ' ยกเว้นคุณอยากให้ติดต่อกลับ' : '')));
      else if (S.pos && S.identity !== 'named') posNote(c);   // 1.5.0
      else if (S.qr) c.appendChild(el('div', 'sr-note', 'ไม่ถามชื่อ และระบบไม่รู้ว่าใครเป็นคนตอบ ผลแสดงเป็นยอดรวม'));
      else if (S.identity === 'named') c.appendChild(el('div', 'sr-note', 'แบบระบุตัวตน — ผู้สร้างแบบสอบถามเห็นว่าใครตอบอะไร'));
      else {
        c.appendChild(el('div', 'sr-note', 'แบบไม่ระบุตัวตน — ระบบจำแค่ว่าคุณตอบแล้ว ไม่ผูกชื่อกับคำตอบ'));
        if (S.breakdown) c.appendChild(el('div', 'sr-warn', 'ผลจะสรุปแยกรายกลุ่มงาน กลุ่มที่มีคนน้อยอาจทำให้รู้ได้ว่าใครตอบ'));
      }
      c.appendChild(mz('hi', fun || (TXS.say && !HD.say) ? tx('say') : ''));
      if (LONG) { footer(null, tx('btn') || DT.btn, next); return; }
      var go = el('button', 'sr-go', tx('btn') || DT.btn); go.type = 'button'; go.addEventListener('click', next); c.appendChild(go);
    }
    function rAge(c) {
      c.appendChild(el('p', 'sr-q', fun ? 'ปีนี้อายุเท่าไหร่คะ?' : 'อายุ (ปี)'));
      c.appendChild(el('p', 'sr-qs', 'กรอกเป็นตัวเลข'));
      var row = el('div', 'sr-age');
      var mi = el('button', null, '−'), inp = el('input'), pl = el('button', null, '+');
      mi.type = pl.type = 'button'; mi.setAttribute('aria-label', 'ลดอายุ'); pl.setAttribute('aria-label', 'เพิ่มอายุ');
      inp.inputMode = 'numeric'; inp.value = st.age; inp.placeholder = '0'; inp.setAttribute('aria-label', 'อายุ (ปี)');
      row.appendChild(mi); row.appendChild(inp); row.appendChild(pl); c.appendChild(row);
      var err = el('div', 'sr-err'); c.appendChild(err);
      function set(v) { v = Math.max(1, Math.min(120, v)); inp.value = v; st.age = v; err.textContent = ''; }
      mi.addEventListener('click', function () { set((+inp.value || 31) - 1); });
      pl.addEventListener('click', function () { set((+inp.value || 29) + 1); });
      inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 3); st.age = inp.value; err.textContent = ''; });
      c.appendChild(mz('hi', ''));
      var go = el('button', 'sr-go', 'ถัดไป'); go.type = 'button'; c.appendChild(go);
      function ok() { var v = +inp.value; if (!inp.value || v < 1 || v > 120) { err.textContent = 'กรอกอายุเป็นตัวเลข 1–120'; inp.focus(); return; } st.age = v; next(); }
      go.addEventListener('click', ok);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    }
    function afterRating(c, q, v) {
      st.ans[q.id] = v;
      var r = reactFor(q, v), box = c.querySelector('.sr-mzbox');
      if (fun && box) { box.textContent = ''; box.appendChild(mz(r.mood, r.text)); }
      later(fun ? 1500 : 450);
    }
    function rFaces(c, q) {
      var n3 = q.style === 'face3', vals = n3 ? [1, 2, 3] : [1, 2, 3, 4, 5];
      var row = el('div', 'sr-faces' + (n3 ? ' sr-n3' : '')); c.appendChild(row);
      vals.forEach(function (v) {
        var s = n3 ? [1, 3, 5][v - 1] : v, lab = (n3 ? FACE_L3 : FACE_L5)[v - 1];
        var b = el('button', 'sr-f' + (st.ans[q.id] === v ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-label', lab);
        b.innerHTML = faceSvg(s); b.appendChild(el('span', null, lab));
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(row.children, function (x) { x.classList.remove('on'); });
          void b.offsetWidth; b.classList.add('on'); row.classList.add('sr-dim');
          if (fun) { var rb = row.getBoundingClientRect(), bb = b.getBoundingClientRect(); burst(row, s, bb.left - rb.left + bb.width / 2, bb.top - rb.top + 30); }
          vibrate(s === 5 ? [20, 40, 20] : 15);
          afterRating(c, q, v);
        });
        row.appendChild(b);
      });
      if (st.ans[q.id]) row.classList.add('sr-dim');
      c.appendChild(el('div', 'sr-mzbox')).appendChild(mz('hi', ''));
      skipBtn(c, q);
    }
    function rStars(c, q) {
      var row = el('div', 'sr-stars'); c.appendChild(row);
      var lab = el('div', 'sr-st-lab', st.ans[q.id] ? LEVEL_L[st.ans[q.id] - 1] : ''); c.appendChild(lab);
      for (var i = 1; i <= 5; i++) (function (i) {
        var b = el('button', 'sr-st' + (st.ans[q.id] >= i ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-label', i + ' ดาว · ' + LEVEL_L[i - 1]);
        b.innerHTML = starSvg();
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(row.children, function (x, k) {
            if (!x.classList || !x.classList.contains('sr-st')) return;
            x.classList.remove('on', 'sad'); void x.offsetWidth;
            if (k < i) { x.style.setProperty('--d', (k * 0.08) + 's'); x.classList.add('on'); if (i <= 2) x.classList.add('sad'); }
          });
          lab.textContent = LEVEL_L[i - 1];
          if (fun) {
            var hb = row.getBoundingClientRect(), bb = b.getBoundingClientRect(), cx = bb.left - hb.left + bb.width / 2;
            if (i <= 2) rain(row, cx); else setTimeout(function () { burst(row, i, cx, bb.top - hb.top + bb.height / 2); }, i * 80);
          }
          vibrate(15);
          afterRating(c, q, i);
        });
        row.appendChild(b);
      })(i);
      c.appendChild(el('div', 'sr-mzbox')).appendChild(mz('hi', ''));
      skipBtn(c, q);
    }
    function rWords(c, q) {
      var box = el('div', 'sr-chips sr-one'); c.appendChild(box);
      [5, 4, 3, 2, 1].forEach(function (v) {
        var b = el('button', 'sr-chip' + (st.ans[q.id] === v ? ' on' : '')); b.type = 'button';
        b.appendChild(el('span', null, LEVEL_L[v - 1]));
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(box.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); vibrate(15);
          afterRating(c, q, v);
        });
        box.appendChild(b);
      });
      c.appendChild(el('div', 'sr-mzbox')).appendChild(mz('hi', ''));
      skipBtn(c, q);
    }
    function rChoice(c, q) {
      var multi = q.kind === 'multi', opts = q.options || [];
      var long = opts.some(function (o) { return String(o.label).length > 16; });
      var box = el('div', 'sr-chips' + (long || opts.length < 3 ? ' sr-one' : '')); c.appendChild(box);
      var cur = multi ? (st.ans[q.id] || []).slice() : st.ans[q.id];
      var go = null;
      opts.forEach(function (o, k) {
        var on = multi ? cur.indexOf(k) >= 0 : cur === k;
        var b = el('button', 'sr-chip' + (on ? ' on' : '')); b.type = 'button';
        if (multi) b.appendChild(el('span', 'sr-box', on ? '✓' : ''));
        if (o.icon) b.appendChild(el('span', 'sr-ic', o.icon));
        b.appendChild(el('span', null, o.label));
        b.setAttribute('aria-pressed', String(on));
        b.addEventListener('click', function () {
          vibrate(12);
          if (multi) {
            var at = cur.indexOf(k);
            if (at >= 0) cur.splice(at, 1); else cur.push(k);
            var now = cur.indexOf(k) >= 0; b.classList.toggle('on', now); b.setAttribute('aria-pressed', String(now));
            b.querySelector('.sr-box').textContent = now ? '✓' : '';
            if (go) go.disabled = q.required && !cur.length;
            if (holdNow()) { if (cur.length) st.ans[q.id] = cur.slice().sort(); else delete st.ans[q.id]; extras(c, st.step); }
            return;
          }
          Array.prototype.forEach.call(box.children, function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
          b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
          st.ans[q.id] = k;
          var mb = c.querySelector('.sr-mzbox'); if (fun && mb) { mb.textContent = ''; mb.appendChild(mz('happy', 'รับทราบค่ะ')); }
          if (holdNow()) extras(c, st.step); else later(fun ? 900 : 350);
        });
        box.appendChild(b);
      });
      c.appendChild(el('div', 'sr-mzbox')).appendChild(mz('hi', ''));
      if (multi && holdNow()) { skipBtn(c, q); return; }
      if (multi) {
        go = el('button', 'sr-go', 'ถัดไป'); go.type = 'button'; go.disabled = q.required && !cur.length;
        go.addEventListener('click', function () { if (cur.length) st.ans[q.id] = cur.slice().sort(); else delete st.ans[q.id]; next(); });
        c.appendChild(go);
      }
      skipBtn(c, q);
    }
    function rYesNo(c, q) {
      var box = el('div', 'sr-yn'); c.appendChild(box);
      [[1, '👍', 'ใช่'], [0, '👎', 'ไม่ใช่']].forEach(function (x) {
        var b = el('button', 'sr-chip' + (st.ans[q.id] === x[0] ? ' on' : '')); b.type = 'button';
        b.appendChild(el('span', 'sr-ic', x[1])); b.appendChild(el('span', null, x[2]));
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(box.children, function (y) { y.classList.remove('on'); }); b.classList.add('on'); vibrate(12);
          st.ans[q.id] = x[0];
          var mb = c.querySelector('.sr-mzbox'); if (fun && mb) { mb.textContent = ''; mb.appendChild(mz('happy', 'รับทราบค่ะ')); }
          if (holdNow()) extras(c, st.step); else later(fun ? 900 : 350);
        });
        box.appendChild(b);
      });
      c.appendChild(el('div', 'sr-mzbox')).appendChild(mz('hi', ''));
      skipBtn(c, q);
    }
    function rText(c, q) {
      var ta = el('textarea', 'sr-ta'); ta.maxLength = 1000; ta.placeholder = 'พิมพ์ความเห็นตรงนี้'; ta.value = st.ans[q.id] || '';
      ta.setAttribute('aria-label', q.title); c.appendChild(ta);
      c.appendChild(el('div', 'sr-warn', 'อย่าใส่ชื่อ เบอร์โทร หรือเลขบัตรประชาชนนะคะ'));
      var err = el('div', 'sr-err'); c.appendChild(err);
      var go = el('button', 'sr-go', 'ถัดไป'); go.type = 'button'; c.appendChild(go);
      ta.addEventListener('input', function () { err.textContent = ''; });
      go.addEventListener('click', function () {
        var v = ta.value.trim();
        if (!v && q.required) { err.textContent = 'กรุณาพิมพ์คำตอบ'; ta.focus(); return; }
        if (v) st.ans[q.id] = v; else delete st.ans[q.id];
        next();
      });
      skipBtn(c, q);
    }
    function missing() {
      for (var k = 0; k < steps.length; k++) {
        var s = steps[k];
        if (s.t === 'age' && !(st.age >= 1 && st.age <= 120)) return k;
        if (s.t === 'q' && checkStep(s)) return k;
        if (s.t === 'sec' && s.items.some(function (it) { return checkStep(it); })) return k;
      }
      return -1;
    }
    function rSend(c) {
      c.appendChild(el('p', 'sr-q', S.channel === 'staff' ? 'ตอบครบทุกข้อแล้ว' : (fun ? 'เย้! ตอบครบแล้ว' : 'ตอบครบแล้ว')));
      if (PER) c.appendChild(el('p', 'sr-qs', 'ตรวจคำตอบได้ด้วยปุ่มย้อนกลับ ถ้าพร้อมแล้วกดส่งได้เลย')); else if (tx('send')) c.appendChild(el('p', 'sr-qs', tx('send')));
      if (LONG) {
        var rv = el('div', 'sr-rv'); c.appendChild(rv);
        steps.forEach(function (x, k) {
          if (x.t !== 'sec') return;
          var bd = x.items.some(function (it) { return checkStep(it); }), b = el('button'); b.type = 'button'; b.appendChild(el('i', bd ? 'no' : '', bd ? '!' : '✓')); b.appendChild(el('span', null, x.title)); b.appendChild(el('u', null, bd ? 'ตอบต่อ' : 'ดูคำตอบ'));
          b.addEventListener('click', function () { st.i = k; st.bad = bd; render(); }); rv.appendChild(b);
        });
      } else c.appendChild(mz('happy', fun && S.channel !== 'staff' ? 'ขอบคุณที่ช่วย' + TH.who + 'นะคะ' : ''));
      if (CT) contactBox(c);
      var err = el('div', 'sr-err'); c.appendChild(err);
      var go = LONG ? footer(prevStep, 'ส่งแบบสอบถาม', doSend) : el('button', 'sr-go', PER ? 'ส่งแบบประเมิน' : 'ส่งแบบสอบถาม'); if (!LONG) { go.type = 'button'; c.appendChild(go); go.addEventListener('click', doSend); }
      ['input', 'click'].forEach(function (ev) { c.addEventListener(ev, function (e) { if (!go.contains(e.target)) err.textContent = ''; }); });
      function doSend() {
        var m = missing();
        if (m >= 0) { st.i = m; st.bad = true; render(); return; }
        var cb = contactBad(); if (cb) { err.textContent = cb; err.scrollIntoView({ block: 'nearest' }); return; }
        st.sending = true; go.disabled = true; go.textContent = 'กำลังส่ง…'; err.textContent = '';
        steps.reduce(function (l, s3) { return l.concat(s3.t === 'sec' ? s3.items : [s3]); }, []).forEach(function (s2) { if (s2.t === 'q') s2.kids.forEach(function (kd) { if (!shown(kd)) { delete st.ans[kd.id]; delete st.ans[kd.id + '_o']; } }); });
        var payload = { answers: st.ans };
        if (S.askAge) payload.age = +st.age;
        if (CT && st.ct.on) payload.contact = { k: st.ct.k, name: st.ct.name.trim(), tel: st.ct.tel.trim(), msg: st.ct.msg.trim(), share: st.ct.share };
        Promise.resolve(opt.submit ? opt.submit(payload) : { ok: true }).then(function (res) {
          st.sending = false;
          if (res && res.ok) { st.sent = true; saveDrop(); st.i = steps.length - 1; render(); return; }
          if (res && res.code === 'already') { st.sent = true; saveDrop(); st.i = steps.length - 1; st.already = true; render(); return; }
          go.disabled = false; go.textContent = 'ลองส่งอีกครั้ง';
          err.textContent = (res && res.message) || 'ส่งไม่สำเร็จ กรุณาลองใหม่'; if (LONG) err.scrollIntoView({ block: 'nearest' });
        }, function () {
          st.sending = false; go.disabled = false; go.textContent = 'ลองส่งอีกครั้ง';
          err.textContent = 'เชื่อมต่อไม่ได้ ตรวจสัญญาณอินเทอร์เน็ตแล้วกดส่งอีกครั้ง (คำตอบยังอยู่ครบ)'; if (LONG) err.scrollIntoView({ block: 'nearest' });
        });
      }
    }
    function rEnd(c) {
      c.classList.add('sr-end');
      c.appendChild(el('p', 'sr-q', st.already ? (PER ? 'เครื่องนี้ประเมินท่านนี้ไปแล้ววันนี้' : 'คุณตอบแบบสอบถามนี้แล้ว') : (PER ? (fun ? 'ขอบคุณมากนะคะ!' : 'ส่งแบบประเมินแล้ว ขอบคุณค่ะ') : (tx('thx') || 'ส่งแล้ว'))));
      var sb = PER ? 'ความเห็นของคุณจะส่งถึงเจ้าหน้าที่ เพื่อนำไปพัฒนาการบริการ' : tx('sub'); if (sb) c.appendChild(el('p', 'sr-qs', sb));
      if (fun) c.appendChild(mz('happy', '')); else c.appendChild(el('div', 'sr-big-ok', '✓'));
      if (!st.already && CT && st.ct.on) c.appendChild(el('div', 'sr-note', 'เรื่องของคุณส่งถึง ' + ((CT.list.filter(function (p) { return p.k === st.ct.k; })[0] || {}).label || 'ผู้รับเรื่อง') + ' แล้ว เขาจะติดต่อกลับ'));
      if (CT && CT.note) c.appendChild(el('div', 'sr-note sr-desc', CT.note));
      if (SKEY && !opt.onDone) c.appendChild(el('p', 'sr-count', 'คำตอบที่เก็บในเครื่องนี้ถูกลบแล้ว ปิดหน้านี้ได้เลย'));
      if (opt.kiosk) {
        var again = el('button', 'sr-go', 'ให้คนถัดไปตอบ'); again.type = 'button'; c.appendChild(again);
        var cnt = el('div', 'sr-count'); c.appendChild(cnt);
        var left = 20;
        var tick = function () { cnt.textContent = 'กลับหน้าแรกอัตโนมัติใน ' + left + ' วินาที'; if (left-- <= 0) restart(); else st.kioskTimer = setTimeout(tick, 1000); };
        tick();
        again.addEventListener('click', restart);
      }
      if (opt.onDone) {
        var b = el('button', 'sr-go' + (opt.kiosk ? ' sr-ghost' : ''), opt.doneLabel || 'กลับ'); b.type = 'button';
        b.addEventListener('click', function () { clearTimeout(st.kioskTimer); opt.onDone(); }); c.appendChild(b);
      }
      if (fun && !st.already) confetti(wrap, TH.conf);
      vibrate([20, 40, 20]);
    }
    function restart() { clearTimeout(st.kioskTimer); st.i = 0; st.ans = {}; st.age = ''; st.already = false; st.sent = false; st.bad = false; st.ct = { on: false, k: '', name: '', tel: '', msg: '', share: false }; render(); }
    render();
    if (LONG && opt.start && steps[st.i].t === 'sec') { var t0 = stage.querySelector('[data-q="' + opt.start + '"]'); if (t0) setTimeout(function () { if (t0.isConnected) toView(t0); }, 0); }   // ตัวอย่างสด: เลื่อนไปข้อที่กำลังแก้
    return { restart: restart, dirty: function () { return !st.sent && steps[st.i].t !== 'end' && Object.keys(st.ans).length > 0; }, destroy: function () { clearTimeout(st.timer); clearTimeout(saveT); window.removeEventListener('pagehide', saveNow); clearTimeout(st.kioskTimer); root.textContent = ''; } };
  }

  // มาสคอตตามธีม (ใช้ในหน้าเจ้าหน้าที่: ตัวเลือกธีม · การ์ด QR)
  function themeMascot(k, m) { k = themeKey(k); return k === 'health' ? mascotSvg('A', m || 'hi') : TM[k](m || 'hi'); }
  var THEME_LIST = [['health', 'สุขภาพ'], ['tooth', 'ฟันสดใส'], ['pill', 'ยา'], ['move', 'ขยับกาย'], ['mind', 'ใจสบาย'], ['home', 'บ้านและชุมชน'], ['drop', 'สิ่งแวดล้อม'], ['robot', 'ไอที'], ['office', 'สำนักงาน']];
  window.SvyRun = { mount: mount, mascotSvg: mascotSvg, faceSvg: faceSvg, starSvg: starSvg, themeMascot: themeMascot, themes: THEMES, themeList: THEME_LIST, defTexts: defTexts, minutes: minutes, POS_BTN: POS_BTN, VERSION: 'PHC37-SVY-RUN-1.5.1' };
})();
