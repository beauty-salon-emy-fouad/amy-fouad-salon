(function () {
  var S = window.SALON ? JSON.parse(JSON.stringify(window.SALON)) : {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = $("#form");

  var ICONS = ["hair", "face", "makeup", "nails", "body", "lashes", "skin"];
  var ICON_LABEL = { hair: "شعر", face: "وش", makeup: "ميكب", nails: "أظافر", body: "جسم", lashes: "رموش", skin: "عناية" };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function setPath(obj, path, value) {
    var parts = path.split("."), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    cur[parts[parts.length - 1]] = value;
  }

  function field(label, value, path, dir) {
    return '<label class="f"><span>' + label + '</span><input type="text"' + (dir ? ' dir="' + dir + '"' : "") +
      ' data-path="' + path + '" value="' + esc(value) + '"></label>';
  }
  function area(label, value, path) {
    return '<label class="f"><span>' + label + '</span><textarea rows="2" data-path="' + path + '">' + esc(value) + "</textarea></label>";
  }

  function render() {
    var h = "";

    h += '<section class="box"><h2>الاسم والوصف</h2><div class="grid2">' +
      field("الاسم الكامل", S.name, "name") +
      field("الاسم المختصر", S.shortName, "shortName") +
      field("سطر تحت الاسم", S.tagline, "tagline") +
      "</div></section>";

    h += '<section class="box"><h2>الأرقام</h2><div id="phones">';
    (S.phones || []).forEach(function (p, i) {
      h += '<div class="row"><div class="grid3">' +
        field("الرقم كما يظهر", p.label, "phones." + i + ".label", "ltr") +
        field("واتساب (بالكود الدولي بدون +)", p.wa, "phones." + i + ".wa", "ltr") +
        '<button class="btn del" type="button" data-del-phone="' + i + '">حذف</button>' +
        "</div></div>";
    });
    h += '</div><button class="btn add" type="button" data-add-phone>+ رقم جديد</button></section>';

    h += '<section class="box"><h2>السوشيال ميديا</h2><div id="social">';
    (S.social || []).forEach(function (x, i) {
      h += '<div class="row"><div class="grid3">' +
        field("الاسم (مثال: تيك توك)", x.name, "social." + i + ".name") +
        field("اللينك", x.url, "social." + i + ".url", "ltr") +
        '<button class="btn del" type="button" data-del-social="' + i + '">حذف</button>' +
        "</div></div>";
    });
    h += '</div><button class="btn add" type="button" data-add-social>+ لينك جديد</button></section>';

    h += '<section class="box"><h2>العنوان والمواعيد</h2>' +
      area("العنوان", S.address, "address") +
      '<div class="grid2">' +
      field("المواعيد", S.hours, "hours") +
      field("يوم الأجازة", S.closed, "closed") +
      "</div>" +
      area("رسالة واتساب الجاهزة", S.waText, "waText") +
      "</section>";

    h += '<section class="box"><h2>الأقسام (الكروت)</h2>';
    (S.services || []).forEach(function (s, i) {
      h += '<div class="row"><div class="grid2">' +
        field("اسم القسم", s.title, "services." + i + ".title") +
        '<label class="f"><span>الأيقونة</span><select data-path="services.' + i + '.icon">' +
        ICONS.map(function (ic) { return '<option value="' + ic + '"' + (ic === s.icon ? " selected" : "") + ">" + ICON_LABEL[ic] + "</option>"; }).join("") +
        "</select></label>" +
        area("وصف قصير", s.blurb, "services." + i + ".blurb") +
        field("الكلمات (بينها فاصلة)", (s.items || []).join("، "), "services." + i + ".items") +
        field("يبدأ من (مثال: من 150 ج.م)", s.from, "services." + i + ".from") +
        '<button class="btn del" type="button" data-del-service="' + i + '">حذف القسم</button>' +
        "</div></div>";
    });
    h += '<button class="btn add" type="button" data-add-service>+ قسم جديد</button></section>';

    h += '<section class="box"><h2>الأسعار</h2>';
    (S.prices || []).forEach(function (r, i) {
      h += '<div class="row"><div class="grid3">' +
        field("الخدمة", r.name, "prices." + i + ".name") +
        field("السعر (اكتب من قبله لو بيبدأ من)", r.price || "", "prices." + i + ".price") +
        '<label class="f"><span>القسم</span><select data-path="prices.' + i + '.cat">' +
        (S.services || []).map(function (s) {
          return '<option value="' + esc(s.id) + '"' + (s.id === r.cat ? " selected" : "") + ">" + esc(s.title) + "</option>";
        }).join("") +
        "</select></label>" +
        field("ملاحظة صغيرة (اختياري)", r.note || "", "prices." + i + ".note") +
        '<button class="btn del" type="button" data-del-price="' + i + '">حذف</button>' +
        "</div></div>";
    });
    h += '<button class="btn add" type="button" data-add-price>+ سعر جديد</button></section>';

    h += '<section class="box"><h2>الصور</h2>' +
      '<p class="tip">أي صورة تختاريها من هنا بيتقصّت بنفس مقاس الكارت وبيتحط عليها اسم المركز جوه الصورة نفسها، وبتتصغر لوحدها. مش محتاجة أي شغل زيادة.</p>';
    (S.gallery || []).forEach(function (g, i) {
      h += '<div class="row photo"><img src="' + esc(g.src) + '" alt="">' +
        '<div class="grid2">' +
        field("الوصف تحت الصورة", g.cap, "gallery." + i + ".cap") +
        '<label class="btn big" for="ph' + i + '">تغيير الصورة</label>' +
        '<input type="file" accept="image/*" id="ph' + i + '" data-photo="' + i + '" hidden>' +
        '<div class="btns">' +
        '<button class="btn sm" type="button" data-up-photo="' + i + '"' + (i === 0 ? " disabled" : "") + '>↑ لفوق</button>' +
        '<button class="btn sm" type="button" data-down-photo="' + i + '"' + (i === (S.gallery || []).length - 1 ? " disabled" : "") + '>↓ لتحت</button>' +
        '<button class="btn del" type="button" data-del-photo="' + i + '">حذف الصورة</button>' +
        "</div></div></div>";
    });
    h += '<label class="btn add file">+ صورة جديدة<input type="file" accept="image/*" id="newPhoto" hidden></label></section>';

    h += '<section class="box"><h2>الفيديوهات</h2>' +
      '<p class="tip">الفيديو مش بيتحفظ جوه الملف (حجمه كبير). بتختار الفيديو من الموبايل، والصفحة بتجيب الغلاف لوحدها، وبتقولك اسم الملف اللي ترفعه في فولدر <b>video</b>.</p>';
    (S.videos || []).forEach(function (v, i) {
      h += '<div class="row photo"><img src="' + esc(v.poster || "") + '" alt="">' +
        '<div class="grid2">' +
        field("الوصف تحت الفيديو", v.cap, "videos." + i + ".cap") +
        field("اسم ملف الفيديو في فولدر video", v.src, "videos." + i + ".src", "ltr") +
        '<label class="btn big" for="vd' + i + '">تغيير الفيديو</label>' +
        '<input type="file" accept="video/*" id="vd' + i + '" data-video="' + i + '" hidden>' +
        '<div class="btns">' +
        '<button class="btn sm" type="button" data-up-video="' + i + '"' + (i === 0 ? " disabled" : "") + '>↑ لفوق</button>' +
        '<button class="btn sm" type="button" data-down-video="' + i + '"' + (i === (S.videos || []).length - 1 ? " disabled" : "") + '>↓ لتحت</button>' +
        '<button class="btn del" type="button" data-del-video="' + i + '">حذف الفيديو</button>' +
        "</div></div></div>";
    });
    h += '<label class="btn add file">+ فيديو جديد<input type="file" accept="video/*" id="newVideo" hidden></label>' +
      '<p class="tip" id="uploadNote"></p></section>';

    root.innerHTML = h;
  }

  /* keep the working copy in sync with typing */
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (!t.dataset || !t.dataset.path) return;
    var v = t.value;
    if (/\.items$/.test(t.dataset.path)) {
      v = v.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
    }
    setPath(S, t.dataset.path, v);
    sizeNote();
  });
  root.addEventListener("change", function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.path) setPath(S, t.dataset.path, t.value);
    if (t.dataset && t.dataset.photo !== undefined && t.files && t.files[0]) {
      bake(t.files[0], +t.dataset.photo, function (dataUrl) {
        S.gallery[+t.dataset.photo].src = dataUrl;
        render(); sizeNote();
      });
    }
    if (t.dataset && t.dataset.video !== undefined && t.files && t.files[0]) {
      takeVideo(t.files[0], +t.dataset.video);
    }
  });

  root.addEventListener("click", function (e) {
    var t = e.target;
    if (t.dataset.addPhone !== undefined) { S.phones.push({ label: "", wa: "" }); render(); }
    if (t.dataset.delPhone !== undefined) { S.phones.splice(+t.dataset.delPhone, 1); render(); }
    if (t.dataset.addSocial !== undefined) { S.social = S.social || []; S.social.push({ name: "", url: "", icon: "instagram" }); render(); }
    if (t.dataset.delSocial !== undefined) { S.social.splice(+t.dataset.delSocial, 1); render(); }
    if (t.dataset.addService !== undefined) {
      S.services.push({ id: "cat" + (S.services.length + 1), icon: "hair", title: "", blurb: "", items: [], from: "" });
      render();
    }
    if (t.dataset.delService !== undefined) { S.services.splice(+t.dataset.delService, 1); render(); }
    if (t.dataset.addPrice !== undefined) {
      S.prices.push({ cat: (S.services[0] || {}).id || "hair", name: "", price: "", note: "" });
      render();
    }
    if (t.dataset.delPrice !== undefined) { S.prices.splice(+t.dataset.delPrice, 1); render(); }
    if (t.dataset.delPhoto !== undefined) { S.gallery.splice(+t.dataset.delPhoto, 1); render(); sizeNote(); }
    if (t.dataset.upPhoto !== undefined) { move(S.gallery, +t.dataset.upPhoto, -1); render(); }
    if (t.dataset.downPhoto !== undefined) { move(S.gallery, +t.dataset.downPhoto, 1); render(); }
    if (t.dataset.delVideo !== undefined) { S.videos.splice(+t.dataset.delVideo, 1); render(); }
    if (t.dataset.upVideo !== undefined) { move(S.videos, +t.dataset.upVideo, -1); render(); }
    if (t.dataset.downVideo !== undefined) { move(S.videos, +t.dataset.downVideo, 1); render(); }
  });

  function move(arr, i, by) {
    var j = i + by;
    if (!arr || j < 0 || j >= arr.length) return;
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }

  /* فيديو جديد أو مبدّل: نسجّل اسم الملف ونطلع الغلاف من أول ثانية */
  function takeVideo(file, idx) {
    var name = file.name || "video.mp4";
    var src = /^https?:/.test(name) ? name : "video/" + name.replace(/^.*[\\\/]/, "");
    var url = URL.createObjectURL(file);
    var v = document.createElement("video");
    v.preload = "metadata"; v.muted = true; v.src = url;
    var done = function (poster) {
      URL.revokeObjectURL(url);
      if (idx === -1) S.videos.push({ src: src, poster: poster || "", cap: "شغلنا" });
      else { S.videos[idx].src = src; if (poster) S.videos[idx].poster = poster; }
      render(); sizeNote();
      var n = $("#uploadNote");
      if (n) n.innerHTML = "<b>مطلوب:</b> ارفع ملف الفيديو <b>" + esc(name.replace(/^.*[\\\/]/, "")) + "</b> في فولدر <b>video</b> بنفس الاسم بالظبط، وبعدين نزّل data.js وارفعه.";
    };
    v.onloadeddata = function () {
      try {
        var t = Math.min(1.2, (v.duration || 2) * 0.25);
        v.currentTime = t;
      } catch (e) { done(""); }
    };
    v.onseeked = function () {
      try {
        var w = 480, h = Math.round(w * (v.videoHeight || 850) / (v.videoWidth || 478));
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(v, 0, 0, w, h);
        done(c.toDataURL("image/jpeg", 0.8));
      } catch (e) { done(""); }
    };
    v.onerror = function () { done(""); };
    setTimeout(function () { if (!v.dataset.done) {} }, 8000);
  }

  /* hook for the automated check of the upload path */
  window.__salonBake = bake;

  var newPhoto = function () { return $("#newPhoto"); };
  document.addEventListener("change", function (e) {
    if (!e.target || !e.target.files || !e.target.files[0]) return;
    if (e.target.id === "newPhoto") {
      bake(e.target.files[0], S.gallery.length, function (dataUrl) {
        S.gallery.push({ src: dataUrl, cap: "شغلنا" });
        render(); sizeNote();
      });
    }
    if (e.target.id === "newVideo") takeVideo(e.target.files[0], -1);
  });

  /* الصورة بتتقص بنفس نسبة الكارت، والاسم الذهبي بيتحط جوه الصورة نفسها
     (مش على الشاشة بس) عشان يفضل عليها لو حد نزّل الصورة من الموقع */
  var MARK_TEXT = "\u0625\u064a\u0645\u064a \u0641\u0624\u0627\u062f", MARK_GOLD = "#eccda8";
  var markFontReady = null;

  function withMarkFont(cb) {
    if (!markFontReady) {
      markFontReady = (document.fonts && document.fonts.load)
        ? document.fonts.load('700 40px "Naskh Mark"').catch(function () {})
        : Promise.resolve();
    }
    markFontReady.then(cb, cb);
  }

  function stamp(ctx, w, h, wide) {
    var fs = Math.max(16, Math.round(w * (wide ? 0.055 : 0.086)));
    ctx.font = "700 " + fs + 'px "Naskh Mark", "Cairo", serif';
    ctx.textAlign = wide ? "right" : "center";
    ctx.textBaseline = "alphabetic";
    var m = ctx.measureText(MARK_TEXT);
    var asc = m.actualBoundingBoxAscent || fs * 0.78;
    var desc = m.actualBoundingBoxDescent || fs * 0.22;
    var margin = Math.max(18, Math.round(h * (wide ? 0.07 : 0.21)));   /* فوق شريط الوصف تحت الصورة */
    var baseY = h - margin - desc;
    var cx = wide ? (w - Math.round(w * 0.035)) : w / 2;
    var sw = Math.max(1, Math.round(fs * 0.032));
    var lw = Math.max(1, Math.round(w * 0.0024));
    /* هالة غامقة ورا الاسم عشان يبان على الصور الفاتحة */
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = Math.max(4, fs * 0.45);
    ctx.lineWidth = sw * 2;
    ctx.strokeStyle = "rgba(0,0,0,0.88)";
    ctx.fillStyle = "rgba(0,0,0,0.88)";
    ctx.fillText(MARK_TEXT, cx, baseY);
    ctx.strokeText(MARK_TEXT, cx, baseY);
    ctx.restore();
    /* الاسم بالذهبي بحرف غامق حواليه */
    ctx.lineWidth = sw * 2;
    ctx.strokeStyle = "rgba(18,11,17,0.92)";
    ctx.fillStyle = MARK_GOLD;
    ctx.fillText(MARK_TEXT, cx, baseY);
    ctx.strokeText(MARK_TEXT, cx, baseY);
    /* خط رفيع ومعيّن فوق الاسم */
    var ruleW = Math.round(m.width * 1.6), ruleY = baseY - asc - Math.round(fs * 0.62);
    if (ruleY - fs * 0.35 > 0) {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = Math.max(3, fs * 0.4);
      ctx.strokeStyle = "rgba(236,205,168,0.84)";
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(cx - ruleW / 2, ruleY); ctx.lineTo(cx + ruleW / 2, ruleY); ctx.stroke();
      var ds = Math.max(3, Math.round(w * 0.008));
      ctx.fillStyle = "rgba(236,205,168,0.96)";
      ctx.beginPath(); ctx.moveTo(cx, ruleY - ds); ctx.lineTo(cx + ds, ruleY); ctx.lineTo(cx, ruleY + ds); ctx.lineTo(cx - ds, ruleY); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function bake(file, idx, done) {
    var img = new Image(), url = URL.createObjectURL(file);
    var wide = (idx === 0);
    var ratio = wide ? 1.6 : 0.75;          /* أول صورة كارت عريض، والباقي 3:4 */
    var tw = wide ? 1000 : 700;
    var th = Math.round(tw / ratio);
    img.onload = function () {
      var sw = img.width, sh = img.height, sr = sw / sh;
      var sx = 0, sy = 0, cw = sw, ch = sh;
      if (sr > ratio) { cw = Math.round(sh * ratio); sx = Math.round((sw - cw) / 2); }
      else if (sr < ratio) { ch = Math.round(sw / ratio); sy = Math.round((sh - ch) * 0.35); }
      withMarkFont(function () {
        var c = document.createElement("canvas");
        c.width = tw; c.height = th;
        var ctx = c.getContext("2d");
        ctx.drawImage(img, sx, sy, cw, ch, 0, 0, tw, th);
        URL.revokeObjectURL(url);
        stamp(ctx, tw, th, wide);
        done(c.toDataURL("image/jpeg", 0.82));
      });
    };
    img.onerror = function () { URL.revokeObjectURL(url); };
    img.src = url;
  }

  function dataText() {
    return "/* بيانات الموقع — عدّل من هنا أو من صفحة edit.html */\nwindow.SALON = " +
      JSON.stringify(S, null, 2) + ";\n";
  }

  function sizeNote() {
    var kb = Math.round(dataText().length / 1024);
    var el = $("#size");
    if (!el) return;
    el.textContent = "حجم ملف البيانات: " + kb + " كيلوبايت" + (kb > 1500 ? " — كبير شوي، قلّلي عدد الصور أو صغّريها" : "");
  }

  $("#save").addEventListener("click", function () {
    var blob = new Blob([dataText()], { type: "text/javascript;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    $("#hint").textContent = "تم تنزيل data.js — حطّه مكان assets/data.js وارفع الموقع تاني.";
  });

  $("#preview").addEventListener("click", function () {
    try {
      sessionStorage.setItem("salonPreview", JSON.stringify(S));
      window.open("index.html?preview=1", "_blank");
    } catch (err) {
      $("#hint").textContent = "المعاينة محتاجة مساحة في المتصفح، جرّبي تحذفي صورة أو اتنين.";
    }
  });

  $("#reset").addEventListener("click", function () {
    location.reload();
  });

  render();
  sizeNote();
})();
