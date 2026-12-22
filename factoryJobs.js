/* ==========================================================================
   تاب «وظائفي» في شاشة المنشأة — نشر وظيفة حقيقية، ومتابعة اللي نشرته.
   الوظيفة بتتكتب في جدول public.jobs وبتظهر على الرئيسية لكل زائر، وبتوصل
   في لوحة الإدارة. من هنا كمان المنشأة تقفل وظيفتها أو تفتحها تاني.
   ========================================================================== */
(function () {
  window.FA = window.FA || {};

  var draft = { title: "", zone: "", wage: "", shift: "", count: "", hours: "", desc: "" };
  var errs = [];
  var flash = "";
  var fail = "";
  var busy = false;

  function esc(v) {
    var s = (v === undefined || v === null) ? "" : String(v);
    if (s === "undefined" || s === "null") s = "";
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function L(isEn, ar, en) { return isEn ? en : ar; }
  function fmt(d) { return d ? String(d).slice(0, 10) : ""; }
  function money(n) {
    var v = Number(n) || 0;
    return v.toLocaleString("en-US");
  }
  function err(k) { return errs.indexOf(k) !== -1; }

  function facilityRef(state) {
    var p = state.factoryProfile || {};
    return p.regRef || ((state.requests || [])[0] || {}).id || "";
  }

  function zones(isEn) {
    return (window.FA.data.markaz || []).map(function (z) {
      return { id: z.id, label: isEn ? z.en : z.ar };
    });
  }

  function formHtml(state, isEn) {
    var p = state.factoryProfile || {};
    var ref = facilityRef(state);
    if (!ref) {
      return '<div class="rv-empty">' + L(isEn,
        "محتاجين تسجّل المنشأة الأول عشان تقدر تنشر وظيفة.",
        "Register the establishment first, then you can post a job.") + '</div>';
    }
    var z = draft.zone || p.zoneId || "sohag_city";
    return '<form id="job-publish" class="card" novalidate style="margin-bottom:16px;">' +
      '<h2 class="card-title" style="margin:0 0 4px;">' + L(isEn, "انشر وظيفة", "Post a job") + '</h2>' +
      '<p class="muted-sm" style="margin:0 0 14px;">' + L(isEn,
        "أربع خانات وبس. الوظيفة بتروح للإدارة، وبعد الموافقة بتظهر على صفحة الوظائف لكل الناس.",
        "Four fields only. The job goes to the admin, and after approval it shows on the jobs page for everyone.") + '</p>' +
      (flash ? '<div class="alert alert-ok" style="margin-bottom:12px;">' + esc(flash) + '</div>' : "") +
      (fail ? '<div class="fs-err" style="margin-bottom:12px;">' + esc(fail) + '</div>' : "") +

      '<label class="fs-field' + (err("title") ? " fs-bad" : "") + '">' +
        '<span class="fs-label">' + L(isEn, "اسم الوظيفة", "Job title") + ' <i class="fs-req">' + L(isEn, "مطلوب", "required") + '</i></span>' +
        '<input class="fs-input" type="text" id="jt-title" maxlength="60" value="' + esc(draft.title) + '" placeholder="' + L(isEn, "مثال: عامل إنتاج", "e.g. Production worker") + '" />' +
      '</label>' +

      '<label class="fs-field' + (err("zone") ? " fs-bad" : "") + '">' +
        '<span class="fs-label">' + L(isEn, "المركز", "Markaz") + ' <i class="fs-req">' + L(isEn, "مطلوب", "required") + '</i></span>' +
        '<select class="fs-input" id="jt-zone">' +
          '<option value="">' + L(isEn, "اختار المركز", "Choose the markaz") + '</option>' +
          zones(isEn).map(function (o) {
            return '<option value="' + o.id + '"' + (z === o.id ? " selected" : "") + '>' + esc(o.label) + '</option>';
          }).join("") +
        '</select>' +
      '</label>' +

      '<label class="fs-field' + (err("wage") ? " fs-bad" : "") + '">' +
        '<span class="fs-label">' + L(isEn, "الأجر الشهري (جنيه)", "Monthly pay (EGP)") + ' <i class="fs-req">' + L(isEn, "مطلوب", "required") + '</i></span>' +
        '<input class="fs-input ltr-input" type="number" inputmode="numeric" min="1" id="jt-wage" value="' + esc(draft.wage) + '" placeholder="8500" />' +
      '</label>' +

      '<label class="fs-field">' +
        '<span class="fs-label">' + L(isEn, "الوردية", "Shift") + ' <i class="fs-opt">' + L(isEn, "اختياري", "optional") + '</i></span>' +
        '<select class="fs-input" id="jt-shift">' +
          '<option value="">' + L(isEn, "اختار الوردية", "Choose the shift") + '</option>' +
          [["morning", "صباحية"], ["evening", "مسائية"], ["night", "ليلية"], ["flexible", "مرنة"]].map(function (o) {
            var lab = isEn ? ({ morning: "Morning", evening: "Evening", night: "Night", flexible: "Flexible" })[o[0]] : o[1];
            return '<option value="' + o[0] + '"' + (draft.shift === o[0] ? " selected" : "") + '>' + lab + '</option>';
          }).join("") +
        '</select>' +
      '</label>' +

      '<div style="display:flex;gap:12px;flex-wrap:wrap;">' +
        '<label class="fs-field" style="flex:1 1 140px;">' +
          '<span class="fs-label">' + L(isEn, "ساعات العمل", "Work hours") + ' <i class="fs-opt">' + L(isEn, "اختياري", "optional") + '</i></span>' +
          '<input class="fs-input" type="text" id="jt-hours" maxlength="60" value="' + esc(draft.hours) + '" placeholder="' + L(isEn, "8 ساعات", "8 hours") + '" />' +
        '</label>' +
        '<label class="fs-field" style="flex:1 1 140px;">' +
          '<span class="fs-label">' + L(isEn, "عدد الأفراد", "People needed") + ' <i class="fs-opt">' + L(isEn, "اختياري", "optional") + '</i></span>' +
          '<input class="fs-input ltr-input" type="number" inputmode="numeric" min="1" max="200" id="jt-count" value="' + esc(draft.count) + '" placeholder="1" />' +
        '</label>' +
      '</div>' +

      '<details class="fs-more" style="margin:2px 0 14px;">' +
        '<summary style="cursor:pointer;font-weight:800;color:var(--emerald-700);padding:8px 0;">' +
          L(isEn, "تفاصيل أكتر (اختياري)", "More details (optional)") +
        '</summary>' +
        '<label class="fs-field">' +
          '<span class="fs-label">' + L(isEn, "وصف قصير", "Short description") + ' <i class="fs-opt">' + L(isEn, "اختياري", "optional") + '</i></span>' +
          '<textarea class="fs-input" id="jt-desc" rows="3" maxlength="300" placeholder="' + L(isEn, "الشغل فيه إيه، والمواصلات، والمقابلة فين", "What the work is, transport, where the interview is") + '">' + esc(draft.desc) + '</textarea>' +
        '</label>' +
      '</details>' +

      (errs.length ? '<div class="fs-err">' + L(isEn, "كمّل الخانات اللي بالأحمر.", "Fill the fields marked in red.") + '</div>' : "") +
      '<button type="submit" class="btn btn-primary btn-lg btn-block" ' + (busy ? "disabled" : "") + '>' +
        (busy ? L(isEn, "بيتنشر…", "Posting…") : L(isEn, "انشر الوظيفة", "Post the job")) +
      '</button>' +
    '</form>';
  }

  function appStatus(a, isEn) {
    var st = a && a.status;
    if (st === "accepted") return { label: L(isEn, "اتقبل", "Accepted"), cls: "badge-emerald" };
    if (st === "rejected") return { label: L(isEn, "اترفض", "Declined"), cls: "badge-rose" };
    return { label: L(isEn, "مستني ردك", "Waiting for you"), cls: "badge-amber" };
  }

  /* اللي قدّم على الوظيفة: اسمه ورقمه ويومه، وقرار المنشأة قدامه */
  function applicantsHtml(j, apps, isEn) {
    if (!apps.length) {
      return '<div class="rv-meta" style="margin-top:6px;">' + L(isEn, "لسه محدش قدّم على الوظيفة دي.", "No one has applied yet.") + '</div>';
    }
    return '<div class="apps-box" style="margin-top:10px;">' +
      '<div class="apps-head" style="font-weight:800;margin-bottom:6px;">' + L(isEn, "اللي قدّموا", "Applicants") + ' (' + apps.length + ')</div>' +
      '<div class="apps-list">' + apps.map(function (a) {
        var st = appStatus(a, isEn);
        return '<div class="app-row" style="flex-wrap:wrap;gap:8px;">' +
          '<div><strong>' + esc(a.worker_name || "—") + '</strong>' +
            '<span class="muted-sm">' + esc(a.worker_phone || "") + ' · ' + esc(fmt(a.created_at)) + '</span></div>' +
          '<span class="badge ' + st.cls + '">' + st.label + '</span>' +
          (a.status === "pending"
            ? '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="btn btn-sm btn-primary" data-app-decide="' + esc(a.id) + '" data-app-status="accepted">' + L(isEn, "قبول", "Accept") + '</button>' +
                '<button type="button" class="btn btn-sm btn-outline" data-app-decide="' + esc(a.id) + '" data-app-status="rejected">' + L(isEn, "رفض", "Decline") + '</button>' +
              '</div>'
            : "") +
        '</div>';
      }).join("") + '</div></div>';
  }


  /* بيانات الإعاقة بتظهر للمنشأة اللي الموظف قدّم عندها بس، وبشكل محترم */
  function disLine(a, isEn) {
    var d = a && a.worker_disability;
    if (!d || !d.type) return "";
    var typeMap = { motor: ["حركية", "Motor"], vision: ["بصرية", "Vision"], hearing: ["سمعية", "Hearing"], intellectual: ["ذهنية", "Intellectual"], other: ["أخرى", "Other"] };
    var degMap = { light: ["بسيطة", "Mild"], medium: ["متوسطة", "Moderate"], severe: ["شديدة", "Severe"] };
    var needMap = { ramp: ["منحدر", "Ramp"], lift: ["مصعد", "Lift"], bath: ["حمام مهيّأ", "Accessible bathroom"], transport: ["مواصلات", "Transport"], flex: ["ساعات مرنة", "Flexible hours"], tools: ["أدوات مساعدة", "Assistive tools"] };
    var cardMap = { disability_card: ["بطاقة إعاقة", "Disability card"], habilitation: ["شهادة تأهيل", "Habilitation"], none: ["", ""] };
    var t = typeMap[d.type] || [d.type, d.type];
    var parts = [isEn ? t[1] : t[0]];
    if (d.degree && degMap[d.degree]) parts.push(isEn ? degMap[d.degree][1] : degMap[d.degree][0]);
    var needs = (d.needs || []).map(function (n) { return needMap[n] ? (isEn ? needMap[n][1] : needMap[n][0]) : ""; }).filter(Boolean);
    if (needs.length) parts.push((isEn ? "needs: " : "محتاج: ") + needs.join(" · "));
    if (d.card && cardMap[d.card] && cardMap[d.card][0]) parts.push(isEn ? cardMap[d.card][1] : cardMap[d.card][0]);
    return '<span class="muted-sm" style="display:block;margin-top:4px;opacity:.9;">♿ ' + esc(parts.join(" · ")) + '</span>';
  }

  function listHtml(state, isEn) {
    var ref = facilityRef(state);
    var rows = window.FA.jobsReal ? window.FA.jobsReal.mineCached(ref) : null;
    var head = '<div class="rv-head"><h2>' + L(isEn, "وظائفي", "My jobs") + '</h2>' +
      (rows ? '<span class="rv-count">' + rows.length + L(isEn, " وظيفة", " job(s)") + '</span>' : "") + '</div>';
    if (!ref) return '<div class="card">' + head + '</div>';
    if (!rows) {
      return '<div class="card">' + head +
        '<p class="muted-sm" style="margin:8px 0 0;">' + L(isEn, "بنجيب وظايفك…", "Loading your jobs…") + '</p></div>';
    }
    if (!rows.length) {
      return '<div class="card">' + head +
        '<div class="rv-empty">' + L(isEn,
          "لسه مفيش وظائف مبعوتة. اكتب أول واحدة من الفورم اللي فوق.",
          "No jobs sent yet. Write the first one in the form above.") + '</div></div>';
    }
    return '<div class="card">' + head +
      '<div class="rv-list">' + rows.map(function (j) {
        var st = j.status || "pending";
        var label = st === "published" ? L(isEn, "منشورة على الموقع", "Published")
                  : st === "closed" ? L(isEn, "مقفولة", "Closed")
                  : st === "rejected" ? L(isEn, "مرفوضة", "Declined")
                  : L(isEn, "بانتظار النشر", "Waiting for approval");
        var act = st === "published" ? "closed" : (st === "closed" ? "published" : "");
        var allApps = (window.FA.apps && window.FA.apps.facilityCached(ref)) || [];
        var mineApps = allApps.filter(function (a) { return String(a.job_id) === String(j.id); });
        return '<div class="rv-row" style="cursor:default;flex-wrap:wrap;">' +
          '<div class="rv-row-main">' +
            '<strong>' + esc(j.role_text) + '</strong>' +
            '<span class="rv-kind" style="display:inline-block;margin-inline-start:8px;' + (st === "published" ? '' : 'opacity:.65;') + '">' + label + '</span>' +
            '<div class="rv-meta">' + esc(money(j.wage)) + L(isEn, " ج.م", " EGP") +
              ' · ' + esc(j.zone_text || "") +
              ' · ' + esc(j.workers_needed || 1) + L(isEn, " فرد", " people") +
              ' · ' + esc(fmt(j.created_at)) + '</div>' +
          '</div>' +
          '<div class="rv-row-side">' +
            (act
              ? '<button type="button" class="rv-act ' + (act === "closed" ? "rv-wait" : "rv-ok") + '" data-job-status="' + act + '" data-job-id="' + esc(j.id) + '">' +
                (act === "closed" ? L(isEn, "اقفلها", "Close it") : L(isEn, "افتحها تاني", "Reopen it")) + '</button>'
              : '') +
          '</div>' +
          (st === "published" ? applicantsHtml(j, mineApps, isEn) : "") +
        '</div>';
      }).join("") + '</div></div>';
  }

  /* الفورم لوحده، عشان المسار المختصر يعرضه في خطوة النشر */
  window.FA.renderJobPublishForm = function (state, isEn) {
    return formHtml(state, isEn);
  };

  /* أرقام حقيقية بس: بنحوّل الرقم لصيغة دولية، وبنستبعد الأرقام الوهمية */
  function intlPhone(raw) {
    var d = String(raw || "").replace(/[^0-9]/g, "");
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === "0") d = "20" + d.slice(1);
    else if (d.length === 10 && d.charAt(0) === "1") d = "20" + d;
    if (d.length < 11 || d.length > 15) return "";
    if (/^20(0+|1)0+$/.test(d)) return "";
    if (/^(\d)\1+$/.test(d)) return "";
    return d;
  }

  /* التحديث من غير لفّة: قبل كده كل رسم كان بينادي listFacility، والكول باك
     كان بينادي refresh، وده كان بيرسم تاني... لفّة ما بتخلصش وبتخلي الصفحة
     تتحرك وتهنّج مع أي لمسة. دلوقتي بنعمل refresh بس لو البيانات اتغيرت فعلاً. */
  function facSig(rows) {
    return (rows || []).map(function (r) { return String(r.id || "") + ":" + String(r.status || ""); }).join("|");
  }
  function syncFacility(ref) {
    if (!ref || !window.FA.apps) return;
    var before = facSig(window.FA.apps.facilityCached(ref) || []);
    window.FA.apps.listFacility(ref, function () {
      var after = facSig(window.FA.apps.facilityCached(ref) || []);
      if (after !== before && window.FA.store.refresh) window.FA.store.refresh();
    });
  }

  /* قايمة المرشحين المختصرة: سطر لكل واحد، وزرارين كبار: اتصل وواتساب */
  window.FA.renderSimpleApplicants = function (state, isEn) {
    var ref = facilityRef(state);
    if (!ref) return '<div class="card"><p class="muted-sm">' + L(isEn, "سجّل بيانات المنشأة الأول.", "Register the establishment first.") + '</p></div>';
    syncFacility(ref);
    var apps = (window.FA.apps && window.FA.apps.facilityCached(ref)) || [];
    var jobs = (window.FA.jobsReal && window.FA.jobsReal.mineCached(ref)) || [];
    if (!apps.length) {
      return '<div class="card"><p class="muted-sm" style="margin:0;">' + L(isEn,
        "لسه محدش قدّم. أول ما حد يقدّم على طلبك هيتكتب هنا، وتقدر تكلمه أو تعيّنه على طول.",
        "No applicants yet. When someone applies to your request they show up here, and you can call or hire them right away.") + '</p></div>';
    }
    return '<div class="card"><div class="apps-list">' + apps.map(function (a) {
      var ph = intlPhone(a.worker_phone);
      var st = appStatus(a, isEn);
      var job = jobs.filter(function (j) { return String(j.id) === String(a.job_id); })[0];
      return '<div class="app-row" style="flex-wrap:wrap;gap:10px;align-items:center;">' +
        '<div style="flex:1 1 140px;">' +
          '<strong>' + esc(a.worker_name || "—") + '</strong>' +
          '<span class="muted-sm" style="display:block;">' + esc((job && job.role_text) || a.job_title || "") + (a.worker_ref ? " · " + esc(a.worker_ref) : "") + '</span>' +
          disLine(a, isEn) +
        '</div>' +
        '<span class="badge ' + st.cls + '">' + st.label + '</span>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;">' +
          (ph
            ? '<a class="btn btn-sm btn-primary" style="flex:1 1 40%;text-align:center;" href="tel:+' + ph + '">' + L(isEn, "اتصل", "Call") + '</a>' +
              '<a class="btn btn-sm btn-outline" style="flex:1 1 40%;text-align:center;" target="_blank" rel="noopener" href="https://wa.me/' + ph + '">' + L(isEn, "واتساب", "WhatsApp") + '</a>'
            : '<span class="muted-sm" style="width:100%;">' + L(isEn, "رقم غير صالح للاتصال", "No usable phone number") + '</span>') +
          (a.status === "pending"
            ? '<button type="button" class="btn btn-sm btn-outline" data-app-decide="' + esc(a.id) + '" data-app-status="accepted">' + L(isEn, "تعيين", "Hire") + '</button>' +
              '<button type="button" class="btn btn-sm btn-outline" data-app-decide="' + esc(a.id) + '" data-app-status="rejected" style="opacity:.7;">' + L(isEn, "رفض", "Decline") + '</button>'
            : "") +
        '</div>' +
      '</div>';
    }).join("") + '</div></div>';
  };

  window.FA.renderMyJobsTab = function (state, isEn) {
    var ref = facilityRef(state);
    if (ref && window.FA.jobsReal && !window.FA.jobsReal.mineCached(ref)) {
      window.FA.jobsReal.mine(ref, function () { if (window.FA.store.refresh) window.FA.store.refresh(); });
    }
    syncFacility(ref);
    return '<div class="myjobs">' + formHtml(state, isEn) + listHtml(state, isEn) + '</div>';
  };

  /* عدد وظايف المنشأة المفتوحة — بيتحط على التاب */
  window.FA.myJobsCount = function (state) {
    var ref = facilityRef(state);
    var rows = (window.FA.jobsReal && window.FA.jobsReal.mineCached(ref)) || [];
    return rows.filter(function (j) { return (j.status || "open") === "open"; }).length;
  };

  function readForm() {
    var t = document.getElementById("jt-title");
    var z = document.getElementById("jt-zone");
    var w = document.getElementById("jt-wage");
    var c = document.getElementById("jt-count");
    var sh = document.getElementById("jt-shift");
    var h = document.getElementById("jt-hours");
    var d = document.getElementById("jt-desc");
    if (t) draft.title = t.value;
    if (z) draft.zone = z.value;
    if (w) draft.wage = w.value;
    if (c) draft.count = c.value;
    if (sh) draft.shift = sh.value;
    if (h) draft.hours = h.value;
    if (d) draft.desc = d.value;
  }

  /* الخانات بتتحفظ وأنت بتكتب، عشان الشاشة ما تفقدش اللي كتبته لما تتحدث */
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.id || t.id.indexOf("jt-") !== 0) return;
    readForm();
  }, true);
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || t.id !== "jt-zone") return;
    readForm();
  }, true);

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || f.id !== "job-publish") return;
    e.preventDefault();
    readForm();
    var state = window.FA.store.getState();
    var p = state.factoryProfile || {};
    var ref = facilityRef(state);
    var bad = [];
    if (!String(draft.title || "").trim()) bad.push("title");
    if (!draft.zone) bad.push("zone");
    if (!(Number(draft.wage) > 0)) bad.push("wage");
    errs = bad;
    if (bad.length) { window.FA.store.refresh(); return; }
    if (busy || !ref) return;
    busy = true; flash = ""; fail = "";
    var zoneLabel = window.FA.store.getZoneLabel(draft.zone);
    var row = {
      facility_ref: ref,
      facility_name: String(p.nameAr || "").slice(0, 80),
      facility_phone: String(p.officerPhone || "").slice(0, 20),
      role_text: String(draft.title || "").trim().slice(0, 60),
      zone_id: draft.zone,
      zone_text: zoneLabel,
      wage: Number(draft.wage) || 0,
      salary_type: "monthly",
      workers_needed: Math.max(1, Math.min(200, Number(draft.count) || 1)),
      shift_text: (draft.shift === "morning" ? "صباحية" : draft.shift === "evening" ? "مسائية" : draft.shift === "night" ? "ليلية" : draft.shift === "flexible" ? "مرنة" : ""),
      hours: String(draft.hours || "").slice(0, 60),
      description: String(draft.desc || "").slice(0, 300),
      status: "pending"
    };
    window.FA.jobsReal.publish(row, function (r) {
      busy = false;
      if (!r.ok) {
        errs = [];
        fail = "مش قادر أنشر الوظيفة دلوقتي. جرّب تاني بعد شوية.";
        window.FA.store.refresh();
        return;
      }
      draft = { title: "", zone: draft.zone, wage: "", shift: "", count: "", hours: "", desc: "" };
      flash = "الوظيفة وصلت للإدارة، وهتنزل على صفحة الوظائف أول ما تتوافق عليها.";
      window.FA.jobsReal.mine(ref, function () { window.FA.store.refresh(); });
    });
  }, true);

  document.addEventListener("click", function (e) {
    var d = e.target && e.target.closest ? e.target.closest("[data-app-decide]") : null;
    if (!d) return;
    e.preventDefault();
    var appId = d.getAttribute("data-app-decide");
    var next = d.getAttribute("data-app-status");
    d.disabled = true;
    window.FA.apps.decide(appId, next, function (r) {
      var ref = facilityRef(window.FA.store.getState());
      flash = (r && r.ok)
        ? (next === "accepted" ? "الطلب اتقبل، والموظف اتعيّن." : "الطلب اترفض.")
        : "مش قادر أسجّل القرار. جرّب تاني.";
      window.FA.apps.listFacility(ref, function () { window.FA.store.refresh(); }, true);
      window.FA.store.refresh();
    });
  }, true);

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-job-status]") : null;
    if (!b) return;
    e.preventDefault();
    var id = b.getAttribute("data-job-id");
    var next = b.getAttribute("data-job-status");
    var state = window.FA.store.getState();
    var ref = facilityRef(state);
    b.disabled = true;
    window.FA.jobsReal.setStatus(id, next, function (r) {
      if (r.ok) {
        flash = next === "closed" ? "اتقفلت الوظيفة، وشيلناها من على الموقع." : "اتفتحت الوظيفة تاني ورجعت على الموقع.";
        window.FA.jobsReal.mine(ref, function () { window.FA.store.refresh(); });
      } else {
        b.disabled = false;
        flash = "مش قادر أغيّر حالة الوظيفة. جرّب تاني.";
        window.FA.store.refresh();
      }
    }, ref);
  }, true);
})();
