/* ==========================================================================
   Factory Portal / B2B Dashboard Component
   ========================================================================== */
window.FA = window.FA || {};

/* never let a missing field reach the screen as "undefined" */
function faSafeLabel(fn, id) {
  if (typeof fn !== "function") return "";
  var v;
  try { v = fn(id); } catch (e) { v = ""; }
  if (v === undefined || v === null) return "";
  v = String(v);
  if (v === "undefined" || v === "null" || v === "NaN") return "";
  return v;
}
function faSafeText(v) {
  if (v === undefined || v === null) return "";
  var s = String(v);
  if (s === "undefined" || s === "null" || s === "NaN") return "";
  return s;
}
window.FA.faSafeLabel = faSafeLabel;
window.FA.faSafeText = faSafeText;

window.FA.renderFactoryPortal = function () {
  var state = window.FA.store.getState();
  /* منشأة جديدة لسه مش مقبولة: تلات خطوات بس، وبعد القبول بتفتح الشاشة الكاملة */
  if (state.view === "factory" && window.FA.renderFactorySignup &&
      (state.factoryProfile || {}).status !== "approved") {
    return window.FA.renderFactorySignup(state, state.lang === "en");
  }
  var t = window.FA.t;
  var data = window.FA.data;
  var isEn = state.lang === "en";
  var store = window.FA.store;

  var activeReq = state.requests.find(function (r) {
    return r.id === state.selectedRequestId;
  }) || state.requests[0];

  // KPI calculations
  var activeReqCount = state.requests.filter(function (r) { return r.status !== "completed"; }).length;
  var verifiedWorkersCount = state.workers.filter(function (w) { return w.verified; }).length;
  var shortlistedOrInterview = state.workers.filter(function (w) {
    if (!w.pipelineByReq) return false;
    return Object.keys(w.pipelineByReq).some(function (reqId) {
      return ["contacted", "attended", "shortlisted", "interview"].indexOf(w.pipelineByReq[reqId]) !== -1;
    });
  }).length;
  var hiredWorkers = state.workers.filter(function (w) {
    if (!w.pipelineByReq) return false;
    return Object.keys(w.pipelineByReq).some(function (reqId) {
      return w.pipelineByReq[reqId] === "hired";
    });
  });
  var ratedWorkers = state.workers.filter(function (w) { return w.qualityRating; });
  var avgRating = ratedWorkers.length
    ? (ratedWorkers.reduce(function (sum, w) { return sum + w.qualityRating; }, 0) / ratedWorkers.length).toFixed(1)
    : "4.8";
  var fuCounts = store.followUpCounts();
  var myJobsOpen = window.FA.myJobsCount ? window.FA.myJobsCount(state) : 0;
  var fuUnrated = state.placements.filter(function (p) { return !p.factoryRating; }).length;

  var topbarHtml =
    '<div class="portal-topbar">' +
      '<div>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;">' +
          '<span class="badge badge-amber">' + (isEn ? state.factoryProfile.planEn : state.factoryProfile.planAr) + '</span>' +
          '<span style="font-size:0.84rem;color:#94a3b8;">' + store.getZoneLabel(state.factoryProfile.zoneId) + '</span>' +
        '</div>' +
        '<h1 style="margin:0 0 4px;font-size:clamp(1.3rem,2.4vw,1.75rem);">' +
          (isEn ? (state.factoryProfile.nameEn || "Your facility") : (state.factoryProfile.nameAr || "منشأتك")) +
        '</h1>' +
        '<p style="margin:0;font-size:0.9rem;color:#cbd5e1;">' +
          (isEn ? (state.factoryProfile.hrLeadEn || "Fill in your facility details to start") : (state.factoryProfile.hrLeadAr || "كمّل بيانات منشأتك عشان تبدأ")) +
        '</p>' +
      '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
        '<span class="badge badge-emerald">' + (isEn ? "Prototype: real signup, simulated checks" : "نموذج أولي: التسجيل حقيقي والفحوص محاكاة") + '</span>' +
        '<button type="button" class="btn btn-primary" data-portal-tab="myjobs">' +
          (isEn ? "+ Post a hiring need" : "+ انشر احتياج عمالة") +
        '</button>' +
        '<button type="button" class="btn btn-outline-light" data-nav="worker">' +
          (isEn ? "See the worker sign-up" : "شوف تسجيل الموظف") +
        '</button>' +
      '</div>' +
    '</div>';

  var kpiHtml =
    '<div class="kpi-grid">' +
      '<div class="kpi-card">' +
        '<div class="kpi-label">' + (isEn ? "Active Hiring Requests" : "طلبات التوظيف النشطة") + '</div>' +
        '<div class="kpi-value">' + activeReqCount + ' <span style="font-size:0.95rem;color:var(--text-muted);font-weight:700;">/ ' + state.requests.length + '</span></div>' +
        '<div class="kpi-sub">' + (isEn ? "Requests you have posted" : "الطلبات اللي نشرتها") + '</div>' +
      '</div>' +
      '<div class="kpi-card">' +
        '<div class="kpi-label">' + (isEn ? "Verified Worker Pool" : "العمالة الموثّقة المتاحة") + '</div>' +
        '<div class="kpi-value">' + verifiedWorkersCount + ' <span style="font-size:0.95rem;color:var(--text-muted);font-weight:700;">/ ' + state.workers.length + '</span></div>' +
        '<div class="kpi-sub">' + (isEn ? "Registered workers you can match" : "موظفون سجّلوا وتقدر ترشحهم") + '</div>' +
      '</div>' +
      '<div class="kpi-card">' +
        '<div class="kpi-label">' + (isEn ? "Contacted & interviewed" : "تم التواصل وحضر المقابلة") + '</div>' +
        '<div class="kpi-value">' + shortlistedOrInterview + '</div>' +
        '<div class="kpi-sub">' + (isEn ? "Ready for plant shift" : "جاهزون لتحديد موعد المقابلة") + '</div>' +
      '</div>' +
      '<div class="kpi-card">' +
        '<div class="kpi-label">' + (isEn ? "Hired & in follow-up" : "معيّنون في المتابعة") + '</div>' +
        '<div class="kpi-value">' + fuCounts.placements + ' <span style="font-size:0.95rem;color:var(--amber-600);">★ ' + (fuCounts.avgCommitment !== null ? fuCounts.avgCommitment.toFixed(1) : "—") + '</span></div>' +
        '<div class="kpi-sub">' + (isEn
          ? fuCounts.open + " open report(s) · " + fuCounts.acted + " platform action(s)"
          : "بلاغات مفتوحة: " + fuCounts.open + " · إجراءات المنصة: " + fuCounts.acted) + '</div>' +
      '</div>' +
    '</div>';

  var reviewBanner = (state.factoryProfile && state.factoryProfile.status === "pending")
    ? '<div class="alert alert-warn" style="margin-bottom:12px;"><div><strong>' +
      (isEn ? "Your account is under review." : "حسابك تحت المراجعة.") + '</strong><br />' +
      (isEn ? "We check the commercial register and the phone. You can look around, but you cannot contact workers until the account is accepted."
            : "بنتأكد من السجل التجاري ورقم المسؤول. تقدر تتفرج، بس مش هتقدر تتواصل مع عمال غير لما الحساب يتقبل.") + '</div></div>'
    : "";
  var tabsHtml =
    reviewBanner +
    '<div class="portal-tabs" role="tablist">' +
      '<button type="button" class="portal-tab-btn ' + (state.factoryTab === "profile" ? "active" : "") + '" data-portal-tab="profile">' + (isEn ? "1. Factory details" : "1. بيانات المنشأة") + '</button>' +
      '<button type="button" class="portal-tab-btn ' + (state.factoryTab === "post" ? "active" : "") + '" data-portal-tab="post">' + (isEn ? "2. Post a request" : "2. انشر طلب عمالة") + '</button>' +
      '<button type="button" class="portal-tab-btn ' + (state.factoryTab === "matching" ? "active" : "") + '" data-portal-tab="matching">' + (isEn ? "3. Candidates" : "3. المرشحين") + '</button>' +
      '<button type="button" class="portal-tab-btn ' + (state.factoryTab === "pipeline" ? "active" : "") + '" data-portal-tab="pipeline">' + (isEn ? "4. Hiring follow-up" : "4. متابعة التوظيف") + '</button>' +
      '<button type="button" class="portal-tab-btn ' + (state.factoryTab === "followup" ? "active" : "") + '" data-portal-tab="followup">' + (isEn ? "5. After the hire" : "5. بعد التعيين") +
        (fuCounts.open ? ' <span class="tab-dot">' + fuCounts.open + '</span>' : '') + '</button>' +
      '<button type="button" class="portal-tab-btn ' + (state.factoryTab === "myjobs" ? "active" : "") + '" data-portal-tab="myjobs">' + (isEn ? "6. My jobs" : "6. وظائفي") +
        (myJobsOpen ? ' <span class="tab-dot">' + myJobsOpen + '</span>' : '') + '</button>' +
    '</div>';

  var tabBodyHtml = "";
  if (state.factoryTab === "matching") {
    tabBodyHtml = renderMatchingTab(state, activeReq, isEn);
  } else if (state.factoryTab === "post") {
    tabBodyHtml = window.FA.renderPostRequestTab(state, isEn);
  } else if (state.factoryTab === "profile") {
    tabBodyHtml = window.FA.renderFactoryProfileTab(state, isEn);
  } else if (state.factoryTab === "followup") {
    tabBodyHtml = renderFollowUpTab(state, isEn);
  } else if (state.factoryTab === "myjobs") {
    tabBodyHtml = window.FA.renderMyJobsTab ? window.FA.renderMyJobsTab(state, isEn) : "";
  } else {
    tabBodyHtml = renderPipelineTab(state, activeReq, isEn);
  }

  /* Plain "start here" strip: what to do, in order, with the state of each step */
  /* Count only the core factory details, not the publishing checklist, so the
     sample profile reads as "ready" instead of "13 items missing". */
  var fp0 = state.factoryProfile;
  /* نفس شرط النشر بالظبط، عشان الرقم هنا يطابق اللي فاضل فعلاً */
  var missing = window.FA.store.validateFactory(fp0).length;
  var openRequests = state.requests.filter(function (r) { return r.status !== "completed"; }).length;
  var startSteps = [
    {
      tab: "profile", num: 1,
      ar: "كمّل بيانات المنشأة", en: "Complete the factory details",
      arNote: missing === 0 ? "البيانات مكتملة" : "ناقص " + missing + " بند",
      enNote: missing === 0 ? "All details are in" : missing + " items missing",
      done: missing === 0
    },
    {
      tab: "post", num: 2,
      ar: "انشر طلب العمالة", en: "Post the hiring request",
      arNote: openRequests ? "عندك " + openRequests + " طلب منشور" : "لسه مفيش طلب منشور",
      enNote: openRequests ? openRequests + " request(s) published" : "No request published yet",
      done: openRequests > 0
    },
    {
      tab: "matching", num: 3,
      ar: "شوف المرشحين وكلّمهم", en: "Review the candidates and call them",
      arNote: state.workers.length + " موظف في القائمة", enNote: state.workers.length + " workers in the list",
      done: false
    },
    {
      tab: "followup", num: 4,
      ar: "تابع الموظف بعد التعيين", en: "Follow up after the hire",
      arNote: fuCounts.placements
        ? "في المتابعة: " + fuCounts.placements + (fuCounts.open ? " · بلاغات مفتوحة: " + fuCounts.open : "")
        : "لسه مفيش تعيين",
      enNote: fuCounts.placements
        ? fuCounts.placements + " in follow-up" + (fuCounts.open ? " · " + fuCounts.open + " report(s)" : "")
        : "Nobody hired yet",
      done: fuCounts.placements > 0 && fuCounts.open === 0 && fuUnrated === 0
    }
  ];

  var startHtml =
    '<div class="portal-start">' +
      '<div class="portal-start-head">' +
        '<h2>' + (isEn ? "Start here — four steps" : "ابدأ من هنا — 4 خطوات") + '</h2>' +
        '<p>' + (isEn
          ? "Your requests and candidates are real: they come from the platform database."
          : 'طلباتك والمرشحين حقيقيين: بيجوا من قاعدة بيانات المنصة.') + '</p>' +
      '</div>' +
      '<div class="portal-start-steps">' +
        startSteps.map(function (st) {
          return '<button type="button" class="portal-start-step ' + (state.factoryTab === st.tab ? "active" : "") + '" data-portal-tab="' + st.tab + '">' +
            '<span class="start-step-num">' + (st.done ? window.FA.icons.check : st.num) + '</span>' +
            '<span class="start-step-text">' +
              '<strong>' + (isEn ? st.en : st.ar) + '</strong>' +
              '<span class="muted-sm">' + (isEn ? st.enNote : st.arNote) + '</span>' +
            '</span>' +
            '<span class="start-step-go">' + (isEn ? "Open" : "افتح") + '</span>' +
          '</button>';
        }).join("") +
      '</div>' +
    '</div>';

  var fuAlertHtml = (fuCounts.open || fuUnrated)
    ? '<div class="alert alert-warn fu-portal-alert">' +
        '<div><strong>' + (isEn ? "The follow-up needs you." : "المتابعة محتاجة منك حاجة.") + '</strong><br />' +
        (isEn
          ? fuCounts.open + " report(s) are waiting for the platform to act" + (fuUnrated ? ", and " + fuUnrated + " hired worker(s) have no rating from you yet." : ".")
          : "بلاغات مستنية إجراء المنصة: " + fuCounts.open + (fuUnrated ? " · موظفين معيّنين من غير تقييم منك: " + fuUnrated : "") + ".") + '</div>' +
        '<button type="button" class="btn btn-sm btn-primary" data-portal-tab="followup">' +
          (isEn ? "Open the follow-up" : "افتح المتابعة") + '</button>' +
      '</div>'
    : "";

  /* المسار المختصر: تلات خطوات بس، من فوق لتحت، والباقي تحت «المزيد» */
  var simpleHtml =
    '<div class="simple-path">' +
      '<div class="simple-step">' +
        '<div class="simple-head"><span class="simple-num">1</span><h2>' + (isEn ? "Your details" : "بياناتك") + '</h2></div>' +
        '<p class="muted-sm" style="margin:0 0 10px;">' +
          (missing === 0 ? (isEn ? "All five are in." : "الخمس حاجات مكتملة.") : (isEn ? missing + " item(s) missing." : "ناقص " + missing + " بند.")) +
        '</p>' +
        window.FA.renderFactoryProfileTab(state, isEn) +
      '</div>' +
      '<div class="simple-step">' +
        '<div class="simple-head"><span class="simple-num">2</span><h2>' + (isEn ? "Post your request" : "انشر طلبك") + '</h2></div>' +
        (window.FA.renderJobPublishForm ? window.FA.renderJobPublishForm(state, isEn) : '') +
      '</div>' +
      '<div class="simple-step">' +
        '<div class="simple-head"><span class="simple-num">3</span><h2>' + (isEn ? "Candidates" : "المرشحين") + '</h2></div>' +
        (window.FA.renderSimpleApplicants ? window.FA.renderSimpleApplicants(state, isEn) : '') +
      '</div>' +
    '</div>';

  var moreHtml =
    '<details class="portal-more" style="margin:18px 0 8px;">' +
      '<summary style="cursor:pointer;font-weight:800;padding:12px 0;">' + (isEn ? "More" : "المزيد") + '</summary>' +
      startHtml + kpiHtml + tabsHtml +
      '<div class="portal-tab-body" id="portal-tab-body">' + tabBodyHtml + '</div>' +
    '</details>';

  return (
    '<section class="portal-shell">' +
      '<div class="container">' +
        topbarHtml +
        fuAlertHtml +
        simpleHtml +
        moreHtml +
      '</div>' +
    '</section>'
  );
};

function getStageMeta(stage, isEn) {
  var map = {
    new: { ar: "مرشح مطابق", en: "Matched", cls: "badge-navy" },
    contacted: { ar: "تم التواصل", en: "Contacted", cls: "badge-teal" },
    shortlisted: { ar: "تم التواصل", en: "Contacted", cls: "badge-teal" },
    attended: { ar: "حضر المقابلة", en: "Attended interview", cls: "badge-amber" },
    interview: { ar: "حضر المقابلة", en: "Attended interview", cls: "badge-amber" },
    hired: { ar: "تم التعيين", en: "Hired", cls: "badge-emerald" },
    rejected: { ar: "مستبعد", en: "Archived", cls: "badge-rose" }
  };
  var item = map[stage] || map.new;
  return { label: isEn ? item.en : item.ar, cls: item.cls };
}

function renderMatchingTab(state, activeReq, isEn) {
  var store = window.FA.store;
  var data = window.FA.data;
  var f = state.filters;

  // Score all workers against activeReq
  var scored = state.workers.map(function (w) {
    var m = store.calculateMatch(w, activeReq);
    var stage = (activeReq && w.pipelineByReq && w.pipelineByReq[activeReq.id]) || "new";
    return { worker: w, match: m, stage: stage };
  });

  // Apply filters
  var filtered = scored.filter(function (item) {
    var w = item.worker;
    if (f.verifiedOnly && !w.verified) return false;
    if (f.zoneId !== "all" && w.zoneId !== f.zoneId) return false;
    if (f.shiftId !== "all" && w.shiftId !== f.shiftId) return false;
    if (f.maxDistanceKm !== "all") {
      var wDist = store.distanceKmFor(w);
      if (wDist !== null && wDist > Number(f.maxDistanceKm)) return false;
    }
    if (f.search && f.search.trim()) {
      var q = f.search.trim().toLowerCase();
      var hay = [
        w.nameAr,
        w.nameEn,
        store.getRoleLabel(w.roleId),
        (w.skillsAr || []).join(" "),
        (w.skillsEn || []).join(" ")
      ].join(" ").toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  // Sort
  filtered.sort(function (a, b) {
    if (f.sortBy === "distance") {
      var da = store.distanceKmFor(a.worker), db = store.distanceKmFor(b.worker);
      return (da === null ? 1e9 : da) - (db === null ? 1e9 : db);
    }
    if (f.sortBy === "experience") return b.worker.experienceYears - a.worker.experienceYears;
    return b.match.score - a.match.score;
  });

  var requestSelectHtml =
    '<div class="card" style="margin-bottom:18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;background:var(--teal-50);border-color:rgba(13,148,136,0.28);">' +
      '<div style="flex:1;min-width:240px;">' +
        '<label for="active-request-select" class="form-label" style="display:block;margin-bottom:6px;">' +
          (isEn ? "Matching Candidates For Request:" : "مطابقة المرشحين لطلب التوظيف:") +
        '</label>' +
        '<select id="active-request-select" class="form-control">' +
          state.requests.map(function (r) {
            return '<option value="' + r.id + '" ' + (activeReq && r.id === activeReq.id ? "selected" : "") + '>' +
              r.id + ' — ' + (isEn ? r.titleEn : r.titleAr) + ' (' + store.getZoneLabel(r.zoneId) + ' • ' + r.neededCount + ' ' + (isEn ? "workers" : "موظفين") + ')' +
            '</option>';
          }).join("") +
        '</select>' +
      '</div>' +
      (activeReq
        ? '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
            '<span class="badge badge-navy">' + store.getRoleLabel(activeReq.roleId) + '</span>' +
            '<span class="badge badge-teal">' + store.getShiftLabel(activeReq.shiftId) + '</span>' +
            (activeReq.urgency === "urgent" ? '<span class="badge badge-amber">' + (isEn ? "Urgent Priority" : "توظيف عاجل") + '</span>' : '') +
          '</div>'
        : '') +
    '</div>';

  var filtersHtml =
    '<div class="filters-bar">' +
      '<div class="form-group">' +
        '<label class="form-label" for="filter-search">' + (isEn ? "Search Name or Skill" : "بحث بالاسم أو المهارة") + '</label>' +
        '<input id="filter-search" type="text" class="form-control" value="' + (f.search || "") + '" placeholder="' + (isEn ? "e.g. packaging, forklift, PLC..." : "مثال: تعبئة، كلارك، صيانة...") + '" />' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="filter-zone">' + (isEn ? "Markaz" : "المركز") + '</label>' +
        '<select id="filter-zone" class="form-control">' +
          '<option value="all">' + (isEn ? "All markaz" : "كل المراكز") + '</option>' +
          data.markaz.map(function (z) {
            return '<option value="' + z.id + '" ' + (f.zoneId === z.id ? "selected" : "") + '>' + (isEn ? z.en : z.ar) + '</option>';
          }).join("") +
        '</select>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="filter-distance">' + (isEn ? "Max Distance" : "نطاق القرب الجغرافي") + '</label>' +
        '<select id="filter-distance" class="form-control">' +
          '<option value="all" ' + (f.maxDistanceKm === "all" ? "selected" : "") + '>' + (isEn ? "Any distance" : "أي مسافة") + '</option>' +
          '<option value="5" ' + (f.maxDistanceKm === "5" ? "selected" : "") + '>' + (isEn ? "Within 5 km" : "أقل من 5 كم") + '</option>' +
          '<option value="10" ' + (f.maxDistanceKm === "10" ? "selected" : "") + '>' + (isEn ? "Within 10 km" : "أقل من 10 كم") + '</option>' +
          '<option value="15" ' + (f.maxDistanceKm === "15" ? "selected" : "") + '>' + (isEn ? "Within 15 km" : "أقل من 15 كم") + '</option>' +
        '</select>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="filter-sort">' + (isEn ? "Sort By" : "ترتيب حسب") + '</label>' +
        '<select id="filter-sort" class="form-control">' +
          '<option value="match" ' + (f.sortBy === "match" ? "selected" : "") + '>' + (isEn ? "Highest Match %" : "أعلى نسبة تطابق %") + '</option>' +
          '<option value="distance" ' + (f.sortBy === "distance" ? "selected" : "") + '>' + (isEn ? "Nearest to Factory" : "الأقرب جغرافياً للمنشأة") + '</option>' +
          '<option value="experience" ' + (f.sortBy === "experience" ? "selected" : "") + '>' + (isEn ? "Most Experienced" : "الأكثر سنوات خبرة") + '</option>' +
        '</select>' +
      '</div>' +
      '<div class="form-group" style="justify-content:flex-end;">' +
        '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.86rem;font-weight:700;padding-bottom:8px;">' +
          '<input id="filter-verified" type="checkbox" ' + (f.verifiedOnly ? "checked" : "") + ' style="width:17px;height:17px;accent-color:var(--teal-600);" />' +
          '<span>' + (isEn ? "Verified ID Only" : "الموثّقون فقط") + '</span>' +
        '</label>' +
      '</div>' +
    '</div>';

  /* candidates who registered from their own phones — read from the database,
     not from this browser */
  var cloudBox = '<div id="cloud-cands" data-zone="' + (f.zoneId || "") + '" data-role="' + (f.roleId || "") + '"></div>';

  var cardsHtml = "";
  if (filtered.length === 0) {
    cardsHtml =
      '<div class="card" style="text-align:center;padding:42px 24px;">' +
        '<h3 style="margin-bottom:8px;">' + (isEn ? "No matching workers found" : "لا يوجد مرشحون مطابقون لخيارات البحث الحالية") + '</h3>' +
        '<p style="color:var(--text-secondary);margin-bottom:16px;">' + (isEn ? "Try widening your proximity radius or resetting filters." : "جرّب توسيع نطاق المسافة أو إعادة ضبط الفلاتر.") + '</p>' +
        '<button type="button" class="btn btn-outline" data-action="reset-filters">' + (isEn ? "Reset Filters" : "إعادة ضبط الفلاتر") + '</button>' +
      '</div>';
  } else {
    cardsHtml =
      '<div class="candidates-grid">' +
        filtered.map(function (item) {
          var w = item.worker;
          var score = item.match.score;
          var stageMeta = getStageMeta(item.stage, isEn);
          var wDist = store.distanceKmFor(w);
          var wName = faSafeText(isEn ? (w.nameEn || w.nameAr) : (w.nameAr || w.nameEn));
          var initials = wName ? wName.trim().split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join("") : "؟";
          var skills = isEn ? (w.skillsEn || w.skillsAr) : (w.skillsAr || w.skillsEn);
          if (!Array.isArray(skills)) skills = [];
          var wRole = faSafeLabel(store.getRoleLabel, w.roleId);
          var wZone = faSafeLabel(store.getZoneLabel, w.zoneId);
          var wShift = faSafeLabel(store.getShiftLabel, w.shiftId);
          var wYears = (typeof window.FA.totalExperienceYears === "function")
            ? window.FA.totalExperienceYears(w)
            : (Number(w.experienceYears) || 0);
          var wContact = [faSafeText(w.phone), faSafeText(w.id)].filter(Boolean).join(" • ");
          return (
            '<div class="candidate-card">' +
              '<div class="candidate-top">' +
                '<div style="display:flex;gap:12px;align-items:flex-start;">' +
                  '<div class="avatar-badge">' + initials + '</div>' +
                  '<div>' +
                    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                      '<strong style="font-size:1.03rem;">' + (wName || "—") + '</strong>' +
                      (w.verified
                        ? '<span class="badge badge-emerald">' + window.FA.icons.check + ' ' + (isEn ? "Verified ID · sample" : "موثّق الهوية · مثال") + '</span>'
                        : '<button type="button" class="badge badge-amber" data-action="verify-worker" data-worker-id="' + w.id + '" style="cursor:pointer;">' + (isEn ? "Verify Data" : "تأكيد التحقق الآن") + '</button>') +
                    '</div>' +
                    (wRole ? '<div style="font-size:0.88rem;color:var(--teal-700);font-weight:700;margin-top:2px;">' + wRole + '</div>' : '') +
                    (wContact ? '<div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px;">' + wContact + '</div>' : '') +
                  '</div>' +
                '</div>' +
                '<div class="match-ring ' + (score < 75 ? "medium" : "") + '">' +
                  '<strong>' + score + '%</strong>' +
                  '<span>' + (isEn ? "Match" : "تطابق") + '</span>' +
                '</div>' +
              '</div>' +

              '<div class="meta-chips">' +
                '<span class="meta-chip">📍 ' + (wDist === null ? (wZone || "—") : store.formatDistance(w, isEn) + (wZone ? ' — ' + wZone : '')) + '</span>' +
                '<span class="meta-chip">🛠 ' + (wYears > 0 ? wYears + ' ' + (isEn ? "yrs exp" : "سنوات خبرة") : (isEn ? "No experience yet" : "لسه مفيش خبرة")) + '</span>' +
                (Array.isArray(w.experiences) && w.experiences.length
                  ? w.experiences.map(function (x) {
                      var bits = [];
                      if (x.place) bits.push(String(x.place).replace(/[<>&"]/g, ""));
                      if (x.roleId && store.getRoleLabel) bits.push(store.getRoleLabel(x.roleId));
                      var dur = window.FA.expYearsLabel ? window.FA.expYearsLabel(x.years, x.months, isEn) : "";
                      if (dur) bits.push(dur);
                      return bits.length ? '<span class="meta-chip">🏭 ' + bits.join(" · ") + '</span>' : '';
                    }).join("")
                  : (w.prevWorkPlaces
                    ? '<span class="meta-chip">🏭 ' + (isEn ? "Worked before: " : "اشتغل قبل كدا: ") + String(w.prevWorkPlaces).replace(/[<>&"]/g, "") + '</span>'
                    : '')) +
                (wShift ? '<span class="meta-chip">🕒 ' + wShift + '</span>' : '') +
                (w.availableNow && store.availabilityFresh(w)
                  ? '<span class="badge badge-teal">' + (isEn ? "Available Now" : "متاح فوراً") + '</span>'
                  : '') +
                (!store.availabilityFresh(w)
                  ? '<span class="badge badge-amber">' + (isEn ? "Availability needs confirming" : "التوافر محتاج تأكيد") +
                    ' — ' + store.availabilityAge(w) + (isEn ? " days" : " يوم") + '</span>'
                  : '') +
                (w.military && w.military !== "not_applicable" && w.military !== ""
                  ? '<span class="meta-chip">🎖 ' + (isEn ? "Military: " : "التجنيد: ") + faSafeLabel(store.getMilitaryLabel, w.military) + '</span>'
                  : '') +
                (w.idBack && w.liveness
                  ? '<span class="meta-chip">🪪 ' + (isEn ? "Card 2 sides + photo" : "بطاقة وجهين + صورة") + '</span>'
                  : '') +
                (w.skillTestPassed
                  ? '<span class="meta-chip">✅ ' + (isEn ? "Trade tasks confirmed" : "مهام الصنعة مقرة") + '</span>'
                  : '') +
                (w.leaveReason
                  ? '<span class="meta-chip">↩ ' + (isEn ? "Left last job: " : "سبب ترك آخر شغل: ") + faSafeLabel(store.getLeaveReasonLabel, w.leaveReason) + '</span>'
                  : '') +
                (w.healthNotes
                  ? '<span class="meta-chip">🩺 ' + (isEn ? "Health note: " : "ملاحظة صحية: ") + String(w.healthNotes).replace(/[<>&"]/g, "") + '</span>'
                  : '') +
              '</div>' +

              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                skills.map(function (s) {
                  return '<span style="font-size:0.78rem;padding:3px 9px;border-radius:6px;background:var(--slate-50);border:1px solid var(--border-color);color:var(--navy-800);font-weight:600;">' + s + '</span>';
                }).join("") +
              '</div>' +

              '<div class="candidate-actions">' +
                '<span class="badge ' + stageMeta.cls + '">' + stageMeta.label + '</span>' +
                '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                  (item.stage === "new" || item.stage === "shortlisted"
                    ? '<button type="button" class="btn btn-outline btn-sm" data-pipeline-action="contacted" data-worker-id="' + w.id + '">' + (isEn ? "Contacted" : "تم التواصل") + '</button>'
                    : '') +
                  (item.stage !== "attended" && item.stage !== "interview" && item.stage !== "hired"
                    ? '<button type="button" class="btn btn-outline btn-sm" data-pipeline-action="attended" data-worker-id="' + w.id + '">' + (isEn ? "Attended" : "حضر المقابلة") + '</button>'
                    : '') +
                  (item.stage !== "hired"
                    ? '<button type="button" class="btn btn-primary btn-sm" data-pipeline-action="hired" data-worker-id="' + w.id + '">' + (isEn ? "Hire" : "تعيين") + '</button>'
                    : followUpBtn(w.id, activeReq && activeReq.id, isEn)) +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join("") +
      '</div>';
  }

  var heldBanner = (activeReq && activeReq.status === "held")
    ? '<div class="alert alert-warn"><div><strong>' + (isEn ? "This request is held for review." : "هذا الطلب معلّق للمراجعة.") + '</strong><br />' +
      (isEn
        ? "The requested headcount (" + activeReq.neededCount + ") is out of proportion to the plant size (" + state.factoryProfile.currentWorkers + " workers), so it is not shown to workers yet."
        : "العدد المطلوب (" + activeReq.neededCount + ") غير متناسب مع حجم المنشأة (" + state.factoryProfile.currentWorkers + " موظفاً)، لذلك لا يظهر للموظفين حتى الآن.") + '</div>' +
      '<button type="button" class="btn btn-sm btn-primary" data-action="approve-request" data-request-id="' + activeReq.id + '">' +
      (isEn ? "Approve & publish (demo)" : "اعتماد ونشر (تجريبي)") + '</button></div>'
    : "";

  return heldBanner + requestSelectHtml + filtersHtml + cloudBox + cardsHtml;
}

function renderPostRequestTab(state, isEn) {
  var data = window.FA.data;
  return (
    '<div class="grid-2" style="align-items:start;">' +
      '<form id="post-request-form" class="card">' +
        '<h2 style="margin:0 0 6px;font-size:1.3rem;">' + (isEn ? "Post Workforce Requirement" : "إضافة احتياج عمالة جديد للمنشأة") + '</h2>' +
        '<p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:20px;">' +
          (isEn ? "Fill the specs and matching runs against verified nearby workers." : "حدد مواصفات العمالة، والمحرك يطابقها مع الموظفين الموثّقين القريبين منك.") +
        '</p>' +
        '<div class="grid-2" style="gap:14px;">' +
          '<div class="form-group">' +
            '<label class="form-label" for="req-role">' + (isEn ? "Job Role / Trade" : "التخصص / المهنة المطلوبة") + '</label>' +
            '<select id="req-role" name="roleId" class="form-control" required>' +
              data.roles.map(function (r) { return '<option value="' + r.id + '">' + (isEn ? r.en : r.ar) + '</option>'; }).join("") +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="req-count">' + (isEn ? "Workers Needed" : "عدد الموظفين المطلوب") + '</label>' +
            '<input id="req-count" name="neededCount" type="number" min="1" max="150" value="4" class="form-control" required />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="req-exp">' + (isEn ? "Required Experience" : "مستوى الخبرة المطلوب") + '</label>' +
            '<select id="req-exp" name="experienceId" class="form-control" required>' +
              data.experienceLevels.map(function (e) { return '<option value="' + e.id + '">' + (isEn ? e.en : e.ar) + '</option>'; }).join("") +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="req-shift">' + (isEn ? "Shift / Availability" : "الوردية والتفرغ") + '</label>' +
            '<select id="req-shift" name="shiftId" class="form-control" required>' +
              data.shifts.map(function (s) { return '<option value="' + s.id + '">' + (isEn ? s.en : s.ar) + '</option>'; }).join("") +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="req-zone">' + (isEn ? "Markaz / plant location" : "المركز / موقع المنشأة") + '</label>' +
            '<select id="req-zone" name="zoneId" class="form-control" required>' +
              data.markaz.map(function (z) { return '<option value="' + z.id + '">' + (isEn ? z.en : z.ar) + '</option>'; }).join("") +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="req-urgency">' + (isEn ? "Urgency Tier" : "درجة الاستعجال وأولوية الظهور") + '</label>' +
            '<select id="req-urgency" name="urgency" class="form-control">' +
              '<option value="normal">' + (isEn ? "Standard (Within 5 days)" : "عادي (خلال 5 أيام)") + '</option>' +
              '<option value="medium">' + (isEn ? "Priority (Within 72 hrs)" : "متوسط (خلال 72 ساعة)") + '</option>' +
              '<option value="urgent">' + (isEn ? "Urgent Add-on (+300 EGP • 24-48 hrs)" : "توظيف عاجل وأولوية قصوى (+300 ج.م • 24-48 ساعة)") + '</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="form-group" style="margin-top:14px;">' +
          '<label class="form-label" for="req-title">' + (isEn ? "Request Title (Optional)" : "عنوان مختصر للطلب (اختياري)") + '</label>' +
          '<input id="req-title" name="title" type="text" class="form-control" placeholder="' + (isEn ? "e.g. Packaging line operators for Hall B" : "مثال: مشغلو خط التعبئة الجديد - عنبر ب") + '" />' +
        '</div>' +
        '<div class="form-group" style="margin-top:14px;">' +
          '<label class="form-label" for="req-notes">' + (isEn ? "Specific Equipment / Notes" : "ملاحظات فنية أو متطلبات إضافية") + '</label>' +
          '<textarea id="req-notes" name="notes" rows="3" class="form-control" placeholder="' + (isEn ? "Specify machine types, safety rules, or transport availability..." : "اذكر نوع الماكينات أو توفير انتقالات أو أي اشتراطات إضافية...") + '"></textarea>' +
        '</div>' +
        '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="submit" class="btn btn-primary btn-lg">' + (isEn ? "Publish Request & Match Workers" : "نشر الطلب وتشغيل المطابقة الذكية") + '</button>' +
        '</div>' +
      '</form>' +

      '<div class="card" style="background:var(--navy-900);color:#fff;">' +
        '<span class="badge badge-amber" style="margin-bottom:10px;">' + (isEn ? "Smart Intake Guide" : "كيف يرفع النظام دقة الترشيح؟") + '</span>' +
        '<h3 style="color:#fff;margin-bottom:12px;">' + (isEn ? "4 Matching Weights Applied Automatically" : "معادلة المطابقة الذكية (4 معايير)") + '</h3>' +
        '<ul style="padding-inline-start:18px;color:#cbd5e1;display:flex;flex-direction:column;gap:10px;font-size:0.92rem;">' +
          '<li><strong style="color:#fff;">40% ' + (isEn ? "Skill & Trade Fit:" : "تطابق المهارة والتخصص:") + '</strong> ' + (isEn ? "Exact role and related industrial equipment experience." : "مطابقة التخصص الأساسي والخبرة على الماكينات المشابهة.") + '</li>' +
          '<li><strong style="color:#fff;">25% ' + (isEn ? "Geographic Proximity:" : "القرب الجغرافي:") + '</strong> ' + (isEn ? "Same industrial zone and short commute distance (km)." : "الأولوية للموظفين داخل نفس المركز أو نطاق ≤ 10 كم.") + '</li>' +
          '<li><strong style="color:#fff;">20% ' + (isEn ? "Experience Level:" : "سنوات الخبرة:") + '</strong> ' + (isEn ? "Matching entry, mid-level, or senior technician years." : "تطابق سنوات الخبرة العملية مع متطلبات خط الإنتاج.") + '</li>' +
          '<li><strong style="color:#fff;">15% ' + (isEn ? "Availability & Verification:" : "التفرغ والتحقق:") + '</strong> ' + (isEn ? "Matching shift readiness and verified national ID status." : "التفرغ الفوري للوردية وامتلاك شارة التحقق من الهوية.") + '</li>' +
        '</ul>' +
      '</div>' +
    '</div>'
  );
}

function renderPipelineTab(state, activeReq, isEn) {
  var store = window.FA.store;

  var requestsTableHtml =
    '<div class="card" style="margin-bottom:22px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">' +
        '<h2 style="margin:0;font-size:1.2rem;">' + (isEn ? "Hiring Requests & Fulfillment Progress" : "متابعة طلبات التوظيف ونسبة الإنجاز") + '</h2>' +
        '<button type="button" class="btn btn-sm btn-primary" data-portal-tab="post">+ ' + (isEn ? "New Request" : "طلب جديد") + '</button>' +
      '</div>' +
      '<div class="grid-3">' +
        state.requests.map(function (req) {
          var hiredForReq = state.workers.filter(function (w) {
            return w.pipelineByReq && w.pipelineByReq[req.id] === "hired";
          }).length;
          var pct = Math.min(100, Math.round((hiredForReq / req.neededCount) * 100));
          var isSel = activeReq && req.id === activeReq.id;
          return (
            '<div class="card" style="padding:16px;border-color:' + (isSel ? "var(--teal-600)" : "var(--border-color)") + ';background:' + (isSel ? "var(--teal-50)" : "var(--white)") + ';">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
                '<strong style="font-size:0.84rem;color:var(--text-muted);">' + req.id + '</strong>' +
                '<span class="badge ' + (req.status === "completed" ? "badge-emerald" : req.urgency === "urgent" ? "badge-amber" : "badge-teal") + '">' +
                  (req.status === "completed" ? (isEn ? "Completed" : "مكتمل") : req.urgency === "urgent" ? (isEn ? "Urgent" : "عاجل") : (isEn ? "Matching" : "جاري المطابقة")) +
                '</span>' +
              '</div>' +
              '<div style="font-weight:800;margin-bottom:4px;">' + (isEn ? req.titleEn : req.titleAr) + '</div>' +
              '<div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:10px;">' + store.getZoneLabel(req.zoneId) + ' • ' + store.getShiftLabel(req.shiftId) + '</div>' +
              '<div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:700;margin-bottom:5px;">' +
                '<span>' + (isEn ? "Hired:" : "المعيّنون:") + ' ' + hiredForReq + ' / ' + req.neededCount + '</span>' +
                '<span>' + pct + '%</span>' +
              '</div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
              '<div style="margin-top:12px;display:flex;gap:8px;">' +
                '<button type="button" class="btn btn-sm btn-outline" data-select-req="' + req.id + '">' + (isEn ? "Inspect Pipeline" : "عرض المسار") + '</button>' +
              '</div>' +
            '</div>'
          );
        }).join("") +
      '</div>' +
    '</div>';

  var stages = [
    { key: "new", ar: "مرشحون جدد", en: "New matches" },
    { key: "contacted", ar: "تم التواصل", en: "Contacted" },
    { key: "attended", ar: "حضر المقابلة", en: "Attended interview" },
    { key: "hired", ar: "تم التعيين والجودة", en: "Hired & quality" }
  ];

  var kanbanHtml =
    '<div class="card">' +
      '<h3 style="margin:0 0 6px;">' +
        (isEn ? "Active Pipeline Board: " : "لوحة مسار التوظيف للطلب: ") +
        (activeReq ? (isEn ? activeReq.titleEn : activeReq.titleAr) + ' (' + activeReq.id + ')' : "") +
      '</h3>' +
      '<p style="margin:0;color:var(--text-secondary);font-size:0.88rem;">' +
        (isEn ? "Move candidates across hiring stages and record post-hire ratings." : "حرّك المرشحين بين الفرز والمقابلة والتعيين، وسجّل التقييم بعد الاستلام.") +
      '</p>' +
      '<div class="pipeline-columns">' +
        stages.map(function (st) {
          var list = state.workers.filter(function (w) {
            var rawStage = (activeReq && w.pipelineByReq && w.pipelineByReq[activeReq.id]) || "new";
            var currentStage = rawStage === "shortlisted" ? "contacted" : rawStage === "interview" ? "attended" : rawStage;
            if (st.key === "new") {
              // Show top relevant workers in New stage so column stays clean
              return currentStage === "new" && activeReq && (w.roleId === activeReq.roleId || w.zoneId === activeReq.zoneId);
            }
            return currentStage === st.key;
          });
          return (
            '<div class="pipeline-col">' +
              '<div class="pipeline-col-header">' +
                '<span>' + (isEn ? st.en : st.ar) + '</span>' +
                '<span class="badge badge-navy">' + list.length + '</span>' +
              '</div>' +
              (list.length === 0
                ? '<div style="font-size:0.82rem;color:var(--text-muted);padding:12px 4px;">' + (isEn ? "No candidates in this stage" : "لا يوجد مرشحون في هذه المرحلة") + '</div>'
                : list.map(function (w) {
                    var nextStage = st.key === "new" ? "contacted" : st.key === "contacted" ? "attended" : st.key === "attended" ? "hired" : null;
                    var nextLabel = st.key === "new" ? (isEn ? "Mark contacted" : "تم التواصل") : st.key === "contacted" ? (isEn ? "Attended interview" : "حضر المقابلة") : (isEn ? "Mark hired" : "تأكيد التعيين");
                    var pName = faSafeText(isEn ? (w.nameEn || w.nameAr) : (w.nameAr || w.nameEn)) || "—";
                    var pRole = faSafeLabel(store.getRoleLabel, w.roleId);
                    var pDist = store.formatDistance(w, isEn);
                    return (
                      '<div class="pipeline-mini-card">' +
                        '<div style="font-weight:800;font-size:0.9rem;">' + pName + '</div>' +
                        '<div style="font-size:0.78rem;color:var(--text-secondary);margin:3px 0 8px;">' + [pRole, faSafeText(pDist)].filter(Boolean).join(' • ') + '</div>' +
                        (nextStage
                          ? '<button type="button" class="btn btn-sm btn-outline" style="width:100%;" data-pipeline-action="' + nextStage + '" data-worker-id="' + w.id + '">' + nextLabel + '</button>'
                          : followUpBtn(w.id, activeReq && activeReq.id, isEn, true)) +
                      '</div>'
                    );
                  }).join("")) +
            '</div>'
          );
        }).join("") +
      '</div>' +
    '</div>';

  return requestsTableHtml + kanbanHtml;
}

/* ==========================================================================
   «بعد التعيين» — the post-placement follow-up, the core of the product.
   One tap from a hired candidate lands here, on that exact placement.
   ========================================================================== */
function followUpBtn(workerId, requestId, isEn, block) {
  var store = window.FA.store;
  var p = store.placementsForWorker(workerId).filter(function (x) { return x.requestId === requestId; })[0];
  if (!p) return '<span class="badge badge-emerald">' + (isEn ? "Hired" : "تم التعيين") + '</span>';
  return '<button type="button" class="btn btn-primary btn-sm' + (block ? ' btn-block' : '') + '" data-fu-goto="' + p.id + '">' +
    (isEn ? "Follow up after the hire" : "متابعة بعد التعيين") + '</button>';
}

function renderFollowUpTab(state, isEn) {
  var store = window.FA.store;
  var fu = window.FA.fu;
  var counts = store.followUpCounts();
  /* سجل المنشأة بيتحسب من تقييمات الموظفين الحقيقية اللي في القاعدة */
  var fp = state.factoryProfile || {};
  if (window.FA.apps && fp.regRef) {
    window.FA.apps.facilityRatings(fp.regRef, function () {
      if (window.FA.store.refresh) window.FA.store.refresh();
    });
  }

  function weight(p) {
    var open = (p.reports || []).filter(function (r) { return r.status === "review"; }).length;
    if (open) return 0;
    if (!p.factoryRating) return 1;
    if (!p.workerRating) return 2;
    return 3;
  }
  var list = state.placements.slice().sort(function (a, b) {
    var wa = weight(a), wb = weight(b);
    if (wa !== wb) return wa - wb;
    return a.startDate < b.startDate ? 1 : -1;
  });

  var head =
    '<div class="card fu-tab-head">' +
      '<div>' +
        '<span class="badge badge-teal">' + (isEn ? "Step 5 — after the hire" : "الخطوة 5 — بعد التعيين") + '</span>' +
        '<h2>' + (isEn ? "Every hire stays ours to watch" : "كل تعيين بيفضل تحت نظرنا") + '</h2>' +
        '<p class="muted-sm">' + (isEn
          ? "The promise shows here: both sides keep answering, and the platform moves when one reports."
          : 'الوعد بيظهر هنا: الطرفين بيفضلوا بيتكلموا، والمنصة بتتحرك لما حد يبلّغ.') + '</p>' +
      '</div>' +
      '<div class="fu-tab-stats">' +
        '<div class="fu-stat"><strong>' + counts.placements + '</strong><span>' + (isEn ? "in follow-up" : "في المتابعة") + '</span></div>' +
        '<div class="fu-stat"><strong>' + (counts.avgCommitment !== null ? counts.avgCommitment.toFixed(1) : "—") + '</strong><span>' + (isEn ? "avg commitment" : "متوسط الالتزام") + '</span></div>' +
        '<div class="fu-stat ' + (counts.open ? "warn" : "") + '"><strong>' + counts.open + '</strong><span>' + (isEn ? "open reports" : "بلاغات مفتوحة") + '</span></div>' +
        '<div class="fu-stat"><strong>' + counts.acted + '</strong><span>' + (isEn ? "platform actions" : "إجراءات المنصة") + '</span></div>' +
      '</div>' +
    '</div>';

  var body = list.length
    ? '<div class="fu-list">' + list.map(function (p) {
        return fu.placementCard(p, "factory", state, isEn);
      }).join("") + '</div>'
    : '<div class="empty-state">' +
        '<h3>' + (isEn ? "No placements yet" : "لسه مفيش تعيينات") + '</h3>' +
        '<p>' + (isEn
          ? "Move a candidate to «Hired» and the follow-up starts on its own."
          : 'لما تحوّل مرشح لـ«تم التعيين»، المتابعة بتبدأ لوحدها.') + '</p>' +
        '<button type="button" class="btn btn-primary" data-portal-tab="matching">' + (isEn ? "Go to the candidates" : "روح للمرشحين") + '</button>' +
      '</div>';

  return fu.promiseStrip(isEn) + head + fu.factoryReputation(state, isEn) + body;
}
