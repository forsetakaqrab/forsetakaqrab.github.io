/* عرض تجريبي حي: «جرّب المطابقة بنفسك» — بيانات تجريبية 100%، مفيش أشخاص حقيقيين */
(function () {
  window.FA = window.FA || {};
  var PLACES = { "سوهاج": [26.556, 31.695], "أخميم": [26.565, 31.747], "ساقلتة": [26.62, 31.6], "المراغة": [26.694, 31.595],
    "طهطا": [26.769, 31.502], "جهينة": [26.74, 31.74], "جرجا": [26.337, 31.892], "طما": [26.911, 31.41] };
  var TRADES = ["لحام", "كهربائي", "ميكانيكي", "مشغل ماكينات", "نجار"];
  var WORKERS = [
    ["أحمد س.", "لحام", 6, "سوهاج", 1], ["محمود ع.", "لحام", 3, "أخميم", 1], ["إسلام ح.", "لحام", 9, "جرجا", 0], ["يوسف م.", "لحام", 2, "طهطا", 1],
    ["كريم ر.", "كهربائي", 5, "المراغة", 1], ["هاني ف.", "كهربائي", 8, "سوهاج", 0], ["سعيد ن.", "كهربائي", 1, "ساقلتة", 1], ["علي ك.", "كهربائي", 4, "جهينة", 1],
    ["مصطفى ج.", "ميكانيكي", 7, "طما", 1], ["بلال ط.", "ميكانيكي", 3, "أخميم", 1], ["رضا ص.", "ميكانيكي", 10, "سوهاج", 0],
    ["عمر ز.", "مشغل ماكينات", 4, "ساقلتة", 1], ["خالد ب.", "مشغل ماكينات", 2, "جرجا", 1], ["وليد ي.", "مشغل ماكينات", 6, "المراغة", 1],
    ["صلاح د.", "نجار", 5, "طهطا", 1], ["أيمن ل.", "نجار", 3, "سوهاج", 1], ["فتحي ه.", "نجار", 8, "جهينة", 0]
  ];
  function km(a, b) {
    var R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
  }
  function opts(arr, sel) { return arr.map(function (x) { return '<option' + (x === sel ? " selected" : "") + '>' + x + '</option>'; }).join(""); }
  function results(trade, place, minYears) {
    var list = WORKERS.filter(function (w) { return w[1] === trade && w[2] >= minYears; }).map(function (w) {
      var d = km(PLACES[place], PLACES[w[3]]);
      var score = 50 + Math.min(w[2], 8) / 8 * 20 + Math.max(0, 1 - d / 80) * 25 + (w[4] ? 5 : 0);
      return { n: w[0], y: w[2], v: w[3], d: d, now: w[4], s: Math.round(score) };
    }).sort(function (a, b) { return b.s - a.s; }).slice(0, 4);
    if (!list.length) return '<p class="dm-empty">مفيش مرشحين بالشروط دي في العرض التجريبي. جرّب تقلّل سنين الخبرة.</p>';
    return list.map(function (w, i) {
      return '<article class="dm-card" style="--i:' + i + '"><div class="dm-rank">' + (i + 1) + '</div>' +
        '<div class="dm-main"><strong>' + w.n + '</strong><span>' + w.v + ' · ' + (w.d === 0 ? "نفس المركز" : "على بعد ~" + w.d + " كم") + ' · خبرة ' + w.y + ' سنين' + '</span>' +
        '<div class="dm-bar"><i style="width:' + w.s + '%"></i></div></div>' +
        '<div class="dm-score"><b>' + w.s + '%</b>' + (w.now ? '<em>متاح فورًا</em>' : '<em class="off">متاح بعد أسبوعين</em>') + '</div></article>';
    }).join("");
  }
  window.FA.demoMatchHtml = function (isEn) {
    if (isEn) return "";
    return '<section class="section dm-section" id="demo-match"><div class="container">' +
      '<div class="section-header"><span class="section-eyebrow">جرّب بنفسك</span>' +
      '<h2 class="section-title">إزاي المنصة بترشّح الأنسب؟</h2>' +
      '<p class="section-subtitle">اختار صنعة ومركز المنشأة، وشوف الترتيب بيتغيّر حسب الخبرة والمسافة والتوفّر.</p></div>' +
      '<div class="dm-panel"><div class="dm-controls">' +
      '<label>الصنعة المطلوبة<select data-dm="trade">' + opts(TRADES, "لحام") + '</select></label>' +
      '<label>مركز المنشأة<select data-dm="place">' + opts(Object.keys(PLACES), "سوهاج") + '</select></label>' +
      '<label>أقل خبرة<select data-dm="years"><option value="0">مش فارقة</option><option value="3">٣ سنين+</option><option value="5">٥ سنين+</option></select></label></div>' +
      '<div id="dm-results" class="dm-results">' + results("لحام", "سوهاج", 0) + '</div>' +
      '<p class="dm-note">⚠️ عرض تجريبي ببيانات وهمية (أسماء ومراكز تقريبية) — مش أشخاص حقيقيين. الدرجة = الصنعة + الخبرة + القرب + التوفّر.</p>' +
      '<div class="dm-cta"><button type="button" class="btn btn-primary btn-lg" data-action="start-factory">سجّل منشأتك وشوف المرشحين الحقيقيين</button></div></div></div></section>';
  };
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.getAttribute || !t.getAttribute("data-dm")) return;
    var q = function (k) { return document.querySelector('[data-dm="' + k + '"]').value; };
    document.getElementById("dm-results").innerHTML = results(q("trade"), q("place"), +q("years"));
  });
})();
