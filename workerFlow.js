/* ==========================================================================
   Worker registration — ONE page, top to bottom.
   The work type is picked once, on the first screen, and the rest of the form
   adapts to that pick. The mobile number is the last step: press save and the
   profile is registered, with no confirmation code.
   ========================================================================== */
window.FA = window.FA || {};

/* The form is typed answers only: these turn what the worker writes into the
   ids the rest of the app uses. Arabic is normalised first, so أ/ا, ة/ه and
   ى/ي do not matter, and a partial name is enough. */
(function () {
  var WORK_TYPES = [
    { id: "factory", ar: "شغل في منشأة", en: "Factory work" },
    { id: "daily", ar: "شغل باليومية", en: "Daily work" },
    { id: "student", ar: "شغل وأنا طالب", en: "Work while I study" },
    { id: "disability", ar: "شغل يناسب إعاقتي", en: "Work that fits my disability" },
    { id: "any", ar: "أي شغل متاح", en: "Any work available" }
  ];

  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\u0624/g, "\u0648")
      .replace(/\u0626/g, "\u064A")
      .replace(/[^\u0621-\u064Aa-zA-Z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function pick(list, text, labels) {
    var t = norm(text);
    if (!t) return null;
    var starts = null, inside = null;
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var forms = [norm(item.id)].concat(labels(item).map(norm));
      for (var j = 0; j < forms.length; j++) {
        var f = forms[j];
        if (!f) continue;
        if (t === f) return item;
        if (!starts && (f.indexOf(t) === 0 || t.indexOf(f) === 0)) starts = item;
        if (!inside && f.indexOf(t) !== -1) inside = item;
      }
    }
    return starts || inside;
  }

  function label(list, id, isEn) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return isEn ? list[i].en : list[i].ar;
    return "";
  }

  window.FA.workerTypes = WORK_TYPES;
  window.FA.workerTypeLabel = function (id, isEn) { return label(WORK_TYPES, id, isEn); };

  window.FA.workerResolve = function (kind, text) {
    var data = window.FA.data || {};
    var spec = window.FA.spec || {};
    var raw = String(text === undefined || text === null ? "" : text);
    if (kind === "zone") {
      var z = pick(data.markaz || [], raw, function (x) { return [x.ar, x.en]; });
      return { zoneText: raw, zoneId: z ? z.id : "" };
    }
    if (kind === "role") {
      var roles = (data.roles || []).concat(spec.extraRoles || []);
      var r = pick(roles, raw, function (x) { return [x.ar, x.en]; });
      return { roleText: raw, roleId: r ? r.id : "" };
    }
    if (kind === "workType") {
      var w = pick(WORK_TYPES, raw, function (x) { return [x.ar, x.en]; });
      return { workTypeText: raw, workType: w ? w.id : "" };
    }
    if (kind === "study") {
      var t = norm(raw);
      if (!t) return { studyText: raw, studyTime: "" };
      var st = "morning";
      if (t && (t.indexOf("مسا") === 0 || t.indexOf("evening") === 0 || t.indexOf("بليل") === 0)) st = "evening";
      return { studyText: raw, studyTime: st };
    }
    if (kind === "sameAddr") {
      var n = norm(raw);
      var no = /^(لا|مش|no|n\b)/.test(n) || n.indexOf("تاني") !== -1 || n.indexOf("elsewhere") !== -1 || n.indexOf("other") !== -1;
      return { sameAddrText: raw, sameAsCard: !norm(raw) ? "" : (no ? "no" : "yes") };
    }
    return null;
  };
})();

window.FA.renderWorkerFlow = function () {
  var state = window.FA.store.getState();
  var data = window.FA.data;
  var spec = window.FA.spec;
  var store = window.FA.store;
  var v = window.FA.vfy;
  var isEn = state.lang === "en";
  var wo = state.workerOnboarding;
  var d = wo.draft;
  var errs = wo.errors || [];
  var editing = !!wo.editRef;

  function idNumberBlock() {
    return fg(isEn ? "National ID number" : "الرقم القومي", true,
      '<input id="w-nid" type="text" inputmode="numeric" maxlength="14" class="form-control ltr-input" data-worker-field="nationalId" value="' + esc(d.nationalId || "") + '" placeholder="14 رقم" />',
      "nationalId",
      (isEn ? "The 14 digits printed on the card — type them here." : "الـ14 رقم اللي على البطاقة — اكتبهم هنا."));
  }


  /* القرى التابعة للمركز — بتظهر لوحدها أول ما يختار المركز */
  function villageInner(zoneId, selected, en) {
    var st = window.FA.store.getState();
    var all = (st.villages && st.villages[zoneId]) || (window.FA.villageData && window.FA.villageData[zoneId]) || [];
    var opts = '<option value="">' + (en ? "— choose your village (optional) —" : "— اختار قريتك (اختياري) —") + '</option>' +
      all.map(function (v) {
        return '<option value="' + esc(v) + '"' + (selected === v ? " selected" : "") + '>' + esc(v) + '</option>';
      }).join("");
    return fg(en ? "Your village" : "قريتك", false,
      '<select id="w-village" class="form-control" data-worker-field="village">' + opts + '</select>',
      "village",
      all.length
        ? (en ? "The villages of your markaz. Leave it blank if you are not sure." : "قرى المركز اللي اخترته. سيبها فاضية لو مش متأكد.")
        : (en ? "Pick your markaz first and its villages appear here." : "اختار مركزك الأول، وقرى المركز هتظهر هنا."));
  }

  function villageBlock() {
    return '<div style="margin-top:12px;" id="village-wrap">' + villageInner(d.zoneId, d.village, isEn) + '</div>';
  }

  /* غيّر المركز = القرى تتغير في نفس اللحظة، من غير ما الصفحة تعيد رسم نفسها
     فيرجع لتحت أو يفقد مكانه. */
  window.FA.refreshVillages = function () {
    var wrap = document.getElementById("village-wrap");
    if (!wrap) return false;
    var st = window.FA.store.getState();
    var dd = st.workerOnboarding.draft;
    var all = (st.villages && st.villages[dd.zoneId]) || (window.FA.villageData && window.FA.villageData[dd.zoneId]) || [];
    var keep = dd.village && all.indexOf(dd.village) > -1 ? dd.village : "";
    if (!keep && dd.village) dd.village = "";
    wrap.innerHTML = villageInner(dd.zoneId, keep, st.lang === "en");
    return true;
  };

  function esc(x) {
    return String(x === undefined || x === null ? "" : x)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* Birth date, gender and age come out of the ID number itself. */
  function derivedLine() {
    var info = store.decodeNid(d.nationalId);
    if (!info) return "";
    var age = store.ageFrom(info.birthDate);
    return '<div class="ocr-box ok" style="margin-top:12px;"><strong>' +
      (isEn ? "From the ID number: " : "بيتحسب من الرقم القومي: ") +
      (isEn ? "born " : "مولود ") + info.birthDate + ' • ' +
      (info.gender === "female" ? (isEn ? "female" : "أنثى") : (isEn ? "male" : "ذكر")) +
      (age !== null ? ' • ' + age + (isEn ? " years" : " سنة") : "") +
      '</strong><span class="ocr-note">' + (isEn ? "Not typed — read from the number you see above." : "مش مكتوب بإيدك — بيتقرا من الرقم اللي فوق.") + '</span></div>';
  }

  var roles = data.roles.concat(spec.extraRoles);

  function roleLabel(id) {
    for (var i = 0; i < roles.length; i++) if (roles[i].id === id) return isEn ? roles[i].en : roles[i].ar;
    return "";
  }
  function zoneLabel(id) {
    return id ? store.getZoneLabel(id) : "";
  }
  var submitted = wo.submittedWorkerId
    ? state.workers.find(function (w) { return w.id === wo.submittedWorkerId; })
    : (wo.trialPreview || null);
  var isTrial = !!(wo.draft && wo.draft.trial) || (submitted && submitted.id === "TRIAL");

  function fg(label, required, inner, field, hint, optText) {
    var mark = optText ? '<span class="opt-mark">' + optText + '</span>' : v.reqMark(required, isEn);
    return '<div class="form-group ' + (v.hasError(errs, field) ? "has-error" : "") + '">' +
      '<label class="form-label">' + label + " " + mark + '</label>' +
      inner +
      (hint ? '<span class="form-hint">' + hint + '</span>' : "") +
      v.fieldError(errs, field, isEn) +
    '</div>';
  }

  function errSummary() {
    if (!errs.length) return "";
    return '<div class="alert alert-error"><strong>' + (isEn ? "Fix these and the profile is saved:" : "صلّح الحاجات دي وملفك بيتسجل:") + '</strong><ul>' +
      errs.map(function (e) { return '<li>' + e.msg + '</li>'; }).join("") + '</ul></div>';
  }

  function sec(num, title, lead, inner) {
    return '<section class="wf-sec">' +
      '<div class="wf-sec-head"><span class="wf-sec-num">' + num + '</span>' +
      '<h2 class="wf-sec-title">' + title + '</h2></div>' +
      (lead ? '<p class="wf-sec-lead">' + lead + '</p>' : "") +
      inner +
    '</section>';
  }

  /* ======================= RESULT (after the code is confirmed) ======================= */
  if (submitted) {
    var matched = state.requests.map(function (req) {
      return { req: req, match: store.calculateMatch(submitted, req) };
    }).sort(function (a, b) { return b.match.score - a.match.score; }).slice(0, 3);

    var rows = [
      {
        label: isEn ? "Mobile number" : "رقم الموبايل",
        done: /^01[0125][0-9]{8}$/.test(String(d.phone || "").replace(/\s/g, "")),
        sim: false,
        note: d.phone || ""
      },
      {
        label: isEn ? "Photo of your ID card" : "صورة بطاقتك",
        done: !!d.idFront,
        sim: false,
        note: d.idFront
          ? (isEn ? "With us — the platform reviews it by hand." : "وصلتنا — المنصة بتراجعها بإيدها.")
          : (isEn ? "Not uploaded yet — you can send it later." : "لسه مرفوعة — ينفع تبعتها بعدين.")
      },
      {
        label: isEn ? "Your personal photo" : "صورتك الشخصية",
        done: !!d.selfie,
        sim: false,
        note: d.selfie
          ? (isEn ? "With us — checked by hand against the card." : "وصلتنا — بتتقارن بالبطاقة بإيدنا.")
          : (isEn ? "Not uploaded yet — you can send it later." : "لسه مرفوعة — ينفع تبعتها بعدين.")
      },
      {
        label: isEn ? "Your address inside Sohag" : "عنوانك جوه سوهاج",
        done: !!(d.zoneId),
        sim: false,
        note: store.getZoneLabel(d.zoneId)
      },
      {
        label: isEn ? "Legal age & ID number" : "السن القانوني والرقم القومي",
        done: !!(d.nationalId && (d.birthDate || store.decodeNid(d.nationalId))),
        sim: false,
        note: (d.birthDate || (store.decodeNid(d.nationalId) || {}).birthDate)
          ? (isEn ? "Born " + (d.birthDate || store.decodeNid(d.nationalId).birthDate) + " — the age comes out of the ID number." : "الميلاد " + (d.birthDate || store.decodeNid(d.nationalId).birthDate) + " — السن بيتحسب من الرقم القومي.")
          : ""
      },
      {
        label: isEn ? "Availability" : "التوافر",
        done: true,
        sim: false,
        note: store.getAvailabilityLabel(d.availability) + (isEn
          ? " — confirm every 14 days and it keeps showing you as available."
          : " — أكّد كل ١٤ يوم ويفضل ظاهر إنك متاح.")
      }
    ];
    if (!d.availability) rows = rows.filter(function (r) { return r.label !== (isEn ? "Availability" : "التوافر"); });

    return '<section class="section-sm"><div class="container">' +
      '<div class="success-head">' +
        '<span class="icon-circle good" style="width:38px;height:38px;">' + window.FA.icons.check + '</span>' +
        '<div><h2 class="step-title" style="margin:0;">' + (isTrial ? (isEn ? "These are your matches — trial only" : "دي المنشآت المناسبة ليك — تجربة بس") : (isEn ? "Your request arrived. It is under review." : "طلبك وصل، وهو تحت المراجعة")) + '</h2>' +
        '<p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">' +
          (isTrial
            ? (isEn ? "That is everything. We match you with the work nearest to you." : "خلصنا. هنرشحلك أقرب شغل ليك.")
            : (isEn ? "We check your details and your ID number, usually in under a day. You will not appear to facilities until we accept the file, and we will tell you as soon as we do."
                    : "بنتأكد من بياناتك ورقمك القومي، وغالبًا في أقل من يوم. مش هتظهر للمنشآت غير لما نقبل الملف، وهنبلغك أول ما نخلص.")) + '</p></div>' +
      '</div>' +
      '<div class="verify-summary">' +
        rows.map(function (r) {
          return v.stepRow({ isEn: isEn, label: r.label, done: r.done, sim: r.sim, note: r.note });
        }).join("") +
      '</div>' +
      window.FA.fu.promiseStrip(isEn) +
      (!isTrial && submitted && submitted.id && submitted.id !== "TRIAL"
        ? '<div style="margin-top:16px;">' + window.FA.standingBlock(isEn, submitted.id) + '</div>'
        : "") +
      (!store.availabilityFresh(submitted)
        ? '<div class="alert alert-warn"><div><strong>' + (isEn ? "Is your availability still right?" : "توافرك لسه زي ما هو؟") + '</strong><br />' +
          (isEn
            ? "It has been " + store.availabilityAge(submitted) + " days since you confirmed. Factories only see «available now» for 14 days, so confirm it again."
            : "بقالك " + store.availabilityAge(submitted) + " يوم ما أكدتش. «متاح فوراً» بيظهر ١٤ يوم بس.") + '</div>' +
          '<button type="button" class="btn btn-sm btn-primary" data-action="confirm-availability" data-worker-id="' + submitted.id + '">' +
          (isEn ? "I am still available" : "أنا لسه متاح") + '</button></div>'
        : "") +
      '<h3 class="step-title" style="font-size:1.05rem;margin-top:20px;">' + (isEn ? "Nearest work that matches your profile" : "أقرب شغل مطابق لملفك") + '</h3>' +
      '<div class="match-list">' +
        matched.map(function (it) {
          return '<div class="match-row">' +
            '<div><strong>' + (isEn ? it.req.titleEn : it.req.titleAr) + '</strong>' +
            '<span class="muted-sm">' + store.getZoneLabel(it.req.zoneId) + ' • ' + store.getShiftLabel(it.req.shiftId) + '</span></div>' +
            '<span class="badge badge-emerald">' + it.match.score + '% ' + (isEn ? "match" : "تطابق") + '</span>' +
          '</div>';
        }).join("") +
      '</div>' +
      '<div class="step-actions">' +
        '<button type="button" class="btn btn-primary" data-nav="jobs">' + (isEn ? "Browse open jobs" : "تصفح الوظائف المتاحة") + '</button>' +
        '<button type="button" class="btn btn-outline" data-action="go-my-work">' + (isEn ? "My job & follow-up" : "شغلي ومتابعتي") + '</button>' +
        (isTrial
          ? '<button type="button" class="btn btn-ghost" data-action="exit-worker-trial">' + (isEn ? "End the trial" : "اخلص التجربة") + '</button>'
          : '<button type="button" class="btn btn-outline" data-action="edit-my-profile">' + (isEn ? "Correct my details" : "عدّل بياناتي") + '</button>' +
            '<button type="button" class="btn btn-ghost" data-action="reset-worker-flow">' + (isEn ? "Register another worker" : "تسجيل موظف آخر") + '</button>') +
      '</div>' +
    '</div></section>';
  }

  /* The work type is picked once, on the first screen. Everything below reads
     this pick instead of asking for it again. */
  var workTypes = [
    { id: "factory", icon: "factory", ar: "شغل في منشأة", en: "Factory work", subAr: "دوام ثابت في منشأة", subEn: "A steady shift in a factory" },
    { id: "daily", icon: "clock", ar: "شغل باليومية", en: "Daily work", subAr: "تشتغل الأيام اللي تحبها", subEn: "Work the days you choose" },
    { id: "student", icon: "layers", ar: "شغل وأنا طالب", en: "Work while I study", subAr: "مواعيد تناسب الدراسة", subEn: "Hours that fit your study" },
    { id: "disability", icon: "shield", ar: "شغل يناسب إعاقتي", en: "Work that fits my disability", subAr: "شغل تقدر تعمله براحتك", subEn: "Work you can do comfortably" },
    { id: "any", icon: "briefcase", ar: "أي شغل متاح", en: "Any work available", subAr: "ورّيني كل اللي موجود", subEn: "Show me everything open" }
  ];
  var chosenType = workTypes.filter(function (t) { return t.id === d.workType; })[0] || null;
  var typeChosenStrip = chosenType
    ? '<div class="type-chosen">' +
        '<span class="type-chosen-icon">' + (window.FA.icons[chosenType.icon] || window.FA.icons.briefcase) + '</span>' +
        '<div><span class="muted-sm">' + (isEn ? "The work type you picked" : "نوع الشغل اللي اخترته") + '</span>' +
        '<strong>' + (isEn ? chosenType.en : chosenType.ar) + '</strong></div>' +
        '<button type="button" class="link-btn" data-action="change-work-type">' + (isEn ? "Change" : "غيّر") + '</button>' +
      '</div>'
    : "";

  /* ======================= THE FORM — one page, one scroll ======================= */

  /* 1 — the card and his face: three photos, then the two things he types */
  var hpField =
    '<div class="hp-wrap" aria-hidden="true" style="position:absolute;inset-inline-start:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);opacity:0;pointer-events:none">' +
      '<label>Website</label>' +
      '<input type="text" id="w-hp" data-worker-field="hp" name="website" tabindex="-1" autocomplete="off" value="' + (d.hp || "") + '" />' +
    '</div>';

  var photosBlock =
    window.FA.demoNote(isEn, isEn
      ? "Demo: the photos stay on this phone, and every check step is simulated."
      : 'نسخة تجريبية: الصور بتفضل على الموبايل ده، والتحقق محاكاة.') +
    '<div class="grid-2" style="gap:14px;">' +
      v.upload({
        isEn: isEn, id: "w-id-front", name: "idFront", value: d.idFront,
        label: isEn ? "The front of the card" : "وش البطاقة",
        hint: isEn ? "The side with your picture." : "الوش اللي فيه صورتك.",
        accept: "image/*", errors: errs
      }) +
      v.upload({
        isEn: isEn, id: "w-id-back", name: "idBack", value: d.idBack,
        label: isEn ? "The back of the card" : "ظهر البطاقة",
        hint: isEn ? "The side that carries the address." : "الظهر اللي فيه العنوان.",
        accept: "image/*", errors: errs
      }) +
    '</div>' +
    '<div style="margin-top:14px;">' +
      v.upload({
        isEn: isEn, id: "w-selfie", name: "selfie", value: d.selfie,
        label: isEn ? "A recent photo of you" : "صورتك الشخصية",
        hint: isEn ? "A recent photo of your face — good light, no filters." : "صورة حديثة ليك — إضاءة كويسة ومن غير فلاتر.",
        accept: "image/*", errors: errs
      }) +
    '</div>';

  var sec1 = sec("١", isEn ? "Your ID card and your photo" : "بطاقتك وصورتك",
    editing
      ? (isEn ? "Your three photos are saved from the first time. Change them only if something in them is wrong."
              : "تلات صورك محفوظة من أول مرة. غيّرها بس لو فيها حاجة غلط.")
      : (isEn ? "Three photos: the front of the card, its back, and one recent photo of you."
              : "تلات صور: وش البطاقة، وظهرها، وصورة حديثة ليك."),
    (editing
      ? '<div class="saved-photos"><span>' + (isEn ? "Three photos are on file." : "تلات صور محفوظة عندنا.") + '</span>' +
        '<button type="button" class="link-btn" data-action="show-photo-uploads">' + (isEn ? "Change the photos" : "غيّر الصور") + '</button></div>' +
        '<div id="photo-uploads" hidden>' + photosBlock + '</div>'
      : photosBlock) +
    '<div style="margin-top:16px;">' +
      fg(isEn ? "Your four-part name" : "اسمك الرباعي", true,
        '<input id="w-name" type="text" class="form-control" data-worker-field="nameAr" value="' + esc(d.nameAr || "") + '" placeholder="' + (isEn ? "e.g. Sayed Abdelrahman Mohamed Ali" : "مثال: سيد عبد الرحمن محمد علي") + '" />',
        "nameAr", isEn ? "Four parts, as written on the card." : "أربع أجزاء، زي ما هو مكتوب في البطاقة.") +
    '</div>' +
    '<div style="margin-top:12px;">' + idNumberBlock() + '</div>' +
    derivedLine()
  );

  /* 2 — where he lives: everything typed, nothing to pick from */
  var sec2 = sec("٢", isEn ? "Where you live" : "ساكن فين",
    isEn ? "Pick your markaz and write your village. If you live at the card address, that is all we need."
         : "اختار مركزك واكتب قريتك. ولو ساكن في نفس عنوان البطاقة، خلاص كفاية.",
    '<div class="form-group">' +
      '<label class="form-label">' + (isEn ? "Governorate" : "المحافظة") + '</label>' +
      '<div class="form-control form-control-static">' + (isEn ? "Sohag — the platform works in Sohag governorate only, for now" : "سوهاج — المنصة شغالة في محافظة سوهاج بس دلوقتي") + '</div>' +
    '</div>' +
    '<div style="margin-top:12px;">' +
      fg(isEn ? "Your markaz" : "مركزك", true,
        '<input id="w-zone" type="text" class="form-control" data-worker-field="zoneText" data-worker-pick="zone" value="' + esc(d.zoneText || zoneLabel(d.zoneId)) + '" placeholder="' + (isEn ? "e.g. Tahta" : "مثال: طهطا") + '" />',
        "zoneId", isEn ? "The markazes the platform works in inside Sohag — pick the one you live in." : "المراكز اللي المنصة شغالة فيها جوه سوهاج — اختار اللي انت ساكن فيه.") +
    '</div>' +
    villageBlock() +
    '<div style="margin-top:12px;">' +
      fg(isEn ? "Do you live at the address on the card?" : "ساكن في نفس عنوان البطاقة؟", true,
        '<input id="w-same-addr" type="text" class="form-control" data-worker-field="sameAddrText" data-worker-pick="sameAddr" value="' + esc(d.sameAddrText || (d.sameAsCard === "no" ? (isEn ? "No" : "لأ") : (isEn ? "Yes" : "أيوة"))) + '" placeholder="' + (isEn ? "Yes / No" : "أيوة / لأ") + '" />',
        "sameAsCard", (isEn ? "Pick Yes if you live where the card says, or No if you live somewhere else." : "اختار أيوة لو ساكن في نفس عنوان البطاقة، أو لأ لو ساكن في حتة تانية.")) +
    '</div>' +
    (d.sameAsCard === "no"
      ? '<div style="margin-top:12px;">' +
          fg(isEn ? "Your village or nearest landmark" : "القرية أو أقرب علامة", true,
            '<input id="w-city" type="text" class="form-control" data-worker-field="city" value="' + esc(d.city || "") + '" placeholder="' + (isEn ? "The village or the nearest landmark" : "اسم القرية أو أقرب علامة") + '" />',
            "city", isEn ? "You said you live somewhere other than the card address, so write where." : "قلت إنك ساكن في حتة تانية، فاكتب ساكن فين.") +
        '</div>'
      : "") +
    '<div class="form-group" style="margin-top:12px;">' +
      '<label class="form-label">' + (isEn ? "Your location on the map " : "مكانك على الخريطة ") + v.reqMark(false, isEn) + '</label>' +
      v.gpsBox({ isEn: isEn, draft: d, scope: "worker" }) +
      '<span class="form-hint">' + (isEn ? "Optional, one tap — it brings the factories near you to the top." : "اختياري — بيقرّبلك المنشآت اللي جنبك.") + '</span>' +
    '</div>'
  );

  /* الخبرة: مكان الشغل والحرفة والمدة — مش رقم واحد ولا ليستة جاهزة */
  function expEntry(x, i, en) {
    var roles = (data.roles || []).concat(spec.extraRoles || []);
    var opts = '<option value="">' + (en ? "Choose the trade" : "اختار الحرفة") + '</option>' +
      roles.map(function (r) {
        return '<option value="' + r.id + '"' + (x.roleId === r.id ? " selected" : "") + '>' + (en ? r.en : r.ar) + '</option>';
      }).join("");
    var choices = [1, 3, 5, 6];
    var yearBtns = choices.map(function (v) {
      var on = Number(x.years) === v && !Number(x.months);
      var label = window.FA.expYearsLabel ? window.FA.expYearsLabel(v, 0, en) : String(v);
      return '<button type="button" class="exp-choice' + (on ? " is-on" : "") + '" data-exp-year="' + v + '" data-exp-idx="' + i + '" aria-pressed="' + (on ? "true" : "false") + '">' + label + '</button>';
    }).join("");

    return '<div class="exp-entry" data-exp-row="' + i + '">' +
      '<div class="exp-head">' +
        '<span class="exp-num">' + (en ? "Experience " : "تجربة ") + (i + 1) + '</span>' +
        (i > 0 ? '<button type="button" class="exp-del" data-exp-del="' + i + '">' + (en ? "Remove" : "امسحها") + '</button>' : '') +
      '</div>' +
      '<input type="text" class="form-control" data-exp="place" data-exp-idx="' + i + '" value="' + esc(x.place || "") + '" placeholder="' + (en ? "Where did you work? e.g. a packaging factory in Tahta" : "اشتغلت فين؟ مثال: مصنع تعبئة في طهطا") + '" />' +
      '<select class="form-control" data-exp="roleId" data-exp-idx="' + i + '" style="margin-top:8px;">' + opts + '</select>' +
      '<div class="exp-dur-label">' + (en ? "How long did you work there?" : "قعدت هناك قد إيه؟") + '</div>' +
      '<div class="exp-choices">' + yearBtns + '</div>' +
    '</div>';
  }

  function experienceBlock() {
    var list = (Array.isArray(d.experiences) ? d.experiences : []);
    if (d.firstJob) {
      return '<div class="exp-wrap" style="margin-top:12px;">' +
        '<div class="exp-first-note">' + (isEn ? "First job — no experience yet." : "ده أول شغل ليا — مفيش خبرة سابقة.") +
          ' <button type="button" class="link-btn" data-exp-first="0">' + (isEn ? "I do have experience" : "لأ، عندي خبرة") + '</button></div>' +
        '</div>';
    }
    if (!list.length) list = [{ place: "", roleId: "", years: "", months: "" }];
    var total = window.FA.totalExperienceYears ? window.FA.totalExperienceYears(d) : 0;
    var totalTxt = "";
    if (total > 0) {
      var yrs = Math.floor(total), mos = Math.round((total - yrs) * 12);
      totalTxt = isEn
        ? "Total: " + (yrs ? yrs + (yrs === 1 ? " year" : " years") : "") + (mos ? (yrs ? " and " : "") + mos + " months" : "")
        : "إجمالي الخبرة: " + (yrs ? yrs + " سنين" : "") + (mos ? (yrs ? " و" : "") + mos + " شهور" : "");
    }
    return '<div class="exp-wrap' + (v.hasError(errs, "experiences") ? " has-error" : "") + '" style="margin-top:12px;">' +
      '<div class="exp-title">' + (isEn ? "Your experience" : "خبرتك") + ' <span class="exp-hint">' + (isEn ? "(optional)" : "(اختياري)") + '</span></div>' +
      list.map(function (x, i) { return expEntry(x, i, isEn); }).join("") +
      '<div class="exp-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" data-exp-add="1">' + (isEn ? "+ Add another experience" : "+ ضيف تجربة تانية") + '</button>' +
        '<button type="button" class="link-btn" data-exp-first="1">' + (isEn ? "This is my first job" : "ده أول شغل ليا") + '</button>' +
      '</div>' +
      (totalTxt ? '<div class="exp-total">' + totalTxt + '</div>' : "") +
      v.fieldError(errs, "experiences", isEn) +
    '</div>';
  }

  /* 3 — his trade: everything typed, no lists to open */
  var sec3 = sec("٣", isEn ? "Your trade" : "صنعتك",
    isEn ? "Pick the closest answer from each list. Everything after the trade is optional." : "اختار أقرب حاجة من كل قائمة. وكل اللي بعد الصنعة اختياري.",
    typeChosenStrip +
    '<div style="margin-top:12px;">' +
      fg(isEn ? "What is your trade or skill?" : "مهنتك إيه أو الحرفة أو المهارة", true,
        '<input id="w-role" type="text" class="form-control" data-worker-field="roleText" data-worker-pick="role" value="' + esc(d.roleText || roleLabel(d.roleId)) + '" placeholder="' + (isEn ? "e.g. packaging worker" : "مثال: موظف تعبئة وتغليف") + '" />',
        "roleId", isEn ? "Factory, shop, restaurant, clinic — pick the closest to your work." : "منشأة، محل، مطعم، عيادة — اختار أقرب حاجة لشغلك.") +
    '</div>' +
    experienceBlock() +
    (d.workType === "daily"
      ? '<div style="margin-top:12px;">' +
          fg(isEn ? "How many days a week?" : "كام يوم في الأسبوع؟", true,
            '<input id="w-days" type="number" inputmode="numeric" min="1" max="7" class="form-control ltr-input" data-worker-field="daysPerWeek" value="' + (d.daysPerWeek === "" || d.daysPerWeek === null || d.daysPerWeek === undefined || Number(d.daysPerWeek) === 0 ? "" : d.daysPerWeek) + '" placeholder="' + (isEn ? "1 – 7" : "من 1 لـ 7") + '" />',
            "daysPerWeek", isEn ? "You picked daily work, so say how many days you want." : "انت اخترت شغل باليومية، فقول عايز كام يوم.")
        + '</div>'
      : "") +
    '<div style="margin-top:12px;">' +
      fg(isEn ? "Qualification" : "المؤهل", false,
        '<select id="w-edu" class="form-control" data-worker-field="education">' +
          [["read_write","يقرأ ويكتب","Reads and writes"],["primary","ابتدائي","Primary"],["prep","إعدادي","Preparatory"],["secondary","ثانوي","Secondary"],["diploma","دبلوم","Diploma"],["bachelor","بكالوريوس","Bachelor"],["master","ماجستير أو دكتوراه","Master or PhD"]].map(function (o) {
            return '<option value="' + o[0] + '"' + (d.education === o[0] ? " selected" : "") + '>' + (isEn ? o[2] : o[1]) + '</option>';
          }).join("") +
        '</select>',
        "education", isEn ? "Optional — it helps with the jobs that ask for it." : "اختياري — بيساعد في الوظائف اللي بتطلب مؤهل.") +
    '</div>' +
    (d.workType === "student" ? '<div style="margin-top:12px;">' +
      fg(isEn ? "Morning or evening study?" : "بتدرس صباحي ولا مسائي؟", true,
        '<select id="w-study" class="form-control" data-worker-field="studyTime">' +
          '<option value="">' + (isEn ? "— choose —" : "— اختار —") + '</option>' +
          '<option value="morning"' + (d.studyTime === "morning" ? " selected" : "") + '>' + (isEn ? "Morning" : "صباحي") + '</option>' +
          '<option value="evening"' + (d.studyTime === "evening" ? " selected" : "") + '>' + (isEn ? "Evening" : "مسائي") + '</option>' +
        '</select>',
        "studyTime", isEn ? "You picked work while you study, so say which so the shift does not clash with your classes." : "انت اخترت شغل وأنا طالب، فقول صباحي ولا مسائي عشان الوردية متتعارضش مع محاضراتك.") +
    '</div>' : "") +
    (d.workType === "disability" ? '<div style="margin-top:12px;">' +
      fg(isEn ? "Type of disability" : "نوع الإعاقة", false,
        '<select id="w-dis-type" class="form-control" data-worker-field="disType">' +
          '<option value="">' + (isEn ? "— choose —" : "— اختار —") + '</option>' +
          ["حركية|motor", "بصرية|vision", "سمعية|hearing", "ذهنية|intellectual", "أخرى|other"].map(function (p) {
            var ar = p.split("|")[0], id = p.split("|")[1];
            return '<option value="' + id + '"' + (d.disType === id ? " selected" : "") + '>' + (isEn ? id : ar) + '</option>';
          }).join("") +
        '</select>', "disType",
        isEn ? "Shown only to the facility you apply to. Never published." : "بتظهر بس للمنشأة اللي بتقدّم عندها. مش بتنشر للعامة.",
        isEn ? "(optional)" : "(اختياري)") +
      fg(isEn ? "How much does it affect your work?" : "درجة الإعاقة", false,
        '<select id="w-dis-degree" class="form-control" data-worker-field="disDegree">' +
          '<option value="">' + (isEn ? "— choose —" : "— اختار —") + '</option>' +
          ["بسيطة|light", "متوسطة|medium", "شديدة|severe"].map(function (p) {
            var ar = p.split("|")[0], id = p.split("|")[1];
            return '<option value="' + id + '"' + (d.disDegree === id ? " selected" : "") + '>' + (isEn ? id : ar) + '</option>';
          }).join("") +
        '</select>', "disDegree",
        isEn ? "Pick the closest one; you can change it any time." : "اختار الأقرب ليك، وتقدر تغيّره في أي وقت.",
        isEn ? "(optional)" : "(اختياري)") +
      '<div class="form-group" style="margin-top:10px;">' +
        '<label class="form-label">' + (isEn ? "What do you need at work? " : "محتاج إيه في مكان العمل؟ ") + v.reqMark(false, isEn) + '</label>' +
        ["needRamp|منحدر|Ramp", "needLift|مصعد|Lift", "needBath|حمام مهيّأ|Accessible bathroom", "needTransport|مواصلات|Transport", "needFlex|ساعات مرنة|Flexible hours", "needTools|أدوات مساعدة|Assistive tools"].map(function (p) {
          var parts = p.split("|"), id = parts[0], ar = parts[1], en = parts[2];
          return '<label class="check-card" style="display:block;margin-bottom:6px;">' +
            '<input type="checkbox" data-worker-field="' + id + '"' + (d[id] ? " checked" : "") + ' /> ' +
            (isEn ? en : ar) + '</label>';
        }).join("") +
        '<span class="form-hint">' + (isEn ? "Tick whatever applies — it helps the facility prepare the place." : "علّم على اللي ينفعك — بيساعد المنشأة تجهّز المكان.") + '</span>' +
      '</div>' +
      fg(isEn ? "Do you have a disability or habilitation card?" : "عندك بطاقة إعاقة أو شهادة تأهيل؟", false,
        '<select id="w-dis-card" class="form-control" data-worker-field="disCard">' +
          '<option value="">' + (isEn ? "— choose —" : "— اختار —") + '</option>' +
          ["بطاقة إعاقة|disability_card", "شهادة تأهيل|habilitation", "لا|none"].map(function (p) {
            var ar = p.split("|")[0], id = p.split("|")[1];
            return '<option value="' + id + '"' + (d.disCard === id ? " selected" : "") + '>' + (isEn ? id : ar) + '</option>';
          }).join("") +
        '</select>', "disCard",
        isEn ? "Used only to match you with the right work." : "بتتستخدم بس عشان نوصلك بالشغل المناسب.",
        isEn ? "(optional)" : "(اختياري)") +
      fg(isEn ? "What kind of work is comfortable for you?" : "إيه نوع الشغل اللي يريحك؟", false,
        '<textarea id="w-comfort" class="form-control" rows="2" data-worker-field="comfortNote" placeholder="' +
          (isEn ? "In your own words — sitting work, light carrying, quiet place…" : "بكلامك انت — شغل قعدة، شيل خفيف، مكان هادي…") + '">' +
          esc(d.comfortNote || "") + '</textarea>', "comfortNote",
        isEn ? "Optional, and it never blocks your registration. No medical details."
             : 'اختياري، وعمره ما هيمنع تسجيلك. مفيش بيانات طبية.',
        isEn ? "(optional)" : "(اختياري)") +
    '</div>' : "")
  );

  /* 4 — the mobile number, last */
  var sec4 = sec("٤", isEn ? "Your mobile number — the last step" : "رقم تليفونك — آخر خطوة",
    isEn ? "Write the number and press save — no confirmation code." : "اكتب رقمك واضغط سجّل — مفيش كود تأكيد.",
    errSummary() +
    '<label class="check-card ' + (v.hasError(errs, "declared") ? "has-error" : "") + '">' +
      '<input type="checkbox" data-worker-field="declared" ' + (d.declared ? "checked" : "") + ' />' +
      '<span><strong>' + (isEn ? "Everything I wrote above is true" : "كل اللي كتبته فوق صح") + '</strong>' +
        '<span class="form-hint">' + (isEn ? "Wrong data stops the account." : "لو فيه حاجة غلط، الحساب بيتوقف.") + '</span></span>' +
    '</label>' +
    v.fieldError(errs, "declared", isEn) +
    '<div class="wf-phone-block" style="margin-top:14px;">' +
      fg(isEn ? "Mobile number" : "رقم الموبايل", true,
        '<input id="w-phone" type="tel" class="form-control ltr-input" data-worker-field="phone" value="' + (d.phone || "") + '" placeholder="01xxxxxxxxx" />',
        "phone", isEn ? "11 digits, starting 010 / 011 / 012 / 015." : "11 رقم، بيبدأ بـ 010 أو 011 أو 012 أو 015.") +
      '<div class="step-actions" style="justify-content:flex-start;margin-top:14px;">' +
        '<button type="button" class="btn btn-primary btn-lg" data-action="submit-worker">' + (isTrial ? (isEn ? "Show the matching factories (trial)" : "شوف المنشآت المناسبة (تجربة)") : (editing ? (isEn ? "Save the changes" : "احفظ التعديلات") : (isEn ? "Save my profile" : "سجّل ملفي"))) + '</button>' +
      '</div>' +
    '</div>'
  );

  /* ---- side card: how the factory sees him ---- */
  var done = [
    !!(d.nameAr && d.zoneId),
    !!(d.roleId && d.experienceYears !== "")
  ];

  var preview =
    '<div class="card profile-preview">' +
      '<div class="preview-top">' +
        '<span class="badge badge-teal">' + (isEn ? "How factories see you" : "معاينة ملفك كما يراه المنشأة") + '</span>' +
        (d.idFront && d.idBack
          ? '<span class="badge badge-amber">' + (isEn ? "ID with us" : "البطاقة وصلتنا") + '</span>'
          : '<span class="badge badge-amber">' + (isEn ? "No ID photo yet" : "مفيش صورة بطاقة") + '</span>') +
      '</div>' +
      '<h3 class="preview-name">' + (d.nameAr || (isEn ? "Your name" : "اسمك يظهر هنا")) + '</h3>' +
      '<div class="preview-role">' + store.getRoleLabel(d.roleId) + '</div>' +
      '<div class="preview-rows">' +
        (d.workType
          ? '<div>\u{1F3AF} ' + ({
              factory: isEn ? "Factory work" : "شغل في منشأة",
              daily: isEn ? "Daily work" : "شغل باليومية",
              student: isEn ? "Work while studying" : "شغل وأنا طالب",
              disability: isEn ? "Work that fits me" : "شغل يناسب إعاقتي",
              any: isEn ? "Any work" : "أي شغل متاح"
            }[d.workType] || "") + '</div>'
          : "") +
        '<div>\u{1F4CD} ' + store.getGovLabel(d.govId) + ' — ' + store.getZoneLabel(d.zoneId) + '</div>' +
        '<div>\u{1F6E0} ' + (d.experienceYears === "" ? "-" : d.experienceYears) + ' ' + (isEn ? "years of experience" : "سنوات خبرة") + '</div>' +
        (d.idFront && d.idBack && d.selfie
          ? '<div>✅ ' + (isEn ? "Card (both sides) + your photo" : "البطاقة (وشين) + صورتك") + '</div>'
          : '') +
        (d.availability ? '<div>\u{1F552} ' + store.getAvailabilityLabel(d.availability) + '</div>' : "") +
        '<div>\u{1F4F1} ' + (d.phone || "010x xxx xxxx") + '</div>' +
      '</div>' +
      '<div class="progress-block">' +
        '<div class="progress-head"><span>' + (isEn ? "Profile completeness" : "اكتمال الملف") + '</span><strong>' + done.filter(Boolean).length + '/2</strong></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + (done.filter(Boolean).length * 50) + '%"></div></div>' +
      '</div>' +
    '</div>';

  var introHtml =
    '<div class="worker-intro">' +
      '<div>' +
        '<h1 class="page-title">' + (editing
          ? (isEn ? "Correct your details" : "عدّل بياناتك")
          : (isEn ? "Register in four steps" : "سجّل ملفك في ٤ خطوات")) + '</h1>' +
        '<p class="page-sub">' + (editing
          ? (isEn ? "The form is filled from your file. Change what needs changing and save: it stays the same file, not a new one."
                  : "الفورم مليان من ملفك. غيّر اللي محتاج تغييره واحفظ — نفس الملف، مش ملف جديد.")
          : (isEn
            ? "The form is four steps, whether you work in a factory, a shop or by the day."
            : 'الفورم أربع خطوات، سواء شغلك في منشأة أو محل أو باليومية.')) + '</p>' +
      '</div>' +
      (isTrial
        ? window.FA.demoNote(isEn, isEn
            ? "Trial run: the steps are filled with sample data, and nothing is saved."
            : 'تجربة: الخطوات مليانة ببيانات أمثلة، ومفيش حاجة بتتحفظ.', "strong")
        : "") +
      '<div class="worker-intro-side">' +
        '<span class="badge badge-teal">' + (isEn ? "Four steps" : "٤ خطوات") + '</span>' +
        '<strong>' + (isEn ? "Your mobile number comes last" : "رقم موبايلك في آخر خطوة") + '</strong>' +
        '<span class="muted-sm">' + (isEn ? "ID photos · markaz · trade · mobile" : "صور البطاقة ← المركز ← الصنعة ← الموبايل") + '</span>' +
      '</div>' +
    '</div>';

  /* ======================= STEP ZERO — what kind of work ======================= */
  var typeCards = '<div class="type-grid" data-stagger>' +
    workTypes.map(function (t) {
      return '<button type="button" class="type-card ' + (d.workType === t.id ? "active" : "") + '" data-work-type="' + t.id + '">' +
        '<span class="type-icon">' + (window.FA.icons[t.icon] || window.FA.icons.briefcase) + '</span>' +
        '<strong>' + (isEn ? t.en : t.ar) + '</strong>' +
        '<span class="type-sub">' + (isEn ? t.subEn : t.subAr) + '</span>' +
      '</button>';
    }).join("") +
  '</div>';

  var typePick = sec("", isEn ? "What kind of work are you after?" : "بتدوّر على شغل إيه؟",
    isEn ? "Pick one and the rest of the form fits itself to it." : "اختار واحدة، والباقي بيتظبط على اختيارك.",
    typeCards);

  /* Nothing else is asked until he picks a type: that is the first screen. */
  if (!chosenType) {
    return '<section class="section-sm"><div class="container">' +
      introHtml +
      '<div class="card wf-page">' + typePick + '</div>' +
    '</div></section>';
  }

  return '<section class="section-sm"><div class="container">' +
    introHtml +
    typeChosenStrip +
    '<div class="worker-layout"><div class="card wf-page">' +
      hpField + sec1 + sec2 + sec3 + sec4 +
    '</div>' + preview + '</div>' +
  '</div></section>';
};
