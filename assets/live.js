/* بيجيب المحتوى الحقيقي من Supabase قبل ما الصفحة تترسم، ولو مفيش نت بيفضل على data.js */
(function () {
  if (/[?&]preview=1/.test(location.search)) { return; }   /* المعاينة بتستخدم نسخة مؤقتة */
  if (!window.SB) { return; }
  window.__salonLive = true;
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    if (window.salonBoot) window.salonBoot();
  }
  var timer = setTimeout(boot, 2500);
  SB.content().then(function (row) {
    if (row && row.data) { window.SALON = row.data; }
  }).catch(function () {}).then(function () {
    clearTimeout(timer);
    boot();
  });
})();
