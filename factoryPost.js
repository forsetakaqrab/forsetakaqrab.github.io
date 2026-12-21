/* ==========================================================================
   Factory side: full request form (spec B6–B9) + factory data & verification
   ========================================================================== */
window.FA = window.FA || {};

(function () {
  function rolesList(isEn) {
    return window.FA.data.roles.concat(window.FA.spec.extraRoles).map(function (r) {
      return '<option value="' + r.id + '">' + (isEn ? r.en : r.ar) + '</option>';
    }).join("");
  }

  function todayStr() { return new Date().toISOString().slice(0, 10); }

  /* A registry or a tax card that has already expired cannot carry a hire. */
  function expiryLine(value, ar, en, isEn) {
    if (!value) return "";
    var today = todayStr();
    var expired = String(value) < today;
    var soon = !expired && (Date.parse(value) - Date.parse(today)) / 86400000 <= 60;
    return '<span class="badge ' + (expired ? "badge-rose" : soon ? "badge-amber" : "badge-emerald") + '" style="margin:6px 4px 0 0;">' +
      (isEn ? en : ar) + ': ' + value +
      (expired ? (isEn ? " — expired" : " — منتهي") : soon ? (isEn ? " — expires soon" : " — قرب ينتهي") : (isEn ? " — valid" : " — ساري")) +
    '</span>';
  }

  /* Plant photos: more than one, because one photo proves nothing. */
  function photosBlock(p, isEn, errs) {
    var v = window.FA.vfy;
    var photos = p.photos || [];
    return '<div class="form-group ' + (v.hasError(errs, "photos") ? "has-error" : "") + '">' +
      '<label class="form-label">' + (isEn ? "Plant photos (outside / production line)" : "صور للمنشأة (من الخارج وخط الإنتاج)") + ' ' + v.reqMark(true, isEn) + '</label>' +
      '<div class="photo-grid">' +
        photos.map(function (ph, i) {
          return '<div class="photo-cell">' +
            (ph.previewUrl ? '<img src="' + ph.previewUrl + '" alt="" />' : '<span class="upload-file-icon">🖼</span>') +
            '<button type="button" class="upload-clear" data-upload-remove="' + i + '">' + (isEn ? "remove" : "حذف") + '</button>' +
          '</div>';
        }).join("") +
        '<label class="photo-add" for="f-photos">' +
          '<input id="f-photos" type="file" class="upload-input" accept="image/*" multiple data-upload="photos" />' +
          '<span>+</span><small>' + (isEn ? "Add a photo" : "ضيف صورة") + '</small>' +
        '</label>' +
      '</div>' +
      '<span class="form-hint">' + (isEn ? "At least one photo of the plant itself — outside, gate, production line." : "صورة واحدة على الأقل للمنشأة نفسه — من بره، البوابة، خط الإنتاج.") + '</span>' +
      v.fieldError(errs, "photos", isEn) +
    '</div>';
  }

  window.FA.renderPostRequestTab = function (state, isEn) {
    var data = window.FA.data;
    var spec = window.FA.spec;
    var v = window.FA.vfy;
    var p = state.factoryProfile;
    var errs = state.factoryErrors || [];
    var sanity = window.FA.store.sanityCheck(p, state.pendingCount || 4);
    var notReady = window.FA.store.validateFactory(p);
    function f(label, required, inner, field) {
      return '<div class="form-group ' + (v.hasError(errs, field) ? "has-error" : "") + '">' +
        '<label class="form-label">' + label + ' ' + v.reqMark(required, isEn) + '</label>' + inner +
        v.fieldError(errs, field, isEn) + '</div>';
    }

    var gateBanner = notReady.length
      ? '<div class="alert alert-warn"><div><strong>' + (isEn ? "Factory data is incomplete." : "بيانات المنشأة غير مكتملة.") + '</strong><br />' +
        (isEn ? "A request can only be published after the factory file and its verification are complete. "
              : "لا يمكن نشر الطلب إلا بعد استكمال ملف المنشأة وخطوات التحقق. ") +
        '<ul class="muted-sm" style="margin:8px 0 0;padding-inline-start:18px;">' +
          notReady.slice(0, 8).map(function (e) { return '<li>' + e.msg + '</li>'; }).join("") +
        '</ul>' +
        (notReady.length > 8
          ? '<span class="muted-sm">' + (isEn ? "and " + (notReady.length - 8) + " more." : "و" + (notReady.length - 8) + " كمان.") + '</span>'
          : '') +
        '</div>' +
        '<button type="button" class="btn btn-sm btn-primary" data-portal-tab="profile">' +
        (isEn ? "Complete factory data" : "استكمال بيانات المنشأة") + '</button></div>'
      : '<div class="alert alert-ok"><strong>' + (isEn ? "Factory file complete." : "ملف المنشأة مكتمل.") + '</strong> ' +
        (isEn ? "Requests you publish go to matching immediately." : "الطلبات التي تنشرها تدخل المطابقة فوراً.") + '</div>';

    var form =
      '<form id="post-request-form" class="card" novalidate>' +
        '<h2 class="card-title">' + (isEn ? "New workforce requirement" : "إضافة احتياج عمالة جديد") + '</h2>' +
        '<p class="muted-sm">' + (isEn
          ? "Every field below is part of the published post, so workers see pay, shift and interview details before applying."
          : "كل حقل هنا يظهر في الإعلان المنشور، ليرى الموظف الأجر والوردية وبيانات المقابلة قبل التقديم.") + '</p>' +
        gateBanner +
        '<div class="form-section-title">' + (isEn ? "Job details & exact headcount" : "تفاصيل الوظيفة والعدد المطلوب") + '</div>' +
        '<div class="grid-2" style="gap:14px;">' +
          f(isEn ? "Job title" : "المسمى الوظيفي", true, '<input id="req-title" name="title" type="text" class="form-control" required placeholder="' + (isEn ? "e.g. Packaging line operators — Hall B" : "مثال: مشغلو خط التعبئة — عنبر ب") + '" />', "title") +
          f(isEn ? "Trade" : "التخصص", true, '<select id="req-role" name="roleId" class="form-control" required>' + rolesList(isEn) + '<option value="other"' + (p.roleId === "other" ? " selected" : "") + '>' + (isEn ? "Other — write it" : "أخرى — اكتبها") + '</option></select>', "roleId") +
          (p.roleId === "other"
            ? f(isEn ? "Write the job" : "اكتب الوظيفة", true, '<input type="text" class="form-control" data-factory-field="roleOther" value="' + (p.roleOther || "") + '" placeholder="' + (isEn ? "The job title in your words" : "اسم الوظيفة بكلامك") + '" />', "roleOther")
            : "") +
          f(isEn ? "Exact number needed" : "العدد المطلوب بدقة", true, '<input id="req-count" name="neededCount" type="number" min="1" max="150" value="4" class="form-control" required />', "neededCount") +
          f(isEn ? "Required experience" : "مستوى الخبرة", true, '<select id="req-exp" name="experienceId" class="form-control" required>' +
            data.experienceLevels.map(function (e) { return '<option value="' + e.id + '">' + (isEn ? e.en : e.ar) + '</option>'; }).join("") + '</select>', "experienceId") +
        '</div>' +
        f(isEn ? "Core skills required" : "المهارات الأساسية المطلوبة", true,
          '<input id="req-skills" name="skills" type="text" class="form-control" required placeholder="' + (isEn ? "e.g. packaging line operation, PLC basics" : "مثال: تشغيل خطوط تعبئة، أساسيات PLC") + '" />', "skills") +
        '<div class="form-group" style="margin-top:14px;"><label class="form-label">' + (isEn ? "Reason for hiring" : "سبب الحاجة للموظفين") + ' <span class="req-mark">*</span></label>' +
          '<div class="choice-row">' + spec.needReasons.map(function (r) {
            return '<button type="button" class="choice-pill" data-action="set-need-reason" data-value="' + r.id + '">' + (isEn ? r.en : r.ar) + '</button>';
          }).join("") + '</div>' +
          '<input type="hidden" id="req-reason" name="needReason" value="" />' +
          v.fieldError(errs, "needReason", isEn) + '</div>' +
        '<div class="form-section-title">' + (isEn ? "Work system & wage" : "نظام العمل والأجر") + '</div>' +
        '<div class="grid-2" style="gap:14px;">' +
          f(isEn ? "Pay amount (EGP)" : "قيمة الأجر (ج.م)", true, '<input id="req-salary" name="salary" type="number" min="100" class="form-control" required />', "salary") +
          f(isEn ? "Pay type" : "نوع الأجر", true, '<select id="req-salarytype" name="salaryType" class="form-control">' +
            spec.salaryTypes.map(function (s) { return '<option value="' + s.id + '">' + (isEn ? s.en : s.ar) + '</option>'; }).join("") + '</select>', "salaryType") +
          f(isEn ? "Working hours" : "ساعات العمل", true, '<input id="req-hours" name="hours" type="text" class="form-control" required placeholder="' + (isEn ? "e.g. 8 hours + 1 hour break" : "مثال: 8 ساعات + ساعة راحة") + '" />', "hours") +
          f(isEn ? "Shift system" : "نظام الورديات", true, '<select id="req-shift" name="shiftId" class="form-control" required>' +
            data.shifts.map(function (s) { return '<option value="' + s.id + '">' + (isEn ? s.en : s.ar) + '</option>'; }).join("") + '</select>', "shiftId") +
        '</div>' +
        '<div class="check-pair">' +
          '<label class="check-row"><input type="checkbox" name="transport" ' + (p.defaultTransport ? "checked" : "") + ' /><span>' + (isEn ? "Transport provided" : "توفير مواصلات") + '</span></label>' +
          '<label class="check-row"><input type="checkbox" name="insurance" checked /><span>' + (isEn ? "Social insurance registered" : "تسجيل في التأمينات") + '</span></label>' +
        '</div>' +
        '<div class="form-section-title">' + (isEn ? "Start date & interview" : "موعد البدء وآلية المقابلة") + '</div>' +
        '<div class="grid-2" style="gap:14px;">' +
          f(isEn ? "Expected start date" : "تاريخ استلام العمل المتوقع", true, '<input id="req-start" name="startDate" type="date" class="form-control" required />', "startDate") +
          f(isEn ? "Receiving person at interview" : "مسؤول الاستقبال في المقابلة", true, '<input id="req-receiver" name="receiver" type="text" class="form-control" required placeholder="' + (isEn ? "Name & title" : "الاسم والمسمى") + '" />', "receiver") +
        '</div>' +
        f(isEn ? "Interview address" : "عنوان المقابلة", true, '<input id="req-address" name="interviewAddress" type="text" class="form-control" required placeholder="' + (isEn ? "e.g. Sohag industrial zone — plot 14, gate 2" : "مثال: المنطقة الصناعية بسوهاج — قطعة 14، بوابة 2") + '" />', "interviewAddress") +
        '<div class="grid-2" style="gap:14px;margin-top:14px;">' +
          '<div class="form-group"><label class="form-label">' + (isEn ? "Governorate" : "المحافظة") + '</label>' +
            '<input type="hidden" name="govId" value="sohag" /><div class="form-control form-control-static">' + (isEn ? "Sohag — only governorate in this phase" : "سوهاج — المحافظة الوحيدة في المرحلة دي") + '</div></div>' +
          f(isEn ? "Markaz" : "المركز", true, '<select id="req-zone" name="zoneId" class="form-control" required>' +
            data.markaz.map(function (z) { return '<option value="' + z.id + '" ' + (p.zoneId === z.id ? "selected" : "") + '>' + (isEn ? z.en : z.ar) + '</option>'; }).join("") + '</select>', "zoneId") +
        '</div>' +
        '<div class="form-group" style="margin-top:14px;"><label class="form-label" for="req-notes">' + (isEn ? "Extra notes" : "ملاحظات إضافية") + ' ' + v.reqMark(false, isEn) + '</label>' +
          '<textarea id="req-notes" name="notes" rows="3" class="form-control" placeholder="' + (isEn ? "Machine types, safety rules, canteen..." : "نوع الماكينات، اشتراطات السلامة، كانتين...") + '"></textarea></div>' +
        '<div class="sanity-box ' + (sanity.status === "review" ? "warn" : "") + '">' +
          '<strong>' + (isEn ? "Headcount sanity check" : "فحص نسبة التناسب بين حجم المنشأة والعدد المطلوب") + ' ' + v.simBadge(isEn, isEn ? "Auto check" : "فحص آلي") + '</strong>' +
          '<p>' + (isEn
            ? "Current workers: " + (p.currentWorkers || 0) + " — requested now: 4 → ratio updates as you type."
            : "عدد الموظفين الحالي: " + (p.currentWorkers || 0) + " — المطلوب في هذا الطلب: 4 → تتحدث النسبة أثناء الكتابة.") + '</p>' +
          '<p class="muted-sm">' + (isEn
            ? "If the request is 20+ workers and double the plant size, or 10+ and triple, the platform holds it for review before publishing."
            : "إذا كان الطلب 20 موظفاً أو أكثر ويساوي ضعف حجم المنشأة، أو 10 أو أكثر ويساوي ثلاثة أضعافه، يعلّق النظام الطلب للمراجعة قبل النشر.") + '</p>' +
        '</div>' +
        '<div class="btn-row" style="margin-top:16px;">' +
          '<button type="submit" class="btn btn-primary btn-lg">' + (isEn ? "Publish request & match" : "نشر الطلب وتشغيل المطابقة") + '</button>' +
          '<span class="muted-sm">' + (notReady.length
            ? (isEn ? "Before publishing, " + notReady.length + " items of the factory file are still needed — they are listed above."
                    : "قبل النشر فاضل " + notReady.length + " بند في ملف المنشأة — مكتوبين فوق.")
            : (isEn ? "Publishing requires a complete factory file." : "النشر يتطلب ملف منشأة مكتملاً.")) + '</span>' +
        '</div>' +
      '</form>';

    var side =
      '<div class="card side-dark sticky-side">' +
        '<span class="badge badge-amber" style="margin-bottom:10px;">' + (isEn ? "How the ranking works" : "كيف يرتب النظام المرشحين؟") + '</span>' +
        '<h3 style="color:#fff;margin-bottom:12px;font-size:1.1rem;">' + (isEn ? "4 matching weights" : "معادلة المطابقة (4 معايير)") + '</h3>' +
        '<ul class="dark-list">' +
          '<li><strong>40%</strong> ' + (isEn ? "Trade & skill fit" : "تطابق التخصص والمهارة") + '</li>' +
          '<li><strong>25%</strong> ' + (isEn ? "Distance to the plant" : "القرب الجغرافي من المنشأة") + '</li>' +
          '<li><strong>20%</strong> ' + (isEn ? "Years of experience" : "سنوات الخبرة") + '</li>' +
          '<li><strong>15%</strong> ' + (isEn ? "Shift availability & verified ID" : "التفرغ للوردية وتوثيق الهوية") + '</li>' +
        '</ul>' +
        '<div class="side-note">' + (isEn
          ? "Expected pay and shift acceptance from the worker profile are used to filter nominations, so pay below their expectation is never offered silently."
          : "الراتب المتوقع وقبول الورديات في ملف الموظف يُستخدمان لفلترة الترشيحات، فلا يُعرض عليه أجر أقل من توقعه دون علمه.") + '</div>' +
      '</div>';

    return '<div class="grid-2" style="align-items:start;gap:20px;">' + form + side + '</div>';
  };

  window.FA.renderFactoryProfileTab = function (state, isEn) {
    var p = state.factoryProfile;
    var v = window.FA.vfy;
    var store = window.FA.store;
    var errs = state.factoryErrorsShown ? store.validateFactory(p) : [];

    function f(label, inner, field) {
      return '<div class="form-group ' + (v.hasError(errs, field) ? "has-error" : "") + '">' +
        '<label class="form-label">' + label + ' ' + v.reqMark(true, isEn) + '</label>' + inner +
        v.fieldError(errs, field, isEn) + '</div>';
    }

    var body =
      '<div class="grid-2" style="align-items:start;gap:20px;">' +
        '<div class="card">' +
          '<h2 class="card-title">' + (isEn ? "Factory file" : "ملف المنشأة") + '</h2>' +
          '<p class="muted-sm">' + (isEn
            ? "Five things and you can publish. Anything else is optional."
            : "خمس حاجات وبس وتقدر تنشر. أي حاجة تانية اختيارية.") + '</p>' +
          f(isEn ? "Trade name" : "الاسم التجاري للمنشأة",
            '<input type="text" class="form-control" data-factory-field="nameAr" value="' + (p.nameAr || "") + '" />', "nameAr") +
          f(isEn ? "What the factory does" : "نشاط المنشأة",
            '<input type="text" class="form-control" data-factory-field="activityAr" value="' + (p.activityAr || "") + '" placeholder="' + (isEn ? "e.g. engineering & packaging" : "مثال: صناعات هندسية وتعبئة") + '" />', "activityAr") +
          f(isEn ? "Address" : "العنوان",
            '<input type="text" class="form-control" data-factory-field="address" value="' + (p.address || "") + '" placeholder="' + (isEn ? "e.g. Sohag industrial zone — plot 14" : "مثال: المنطقة الصناعية بسوهاج — قطعة 14") + '" />', "address") +
          '<div class="form-group ' + (v.hasError(errs, "gps") ? "has-error" : "") + '">' +
            '<label class="form-label">' + (isEn ? "Location on the map" : "الموقع على الخريطة") + ' ' + v.reqMark(true, isEn) + '</label>' +
            v.gpsBox({ isEn: isEn, draft: { gpsCaptured: p.gpsCaptured, gpsLat: p.gpsLat || 0, gpsLng: p.gpsLng || 0 }, scope: "factory" }) +
            v.fieldError(errs, "gps", isEn) + '</div>' +
          '<div class="grid-2" style="gap:14px;">' +
            f(isEn ? "Contact person" : "اسم المسؤول",
              '<input type="text" class="form-control" data-factory-field="officerName" value="' + (p.officerName || "") + '" />', "officerName") +
            f(isEn ? "Their mobile" : "رقم موبايله",
              '<input type="tel" class="form-control" data-factory-field="officerPhone" value="' + (p.officerPhone || "") + '" placeholder="01xxxxxxxxx" />', "officerPhone") +
          '</div>' +
          f(isEn ? "Current number of workers" : "عدد العمال الحاليين",
            '<input type="number" min="1" max="5000" class="form-control" data-factory-field="currentWorkers" value="' + (p.currentWorkers || "") + '" />', "currentWorkers") +
          '<div class="btn-row" style="margin-top:16px;">' +
            '<button type="button" class="btn btn-primary" data-portal-tab="post">' + (isEn ? "Go to publishing" : "الانتقال لنشر الطلب") + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<h2 class="card-title">' + (isEn ? "What is needed" : "المطلوب") + '</h2>' +
          '<ul class="dark-list">' +
            '<li>' + (isEn ? "Trade name" : "الاسم التجاري للمنشأة") + '</li>' +
            '<li>' + (isEn ? "What the factory does" : "نشاط المنشأة") + '</li>' +
            '<li>' + (isEn ? "Address and a pin on the map" : "العنوان وعلامة على الخريطة") + '</li>' +
            '<li>' + (isEn ? "Contact person and their mobile" : "اسم المسؤول ورقم موبايله") + '</li>' +
            '<li>' + (isEn ? "Current number of workers" : "عدد العمال الحاليين") + '</li>' +
          '</ul>' +
          '<div class="side-note" style="margin-top:14px;">' + (isEn
            ? "Once these five are in, requests publish straight away."
            : "أول ما الخمسة دول يكونوا موجودين، الطلبات تتنشر على طول.") + '</div>' +
        '</div>' +
      '</div>';

    return body;
  };
})();
