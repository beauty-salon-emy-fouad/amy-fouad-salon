/* عدّاد بسيط ومجهول الهوية: بيبعت حدث لقاعدة البيانات، من غير كوكيز ولا بيانات شخصية */
(function () {
  try {
    if (/[?&]preview=1/.test(location.search)) { return; }
    if (!window.SB || !SB.track) { return; }
    if (localStorage.getItem("salonAdminSession")) { return; }   /* المالك والمشرفين مش بيتعدّوا */
    var dev = localStorage.getItem("salonDev");
    if (!dev) {
      dev = "d" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("salonDev", dev.slice(0, 40));
    }
    dev = dev.slice(0, 40);
    var ua = navigator.userAgent || "";
    var inApp = /; wv\)/.test(ua) || (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    var r = "direct";
    try {
      var h = document.referrer ? new URL(document.referrer).hostname : "";
      if (h && h !== location.hostname) {
        r = /whatsapp|wa\.me/.test(h) ? "whatsapp" : /facebook|fb\.com|fb\.me|messenger/.test(h) ? "facebook" :
            /instagram/.test(h) ? "instagram" : /google/.test(h) ? "google" : /tiktok/.test(h) ? "tiktok" : /t\.co|twitter|x\.com/.test(h) ? "x" : "other";
      }
    } catch (e) {}
    function send(kind) { SB.track({ kind: kind, device: dev, ref: kind === "visit" ? r : null, in_app: !!inApp }); }
    var isGo = /\/go\/?$/.test(location.pathname);
    if (!isGo && !sessionStorage.getItem("salonVisit")) { sessionStorage.setItem("salonVisit", "1"); send("visit"); }
    if (inApp && !localStorage.getItem("salonAppOpen")) { localStorage.setItem("salonAppOpen", "1"); send("app_open"); }
    if (isGo && /Android/i.test(ua) && !inApp) { send("go_android"); }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a,button"); if (!a) return;
      var href = a.getAttribute("href") || "";
      if (/\.apk(\?|$)/i.test(href)) send("apk_tap");
      else if (/wa\.me/.test(href)) send("wa_tap");
      else if (/^tel:/.test(href)) send("call_tap");
      else if (a.classList.contains("js-share")) send("share_tap");
      else if (a.id === "mapLink") send("map_tap");
    }, true);
  } catch (e) {}
})();
