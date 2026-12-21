/* ==========================================================================
   Landing page — plain-language entry point for the two audiences
   (factory owner / worker). Short, ordered, no jargon without explanation.
   The long explanation lives on its own pages: "trust" (what gets checked and
   what happens after the hire) and "about" (the full story, pricing, FAQ).
   ========================================================================== */
window.FA = window.FA || {};

/* Small shared helper: a numbered "how to register" list */
function faqItem(isEn, q, a) {
  return '<details class="faq-item"><summary>' + q + '</summary><p>' + a + '</p></details>';
}

/* Count the real numbers the build already holds, for the hero counters */
function faHomeNumbers(state) {
  /* one source of truth: the same function the numbers page reads */
  var n = window.FA.numbers ? window.FA.numbers(state) : null;
  if (n) return { jobs: n.jobs, workers: n.workers, zones: n.zones };
  return { jobs: (state.jobPosts || []).length, workers: (state.workers || []).length, zones: 0 };
}

/* الوظيفة الحقيقية: اللي منشأة نشرتها على المنصة، بتظهر هنا زي ما هي */
function faEsc(v) {
  var t = (v === undefined || v === null) ? "" : String(v);
  if (t === "undefined" || t === "null") t = "";
  return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
}

function faRealJobCard(j, isEn) {
  return '<article class="job-card job-card-simple" data-spot>' +
    '<div class="job-head">' +
      '<div><h3 class="job-title">' + faEsc(j.role_text) + '</h3>' +
      '<div class="job-factory">' + faEsc(j.facility_name) + '</div></div>' +
      '<span class="badge badge-emerald">' + (isEn ? "Live" : "منشورة") + '</span>' +
    '</div>' +
    '<div class="job-facts">' +
      '<div><span>' + (isEn ? "Pay" : "الأجر") + '</span><strong>' + Number(j.wage || 0).toLocaleString("en-US") +
        (isEn ? " EGP / month" : " ج.م / شهر") + '</strong></div>' +
      '<div><span>' + (isEn ? "Area" : "المنطقة") + '</span><strong>' + faEsc(j.zone_text || "—") + '</strong></div>' +
      '<div><span>' + (isEn ? "Openings" : "عدد المطلوب") + '</span><strong>' + (Number(j.workers_needed) || 1) + '</strong></div>' +
      '<div><span>' + (isEn ? "Hours" : "ساعات العمل") + '</span><strong>' + faEsc(j.hours || "—") + '</strong></div>' +
    '</div>' +
    (j.description ? '<p class="muted-sm" style="margin:0 0 10px;">' + faEsc(j.description) + '</p>' : "") +
    '<button type="button" class="btn btn-primary btn-block" data-nav="jobs">' + (isEn ? "See this job" : "شوف الوظيفة") + '</button>' +
  '</article>';
}

window.FA.renderLandingView = function () {
  var state = window.FA.store.getState();
  var store = window.FA.store;
  var isEn = state.lang === "en";
  var icons = window.FA.icons;
  var nums = faHomeNumbers(state);

  /* ---------------- 1. hero + role chooser ---------------- */
  var heroHtml =
    '<section class="hero-section hero-plain">' +
      '<div class="container hero-stack">' +
        '<h1 class="hero-title hero-title-plain">' +
          (isEn ? 'Your factory needs workers? Or work <span class="hl">near home</span>?'
                : 'منشأتك محتاجة موظفين؟ ولا بتدوّر على شغل <span class="hl">قريب منك</span>؟') +
        '</h1>' +
        (isEn ? "" : '<p class="hero-sub">المنشأة تنشر احتياجها، والموظف يسجّل ملفه مرة واحدة، والمنصة ترشّح الأنسب بالصنعة والخبرة والمسافة.</p>') +
        '<div class="role-grid role-grid-3" data-stagger>' +
          '<article class="role-card role-card-factory" data-spot data-action="start-factory">' +
            '<div class="role-head">' +
              '<span class="role-icon">' + icons.factory + '</span>' +
              '<div>' +
                '<h2>' + (isEn ? "I am an establishment" : "أنا منشأة") + '</h2>' +
                '<p>' + (isEn ? "Post the job, see the nearest people." : "انشر طلبك وشوف أقرب الناس ليه.") + '</p>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-lg btn-block" data-action="start-factory">' +
              (isEn ? "Register my establishment" : "سجّل منشأتك") +
            '</button>' +
          '</article>' +
          '<article class="role-card role-card-worker" data-spot data-nav="worker">' +
            '<div class="role-head">' +
              '<span class="role-icon">' + icons.userCheck + '</span>' +
              '<div>' +
                '<h2>' + (isEn ? "Looking for work" : "بدور على شغل") + '</h2>' +
                '<p>' + (isEn ? "Register your file once." : "سجّل ملفك مرة واحدة.") + '</p>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-amber btn-lg btn-block" data-nav="worker">' +
              (isEn ? "Register my file" : "سجّل ملفك") +
            '</button>' +
          '</article>' +
          '<article class="role-card role-card-problem" data-spot data-nav="problem">' +
            '<div class="role-head">' +
              '<span class="role-icon">' + icons.alert + '</span>' +
              '<div>' +
                '<h2>' + (isEn ? "A problem between an establishment and an employee" : "مشكلة بين منشأة وموظف") + '</h2>' +
                '<p>' + (isEn ? "Report it, and the platform acts." : "نبلّغ والمنصة تتصرف.") + '</p>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-outline btn-lg btn-block" data-nav="problem">' +
              (isEn ? "Open a report" : "افتح بلاغ") +
            '</button>' +
          '</article>' +
        '</div>' +
      '</div>' +
    '</section>';

  /* ---------------- the latest jobs, and nothing else ----------------
     الوظائف الحقيقية اللي منشآت نشرتها على المنصة بتيجي الأول (الأحدث فوق)،
     ولو لسه مفيش، بنعرض الأمثلة اللي في الموقع وهي معلّمة «مثال» بوضوح. */
  var realJobs = (window.FA.jobsReal && window.FA.jobsReal.cached()) || [];
  var samples = (window.FA.spec && window.FA.spec.jobPosts) || [];
  var shown = realJobs.slice(0, 4).map(function (j) { return { real: j }; });
  if (shown.length < 4) {
    samples.slice(0, 4 - shown.length).forEach(function (j) { shown.push({ sample: j }); });
  }
  var jobs = shown;
  var jobsHtml =
    '<section class="section" id="jobs-strip">' +
      '<div class="container">' +
        '<div class="split-head">' +
          '<div>' +
            '<h2 class="section-title">' + (isEn ? "Latest jobs" : "آخر الوظائف") + '</h2>' +
          '</div>' +
          '<button type="button" class="btn btn-outline btn-sm" data-nav="jobs">' + (isEn ? "All jobs" : "كل الوظائف") + '</button>' +
        '</div>' +
        (jobs.length ? "" : '<div class="card" style="text-align:center;padding:34px 20px">' +
          '<h3 style="margin:0 0 6px">' + (isEn ? "No jobs posted yet" : "مفيش وظائف منشورة لسه") + '</h3>' +
          '<p style="margin:0 0 14px;color:var(--text-secondary)">' +
          (isEn ? "When a facility posts a need it appears here, nearest first."
                : "أول ما منشأة تنشر احتياجها، الإعلان يظهر هنا والأقرب ليك الأول.") + '</p>' +
          '<button type="button" class="btn btn-primary" data-nav="worker">' +
          (isEn ? "Register your profile" : "سجّل ملفك") + '</button> ' +
          '<button type="button" class="btn btn-outline" data-nav="demo">' +
          (isEn ? "See a sample (demo data)" : "شوف مثال تجريبي (بيانات وهمية)") + '</button></div>') +
        '<div class="jobs-grid" data-stagger>' +
          jobs.map(function (item) {
            if (item.real) return faRealJobCard(item.real, isEn);
            var j = item.sample;
            return '<article class="job-card job-card-simple" data-spot>' +
              '<div class="job-head">' +
                '<div><h3 class="job-title">' + store.getRoleLabel(j.roleId) + '</h3>' +
                '<div class="job-factory">' + (isEn ? j.factoryEn : j.factoryAr) + '</div></div>' +
                '<span class="badge badge-amber">' + (isEn ? "Sample" : "مثال") + '</span>' +
              '</div>' +
              '<div class="job-facts">' +
                '<div><span>' + (isEn ? "Pay" : "الأجر") + '</span><strong>' + Number(j.salary).toLocaleString("en-US") +
                  (j.salaryType === "daily" ? (isEn ? " EGP / day" : " ج.م / يوم") : (isEn ? " EGP / month" : " ج.م / شهر")) + '</strong></div>' +
                '<div><span>' + (isEn ? "Shift" : "الوردية") + '</span><strong>' + store.getShiftLabel(j.shiftId) + '</strong></div>' +
                '<div><span>' + (isEn ? "Area" : "المنطقة") + '</span><strong>' + store.getZoneLabel(j.zoneId) + '</strong></div>' +
                '<div><span>' + (isEn ? "Openings" : "عدد المطلوب") + '</span><strong>' + j.count + '</strong></div>' +
              '</div>' +
              window.FA.whyJob(isEn, j) +
              '<button type="button" class="btn btn-primary btn-block" data-nav="jobs">' + (isEn ? "See this job" : "شوف الوظيفة") + '</button>' +
            '</article>';
          }).join("") +
        '</div>' +
      '</div>' +
    '</section>';

  return heroHtml + (window.FA.demoMatchHtml ? window.FA.demoMatchHtml(isEn) : "") + jobsHtml;
};

/* ==========================================================================
   "About the platform" — the long-form explanation, pricing and questions,
   kept out of the landing page so the first screen stays short.
   ========================================================================== */
window.FA.renderAboutView = function () {
  var state = window.FA.store.getState();
  var t = window.FA.t;
  var data = window.FA.data;
  var isEn = state.lang === "en";

  var activeStepObj = data.howItWorks.find(function (s) {
    return s.step === state.activeHowStep;
  }) || data.howItWorks[0];

  var intro =
    '<section class="section-sm">' +
      '<div class="container container-narrow">' +
        '<div class="page-head">' +
          '<h1 class="page-title">' + (isEn ? "About Forsatak Aqrab — the full explanation" : "عن فرصتك أقرب — الشرح الكامل") + '</h1>' +
          '<p class="page-sub">' + (isEn
            ? "The full explanation: the problem, the solution, pricing and the common questions."
            : 'الشرح الكامل: المشكلة، والحل، والسعر، والأسئلة الشائعة.') + '</p>' +
        '</div>' +
        '<div class="glossary">' +
          '<strong>' + (isEn ? "Words used on this page, in plain Arabic:" : "كلمات مستخدمة في الصفحة دي، ومعناها بالبسيط:") + '</strong>' +
          '<ul>' +
            '<li><span>B2B</span>' + (isEn ? "Business sells to business — here: factories pay, not workers." : "شركة بتتعامل مع شركات — هنا يعني المنشآت هي اللي بتدفع، مش الموظفين.") + '</li>' +
            '<li><span>' + (isEn ? "SME" : "SMEs (منشآت صغيرة ومتوسطة)") + '</span>' + (isEn ? "Small and medium factories." : "منشآت صغيرة أو متوسطة الحجم.") + '</li>' +
            '<li><span>' + (isEn ? "Matching" : "المطابقة") + '</span>' + (isEn ? "Ranking the workers who fit a request best, by skill, distance and shift." : "ترتيب الموظفين اللي يناسبوا الطلب، بالمهارة والمسافة والوردية.") + '</li>' +
            '<li><span>' + (isEn ? "Pipeline" : "مسار التوظيف") + '</span>' + (isEn ? "The steps from first contact to signing: contacted, interviewed, hired." : "مراحل من أول تواصل لحد التعيين: تواصلنا، قابلناه، اتعبّن.") + '</li>' +
            '<li><span>' + (isEn ? "BMC" : "نموذج العمل (BMC)") + '</span>' + (isEn ? "A one-page map of how the business makes money and what it costs." : "خريطة في صفحة واحدة بتوضح المشروع بيكسب منين ومصروفاته إيه.") + '</li>' +
          '</ul>' +
        '</div>' +
      '</div>' +
    '</section>';

  var problemSolutionHtml =
    '<section class="section">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + t("probEyebrow") + '</span>' +
          '<h2 class="section-title">' + t("probTitle") + '</h2>' +
          '<p class="section-subtitle">' + t("probSub") + '</p>' +
        '</div>' +
        '<div class="comparison-grid">' +
          '<div class="comparison-card problem">' +
            '<span class="badge badge-rose">' + (isEn ? "Before Forsatak Aqrab" : "التحدي الحالي") + '</span>' +
            '<h3 style="margin:12px 0 4px;font-size:1.3rem;">' + t("probBadTitle") + '</h3>' +
            '<ul class="comparison-list">' +
              data.comparison.problems.map(function (item) {
                return '<li><span class="icon-circle bad">✕</span><div><strong>' + (isEn ? item.enTitle : item.arTitle) +
                  '</strong><p style="margin:2px 0 0;color:var(--text-secondary);font-size:0.9rem;">' + (isEn ? item.enDesc : item.arDesc) + '</p></div></li>';
              }).join("") +
            '</ul>' +
          '</div>' +
          '<div class="comparison-card solution">' +
            '<span class="badge badge-emerald">' + (isEn ? "With Forsatak Aqrab" : "الحل الذكي") + '</span>' +
            '<h3 style="margin:12px 0 4px;font-size:1.3rem;">' + t("probGoodTitle") + '</h3>' +
            '<ul class="comparison-list">' +
              data.comparison.solutions.map(function (item) {
                return '<li><span class="icon-circle good">' + window.FA.icons.check + '</span><div><strong>' + (isEn ? item.enTitle : item.arTitle) +
                  '</strong><p style="margin:2px 0 0;color:var(--text-secondary);font-size:0.9rem;">' + (isEn ? item.enDesc : item.arDesc) + '</p></div></li>';
              }).join("") +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';

  var valuePropsHtml =
    '<section class="section section-muted">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + t("vpEyebrow") + '</span>' +
          '<h2 class="section-title">' + t("vpTitle") + '</h2>' +
          '<p class="section-subtitle">' + t("vpSub") + '</p>' +
        '</div>' +
        '<div class="grid-4">' +
          data.valueProps.map(function (vp) {
            return '<div class="card card-hover">' +
              '<div class="feature-icon-box ' + vp.color + '">' + window.FA.icons[vp.icon] + '</div>' +
              '<h3 style="font-size:1.12rem;margin-bottom:8px;">' + (isEn ? vp.enTitle : vp.arTitle) + '</h3>' +
              '<p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">' + (isEn ? vp.enDesc : vp.arDesc) + '</p>' +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>' +
    '</section>';

  var segmentsHtml =
    '<section class="section">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + t("segEyebrow") + '</span>' +
          '<h2 class="section-title">' + t("segTitle") + '</h2>' +
          '<p class="section-subtitle">' + t("segSub") + '</p>' +
        '</div>' +
        '<div class="grid-4">' +
          data.segments.map(function (seg) {
            return '<div class="card card-hover">' +
              '<span class="badge badge-teal" style="margin-bottom:12px;">' + (isEn ? seg.tagEn : seg.tagAr) + '</span>' +
              '<h3 style="font-size:1.08rem;margin-bottom:8px;">' + (isEn ? seg.enTitle : seg.arTitle) + '</h3>' +
              '<p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">' + (isEn ? seg.enDesc : seg.arDesc) + '</p>' +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>' +
    '</section>';

  var howItWorksHtml =
    '<section id="how-it-works" class="section section-muted">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + t("howEyebrow") + '</span>' +
          '<h2 class="section-title">' + t("howTitle") + '</h2>' +
          '<p class="section-subtitle">' + t("howSub") + '</p>' +
        '</div>' +
        '<div class="process-grid">' +
          data.howItWorks.map(function (item) {
            var isActive = item.step === state.activeHowStep;
            return '<button type="button" class="process-step ' + (isActive ? "active" : "") + '" data-how-step="' + item.step + '" style="text-align:start;">' +
              '<div class="step-number">' + item.step + '</div>' +
              '<h3 style="font-size:1rem;margin:0;color:var(--navy-900);">' + (isEn ? item.enTitle : item.arTitle) + '</h3>' +
              '<p style="font-size:0.86rem;color:var(--text-secondary);margin:0;">' + (isEn ? item.enDesc : item.arDesc) + '</p>' +
            '</button>';
          }).join("") +
        '</div>' +
        '<div class="process-detail-banner">' +
          '<div>' +
            '<span class="badge badge-teal" style="margin-bottom:6px;">' + (isEn ? "Activity #" : "النشاط الرئيسي رقم ") + activeStepObj.step + '</span>' +
            '<div style="font-weight:800;font-size:1.05rem;color:var(--navy-900);">' + (isEn ? activeStepObj.enOutput : activeStepObj.arOutput) + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-nav="factory">' +
            (isEn ? "Experience this workflow" : "جرّب هذا المسار في بوابة المنشآت") +
          '</button>' +
        '</div>' +
      '</div>' +
    '</section>';

  /* ---------------- pricing (moved here from the home page) ---------------- */
  var pricingHtml = window.FA.pricingSection(isEn);
  var verifyHtml =
    '<section class="section section-muted" id="verify-section">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + (isEn ? "Trust model" : "نموذج الثقة") + '</span>' +
          '<h2 class="section-title">' + (isEn ? "What each side has to prove" : "ماذا يثبت كل طرف قبل الترشيح؟") + '</h2>' +
          '<p class="section-subtitle">' + (isEn
            ? "Identity, location and practical credibility are checked on both sides before any match is shown."
            : "الهوية والموقع والمصداقية العملية تُفحص للطرفين قبل عرض أي ترشيح.") + '</p>' +
        '</div>' +
        window.FA.vfy.comparisonTable(isEn) +
        '<div class="btn-row" style="margin-top:18px;justify-content:center;">' +
          '<button type="button" class="btn btn-primary" data-nav="worker">' + (isEn ? "Worker verification flow" : "مسار تحقق الموظف") + '</button>' +
          '<button type="button" class="btn btn-outline" data-nav="factory">' + (isEn ? "Factory verification flow" : "مسار تحقق المنشأة") + '</button>' +
          '<button type="button" class="btn btn-outline" data-nav="trust">' + (isEn ? "How verification works" : "الثقة والتحقق") + '</button>' +
        '</div>' +
      '</div>' +
    '</section>';

  /* ---------------- FAQ (moved here from the home page) ---------------- */
  var faqHtml =
    '<section class="section" id="faq">' +
      '<div class="container container-narrow">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + (isEn ? "Questions people ask" : "أسئلة بتتكرر") + '</span>' +
          '<h2 class="section-title">' + (isEn ? "Answers in plain words" : "إجابات بالكلام البسيط") + '</h2>' +
        '</div>' +
        faqItem(isEn, isEn ? "Is registration really free?" : "التسجيل مجاني فعلاً؟",
          isEn ? "For the worker, yes: free registration, free applying, and no commission taken from the salary. For the factory there are paid packages, starting at 450 EGP for a single post."
               : "للموظف: التسجيل والتقديم مجانيين ومفيش عمولة على المرتب. للمنشأة: باقات مدفوعة تبدأ من ٤٥٠ جنيه للإعلان.") +
        faqItem(isEn, isEn ? "What papers do I need?" : "محتاج أوراق إيه؟",
          isEn ? "Worker: the national ID card (front and back). An experience certificate or a short work video helps you get picked faster. Factory: commercial registry, tax card and the factory address."
               : "الموظف: البطاقة (وش وضهر)، وشهادة خبرة أو فيديو قصير لو موجود. المنشأة: السجل التجاري والبطاقة الضريبية وعنوان المنشأة.") +
        faqItem(isEn, isEn ? "How do I know the other side is real?" : "إزاي أعرف إن الطرف التاني حقيقي؟",
          isEn ? "We check the factory's registry and address, and the worker's ID and phone number. Whoever finishes the checks gets a green “Verified” badge, and every post shows it. The detail is on the trust page."
               : "بنراجع سجل المنشأة وعنوانها، وهوية الموظف ورقم تليفونه. اللي يخلّص الفحص بياخد شارة «موثّق». والتفاصيل في صفحة الثقة.") +
        faqItem(isEn, isEn ? "I own a small workshop or a new project. Can I use it?" : "عندي ورشة صغيرة أو مشروع جديد، ينفع؟",
          isEn ? "Yes. There is a pay-per-post package for occasional hiring, and a separate section for new projects that are still getting their papers."
               : "أيوه. فيه باقة «دفع للإعلان» لو احتياجك مش دايم، وفيه قسم مخصص للمشاريع الناشئة اللي لسه بتجهّز أوراقها.") +
        faqItem(isEn, isEn ? "I am not good with phones. Is it hard?" : "أنا مش بعرف أستخدم الموبايل كويس. صعب؟",
          isEn ? "Every step is a button and a short answer; there is very little typing. If you get stuck, the support page takes your problem and the team answers you."
               : "كل خطوة أزرار وإجابات قصيرة. ولو وقفت، صفحة «الدعم» بتاخد مشكلتك والفريق بيرد عليك.") +
        faqItem(isEn, isEn ? "Where does my data go?" : "بياناتي بتروح فين؟",
          isEn ? "In this demo everything stays in your own browser and the “reset sample data” button clears it. On the real platform the data sits on the platform's server and is shown only to the factory you are matched with."
               : "في النسخة التجريبية كل حاجة بتتحفظ في المتصفح بتاعك، وزر «إعادة ضبط البيانات» بيمسحها. في المنصة الحقيقية البيانات على سيرفر المنصة.") +
      '</div>' +
    '</section>';

  return intro + problemSolutionHtml + valuePropsHtml + segmentsHtml + howItWorksHtml +
    pricingHtml + verifyHtml + faqHtml;
};

/* ==========================================================================
   Prices & plans — one section, used on its own page and inside "about".
   ========================================================================== */
window.FA.pricingSection = function (isEn) {
  var state = window.FA.store.getState();
  var data = window.FA.data;
  var bulkCount = Math.max(1, Math.min(500, Number(state.bulkWorkersCount) || 1));
  var unitRate = bulkCount >= 50 ? 150 : bulkCount >= 30 ? 170 : 190;
  var bulkTotal = (bulkCount * unitRate).toLocaleString("en-US");

  return '<section id="pricing-section" class="section">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + (isEn ? "Cost" : "التكلفة") + '</span>' +
          '<h2 class="section-title">' + (isEn ? "Simple and clear: the worker pays nothing" : "بسيطة وواضحة: الموظف مش بيدفع حاجة") + '</h2>' +
          '<p class="section-subtitle">' + (isEn
            ? "Registering, applying and getting hired are free for the worker. Only the factory pays."
            : 'التسجيل والتقديم والتعيين مجانيين للموظف. المنشأة بس هي اللي بتدفع.') + '</p>' +
        '</div>' +
        '<div class="free-workers-callout">' +
          '<div>' +
            '<strong style="font-size:1.05rem;color:var(--emerald-700);display:block;">' +
              (isEn ? "Worker: 0 EGP — always" : "للموظف: صفر جنيه — دايماً") + '</strong>' +
            '<span style="font-size:0.9rem;color:var(--navy-800);">' +
              (isEn ? "No registration fee and no commission on your salary." : "مفيش رسوم تسجيل، ولا عمولة على المرتب.") + '</span>' +
          '</div>' +
          '<button type="button" class="btn btn-navy btn-sm" data-nav="worker">' + (isEn ? "Register as a worker" : "سجّل كموظف") + '</button>' +
        '</div>' +
        '<h3 class="sub-head">' + (isEn ? "For the factory: pick the package that fits you" : "للمنشأة: اختار الباقة اللي على قدّك") + '</h3>' +
        '<div class="grid-4">' +
          data.pricingPlans.map(function (plan) {
            var features = isEn ? plan.featuresEn : plan.featuresAr;
            var priceText = plan.isBulk ? bulkTotal : plan.priceEgp;
            var periodText = plan.isBulk
              ? (isEn ? "EGP / " + bulkCount + " workers" : "ج.م / باقة " + bulkCount + " موظفاً")
              : (isEn ? plan.periodEn : plan.periodAr);
            return (
              '<div class="pricing-card ' + (plan.featured ? "featured" : "") + '">' +
                '<div>' +
                  '<span class="badge ' + (plan.featured ? "badge-teal" : "badge-navy") + '">' + (isEn ? plan.badgeEn : plan.badgeAr) + '</span>' +
                  '<h3 style="margin:12px 0 6px;font-size:1.12rem;">' + (isEn ? plan.enTitle : plan.arTitle) + '</h3>' +
                  '<p style="margin:0;font-size:0.86rem;color:var(--text-secondary);">' + (isEn ? plan.enDesc : plan.arDesc) + '</p>' +
                  '<div class="pricing-price">' + priceText + ' <span>' + periodText + '</span></div>' +
                  (plan.isBulk
                    ? '<div class="bulk-calculator">' +
                        '<label for="bulk-count" style="font-size:0.8rem;font-weight:700;display:block;margin-bottom:6px;">' +
                          (isEn ? "How many workers?" : "عايز كام موظف؟") + '</label>' +
                        '<div class="bulk-count-row">' +
                          '<input id="bulk-count" type="number" class="form-control" inputmode="numeric" min="1" max="500" step="1" value="' + bulkCount + '" />' +
                          '<span class="bulk-count-unit">' + (isEn ? "workers" : "موظف") + '</span>' +
                        '</div>' +
                        '<span class="form-hint">' + unitRate + (isEn ? " EGP per worker at this count." : " ج.م للموظف في العدد ده.") + '</span>' +
                      '</div>'
                    : '') +
                  '<ul class="pricing-list">' +
                    features.map(function (f) {
                      return '<li><span style="color:var(--emerald-600);margin-top:2px;">' + window.FA.icons.check + '</span><span>' + f + '</span></li>';
                    }).join('') +
                  '</ul>' +
                '</div>' +
                '<button type="button" class="btn ' + (plan.featured ? "btn-primary" : "btn-outline") + '" data-action="select-plan" data-plan-id="' + plan.id + '">' +
                  (isEn ? "Start with this plan" : "ابدأ بالباقة دي") +
                '</button>' +
              '</div>'
            );
          }).join("") +
        '</div>' +
      '</div>' +
    '</section>';
};

window.FA.renderPricingView = function () {
  var state = window.FA.store.getState();
  var isEn = state.lang === "en";
  return '<section class="section-sm">' +
    '<div class="container container-narrow">' +
      '<div class="page-head">' +
        '<span class="section-eyebrow">' + (isEn ? "Prices" : "الأسعار") + '</span>' +
        '<h1 class="page-title">' + (isEn ? "Prices & plans" : "الأسعار والباقات") + '</h1>' +
        '<p class="page-sub">' + (isEn
          ? "The worker pays nothing. The factory pays for what it needs."
          : 'الموظف مش بيدفع حاجة. المنشأة بتدفع على قد احتياجها.') + '</p>' +
      '</div>' +
    '</div>' +
  '</section>' + window.FA.pricingSection(isEn);
};
