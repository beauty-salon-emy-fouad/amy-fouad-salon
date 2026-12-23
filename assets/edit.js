(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = $("#form");
  var S = null;
  var ROLE = null;

  var ICONS = ["hair", "face", "makeup", "nails", "body", "lashes", "skin"];
  var ICON_LABEL = { hair: "شعر", face: "وش", makeup: "ميكب", nails: "أظافر", body: "جسم", lashes: "رموش", skin: "عناية" };

  function catOpts(cur) {
    var out = '<option value=""' + (!cur ? " selected" : "") + '>بدون قسم (يظهر في «الكل» بس)</option>';
    (S && S.services ? S.services : []).forEach(function (x) {
      out += '<option value="' + esc(x.id) + '"' + (x.id === cur ? " selected" : "") + ">" + esc(x.title) + "</option>";
    });
    return out;
  }
  function tileOpts(cur) {
    var out = '<option value=""' + (!cur ? " selected" : "") + '>لوحده (خانة مستقلة)</option>';
    (S && S.gallery ? S.gallery : []).forEach(function (g) {
      if (!g.id) return;
      out += '<option value="' + esc(g.id) + '"' + (g.id === cur ? " selected" : "") + ">" + esc(g.cap || g.id) + "</option>";
    });
    return out;
  }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  /* كل سطر في قائمة الأسعار له معرّف ثابت، عشان الباكدج يفضل مربوط بالخدمة لو اتغيّر اسمها */
  function ensureIds(data) {
    (data && data.prices ? data.prices : []).forEach(function (r, i) {
      if (!r.id) { r.id = "p" + Date.now().toString(36) + "-" + i; }
    });
  }
  /* قائمة اختيار الخدمات اللي جوه العرض، مقسّمة على أقسام قائمة الأسعار */
  function packList(oi, picked) {
    var rows = (S && S.prices) ? S.prices : [];
    if (!rows.length) { return '<p class="tip">لسه مفيش خدمات في قائمة الأسعار.</p>'; }
    picked = picked || [];
    var groups = [];
    (S.services || []).forEach(function (sv) {
      var mine = rows.filter(function (r) { return r.cat === sv.id; });
      if (mine.length) { groups.push({ title: sv.title, rows: mine }); }
    });
    var known = {};
    (S.services || []).forEach(function (sv) { known[sv.id] = true; });
    var other = rows.filter(function (r) { return !known[r.cat]; });
    if (other.length) { groups.push({ title: "من غير قسم", rows: other }); }
    return groups.map(function (g) {
      return '<div class="packpick__g"><p class="packpick__gt">' + esc(g.title) + "</p><div class=\"chks\">" +
        g.rows.map(function (r) {
          var on = r.id && picked.indexOf(r.id) >= 0;
          return '<label class="chk"><input type="checkbox" data-pack="' + oi + '" data-pack-id="' + esc(r.id) + '"' +
            (on ? " checked" : "") + "><span>" + esc(r.name || "خدمة بدون اسم") +
            (r.price ? " <small>" + esc(r.price) + "</small>" : "") + "</span></label>";
        }).join("") + "</div></div>";
    }).join("");
  }
  function setPath(obj, path, value) {
    var parts = path.split("."), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) { cur = cur[parts[i]]; }
    cur[parts[parts.length - 1]] = value;
  }
  function field(label, value, path, dir) {
    return '<label class="f"><span>' + label + '</span><input type="text"' + (dir ? ' dir="' + dir + '"' : "") +
      ' data-path="' + path + '" value="' + esc(value) + '"></label>';
  }
  function area(label, value, path) {
    return '<label class="f"><span>' + label + '</span><textarea rows="2" data-path="' + path + '">' + esc(value) + "</textarea></label>";
  }
  function msg(el, text, ok) {
    el.className = "msg " + (ok ? "ok" : "err");
    el.textContent = text || "";
  }

  /* ---------------- الرسم ---------------- */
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
      field("سطر الخبرة تحت الاسم", S.experience, "experience") +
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

    h += '<section class="box"><h2>العروض</h2>' +
      '<p class="tip">العروض بتظهر جوه قسم الأسعار، فوق قائمة الأسعار. لو العرض فيه أكتر من خدمة مع بعض بسعر واحد (مثلاً وش + باديكير)، علّمي على الخدمات اللي جواه من «الخدمات اللي جواها»، والعرض بيظهر كارت: الاسم، والخدمات اللي جواه، والسعر، وزرار حجز على واتساب. لو مكتبتيش خدمات، السطر بيفضل زي ما هو. السعر لو بيبدأ من حاجة اكتبيه «بيبدأ من 150».</p>' +
      field("عنوان العرض", S.offerTitle || "عرض", "offerTitle") +
      (S.offers || []).map(function (o, i) {
        return '<div class="row"><div class="grid3">' +
          field("اسم العرض", o.name, "offers." + i + ".name") +
          field("السعر (100 أو بيبدأ من 150)", o.price || "", "offers." + i + ".price") +
          '<button class="btn del" type="button" data-del-offer="' + i + '">حذف</button>' +
          "</div>" +
          '<div style="margin-top:8px">' +
            field("السعر القديم قبل الخصم (اختياري — بيظهر مشطوب: كان ٢٥٠)", o.oldPrice || "", "offers." + i + ".oldPrice", "ltr") +
          "</div>" +
          '<details class="packpick"' + ((o.items || []).length ? " open" : "") + '>' +
            '<summary class="packpick__t">الخدمات اللي جواها · ' +
            ((o.items || []).length ? ((o.items || []).length + " محددة") : "مفيش") + "</summary>" +
            packList(i, o.items) + "</details>" +
          "</div>";
      }).join("") +
      '<button class="btn add" type="button" data-add-offer>+ عرض جديد</button></section>';

    h += '<section class="box"><h2>الأسعار</h2>' +
      '<p class="tip">الخصم: اكتب الرقم بس (مثال 50) واختار نوعه. بيظهر في الموقع السعر القديم مشطوب وجنبه الجديد، مع علامة خصم، وبيتحط لوحده في قسم «الخصومات» تحت. سيبي الخصم فاضي لو مفيش.</p>';
    (S.prices || []).forEach(function (r, i) {
      h += '<div class="row"><div class="grid3">' +
        field("الخدمة", r.name, "prices." + i + ".name") +
        field("السعر (اكتب من قبله لو بيبدأ من)", r.price || "", "prices." + i + ".price") +
        '<label class="f"><span>القسم</span><select data-path="prices.' + i + '.cat">' +
        (S.services || []).map(function (s) {
          return '<option value="' + esc(s.id) + '"' + (s.id === r.cat ? " selected" : "") + ">" + esc(s.title) + "</option>";
        }).join("") +
        "</select></label>" +
        field("الخصم (رقم بس، مثال: 50)", r.offer || "", "prices." + i + ".offer", "ltr") +
        '<label class="f"><span>نوع الخصم</span><select data-path="prices.' + i + '.offerType">' +
        '<option value="egp"' + (r.offerType !== "pct" ? " selected" : "") + '>جنيه</option>' +
        '<option value="pct"' + (r.offerType === "pct" ? " selected" : "") + '>نسبة ٪</option>' +
        "</select></label>" +
        field("ملاحظة صغيرة (اختياري)", r.note || "", "prices." + i + ".note") +
        '<button class="btn del" type="button" data-del-price="' + i + '">حذف</button>' +
        "</div></div>";
    });
    h += '<button class="btn add" type="button" data-add-price>+ سعر جديد</button></section>';

    h += '<section class="box"><h2>الصور</h2>' +
      '<p class="tip">أي صورة تختاريها بتتقصّ بنفس مقاس الكارت، وبيتحط عليها اسم المركز جوه الصورة نفسها، وبترفع لوحدها. اختاري «القسم» لكل صورة وكل فيديو عشان تظهر في بابها في الموقع (أظافر، شعر، ميكب...). كل كارت ليه ألبوم: ضيف تحته صور تانية، والزائر يدوس على الكارت فيفتح له الصور. لو مسحت الغلاف، صور الألبوم بتفضل وأول واحدة بتبقى هي الغلاف.</p>';
    (S.gallery || []).forEach(function (g, i) {
      h += '<div class="row photo"><img src="' + esc(g.src) + '" alt="">' +
        '<div class="grid2">' +
        field("الوصف تحت الصورة", g.cap, "gallery." + i + ".cap") +
        '<label class="f"><span>القسم</span><select data-path="gallery.' + i + '.cat">' + catOpts(g.cat) + "</select></label>" +
        '<label class="btn big" for="ph' + i + '">تغيير الصورة</label>' +
        '<input type="file" accept="image/*" id="ph' + i + '" data-photo="' + i + '" hidden>' +
        '<div class="btns">' +
        '<button class="btn sm" type="button" data-up-photo="' + i + '"' + (i === 0 ? " disabled" : "") + '>↑ لفوق</button>' +
        '<button class="btn sm" type="button" data-down-photo="' + i + '"' + (i === (S.gallery || []).length - 1 ? " disabled" : "") + '>↓ لتحت</button>' +
        '<button class="btn del" type="button" data-del-photo="' + i + '">حذف الصورة</button>' +
        "</div></div>" +
        '<div class="album">' +
        '<h3>صور الألبوم (' + ((g.more || []).length) + ')</h3>' +
        (g.more || []).map(function (m, j) {
          return '<div class="mini"><img src="' + esc(m.src) + '" alt="">' +
            '<input type="text" data-path="gallery.' + i + '.more.' + j + '.cap" value="' + esc(m.cap || "") + '" placeholder="وصف الصورة">' +
            '<button class="btn sm del" type="button" data-del-more="' + i + ':' + j + '">حذف</button></div>';
        }).join("") +
        '<label class="btn add file" for="more' + i + '">+ ضيف صورة للألبوم ده</label>' +
        '<input type="file" accept="image/*" id="more' + i + '" data-more="' + i + '" hidden>' +
        "</div></div>";
    });
    h += '<label class="btn add file">+ صورة جديدة<input type="file" accept="image/*" id="newPhoto" hidden></label></section>';

    h += '<section class="box"><h2>الفيديوهات</h2>' +
      '<p class="tip">الفيديو بيترفع لوحده على المساحة، والغلاف بيتاخد من أول ثانية. خلي الفيديو أقل من 25 ميجا.</p>';
    (S.videos || []).forEach(function (v, i) {
      h += '<div class="row photo"><img src="' + esc(v.poster || "") + '" alt="">' +
        '<div class="grid2">' +
        field("الوصف تحت الفيديو", v.cap, "videos." + i + ".cap") +
        '<label class="f"><span>القسم</span><select data-path="videos.' + i + '.cat">' + catOpts(v.cat) + "</select></label>" +
        '<label class="f"><span>الفيديو ده جوا خانة إيه؟</span><select data-path="videos.' + i + '.tile">' + tileOpts(v.tile) + "</select></label>" +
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
    if (!(ROLE && ROLE.role === "owner")) {
      $$("#form section.box").forEach(function (sec) {
        var t = (sec.querySelector("h2") || {}).textContent || "";
        if (t !== "الصور" && t !== "الفيديوهات") { sec.remove(); }
      });
      var tp = document.createElement("p"); tp.className = "tip";
      tp.textContent = "تقدري ترفعي وتغيري الصور والفيديوهات. باقي التعديلات للمالكين بس.";
      root.insertBefore(tp, root.firstChild);
    }
    sizeNote();
  }

  /* ---------------- الإدخال ---------------- */
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.pack !== undefined) {
      var oi = +t.dataset.pack, off = (S.offers || [])[oi];
      if (!off || !t.dataset.packId) return;
      off.items = off.items || [];
      var k = off.items.indexOf(t.dataset.packId);
      if (t.checked && k < 0) { off.items.push(t.dataset.packId); }
      if (!t.checked && k >= 0) { off.items.splice(k, 1); }
      return;
    }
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
      var idx = +t.dataset.photo;
      note("جاري تجهيز الصورة ورفعها…");
      bake(t.files[0], idx, function (dataUrl) {
        uploadDataUrl(dataUrl, "gallery-" + Date.now() + "-" + idx + ".jpg").then(function (url) {
          S.gallery[idx].src = url;
          S.gallery[idx].soon = false;
          render();
          note("الصورة اترفعت. اضغطي «حفظ على الموقع» عشان تظهر للناس.");
        }).catch(function (err) { note("الصورة اتجهزت بس الرفع فشل: " + err.message, true); });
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
      S.prices.push({ cat: (S.services[0] || {}).id || "hair", name: "", price: "", offer: "", offerType: "egp", note: "" });
      render();
    }
    if (t.dataset.delPrice !== undefined) {
      var gone = S.prices[+t.dataset.delPrice];
      S.prices.splice(+t.dataset.delPrice, 1);
      if (gone && gone.id) {
        (S.offers || []).forEach(function (o) {
          if (!o.items) return;
          var j = o.items.indexOf(gone.id);
          if (j >= 0) { o.items.splice(j, 1); }
        });
      }
      render();
    }
    if (t.dataset.addOffer !== undefined) { S.offers = S.offers || []; S.offers.push({ name: "", price: "", oldPrice: "", items: [] }); render(); }
    if (t.dataset.delOffer !== undefined) { S.offers.splice(+t.dataset.delOffer, 1); render(); }
    if (t.dataset.delMore !== undefined) {
      var dm = t.dataset.delMore.split(":"), gm = S.gallery[+dm[0]];
      if (gm && gm.more) { gm.more.splice(+dm[1], 1); if (!gm.more.length) { delete gm.more; } }
      render();
    }
    if (t.dataset.delPhoto !== undefined) {
      var dg = S.gallery[+t.dataset.delPhoto];
      if (dg && dg.more && dg.more.length) {
        // الغلاف بيتمسح بس: أول صورة من الألبوم بتبقى هي الغلاف الجديد وباقي الصور تفضل
        var nx = dg.more[0], rest = dg.more.slice(1);
        var nc = { src: nx.src, cap: nx.cap || dg.cap || "" };
        if (rest.length) { nc.more = rest; }
        S.gallery[+t.dataset.delPhoto] = nc;
      } else { S.gallery.splice(+t.dataset.delPhoto, 1); }
      render();
    }
    if (t.dataset.upPhoto !== undefined) { move(S.gallery, +t.dataset.upPhoto, -1); render(); }
    if (t.dataset.downPhoto !== undefined) { move(S.gallery, +t.dataset.downPhoto, 1); render(); }
    if (t.dataset.delVideo !== undefined) { S.videos.splice(+t.dataset.delVideo, 1); render(); }
    if (t.dataset.upVideo !== undefined) { move(S.videos, +t.dataset.upVideo, -1); render(); }
    if (t.dataset.downVideo !== undefined) { move(S.videos, +t.dataset.downVideo, 1); render(); }
  });

  document.addEventListener("change", function (e) {
    if (!e.target || !e.target.files || !e.target.files[0]) return;
    if (e.target.dataset && e.target.dataset.more !== undefined) {
      var gi = +e.target.dataset.more;
      note("جاري تجهيز الصورة ورفعها…");
      bake(e.target.files[0], 1, function (dataUrl) {
        uploadDataUrl(dataUrl, "gallery-" + Date.now() + "-album" + gi + ".jpg").then(function (url) {
          var g = S.gallery[gi];
          if (g.soon && !g.src) { g.src = url; g.soon = false; }
          else { g.more = g.more || []; g.more.push({ src: url, cap: g.cap || "" }); }
          render();
          note("الصورة اتضافت للألبوم. اضغط «حفظ على الموقع» عشان تظهر للناس.");
        }).catch(function (err) { note("الرفع فشل: " + err.message, true); });
      });
      return;
    }
    if (e.target.id === "newPhoto") {
      note("جاري تجهيز الصورة ورفعها…");
      bake(e.target.files[0], S.gallery.length, function (dataUrl) {
        uploadDataUrl(dataUrl, "gallery-" + Date.now() + "-new.jpg").then(function (url) {
          S.gallery.push({ src: url, cap: "شغلنا", cat: "" });
          render();
          note("الصورة اترفعت. اضغطي «حفظ على الموقع».");
        }).catch(function (err) { note("الرفع فشل: " + err.message, true); });
      });
    }
    if (e.target.id === "newVideo") takeVideo(e.target.files[0], -1);
  });

  function move(arr, i, by) {
    var j = i + by;
    if (!arr || j < 0 || j >= arr.length) return;
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  function note(text, isErr) {
    var n = $("#uploadNote");
    if (n) { n.textContent = text || ""; n.style.color = isErr ? "#9b2c2c" : ""; }
    var h = $("#hint");
    if (h && text) { h.textContent = text; h.style.color = isErr ? "#9b2c2c" : ""; }
  }

  /* ---------------- الصور: قص + الاسم الذهبي ---------------- */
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
    var margin = Math.max(18, Math.round(h * (wide ? 0.07 : 0.21)));
    var baseY = h - margin - desc;
    var cx = wide ? (w - Math.round(w * 0.035)) : w / 2;
    var sw = Math.max(1, Math.round(fs * 0.032));
    var lw = Math.max(1, Math.round(w * 0.0024));
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = Math.max(4, fs * 0.45);
    ctx.lineWidth = sw * 2;
    ctx.strokeStyle = "rgba(0,0,0,0.88)";
    ctx.fillStyle = "rgba(0,0,0,0.88)";
    ctx.fillText(MARK_TEXT, cx, baseY);
    ctx.strokeText(MARK_TEXT, cx, baseY);
    ctx.restore();
    ctx.lineWidth = sw * 2;
    ctx.strokeStyle = "rgba(18,11,17,0.92)";
    ctx.fillStyle = MARK_GOLD;
    ctx.fillText(MARK_TEXT, cx, baseY);
    ctx.strokeText(MARK_TEXT, cx, baseY);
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
    var ratio = wide ? 1.6 : 0.75;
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
    img.onerror = function () { URL.revokeObjectURL(url); note("الصورة مش مقروءة، جرّبي صورة تانية.", true); };
    img.src = url;
  }
  function uploadDataUrl(dataUrl, name) {
    return fetch(dataUrl).then(function (r) { return r.blob(); })
      .then(function (blob) { return SB.upload(blob, name, "image/jpeg"); });
  }

  /* ---------------- الفيديو ---------------- */
  function takeVideo(file, idx) {
    if (file.size > 25 * 1024 * 1024) {
      note("الفيديو كبير (" + Math.round(file.size / 1048576) + " ميجا). خليه أقل من 25 ميجا.", true);
      return;
    }
    note("جاري رفع الفيديو…");
    var url = URL.createObjectURL(file);
    var v = document.createElement("video");
    v.preload = "metadata"; v.muted = true; v.src = url;
    var posterData = "";
    var finish = function () {
      var ext = (/\.(\w+)$/.exec(file.name || "") || [])[1] || "mp4";
      var name = "video-" + Date.now() + "." + ext.toLowerCase();
      SB.upload(file, name, file.type || "video/mp4").then(function (pub) {
        var setSrc = function (poster) {
          if (idx === -1) S.videos.push({ src: pub, poster: poster || "", cap: "شغلنا", cat: "" });
          else { S.videos[idx].src = pub; if (poster) S.videos[idx].poster = poster; }
          render();
          note("الفيديو اترفع. اضغطي «حفظ على الموقع».");
        };
        if (!posterData) return setSrc("");
        fetch(posterData).then(function (r) { return r.blob(); })
          .then(function (b) { return SB.upload(b, "poster-" + Date.now() + ".jpg", "image/jpeg"); })
          .then(setSrc)
          .catch(function () { setSrc(""); });
      }).catch(function (err) { note("رفع الفيديو فشل: " + err.message, true); });
    };
    v.onloadeddata = function () { try { v.currentTime = Math.min(1.2, (v.duration || 2) * 0.25); } catch (e) { finish(); } };
    v.onseeked = function () {
      try {
        var w = 480, h = Math.round(w * (v.videoHeight || 850) / (v.videoWidth || 478));
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(v, 0, 0, w, h);
        posterData = c.toDataURL("image/jpeg", 0.8);
      } catch (e) {}
      URL.revokeObjectURL(url);
      finish();
    };
    v.onerror = function () { URL.revokeObjectURL(url); finish(); };
    setTimeout(function () { if (!posterData) { URL.revokeObjectURL(url); } }, 9000);
  }

  /* ---------------- حفظ / نسخة احتياطية ---------------- */
  function sizeNote() {
    var el = $("#size");
    if (!el || !S) return;
    var kb = Math.round(JSON.stringify(S).length / 1024);
    el.textContent = "حجم المحتوى: " + kb + " كيلوبايت";
  }
  function dataText() {
    return "/* بيانات الموقع — نسخة احتياطية */\nwindow.SALON = " + JSON.stringify(S, null, 2) + ";\n";
  }

  $("#save").addEventListener("click", function () {
    var b = $("#save"); b.disabled = true; b.textContent = "جاري الحفظ…";
    SB.saveContent(S).then(function () {
      msg($("#hint"), "تم الحفظ — التعديلات ظاهرة على الموقع دلوقتي.", true);
      $("#hint").className = "hint";
      var el = $("#hint"); el.textContent = "تم الحفظ ✓ التعديلات ظاهرة على الموقع دلوقتي."; el.style.color = "#0d6b4f";
    }).catch(function (err) {
      var el = $("#hint"); el.textContent = "الحفظ فشل: " + err.message + (err.status === 401 ? " — سجّلي دخول تاني." : ""); el.style.color = "#9b2c2c";
    }).then(function () {
      b.disabled = false; b.textContent = "حفظ على الموقع";
    });
  });

  $("#backup").addEventListener("click", function () {
    var blob = new Blob([dataText()], { type: "text/javascript;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data-backup.js";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  });

  $("#preview").addEventListener("click", function () {
    try {
      sessionStorage.setItem("salonPreview", JSON.stringify(S));
      window.open("index.html?preview=1", "_blank");
    } catch (err) {
      note("المعاينة محتاجة مساحة في المتصفح.", true);
    }
  });

  $("#logout").addEventListener("click", function () {
    SB.signOut().then(function () { location.reload(); });
  });

  /* ---------------- الدخول ---------------- */
  var loginMsg = $("#loginMsg");
  function showPanel() {
    $("#loginView").classList.add("hidden");
    $("#panelView").classList.remove("hidden");
  }
  function start() {
    ensureIds(S);
    var u = SB.user();
    var r = $("#who");
    var dn = u && u.user_metadata && u.user_metadata.display_name;
    r.innerHTML = u ? 'داخل باسم <b>' + esc(dn || u.email) + "</b>" + (ROLE ? '<span class="badge">' + (ROLE.role === "owner" ? "مالك" : "مشرف") + "</span>" : "") : "";
    showPanel();
    msg(loginMsg, "", true);
    $("#loginMsg").textContent = "";
    if (ROLE && ROLE.role === "owner") {
      $("#statsBox").classList.remove("hidden");
      $("#addModBox").classList.remove("hidden");
      loadAdmins();
    } else {
      $("#adminsBox").classList.add("hidden");
    }
    note("");
    render();
  }
  function loadAdmins() {
    Promise.all([SB.admins(), SB.pending().catch(function () { return []; })]).then(function (res) {
      var h = res[0].map(function (a) {
        return "<li><span>" + esc(a.email) + "</span><b>" + (a.role === "owner" ? "مالك" : "مشرف") + "</b>" +
          (a.role === "owner" ? "" : ' <button class="btn sm" type="button" data-rm-mod="' + esc(a.email) + '">شيل</button>') + "</li>";
      }).join("");
      h += res[1].map(function (a) {
        return "<li><span>" + esc(a.email) + "</span><b>مدعو (لسه مدخلش)</b> <button class=\"btn sm\" type=\"button\" data-rm-mod=\"" + esc(a.email) + "\">شيل</button></li>";
      }).join("");
      $("#adminsList").innerHTML = h;
    }).catch(function () { $("#adminsList").innerHTML = "<li>مش قادر أجيب القايمة</li>"; });
  }
  $("#adminsList").addEventListener("click", function (ev) {
    var em = ev.target.getAttribute && ev.target.getAttribute("data-rm-mod"); if (!em) return;
    if (!window.confirm("تشيل " + em + " من المشرفين؟")) return;
    SB.removeModerator(em).then(loadAdmins).catch(function (err) { msg($("#modMsg"), "معرفتش أشيله: " + err.message, false); });
  });
  $("#modAdd").addEventListener("click", function () {
    var em = $("#modEmail").value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg($("#modMsg"), "اكتب إيميل صحيح.", false); return; }
    msg($("#modMsg"), "جاري الإضافة…", true);
    SB.addModerator(em).then(function () {
      $("#modEmail").value = ""; loadAdmins();
      return SB.sendLink(em).then(function () {
        msg($("#modMsg"), "اتضاف " + em + " كمشرف وبعتنا له إيميل تأكيد. أول ما يدوس على اللينك يكتب اسمه والباسورد ويدخل.", true);
      }).catch(function () {
        msg($("#modMsg"), "اتضاف " + em + " كمشرف، بس الإيميل ما اتبعتش دلوقتي. استنى شوية وجرّب تضيفه تاني.", false);
      });
    })
      .catch(function (err) { msg($("#modMsg"), "معرفتش أضيفه: " + err.message, false); });
  });
  var LBL = { visits: "زيارات الموقع", visitors: "زوار مختلفين (تقريبي)", apk_taps: "ضغطات تنزيل التطبيق", app_devices: "أجهزة فتحت التطبيق",
    wa_taps: "ضغطات واتساب", call_taps: "ضغطات اتصال", share_taps: "ضغطات المشاركة", map_taps: "ضغطات الخريطة" };
  var SRC = { direct: "مباشر / QR", whatsapp: "واتساب", facebook: "فيسبوك", instagram: "إنستجرام", google: "جوجل", tiktok: "تيك توك", x: "إكس / تويتر", other: "مواقع تانية" };
  var DAYN = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];
  function renderStats(d) {
    var t = d.totals || {}, h = '<div class="sg">';
    Object.keys(LBL).forEach(function (k) { h += '<div class="sc"><b>' + (+t[k] || 0) + "</b><span>" + LBL[k] + " (آخر " + d.days + " يوم)</span></div>"; });
    h += "</div>";
    var dl = d.daily || [], mx = Math.max.apply(null, dl.map(function (x) { return x.visits; }).concat([1]));
    h += "<h3>الزيارات كل يوم (آخر 7 أيام)</h3><div class=\"bars\">" + dl.map(function (x) { return '<i style="height:' + Math.round(x.visits / mx * 100) + '%" title="' + x.visits + '"></i>'; }).join("") + "</div>";
    h += '<div class="days">' + dl.map(function (x) { return "<span>" + DAYN[new Date(x.day + "T12:00:00").getDay()] + "<br>" + x.visits + "</span>"; }).join("") + "</div>";
    var tot = (d.sources || []).reduce(function (a, x) { return a + x.n; }, 0) || 1;
    h += '<h3>جاي منين؟</h3><div class="src">' + ((d.sources || []).map(function (x) { return (SRC[x.ref] || esc(x.ref)) + ": " + Math.round(x.n / tot * 100) + "%"; }).join("<br>") || "لسه مفيش بيانات") + "</div>";
    $("#statsOut").innerHTML = h;
  }
  window.__renderStats = renderStats;
  var sb2 = $("#statsBtn");
  if (sb2) {
    sb2.addEventListener("click", function () {
      sb2.disabled = true; sb2.textContent = "جاري التحميل…";
      SB.stats(30).then(renderStats).catch(function (err) {
        $("#statsOut").innerHTML = '<p class="msg err">مش قادر أجيب الأرقام: ' + esc(err.message) + "</p>";
      }).then(function () { sb2.disabled = false; sb2.textContent = "تحديث الأرقام"; });
    });
  }
  function loadContent() {
    return SB.content().then(function (row) {
      if (row && row.data) return row.data;
      return window.SALON || {};
    }).catch(function () { return window.SALON || {}; });
  }
  function afterLogin() {
    return SB.role().then(function (row) {
      if (row) { return row; }
      return SB.claim().then(function () { return SB.role(); }).catch(function () { return null; });
    }).then(function (row) {
      ROLE = row;
      if (!row) {
        msg(loginMsg, "الإيميل ده مش مضاف كمشرف على الموقع.", false);
        return SB.signOut();
      }
      var u = SB.user(), md = (u && u.user_metadata) || {};
      if (row.role === "editor" && !md.pw_set) { return showSetup(u); }
      return loadContent().then(function (data) { S = data; start(); });
    });
  }
  function showSetup(u) {
    $("#loginView").classList.add("hidden");
    $("#panelView").classList.add("hidden");
    $("#setupView").classList.remove("hidden");
    $("#setEmail").value = (u && u.email) || "";
  }
  (function setup() {
    var f = $("#setupForm"); if (!f) return;
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var n = $("#setName").value.trim(), a = $("#setPw").value, b = $("#setPw2").value, m = $("#setMsg"), btn = $("#setBtn");
      if (!n) { msg(m, "اكتب اسمك.", false); return; }
      if (!a || a.length < 8) { msg(m, "الباسورد لازم 8 حروف أو أرقام على الأقل.", false); return; }
      if (a !== b) { msg(m, "الباسوردين مش زي بعض.", false); return; }
      btn.disabled = true; btn.textContent = "جاري الحفظ…";
      SB.setupProfile(n, a).then(function () {
        $("#setupView").classList.add("hidden");
        return loadContent().then(function (data) { S = data; start(); });
      }).catch(function (err) {
        msg(m, "مش قادر أحفظ: " + err.message, false);
        btn.disabled = false; btn.textContent = "حفظ والدخول";
      });
    });
  })();

  function doLogin(ev) {
    if (ev) { ev.preventDefault(); }
    var email = $("#email").value.trim(), pw = $("#password").value;
    if (!email || !pw) { msg(loginMsg, "اكتبي الإيميل والباسورد.", false); return; }
    msg(loginMsg, "جاري الدخول…", true);
    SB.signIn(email, pw).then(afterLogin).catch(function (err) {
      msg(loginMsg, "الدخول فشل: " + err.message, false);
    });
  }
  var lf = $("#loginForm");
  if (lf) { lf.addEventListener("submit", doLogin); }
  else { $("#loginBtn").addEventListener("click", doLogin); }

  $("#codeBtn").addEventListener("click", function () {
    var email = $("#email").value.trim();
    if (!email) { msg(loginMsg, "اكتبي الإيميل الأول.", false); return; }
    msg(loginMsg, "جاري إرسال لينك الدخول…", true);
    SB.sendLink(email).then(function () {
      msg(loginMsg, "بعتنالك لينك على " + email + ". افتحي الإيميل واضغطي على اللينك، وهترجعي هنا لوحدك.", true);
    }).catch(function (err) {
      msg(loginMsg, "مش قادر أبعت اللينك دلوقتي (" + err.message + "). جرّبي الباسورد، أو استني شوية وجرّبي تاني.", false);
    });
  });


  /* ---------------- باسورد المشرفة ---------------- */
  (function pw() {
    var f = $("#pwForm");
    if (!f) return;
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var a = $("#pwNew").value, b = $("#pwNew2").value, m = $("#pwMsg"), btn = $("#pwSave");
      if (!a || a.length < 8) { msg(m, "الباسورد لازم 8 حروف أو أرقام على الأقل.", false); return; }
      if (a !== b) { msg(m, "الباسوردين مش زي بعض.", false); return; }
      btn.disabled = true; btn.textContent = "جاري الحفظ…";
      SB.setPassword(a).then(function () {
        msg(m, "تم ✓ من المرة الجاية دخول بالإيميل والباسورد.", true);
        $("#pwNew").value = ""; $("#pwNew2").value = "";
      }).catch(function (err) {
        msg(m, "مش قادر أحفظ الباسورد: " + err.message, false);
      }).then(function () { btn.disabled = false; btn.textContent = "احفظي الباسورد"; });
    });
  })();

  /* ---------------- البداية ---------------- */
  (function init() {
    var herr = SB.hashError();
    if (herr) { msg(loginMsg, herr, false); }
    SB.fromHash();
    if (SB.token()) {
      SB.ensure()
        .then(function () { return SB.fillUser(); })
        .then(function (u) {
          if (!u) { showLogin("الجلسة انتهت. سجّلي دخول تاني."); return; }
          return afterLogin();
        })
        .catch(function () { showLogin("الجلسة انتهت. سجّلي دخول تاني."); });
      return;
    }
    showLogin();
    function showLogin(text) {
      $("#panelView").classList.add("hidden");
      $("#loginView").classList.remove("hidden");
      if (text) { msg(loginMsg, text, false); }
    }
  })();

  /* ---------------- تثبيت اللوحة على شاشة الموبايل ---------------- */
  (function install() {
    if ("serviceWorker" in navigator) {
      addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      });
    }
    var btn = $("#installBtn"), tip = $("#installTip"), box = $("#installBox");
    var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
    if (box && standalone) { box.classList.add("hidden"); }
    var ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (tip && ios) { tip.classList.remove("hidden"); }
    var deferred = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferred = e;
      if (btn) { btn.classList.remove("hidden"); }
      if (tip) { tip.classList.add("hidden"); }
    });
    window.addEventListener("appinstalled", function () {
      if (box) { box.classList.add("hidden"); }
    });
    if (btn) {
      btn.addEventListener("click", function () {
        if (deferred) { deferred.prompt(); deferred = null; btn.classList.add("hidden"); }
        else if (tip) { tip.classList.remove("hidden"); }
      });
    }
  })();
})();
