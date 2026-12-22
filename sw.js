var CACHE = "amy-saloon-v46";
var NET_FIRST = /(^|\/)(index\.html|edit\.html|edit-manifest\.webmanifest|assets\/(sb|edit|live|app|track)\.js|assets\/(style|fonts)\.css|assets\/data\.js)(\?|$)/;
var ASSETS = [
  "./", "./index.html", "./assets/style.css", "./assets/fonts.css", "./assets/data.js", "./assets/sb.js", "./assets/live.js", "./assets/track.js", "./assets/app.js",
  "./images/logo-128.png", "./images/name-white.png",
  "./images/photo-40.jpg", "./images/photo-41.jpg",
  "./images/photo-17.jpg", "./images/photo-11.jpg", "./images/photo-22.jpg", "./images/photo-32.jpg",
  "./images/photo-18.jpg", "./images/photo-23.jpg", "./images/photo-35.jpg", "./images/photo-12.jpg",
  "./images/photo-33.jpg", "./images/photo-19.jpg", "./images/photo-25.jpg", "./images/photo-24.jpg",
  "./images/photo-13.jpg", "./images/photo-34.jpg", "./images/photo-05.jpg", "./images/photo-36.jpg",
  "./images/photo-16.jpg",
  "./images/cover-brides.jpg", "./images/cover-nails.jpg", "./images/cover-hair.jpg", "./images/cover-soiree.jpg",
  "./images/cover-pedicure.jpg", "./images/cover-lashes.jpg", "./images/cover-brows.jpg",
  "./images/icon-192.png", "./images/icon-512.png", "./manifest.webmanifest"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    var isUpdate = ks.some(function (k) { return k !== CACHE; });
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }))
      .then(function () { return self.clients.claim(); })
      .then(function () {
        /* لو ده تحديث مش أول تثبيت: نعيد تحميل أي صفحة مفتوحة مرة واحدة
           عشان تاخد النسخة الجديدة (مهم للتطبيق على أندرويد) */
        if (!isUpdate) return;
        return self.clients.matchAll({ type: "window" }).then(function (cs) {
          cs.forEach(function (c) { try { c.navigate(c.url); } catch (err) {} });
        });
      });
  }).catch(function () {}));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var u;
  try { u = new URL(e.request.url); } catch (err) { return; }
  if (u.origin !== location.origin) return;

  /* أي فتح صفحة: من الشبكة الأول (ومش من كاش المتصفح)، والكاش لو مفيش نت */
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request, { cache: "reload" }).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) { return hit || caches.match("./index.html"); });
    }));
    return;
  }

  if (NET_FIRST.test(u.pathname)) {
    e.respondWith(fetch(e.request, { cache: "reload" }).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      return res;
    }).catch(function () { return caches.match(e.request); }));
    return;
  }

  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      return res;
    }).catch(function () { return caches.match("./index.html"); });
  }));
});
