/* ============================================================
   بيانات الموقع — عدّل من هنا فقط
   كل حاجة في الصفحة بتتغير من الملف ده: الأرقام، العنوان،
   الخدمات، الأسعار، والصور.
   ============================================================ */

window.SALON = {

  name: "بيوتي سنتر إيمي فؤاد",
  shortName: "إيمي فؤاد",
  tagline: "شعر • وش • ميكب • أظافر • جسم • رموش",

  /* الأرقام: الرقم اللي بيتفتح على واتساب اكتبه في wa بالكود الدولي بدون + */
  phones: [
    { label: "01001958612", wa: "201001958612" },
    { label: "01012550742", wa: "201012550742" }
  ],

  address: "شارع المعرض 1، من شارع ناهيا العمومي، أمام سمايل للحلويات، بولاق الدكرور، الجيزة",

  /* سطر الخبرة اللي تحت الاسم في أول الصفحة */
  experience: "30 سنة خبرة في عالم التجميل",

  /* السوشيال ميديا: الاسم واللينك، وتقدري تزودي زي ما تحبي */
  social: [
    { name: "تيك توك", url: "https://www.tiktok.com/@beauty_salon_emy_fouad", icon: "tiktok" },
    { name: "فيسبوك", url: "https://www.facebook.com/share/1JmjU2qAiL/", icon: "facebook" }
  ],

  /* المواعيد: سيبها فاضية لو مش عايز تعرضها */
  hours: "من 1 الضهر لـ 11 بالليل",
  closed: "الاثنين أجازة",

  /* الرسالة اللي بتتكتب لوحدها لما العميلة تدوس على واتساب */
  waText: "السلام عليكم، عايزة أحجز ميعاد في بيوتي سنتر إيمي فؤاد",

  /* ---------------- الخدمات ---------------- */
  services: [
    {
      id: "hair",
      icon: "hair",
      title: "الشعر",
      blurb: "ليس وويفي، صبغات لون واحد أو لونين، بروتين وترميم.",
      items: ["ليس", "ويفي", "صبغات", "بروتين", "ترميم"],
      from: "من 150 ج.م"
    },
    {
      id: "face",
      icon: "face",
      title: "الوش",
      blurb: "وش وحواجب، تاتو حواجب، وتنظيف بشرة على مراحل.",
      items: ["وش وحواجب", "حواجب", "تاتو", "تنظيف بشرة"],
      from: "من 40 ج.م"
    },
    {
      id: "makeup",
      icon: "makeup",
      title: "الميكب",
      blurb: "ميكب سواريه وهاي سواريه، وباكدجات الخطوبة والفرح.",
      items: ["ميكب سواريه", "هاي سواريه", "باكدج الخطوبة", "باكدج الفرح"],
      from: "من 900 ج.م"
    },
    {
      id: "nails",
      icon: "nails",
      title: "الأظافر",
      blurb: "فيك نيلز عادي وجل، وباديكير إيد وقدام.",
      items: ["فيك نيلز", "فيك نيلز جل", "باديكير إيد", "باديكير قدم"],
      from: "من 80 ج.م"
    },
    {
      id: "body",
      icon: "body",
      title: "الجسم",
      blurb: "سويت فل بادي وواكس فل بادي.",
      items: ["سويت فل بادي", "واكس فل بادي"],
      from: "من 550 ج.م"
    },
    {
      id: "lashes",
      icon: "lashes",
      title: "الرموش",
      blurb: "رموش وان باي وان، طبيعية وثابتة.",
      items: ["رموش وان باي وان"],
      from: "من 200 ج.م"
    }
  ],

  /* ---------------- الأسعار ----------------
     cat: قسم من الأقسام (hair / face / makeup / nails / body / lashes)
     price: اكتب الرقم، وحط "من " قبله لو السعر بيبدأ من كده
     ask: true معناها السعر على واتساب بدل رقم
     offer: الخصم كرقم بس (مثال "50")، وسيبه فاضي لو مفيش خصم
     offerType: نوع الخصم — "egp" جنيه (الافتراضي) أو "pct" نسبة مئوية
     note: سطر صغير تحت اسم الخدمة (اختياري) */
  prices: [
    { cat: "hair", name: "ليس", price: "من 150" },
    { cat: "hair", name: "ويفي", price: "من 200" },
    { cat: "hair", name: "صبغة لون واحد", price: "من 600" },
    { cat: "hair", name: "صبغة لونين", price: "من 800" },
    { cat: "hair", name: "بروتين", price: "من 1800" },
    { cat: "hair", name: "ترميم حراري", price: "من 1200" },
    { cat: "hair", name: "ترميم بارد", price: "450" },

    { cat: "face", name: "وش وحواجب", price: "80" },
    { cat: "face", name: "حواجب", price: "50" },
    { cat: "face", name: "تاتو حواجب", price: "40" },
    { cat: "face", name: "تنظيف بشرة مرحلة أولى", price: "200" },
    { cat: "face", name: "تنظيف بشرة مرحلة تانية", price: "250" },
    { cat: "face", name: "تنظيف بشرة عميق", price: "350" },

    { cat: "makeup", name: "ميكب سواريه", price: "900" },
    { cat: "makeup", name: "هاي سواريه", price: "1200" },
    { cat: "makeup", name: "باكدج الخطوبة", price: "3000" },
    { cat: "makeup", name: "باكدج الفرح", price: "5000" },

    { cat: "nails", name: "فيك نيلز", price: "150" },
    { cat: "nails", name: "فيك نيلز جل", price: "220" },
    { cat: "nails", name: "باديكير إيد", price: "80" },
    { cat: "nails", name: "باديكير قدم", price: "150" },

    { cat: "body", name: "سويت فل بادي", price: "550" },
    { cat: "body", name: "واكس فل بادي", price: "650" },

    { cat: "lashes", name: "رموش وان باي وان", price: "من 200" }
  ],

  /* ---------------- العرض ----------------
     العرض بيظهر أول حاجة في الصفحة، فوق كل حاجة.
     name: اسم الخدمة زي ما تحبي تتكتب
     price: السعر، ولو بيبدأ من حاجة اكتبي "بيبدأ من 150"
     سيبيه فاضي (offers: []) لو مفيش عرض. */
  offerTitle: "عرض",
  offers: [
    { name: "وش وحواجب + تاتو + ماسك هديه", price: "100" },
    { name: "باديكير رجل", price: "100" },
    { name: "شعر", price: "بيبدأ من 150" },
    { name: "رموش وان باي وان", price: "150" },
    { name: "رموش قطعه", price: "100" }
  ],

  /* ---------------- صور الأعمال ----------------
     حطّ صورك في فولدر images واكتب اسمها هنا */
  /* cat: قسم الفيديو (nails / hair / makeup / face / body / lashes) */
  /* tile: الخانة اللي الفيديو جواها (id من gallery) — سيبه فاضي وبيبقى فيديو لوحده */
  /* tile: الخانة اللي الفيديو جواها (id من gallery) — سيبه فاضي وبيبقى فيديو لوحده */
  videos: [
    {"src": "video/v-pedicure-1.mp4", "poster": "video/p-pedicure-1.jpg", "cap": "باديكير أسود بجليتر دهبي", "cat": "nails"},
    {"src": "video/v-pedicure-2.mp4", "poster": "video/p-pedicure-2.jpg", "cap": "باديكير كحلي برسومات", "cat": "nails"},
    {"src": "video/v-nails.mp4", "poster": "video/p-nails.jpg", "cap": "أظافر فرنساوي", "cat": "nails"},
    {"src": "video/v-bride.mp4", "poster": "video/p-bride.jpg", "cap": "عروسة بيوم فرحها", "cat": "makeup"},
    {"src": "video/v-color.mp4", "poster": "video/p-color.jpg", "cap": "لون شعر أحمر", "cat": "hair"}
  ],


  /* cat: قسم الصورة (nails / hair / makeup / face / body / lashes) — سيبه فاضي وتبان في «الكل» بس */
  /* id: اسم الخانة (بيستخدمه الفيديو عشان يتحط جواها) — more: الصور اللي جوه الخانة */
  /* id: اسم الخانة (بيستخدمه الفيديو عشان يتحط جواها) — more: الصور اللي جوه الخانة */
  gallery: [
    {"id": "brides", "src": "images/cover-brides.jpg", "cap": "ميك اب العروسه", "cat": "makeup", "more": [{"src": "images/photo-11.jpg", "cap": "ميكب عروسة محجبة", "pos": "50% 26%"}, {"src": "images/photo-22.jpg", "cap": "ميكب عروسة", "pos": "50% 22%"}, {"src": "images/photo-32.jpg", "cap": "عروسة يوم فرحها", "pos": "50% 20%"}, {"src": "images/photo-23.jpg", "cap": "عروسة ويوم فرحها", "pos": "50% 25%"}, {"src": "images/photo-33.jpg", "cap": "ميكب عروسة", "pos": "50% 18%"}, {"src": "images/photo-34.jpg", "cap": "عروسة", "pos": "50% 22%"}, {"src": "images/photo-17.jpg", "cap": "ميكب عروسة", "pos": "50% 30%"}]},
    {"id": "nails", "src": "images/cover-nails.jpg", "cap": "اظافر", "cat": "nails", "more": [{"src": "images/photo-41.jpg", "cap": "مانيكير أحمر على بلاك إيمي فؤاد"}, {"src": "images/photo-25.jpg", "cap": "أظافر"}, {"src": "images/photo-13.jpg", "cap": "أظافر بتصميم"}, {"src": "images/photo-16.jpg", "cap": "بيوتي سنتر إيمي فؤاد"}, {"src": "images/photo-40.jpg", "cap": "أظافر", "pos": "50% 40%"}]},
    {"id": "hair", "src": "images/cover-hair.jpg", "cap": "شعر", "cat": "hair", "more": [{"src": "images/photo-24.jpg", "cap": "لون بني", "pos": "50% 22%"}, {"src": "images/photo-05.jpg", "cap": "كيرلي"}, {"src": "images/photo-36.jpg", "cap": "كيرلي", "pos": "50% 28%"}, {"src": "images/photo-19.jpg", "cap": "شعر"}]},
    {"id": "soiree", "src": "images/cover-soiree.jpg", "cap": "ميك اب سواريه", "cat": "makeup", "more": [{"src": "images/photo-35.jpg", "cap": "ميكب ملون", "pos": "50% 22%"}, {"src": "images/photo-12.jpg", "cap": "ميكب ناعم", "pos": "50% 28%"}, {"src": "images/photo-18.jpg", "cap": "ميكب سواريه"}]},
    {"id": "pedicure", "src": "images/cover-pedicure.jpg", "cap": "باديكير", "cat": "nails"},
    {"id": "lashes", "src": "images/cover-lashes.jpg", "cap": "رموش", "cat": "lashes"},
    {"id": "brows", "src": "images/cover-brows.jpg", "cap": "الحواجب", "cat": "makeup"},
  ]
};
