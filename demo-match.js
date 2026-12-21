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
      '<div class="dm-years-wrap"><span class="dm-years-label">أقل خبرة</span>' +
        '<div class="dm-years">' +
          [1, 3, 5, 6].map(function (v) {
            var label = (window.FA.expYearsLabel ? window.FA.expYearsLabel(v, 0, false) : String(v));
            return '<button type="button" class="dm-yr' + (v === 1 ? " is-on" : "") + '" data-dm-years="' + v + '" aria-pressed="' + (v === 1 ? "true" : "false") + '">' + label + '</button>';
          }).join("") +
        '</div></div></div>' +
      '<div id="dm-results" class="dm-results">' + results("لحام", "سوهاج", 1) + '</div>' +
      '<p class="dm-note">⚠️ عرض تجريبي ببيانات وهمية (أسماء ومراكز تقريبية) — مش أشخاص حقيقيين. الدرجة = الصنعة + الخبرة + القرب + التوفّر.</p>' +
      '<div class="dm-cta"><button type="button" class="btn btn-primary btn-lg" data-action="start-factory">سجّل منشأتك وشوف المرشحين الحقيقيين</button></div></div></div></section>';
  };
  function currentYears() {
    var on = document.querySelector(".dm-yr.is-on");
    return on ? Number(on.getAttribute("data-dm-years")) || 1 : 1;
  }
  function redraw() {
    var trade = document.querySelector('[data-dm="trade"]');
    var place = document.querySelector('[data-dm="place"]');
    var box = document.getElementById("dm-results");
    if (!trade || !place || !box) return;
    box.innerHTML = results(trade.value, place.value, currentYears());
  }
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.getAttribute || !t.getAttribute("data-dm")) return;
    redraw();
  });
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-dm-years]") : null;
    if (!b) return;
    e.preventDefault();
    var all = document.querySelectorAll("[data-dm-years]");
    for (var i = 0; i < all.length; i++) {
      var on = all[i] === b;
      all[i].classList.toggle("is-on", on);
      all[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
    redraw();
  }, true);
})();
