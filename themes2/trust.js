/* ==========================================================================
   Trust & verification page — the long explanation that used to sit on the
   home page: what gets checked, the proof table, and what happens after the
   hire. Kept on its own page so the home screen stays short.
   ========================================================================== */
window.FA = window.FA || {};

window.FA.renderTrustView = function () {
  var state = window.FA.store.getState();
  var isEn = state.lang === "en";
  var icons = window.FA.icons;
  var v = window.FA.vfy;

  /* ---------------- page head ---------------- */
  var headHtml =
    '<section class="page-hero trust-hero">' +
      '<div class="hero-grid-pattern"></div>' +
      '<div class="hero-glow glow-a"></div>' +
      '<div class="hero-glow glow-b"></div>' +
      '<div class="container page-hero-inner">' +
        '<span class="section-eyebrow eyebrow-onDark">' + (isEn ? "Trust & verification" : "الثقة والتحقق") + '</span>' +
        '<h1 class="page-hero-title">' + (isEn
          ? "How we know the other side is real"
          : 'إزاي بنتأكد إن الطرف التاني حقيقي') + '</h1>' +
        '<p class="page-hero-sub">' + (isEn
          ? "What gets checked on the worker and the factory, and what happens after the hire."
          : 'إيه اللي بيتفحص في الموظف والمنشأة، وإيه اللي بيحصل بعد التعيين.') + '</p>' +
        '<div class="jump-chips">' +
          '<button type="button" class="jump-chip" data-jump="what-we-check">' + (isEn ? "What we check" : "إيه اللي بنفحصه") + '</button>' +
          '<button type="button" class="jump-chip" data-jump="proof-table">' + (isEn ? "Who proves what" : "مين بيثبت إيه") + '</button>' +
          '<button type="button" class="jump-chip" data-jump="after-hire">' + (isEn ? "After the hire" : "بعد التعيين") + '</button>' +
        '</div>' +
      '</div>' +
    '</section>';

  /* ---------------- 1. what we check ---------------- */
  var checks = isEn ? [
    { icon: "shield", title: "The worker's identity", text: "The ID card, front and back, and a recent photo. The number is registered once only." },
    { icon: "pin", title: "Where the worker lives", text: "His markaz, the distance the factory sees, and a map pin if he wants one." },
    { icon: "userCheck", title: "The worker's trade", text: "The trade, the years of experience and the last workplace — that feeds the ranking." },
    { icon: "factory", title: "The factory itself", text: "Commercial registry, tax card and the factory address. A request is not shown before that review." }
  ] : [
    { icon: "shield", title: "هوية الموظف", text: "البطاقة وش وضهر وصورة حديثة ليك. الرقم القومي بيتسجل مرة واحدة بس." },
    { icon: "pin", title: "الموظف ساكن فين", text: "المركز بتاعك، والمسافة للمنشأة، وخريطة لو حبيت." },
    { icon: "userCheck", title: "صنعة الموظف", text: "الصنعة وسنين الخبرة وآخر مكان شغلت فيه — وهي اللي بترتب المرشحين." },
    { icon: "factory", title: "المنشأة نفسه", text: "السجل التجاري والبطاقة الضريبية وعنوان المنشأة. الطلب مش بيظهر غير بعد المراجعة." }
  ];

  var checksHtml =
    '<section class="section" id="what-we-check">' +
      '<div class="container">' +
        '<div class="split-head">' +
          '<div>' +
            '<span class="section-eyebrow">' + (isEn ? "Before any match" : "قبل أي ترشيح") + '</span>' +
            '<h2 class="section-title">' + (isEn ? "Four things we check" : "أربع حاجات بنتأكد منها") + '</h2>' +
            '<p class="section-subtitle">' + (isEn
              ? "Both sides go through the check before any match."
              : 'الطرفين بيعدّوا من الفحص قبل أي ترشيح.') + '</p>' +
          '</div>' +
          '<p class="head-note">' + (isEn
            ? "A green “Verified” badge means the check finished."
            : 'الشارة الخضراء معناها إن الفحص خلص.') + '</p>' +
        '</div>' +
        '<div class="chk-grid" data-stagger>' +
          checks.map(function (c, i) {
            return '<article class="chk-card" data-spot>' +
              '<span class="chk-num">' + ("0" + (i + 1)) + '</span>' +
              '<span class="chk-icon">' + (icons[c.icon] || icons.shield) + '</span>' +
              '<h3>' + c.title + '</h3>' +
              '<p>' + c.text + '</p>' +
            '</article>';
          }).join("") +
        '</div>' +
        '<p class="trust-note">' + (isEn
          ? "Automated checks here are simulated. The real platform calls an SMS provider and a national-ID service."
          : 'الفحوصات الآلية هنا محاكاة. المنصة الحقيقية بتستخدم مزود SMS وخدمة تحقق من الرقم القومي.') + '</p>' +
      '</div>' +
    '</section>';

  /* ---------------- 2. the proof table ---------------- */
  var sidePoints = isEn ? [
    "The badge means the check finished, not a guarantee from us.",
    "Every rating and report hangs off one named placement.",
    "Neither side reads the other's words — each sees that a report exists."
  ] : [
    "الشارة معناها إن الفحص خلص، مش ضمان مننا.",
    "كل تقييم وبلاغ مربوط بتعيين واحد بالاسم.",
    "محدش بيقرا كلام التاني — بس الكل بيعرف إن فيه بلاغ وموضوعه."
  ];

  var verifyHtml =
    '<section class="section section-muted" id="proof-table">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + (isEn ? "The proof model" : "نموذج الإثبات") + '</span>' +
          '<h2 class="section-title">' + (isEn ? "Who proves what, before the match" : "مين بيثبت إيه قبل الترشيح؟") + '</h2>' +
          '<p class="section-subtitle">' + (isEn
            ? "The same questions go to both sides. This table decides who gets the badge."
            : 'نفس الأسئلة للطرفين، والجدول ده بيحدد مين بياخد الشارة.') + '</p>' +
        '</div>' +
        '<div class="verify-split">' +
          '<div class="verify-table-col">' + v.comparisonTable(isEn) + '</div>' +
          '<aside class="verify-side" data-spot>' +
            '<h3>' + (isEn ? "What the badge actually means" : "الشارة معناها إيه بالظبط") + '</h3>' +
            '<ul class="tick-list">' +
              sidePoints.map(function (p) {
                return '<li><span class="tick">' + icons.check + '</span><span>' + p + '</span></li>';
              }).join("") +
            '</ul>' +
            '<div class="verify-side-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" data-nav="worker">' + (isEn ? "Worker verification" : "تحقق الموظف") + '</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-nav="factory">' + (isEn ? "Factory verification" : "تحقق المنشأة") + '</button>' +
              '<button type="button" class="link-btn" data-nav="idverify">' + (isEn ? "ID card step by step" : "توثيق البطاقة خطوة بخطوة") + '</button>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</div>' +
    '</section>';

  /* ---------------- 3. after the hire ---------------- */
  var afterCards = isEn ? [
    {
      icon: "factory",
      tag: "The factory side",
      title: "The factory rates the worker, and tells us",
      text: "Four marks after every placement: commitment, care, skill, attendance, plus a reason if something is wrong."
    },
    {
      icon: "userCheck",
      tag: "The worker side",
      title: "The worker rates the place, and tells us",
      text: "Four marks too: pay on time, safety, treatment, and whether the place kept the deal."
    },
    {
      icon: "shield",
      tag: "The platform",
      title: "We act, and both sides follow the status",
      text: "Four moves: a warning, a replacement request, suspending the account, or closing the complaint."
    }
  ] : [
    {
      icon: "factory",
      tag: "ناحية المنشأة",
      title: "المنشأة بتقيّم الموظف، وبتقولنا",
      text: "أربع علامات بعد كل تعيين: الالتزام، الاهتمام، المهارة، الحضور. ولو فيه مشكلة، بلاغ بسبب واضح."
    },
    {
      icon: "userCheck",
      tag: "ناحية الموظف",
      title: "الموظف بيقيّم المكان، وبيقولنا",
      text: "أربع علامات: المرتب في ميعاده، السلامة، المعاملة، والالتزام بالاتفاق."
    },
    {
      icon: "shield",
      tag: "المنصة",
      title: "إحنا بنتحرك، والطرفين بيتابعوا الحالة",
      text: "أربع إجراءات: تنبيه، استبدال، إيقاف، أو إغلاق الشكوى — والطرفين بيتابعوا الحالة."
    }
  ];

  var afterHtml =
    '<section class="section" id="after-hire">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + (isEn ? "After the hire" : "بعد التعيين") + '</span>' +
          '<h2 class="section-title">' + (isEn
            ? "Hiring is not the end of the story"
            : 'التعيين مش آخر الحكاية') + '</h2>' +
          '<p class="section-subtitle">' + (isEn
            ? "Each placement stays open after the hire, and we move when either side reports."
            : 'التعيين بيفضل مفتوح بعد التعيين، وإحنا بنتحرك لما حد يبلّغ.') + '</p>' +
        '</div>' +
        '<ol class="timeline" data-stagger>' +
          afterCards.map(function (c, i) {
            return '<li class="tl-item">' +
              '<span class="tl-dot">' + (icons[c.icon] || icons.shield) + '</span>' +
              '<div class="tl-card" data-spot>' +
                '<span class="tl-step">' + (isEn ? "Step " : "خطوة ") + (i + 1) + ' · ' + c.tag + '</span>' +
                '<h3>' + c.title + '</h3>' +
                '<p>' + c.text + '</p>' +
              '</div>' +
            '</li>';
          }).join("") +
        '</ol>' +
        '<p class="trust-note">\u{1F512} ' + (isEn
          ? "Each side sees that a report exists and what it is about. Neither reads the other's words."
          : 'كل طرف بيعرف إن فيه بلاغ وموضوعه، ومحدش بيقرا كلام التاني.') + '</p>' +
        '<div class="btn-row btn-row-center">' +
          '<button type="button" class="btn btn-primary" data-action="go-factory-followup">' + (isEn ? "Try it in the factory portal" : "جرّبها في بوابة المنشأة") + '</button>' +
          '<button type="button" class="btn btn-outline" data-action="go-my-work">' + (isEn ? "See it as a worker" : "شوفها كموظف") + '</button>' +
        '</div>' +
      '</div>' +
    '</section>';

  /* ---------------- closing band ---------------- */
  var closeHtml =
    '<section class="section-sm trust-close">' +
      '<div class="container">' +
        '<div class="trust-close-inner">' +
          '<div>' +
            '<strong>' + (isEn ? "Ready when you are" : "لو خلصت قراية، ابدأ") + '</strong>' +
            '<span>' + (isEn
              ? "The worker form is four steps and the phone number comes last."
              : 'فورم الموظف أربع خطوات، ورقم التليفون آخر خطوة.') + '</span>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-amber" data-nav="worker">' + (isEn ? "Register as a worker" : "سجّل كموظف") + '</button>' +
            '<button type="button" class="btn btn-primary" data-nav="factory">' + (isEn ? "Register a factory" : "سجّل منشأتك") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';

  /* From the field — two short lines, the same interviews */
  var fieldStoryHtml =
    '<section class="section section-muted" id="field-story">' +
      '<div class="container container-narrow">' +
        '<div class="story-card" data-spot>' +
          '<span class="story-eyebrow">' + (isEn ? "From the field" : "من الميدان") + '</span>' +
          '<h2 class="story-title">' + (isEn ? "What owners of places in Sohag told us" : "اللي أصحاب أماكن في سوهاج قالوهولنا") + '</h2>' +
          '<p class="story-lead">' + (isEn
            ? "We asked owners of restaurants, shops and a clinic one thing: how do you actually hire?"
            : 'سألنا أصحاب مطاعم ومحلات وعيادة في سوهاج سؤال واحد: بتوظّفوا إزاي فعلاً؟') + '</p>' +
          '<p class="story-body">' + (isEn
            ? "The same answer everywhere: a name from a friend, or a Facebook post. Nobody opens a job site, and when someone leaves without warning the search starts from zero."
            : 'الإجابة واحدة في كل مكان: اسم من صاحب أو بوست على فيسبوك. مفيش حد بيفتح موقع وظائف، ولما حد بيسيب الشغل البحث بيرجع من الأول.') + '</p>' +
          '<p class="story-note">' + (isEn
            ? "The team's own interviews with owners of places in Sohag, not factory data and not a statistic. Names stay out of it."
            : 'دي مقابلات الفريق نفسه مع أصحاب أماكن في سوهاج، مش بيانات منشآت ومش إحصائية. والأسماء مش منشورة.') + '</p>' +
        '</div>' +
      '</div>' +
    '</section>';

  return headHtml + window.FA.oneHireSection(isEn) + checksHtml + verifyHtml + afterHtml + fieldStoryHtml + closeHtml;
};
