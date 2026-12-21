/* «ملفي» — the worker's own page, for the device that holds his record.
   The key that proves the record is his lives in this browser only. */
(function () {
  window.FA = window.FA || {};

  function mineMap() {
    try { return JSON.parse(localStorage.getItem("forsatak_my_worker") || "{}"); } catch (e) { return {}; }
  }

  function findWorker(id) {
    var list = (window.FA.store.getState().workers || []);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  var WORK_TYPES = {
    factory: { ar: "شغل في منشأة", en: "Work in a facility" },
    daily: { ar: "شغل باليومية", en: "Daily work" },
    student: { ar: "شغل وأنا طالب", en: "Work while studying" },
    disability: { ar: "شغل يناسب إعاقتي", en: "Work that fits my disability" },
    any: { ar: "أي شغل متاح", en: "Any work" }
  };

  function row(label, value) {
    return '<div class="myf-row"><span class="myf-k">' + label + '</span><span class="myf-v">' + value + '</span></div>';
  }

  window.FA.renderMyFileView = function () {
    var st = window.FA.store.getState();
    var isEn = st.lang === "en";
    var mine = mineMap();
    var ids = Object.keys(mine);

    var head =
      '<section class="section myf"><div class="container">' +
        '<div class="section-head"><h1 class="section-title">' + (isEn ? "My file" : "ملفي") + '</h1></div>';

    if (!ids.length) {
      /* no record on this device — say it plainly, do not show an empty page */
      return head +
        '<div class="card myf-empty">' +
          '<h3>' + (isEn ? "This phone does not hold a file" : "الجهاز ده مفيهوش ملف") + '</h3>' +
          '<p>' + (isEn
            ? "A worker's file opens on the phone he registered from. If you registered from another phone, open the site there. If you have not registered yet, it takes one page."
            : "ملف الموظف بيتفتح على الموبايل اللي سجّل بيه. لو سجّلت من موبايل تاني، افتح الموقع من هناك. ولو لسه ما سجّلتش، التسجيل صفحة واحدة.") + '</p>' +
          '<div class="myf-actions">' +
            '<button type="button" class="btn btn-primary" data-nav="worker">' + (isEn ? "Register my file" : "سجّل ملفك") + '</button>' +
            '<button type="button" class="btn btn-outline" data-nav="support">' + (isEn ? "I registered on another phone" : "سجّلت من موبايل تاني") + '</button>' +
          '</div>' +
        '</div></div></section>';
    }

    var cards = ids.map(function (id) {
      var w = findWorker(id);
      if (!w) {
        return '<div class="card myf-card">' +
          '<div class="myf-card-head"><strong>' + id + '</strong></div>' +
          '<p class="muted-sm">' + (isEn
            ? "This device remembers a file with this number, but its details are not here any more (the browser was cleared, or it was opened in another browser). Register again from this phone and the platform will match the record by the national ID."
            : "الجهاز فاكر إن فيه ملف بالرقم ده، بس بياناته مش موجودة هنا (اتمسح من المتصفح أو اتفتح من متصفح تاني). سجّل تاني من الجهاز ده والمنصة هتطابق الملف بالرقم القومي.") + '</p>' +
          '<div class="myf-actions"><button type="button" class="btn btn-primary" data-nav="worker">' + (isEn ? "Register again" : "سجّل تاني") + '</button></div>' +
        '</div>';
      }
      var wt = WORK_TYPES[w.workType] ? (isEn ? WORK_TYPES[w.workType].en : WORK_TYPES[w.workType].ar) : (w.workType || "—");
      var zone = "", role = "";
      try { zone = window.FA.store.getZoneLabel(w.zoneId || w.city) || (w.city || "—"); } catch (e) { zone = w.city || "—"; }
      try { role = window.FA.store.getRoleLabel(w.roleId) || (w.roleId || "—"); } catch (e) { role = w.roleId || "—"; }
      return '<div class="card myf-card">' +
        '<div class="myf-card-head">' +
          '<div><strong>' + (w.nameAr || "—") + '</strong><span class="muted-sm">' + (w.phone || "") + '</span>' +
            (w.status === "pending"
              ? '<span class="badge badge-amber" style="margin-inline-start:8px;">' + (isEn ? "Under review" : "قيد المراجعة") + '</span>'
              : w.status === "rejected"
                ? '<span class="badge badge-rose" style="margin-inline-start:8px;">' + (isEn ? "Rejected" : "مرفوض") + '</span>'
                : '') +
          '</div>' +
          (w.reviewed ? '<span class="badge">' + (isEn ? "reviewed" : "اتُراجع") + (w.reviewedAt ? " · " + w.reviewedAt : "") + '</span>' : '') +
        '</div>' +
        (w.status === "pending"
          ? '<p class="muted-sm myf-note" style="background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:8px 10px;">' +
            (isEn ? "Your file is under review. Facilities do not see it yet, and we will tell you as soon as it is accepted."
                  : "ملفك تحت المراجعة. المنشآت مش شايفاه لسه، وهنبلغك أول ما يتقبل.") + '</p>'
          : w.status === "rejected"
            ? '<p class="muted-sm myf-note" style="background:#fff7f6;border:1px solid #fca5a5;border-radius:10px;padding:8px 10px;">' +
              (isEn ? "Your file was not accepted." : "ملفك مترفضش.") +
              (w.rejectReason ? " " + (isEn ? "Reason: " : "السبب: ") + w.rejectReason : "") +
              (isEn ? " You can correct your details and send it again." : " تقدر تصلّح بياناتك وتبعته تاني.") + '</p>'
            : "") +
        row(isEn ? "Trade" : "الصنعة", role) +
        row(isEn ? "Experience" : "الخبرة", (function () {
          var yrs = (typeof window.FA.totalExperienceYears === "function") ? window.FA.totalExperienceYears(w) : (Number(w.experienceYears) || 0);
          if (!yrs) return isEn ? "First job" : "أول شغل";
          return yrs + (isEn ? " yrs" : " سنة");
        })()) +
        (Array.isArray(w.experiences) && w.experiences.length
          ? '<div class="exp-saved">' + w.experiences.map(function (x) {
              var dur = window.FA.expYearsLabel ? window.FA.expYearsLabel(x.years, x.months, isEn) : "";
              return '<div class="exp-saved-row"><b>' + (x.place || "—") + '</b><span>' +
                ((window.FA.store.getRoleLabel && x.roleId) ? window.FA.store.getRoleLabel(x.roleId) : "") +
                (dur ? " · " + dur : "") + '</span></div>';
            }).join("") + '</div>'
          : "") +
        row(isEn ? "Markaz" : "المركز", zone) +
        row(isEn ? "Looking for" : "بدوّر على", wt) +
        row(isEn ? "Availability" : "التوافر", w.availableNow === false ? (isEn ? "Not now" : "مش متاح دلوقتي") : (isEn ? "Available now" : "متاح فوراً")) +
        '<p class="muted-sm myf-note">' + (isEn
          ? "A facility sees your trade, markaz, experience and distance only. It never sees your name or number; it asks for the contact and the platform opens it."
          : "المنشأة بتشوف صنعتك ومركزك وخبرتك والمسافة بس. مش بتشوف اسمك ولا رقمك — بتطلب التواصل والمنصة تفتحه.") + '</p>' +
        '<div class="myf-actions">' +
          '<button type="button" class="btn btn-primary" data-myfile-edit="' + id + '">' + (isEn ? "Correct my details" : "عدّل بياناتي") + '</button>' +
          '<button type="button" class="btn btn-outline" data-nav="jobs">' + (isEn ? "Jobs that fit" : "وظائف تناسبني") + '</button>' +
        '</div>' +
      '</div>';
    }).join("");

    return head + cards + '</div></section>';
  };

  /* open the one-page form, already filled from the saved record */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-myfile-edit]") : null;
    if (!b) return;
    var id = b.getAttribute("data-myfile-edit");
    var w = findWorker(id);
    var mine = mineMap();
    var wo = window.FA.store.getState().workerOnboarding;
    if (w) {
      window.FA.store.updateWorkerDraft({
        nameAr: w.nameAr || "", phone: w.phone || "", nationalId: w.nationalId || "",
        roleId: w.roleId || "", experienceYears: w.experienceYears || 0,
        city: w.city || "", zoneId: w.zoneId || "sohag_city",
        workType: w.workType || "any", daysPerWeek: w.daysPerWeek || "",
        studyTime: w.studyTime || "morning", comfortNote: w.comfortNote || "",
        prevWorkPlaces: w.prevWorkPlaces || "", education: w.education || "read_write",
        cardAddress: w.cardAddress || "", sameAsCard: w.sameAsCard ? "yes" : "no",
        skillsInput: (w.skillsAr || []).join("، "),
        availability: w.availableNow === false ? "later" : "immediate"
      });
    }
    wo.editRef = id;
    wo.editKey = mine[id] || null;
    wo.submittedWorkerId = null;
    wo.errors = [];
    window.FA.store.setView("worker");
  });
})();
