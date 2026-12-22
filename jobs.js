/* ==========================================================================
   Job Board (worker-facing) + Governorate coverage pages
   ========================================================================== */
window.FA = window.FA || {};

/* وظيفة حقيقية منشورة من منشأة على المنصة، متحوّلة لشكل الكارت اللي الصفحة بتفهمه */
function faJ(v) {
  var t = (v === undefined || v === null) ? "" : String(v);
  if (t === "undefined" || t === "null") t = "";
  return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
}

function faRealJobToCard(j) {
  return {
    id: "RJOB-" + j.id,
    real: true,
    realId: j.id,
    roleId: "",
    roleText: j.role_text || "",
    factoryAr: j.facility_name || "",
    factoryEn: j.facility_name || "",
    govId: "sohag",
    zoneId: j.zone_id || "",
    count: Number(j.workers_needed) || 1,
    salary: Number(j.wage) || 0,
    salaryType: j.salary_type || "monthly",
    shiftId: "",
    hours: j.hours || "",
    transport: false,
    insurance: false,
    experienceId: "",
    skillsAr: [],
    skillsEn: [],
    description: j.description || "",
    reason: "",
    startDate: "",
    interviewAddress: "",
    receiverAr: "",
    receiverEn: "",
    verified: false,
    postedAt: String(j.created_at || "").slice(0, 10)
  };
}

/* كل الوظائف اللي بتتعرض: الحقيقية الأول (الأحدث فوق)، وبعدين اللي على الجهاز،
   وبعدين الأمثلة اللي في الموقع — والأمثلة معلّمة «مثال» عشان محدش يفتكرها حقيقية. */
/* المطابقة مع الإعاقة: لما يكون اللي بيدوّر على شغل اختار «شغل يناسب إعاقتي»،
   بنقول له على كل وظيفة لو فيها حاجة ممكن تتعارض مع إعاقته، بدل ما يقدّم ويتهنى.
   مش بنخفي وظائف: بنحذّره ونقول له يسأل المنشأة. */
function faWorkerDisability(state) {
  var w = null;
  try { w = (window.FA.apps && window.FA.apps.myWorker) ? window.FA.apps.myWorker() : null; } catch (e) { w = null; }
  if (w && w.disability) return { dis: w.disability, zone: w.markaz || "" };
  var d = (state.workerOnboarding && state.workerOnboarding.draft) || {};
  if (d.workType === "disability" && (d.disType || d.disDegree || d.needRamp || d.needLift || d.needBath || d.needTransport || d.needFlex || d.needTools)) {
    return {
      dis: {
        type: String(d.disType || ""),
        degree: String(d.disDegree || ""),
        needs: [
          d.needRamp ? "ramp" : "", d.needLift ? "lift" : "", d.needBath ? "bath" : "",
          d.needTransport ? "transport" : "", d.needFlex ? "flex" : "", d.needTools ? "tools" : ""
        ].filter(Boolean)
      },
      zone: String(d.markaz || "")
    };
  }
  var me = null;
  try { me = window.FA.store.currentWorker ? window.FA.store.currentWorker() : null; } catch (e) { me = null; }
  if (me && me.disability) return { dis: me.disability, zone: me.markaz || "" };
  return null;
}

/* بيرجّع تحذير أو تطمين للوظيفة، أو null لو مفيش بيانات إعاقة على الجهاز */
function faDisabilityFit(job, mine, store, isEn) {
  if (!mine || !mine.dis) return null;
  var dis = mine.dis, needs = dis.needs || [];
  var heavy = ["تحميل", "تنزيل", "كلارك", "مخازن", "لحام", "سائق", "بناء", "نجار", "سباك", "حداد"];
  var title = String(job.roleText || "") + " " + (job.roleId ? String(job.roleId) : "");
  var isHeavy = heavy.some(function (k) { return title.indexOf(k) !== -1; }) ||
                ["loader", "forklift", "welder", "driver", "warehouse_keeper", "maintenance"].indexOf(String(job.roleId || "")) !== -1;

  if (needs.indexOf("transport") !== -1 && mine.zone && job.zoneId && job.zoneId !== mine.zone) {
    return { tone: "warn", ar: "الوظيفة في " + store.getZoneLabel(job.zoneId) + " وانت محتاج مواصلات — اتأكد إن المنشأة بتوفّرها قبل ما تقدّم.",
             en: "This job is in " + store.getZoneLabel(job.zoneId) + " and you need transport — check the facility provides it before applying." };
  }
  if (dis.type === "motor" && (dis.degree === "severe" || dis.degree === "medium") && isHeavy) {
    return { tone: "warn", ar: "الشغل ده فيه مجهود بدني أو شيل، وممكن ميتناسبش مع إعاقتك الحركية. كلّم المنشأة الأول.",
             en: "This role involves physical or lifting work, which may not suit a motor disability. Talk to the facility first." };
  }
  if (needs.indexOf("ramp") !== -1 || needs.indexOf("lift") !== -1 || needs.indexOf("bath") !== -1) {
    return { tone: "info", ar: "الوظيفة مش موضّح فيها لو المكان مهيّأ (منحدر/مصعد/حمام). اسأل المنشأة قبل ما تقدّم.",
             en: "The job does not say whether the place is accessible (ramp/lift/bathroom). Ask the facility before applying." };
  }
  if (needs.indexOf("flex") !== -1 && job.hours) {
    return { tone: "info", ar: "الوظيفة بساعات محددة (" + job.hours + ") — اتأكد إن فيها ساعات مرنة قبل ما تقدّم.",
             en: "This job has fixed hours (" + job.hours + ") — check it allows flexible hours before applying." };
  }
  return { tone: "ok", ar: "مفيش حاجة في الوظيفة دي بتتعارض مع إعاقتك. التفاصيل النهائية مع المنشأة.",
           en: "Nothing in this job conflicts with your disability. Final details are with the facility." };
}

function faAllJobPosts(state) {
  var real = ((window.FA.jobsReal && window.FA.jobsReal.cached()) || []).map(faRealJobToCard);
  var local = [];   /* مفيش وظايف محلية: كل حاجة من القاعدة بعد موافقة الإدارة */
  var samples = (((window.FA.spec || {}).jobPosts) || []).map(function (j) {
    var c = {};
    for (var k in j) if (Object.prototype.hasOwnProperty.call(j, k)) c[k] = j[k];
    c.__sample = true;
    return c;
  });
  return real.concat(local, samples);
}

/* حالة الطلب الحقيقي، بالكلام اللي العامل يفهمه */
function faAppStatus(a, isEn) {
  var s = a && a.status;
  if (s === "accepted") return { label: isEn ? "Accepted" : "اتقبلت", cls: "badge-emerald" };
  if (s === "rejected") return { label: isEn ? "Declined" : "اترفضت", cls: "badge-rose" };
  return { label: isEn ? "Waiting for the facility" : "مستنية رد المنشأة", cls: "badge-amber" };
}

/* زرار التقديم على وظيفة حقيقية — واحد على الكارت وواحد جوّه التفاصيل */
function faApplyBtn(j, a, isEn) {
  var st = a ? faAppStatus(a, isEn) : null;
  return '<button type="button" class="btn ' + (a ? "btn-outline" : "btn-primary") + ' btn-block" data-apply-real="' + j.realId + '" ' + (a ? "disabled" : "") + '>' +
    (a ? (isEn ? "Applied — " : "تم التقديم — ") + st.label : (isEn ? "Apply — one click" : "قدّم على الوظيفة")) +
    '</button>';
}

window.FA.renderJobsView = function () {
  var state = window.FA.store.getState();
  var spec = window.FA.spec;
  var store = window.FA.store;
  var isEn = state.lang === "en";
  var f = state.jobFilters;
  var d = state.workerOnboarding.draft;
  var profileReady = !!(d.nameAr && /^01[0125][0-9]{8}$/.test(String(d.phone || "").replace(/\s/g, "")));

  var allPosts = faAllJobPosts(state);
  var list = allPosts.filter(function (j) {
    if (f.zoneId !== "all" && j.zoneId !== f.zoneId) return false;
    if (f.roleId !== "all" && j.roleId !== f.roleId) return false;
    if (f.shiftId !== "all" && j.shiftId !== f.shiftId) return false;
    if (f.minSalary !== "all" && Number(j.salary) < Number(f.minSalary)) return false;
    if (f.search.trim()) {
      var hay = (j.factoryAr + " " + j.factoryEn + " " + store.getRoleLabel(j.roleId) + " " + (isEn ? j.skillsEn.join(" ") : j.skillsAr.join(" "))).toLowerCase();
      if (hay.indexOf(f.search.trim().toLowerCase()) === -1) return false;
    }
    return true;
  }).map(function (j) {
    return { job: j, score: (profileReady && !j.real) ? store.scoreJob(d, j) : null };
  });

  var myW = (window.FA.apps && window.FA.apps.myWorker) ? window.FA.apps.myWorker() : null;
  var realApps = myW ? window.FA.apps.mineCached() : null;
  if (myW && !realApps) window.FA.apps.listMine(function () { store.refresh(); });

  var applied = {};
  state.applications.forEach(function (a) { applied[a.jobId] = a; });
  var appliedReal = {};
  (realApps || []).forEach(function (a) { if (a && a.job_id) appliedReal[a.job_id] = a; });

  var me = myW || store.currentWorker();
  var myDis = faWorkerDisability(state);
  var myPlacements = me ? store.placementsForWorker(me.id) : [];
  if (myW && !window.FA.apps.placementsCached()) window.FA.apps.placements(function () { store.refresh(); });
  var myOpenFollowUp = myPlacements.reduce(function (n, p) {
    return n + (p.reports || []).filter(function (r) { return r.status === "review"; }).length;
  }, 0);

  var tabs =
    '<div class="portal-tabs">' +
      '<button type="button" class="portal-tab-btn ' + (state.jobsTab === "browse" ? "active" : "") + '" data-jobs-tab="browse">' + (isEn ? "Open jobs" : "الوظائف المتاحة") + ' · ' + allPosts.length + '</button>' +
      '<button type="button" class="portal-tab-btn ' + (state.jobsTab === "mine" ? "active" : "") + '" data-jobs-tab="mine">' + (isEn ? "My applications" : "طلباتي") + ' · ' + (realApps ? realApps.length : state.applications.length) + '</button>' +
      '<button type="button" class="portal-tab-btn ' + (state.jobsTab === "work" ? "active" : "") + '" data-jobs-tab="work">' + (isEn ? "My job & follow-up" : "شغلي ومتابعتي") + ' · ' + myPlacements.length +
        (myOpenFollowUp ? ' <span class="tab-dot">' + myOpenFollowUp + '</span>' : '') + '</button>' +
    '</div>';

  if (state.jobsTab === "work") {
    return renderWorkerWorkTab(state, isEn, me, myPlacements, tabs);
  }

  if (state.jobsTab === "mine" && realApps) {
    var realHtml = realApps.length
      ? '<div class="apps-list">' + realApps.map(function (a) {
          var st = faAppStatus(a, isEn);
          return '<div class="app-row">' +
            '<div><strong>' + faJ(a.job_title || "وظيفة") + '</strong>' +
            '<span class="muted-sm">' + faJ(a.facility_name || "") + ' • ' + faJ(String(a.created_at || "").slice(0, 10)) + '</span></div>' +
            '<span class="badge ' + st.cls + '">' + st.label + '</span>' +
          '</div>';
        }).join("") + '</div>'
      : '<div class="empty-state"><h3>' + (isEn ? "No applications yet" : "لا توجد طلبات مقدمة بعد") + '</h3><p>' +
        (isEn ? "Browse open jobs and apply with one click." : "تصفح الوظائف المتاحة وقدّم بضغطة واحدة.") + '</p></div>';
    return pageShell(isEn, tabs + realHtml);
  }

  if (state.jobsTab === "mine") {
    var appsHtml = state.applications.length
      ? '<div class="apps-list">' + state.applications.map(function (a) {
          return '<div class="app-row">' +
            '<div><strong>' + (isEn ? a.jobTitleEn : a.jobTitleAr) + '</strong>' +
            '<span class="muted-sm">' + a.id + ' • ' + a.createdAt + '</span></div>' +
            '<span class="badge badge-teal">' + (isEn ? "Sent to factory" : "أُرسل للمنشأة") + '</span>' +
          '</div>';
        }).join("") + '</div>'
      : '<div class="empty-state"><h3>' + (isEn ? "No applications yet" : "لا توجد طلبات مقدمة بعد") + '</h3><p>' +
        (isEn ? "Browse open jobs and apply with one click." : "تصفح الوظائف المتاحة وقدّم بضغطة واحدة.") + '</p></div>';
    return pageShell(isEn, tabs + appsHtml);
  }

  var filtersHtml =
    '<div class="filters-bar job-filters">' +
      '<div class="form-group"><label class="form-label" for="job-search">' + (isEn ? "Search" : "بحث") + '</label>' +
        '<input id="job-search" type="text" class="form-control" value="' + (f.search || "") + '" placeholder="' + (isEn ? "Factory, skill, trade" : "منشأة، مهارة، تخصص") + '" /></div>' +
      '<div class="form-group"><label class="form-label" for="job-zone">' + (isEn ? "Markaz" : "المركز") + '</label>' +
        '<select id="job-zone" class="form-control"><option value="all">' + (isEn ? "All markaz in Sohag" : "كل مراكز سوهاج") + '</option>' +
          window.FA.data.markaz.map(function (g) { return '<option value="' + g.id + '" ' + (f.zoneId === g.id ? "selected" : "") + '>' + (isEn ? g.en : g.ar) + '</option>'; }).join("") +
        '</select></div>' +
      '<div class="form-group"><label class="form-label" for="job-role">' + (isEn ? "Trade" : "التخصص") + '</label>' +
        '<select id="job-role" class="form-control"><option value="all">' + (isEn ? "All trades" : "كل التخصصات") + '</option>' +
          window.FA.data.roles.concat(spec.extraRoles).map(function (r) { return '<option value="' + r.id + '" ' + (f.roleId === r.id ? "selected" : "") + '>' + (isEn ? r.en : r.ar) + '</option>'; }).join("") +
          '<option value="other" ' + (f.roleId === "other" ? "selected" : "") + '>' + (isEn ? "Other" : "أخرى") + '</option>' +
        '</select></div>' +
      '<div class="form-group"><label class="form-label" for="job-shift">' + (isEn ? "Shift" : "الوردية") + '</label>' +
        '<select id="job-shift" class="form-control"><option value="all">' + (isEn ? "Any shift" : "أي وردية") + '</option>' +
          window.FA.data.shifts.map(function (s) { return '<option value="' + s.id + '" ' + (f.shiftId === s.id ? "selected" : "") + '>' + (isEn ? s.en : s.ar) + '</option>'; }).join("") +
        '</select></div>' +
      '<div class="form-group"><label class="form-label" for="job-salary">' + (isEn ? "Min pay" : "أقل راتب") + '</label>' +
        '<select id="job-salary" class="form-control">' +
          [["all", isEn ? "Any" : "أي"], ["5000", "5000+"], ["7000", "7000+"], ["9000", "9000+"]].map(function (o) {
            return '<option value="' + o[0] + '" ' + (f.minSalary === o[0] ? "selected" : "") + '>' + o[1] + '</option>';
          }).join("") +
        '</select></div>' +
    '</div>';

  var notice = profileReady ? "" :
    '<div class="alert alert-info"><span>' + (isEn
      ? "Register your profile first (about 3 minutes), then apply."
      : "سجّل ملفك الأول (3 دقايق) وبعدها قدّم.") + '</span>' +
      '<button type="button" class="btn btn-sm btn-primary" data-nav="worker">' + (isEn ? "Register my profile" : "سجّل ملفي دلوقتي") + '</button></div>';

  /* One tap from anywhere in the worker's area to the job he is in now. */
  var workBanner = myPlacements.length
    ? '<div class="alert alert-ok fu-work-banner">' +
        '<div><strong>' + (isEn ? "You are placed at " + state.factoryProfile.nameEn : "إنت متعيّن في " + state.factoryProfile.nameAr) + '</strong><br />' +
        (isEn
          ? "Rate the place and report a problem here. " + (myOpenFollowUp ? myOpenFollowUp + " report(s) are with the platform." : "Nothing is open right now.")
          : "قيّم المكان وبلّغ عن أي مشكلة. " + (myOpenFollowUp ? myOpenFollowUp + " بلاغ عند المنصة." : "مفيش حاجة مفتوحة دلوقتي.")) + '</div>' +
        '<button type="button" class="btn btn-sm btn-primary" data-jobs-tab="work">' + (isEn ? "Open my follow-up" : "افتح متابعتي") + '</button>' +
      '</div>'
    : "";

  var cards = list.length ? '<div class="jobs-grid">' + list.map(function (it) {
    var j = it.job;
    var a = applied[j.id];
    return '<article class="job-card">' +
      '<div class="job-head">' +
        '<div><h3 class="job-title">' + (j.real ? faJ(j.roleText) : store.getRoleLabel(j.roleId)) + '</h3>' +
          '<div class="job-factory">' + faJ(isEn ? j.factoryEn : j.factoryAr) + '</div></div>' +
        (j.real ? '<span class="badge badge-emerald">' + (isEn ? "Live" : "منشورة") + '</span>' : (j.__sample ? '<span class="badge badge-amber">' + (isEn ? "Sample" : "مثال") + '</span>' : '')) +
        (it.score !== null ? '<span class="match-ring small"><strong>' + it.score + '%</strong><span>' + (isEn ? "match" : "تطابق") + '</span></span>' : '') +
      '</div>' +
      '<div class="meta-chips">' +
        '<span class="meta-chip">\u{1F4CD} ' + store.getZoneLabel(j.zoneId) + ' — ' + store.getGovLabel(j.govId) + '</span>' +
        '<span class="meta-chip">\u{1F552} ' + (j.shiftId ? store.getShiftLabel(j.shiftId) : (isEn ? "Any shift" : "أي وردية")) + '</span>' +
        '<span class="meta-chip">\u{1F465} ' + j.count + ' ' + (isEn ? "workers" : "موظفين") + '</span>' +
      '</div>' +
      (function (fit) {
        if (!fit) return "";
        var tone = fit.tone === "warn" ? "rgba(245,158,11,.14)" : (fit.tone === "ok" ? "rgba(16,185,129,.12)" : "rgba(59,130,246,.12)");
        var icon = fit.tone === "warn" ? "\u26A0\uFE0F " : (fit.tone === "ok" ? "\u2705 " : "\u2139\uFE0F ");
        return '<div style="margin:8px 0 0;font-size:12.5px;line-height:1.65;padding:7px 10px;border-radius:10px;background:' + tone + ';">' +
          icon + (isEn ? fit.en : fit.ar) + '</div>';
      })(faDisabilityFit(j, myDis, store, isEn)) +
      '<div class="job-facts">' +
        '<div><span>' + (isEn ? "Pay" : "الأجر") + '</span><strong>' + Number(j.salary).toLocaleString("en-US") + (j.salaryType === "daily" ? (isEn ? " EGP / day" : " ج.م / يوم") : (isEn ? " EGP / month" : " ج.م / شهر")) + '</strong></div>' +
        '<div><span>' + (isEn ? "Hours" : "ساعات العمل") + '</span><strong>' + j.hours + '</strong></div>' +
        '<div><span>' + (isEn ? "Transport" : "المواصلات") + '</span><strong>' + (j.transport ? (isEn ? "Provided" : "متوفرة") : (isEn ? "Not provided" : "غير متوفرة")) + '</strong></div>' +
        '<div><span>' + (isEn ? "Insurance" : "التأمينات") + '</span><strong>' + (j.insurance ? (isEn ? "Registered" : "مسجل") : (isEn ? "Not registered" : "غير مسجل")) + '</strong></div>' +
      '</div>' +
      (j.real ? "" : window.FA.whyJob(isEn, j)) +
      '<details class="job-details"><summary>' + (isEn ? "Full details & interview info" : "التفاصيل الكاملة وبيانات المقابلة") + '</summary>' +
        '<ul class="job-detail-list">' +
          (j.real
            ? (j.description ? '<li><span>' + (isEn ? "Description" : "الوصف") + '</span><span>' + faJ(j.description) + '</span></li>' : '') +
              (j.hours ? '<li><span>' + (isEn ? "Work hours" : "ساعات العمل") + '</span><span>' + faJ(j.hours) + '</span></li>' : '')
            : '<li><span>' + (isEn ? "Required skills" : "المهارات المطلوبة") + '</span><span>' + (isEn ? j.skillsEn.join("، ") : j.skillsAr.join("، ")) + '</span></li>' +
              (j.reason ? '<li><span>' + (isEn ? "Hiring reason" : "سبب الحاجة") + '</span><span>' + store.getNeedReasonLabel(j.reason) + '</span></li>' : '') +
              (j.startDate ? '<li><span>' + (isEn ? "Start date" : "تاريخ بدء العمل") + '</span><span>' + j.startDate + '</span></li>' : '') +
              (j.interviewAddress ? '<li><span>' + (isEn ? "Interview address" : "عنوان المقابلة") + '</span><span>' + faJ(j.interviewAddress) + '</span></li>' : '') +
              ((isEn ? j.receiverEn : j.receiverAr) ? '<li><span>' + (isEn ? "Receiving person" : "مسؤول الاستقبال") + '</span><span>' + faJ(isEn ? j.receiverEn : j.receiverAr) + '</span></li>' : '')) +
        '</ul>' +
        '<div class="job-verify-line">' +
          (j.real
            ? '<span class="badge badge-emerald">' + (isEn ? "Posted by the facility" : "منشورة من المنشأة") + '</span>'
            : (j.verified ? '<span class="badge badge-emerald">' + (isEn ? "Registry & location verified" : "السجل والموقع موثقان") + '</span>'
                          : '<span class="badge badge-amber">' + (isEn ? "Verification in progress" : "التحقق جارٍ") + '</span>')) +
          '<span class="muted-sm">' + (isEn ? "Posted " : "نُشر ") + faJ(j.postedAt) + '</span>' +
        '</div>' +
        (j.real ? faApplyBtn(j, appliedReal[j.realId], isEn) : "") +
      '</details>' +
      (j.real
        ? faApplyBtn(j, appliedReal[j.realId], isEn) +
          '<p class="muted-sm" style="margin:8px 0 0;text-align:center;">' + (isEn ? "The facility published this job itself." : "الوظيفة دي منشورة من المنشأة نفسها على المنصة.") + '</p>'
        : '<button type="button" class="btn ' + (a ? "btn-outline" : "btn-primary") + ' btn-block" data-apply-job="' + j.id + '" ' + (a ? "disabled" : "") + '>' +
          (a ? (isEn ? "Applied — " + a.id : "تم التقديم — " + a.id) : (isEn ? "Apply — one click" : "قدّم على الوظيفة")) +
          '</button>') +
    '</article>';
  }).join("") + '</div>'
    : '<div class="empty-state"><h3>' + (isEn ? "No jobs match these filters" : "لا توجد وظائف مطابقة لهذه الفلاتر") + '</h3>' +
      '<button type="button" class="btn btn-outline" data-action="reset-job-filters">' + (isEn ? "Reset filters" : "إعادة ضبط الفلاتر") + '</button></div>';

  return pageShell(isEn, tabs + workBanner + notice + filtersHtml + cards);
};

/* The worker's own area: his placements, his rating of the place, his reports,
   and the platform's status on every one of them. */
function renderWorkerWorkTab(state, isEn, me, myPlacements, tabs) {
  var store = window.FA.store;
  var fu = window.FA.fu;

  var withPlacements = state.workers.filter(function (w) {
    return store.placementsForWorker(w.id).length > 0;
  });
  var switcher = '<div class="sim-strip fu-switch">' +
    '<span class="badge badge-amber">' + (isEn ? "Demo" : "تجريبي") + '</span>' +
    '<label for="fu-worker-switch" class="muted-sm" style="margin:0;">' + (isEn ? "View this screen as: " : "شوف الشاشة دي كموظف: ") + '</label>' +
    '<select id="fu-worker-switch" class="form-control" style="max-width:280px;">' +
      withPlacements.map(function (w) {
        return '<option value="' + w.id + '" ' + (me && w.id === me.id ? "selected" : "") + '>' + (isEn ? w.nameEn : w.nameAr) + '</option>';
      }).join("") +
    '</select></div>';

  var inner;
  if (!me || !myPlacements.length) {
    inner = '<div class="empty-state">' +
      '<h3>' + (isEn ? "No placement yet" : "لسه مفيش تعيين") + '</h3>' +
      '<p>' + (isEn
        ? "When a factory hires you, you rate the place and report any problem here."
        : 'لما منشأة بتعيّنك، بتقيّم المكان وتبلّغ عن أي مشكلة من هنا.') + '</p>' +
      '<button type="button" class="btn btn-primary" data-jobs-tab="browse">' + (isEn ? "Browse open jobs" : "تصفح الوظائف") + '</button>' +
    '</div>';
  } else {
    inner = '<div class="fu-list">' + myPlacements.map(function (p) {
      return fu.placementCard(p, "worker", state, isEn);
    }).join("") + '</div>';
  }

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head">' +
      '<h1 class="page-title">' + (isEn ? "My job, and the follow-up on it" : "شغلي، ومتابعتي عليه") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "One screen per placement: what the factory said about you, what you say about the place, and where each report stands."
        : 'شاشة لكل تعيين: رأي المنشأة فيك، ورأيك في المكان، ووصل لفين كل بلاغ.') + '</p>' +
    '</div>' +
    tabs + switcher +
    fu.promiseStrip(isEn) +
    (me ? fu.workerStandingCard(me, isEn) : "") +
    inner +
  '</div></section>';
}

function pageShell(isEn, inner) {
  var steps = isEn
    ? ["Register your profile (free)", "Apply to the job with one click", "The factory calls you and sets the interview"]
    : ["سجّل ملفك", "قدّم على الوظيفة بضغطة واحدة", "المنشأة بتكلمك وتحدد المقابلة"];
  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head">' +
      '<h1 class="page-title">' + (isEn ? "Jobs open right now" : "شغل متاح دلوقتي") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "Pay, shift, area and interview address on every post. Applying is free."
        : "الأجر والوردية والمنطقة وعنوان المقابلة مكتوبين على كل إعلان.") + '</p>' +
      '<ol class="inline-steps">' +
        steps.map(function (st, i) {
          return '<li><span class="mini-num">' + (i + 1) + '</span><span>' + st + '</span></li>';
        }).join("") +
      '</ol>' +
    '</div>' + inner + '</div></section>';
}

window.FA.renderGovernoratesView = function () {
  var state = window.FA.store.getState();
  var store = window.FA.store;
  var isEn = state.lang === "en";
  var markaz = window.FA.data.markaz;

  /* التغطية بتعد الوظائف الحقيقية المنشورة في كل مركز */
  if (window.FA.jobsReal) {
    window.FA.jobsReal.list(function () {
      if (window.FA.store.getState().view === "governorates" && window.FA.store.refresh) window.FA.store.refresh();
    });
  }
  var counts = {};
  ((window.FA.jobsReal && window.FA.jobsReal.cached()) || []).forEach(function (j) {
    var z = j.zone_id || "";
    if (z) counts[z] = (counts[z] || 0) + 1;
  });

  function tile(m) {
    var n = counts[m.id] || 0;
    return '<button type="button" class="gov-tile ' + (n ? "has-jobs" : "") + '" data-markaz-pick="' + m.id + '">' +
      '<span class="gov-name">' + (isEn ? m.en : m.ar) + '</span>' +
      '<span class="gov-count">' + (n ? n + (isEn ? " openings" : " فرصة") : (isEn ? "no posts yet" : "لا إعلانات")) + '</span>' +
    '</button>';
  }

  var withJobs = markaz.filter(function (m) { return counts[m.id]; });
  var rest = markaz.filter(function (m) { return !counts[m.id]; });

  return '<section class="section-sm"><div class="container">' +
    '<div class="page-head">' +
      '<h1 class="page-title">' + (isEn ? "Coverage inside Sohag" : "التغطية جوه محافظة سوهاج") + '</h1>' +
      '<p class="page-sub">' + (isEn
        ? "The platform works in Sohag only for now, and matching prefers the same markaz."
        : "المنصة شغالة في سوهاج بس دلوقتي، والمطابقة بتفضّل نفس المركز.") + '</p>' +
    '</div>' +
    '<div class="card"><h2 class="card-title">' + (isEn ? "Markaz with open posts" : "مراكز فيها وظائف متاحة") + '</h2>' +
      '<div class="gov-grid">' + withJobs.map(tile).join("") + '</div></div>' +
    '<div class="card" style="margin-top:18px;"><h2 class="card-title">' + (isEn ? "Rest of Sohag" : "باقي مراكز سوهاج") + '</h2>' +
      '<p class="muted-sm">' + (isEn ? "Coverage opens as factories and workers register in each markaz." : "التغطية بتتفتح مع تسجيل المنشآت والموظفين في كل مركز.") + '</p>' +
      '<div class="gov-grid">' + rest.map(tile).join("") + '</div></div>' +
  '</div></section>';
};
