/* PHC37 PWA — att-sw.js (PHC37-ATT-SW-1.0.0 · 22 ธ.ค. 2569) : เก็บหน้าสแกนลงเวลา (att.html) ไว้ในเครื่อง เปิดได้แม้เน็ตหรือเว็บล่ม
 * ขอบเขตเฉพาะ att.html (ไม่ยุ่งกับ sw.js ของแอป) · มีเน็ต = ใช้ไฟล์ล่าสุดเสมอ · รอไม่เกิน 6 วินาทีแล้วใช้ไฟล์ในเครื่อง */
var CACHE = 'phc37-att-v1', FILES = ['./att.html', './config.js', './fx.js', './icons/icon-192.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url), font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!font && url.origin !== self.location.origin) return;
  var key = font ? req.url : url.origin + url.pathname;   // ไม่เก็บรหัสใน QR ไว้เป็นชื่อไฟล์
  if (font) {
    e.respondWith(caches.open(CACHE).then(function (c) { return c.match(key).then(function (hit) {
      return hit || fetch(req).then(function (res) { if (res.ok || res.type === 'opaque') c.put(key, res.clone()); return res; }); }); }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      var net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) { if (res.ok) c.put(key, res.clone()); return res; });
      if (!hit) return net;
      var slow = new Promise(function (ok) { setTimeout(function () { ok(hit); }, 6000); });
      return Promise.race([net.then(function (res) { return res.ok ? res : hit; }, function () { return hit; }), slow]);
    });
  }));
});
