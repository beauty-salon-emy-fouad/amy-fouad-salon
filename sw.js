var CACHE = "amy-saloon-v19";
var NET_FIRST = /(^|\/)(edit\.html|edit-manifest\.webmanifest|assets\/(sb|edit|live|app)\.js)(\?|$)/;
var ASSETS = [
  "./", "./index.html", "./assets/style.css", "./assets/fonts.css", "./assets/data.js", "./assets/sb.js", "./assets/live.js", "./assets/app.js",
  "./images/logo.png", "./images/logo-mark.png", "./images/emblem-white.png", "./images/name-only.png", "./images/name-white.png",
  "./images/photo-01.jpg", "./images/photo-02.jpg", "./images/photo-03.jpg", "./images/photo-04.jpg",
  "./images/photo-05.jpg", "./images/photo-06.jpg", "./images/photo-08.jpg", "./images/photo-09.jpg",
  "./images/icon-192.png", "./images/icon-512.png", "./manifest.webmanifest"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== location.origin) return;
  var u = new URL(e.request.url);
  if (NET_FIRST.test(u.pathname)) {
    e.respondWith(fetch(e.request).then(function (res) {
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
