/* «ملفي» — ملف العامل الحقيقي من قاعدة المنصة.
   المفتاح اللي على الجهاز (ref + editKey) هو اللي بيفتح التسجيل، وكل حاجة
   مربوطة بيه بتتقري من القاعدة: الطلبات، التعيينات، التقييمات، التدريب،
   التذاكر، عروض التبادل. مفيش حاجة من نسخة الجهاز. */
(function () {
  window.FA = window.FA || {};

  var SUPA_URL = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var SUPA_KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  var data = null;       /* {reg, applications, placements, ratings_in, ratings_out, training, tickets, offers} */
  var state = "idle";    /* idle | loading | ready | notfound | error */
  var triedFor = "";

  function mineMap() {
    try { return JSON.parse(localStorage.getItem("forsatak_my_worker") || "{}") || {}; } catch (e) { return {}; }
  }

  function esc(v) {
    var s = (v === undefined || v === null) ? "" : String(v);
    if (s === "undefined" || s === "null" || s === "NaN") s = "";
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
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

  var STAGE = {
    contacted: { ar: "اتواصل معاك", en: "Contacted" },
    interview: { ar: "مقابلة", en: "Interview" },
    hired: { ar: "اتعيّنت", en: "Hired" },
    working: { ar: "شغال", en: "Working" },
    ended: { ar: "خلص", en: "Ended" },
    problem: { ar: "فيه مشكلة", en: "Problem" },
    cancelled: { ar: "ملغي", en: "Cancelled" }
  };

  /* صف اسم/قيمة: الاسم على جنب والقيمة على الجنب التاني بمسافة بينهم،
     من غير ما نعتمد على ملف ستايل مش محمّل */
  function row(label, value) {
    return '<div class="myf-row" style="display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:6px 0;">' +
      '<span class="myf-k" style="flex:0 0 auto;color:var(--text-muted);">' + label + '</span>' +
      '<span class="myf-v" style="flex:1 1 auto;text-align:end;font-weight:600;word-break:break-word;">' + value + '</span></div>';
  }

  function api(path, body, cb) {
    fetch(SUPA_URL + "/rest/v1/" + path, {
      method: "POST",
      headers: { apikey: SUPA_KEY, Authorization: "Bearer " + SUPA_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) {}
        cb({ ok: r.ok, status: r.status, data: d });
      });
    }).catch(function () { cb({ ok: false, status: 0, data: null }); });
  }

  function load(ref, key, force) {
    var sig = ref + "|" + key;
    if (!force && (state === "loading" || (triedFor === sig && (state === "ready" || state === "notfound")))) return;
    triedFor = sig;
    state = "loading";
    redraw();
    api("rpc/worker_file", { p_ref: ref, p_key: key }, function (r) {
      if (r.ok && r.data && r.data.ok) { data = r.data; state = "ready"; }
      else if (r.ok && r.data && r.data.error === "notfound") { data = null; state = "notfound"; }
      else { data = null; state = "error"; }
      redraw();
    });
  }

  function redraw() {
    var S = window.FA.store;
    if (S && S.refresh) S.refresh();
  }

  function section(title, body, nav, navLabel, isEn) {
    return '<div class="card myf-card" style="margin-top:16px;">' +
      '<div class="myf-card-head"><div><strong>' + title + '</strong></div>' +
        (nav ? '<button type="button" class="btn btn-sm btn-outline" data-nav="' + nav + '">' + navLabel + '</button>' : '') +
      '</div>' + body + '</div>';
  }

  function emptyLine(text) { return '<p class="muted-sm">' + text + '</p>'; }

  window.FA.renderMyFileView = function () {
    var st = window.FA.store.getState();
    var isEn = st.lang === "en";
    var mine = mineMap();
    var ids = Object.keys(mine);

    var head =
      '<section class="section myf"><div class="container">' +
        '<div class="section-head"><h1 class="section-title">' + (isEn ? "My file" : "ملفي") + '</h1></div>';

    /* مفيش ملف على الجهاز — نفس الكلام اللي كان */
    if (!ids.length) {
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

    var ref = ids[0], key = mine[ref];
    if (state === "idle" || triedFor !== ref + "|" + key) { load(ref, key); }

    if (state === "loading" || state === "idle") {
      return head + '<div class="card myf-card"><p class="muted-sm">' +
        (isEn ? "Opening your file from the platform…" : "بنجيب ملفك من المنصة…") + '</p></div></div></section>';
    }

    if (state === "notfound" || state === "error") {
      return head +
        '<div class="card myf-empty">' +
          '<h3>' + (isEn ? "We could not open your file" : "مقدرناش نفتح ملفك") + '</h3>' +
          '<p>' + (isEn
            ? "This phone remembers a file number, but the platform does not hold a record for it. Register again from this phone and the platform will match it by your national ID."
            : "الجهاز فاكر رقم ملف، بس مفيش تسجيل بالرقم ده في المنصة. سجّل تاني من الجهاز ده والمنصة هتطابق الملف بالرقم القومي.") + '</p>' +
          '<div class="myf-actions">' +
            '<button type="button" class="btn btn-primary" data-nav="worker">' + (isEn ? "Register my file" : "سجّل ملفك") + '</button>' +
            '<button type="button" class="btn btn-outline" data-nav="support">' + (isEn ? "Ask the platform" : "كلّم الدعم") + '</button>' +
          '</div>' +
        '</div></div></section>';
    }

    var reg = data.reg || {};
    var rec = reg.record || {};
    var status = String(rec.status || "approved");
    var wt = WORK_TYPES[rec.workType] ? (isEn ? WORK_TYPES[rec.workType].en : WORK_TYPES[rec.workType].ar) : (rec.workType || "—");
    var zone = reg.markaz || rec.city || "—";
    var role = rec.roleText || "";
    if (!role && rec.roleId) { try { role = window.FA.store.getRoleLabel(rec.roleId) || rec.roleId; } catch (e) { role = rec.roleId; } }
    if (!role) role = "—";

    /* ---- بياناتي ---- */
    var details =
      '<div class="myf-card-head">' +
        '<div><strong>' + esc(reg.name || rec.nameAr || "—") + '</strong><span class="muted-sm">' + esc(reg.phone || rec.phone || "") + '</span>' +
          (status === "pending"
            ? '<span class="badge badge-amber" style="margin-inline-start:8px;">' + (isEn ? "Under review" : "قيد المراجعة") + '</span>'
            : status === "rejected"
              ? '<span class="badge badge-rose" style="margin-inline-start:8px;">' + (isEn ? "Rejected" : "مرفوض") + '</span>'
              : '') +
        '</div>' +
        (rec.reviewed ? '<span class="badge">' + (isEn ? "reviewed" : "اتُراجع") + (rec.reviewedAt ? " · " + esc(String(rec.reviewedAt).slice(0, 10)) : "") + '</span>' : '') +
      '</div>' +
      (status === "pending"
        ? '<p class="muted-sm myf-note" style="background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:8px 10px;">' +
          (isEn ? "Your file is under review. Facilities do not see it yet, and we will tell you as soon as it is accepted."
                : "ملفك تحت المراجعة. المنشآت مش شايفاه لسه، وهنبلغك أول ما يتقبل.") + '</p>'
        : status === "rejected"
          ? '<p class="muted-sm myf-note" style="background:#fff7f6;border:1px solid #fca5a5;border-radius:10px;padding:8px 10px;">' +
            (isEn ? "Your file was not accepted." : "ملفك مترفضش.") +
            (rec.rejectReason ? " " + (isEn ? "Reason: " : "السبب: ") + esc(rec.rejectReason) : "") + '</p>'
          : "") +
      row(isEn ? "Trade" : "الصنعة", esc(role)) +
      row(isEn ? "Experience" : "الخبرة", (function () {
        var yrs = Number(rec.experienceYears) || 0;
        return yrs ? yrs + (isEn ? " yrs" : " سنة") : (isEn ? "First job" : "أول شغل");
      })()) +
      (rec.skillsAr ? row(isEn ? "Skills" : "المهارات", esc(rec.skillsAr)) : "") +
      row(isEn ? "Markaz" : "المركز", esc(zone)) +
      row(isEn ? "Looking for" : "بدوّر على", esc(wt)) +
      row(isEn ? "Verification" : "التحقق", rec.verified || rec.idChecked
        ? (isEn ? "ID checked" : "البطاقة اتأكدت")
        : (isEn ? "Not verified yet" : "لسه ما اتأكدش")) +
      row(isEn ? "Registered" : "تاريخ التسجيل", esc(String(reg.created_at || "").slice(0, 10))) +
      '<div class="myf-actions">' +
        '<button type="button" class="btn btn-primary" data-myfile-edit="' + esc(ref) + '">' + (isEn ? "Correct my details" : "عدّل بياناتي") + '</button>' +
      '</div>';

    /* ---- طلباتي ---- */
    var apps = (data.applications || []);
    var appsBody = apps.length
      ? '<div class="apps-list">' + apps.map(function (a) {
          var s = String(a.status || "pending");
          return '<div class="app-row"><div><strong>' + esc(a.job_title || a.job_id || "") + '</strong>' +
            '<span class="muted-sm">' + esc(a.facility_name || "") + ' • ' + esc(String(a.created_at || "").slice(0, 10)) + '</span></div>' +
            '<span class="badge ' + (s === "accepted" ? "badge-emerald" : s === "rejected" ? "badge-amber" : "badge-teal") + '">' +
            (s === "accepted" ? (isEn ? "Accepted" : "مقبول") : s === "rejected" ? (isEn ? "Rejected" : "مرفوض") : (isEn ? "Pending" : "في الانتظار")) +
            '</span></div>';
        }).join("") + '</div>'
      : emptyLine(isEn ? "No applications yet." : "مفيش طلبات لسه.");

    /* ---- شغلي ومتابعتي ---- */
    var plc = (data.placements || []);
    var plcBody = plc.length
      ? '<div class="apps-list">' + plc.map(function (p) {
          var s = String(p.stage || "contacted");
          var lab = STAGE[s] ? (isEn ? STAGE[s].en : STAGE[s].ar) : s;
          return '<div class="app-row"><div><strong>' + esc(p.factory_name || p.factory_ref || "") + '</strong>' +
            '<span class="muted-sm">' + esc(String(p.start_date || p.created_at || "").slice(0, 10)) + '</span></div>' +
            '<span class="badge badge-teal">' + esc(lab) + '</span></div>';
        }).join("") + '</div>'
      : emptyLine(isEn ? "No placement yet." : "مفيش تعيين لسه.");

    /* ---- تقييماتي ---- */
    function ratingRows(list, noneText) {
      if (!list.length) return emptyLine(noneText);
      return '<div class="apps-list">' + list.map(function (r) {
        var score = r.score === null || r.score === undefined ? "" : String(r.score) + " / 5";
        return '<div class="app-row"><div><strong>' + esc(score || (isEn ? "Rating" : "تقييم")) + '</strong>' +
          '<span class="muted-sm">' + esc(String(r.created_at || "").slice(0, 10)) + (r.note ? ' • ' + esc(r.note) : '') + '</span></div>' +
          '<span class="badge badge-emerald">' + (r.by_side === "facility" ? (isEn ? "From the facility" : "من المنشأة") : (isEn ? "From you" : "منك")) + '</span></div>';
      }).join("") + '</div>';
    }
    var rIn = (data.ratings_in || []), rOut = (data.ratings_out || []);
    var ratingsBody =
      '<p class="muted-sm" style="margin:0 0 6px;">' + (isEn ? "What facilities said about you" : "اللي المنشآت قالته عنك") + '</p>' +
      ratingRows(rIn, isEn ? "No rating from a facility yet." : "مفيش تقييم من منشأة لسه.") +
      '<p class="muted-sm" style="margin:14px 0 6px;">' + (isEn ? "What you said about the places" : "اللي قلته عن الأماكن") + '</p>' +
      ratingRows(rOut, isEn ? "You have not rated a place yet." : "لسه ما قيّمتش مكان.");

    /* ---- التدريب ---- */
    var tr = (data.training || []);
    var trBody = tr.length
      ? '<div class="apps-list">' + tr.map(function (t) {
          var s = String(t.status || "pending");
          var lab = s === "accepted" ? (isEn ? "Accepted" : "مقبول") : s === "declined" ? (isEn ? "Declined" : "مرفوض") : s === "done" ? (isEn ? "Completed" : "خلصت") : (isEn ? "Pending review" : "في انتظار المراجعة");
          return '<div class="app-row"><div><strong>' + esc(t.program_title || t.program_id) + '</strong>' +
            '<span class="muted-sm">' + esc(String(t.created_at || "").slice(0, 10)) + '</span></div>' +
            '<span class="badge ' + (s === "pending" ? "badge-amber" : s === "declined" ? "badge-amber" : "badge-emerald") + '">' + lab + '</span></div>';
        }).join("") + '</div>'
      : emptyLine(isEn ? "No training request yet." : "مفيش طلب تدريب لسه.");

    /* ---- الدعم ---- */
    var tk = (data.tickets || []);
    var tkBody = tk.length
      ? '<div class="apps-list">' + tk.map(function (t) {
          var s = String(t.status || "open");
          var lab = s === "open" ? (isEn ? "Open" : "مفتوحة") : s === "closed" ? (isEn ? "Closed" : "مقفولة") : (isEn ? "Answered" : "تم الرد");
          return '<div class="app-row"><div><strong>' + esc(t.subject) + '</strong>' +
            '<span class="muted-sm">' + esc(String(t.created_at || "").slice(0, 10)) + '</span>' +
            (t.reply ? '<span class="muted-sm">' + (isEn ? "Reply: " : "الرد: ") + esc(t.reply) + '</span>' : '') + '</div>' +
            '<span class="badge ' + (s === "open" ? "badge-amber" : s === "closed" ? "badge-emerald" : "badge-teal") + '">' + lab + '</span></div>';
        }).join("") + '</div>'
      : emptyLine(isEn ? "No tickets yet." : "مفيش تذاكر لسه.");

    /* ---- التبادل ---- */
    var of = (data.offers || []);
    var ofBody = of.length
      ? '<div class="apps-list">' + of.map(function (o) {
          var s = String(o.status || "pending");
          var lab = s === "approved" ? (isEn ? "Published" : "منشور في التبادل") : s === "rejected" ? (isEn ? "Rejected" : "مرفوض") : (isEn ? "Waiting for approval" : "في انتظار موافقة المنصة");
          return '<div class="app-row"><div><strong>' + esc(o.role_text || o.role_id) + ' — ' + esc(o.surplus) + (isEn ? " workers" : " موظف") + '</strong>' +
            '<span class="muted-sm">' + esc(o.zone_id || "") + ' • ' + esc(String(o.created_at || "").slice(0, 10)) + '</span></div>' +
            '<span class="badge ' + (s === "approved" ? "badge-emerald" : s === "rejected" ? "badge-amber" : "badge-teal") + '">' + lab + '</span></div>';
        }).join("") + '</div>'
      : emptyLine(isEn ? "No offers yet." : "مفيش عروض لسه.");

    return head +
      section(isEn ? "My details" : "بياناتي", details, "jobs", isEn ? "Jobs that fit" : "وظائف تناسبني", isEn) +
      section(isEn ? "My applications" : "طلباتي", appsBody, "jobs", isEn ? "Open jobs" : "افتح الوظائف", isEn) +
      section(isEn ? "My work and follow-up" : "شغلي ومتابعتي", plcBody, "jobs", isEn ? "Follow up" : "تابع", isEn) +
      section(isEn ? "My ratings" : "تقييماتي", ratingsBody, "jobs", isEn ? "My record" : "سجلي", isEn) +
      section(isEn ? "Training" : "التدريب", trBody, "training", isEn ? "Training page" : "صفحة التدريب", isEn) +
      section(isEn ? "Support" : "الدعم", tkBody, "support", isEn ? "Support page" : "صفحة الدعم", isEn) +
      section(isEn ? "Exchange" : "التبادل", ofBody, "exchange", isEn ? "Exchange page" : "صفحة التبادل", isEn) +
      '</div></section>';
  };

  /* عدّل بياناتي — نفس الفورم المليان من التسجيل الحقيقي */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-myfile-edit]") : null;
    if (!b) return;
    var id = b.getAttribute("data-myfile-edit");
    var w = findWorker(id);
    var rec = (data && data.reg && data.reg.record) || {};
    var mine = mineMap();
    var wo = window.FA.store.getState().workerOnboarding;
    var src = w || rec;
    window.FA.store.updateWorkerDraft({
      nameAr: src.nameAr || src.name || "", phone: src.phone || "", nationalId: src.nationalId || "",
      roleId: src.roleId || "", experienceYears: src.experienceYears || 0,
      city: src.city || "", zoneId: src.zoneId || "sohag_city",
      workType: src.workType || "any", daysPerWeek: src.daysPerWeek || "",
      studyTime: src.studyTime || "morning", comfortNote: src.comfortNote || "",
      prevWorkPlaces: src.prevWorkPlaces || "", education: src.education || "read_write",
      cardAddress: src.cardAddress || "", sameAsCard: src.sameAsCard ? "yes" : "no",
      skillsInput: (typeof src.skillsAr === "string" ? src.skillsAr : (src.skillsAr || []).join("، ")),
      availability: src.availableNow === false ? "later" : "immediate"
    });
    wo.editRef = id;
    wo.editKey = mine[id] || null;
    wo.submittedWorkerId = null;
    wo.errors = [];
    window.FA.store.setView("worker");
  });
})();
