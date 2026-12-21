/* «اعرض على اللجنة» — قصة كاملة في ٤ خطوات، من غير ما اللجنة تدوّر في الموقع.
   كل اللي على الشاشة عرض توضيحي، ومفيش أي بيانات حقيقية. */
(function () {
  window.FA = window.FA || {};

  var TOTAL = 4;
  var step = 1;
  window.FA.juryStep = function () { return step; };

  function isEn() { return window.FA.store.getState().lang === "en"; }
  function go(n) {
    n = Math.max(1, Math.min(TOTAL, n));
    if (n === step) return;
    step = n;
    window.FA.store.setView("jury");
  }
  window.FA.juryGo = go;
  window.FA.juryNext = function () { go(step + 1); };
  window.FA.juryPrev = function () { go(step - 1); };
  window.FA.juryExit = function () { step = 1; window.FA.store.setView("landing"); };

  /* ---------------- the four screens ---------------- */
  function screenWorker(en) {
    var rows = en
      ? [["Name", "Ahmed Mahmoud"], ["Age", "23 years"], ["Trade", "Welder"], ["Markaz", "Akhmim"],
         ["Experience", "6 years"], ["ID and photos", "Uploaded"], ["Mobile", "Confirmed"]]
      : [["الاسم", "أحمد محمود"], ["السن", "٢٣ سنة"], ["الصنعة", "لحام"], ["المركز", "أخميم"],
         ["الخبرة", "٦ سنين"], ["البطاقة والصور", "مرفوعة"], ["الموبايل", "متأكد"]];
    return '<div class="jury-file">' +
      '<div class="jury-file-head">' +
        '<span class="jury-avatar">أ</span>' +
        '<div>' +
          '<strong>' + (en ? "Ahmed Mahmoud" : "أحمد محمود") + '</strong>' +
          '<span>' + (en ? "Welder · Akhmim · 23 years" : "لحام · أخميم · ٢٣ سنة") + '</span>' +
        '</div>' +
        '<span class="jury-done">' + (en ? "File complete" : "الملف اكتمل") + '</span>' +
      '</div>' +
      '<div class="jury-rows">' +
        rows.map(function (r) {
          return '<div class="jury-row"><span>' + r[0] + '</span><b>' + r[1] + '</b>' +
            '<i class="jury-tick">✓</i></div>';
        }).join("") +
      '</div>' +
    '</div>';
  }

  function screenMatch(en) {
    return '<div class="jury-match">' +
      '<div class="jury-score-ring"><b>95%</b><span>' + (en ? "match" : "تطابق") + '</span></div>' +
      '<div class="jury-match-body">' +
        '<strong>' + (en ? "A factory in Akhmim" : "مصنع في أخميم") + '</strong>' +
        '<span class="jury-pill">' + (en ? "Available now" : "متاح فورًا") + '</span>' +
        '<ul class="jury-list">' +
          '<li>' + (en ? "Trade: welding — exactly what the factory asked for" : "الصنعة: لحام — نفس اللي المنشأة طلبته") + '</li>' +
          '<li>' + (en ? "Distance: 3 km from his home" : "المسافة: ٣ كم من بيته") + '</li>' +
          '<li>' + (en ? "Experience: 6 years in the same trade" : "الخبرة: ٦ سنين في نفس الصنعة") + '</li>' +
        '</ul>' +
        '<div class="jury-why">' + (en ? "Why him: same markaz, ready now, and his trade is the closest on the list."
          : "ليه هو: نفس المركز، ومتاح على طول، وصنعته أقرب واحدة للطلب.") + '</div>' +
      '</div>' +
    '</div>';
  }

  function screenHire(en) {
    return '<div class="jury-hire">' +
      '<div class="jury-candidate">' +
        '<span class="jury-avatar">أ</span>' +
        '<div><strong>' + (en ? "Ahmed Mahmoud" : "أحمد محمود") + '</strong>' +
        '<span>' + (en ? "Welder · 6 years · 3 km" : "لحام · ٦ سنين · ٣ كم") + '</span></div>' +
        '<span class="jury-score-small">95%</span>' +
      '</div>' +
      '<div class="jury-hire-actions">' +
        '<button type="button" class="btn btn-primary" data-jury="noop">' + (en ? "Hire" : "وظّفه") + '</button>' +
        '<span class="jury-hired">' + (en ? "Hired today" : "تم التوظيف النهاردة") + '</span>' +
      '</div>' +
      '<div class="jury-note">' + (en ? "The facility sees the same file the worker filled, and presses one button."
        : "المنشأة بتشوف نفس الملف اللي العامل ملاه، وبتدوس زرار واحد.") + '</div>' +
    '</div>';
  }

  function screenFollow(en) {
    return '<div class="jury-follow">' +
      '<div class="jury-days">' +
        '<div class="jury-day"><b>28</b><span>' + (en ? "days attended" : "يوم حضور") + '</span></div>' +
        '<div class="jury-day"><b>4.5</b><span>' + (en ? "facility rating" : "تقييم المنشأة") + '</span></div>' +
        '<div class="jury-day"><b>30</b><span>' + (en ? "days followed up" : "يوم متابعة") + '</span></div>' +
      '</div>' +
      '<div class="jury-guarantee">' +
        '<strong>' + (en ? "The commitment guarantee" : "ضمان الالتزام") + '</strong>' +
        '<ol class="jury-steps-mini">' +
          '<li>' + (en ? "The facility reports that the worker did not show up." : "المنشأة بتقول إن العامل مش التزم.") + '</li>' +
          '<li>' + (en ? "The platform warns the worker the same day." : "المنصة بتحذّر العامل في نفس اليوم.") + '</li>' +
          '<li>' + (en ? "If it repeats, a replacement is sent within 72 hours." : "لو اتكرر، بيتبعت بديل خلال ٧٢ ساعة.") + '</li>' +
        '</ol>' +
      '</div>' +
    '</div>';
  }

  var TITLES = {
    ar: ["العامل بيسجّل ملفه", "المنصة بتلاقيله شغل", "المنشأة بتوظفه", "المتابعة بعد التوظيف"],
    en: ["The worker fills his file", "The platform finds him work", "The facility hires him", "Follow-up after hiring"]
  };

  window.FA.renderJuryView = function () {
    var en = isEn();
    var titles = en ? TITLES.en : TITLES.ar;
    var pct = Math.round((step / TOTAL) * 100);
    var body = step === 1 ? screenWorker(en) : step === 2 ? screenMatch(en) : step === 3 ? screenHire(en) : screenFollow(en);

    return '' +
      '<section class="section jury">' +
        '<div class="container jury-inner">' +
          '<div class="jury-bar">' +
            '<span class="jury-badge">' + (en ? "Demo — sample data" : "عرض توضيحي — بيانات وهمية") + '</span>' +
            '<span class="jury-count">' + (en ? step + " of " + TOTAL : step + " من " + TOTAL) + '</span>' +
            '<button type="button" class="jury-exit" data-jury="exit">' + (en ? "Exit" : "خروج") + '</button>' +
          '</div>' +
          '<div class="jury-progress"><span style="width:' + pct + '%"></span></div>' +
          '<h1 class="jury-title">' + titles[step - 1] + '</h1>' +
          '<div class="jury-card" id="jury-card">' + body + '</div>' +
          '<div class="jury-nav">' +
            (step > 1 ? '<button type="button" class="btn btn-outline" data-jury="prev">' + (en ? "Back" : "السابق") + '</button>' : '') +
            (step < TOTAL
              ? '<button type="button" class="btn btn-primary btn-lg" data-jury="next">' + (en ? "Next" : "التالي") + '</button>'
              : '<button type="button" class="btn btn-primary btn-lg" data-jury="exit">' + (en ? "Done — back to the site" : "خلصت — ارجع للموقع") + '</button>') +
          '</div>' +
          '<p class="jury-hint">' + (en ? "Swipe to move between the steps." : "اسحب يمين وشمال للتنقل بين الخطوات.") + '</p>' +
        '</div>' +
      '</section>';
  };

  /* ---------------- clicks, keys and swipes ---------------- */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-jury]") : null;
    if (!b) return;
    var a = b.getAttribute("data-jury");
    if (a === "next") { e.preventDefault(); window.FA.juryNext(); }
    else if (a === "prev") { e.preventDefault(); window.FA.juryPrev(); }
    else if (a === "exit") { e.preventDefault(); window.FA.juryExit(); }
  });

  document.addEventListener("keydown", function (e) {
    if (!window.FA.store || window.FA.store.getState().view !== "jury") return;
    if (e.key === "ArrowLeft") window.FA.juryNext();
    if (e.key === "ArrowRight") window.FA.juryPrev();
    if (e.key === "Escape") window.FA.juryExit();
  });

  var x0 = null, y0 = null;
  document.addEventListener("touchstart", function (e) {
    if (!window.FA.store || window.FA.store.getState().view !== "jury") return;
    if (!e.touches || !e.touches.length) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (x0 === null || !window.FA.store || window.FA.store.getState().view !== "jury") return;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) { x0 = null; return; }
    var dx = t.clientX - x0, dy = t.clientY - y0;
    x0 = null; y0 = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
    /* في صفحة عربية: السحب لليسار = اللي بعده */
    if (dx < 0) window.FA.juryNext(); else window.FA.juryPrev();
  }, { passive: true });
})();
