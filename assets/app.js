(function () {
  function boot() {
    if (window.__salonBooted) { return; }
    window.__salonBooted = true;
  var S = window.SALON || {};
  /* معاينة من صفحة التعديل: index.html?preview=1 */
  if (/[?&]preview=1/.test(location.search)) {
    try {
      var pv = sessionStorage.getItem("salonPreview");
      if (pv) S = JSON.parse(pv);
    } catch (e) {}
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function waLink(phone, text) {
    var p = phone || (S.phones && S.phones[0] && S.phones[0].wa) || "";
    return "https://wa.me/" + p + "?text=" + encodeURIComponent(text || S.waText || "");
  }
  function telLink(phone) { return "tel:+" + phone; }

  /* ---------- header / hero links ---------- */
  $$("[data-wa]").forEach(function (a) { a.href = waLink(); a.target = "_blank"; a.rel = "noopener"; });

  function escH(t) {
    return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- العرض: جوه قسم الأسعار ---------- */
  /* كل سطر عرض ليه اسم وسعر. لو السطر محدَّد جواه خدمات (items)، بيتعرض كارت باكدج:
     الاسم، الخدمات اللي جواه، سعر واحد، وزرار واتساب بيسمّي الباكدج.
     لو مفيش خدمات محدَّدة، السطر بيفضل سطر عادي زي الأول بالظبط. */
  var heroOffer = $("#heroOffer"), heroOfferList = $("#heroOfferList"), heroOfferTitle = $("#heroOfferTitle");
  if (heroOffer && heroOfferList) {
    var priceById = {};
    (S.prices || []).forEach(function (r) { if (r && r.id) { priceById[r.id] = r; } });
    var money = function (v) {
      var p = String(v == null ? "" : v).trim();
      if (p && !/ج/.test(p)) { p += " ج.م"; }
      return p;
    };
    var offerRows = (S.offers || []).filter(function (o) { return o && (o.name || o.price); });
    if (offerRows.length) {
      if (heroOfferTitle) heroOfferTitle.textContent = S.offerTitle || "عرض";
      heroOfferList.innerHTML = offerRows.map(function (o) {
        var p = money(o.price);
        var inside = (o.items || []).map(function (id) { return priceById[id]; })
          .filter(function (r) { return r && r.name; });
        if (inside.length) {
          var names = inside.map(function (r) { return r.name; }).join(" + ");
          var waText = "السلام عليكم، عايزة أحجز عرض " + (o.name || "") +
            " (بيشمل " + names + ") في بيوتي سنتر إيمي فؤاد";
          var was = money(o.oldPrice);
          return '<li class="offerbox__row offerbox__row--pack"><div class="pack">' +
            '<p class="pack__name">' + escH(o.name || "") + "</p>" +
            '<p class="pack__items">بيشمل: ' + escH(names) + "</p>" +
            '<div class="pack__foot"><span class="pack__price">' +
            (was ? '<s class="pack__old">كان ' + escH(was) + "</s> " : "") +
            "<b>" + escH(p) + "</b></span>" +
            '<a class="btn btn--gold btn--sm pack__book" href="' + waLink(undefined, waText) +
            '" target="_blank" rel="noopener">احجزي العرض</a>' +
            "</div></div></li>";
        }
        return '<li class="offerbox__row"><span class="offerbox__name">' + escH(o.name || "") + "</span>" +
          (p ? '<span class="offerbox__price">' + escH(p) + "</span>" : "") + "</li>";
      }).join("");
      heroOffer.hidden = false;
    }
  }

  /* ---------- service ticker ---------- */
  var strip = $("#stripTrack");
  if (strip && S.services) {
    var TICK = [
      [/وش وحواجب/, "i-face"],
      [/تنظيف/, "i-skin"],
      [/حواجب|تاتو/, "t-brow"],
      [/ليس|سشوار/, "t-dryer"],
      [/ويفي|كيرلي/, "t-wave"],
      [/صبغ|لون/, "t-brush"],
      [/بروتين|ترميم|علاج/, "t-sparkle"],
      [/ميكب|سواريه/, "i-makeup"],
      [/باكدج|فرح|خطوبة/, "t-gift"],
      [/نيلز|أظافر|اظافر|باديكير/, "i-nails"],
      [/سويت|واكس|جسم/, "t-leaf"],
      [/رموش/, "i-lashes"],
      [/شعر|قص/, "i-hair"]
    ];
    var iconFor = function (w) {
      for (var i = 0; i < TICK.length; i++) if (TICK[i][0].test(w)) return TICK[i][1];
      return "t-comb";
    };
    var words = [];
    S.services.forEach(function (s) { words = words.concat(s.items); });
    var dot = '<span class="tick__dot" aria-hidden="true"></span>';
    var line = words.map(function (w) {
      return '<span class="tick"><svg class="tick__ico" aria-hidden="true"><use href="#' + iconFor(w) + '"/></svg>' +
        '<span class="tick__label">' + w + '</span></span>';
    }).join(dot) + dot;
    strip.innerHTML = line + line;
  }

  /* ---------- services ---------- */
  var cards = $("#serviceCards");
  if (cards && S.services) {
    cards.innerHTML = S.services.map(function (s) {
      return '<article class="card reveal">' +
        '<div class="card__ico"><svg aria-hidden="true"><use href="#i-' + s.icon + '"/></svg></div>' +
        '<h3 class="card__title">' + s.title + "</h3>" +
        '<p class="card__blurb">' + s.blurb + "</p>" +
        '<ul class="card__list">' + s.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>" +
        (s.from ? '<p class="card__from">' + s.from + "</p>" : "") +
        "</article>";
    }).join("");
  }

  /* ---------- prices ---------- */
  /* الخصم: offer الرقم، offerType «egp» جنيه أو «pct» نسبة */
  function offerInfo(r) {
    if (!r || r.ask) return null;
    var val = parseFloat(String(r.offer == null ? "" : r.offer).replace(/[,،]/g, "."));
    if (!(val > 0)) return null;
    var m = /^\s*(من\s+)?\s*([\d.]+)\s*$/.exec(String(r.price || ""));
    if (!m) return null;
    var num = parseFloat(m[2]);
    if (!(num > 0)) return null;
    var isPct = r.offerType === "pct";
    if (isPct && val >= 100) return null;
    var newNum = Math.round(isPct ? num * (1 - val / 100) : num - val);
    if (!(newNum > 0)) return null;
    var prefix = m[1] || "";
    return {
      oldTxt: prefix + num,
      newTxt: prefix + newNum,
      badge: isPct ? ("خصم " + val + "٪") : ("خصم " + val + " ج.م")
    };
  }
  /* ---------- الخصم من العرض النازل على نفس الخدمة ---------- */
  /* الربط صريح بالاسم: كل سطر عرض مربوط بخدمة واحدة في قائمة الأسعار، مفيش تخمين ولا متوسط */
  var OFFER_ROWS = [
    { off: "باديكير رجل", cat: "nails", name: "باديكير قدم" },
    { off: "رموش وان باي وان", cat: "lashes", name: "رموش وان باي وان" }
  ];
  function normAr(t) {
    return String(t == null ? "" : t)
      .replace(/[إأآا]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[\u064B-\u0652\u0640]/g, "").replace(/\s+/g, " ").trim();
  }
  function offerLine(name) {
    var key = normAr(name), hit = null;
    (S.offers || []).forEach(function (o) { if (!hit && o && normAr(o.name) === key) hit = o; });
    return hit;
  }
  function mappedOffer(r) {
    if (!r) return null;
    var map = null;
    OFFER_ROWS.forEach(function (m) { if (!map && m.cat === r.cat && normAr(m.name) === normAr(r.name)) map = m; });
    if (!map) return null;
    var line = offerLine(map.off);
    if (!line) return null;
    var newNum = parseFloat(String(line.price == null ? "" : line.price).replace(/[^\d.]/g, ""));
    var m2 = /^\s*(من\s+)?\s*([\d.]+)\s*$/.exec(String(r.price || ""));
    if (!(newNum > 0) || !m2) return null;
    var oldNum = parseFloat(m2[2]);
    var diff = Math.round(oldNum - newNum);
    if (!(diff > 0)) return null;
    return { oldTxt: String(r.price).trim(), newTxt: String(newNum), badge: "خصم " + diff + " ج.م" };
  }
  var tabs = $("#priceTabs"), list = $("#priceList");
  function renderPrices(cat) {
    if (!list) return;
    var rows = (S.prices || []).filter(function (r) { return r.cat === cat; });
    list.innerHTML = rows.map(function (r, i) {
      var off = offerInfo(r) || mappedOffer(r);
      return '<li class="prow" style="animation-delay:' + (i * 45) + 'ms">' +
        '<span class="prow__name">' + r.name +
          (off ? ' <span class="otag"><svg aria-hidden="true"><use href="#i-tag"/></svg>' + off.badge + "</span>" : "") +
        "</span>" +
        (r.note ? '<span class="prow__note">' + r.note + "</span>" : "") +
        (r.ask ? '<span class="prow__price prow__price--ask">على واتساب</span>'
               : off ? '<span class="prow__price prow__price--offer"><s class="prow__old">' + off.oldTxt + "</s> " + off.newTxt + " <small>ج.م</small></span>"
                     : '<span class="prow__price">' + r.price + " <small>ج.م</small></span>") +
        "</li>";
    }).join("");
  }

  /* ---------- offers (كل الخصومات مجمعة) ---------- */
  var offSec = $("#offers"), offList = $("#offerList");
  if (offSec && offList && S.prices) {
    var svcTitle = {};
    (S.services || []).forEach(function (s) { svcTitle[s.id] = s.title; });
    var orows = S.prices.map(function (r) { return { r: r, off: offerInfo(r) }; }).filter(function (x) { return x.off; });
    if (orows.length) {
      offList.innerHTML = orows.map(function (x, i) {
        var r = x.r, off = x.off;
        return '<li class="offer reveal" style="transition-delay:' + (i * 70) + 'ms">' +
          '<span class="offer__tag"><svg aria-hidden="true"><use href="#i-tag"/></svg>' + off.badge + "</span>" +
          '<h3 class="offer__name">' + r.name + "</h3>" +
          (svcTitle[r.cat] ? '<p class="offer__cat">قسم ' + svcTitle[r.cat] + "</p>" : "") +
          '<p class="offer__price"><s>' + off.oldTxt + " ج.م</s> <b>" + off.newTxt + " <small>ج.م</small></b></p>" +
          '<a class="btn btn--gold btn--sm offer__book" href="' + waLink(undefined, "السلام عليكم، عايزة أحجز عرض " + r.name + " (" + off.badge + ") في بيوتي سنتر إيمي فؤاد") + '" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg> احجزي العرض</a>' +
          "</li>";
      }).join("");
      offSec.hidden = false;
    }
  }
  if (tabs && S.services) {
    tabs.innerHTML = S.services.map(function (s, i) {
      return '<button class="tab" role="tab" type="button" data-cat="' + s.id + '" aria-selected="' + (i === 0) + '">' + s.title + "</button>";
    }).join("");
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest(".tab"); if (!b) return;
      $$(".tab", tabs).forEach(function (t) { t.setAttribute("aria-selected", String(t === b)); });
      renderPrices(b.dataset.cat);
    });
    renderPrices(S.services[0].id);
  }

  /* ---------- أعمالنا: خانات، كل خانة جواها صورها وفيديوهاتها ---------- */
  var gal = $("#gallery"), wf = $("#workFilters");
  function esc2(t) { return String(t == null ? "" : t).replace(/"/g, "&quot;"); }
  var tiles = (S.gallery || []).slice();
  var allVideos = (S.videos || []).slice();
  var tileIds = {};
  tiles.forEach(function (t) { if (t.id) tileIds[t.id] = true; });
  var looseVideos = allVideos.filter(function (v) { return !v.tile || !tileIds[v.tile]; });
  var catName = {};
  (S.services || []).forEach(function (s) { catName[s.id] = s.title; });
  /* جوه الخانة: مفيش اسم خدمة على الصور، بس ماركة المركز */
  var PHOTO_MARK = esc2(S.shortName || "إيمي فؤاد");

  /* ---------- الطبقات (فيديو / صورة / ألبوم): طبقة واحدة فوق بعض، وسهم الرجوع يقفلها ---------- */
  var vbox = $("#vbox"), vboxVideo = $("#vboxVideo"), vboxCap = $("#vboxCap");
  var lb = $("#lightbox");
  var sheet = $("#albumsheet"), sheetGrid = $("#albumGrid"), sheetTitle = $("#albumTitle");
  var histStack = [];
  function overlayOpen() {
    return (sheet && !sheet.hidden) || (lb && !lb.hidden) || (vbox && !vbox.hidden);
  }
  function syncLock() {
    var on = overlayOpen();
    document.documentElement.style.overflow = on ? "hidden" : "";
    document.body.style.overflow = on ? "hidden" : "";
  }
  function pushOverlay(kind) { histStack.push(kind); try { history.pushState({ salonOverlay: kind }, ""); } catch (e) {} }
  /* الإغلاق من زرار أو Esc: لو الطبقة ليها حالة في التاريخ نرجع خطوة، والـ popstate هو اللي يقفل */
  function closeOverlay(kind) {
    if (histStack.length && histStack[histStack.length - 1] === kind) { try { history.back(); return; } catch (e) {} }
    hideOverlay(kind);
  }
  function hideOverlay(kind) {
    if (kind === "video") {
      if (!vbox || vbox.hidden) return;
      vbox.hidden = true;
      try { vboxVideo.pause(); } catch (e) {}
      vboxVideo.removeAttribute("src");
      try { vboxVideo.load(); } catch (e) {}
    } else if (kind === "photo") {
      if (!lb || lb.hidden) return;
      lb.hidden = true;
      var li = $("img", lb); if (li) li.removeAttribute("src");
    } else if (kind === "album") {
      if (!sheet || sheet.hidden) return;
      sheet.hidden = true;
      sheetGrid.innerHTML = "";
      sheetTitle.textContent = "";
    }
    syncLock();
  }
  window.addEventListener("popstate", function () {
    var kind = histStack.pop();
    if (kind) hideOverlay(kind);
  });

  function openVideo(src, poster, cap) {
    if (!src || !vbox || !vboxVideo) return;
    vboxVideo.src = src;
    vboxVideo.poster = poster || "";
    if (vboxCap) vboxCap.textContent = cap || "";
    var wasOpen = !vbox.hidden;
    vbox.hidden = false;
    syncLock();
    if (!wasOpen) pushOverlay("video");
    try { var pr = vboxVideo.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
  }
  if (vbox) {
    vbox.addEventListener("click", function (e) {
      if (e.target === vbox || e.target.closest(".lightbox__close")) closeOverlay("video");
    });
  }
  /* ألبوم الخانة: شيت واحد بس، ومحتواه من الخانة اللي اتفتحت بس */
  function openAlbum(g) {
    if (!sheet || !g) return;
    var items = (g.more || []).filter(function (m) { return m && m.src; });
    if (!items.length) return;
    sheetTitle.textContent = g.cap || "";
    sheetGrid.innerHTML = items.map(function (m) {
      return '<figure class="gmini" data-src="' + esc2(m.src) + '" data-cap="' + esc2(m.cap || g.cap || "") + '" role="button" tabindex="0">' +
        '<img src="' + esc2(m.src) + '" alt="' + esc2(m.cap || g.cap || "") + '" loading="lazy"></figure>';
    }).join("");
    var wasOpen = !sheet.hidden;
    sheet.hidden = false;
    sheetGrid.scrollTop = 0;
    syncLock();
    if (!wasOpen) pushOverlay("album");
  }
  function openPhoto(src, cap) {
    if (!lb || !src) return;
    var li = $("img", lb), lc = $(".lightbox__cap", lb);
    li.src = src; li.alt = cap || PHOTO_MARK;
    if (lc) lc.textContent = cap || PHOTO_MARK;
    var wasOpen = !lb.hidden;
    lb.hidden = false;
    syncLock();
    if (!wasOpen) pushOverlay("photo");
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (lb && !lb.hidden) closeOverlay("photo");
    else if (sheet && !sheet.hidden) closeOverlay("album");
    else if (vbox && !vbox.hidden) closeOverlay("video");
  });

  function inCat(x, cat) { return !cat || cat === "all" ? true : x.cat === cat; }

  function renderWork(cat, first) {
    if (!gal) return;
    var flat = [], html = [], n = 0;
    tiles.filter(function (t) { return inCat(t, cat); }).forEach(function (t) {
      var inner = [];
      (t.more || []).forEach(function (m) { if (m && m.src) inner.push({ kind: "photo", d: m }); });
      allVideos.forEach(function (v) { if (v.tile === t.id && inCat(v, cat)) inner.push({ kind: "video", d: v }); });
      var cover = flat.length; flat.push(t);
      var delay = ' style="transition-delay:' + (n * 50) + 'ms"';
      if (t.soon && !inner.length) {
        html.push('<figure class="gtile gtile--soon reveal" aria-label="' + esc2(t.cap) + ' - الشغل جاي قريب"' + delay + '>' +
          '<span class="soon__ico" aria-hidden="true"><svg><use href="#i-lashes"/></svg></span>' +
          '<span class="soon__txt">الشغل جاي قريب</span>' +
          '<figcaption><span class="gtile__name">' + (t.cap || "") + "</span></figcaption></figure>");
        n++;
        return;
      }
      html.push('<figure class="gtile reveal' + (inner.length ? " has-more" : "") + '" data-i="' + cover + '"' +
        (inner.length ? ' data-album="' + n + '" role="button" aria-expanded="false" tabindex="0"' : "") + delay + '>' +
        '<img src="' + t.src + '" alt="' + esc2(t.cap) + '" loading="lazy"' + (t.pos ? ' style="object-position:' + t.pos + '"' : "") + '>' +
        (t.vcover ? '<span class="gplay" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg></span>' : "") +
        (inner.length ? '<span class="gcount">+' + inner.length + '</span>' : "") +
        '<figcaption><span class="gtile__name">' + (t.cap || "") + "</span></figcaption></figure>");
      /* مفيش ألبوم مدفون في الشبكة: الألبوم بيطلع شيت لوحده وقت الدوس على الخانة */
      n++;
    });
    gal.innerHTML = html.join("");
    gal._flat = flat;
    if (!first) {
      $$(".gtile", gal).forEach(function (t) {
        if (window.__salonIO) { window.__salonIO.observe(t); } else { t.classList.add("is-in"); }
      });
    }
  }

  if (gal && (tiles.length || looseVideos.length)) {
    var cats = [];
    (S.services || []).forEach(function (s) {
      var hasWork = tiles.some(function (t) { return t.cat === s.id && !t.soon; }) ||
        looseVideos.some(function (v) { return v.cat === s.id; }) ||
        allVideos.some(function (v) { return v.cat === s.id; });
      if (hasWork) cats.push(s.id);
    });
    if (wf && cats.length > 1) {
      wf.innerHTML = '<button class="wtab" type="button" role="tab" data-wcat="all" aria-selected="true">الكل</button>' +
        cats.map(function (c) {
          return '<button class="wtab" type="button" role="tab" data-wcat="' + c + '" aria-selected="false">' + (catName[c] || c) + "</button>";
        }).join("");
      wf.hidden = false;
      wf.addEventListener("click", function (e) {
        var b = e.target.closest(".wtab"); if (!b) return;
        $$(".wtab", wf).forEach(function (t) { t.setAttribute("aria-selected", String(t === b)); });
        renderWork(b.dataset.wcat);
      });
    }
    renderWork("all", true);
  }

  /* ---------- videos ---------- */
  var reels = $("#reels");
  if (reels && S.videos) {
    reels.innerHTML = S.videos.map(function (v) {
      return '<figure class="reel reveal">' +
        '<video class="reel__v" muted loop playsinline preload="none" poster="' + v.poster + '" src="' + v.src + '" aria-label="' + esc2(v.cap) + '"></video>' +
        '<span class="reel__play" aria-hidden="true"></span>' +
        '<figcaption>' + PHOTO_MARK + "</figcaption></figure>";
    }).join("");
    reels.addEventListener("click", function (e) {
      var fig = e.target.closest(".reel"); if (!fig) return;
      var vid = $(".reel__v", fig);
      if (vid.paused) { $$(".reel__v").forEach(function (o) { o.pause(); }); vid.play(); fig.classList.add("is-playing"); }
      else { vid.pause(); fig.classList.remove("is-playing"); }
    });
    if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio > 0.7) { en.target.play().catch(function () {}); }
          else { en.target.pause(); }
        });
      }, { threshold: [0, 0.7] });
      $$(".reel__v").forEach(function (v) { vio.observe(v); });
    }
  }

  /* ---------- خانات الأعمال: الدوس على خانة يفتح ألبومها، والدوس على صورة يفتحها لوحدها ---------- */
  if (gal) {
    gal.addEventListener("click", function (e) {
      var vt = e.target.closest(".gtile--video");
      if (vt) { openVideo(vt.dataset.vsrc, vt.dataset.vposter, PHOTO_MARK); return; }
      var t = e.target.closest(".gtile"); if (!t) return;
      if (t.dataset.album !== undefined || t.classList.contains("has-more")) {
        var g = (gal._flat || [])[+t.dataset.i]; if (g) openAlbum(g);
      }
    });
    gal.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var t = e.target.closest(".gtile--video, .has-more"); if (!t) return;
      e.preventDefault(); t.click();
    });
  }
  if (sheet) {
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet || e.target.closest("[data-album-close]")) { closeOverlay("album"); return; }
      var vm = e.target.closest(".gmini--video");
      if (vm) { openVideo(vm.dataset.vsrc, vm.dataset.vposter, PHOTO_MARK); return; }
      var mini = e.target.closest(".gmini");
      if (mini) openPhoto(mini.dataset.src, mini.dataset.cap);
    });
    sheet.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var mini = e.target.closest(".gmini"); if (!mini) return;
      e.preventDefault(); mini.click();
    });
  }
  if (lb) {
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest("[data-photo-close]")) closeOverlay("photo");
    });
  }

  /* ---------- booking buttons ---------- */
  var book = $("#bookActions");
  if (book && S.phones) {
    var html = '<a class="btn btn--gold" href="' + waLink() + '" target="_blank" rel="noopener">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg><span><b>احجزي على واتساب</b><small>أسرع طريقة، ورد فورًا</small></span></a>';
    html += S.phones.map(function (p) {
      return '<a class="btn btn--ghost" href="' + telLink(p.wa) + '">' +
        '<svg class="ico" aria-hidden="true"><use href="#i-phone"/></svg><span><b>اتصلي: <span class="num">' + p.label + "</span></b><small>كلمينا على طول</small></span></a>";
    }).join("");
    book.innerHTML = html;
  }

  /* ---------- contact / map ---------- */
  var addr = S.address || "";
  if ($("#addressText")) $("#addressText").textContent = addr;
  if ($("#footerAddr")) $("#footerAddr").textContent = addr;
  if ($("#mapLink")) $("#mapLink").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr);
  var mapF = $("#mapFrame");
  if (mapF) {
    var mapSrc = "https://maps.google.com/maps?q=" + encodeURIComponent(addr) + "&z=16&hl=ar&output=embed";
    var loadMap = function () { if (!mapF.src || mapF.src === "about:blank" || mapF.getAttribute("src") !== mapSrc) { mapF.src = mapSrc; } };
    if ("IntersectionObserver" in window) {
      var mio = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { loadMap(); mio.disconnect(); }
      }, { rootMargin: "500px 0px" });
      mio.observe(mapF);
    } else { loadMap(); }
  }
  var telBtn = $("[data-tel]");
  if (telBtn && S.phones) {
    telBtn.href = telLink(S.phones[0].wa);
    telBtn.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-phone"/></svg> <span class="num">' + S.phones[0].label + '</span>';
  }
  var fp = $("#footerPhones");
  if (fp && S.phones) {
    fp.innerHTML = S.phones.map(function (p) {
      return '<a href="' + telLink(p.wa) + '"><svg class="ico" aria-hidden="true" style="width:15px;height:15px"><use href="#i-phone"/></svg><span class="num">' + p.label + "</span></a>";
    }).join("");
  }
  /* ---------- social links ---------- */
  var SOCIAL_ICON = {
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.82A5.3 5.3 0 0 1 15.4 2h-3.1v13.1a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.78.12V9.5a5.8 5.8 0 0 0-.78-.05 5.7 5.7 0 1 0 5.7 5.7V8.9a8.3 8.3 0 0 0 4.6 1.4V7.2a5.3 5.3 0 0 1-3.4-1.38z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7h-2.5V12h2.5V9.8c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.75-1.6 1.5V12h2.7l-.43 2.9h-2.3v7A10 10 0 0 0 22 12z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.85.07 1.17.05 1.8.25 2.23.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.42.37 1.06.42 2.23.06 1.25.07 1.63.07 4.8s0 3.55-.07 4.8c-.05 1.17-.25 1.8-.42 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.17-1.06.37-2.23.42-1.25.06-1.63.07-4.85.07s-3.6 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.42a3.8 3.8 0 0 1-1.38-.9 3.8 3.8 0 0 1-.9-1.38c-.17-.42-.37-1.06-.42-2.23C2.2 15.55 2.2 15.17 2.2 12s0-3.55.07-4.8c.05-1.17.25-1.8.42-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.17 1.06-.37 2.23-.42C8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.14 0-3.5 0-4.74.07-1.14.05-1.76.24-2.17.4-.55.21-.94.47-1.35.88-.4.4-.66.8-.87 1.35-.16.41-.35 1.03-.4 2.17C2.4 10.1 2.4 10.46 2.4 12s0 1.9.07 3.13c.05 1.14.24 1.76.4 2.17.21.55.47.94.88 1.35.4.4.8.66 1.35.87.41.16 1.03.35 2.17.4 1.24.07 1.6.07 4.74.07s3.5 0 4.74-.07c1.14-.05 1.76-.24 2.17-.4.55-.21.94-.47 1.35-.88.4-.4.66-.8.87-1.35.16-.41.35-1.03.4-2.17.07-1.24.07-1.6.07-3.13s0-1.9-.07-3.13c-.05-1.14-.24-1.76-.4-2.17a3.6 3.6 0 0 0-.88-1.35 3.6 3.6 0 0 0-1.35-.87c-.41-.16-1.03-.35-2.17-.4C15.5 4 15.14 4 12 4zm0 3.06a4.94 4.94 0 1 1 0 9.88 4.94 4.94 0 0 1 0-9.88zm0 8.14a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm6.3-8.34a1.15 1.15 0 1 1-2.3 0 1.15 1.15 0 0 1 2.3 0z"/></svg>'
  };
  var fs = $("#footerSocial");
  if (fs && S.social) {
    fs.innerHTML = S.social.filter(function (x) { return x && x.url; }).map(function (x) {
      var ic = SOCIAL_ICON[x.icon] || SOCIAL_ICON.instagram;
      return '<a href="' + x.url + '" target="_blank" rel="noopener me" aria-label="' + x.name + '">' + ic + '<span>' + x.name + "</span></a>";
    }).join("");
  }

  var he = $("#heroExp");
  if (he && S.experience) he.textContent = S.experience;

  var hoursLine = S.hours ? (S.hours + (S.closed ? " — " + S.closed : "")) : "";
  [["#heroHours", "#heroHoursText"], ["#bookHours", "#bookHoursText"], ["#footerHours", "#footerHours"]].forEach(function (pair) {
    var box = $(pair[0]), target = $(pair[1]);
    if (!box || !target) return;
    if (hoursLine) { target.textContent = hoursLine; box.hidden = false; } else { box.hidden = true; }
  });

  if ($("#year")) $("#year").textContent = new Date().getFullYear();

  /* ---------- حركة: شريط تقدم، هيدر لازق، وعناوين بتظهر ---------- */
  $$(".h2").forEach(function (h) { h.classList.add("reveal"); });
  var progEl = $(".progress"), barEl = $(".topbar");
  function onScroll() {
    var st = window.pageYOffset || document.documentElement.scrollTop || 0;
    var full = document.documentElement.scrollHeight - window.innerHeight;
    if (progEl) progEl.style.width = (full > 0 ? Math.min(100, (st / full) * 100) : 0) + "%";
    if (barEl) barEl.classList.toggle("is-stuck", st > 24);
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    window.__salonIO = io;
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- tabbar active state ---------- */
  var items = $$(".tabbar__item");
  var sections = items.map(function (a) { return document.getElementById(a.dataset.target); });
  if ("IntersectionObserver" in window && items.length) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var idx = sections.indexOf(e.target);
        if (idx < 0) return;
        items.forEach(function (a, i) { a.classList.toggle("is-active", i === idx); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { if (s) so.observe(s); });
  }

  /* ---------- install as app ---------- */
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    var b = document.getElementById("installBtn");
    if (b) b.hidden = false;
  });
  var ib = document.getElementById("installBtn");
  if (ib) ib.addEventListener("click", function () {
    if (!deferred) return; deferred.prompt(); deferred = null; ib.hidden = true;
  });

  /* ---------- one button: Android downloads the APK, iPhone adds the site to the home screen ---------- */
  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var getApp = document.getElementById("getApp");
  var iosSheet = document.getElementById("iosSheet");
  function openIosSheet() {
    if (!iosSheet) { return; }
    iosSheet.hidden = false;
    document.documentElement.classList.add("sheet-open");
    var first = iosSheet.querySelector(".sheet__x");
    if (first) { first.focus(); }
  }
  function closeIosSheet() {
    if (!iosSheet) { return; }
    iosSheet.hidden = true;
    document.documentElement.classList.remove("sheet-open");
    if (getApp) { getApp.focus(); }
  }
  if (isIOS && getApp) {
    getApp.removeAttribute("download");
    getApp.setAttribute("href", "#");
    getApp.addEventListener("click", function (e) { e.preventDefault(); openIosSheet(); });
  }
  if (iosSheet) {
    var inApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|Twitter|GSA\//.test(ua);
    var inAppRow = document.getElementById("inAppRow");
    if (inApp && inAppRow) { inAppRow.hidden = false; }
    var pointer = document.getElementById("sheetPointer");
    if (inApp && pointer) { pointer.hidden = true; }
    iosSheet.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-close]")) { closeIosSheet(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !iosSheet.hidden) { closeIosSheet(); }
    });
    if (/[?&]sheet=1/.test(location.search)) { openIosSheet(); }
  }

  /* ---------- share the app ---------- */
  var shareBtns = document.querySelectorAll(".js-share");
  var toastEl = document.getElementById("toast");
  var toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) { return; }
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }
  if (shareBtns.length) {
    Array.prototype.forEach.call(shareBtns, function (btn) { btn.addEventListener("click", function () {
      var url = "https://is.gd/amyfouadapp";
      var title = "بيوتي سنتر إيمي فؤاد";
      var text = "صالون إيمي فؤاد — احجزي من التطبيق";
      if (navigator.share) {
        try { navigator.share({ title: title, text: text, url: url }).catch(function () {}); } catch (e) {}
        return;
      }
      if (window.AndroidShare && typeof window.AndroidShare.share === "function") {
        try { window.AndroidShare.share(title, text, url); return; } catch (e) {}
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast("اتنسخ اللينك، ابعته لأي حد");
        }, function () {
          window.prompt("انسخي اللينك:", url);
        });
        return;
      }
      window.prompt("انسخي اللينك:", url);
    }); });
  }

  /* ---------- service worker (offline + installable) ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  }
  window.salonBoot = boot;
  if (!window.__salonLive) { boot(); }
})();
