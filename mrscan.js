/* PHC37 PWA — mrscan.js (PHC37-PWA-MRSCAN-1.1.0 · 23 ธ.ค. 2569 · 1.1.0 กล้องสด ส่องใบแล้วอ่านให้เอง ไม่ต้องถ่ายเก็บก่อน) : สแกนใบเวชระเบียน → เติมฟอร์มเวชระเบียนกลาง
 * - อ่านในเครื่องของเจ้าหน้าที่ทั้งหมด (โฟลเดอร์ scan/) · รูปไม่ถูกส่งออกและไม่ถูกเก็บ · ทิ้งเมื่อปิดฟอร์ม
 * - ค้น HN / เลขบัตรในเวชระเบียนกลางก่อนเสมอ (patient.search เดิม) · ไม่บันทึกเอง เจ้าหน้าที่ต้องตรวจและกดบันทึก
 * - ดึงเฉพาะช่องที่เวชระเบียนกลางมี · ไม่ดึงแพ้ยา · ไม่ใช้อายุบนใบ
 * - ไฟล์ตัวอ่านโหลดเมื่อกด "สแกนใบ" ครั้งแรกเท่านั้น (จากเว็บของแอพ ไม่ใช้ข้อมูลของ Supabase) */
window.PHC37Scan = (function () {
  'use strict';
  var P = window.PHC37, VER = '1.1.0', GEO = [];
  var LISTS = { marital: ['โสด', 'คู่', 'หม้าย', 'หย่า', 'แยกกันอยู่'], occupation: ['เด็กในปกครอง', 'นักเรียน/นักศึกษา', 'รับราชการ/รัฐวิสาหกิจ', 'รับจ้าง', 'ค้าขาย', 'แม่บ้าน/พ่อบ้าน', 'เกษตรกรรม/ประมง', 'ว่างงาน', 'ไม่มีอาชีพ'] };
  // หัวข้อบนใบ · side L/R = ฝั่งซ้าย/ขวา
  var LABELS = [['cid', 'เลขที่บัตรประชาชน', 'L'], ['bd', 'วันเดือนปีเกิด', 'L'], ['name', 'ชื่อผู้ป่วย', 'L'], ['race', 'เชื้อชาติ', 'L'], ['relig', 'ศาสนา', 'L'], ['occ', 'อาชีพ', 'L'],
    ['mar', 'สถานภาพสมรส', 'L'], ['sp', 'ชื่อคู่สมรส', 'L'], ['fa', 'ชื่อบิดา', 'L'], ['mo', 'ชื่อมารดา', 'L'], ['inf', 'ผู้แจ้ง', 'L'], ['rel', 'เกี่ยวข้องเป็น', 'L'],
    ['made', 'วันที่ทำบัตร', 'R'], ['wt', 'น้ำหนัก', 'R'], ['ht', 'ส่วนสูง', 'R'], ['blood', 'หมู่เลือด', 'R'], ['addr', 'ที่อยู่ปัจจุบัน', 'R'], ['tel', 'โทรศัพท์', 'R'],
    ['right', 'สิทธิการรักษา', 'R'], ['hosp', 'สถานพยาบาลปฐมภูมิ', 'R'], ['hosp2', 'สถานพยาบาลส่งต่อ', 'R'], ['hosp3', 'หน่วยบริการประจำ', 'R'], ['card', 'เลขที่บัตร', 'R'], ['sex', 'เพศ', 'R'], ['age', 'อายุ', 'R'], ['hn', 'HN', 'X']];

  /* ---------- ตัวช่วย ---------- */
  function norm(s) { return String(s || '').replace(/\u0E4D\u0E32/g, '\u0E33').replace(/\u0E40\u0E40/g, '\u0E41').replace(/[\s\u200B:]/g, ''); }
  function dist(a, b) { var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var q = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, q + (a[i - 1] === b[j - 1] ? 0 : 1)); q = t; } } return p[b.length]; }
  function best(txt, list, max) { var r = null; list.forEach(function (x) { var y = norm(x), d = dist(norm(txt), y) / Math.max(y.length, 1); if (!r || d < r.d) r = { v: x, d: d }; }); return r && r.d <= (max || 0.34) ? r : null; }
  function digits(s) { return String(s || '').replace(/[Oo]/g, '0').replace(/[lI|]/g, '1').replace(/[๐-๙]/g, function (c) { return c.charCodeAt(0) - 0x0E50; }).replace(/\D/g, ''); }
  function cidOk(c) { if (!/^\d{13}$/.test(c)) return false; var t = 0; for (var i = 0; i < 12; i++) t += +c[i] * (13 - i); return (11 - t % 11) % 10 === +c[12]; }
  function bdOk(s) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s); if (!m) return false; var y = +m[3] - 543, d = new Date(Date.UTC(y, m[2] - 1, +m[1])); return y > 1890 && d.getUTCDate() === +m[1] && d.getUTCMonth() === m[2] - 1 && d <= new Date(); }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? a[a.length >> 1] : 0; }

  /* ---------- หาหัวข้อ แล้วเก็บคำทางขวาของหัวข้อ ---------- */
  function layout(lines, ink) {
    var words = [], slopes = [], anchors = [], LH = median(lines.filter(function (l) { return norm(l.text).length >= 5; }).map(function (l) { return l.bbox.y1 - l.bbox.y0; })) || 45;
    lines.forEach(function (ln) {
      var str = '', map = [], ws = [];
      ln.words.forEach(function (w) { var t = norm(w.text); if (!t) return; var o = { t: t, x0: w.bbox.x0, x1: w.bbox.x1, y0: w.bbox.y0, y1: w.bbox.y1, c: w.confidence }; o.cy = ln.baseline && ln.baseline.x1 > ln.baseline.x0 ? ln.baseline.y0 + (ln.baseline.y1 - ln.baseline.y0) * ((o.x0 + o.x1) / 2 - ln.baseline.x0) / (ln.baseline.x1 - ln.baseline.x0) - LH * 0.35 : (ln.bbox.y0 + ln.bbox.y1) / 2; ws.push(o); for (var i = 0; i < t.length; i++) map.push([o, i]); str += t; });
      words = words.concat(ws);
      var b = ln.baseline; if (b && b.x1 - b.x0 > 350) slopes.push((b.y1 - b.y0) / (b.x1 - b.x0));
      var used = [];
      LABELS.forEach(function (L) {
        if (anchors.some(function (a) { return a.k === L[0] && a.d === 0; })) return;
        var q = norm(L[1]), lim = q.length <= 5 ? (q.length > 4 ? 1 : 0) : Math.floor(q.length * 0.28), hit = null;
        for (var s = 0; s < str.length; s++) for (var n = Math.max(2, q.length - 2); n <= q.length + 2 && s + n <= str.length; n++) {
          if (used[s] || used[s + n - 1]) continue;
          var d = dist(str.substr(s, n), q); if (d <= lim && (!hit || d < hit.d || (d === hit.d && Math.abs(n - q.length) < Math.abs(hit.n - q.length)))) hit = { s: s, n: n, d: d };
        }
        if (!hit) return;
        for (var i = hit.s; i < hit.s + hit.n; i++) used[i] = 1;
        var A = map[hit.s], B = map[hit.s + hit.n - 1], fr = function (m, e) { return m[0].x0 + (m[0].x1 - m[0].x0) * (m[1] + e) / m[0].t.length; };
        var old = anchors.filter(function (a) { return a.k === L[0]; })[0]; if (old) { if (old.d <= hit.d) return; anchors.splice(anchors.indexOf(old), 1); }
        anchors.push({ k: L[0], side: L[2], d: hit.d, x0: fr(A, 0), x1: fr(B, 1), y: B[0].cy, w0: A[0], w1: B[0], cut: B[1] + 1, start: A[1], h: B[0].y1 - B[0].y0 });
      });
    });
    var H = LH, m = median(slopes);
    var R = anchors.filter(function (a) { return a.side === 'R' && ['made', 'addr', 'tel', 'right', 'hosp', 'hosp2', 'hosp3', 'card', 'sex'].indexOf(a.k) >= 0; }), xr = R.length > 1 ? median(R.map(function (a) { return a.x0; })) : 1e9;
    return { words: words, anchors: anchors, H: H, m: m, xr: xr, ink: ink };
  }
  function pick(L, k) { return L.anchors.filter(function (a) { return a.k === k; })[0]; }
  function grab(L, xa, xb, yAt, tol, skip) {   // คำที่อยู่ในช่วง x และแนวเส้นเดียวกัน
    var out = L.words.filter(function (w) { var cx = (w.x0 + w.x1) / 2, cy = w.cy; return cx > xa && cx < xb && Math.abs(cy - yAt(cx)) < tol && !(skip && skip.indexOf(w) >= 0) && /[\u0E00-\u0E7FA-Za-z0-9.\/]/.test(w.t) && (w.y1 - w.y0) < L.H * 2; });
    return out.sort(function (a, b) { return a.x0 - b.x0; });
  }
  function join(L, ws) {
    var s = '', px = null, gaps = []; ws.forEach(function (w, i) { if (i) { var g = L.ink ? L.ink((px.x0 + px.x1) / 2, (w.x0 + w.x1) / 2, Math.min(px.y0, w.y0), Math.max(px.y1, w.y1)) : w.x0 - px.x1; gaps.push(g); } px = w; });
    var th = Math.max(L.H * 0.17, Math.min(median(gaps) * 2.2, L.H * 0.3)); ws.forEach(function (w, i) { if (i && gaps[i - 1] > th && !/^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(w.t)) s += ' '; s += w.t; });
    return { s: s, gaps: gaps, ws: ws, th: th, c: ws.length ? Math.min.apply(null, ws.map(function (w) { return w.c; })) : 0, box: ws.length ? [Math.min.apply(null, ws.map(function (w) { return w.x0; })), Math.min.apply(null, ws.map(function (w) { return w.y0; })), Math.max.apply(null, ws.map(function (w) { return w.x1; })), Math.max.apply(null, ws.map(function (w) { return w.y1; }))] : null };
  }
  function value(L, k) {
    var a = pick(L, k); if (!a) return { s: '', c: 0, box: null, miss: 1 };
    var yAt = function (x) { return a.y + L.m * (x - a.x1); };
    var next = 1e9; L.anchors.forEach(function (b) { if (b !== a && b.x0 > a.x1 - 3 && Math.abs(b.y - yAt(b.x0)) < L.H * 0.6) next = Math.min(next, b.x0); });
    if (a.side === 'L') next = Math.min(next, L.xr - 8);
    var ws = grab(L, a.x1 - 2, next, yAt, L.H * 0.45, [a.w1]);
    var tail = a.w1.t.slice(a.cut), nx = L.anchors.filter(function (b) { return b !== a && b.w0 === a.w1 && b.start >= a.cut; })[0]; if (nx) tail = a.w1.t.slice(a.cut, nx.start);
    // คำที่ติดกับหัวข้อถัดไป
    ws = ws.map(function (w) { var n2 = L.anchors.filter(function (b) { return b !== a && b.w0 === w; })[0]; return n2 ? { t: w.t.slice(0, n2.start), x0: w.x0, x1: n2.x0, y0: w.y0, y1: w.y1, c: w.c } : w; }).filter(function (w) { return w.t; });
    if (tail) ws.unshift({ t: tail, cy: a.y, x0: a.x1, x1: a.w1.x1, y0: a.w1.y0, y1: a.w1.y1, c: a.w1.c });
    var r = join(L, ws); if (!r.box) r.box = [a.x0, a.w1.y0, a.x1, a.w1.y1]; return r;
  }

  /* ---------- แปลงข้อความเป็นช่องของเวชระเบียนกลาง ---------- */
  var LOW = 72;
  function parse(L) {
    var f = {}; function set(k, v, sure, why, box) { f[k] = { v: v || '', ok: !!v && sure, why: why || '', box: box || null }; }
    var hn = value(L, 'hn'); if (!/\d{3}/.test(hn.s)) { var nm = pick(L, 'name') || pick(L, 'cid'), hw = L.words.filter(function (w) { return (!nm || w.cy < nm.y - L.H) && w.x0 > L.xr && /\d{2,}\/\d{2}/.test(w.t); })[0]; if (hw) hn = { s: hw.t.replace(/^[^\d]+/, ''), c: hw.c, box: [hw.x0, hw.y0, hw.x1, hw.y1] }; }
    var hs = hn.s.replace(/[Oo]/g, '0').replace(/[lI|]/g, '1').replace(/\s/g, ''), hm = /\d[\d\/\-]*/.exec(hs);
    set('hn', hm ? hm[0] : '', !!hm && hm[0] === hs && hn.c >= LOW, 'อ่านไม่ชัด', hn.box);
    var c = value(L, 'cid'), cd = digits(c.s); set('cid', cd, cidOk(cd), cd.length === 13 ? 'หลักสุดท้ายไม่ถูกต้อง' : 'ได้ ' + cd.length + ' หลัก จาก 13', c.box);
    var sx = value(L, 'sex'), sb = best(sx.s.split(' ')[0], ['ชาย', 'หญิง'], 0.4); set('sex', sb && sb.v, sb && sb.d === 0, 'อ่านไม่ชัด', sx.box);
    // ชื่อ
    var n = value(L, 'name'), cA = pick(L, 'cid'); if (!n.s && cA) { var nw = L.words.filter(function (w) { var y = cA.y - (w.cy - L.m * (w.x0 - cA.x0)); return w.x0 < L.xr - 8 && y > L.H * 0.6 && y < L.H * 3; }).sort(function (p, q) { return p.x0 - q.x0; }), nj = join(L, nw), ni = nj.s.search(/นาย|นาง|น\.ส|เด็ก|ด\.[ชญ]/); if (ni >= 0) n = { s: nj.s.slice(ni), c: 0, box: nj.box }; }
    var s = n.s, pre = '', P = [['นางสาว', 'นางสาว'], ['น.ส.', 'นางสาว'], ['เด็กชาย', 'เด็กชาย'], ['ด.ช.', 'เด็กชาย'], ['เด็กหญิง', 'เด็กหญิง'], ['ด.ญ.', 'เด็กหญิง'], ['นาย', 'นาย'], ['นาง', 'นาง']];
    P.some(function (p) { var z = s.replace(/^\s+/, ''); if (z.indexOf(p[0]) === 0) { pre = p[1]; s = z.slice(p[0].length); return true; } return false; });
    var parts = s.trim().split(/\s+/).filter(Boolean), clean = /^[\u0E01-\u0E4E.\- ]+$/.test(parts.join(' '));
    if (parts.length === 1 && n.ws) { // ช่องว่างแคบ: แบ่งที่ช่องว่างกว้างที่สุดหลังคำนำหน้า
      var acc = 0, pl = norm(n.s).length - norm(s).length, mxg = 0, at = 0, tot = norm(n.s).length; n.ws.forEach(function (w, i) { if (i && acc > pl + 1 && acc < tot - 1 && n.gaps[i - 1] > mxg && !/^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(w.t)) { mxg = n.gaps[i - 1]; at = acc; } acc += w.t.length; });
      if (at && mxg > median(n.gaps) * 1.3) { var one = norm(s); parts = [one.slice(0, at - pl), one.slice(at - pl)]; n.c = 0; } }
    set('pre', pre, true, 'ไม่พบคำนำหน้าที่อยู่ในรายการ', n.box);
    parts = parts.filter(function (x) { return /[\u0E00-\u0E7F]/.test(x); }); set('fn', parts[0], n.c >= LOW && clean && parts.length === 2, parts.length > 2 ? 'แบ่งชื่อ-นามสกุลไม่แน่ใจ' : 'อ่านไม่ชัด', n.box); set('ln', parts.slice(1).join(' '), n.c >= LOW && clean && parts.length === 2, 'อ่านไม่ชัด', n.box);
    if (f.sex.v && pre && ((/ชาย|นาย/.test(pre)) !== (f.sex.v === 'ชาย'))) { f.sex.ok = f.pre.ok = false; f.sex.why = f.pre.why = 'คำนำหน้ากับเพศไม่ตรงกัน'; }
    var b = value(L, 'bd'), bm = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(b.s.replace(/\s/g, '').replace(/[Oo]/g, '0')), bs = bm ? ('0' + bm[1]).slice(-2) + '/' + ('0' + bm[2]).slice(-2) + '/' + bm[3] : '';
    set('bd', bs, bdOk(bs), 'วันเกิดไม่ถูกต้อง', b.box);
    var t = value(L, 'tel'), tm = /0[\d\-\s]{8,12}/.exec(t.s.replace(/[Oo]/g, '0')), td = digits(tm ? tm[0] : t.s); if (td.length > 10) td = td.slice(0, /^0[2-7]/.test(td) && !/^0[6]/.test(td) ? 9 : 10);
    set('tel', td, (td.length === 10 || (td.length === 9 && /^0[2-7]/.test(td))) && t.c >= 50, 'จำนวนหลักไม่ครบ', t.box);
    // สิทธิ
    var r = value(L, 'right'), rs = norm(r.s), M = [[/รัฐวิสาหกิจ/, 'รัฐวิสาหกิจ'], [/ข้าราช|ราชการ|กรมบัญชีกลาง|เบิกได้|จ่ายตรง|ท้องถิ่น/, 'ข้าราชการ'], [/ประกันสังคม|ปกส/, 'ประกันสังคม'], [/ต่างด้าว|แรงงาน/, 'แรงงานต่างด้าว'], [/บัตรทอง|ประกันสุขภาพ|ถ้วนหน้า|หลักประกัน|สปสช|30บาท|ผู้สูงอายุ|พิการ/, 'บัตรทอง'], [/ชำระเงิน|เงินสด|จ่ายเอง/, 'ชำระเงินเอง'], [/ไม่มีสิทธิ/, 'ไม่มีสิทธิ']], mr = '';
    M.some(function (x) { if (x[0].test(rs)) { mr = x[1]; return true; } return false; });
    set('main', mr, r.c >= 55, rs ? 'บนใบเขียนว่า “' + r.s.slice(0, 40) + '” ให้เลือกเอง' : 'ไม่มีบนใบ', r.box); if (mr) f.main.why = 'บนใบ: ' + r.s.slice(0, 40);
    var hp = norm(value(L, 'hosp').s), sb2 = mr === 'บัตรทอง' ? (/พิการ/.test(rs) ? 'บัตรทองผู้พิการ' : (/บริการสาธารณสุข37|37ประสงค์/.test(hp) ? 'บัตรทอง ศบส.37' : '')) : '';
    set('sub', sb2, false, sb2 ? 'เดาจากสถานพยาบาลปฐมภูมิ กรุณาตรวจ' : 'ให้เลือกเอง', (pick(L, 'hosp') || {}).w1 ? value(L, 'hosp').box : null);
    var ma = value(L, 'mar'), mb = best(ma.s, LISTS.marital.concat(['สมรส', 'หม้าย', 'ม่าย', 'หย่าร้าง']), 0.34), mv = mb ? ({ 'สมรส': 'คู่', 'ม่าย': 'หม้าย', 'หย่าร้าง': 'หย่า' }[mb.v] || mb.v) : '';
    set('mar', mv, mb && mb.d === 0, ma.s ? 'บนใบ: ' + ma.s.slice(0, 30) : 'ไม่มีบนใบ', ma.box);
    var oc = value(L, 'occ'), os = norm(oc.s), O = [[/ปกครอง/, 0], [/นักเรียน|นักศึกษา/, 1], [/ราชการ|รัฐวิสาหกิจ/, 2], [/รับจ้าง|ลูกจ้าง/, 3], [/ค้าขาย/, 4], [/แม่บ้าน|พ่อบ้าน|งานบ้าน/, 5], [/เกษตร|ประมง|ทำนา|ทำสวน/, 6], [/ว่างงาน/, 7], [/ไม่มีอาชีพ|ไม่ได้ประกอบ/, 8]], ov = '';
    O.some(function (x) { if (x[0].test(os)) { ov = LISTS.occupation[x[1]]; return true; } return false; }); if (!ov && os) { var ob = best(os, LISTS.occupation, 0.34); ov = ob ? ob.v : ''; }
    set('occ', ov, !!ov && oc.c >= 50, os ? 'บนใบ: ' + oc.s.slice(0, 30) + ' (ไม่ตรงรายการ)' : 'ไม่มีบนใบ', oc.box);
    address(L, set);
    return f;
  }
  function address(L, set) {
    var a = pick(L, 'addr'), v = value(L, 'addr'), txt = v.s, box = v.box, conf = v.c;
    if (a) { // บรรทัดที่สองของที่อยู่ (ก่อนถึง โทรศัพท์)
      var tel = pick(L, 'tel'), yT = tel ? tel.y : a.y + L.H * 4, y1 = a.y + L.H * 0.5, y2 = yT - L.H * 0.5;
      var ws = L.words.filter(function (w) { var cx = (w.x0 + w.x1) / 2, cy = w.cy - L.m * (cx - a.x1); return cx > L.xr && cy > y1 && cy < y2 && /[\u0E00-\u0E7F0-9]/.test(w.t) && !L.anchors.some(function (b) { return b.w0 === w || b.w1 === w; }); });
      if (ws.length) { var y0 = median(ws.map(function (w) { return w.cy - L.m * ((w.x0 + w.x1) / 2); })); ws = ws.filter(function (w) { return Math.abs(w.cy - L.m * ((w.x0 + w.x1) / 2) - y0) < L.H * 0.5; }); }
      var j = join(L, ws.sort(function (p, q) { return p.x0 - q.x0; })); if (j.s) { txt += ' ' + j.s; box = box && j.box ? [Math.min(box[0], j.box[0]), Math.min(box[1], j.box[1]), Math.max(box[2], j.box[2]), Math.max(box[3], j.box[3])] : (j.box || box); }
    }
    var s = ' ' + txt + ' ', z = (s.match(/\d{5}(?!\d)/g) || []).pop() || ''; if (z) s = s.slice(0, s.lastIndexOf(z)) + ' ';
    var K = [['sd', /(แขวง|แขาง|แขง|ตำบล|[\s\d]ต\.)/], ['dist', /(เขต|อำเภอ|\sอ\.)/], ['prov', /(จังหวัด|\sจ\.|กรุงเทพ)/], ['moo', /(หมู่ที่|หมู่|\sม\.)(?=\s*\d)/], ['soi', /(ซอย|ซ\.|\sซ(?=\s))/], ['road', /(ถนน|ถ\.|\sถ(?=\s))/]];
    var marks = []; K.forEach(function (k) { var m = k[1].exec(s); if (m) marks.push({ k: k[0], i: m.index, e: k[0] === 'prov' && m[0] === 'กรุงเทพ' ? m.index : m.index + m[0].length }); });
    marks.sort(function (p, q) { return p.i - q.i; }); var g = {}; marks.forEach(function (m, i) { g[m.k] = s.slice(m.e, i + 1 < marks.length ? marks[i + 1].i : s.length).trim().replace(/^[.\s]+/, ''); });
    if (!g.dist) { var ns = norm(s), near = []; GEO.forEach(function (p) { p[1].forEach(function (d) { if (ns.lastIndexOf(d[0]) > 0 && d[1].some(function (t) { return t[1] === z; })) near.push(d[0]); }); }); if (near.length) { near.sort(function (p, q) { return ns.lastIndexOf(q) - ns.lastIndexOf(p); }); g.dist = near[0]; } }
    var okr = okc, okso = okc; if (!g.sd) { // แขวงอ่านเพี้ยน จึงอาจติดมากับถนน/ซอย
      if (g.road) { var rr = g.road.split(' ')[0]; if (rr !== g.road) okr = false; g.road = rr; } else if (g.soi) { var sm = /^\S+(\s+\d[\d\/]*)?/.exec(g.soi); if (sm && sm[0] !== g.soi) { okso = false; g.soi = sm[0]; } } }
    var head = (marks.length ? s.slice(0, marks[0].i) : s).trim(), hm = /^[^\d]*(\d[\d\/\-]*)/.exec(head), okc = conf >= 60;
    if (g.dist && !g.prov) { var dp = g.dist.split(' '); if (dp.length > 1) { g.dist = dp[0]; g.prov = dp.slice(1).join(' '); } }
    set('house', hm ? hm[1] : '', !!hm && okc, 'อ่านไม่ชัด', box); set('moo', digits(g.moo), !!g.moo, 'ไม่มีบนใบ', box); set('soi', g.soi, okso, g.soi ? 'อ่านไม่ชัด' : 'ไม่มีบนใบ', box); set('road', g.road, okr, g.road ? 'อ่านไม่ชัด' : 'ไม่มีบนใบ', box);
    // เทียบกับรายชื่อมาตรฐาน จังหวัด → เขต → แขวง
    var pb = g.prov ? (/^กรุงเทพ|^กทม/.test(norm(g.prov)) ? { v: 'กรุงเทพมหานคร', d: 0 } : best(g.prov, GEO.map(function (p) { return p[0]; }), 0.4)) : null, best1 = null;
    GEO.forEach(function (p) { if (pb && p[0] !== pb.v) return; if (!pb && !z) return; p[1].forEach(function (d) { d[1].forEach(function (t) {
      if (!pb && t[1] !== z) return; var ds = g.sd ? dist(norm(g.sd), t[0]) / Math.max(t[0].length, 1) : 0.6, dd = g.dist ? dist(norm(g.dist), d[0]) / Math.max(d[0].length, 1) : 0.6, sc = ds + dd + (z && t[1] === z ? 0 : 0.35);
      if (!best1 || sc < best1.sc) best1 = { sc: sc, sd: t[0], ds: ds, dist: d[0], dd: dd, prov: p[0], z: t[1] }; }); }); });
    var B = best1;
    if (B && B.ds <= 0.55 && B.dd <= 0.65) { set('sd', B.sd, B.ds <= 0.25, 'บนใบ: ' + (g.sd || '-') + ' (ปรับตามรายชื่อมาตรฐาน)', box); set('dist', B.dist, B.dd <= 0.3 || (B.ds === 0 && B.z === z), 'บนใบ: ' + (g.dist || '-') + ' (ปรับตามรายชื่อมาตรฐาน)', box); }
    else { set('sd', '', false, g.sd ? 'บนใบ: ' + g.sd : 'ไม่พบ', box); set('dist', B && B.dd <= 0.35 ? B.dist : '', B && B.dd <= 0.2, g.dist ? 'บนใบ: ' + g.dist : 'ไม่พบ', box); }
    set('prov', pb ? pb.v : (B && B.dd < 0.35 ? B.prov : ''), pb && pb.d < 0.2, 'อ่านไม่ชัด', box); set('zip', z, !!z && (!B || B.z === z), z ? 'ไม่ตรงกับแขวงที่อ่านได้' : 'ไม่พบ', box);
  }
  function hnSame(code, hn) { // รูปแบบที่ตรงกัน
    var c = String(code).replace(/[^0-9A-Za-z]/g, '').replace(/^HN/i, ''), z = function (x) { return x.replace(/^0+/, ''); }, m = /^(\d+)\D+(\d+)$/.exec(String(hn).replace(/^\s*HN\s*/i, '').trim()), h = String(hn).replace(/^\s*HN/i, '').replace(/[^0-9A-Za-z]/g, '');
    if (!c || !h) return ''; if (z(c) === z(h)) return 'ตรงกัน'; if (m && c.indexOf(m[2]) === 0 && z(c.slice(m[2].length)) === z(m[1])) return 'ตรงกัน (บาร์โค้ดเอาปีขึ้นก่อน)'; if (m && c.slice(-m[2].length) === m[2] && z(c.slice(0, -m[2].length)) === z(m[1])) return 'ตรงกัน'; if (h.length >= 5 && c.indexOf(h) >= 0) return 'มี HN อยู่ในบาร์โค้ด (มีตัวอื่นเพิ่ม)'; return '';
  }
  /* ---------- ภาพ ---------- */
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function prep(src, w, h, rot) {
    var k = Math.min(3, 2500 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k), sw = rot % 180 ? H : W, sh = rot % 180 ? W : H, c = cv(sw, sh), x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, sw, sh); x.imageSmoothingQuality = 'high'; x.translate(sw / 2, sh / 2); x.rotate(rot * Math.PI / 180); x.drawImage(src, -W / 2, -H / 2, W, H); x.setTransform(1, 0, 0, 1, 0, 0);
    var bw = Math.max(8, Math.round(sw / 40)), bh = Math.max(8, Math.round(sh / 40)), s = cv(bw, bh), y = s.getContext('2d'); y.imageSmoothingQuality = 'high';
    var hf = cv(sw >> 2, sh >> 2); hf.getContext('2d').drawImage(c, 0, 0, hf.width, hf.height); y.drawImage(hf, 0, 0, bw, bh);
    var g = cv(sw, sh), gx = g.getContext('2d', { willReadFrequently: true }); gx.imageSmoothingQuality = 'high'; gx.drawImage(s, 0, 0, sw, sh);
    var a = x.getImageData(0, 0, sw, sh), b = gx.getImageData(0, 0, sw, sh), A = a.data, D = b.data;
    for (var i = 0; i < A.length; i += 4) { var v = (A[i] * 77 + A[i + 1] * 150 + A[i + 2] * 29) >> 8, q = (D[i] * 77 + D[i + 1] * 150 + D[i + 2] * 29) >> 8, o = v * 245 / Math.max(q, 1); o = o > 255 ? 255 : o; A[i] = A[i + 1] = A[i + 2] = o; }
    x.putImageData(a, 0, 0); return c;
  }

  // วัดช่องว่างจริงจากหมึกบนภาพ (ตัวอ่านแบ่งคำไทยไม่ตรงช่องว่างจริง)
  function inkOf(canvas) {
    var W = canvas.width, H = canvas.height, d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
    return function (x0, x1, y0, y1) {
      x0 = Math.max(0, x0 | 0); x1 = Math.min(W - 1, x1 | 0); y0 = Math.max(0, y0 | 0); y1 = Math.min(H - 1, y1 | 0); var run = 0, mx = 0;
      for (var x = x0; x <= x1; x++) { var n = 0; for (var y = y0; y <= y1 && n < 2; y++) if (d[(y * W + x) * 4] < 150) n++; if (n < 2) { run++; if (run > mx) mx = run; } else run = 0; }
      return mx;
    };
  }

  function barcode(canvas, L) {
    var h = L && pick(L, 'hn'), W = canvas.width, H = canvas.height, tries = [];
    if (h) { var y = Math.max(0, h.y - L.H * 5), x = Math.max(0, h.x0 - L.H * 8); tries.push([x, y, W - x, h.y - L.H * 0.4 - y]); } tries.push([W * 0.5, 0, W * 0.5, H * 0.35]); tries.push([0, 0, W, H]);
    var hints = new Map(); hints.set(ZXing.DecodeHintType.TRY_HARDER, true); hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.CODE_128, ZXing.BarcodeFormat.CODE_39, ZXing.BarcodeFormat.CODE_93, ZXing.BarcodeFormat.ITF, ZXing.BarcodeFormat.CODABAR, ZXing.BarcodeFormat.EAN_13]);
    for (var i = 0; i < tries.length; i++) { var t = tries[i].map(Math.round); if (t[2] < 20 || t[3] < 20) continue; for (var k = 0; k < 2; k++) { try { var sc = k ? 0.6 : 1, c = cv(Math.round(t[2] * sc), Math.round(t[3] * sc)); var x2 = c.getContext('2d', { willReadFrequently: true }); x2.drawImage(canvas, t[0], t[1], t[2], t[3], 0, 0, c.width, c.height);
      var rd = new ZXing.MultiFormatReader(); rd.setHints(hints); return rd.decode(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(c)))).getText(); } catch (e) {} } }
    return '';
  }


  /* ---------- โหลดตัวอ่าน (ครั้งแรกที่กด) ---------- */
  var ready = null, onP = null;
  function js(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('load ' + src)); }; document.head.appendChild(s); }); }
  function abs(p) { return new URL('scan/' + p, document.baseURI).href; }
  function engine() {
    if (ready) return ready;
    ready = Promise.all([window.Tesseract ? 0 : js(abs('tesseract.min.js')), window.ZXing ? 0 : js(abs('zxing.min.js')), fetch(abs('geo.json')).then(function (r) { if (!r.ok) throw new Error('geo'); return r.json(); })]).then(function (a) {
      GEO = a[2];
      return Tesseract.createWorker(['tha', 'eng'], 1, { workerPath: abs('worker.min.js'), corePath: abs('tesseract-core-simd-lstm.wasm.js'), langPath: abs('').replace(/\/$/, ''), gzip: true, cacheMethod: 'none', logger: function (m) { if (onP && m.status === 'recognizing text') onP(m.progress); }, errorHandler: function () {} });
    }).then(function (w) { return w.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '0', user_defined_dpi: '300' }).then(function () { return w; }); });
    ready.catch(function () { ready = null; }); return ready;
  }
  function read(canvas) { return engine().then(function (w) { return w.recognize(canvas, {}, { blocks: true, text: false }); }).then(function (r) { var ls = []; (r.data.blocks || []).forEach(function (b) { b.paragraphs.forEach(function (p) { ls = ls.concat(p.lines); }); }); return layout(ls, inkOf(canvas)); }); }

  /* ---------- หน้าต่างสแกน ---------- */
  var S = { open: false, seq: 0, src: null, w: 0, h: 0, rot: 0, base: null, F: null, LH: 40, opts: null }, last = null;
  function $(id) { return document.getElementById(id); }
  function h(tag, a, kids) { var e = document.createElement(tag); Object.keys(a || {}).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'text') e.textContent = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }); (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function css() {
    if ($('ms-css')) return; var s = document.createElement('style'); s.id = 'ms-css';
    s.textContent = '.ms-pick{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.ms-pick .gbtn{flex:1 1 220px;justify-content:center;min-height:54px}.ms-track{height:12px;border-radius:9px;background:#E7EDF3;overflow:hidden;margin:12px 0 8px}.ms-track i{display:block;height:100%;width:0;background:#3DA852;transition:width .25s}.ms-sec{color:#475569;font-size:15px;margin:4px 0}'
      + '.ms-diff{width:100%;border-collapse:collapse;margin-top:10px;font-size:15.5px}.ms-diff th,.ms-diff td{text-align:left;padding:8px;border-bottom:1px solid #E2E8F0;vertical-align:top}.ms-diff th{font-size:14px;color:#475569}.ms-diff input{width:20px;height:20px}.ms-diff .low{background:#FFF6DB}.ms-diff small{display:block;color:#7A5600}.ms-scr{overflow-x:auto}'
      + '.ms-strip{position:sticky;top:-16px;z-index:5;background:#fff;margin:-16px -18px 12px;padding:12px 18px;border-bottom:1px solid #E2E8F0;box-shadow:0 4px 10px rgba(15,23,42,.06)}.ms-strip .t{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:14.5px;color:#334155}.ms-strip canvas{display:block;max-width:100%;border:1px solid #CBD5E1;border-radius:10px;margin-top:8px;background:#fff}.ms-strip canvas.z{height:58px;width:auto;max-width:100%;object-fit:contain;object-position:left}.ms-strip canvas.f{width:100%;height:auto}'
      + '.ms-camw{position:fixed;inset:0;z-index:260;background:#0B1512;color:#fff;display:flex;flex-direction:column}.ms-ct,.ms-cr{display:flex;align-items:center;justify-content:space-between;gap:12px}.ms-ct{padding:12px 16px;font-size:18px}.ms-cv{position:relative;flex:1;min-height:0;overflow:hidden;background:#000}.ms-cv video,.ms-cv canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.ms-cv [hidden]{display:none}.ms-guide{position:absolute;left:3%;right:3%;top:50%;transform:translateY(-50%);aspect-ratio:1.4;max-height:94%;margin:auto;border:3px dashed rgba(255,255,255,.75);border-radius:14px;pointer-events:none}.ms-cf{padding:12px 16px calc(14px + env(safe-area-inset-bottom))}.ms-say{text-align:center;font-size:17px;font-weight:700;min-height:28px;margin-bottom:10px}.ms-say.g{color:#8FE3B4}.ms-say.w{color:#FFD479}.ms-cb,.ms-shot{font:inherit;font-weight:700;font-size:16px;min-height:48px;border-radius:14px;padding:8px 16px;cursor:pointer}.ms-cb{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;min-width:88px}.ms-shot{background:#3DA852;border:0;color:#fff;flex:1;max-width:240px;font-size:18px;min-height:56px}.ms-shot:disabled{opacity:.5}.ms-cr{justify-content:center}@media(orientation:landscape) and (max-height:520px){.ms-camw{flex-direction:row}.ms-ct{flex-direction:column;justify-content:flex-start;width:110px;font-size:15px}.ms-cf{width:190px;display:flex;flex-direction:column;justify-content:center}.ms-cr{flex-direction:column}.ms-shot{flex:none;width:100%}}'
      + '.ms-ok{background:#F0FAF4!important;border-color:#7CC79A!important}.ms-low{background:#FFF6DB!important;border-color:#DDB13A!important}.ms-h{font-size:13.5px;color:#7A5600;margin-top:3px}';
    document.head.appendChild(s);
  }
  function box() { var r = $('ms-root'); if (!r) { r = document.createElement('div'); r.id = 'ms-root'; document.body.appendChild(r); } return r; }
  function wipe() { camOff(); S.src = null; if (S.base) { S.base.width = S.base.height = 1; S.base = null; } S.F = null; S.bar = ''; last = null; }
  function shut(keep) { S.open = false; S.seq++; box().textContent = ''; document.body.classList.remove('pf-lock'); if (keep !== true) wipe(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.open) shut(); });
  function frame(body, foot) {
    css(); var r = box(); r.textContent = '';
    r.appendChild(h('div', { class: 'modal-wrap', id: 'ms-wrap' }, [h('div', { class: 'modal lg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ms-title' }, [
      h('div', { class: 'modal-head' }, [h('h3', { id: 'ms-title', text: 'สแกนใบเวชระเบียน' }), h('button', { class: 'xbtn', type: 'button', 'aria-label': 'ปิด', text: '×', onclick: function () { shut(); } })]), h('div', { class: 'modal-body', id: 'ms-body' }, body), foot ? h('div', { class: 'modal-foot' }, foot) : null])]));
    document.body.classList.add('pf-lock');
  }
  /** opts = { canAdd, canEdit, onNew(prefill), onEdit(patientID, draft), onView(patientID) } */
  function open(opts) { S.opts = opts || {}; S.open = true; S.seq++; wipe(); if (touch() && canCam()) camera(); else choose(); engine().then(function () { var t = $('ms-rdy'); if (t) t.textContent = 'ตัวอ่านพร้อมใช้งาน'; }).catch(function () { var t = $('ms-rdy'); if (t) t.textContent = 'โหลดตัวอ่านไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง'; }); }
  function choose(err) {
    var f = h('input', { type: 'file', accept: 'image/*', id: 'ms-file', hidden: true }), c = h('input', { type: 'file', accept: 'image/*', capture: 'environment', id: 'ms-cam', hidden: true });
    [f, c].forEach(function (i) { i.addEventListener('change', function () { load(i.files[0]); i.value = ''; }); });
    camOff(); frame([err ? h('div', { class: 'alert-row d', text: err }) : null, h('div', { class: 'ms-pick' }, [h('button', { class: 'gbtn gbtn-green', type: 'button', id: 'ms-live', text: 'เปิดกล้องส่องใบ', onclick: function () { if (canCam()) camera(); else c.click(); } }), h('button', { class: 'gbtn', type: 'button', text: 'เลือกรูปจากเครื่องสแกน', onclick: function () { f.click(); } })]), f, c,
      h('p', { class: 'ms-sec', id: 'ms-rdy', text: 'กำลังเตรียมตัวอ่าน (ครั้งแรกโหลดประมาณ 8 MB)' }), h('p', { class: 'ms-sec', text: 'อ่านในเครื่องนี้ รูปไม่ถูกส่งออกและไม่ถูกเก็บ ไฟล์จากเครื่องสแกนใช้ JPG หรือ PNG' })]);
  }
  function load(file) {
    if (!file) return; if (!/^image\//.test(file.type)) { choose('ไฟล์นี้ไม่ใช่รูปภาพ ถ้าเครื่องสแกนให้ไฟล์ PDF กรุณาตั้งเป็น JPG'); return; }
    var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { URL.revokeObjectURL(u); if (!S.open) return; S.src = im; S.w = im.naturalWidth; S.h = im.naturalHeight; run(); }; im.onerror = function () { URL.revokeObjectURL(u); choose('เปิดรูปนี้ไม่ได้ กรุณาถ่ายใหม่หรือบันทึกเป็น JPG'); }; im.src = u;
  }
  /* ---------- กล้องสด: ส่องใบ → ภาพนิ่งและชัด → อ่านให้เอง (ไม่บันทึกรูปลงเครื่อง) ---------- */
  var C = { on: false, st: null, v: null, tm: 0, auto: true, busy: false, fails: 0, rot: 0, prev: null, ok: 0, peak: 0, until: 0 };
  function touch() { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); }
  function canCam() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function camOff(keep) { clearInterval(C.tm); if (C.st) C.st.getTracks().forEach(function (t) { t.stop(); }); C.st = null; C.v = null; C.prev = null; C.on = false; C.busy = false; if (keep !== true) { var w = $('ms-camw'); if (w) w.remove(); } }
  function say(t, k) { var e = $('ms-say'); if (e && e.textContent !== t) { e.textContent = t; e.className = 'ms-say ' + (k || ''); } }
  function camera() {
    camOff(); css(); C.on = true; C.auto = true; C.fails = 0; C.ok = 0; C.peak = 0; C.until = Date.now() + 700; var seq = ++S.seq, r = box(); r.textContent = '';
    var v = h('video', { playsinline: true, muted: true, autoplay: true }), torch = h('button', { type: 'button', class: 'ms-cb', text: 'ไฟฉาย', hidden: true }), on = false; v.muted = true;
    r.appendChild(h('div', { class: 'ms-camw', id: 'ms-camw', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'ส่องใบเวชระเบียน' }, [h('div', { class: 'ms-ct' }, [h('b', { text: 'ส่องใบเวชระเบียน' }), h('button', { type: 'button', class: 'ms-cb', text: 'ปิด', onclick: function () { shut(); } })]),
      h('div', { class: 'ms-cv' }, [v, h('canvas', { id: 'ms-freeze', hidden: true }), h('div', { class: 'ms-guide' })]),
      h('div', { class: 'ms-cf' }, [h('div', { id: 'ms-say', class: 'ms-say', role: 'status', text: 'กำลังเปิดกล้อง' }), h('div', { class: 'ms-track', id: 'ms-trk', hidden: true }, [h('i', { id: 'ms-bar' })]), h('div', { id: 'ms-txt', hidden: true }),
        h('div', { class: 'ms-cr' }, [h('button', { type: 'button', class: 'ms-cb', text: 'เลือกรูป', onclick: function () { S.seq++; choose(); } }), h('button', { type: 'button', class: 'ms-shot', id: 'ms-shot', text: 'อ่านเลย', onclick: function () { snap(false); } }), torch])])]));
    document.body.classList.add('pf-lock');
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } } }).then(function (st) {
      if (seq !== S.seq || !C.on) { st.getTracks().forEach(function (t) { t.stop(); }); return; } C.st = st; C.v = v; v.srcObject = st; var p = v.play(); if (p && p.catch) p.catch(function () {});
      var tr = st.getVideoTracks()[0]; try { var cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.torch) torch.hidden = false; if (cap.focusMode && cap.focusMode.indexOf('continuous') >= 0) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(function () {}); } catch (e) {}
      torch.onclick = function () { on = !on; tr.applyConstraints({ advanced: [{ torch: on }] }).catch(function () {}); torch.textContent = on ? 'ปิดไฟ' : 'ไฟฉาย'; };
      say('วางใบให้อยู่ในกรอบ แล้วถือนิ่ง ๆ ระบบจะอ่านให้เอง'); C.tm = setInterval(look, 220);
    }).catch(function (e) { if (seq !== S.seq) return; camOff(); choose(e && e.name === 'NotAllowedError' ? 'ยังไม่ได้อนุญาตให้ใช้กล้อง เปิดสิทธิ์กล้องของเว็บนี้ในเบราว์เซอร์ หรือเลือกรูปแทน' : 'เปิดกล้องไม่ได้ อาจไม่มีกล้องหรือแอปอื่นใช้อยู่ เลือกรูปแทนได้'); });
  }
  var lc = null, sc = null;
  function look() {   // ดูว่ามีใบ นิ่ง และชัดพอหรือยัง (ภาพย่อ ใช้แรงเครื่องน้อย)
    var v = C.v; if (!C.on || C.busy || !v || !v.videoWidth || !C.auto) return; var W = v.videoWidth, H = v.videoHeight, w = 160, hh = Math.round(160 * H / W);
    lc = lc || cv(1, 1); if (lc.width !== w || lc.height !== hh) { lc.width = w; lc.height = hh; C.prev = null; } var x = lc.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0, w, hh); var d = x.getImageData(0, 0, w, hh).data, n = w * hh, g = new Uint8Array(n), sum = 0, mv = 0, i; for (i = 0; i < n; i++) { g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8; sum += g[i]; } if (C.prev) { for (i = 0; i < n; i++) mv += Math.abs(g[i] - C.prev[i]); mv /= n; } else mv = 99; C.prev = g;
    // ความคมและปริมาณตัวหนังสือ จากภาพละเอียดกลางกรอบ
    var cw = Math.min(W, 640), ch = Math.min(H, 480); sc = sc || cv(1, 1); if (sc.width !== cw || sc.height !== ch) { sc.width = cw; sc.height = ch; } var y = sc.getContext('2d', { willReadFrequently: true }); y.drawImage(v, (W - cw) / 2, (H - ch) / 2, cw, ch, 0, 0, cw, ch); var q = y.getImageData(0, 0, cw, ch).data, ed = 0, e2 = 0, m = 0; for (var r = 1; r < ch - 1; r += 2) for (var c = 1; c < cw - 1; c += 2) { var o = (r * cw + c) * 4, L = Math.abs(4 * q[o + 1] - q[o - 3] - q[o + 5] - q[o + 1 - cw * 4] - q[o + 1 + cw * 4]); m++; if (L > 60) { ed++; e2 += L; } }
    var text = ed / m, sharp = ed ? e2 / ed * Math.sqrt(text) : 0, mean = sum / n; C.peak = Math.max(C.peak * 0.985, sharp); if (Date.now() < C.until) return;
    if (mean < 45) { C.ok = 0; say('มืดเกินไป เปิดไฟหรือย้ายไปที่สว่าง', 'w'); return; } if (text < 0.012) { C.ok = 0; say('วางใบให้อยู่ในกรอบ แล้วถือนิ่ง ๆ ระบบจะอ่านให้เอง'); return; }
    if (mv > 5) { C.ok = 0; say('ถือนิ่ง ๆ', 'w'); return; } if (sharp < C.peak * 0.7) { C.ok = 0; say('กำลังปรับความชัด'); return; } C.ok++; say('เห็นใบแล้ว ถือนิ่ง ๆ', 'g'); if (C.ok >= 3) snap(true);
  }
  function snap(auto) {
    var v = C.v; if (!C.on || C.busy || !v || !v.videoWidth) return; C.busy = true; C.ok = 0; if (!auto) { C.auto = false; } var f = cv(v.videoWidth, v.videoHeight); f.getContext('2d').drawImage(v, 0, 0);
    var z = $('ms-freeze'); z.width = f.width; z.height = f.height; z.getContext('2d').drawImage(f, 0, 0); z.hidden = false; $('ms-trk').hidden = false; $('ms-shot').disabled = true; say('กำลังอ่านใบ วางมือถือลงได้', 'g'); S.src = f; S.w = f.width; S.h = f.height; run(true);
  }
  function camAgain(m) {
    C.busy = false; C.fails++; C.auto = true; C.until = Date.now() + 1500; C.prev = null; var z = $('ms-freeze'); if (z) { z.hidden = true; z.width = 1; } if ($('ms-trk')) $('ms-trk').hidden = true; if ($('ms-shot')) $('ms-shot').disabled = false; prog(0); say(C.fails >= 3 ? 'ยังอ่านไม่ได้ ลองวางใบบนโต๊ะที่สว่าง หรือกด "เลือกรูป"' : m, 'w');
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && C.on && !C.busy) { S.seq++; camOff(); if (S.open) choose('ปิดกล้องแล้ว เพราะสลับไปแอปอื่น กดเปิดกล้องอีกครั้งได้'); } });

  function prog(p, t) { var b = $('ms-bar'), x = $('ms-txt'); if (b) b.style.width = Math.round(p * 100) + '%'; if (x && t) x.textContent = t; }
  function run(live) {
    var seq = ++S.seq, top = null, i = 0, order = live && C.auto && C.fails < 1 ? [C.rot] : [0, 180, 90, 270].sort(function (a, b) { return (b === C.rot) - (a === C.rot); });
    var again = function (m) { S.src = null; if (live && C.on) camAgain(m); else choose(m); };
    if (!live) frame([h('p', { id: 'ms-txt', role: 'status', text: 'กำลังเตรียมภาพ' }), h('div', { class: 'ms-track' }, [h('i', { id: 'ms-bar' })]), h('p', { class: 'ms-sec', text: 'ปกติใช้เวลาไม่กี่วินาที' })], [h('button', { class: 'phc-btn phc-btn--secondary', type: 'button', text: 'ยกเลิก', onclick: function () { shut(); } })]);
    function step() {
      return new Promise(function (r) { setTimeout(r, 30); }).then(function () {
        if (seq !== S.seq) throw new Error('stop'); var c = prep(S.src, S.w, S.h, order[i]); onP = function (p) { if (seq === S.seq) prog(0.08 + p * 0.82, i ? 'ลองหมุนภาพแล้วอ่านใหม่' : 'กำลังอ่านใบ'); };
        return read(c).then(function (L) { if (seq !== S.seq) throw new Error('stop'); var n = L.anchors.length; if (!top || n > top.n) top = { n: n, L: L, c: c, rot: order[i] }; i++; if (top.n < 6 && i < order.length) return step(); });
      });
    }
    step().then(function () {
      if (top.n < (live ? 9 : 5)) { again('ยังอ่านใบไม่ได้ ขยับให้เห็นเต็มใบ ตรง และชัด'); return; }
      S.src = null; C.rot = top.rot; S.base = top.c; S.LH = top.L.H; S.F = parse(top.L); var b = barcode(top.c, top.L), H = S.F.hn;
      if (b && H.v) { if (hnSame(b, H.v)) H.ok = true; else { H.ok = false; H.why = 'บาร์โค้ดกับ HN ที่อ่านได้ไม่ตรงกัน'; } }
      if (live && !H.v && !cidOk(S.F.cid.v)) { again('เห็นใบแล้ว แต่ HN และเลขบัตรยังไม่ชัด ขยับเข้าใกล้อีกนิด'); return; }
      if (live && navigator.vibrate) { try { navigator.vibrate(60); } catch (e) {} }
      prog(0.94, 'กำลังค้นในเวชระเบียนกลาง'); if (live) camOff(true); return find(seq);
    }).catch(function (e) { if (e && e.message === 'stop') return; if (seq === S.seq) { S.src = null; choose('ตัวอ่านทำงานไม่ได้ ตรวจอินเทอร์เน็ต หรือใช้ Chrome / Edge รุ่นล่าสุด'); } });
  }

  /* ---------- ค้นคนเดิมก่อน ---------- */
  function call(a, d) { d.token = P.token(); return P.api(a, d); }
  function find(seq) {
    var F = S.F, qs = [], cid = cidOk(F.cid.v) ? F.cid.v : ''; if (F.hn.v) qs.push(['HN', F.hn.v]); if (cid) qs.push(['เลขบัตร', cid]);
    if (!qs.length) { choose('อ่าน HN และเลขบัตรไม่ได้ กรุณาถ่ายใหม่ให้ชัดขึ้น'); return; }
    var hnKey = function (x) { return String(x || '').replace(/[^0-9A-Za-z]/g, '').replace(/^0+/, '').toUpperCase(); };
    return Promise.all(qs.map(function (q) { return call('patient.search', { keyword: q[1], limit: 10, level: 'full', includeInactive: true }); })).then(function (rs) {
      if (seq !== S.seq) return; var bad = rs.filter(function (r) { return !r.ok; })[0]; if (bad) { if (bad.code === 'unauthorized') { shut(); P.showLogin(bad.message); return; } choose('ค้นในเวชระเบียนกลางไม่สำเร็จ: ' + (bad.message || '')); return; }
      var hit = {}, ids = []; rs.forEach(function (r, i) { (r.data || []).forEach(function (p) { if (qs[i][0] === 'HN' && hnKey(p.hn) !== hnKey(F.hn.v)) return; if (!hit[p.patientID]) { hit[p.patientID] = { p: p, by: [] }; ids.push(p.patientID); } hit[p.patientID].by.push(qs[i][0]); }); });
      if (!ids.length) { if (!S.opts.canAdd) { result([h('div', { class: 'alert-row w', text: 'ไม่พบผู้ป่วยคนนี้ในเวชระเบียนกลาง และบัญชีของคุณไม่มีสิทธิ์เพิ่ม' })]); return; } handoff(); shut(true); S.opts.onNew(prefill(last.F)); return; }
      if (ids.length > 1) { many(ids.map(function (i) { return hit[i]; })); return; }
      return call('patient.formData', { patientID: ids[0] }).then(function (r) { if (seq !== S.seq) return; if (!r.ok) { choose(r.message || 'เปิดข้อมูลผู้ป่วยไม่สำเร็จ'); return; } PK.setLists(r.lists); compare(hit[ids[0]], r.patient || {}); });
    });
  }
  function result(body, foot) { frame(body, (foot || []).concat([h('button', { class: 'phc-btn phc-btn--secondary', type: 'button', text: 'สแกนใบอื่น', onclick: function () { wipe(); S.seq++; choose(); } })])); }
  function view(pid) { return h('button', { class: 'phc-btn', type: 'button', text: 'เปิดแฟ้มผู้ป่วย', onclick: function () { shut(); S.opts.onView(pid); } }); }
  function many(list) {
    result([h('div', { class: 'alert-row d', text: 'HN กับเลขบัตรบนใบตรงกับผู้ป่วยมากกว่า 1 คน กรุณาตรวจก่อนแก้ไข' }), h('div', { class: 'ms-scr' }, [h('table', { class: 'ms-diff' }, list.map(function (x) { return h('tr', {}, [h('td', {}, [h('b', { text: x.p.fullName || '-' }), h('div', { text: 'HN ' + (x.p.hn || '-') + ' · ' + (x.p.cidMasked || 'ไม่มีเลขบัตร') })]), h('td', { text: 'ตรงกันที่ ' + x.by.join(' และ ') }), h('td', {}, [view(x.p.patientID)])]); }))])]);
  }

  /* ---------- แปลงเป็นช่องของฟอร์ม ---------- */
  var MAP = { hn: 'HN', cid: 'CID', pre: 'Prefix', sex: 'Gender', fn: 'FirstName', ln: 'LastName', bd: 'BirthDate', tel: 'Phone', main: 'MainRight', sub: 'SubRight', house: 'HouseNo', moo: 'Moo', soi: 'Soi', road: 'Road', sd: 'SubDistrict', dist: 'District', prov: 'Province', zip: 'ZipCode', mar: 'MaritalStatus', occ: 'Occupation' };
  var LAB = { hn: 'HN', cid: 'เลขบัตรประชาชน', pre: 'คำนำหน้า', sex: 'เพศ', fn: 'ชื่อ', ln: 'นามสกุล', bd: 'วันเกิด', tel: 'เบอร์โทร', main: 'สิทธิการรักษา', sub: 'สิทธิย่อย', house: 'บ้านเลขที่', moo: 'หมู่', soi: 'ซอย', road: 'ถนน', sd: 'แขวง / ตำบล', dist: 'เขต / อำเภอ', prov: 'จังหวัด', zip: 'รหัสไปรษณีย์', mar: 'สถานภาพสมรส', occ: 'อาชีพ' };
  var INP = { hn: 'pkHn', cid: 'pkCid', pre: 'pkPre', sex: 'pkSex', fn: 'pkFn', ln: 'pkLn', bd: 'pkBd', main: 'pkMain', sub: 'pkSub', house: 'pkHouse', moo: 'pkMoo', soi: 'pkSoi', road: 'pkRoad', sd: 'pkSd', dist: 'pkDist', prov: 'pkProv', zip: 'pkZip', mar: 'pkMar', occ: 'pkOcc' };
  function handoff() { last = { F: S.F, base: S.base, LH: S.LH }; }
  function prefill(F) { var o = {}; Object.keys(MAP).forEach(function (k) { if (F[k] && F[k].v && k !== 'cid') o[MAP[k]] = k === 'bd' ? (PK.birthKey(F.bd.v) || '') : F[k].v; }); return o; }
  // ค่าที่ไม่อยู่ในรายการของเวชระเบียนกลาง = เว้นว่าง ไม่สร้างค่าใหม่
  function fit(x) {
    var L = PK.lists(), t = { Prefix: L.prefixes, MainRight: L.mainRights, MaritalStatus: L.maritalStatuses, Occupation: L.occupations }; Object.keys(t).forEach(function (k) { if (x[k] && t[k].indexOf(x[k]) < 0) x[k] = ''; });
    if (x.SubRight && !L.subRights.some(function (s) { return s.value === x.SubRight && (s.parent || s.parentValue) === x.MainRight; })) x.SubRight = ''; return x;
  }
  function compare(hit, cur) {
    var F = S.F, n = fit(prefill(F)), rows = [], same = 0, tr = [], c = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
    Object.keys(MAP).forEach(function (k) {
      if (k === 'hn' && cur.HN) return; var nv = k === 'cid' ? (cidOk(F.cid.v) ? F.cid.v : '') : n[MAP[k]], ov = cur[MAP[k]]; if (!nv) return;
      if (k === 'cid') { if (cur.CIDMasked) { return; } ov = ''; }
      if (k === 'tel') { if ((cur.Phones || []).some(function (p) { return PK.digits(p.phone) === nv; }) || PK.digits(cur.Phone) === nv) { same++; return; } ov = (cur.Phones || []).map(function (p) { return p.phone; }).join(', '); }
      if (c(ov) === c(nv)) { same++; return; } rows.push({ k: k, o: c(ov), n: nv, ok: F[k].ok, why: F[k].why });
    });
    var diffName = rows.some(function (r) { return r.k === 'fn' || r.k === 'ln' || r.k === 'bd'; });
    rows.forEach(function (r) { var show = function (v) { return r.k === 'bd' ? PK.beText(v) : v; }; r.box = h('input', { type: 'checkbox', 'aria-label': 'ใช้ค่าจากใบ: ' + LAB[r.k] }); r.box.checked = !r.o && r.ok; tr.push(h('tr', { class: r.ok ? '' : 'low' }, [h('td', {}, [r.box]), h('td', { text: LAB[r.k] }), h('td', { text: show(r.o) || '—' }), h('td', {}, [h('b', { text: show(r.n) }), r.k === 'tel' && r.o ? h('small', { text: 'เพิ่มเป็นอีกเบอร์' }) : null, r.ok ? null : h('small', { text: 'ตรวจกับใบ: ' + (r.why || 'อ่านไม่ชัด') })])])); });
    var name = [c(cur.Prefix) + c(cur.FirstName), c(cur.LastName)].join(' ');
    result([h('div', { class: 'alert-row i' }, [h('b', { text: 'มีผู้ป่วยคนนี้แล้ว' }), h('span', { text: ' ' + name + ' · HN ' + (cur.HN || '-') + ' · ' + (cur.CIDMasked || 'ไม่มีเลขบัตร') + ' · ค้นพบจาก ' + hit.by.join(' และ ') })]),
      diffName ? h('div', { class: 'alert-row d', text: 'ชื่อหรือวันเกิดบนใบไม่ตรงกับในระบบ กรุณาตรวจว่าเป็นคนเดียวกันก่อนแก้ไข' }) : null,
      h('p', { text: rows.length ? 'ข้อมูลที่ต่างกัน ' + rows.length + ' ช่อง ติ๊กช่องที่ต้องการใช้ค่าจากใบ' : 'ข้อมูลบนใบตรงกับในระบบแล้ว ไม่ต้องแก้ไข' }), rows.length ? h('div', { class: 'ms-scr' }, [h('table', { class: 'ms-diff' }, [h('tr', {}, [h('th', { text: 'ใช้' }), h('th', { text: 'ช่อง' }), h('th', { text: 'ในระบบ' }), h('th', { text: 'บนใบ' })])].concat(tr))]) : null],
      [view(hit.p.patientID), rows.length && S.opts.canEdit ? h('button', { class: 'phc-btn', type: 'button', id: 'ms-use', text: 'นำค่าที่ติ๊กไปแก้ไข', onclick: function () {
        var use = rows.filter(function (r) { return r.box.checked; }); if (!use.length) { P.toast('ยังไม่ได้ติ๊กช่องที่ต้องการแก้', 'err'); return; } var person = {}, phones = null, keep = {};
        use.forEach(function (r) { keep[r.k] = F[r.k]; if (r.k === 'tel') { phones = (cur.Phones || []).slice(); phones.push({ phone: r.n, owner: 'ตนเอง', name: '', primary: !phones.length }); } else if (r.k !== 'cid') person[MAP[r.k]] = r.n; });
        if (person.MainRight && person.SubRight === undefined) person.SubRight = ''; S.F = keep; handoff(); shut(true); S.opts.onEdit(hit.p.patientID, { person: person, phones: phones });
      } }) : null].filter(Boolean));
  }

  /* ---------- ติดแถบภาพ + สีเตือนบนฟอร์ม (เรียกจาก patient-form.js หลังวาดฟอร์ม) ---------- */
  function attach(body) {
    if (!last) return; css(); var F = last.F, B = last.base, W = B.width, H = B.height, full = false;
    var z = h('canvas', { class: 'z' }), lab = h('span', { text: 'กดที่ช่องไหน ภาพของช่องนั้นจะขึ้นตรงนี้' }), bt = h('button', { class: 'gbtn gbtn-sm', type: 'button', text: 'ดูทั้งใบ', onclick: function () { full = !full; bt.textContent = full ? 'ย่อภาพ' : 'ดูทั้งใบ'; draw(cur); } }), cur = null;
    function draw(k) {
      cur = k; var b = k && F[k] && F[k].box; z.className = full ? 'f' : 'z';
      if (full || !b) { var s = Math.min(1, 1500 / W); z.width = W * s; z.height = H * s; var x = z.getContext('2d'); x.drawImage(B, 0, 0, z.width, z.height); if (b) { x.strokeStyle = '#E8590C'; x.lineWidth = 4; x.strokeRect((b[0] - 10) * s, ((b[1] + b[3]) / 2 - last.LH * 0.75) * s, (b[2] - b[0] + 20) * s, last.LH * 1.5 * s); } z.hidden = !full; return; }
      z.hidden = false; var my = (b[1] + b[3]) / 2, hh = Math.max((b[3] - b[1]) / 2, last.LH * 0.62) + 8, x0 = Math.max(0, b[0] - 24), y0 = Math.max(0, my - hh), w = Math.min(W - x0, Math.max(b[2] - b[0] + 48, 420)), hg = Math.min(H - y0, hh * 2); z.width = w; z.height = hg; z.getContext('2d').drawImage(B, x0, y0, w, hg, 0, 0, w, hg); lab.textContent = 'ภาพบนใบ: ' + LAB[k];
    }
    body.insertBefore(h('div', { class: 'ms-strip', id: 'ms-strip' }, [h('div', { class: 't' }, [lab, bt]), z]), body.firstChild); z.hidden = true;
    var low = 0; Object.keys(INP).concat(['tel']).forEach(function (k) {
      var x = F[k], e = k === 'tel' ? ([].filter.call(body.querySelectorAll('.pk-tel'), function (t) { return x && PK.digits(t.value) === x.v; })[0] || body.querySelector('.pk-tel')) : $(INP[k]); if (!x || !e) return; if (k === 'cid' && x.v) { e.value = x.v; PK.cidHint('pk'); }
      if (k !== 'sex') { var on = function () { draw(k); }; e.addEventListener('focus', on); var wr = e.closest('.phc-field'); if (wr) wr.addEventListener('focusin', on); }
      var has = k === 'sex' ? PK.segVal('pkSex') : e.value; var cls = !has ? (x.v || /^บนใบ/.test(x.why) ? 'ms-low' : '') : (x.ok ? 'ms-ok' : 'ms-low'); if (!cls) return; if (cls === 'ms-low') low++;
      var tgt = [e]; tgt.forEach(function (t) { if (k !== 'sex') t.classList.add(cls); }); var par = e.closest('.phc-field') || e.parentNode;
      if (cls === 'ms-low') { var hint = h('div', { class: 'ms-h', text: 'ตรวจกับใบ: ' + (!has && x.v ? '“' + x.v + '” ไม่อยู่ในรายการ' : (x.why || 'อ่านไม่ชัด')) }); (k === 'tel' ? e.closest('.pk-full') || par : par).appendChild(hint); var clr = function () { t0(e); hint.remove(); }; e.addEventListener('change', clr); e.addEventListener('input', clr); if (k === 'sex') e.addEventListener('click', clr); }
    });
    function t0(e) { e.classList.remove('ms-low'); }
    var m = h('div', { class: 'alert-row w', text: 'เติมจากใบให้แล้ว ยังไม่ได้บันทึก กรุณาตรวจทุกช่องกับใบ' + (low ? ' โดยเฉพาะช่องสีเหลือง ' + low + ' ช่อง' : '') }); $('ms-strip').insertAdjacentElement('afterend', m);
  }
  return { VERSION: VER, open: open, attach: attach, fit: function (x) { return last ? fit(x) : x; }, active: function () { return !!last; }, wipe: wipe, _core: { layout: layout, parse: parse } };
})();
