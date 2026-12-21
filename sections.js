/* ==========================================================================
   Extra sections: ID verification, training, support, accessibility,
   labour exchange, startups
   ========================================================================== */
window.FA = window.FA || {};

/* ---------------- 1) Identity card verification page ---------------- */
window.FA.renderIdVerifyView = function () {
  var state = window.FA.store.getState();
  var v = window.FA.vfy;
  var store = window.FA.store;
  var isEn = state.lang === "en";
  var wo = state.workerOnboarding;
  var d = wo.draft;

  var steps = window.FA.spec.verification.worker;

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head">' +
      '<h1 class="page-title">' + (isEn ? "Identity confirmation by ID card" : "تأكيد الهوية عبر صورة البطاقة الشخصية") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "One-time upload of the national ID card at first registration, then a short face match. Every automated step is simulated and labelled here."
        : "رفع صورة بطاقة الرقم القومي مرة واحدة عند أول تسجيل، ثم مطابقة سريعة للوجه. كل خطوة آلية هنا محاكاة ومُعلَّم عليها.") + '</p>' +
    '</div>' +
    '<div class="grid-2" style="align-items:start;gap:20px;">' +
      '<div class="card">' +
        '<h2 class="card-title">' + (isEn ? "Upload & match" : "الرفع والمطابقة") + '</h2>' +
        '<div class="grid-2" style="gap:12px;">' +
          v.upload({ isEn: isEn, id: "iv-front", name: "idFront", value: d.idFront, label: isEn ? "ID card — front" : "البطاقة — الوجه", hint: isEn ? "All four corners visible" : "الأركان الأربعة ظاهرة", accept: "image/*" }) +
          v.upload({ isEn: isEn, id: "iv-back", name: "idBack", value: d.idBack, label: isEn ? "ID card — back" : "البطاقة — الظهر", hint: isEn ? "All four corners visible" : "الأركان الأربعة ظاهرة", accept: "image/*" }) +
        '</div>' +
        '<div class="grid-2" style="gap:12px;margin-top:12px;">' +
          v.upload({ isEn: isEn, id: "iv-selfie", name: "selfie", value: d.selfie, label: isEn ? "Selfie for face match" : "سيلفي لمطابقة الوجه", hint: isEn ? "No filters, good light" : "بدون فلاتر وإضاءة جيدة", accept: "image/*" }) +
          '<div class="form-group"><label class="form-label">' + (isEn ? "National ID number" : "الرقم القومي") + '</label>' +
            '<div class="form-control form-control-static ltr-input" style="direction:ltr;text-align:left;">' + (d.nationalId || (isEn ? "read from the card" : "بيتقرأ من صورة البطاقة")) + '</div>' +
            '<span class="form-hint">' + (isEn ? "It is read from the card photo in the registration page — not typed twice." : "بيتقرأ من صورة البطاقة في صفحة التسجيل — مش مكتوب تاني.") + '</span></div>' +
        '</div>' +
        '<div class="btn-row" style="margin-top:14px;">' +
          '<button type="button" class="btn btn-primary" data-action="run-id-check">' + (isEn ? "Run ID + face match" : "تشغيل التحقق من الهوية ومطابقة الوجه") + ' ' + v.simBadge(isEn) + '</button>' +
          (d.idChecked && d.liveness ? '<span class="badge badge-emerald">' + (isEn ? "Passed (simulated)" : "ناجح (محاكاة)") + '</span>' : '') +
        '</div>' +
        '<p class="muted-sm" style="margin-top:12px;">' + (isEn
          ? "Result here is a demo outcome only. The real platform calls an identity provider and a liveness service."
          : "النتيجة هنا نتيجة عرض تجريبي فقط. المنصة الحقيقية تستدعي مزود تحقق من الهوية وخدمة فحص حياة (Liveness).") + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<h2 class="card-title">' + (isEn ? "Verification checklist" : "قائمة التحقق") + '</h2>' +
        '<div class="verify-summary">' +
          steps.map(function (s) {
            var done =
              s.id === "w_name" ? !!d.nameAr :
              s.id === "w_otp" ? d.phoneVerified :
              s.id === "w_nid" ? !!(d.nationalId && d.idBack && d.idChecked) :
              s.id === "w_liveness" ? !!d.liveness :
              s.id === "w_age" ? !!d.birthDate :
              s.id === "w_gps" ? d.gpsCaptured :
              s.id === "w_military" ? !!d.military :
              !!d.skillTestPassed;
            return v.stepRow({ isEn: isEn, label: isEn ? s.en : s.ar, done: done, sim: s.method !== "manual", note: done ? "" : (isEn ? "Pending" : "متبقٍ") });
          }).join("") +
        '</div>' +
        '<div class="btn-row" style="margin-top:14px;">' +
          '<button type="button" class="btn btn-outline btn-sm" data-nav="worker">' + (isEn ? "Continue registration" : "استكمال التسجيل") + '</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="card" style="margin-top:20px;">' +
      '<h2 class="card-title">' + (isEn ? "What each side proves" : "ماذا يثبت كل طرف") + '</h2>' +
      v.comparisonTable(isEn) +
    '</div>' +
  '</div></section>';
};

/* ---------------- 2) Training & certificates ---------------- */
window.FA.renderTrainingView = function () {
  var state = window.FA.store.getState();
  var spec = window.FA.spec;
  var isEn = state.lang === "en";

  var cards = (spec.trainingPrograms || []).length ? "" : "";
  if (!(spec.trainingPrograms || []).length) {
    cards = '<div class="card" style="text-align:center;padding:34px 20px">' +
      '<h3 style="margin:0 0 6px">' + (isEn ? "No programs open yet" : "مفيش برامج مفتوحة دلوقتي") + '</h3>' +
      '<p style="margin:0;color:var(--text-secondary)">' +
      (isEn ? "When a program opens it appears here with its weeks, seats and certificate."
            : "أول ما يفتح برنامج، هيظهر هنا بعدد أسابيعه ومقاعده والشهادة اللي بتطلع منه.") + '</p></div>';
  }
  var R = window.FA.requests;
  var myTraining = R ? R.trainingCached() : [];
  var programCards = (spec.trainingPrograms || []).map(function (p) {
    var row = null;
    for (var i = 0; i < myTraining.length; i++) {
      if (myTraining[i] && String(myTraining[i].program_id) === String(p.id)) row = myTraining[i];
    }
    var st = row ? String(row.status || "pending") : "";
    var btn = !row
      ? '<button type="button" class="btn btn-primary btn-block" data-enroll="' + p.id + '">' + (isEn ? "Join program" : "التحق بالبرنامج") + '</button>'
      : st === "pending"
        ? '<div class="badge badge-amber">' + (isEn ? "Request pending review" : "الطلب في الانتظار") + '</div>'
        : st === "accepted"
          ? '<div class="badge badge-teal">' + (isEn ? "Accepted — we will call you" : "مقبول — هيتم التواصل معاك") + '</div>'
          : st === "done"
            ? '<div class="cert-stub"><span class="badge badge-emerald">' + (isEn ? "Program completed" : "خلصت البرنامج") + '</span></div>'
            : '<div class="badge badge-amber">' + (isEn ? "Request declined" : "الطلب مرفوض") + '</div>';
    return '<article class="card train-card">' +
      '<div class="train-head"><span class="badge badge-teal">' + (isEn ? p.levelEn : p.levelAr) + '</span>' +
        '<span class="muted-sm">' + p.weeks + (isEn ? " weeks" : " أسابيع") + ' • ' + p.seats + (isEn ? " seats" : " مقعداً") + '</span></div>' +
      '<h3 class="card-title">' + (isEn ? p.enTitle : p.arTitle) + '</h3>' +
      '<p class="muted-sm">' + (isEn ? p.enDesc : p.arDesc) + '</p>' +
      '<div class="train-cert">' + (isEn ? p.enCert : p.arCert) + '</div>' +
      btn +
    '</article>';
  }).join("");

  var statusAr = { pending: "في انتظار المراجعة", accepted: "مقبول", declined: "مرفوض", done: "خلصت" };
  var statusEn = { pending: "Pending review", accepted: "Accepted", declined: "Declined", done: "Completed" };
  var mine = myTraining.length
    ? '<div class="card"><h2 class="card-title">' + (isEn ? "My requests" : "طلباتي في التدريب") + '</h2><div class="apps-list">' +
      myTraining.map(function (e) {
        var st = String(e.status || "pending");
        return '<div class="app-row"><div><strong>' + (e.program_title || e.program_id) + '</strong>' +
          '<span class="muted-sm">' + String(e.created_at || "").slice(0, 10) + '</span></div>' +
          '<span class="badge ' + (st === "pending" ? "badge-amber" : st === "declined" ? "badge-amber" : "badge-emerald") + '">' +
          (isEn ? (statusEn[st] || st) : (statusAr[st] || st)) + '</span></div>';
      }).join("") + '</div></div>'
    : "";

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head"><h1 class="page-title">' + (isEn ? "Training & qualification" : "التدريب والتأهيل") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "Short practical programs for beginners, ending with a platform-verified certificate that appears on your profile."
        : "برامج عملية قصيرة للمبتدئين، تنتهي بشهادة موثقة من المنصة تظهر في ملفك وتزيد فرص ترشيحك.") + '</p></div>' +
    '<div class="grid-2 train-grid">' + cards + programCards + '</div>' + mine +
  '</div></section>';
};

/* ---------------- 3) Support & complaints ---------------- */
window.FA.renderSupportView = function () {
  var state = window.FA.store.getState();
  var spec = window.FA.spec;
  var isEn = state.lang === "en";

  var form =
    '<form id="support-form" class="card">' +
      '<h2 class="card-title">' + (isEn ? "Open a support ticket" : "فتح تذكرة دعم") + '</h2>' +
      '<p class="muted-sm">' + (isEn ? "Complaints about a factory or a job post are reviewed by the platform team." : "الشكاوى المتعلقة بمنشأة أو إعلان وظيفة تُراجع من فريق المنصة.") + '</p>' +
      '<div class="grid-2" style="gap:12px;">' +
        '<div class="form-group"><label class="form-label" for="sp-name">' + (isEn ? "Your name" : "الاسم") + ' <span class="req-mark">*</span></label>' +
          '<input id="sp-name" name="name" type="text" class="form-control" required /></div>' +
        '<div class="form-group"><label class="form-label" for="sp-phone">' + (isEn ? "Mobile" : "رقم الموبايل") + ' <span class="req-mark">*</span></label>' +
          '<input id="sp-phone" name="phone" type="tel" class="form-control" required placeholder="01xxxxxxxxx" /></div>' +
      '</div>' +
      '<div class="form-group" style="margin-top:12px;"><label class="form-label" for="sp-cat">' + (isEn ? "Category" : "نوع المشكلة") + ' <span class="req-mark">*</span></label>' +
        '<select id="sp-cat" name="category" class="form-control" required>' +
          spec.supportCategories.map(function (c) { return '<option value="' + c.id + '">' + (isEn ? c.en : c.ar) + '</option>'; }).join("") +
        '</select></div>' +
      '<div class="form-group" style="margin-top:12px;"><label class="form-label" for="sp-subject">' + (isEn ? "Subject" : "الموضوع") + ' <span class="req-mark">*</span></label>' +
        '<input id="sp-subject" name="subject" type="text" class="form-control" required /></div>' +
      '<div class="form-group" style="margin-top:12px;"><label class="form-label" for="sp-body">' + (isEn ? "Details" : "التفاصيل") + ' <span class="req-mark">*</span></label>' +
        '<textarea id="sp-body" name="body" rows="4" class="form-control" required></textarea></div>' +
      '<div class="btn-row" style="margin-top:14px;"><button type="submit" class="btn btn-primary">' + (isEn ? "Send ticket" : "إرسال التذكرة") + '</button>' +
        '<span class="muted-sm">' + (isEn ? "Goes to the platform team and you can follow it here." : "تتسجل في قاعدة المنصة وتتابعها من هنا.") + '</span></div>' +
    '</form>';

  var myTickets = window.FA.requests ? window.FA.requests.ticketsCached() : [];
  var list = myTickets.length
    ? '<div class="card"><h2 class="card-title">' + (isEn ? "My tickets" : "تذاكري") + '</h2><div class="apps-list">' +
      myTickets.map(function (t) {
        var cat = spec.supportCategories.find(function (c) { return c.id === t.category; });
        var st = String(t.status || "open");
        return '<div class="app-row"><div><strong>' + (t.subject || "") + '</strong>' +
          '<span class="muted-sm">' + String(t.created_at || "").slice(0, 10) + ' • ' + (cat ? (isEn ? cat.en : cat.ar) : (t.category || "")) + '</span>' +
          (t.reply ? '<span class="muted-sm">' + (isEn ? "Reply: " : "الرد: ") + t.reply + '</span>' : '') + '</div>' +
          '<div class="row-actions"><span class="badge ' + (st === "open" ? "badge-amber" : st === "closed" ? "badge-emerald" : "badge-teal") + '">' +
            (st === "open" ? (isEn ? "Open" : "مفتوحة") : st === "closed" ? (isEn ? "Closed" : "مقفولة") : (isEn ? "Answered" : "تم الرد")) + '</span>' +
          '</div></div>';
      }).join("") + '</div></div>'
    : '<div class="empty-state"><h3>' + (isEn ? "No tickets yet" : "لا توجد تذاكر بعد") + '</h3></div>';

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head"><h1 class="page-title">' + (isEn ? "Support & problem solving" : "الدعم الفني وحل المشكلات") + '</h1>' +
      '<p class="page-sub">' + (isEn ? "Report a problem, track its status, and get an answer from the platform team." : "أبلغ عن مشكلة وتابع حالتها حتى يتم الرد عليها من فريق المنصة.") + '</p></div>' +
    '<div class="grid-2" style="align-items:start;gap:20px;">' + form + list + '</div>' +
  '</div></section>';
};

/* ---------------- 4) Accessibility ---------------- */
window.FA.renderAccessibilityView = function () {
  var state = window.FA.store.getState();
  var spec = window.FA.spec;
  var isEn = state.lang === "en";
  var store = window.FA.store;

  var jobs = state.jobPosts.slice(0, 4).map(function (j) {
    return '<div class="app-row"><div><strong>' + store.getRoleLabel(j.roleId) + ' — ' + (isEn ? j.factoryEn : j.factoryAr) + '</strong>' +
      '<span class="muted-sm">' + store.getGovLabel(j.govId) + ' • ' + store.getShiftLabel(j.shiftId) + '</span></div>' +
      '<span class="badge badge-teal">' + (isEn ? "Adapted station" : "محطة معدلة") + '</span></div>';
  }).join("");

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head"><h1 class="page-title">' + (isEn ? "People with disabilities" : "ذوو الهمم والاحتياجات الخاصة") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "Suitable factory roles, an adapted file, and direct follow-up until hiring."
        : "وظائف صناعية مناسبة، وملف مخصص، ومتابعة مباشرة حتى التعيين.") + '</p></div>' +
    '<div class="grid-2" style="align-items:start;gap:20px;">' +
      '<div class="card"><h2 class="card-title">' + (isEn ? "Supported roles" : "الوظائف المناسبة") + '</h2>' +
        '<div class="verify-summary">' + spec.accessibilityRoles.map(function (r) {
          return '<div class="vstep"><span class="vstep-state">•</span><div class="vstep-body">' +
            '<div class="vstep-title">' + (isEn ? r.en : r.ar) + '</div>' +
            '<div class="vstep-note">' + (isEn ? r.enNeed : r.arNeed) + '</div></div></div>';
        }).join("") + '</div></div>' +
      '<div class="card"><h2 class="card-title">' + (isEn ? "Open posts with adapted stations" : "إعلانات بها محطات معدلة") + '</h2>' +
        '<div class="apps-list">' + jobs + '</div>' +
        '<div class="btn-row" style="margin-top:14px;">' +
          '<button type="button" class="btn btn-primary btn-sm" data-nav="worker">' + (isEn ? "Register your file" : "سجّل ملفك") + '</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-nav="support">' + (isEn ? "Ask the support team" : "تواصل مع الدعم") + '</button>' +
        '</div>' +
        '<p class="muted-sm" style="margin-top:12px;">' + (isEn
          ? "The file is followed up by a human coordinator until hiring is confirmed."
          : "يتابع منسق بشري الملف حتى تأكيد التعيين.") + '</p>' +
      '</div>' +
    '</div>' +
  '</div></section>';
};

/* ---------------- 5) Labour exchange ---------------- */
window.FA.renderExchangeView = function () {
  var state = window.FA.store.getState();
  var store = window.FA.store;
  var isEn = state.lang === "en";
  var data = window.FA.data;

  var realOffers = window.FA.requests ? window.FA.requests.publicCached() : [];
  var cards = realOffers.map(function (o) {
    return '<article class="card ex-card">' +
      '<div class="train-head"><span class="badge badge-teal">' + (o.role_text || store.getRoleLabel(o.role_id)) + '</span>' +
        '<span class="badge badge-emerald">' + (isEn ? "Approved by the platform" : "موافق عليه من المنصة") + '</span></div>' +
      '<h3 class="card-title">' + (o.facility_name || (isEn ? "Factory offer" : "عرض منشأة")) + '</h3>' +
      '<div class="ex-meta"><strong>' + (o.surplus || 0) + '</strong> ' + (isEn ? "available workers" : "موظف متاح") + ' • ' + store.getZoneLabel(o.zone_id) + '</div>' +
      (o.period ? '<p class="muted-sm">' + o.period + '</p>' : '') +
      (o.note ? '<p class="muted-sm">' + o.note + '</p>' : '') +
      '<button type="button" class="btn btn-outline btn-sm" data-exchange-request="' + o.id + '">' + (isEn ? "Request these workers" : "طلب هذه العمالة") + '</button>' +
    '</article>';
  }).join("") + state.exchangeListings.map(function (l) {
    return '<article class="card ex-card">' +
      '<div class="train-head"><span class="badge badge-teal">' + store.getRoleLabel(l.roleId) + '</span>' +
        (l.verified ? '<span class="badge badge-emerald">' + (isEn ? "Verified factory" : "منشأة موثق") + '</span>' : '<span class="badge badge-amber">' + (isEn ? "Pending check" : "قيد التحقق") + '</span>') + '</div>' +
      '<h3 class="card-title">' + (isEn ? l.factoryEn : l.factoryAr) + '</h3>' +
      '<div class="ex-meta"><strong>' + l.surplus + '</strong> ' + (isEn ? "available workers" : "موظف متاح") + ' • ' + store.getZoneLabel(l.zoneId) + '</div>' +
      '<p class="muted-sm">' + (isEn ? l.enPeriod : l.arPeriod) + '</p>' +
      '<p class="muted-sm">' + (isEn ? l.enNote : l.arNote) + '</p>' +
      '<button type="button" class="btn btn-outline btn-sm" data-exchange-request="' + l.id + '">' + (isEn ? "Request these workers" : "طلب هذه العمالة") + '</button>' +
    '</article>';
  }).join("");

  var form =
    '<form id="exchange-form" class="card">' +
      '<h2 class="card-title">' + (isEn ? "Offer surplus labour" : "عرض فائض عمالة") + '</h2>' +
      '<p class="muted-sm">' + (isEn ? "Only factories with a verified registry can publish a surplus listing." : "يُسمح بنشر عرض الفائض للمنشآت ذات السجل الموثق فقط.") + '</p>' +
      '<div class="form-group"><label class="form-label" for="ex-role">' + (isEn ? "Trade" : "التخصص") + ' <span class="req-mark">*</span></label>' +
        '<select id="ex-role" name="roleId" class="form-control" required>' +
          data.roles.concat(window.FA.spec.extraRoles).map(function (r) { return '<option value="' + r.id + '">' + (isEn ? r.en : r.ar) + '</option>'; }).join("") +
        '</select></div>' +
      '<div class="grid-2" style="gap:12px;margin-top:12px;">' +
        '<div class="form-group"><label class="form-label" for="ex-count">' + (isEn ? "Workers available" : "عدد الموظفين المتاحين") + ' <span class="req-mark">*</span></label>' +
          '<input id="ex-count" name="surplus" type="number" min="1" max="200" class="form-control" required /></div>' +
        '<div class="form-group"><label class="form-label" for="ex-zone">' + (isEn ? "Markaz" : "المركز") + ' <span class="req-mark">*</span></label>' +
          '<select id="ex-zone" name="zoneId" class="form-control" required>' +
            data.markaz.map(function (z) { return '<option value="' + z.id + '">' + (isEn ? z.en : z.ar) + '</option>'; }).join("") +
          '</select></div>' +
      '</div>' +
      '<div class="form-group" style="margin-top:12px;"><label class="form-label" for="ex-period">' + (isEn ? "Availability period" : "مدة الإتاحة") + ' <span class="req-mark">*</span></label>' +
        '<input id="ex-period" name="period" type="text" class="form-control" required placeholder="' + (isEn ? "e.g. 3 weeks" : "مثال: 3 أسابيع") + '" /></div>' +
      '<div class="form-group" style="margin-top:12px;"><label class="form-label" for="ex-note">' + (isEn ? "Note" : "ملاحظة") + '</label>' +
        '<textarea id="ex-note" name="note" rows="3" class="form-control"></textarea></div>' +
      '<div class="btn-row" style="margin-top:14px;"><button type="submit" class="btn btn-primary">' + (isEn ? "Publish listing" : "نشر العرض") + '</button></div>' +
    '</form>';

  var myOffers = window.FA.requests ? window.FA.requests.offersCached() : [];
  var offerStatusAr = { pending: "في انتظار موافقة المنصة", approved: "منشور في التبادل", rejected: "مرفوض" };
  var offerStatusEn = { pending: "Waiting for platform approval", approved: "Published in the exchange", rejected: "Rejected" };
  var reqs = myOffers.length
    ? '<div class="card" style="margin-top:18px;"><h2 class="card-title">' + (isEn ? "My offers" : "عروضي") + '</h2><div class="apps-list">' +
      myOffers.map(function (r) {
        var st = String(r.status || "pending");
        return '<div class="app-row"><div><strong>' + (r.role_text || store.getRoleLabel(r.role_id)) + ' — ' + store.getZoneLabel(r.zone_id) + '</strong>' +
          '<span class="muted-sm">' + String(r.created_at || "").slice(0, 10) + ' • ' + (r.surplus || 0) + (isEn ? " workers" : " موظف") + '</span></div>' +
          '<span class="badge ' + (st === "approved" ? "badge-emerald" : st === "rejected" ? "badge-amber" : "badge-teal") + '">' +
          (isEn ? (offerStatusEn[st] || st) : (offerStatusAr[st] || st)) + '</span></div>';
      }).join("") + '</div></div>'
    : "";

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head"><h1 class="page-title">' + (isEn ? "Labour exchange between plants" : "تبادل العمالة بين المنشآت والشركات") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "A plant with temporary surplus lends its workers to another plant instead of paying idle wages."
        : "المنشأة الذي لديه فائض مؤقت يعرض عمالته على منشأة آخر بدلاً من تحمل أجور بلا تشغيل.") + '</p></div>' +
    '<div class="grid-2" style="align-items:start;gap:20px;">' +
      '<div><div class="grid-2 ex-grid">' + cards + '</div>' + reqs + '</div>' +
      form +
    '</div>' +
  '</div></section>';
};

/* ---------------- 6) Startups ---------------- */
window.FA.renderStartupsView = function () {
  var state = window.FA.store.getState();
  var spec = window.FA.spec;
  var store = window.FA.store;
  var isEn = state.lang === "en";

  var cards = spec.startups.map(function (s) {
    return '<article class="card ex-card">' +
      '<div class="train-head"><span class="badge badge-navy">' + (isEn ? s.enTitle : s.arTitle) + '</span>' +
        (s.idVerified && s.locationVerified ? '<span class="badge badge-emerald">' + (isEn ? "Fully verified" : "موثق بالكامل") + '</span>' : '<span class="badge badge-amber">' + (isEn ? "Incomplete proof" : "إثبات ناقص") + '</span>') + '</div>' +
      '<div class="muted-sm">' + (isEn ? s.ownerEn : s.ownerAr) + ' • ' + store.getZoneLabel(s.zoneId) + '</div>' +
      '<p class="muted-sm" style="margin-top:8px;">' + (isEn ? s.enScope : s.arScope) + '</p>' +
      '<div class="meta-chips">' +
        '<span class="meta-chip">' + (s.idVerified ? "✓" : "✕") + ' ' + (isEn ? "ID proof" : "إثبات الهوية") + '</span>' +
        '<span class="meta-chip">' + (s.locationVerified ? "✓" : "✕") + ' ' + (isEn ? "Location proof" : "إثبات الموقع") + '</span>' +
        '<span class="meta-chip">' + s.openings + ' ' + (isEn ? "openings" : "فرصة عمل") + '</span>' +
      '</div>' +
    '</article>';
  }).join("");

  var form =
    '<form id="startup-form" class="card">' +
      '<h2 class="card-title">' + (isEn ? "Register a startup project" : "تسجيل مشروع ناشئ") + '</h2>' +
      '<p class="muted-sm">' + (isEn
        ? "A startup may post jobs only after proving the owner's identity and the actual location."
        : "لا يمكن للمشروع الناشئ نشر وظائف قبل إثبات هوية صاحب المشروع والموقع الفعلي.") + '</p>' +
      '<div class="grid-2" style="gap:12px;">' +
        '<div class="form-group"><label class="form-label" for="st-name">' + (isEn ? "Project name" : "اسم المشروع") + ' <span class="req-mark">*</span></label>' +
          '<input id="st-name" name="name" type="text" class="form-control" required /></div>' +
        '<div class="form-group"><label class="form-label" for="st-owner">' + (isEn ? "Owner name" : "اسم صاحب المشروع") + ' <span class="req-mark">*</span></label>' +
          '<input id="st-owner" name="owner" type="text" class="form-control" required /></div>' +
        '<div class="form-group"><label class="form-label" for="st-zone">' + (isEn ? "Markaz (Sohag)" : "المركز (سوهاج)") + ' <span class="req-mark">*</span></label>' +
          '<select id="st-zone" name="zoneId" class="form-control" required>' +
            window.FA.data.markaz.map(function (g) { return '<option value="' + g.id + '">' + (isEn ? g.en : g.ar) + '</option>'; }).join("") +
          '</select></div>' +
        '<div class="form-group"><label class="form-label" for="st-scope">' + (isEn ? "Activity & team size" : "النشاط وحجم الفريق") + ' <span class="req-mark">*</span></label>' +
          '<input id="st-scope" name="scope" type="text" class="form-control" required /></div>' +
      '</div>' +
      '<label class="check-row" style="margin-top:12px;"><input type="checkbox" name="idProof" /><span>' + (isEn ? "Owner identity proof attached (ID card)." : "مرفق إثبات هوية صاحب المشروع (بطاقة رقم قومي).") + '</span></label>' +
      '<label class="check-row"><input type="checkbox" name="locationProof" /><span>' + (isEn ? "Actual location proven (GPS pin / photos)." : "تم إثبات الموقع الفعلي (دبوس GPS / صور).") + '</span></label>' +
      '<div class="btn-row" style="margin-top:14px;"><button type="submit" class="btn btn-primary">' + (isEn ? "Submit for review" : "إرسال للمراجعة") + '</button>' +
        '<span class="muted-sm">' + window.FA.vfy.simBadge(isEn) + ' ' + (isEn ? "checks are simulated" : "الفحوص محاكاة") + '</span></div>' +
    '</form>';

  var apps = state.startupApplications.length
    ? '<div class="card" style="margin-top:18px;"><h2 class="card-title">' + (isEn ? "My submissions" : "طلباتي") + '</h2><div class="apps-list">' +
      state.startupApplications.map(function (s) {
        return '<div class="app-row"><div><strong>' + s.name + '</strong><span class="muted-sm">' + s.id + ' • ' + store.getZoneLabel(s.zoneId) + '</span></div>' +
          '<span class="badge ' + (s.status === "review" ? "badge-teal" : "badge-amber") + '">' +
          (s.status === "review" ? (isEn ? "Under review" : "قيد المراجعة") : (isEn ? "Proof incomplete" : "الإثبات ناقص")) + '</span></div>';
      }).join("") + '</div></div>'
    : "";

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head"><h1 class="page-title">' + (isEn ? "Startup projects (verified)" : "أصحاب المشاريع المبتدئة (الموثقة)") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "Small projects can hire through the platform, but only with a proven identity and a proven location."
        : "المشاريع الصغيرة تستطيع التوظيف عبر المنصة، لكن فقط بعد إثبات هوية صاحبها وموقعها الفعلي.") + '</p></div>' +
    '<div class="grid-2" style="align-items:start;gap:20px;">' +
      '<div><div class="grid-2 ex-grid">' + cards + '</div>' + apps + '</div>' +
      form +
    '</div>' +
  '</div></section>';
};
