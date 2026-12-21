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
    /* Errors appear only after a first attempt to publish, so a new visitor is
       not greeted by a wall of red before typing anything. */
    var errs = state.factoryErrorsShown ? store.validateFactory(p) : [];
    var today = todayStr();

    function f(label, required, inner, field) {
      return '<div class="form-group ' + (v.hasError(errs, field) ? "has-error" : "") + '">' +
        '<label class="form-label">' + label + ' ' + v.reqMark(required, isEn) + '</label>' + inner +
        v.fieldError(errs, field, isEn) + '</div>';
    }

    var checklist = window.FA.spec.verification.factory.map(function (s) {
      var done =
        s.id === "f_registry" ? (p.registryChecked && !!p.registryExpiry && String(p.registryExpiry) >= today && !!p.taxExpiry && String(p.taxExpiry) >= today) :
        s.id === "f_activity" ? !!p.activityAr :
        s.id === "f_otp" ? p.officerVerified :
        s.id === "f_call" ? (!!p.authorizationLetter || p.confirmedByPhone) :
        s.id === "f_site" ? p.gpsCaptured :
        s.id === "f_visit" ? (p.photos || []).length > 0 :
        s.id === "f_sanity" ? true :
        s.id === "f_pay" ? p.subscribed :
        p.confirmedByPhone;
      return v.stepRow({
        isEn: isEn,
        label: isEn ? s.en : s.ar,
        done: done,
        sim: s.method !== "manual",
        note: done ? "" : (isEn ? "Pending" : "متبقٍ")
      });
    }).join("");

    var body =
      '<div class="grid-2" style="align-items:start;gap:20px;">' +
        '<div class="card">' +
          '<h2 class="card-title">' + (isEn ? "Factory file" : "ملف المنشأة") + '</h2>' +
          '<div class="form-section-title">' + (isEn ? "1. Trade name & logo" : "1. الاسم التجاري والشعار") + '</div>' +
          '<div class="grid-2" style="gap:14px;">' +
            f(isEn ? "Registered trade name" : "الاسم التجاري كما هو مسجل رسمياً", true,
              '<input type="text" class="form-control" data-factory-field="nameAr" value="' + p.nameAr + '" />', "nameAr") +
            v.upload({ isEn: isEn, id: "f-logo", name: "logo", value: p.logo, label: isEn ? "Factory logo" : "شعار المنشأة", hint: isEn ? "Optional image" : "صورة اختيارية", accept: "image/*" }) +
          '</div>' +
          f(isEn ? "Facility type" : "نوع المنشأة", false,
            '<select class="form-control" data-factory-field="facilityType">' +
              '<option value="">' + (isEn ? "Choose the type" : "اختار نوع المنشأة") + '</option>' +
              (window.FA.facilityTypes || []).map(function (t) {
                return '<option value="' + t.id + '" ' + (p.facilityType === t.id ? "selected" : "") + '>' + (isEn ? t.en : t.ar) + '</option>';
              }).join("") +
            '</select>', "facilityType") +
          (p.facilityType === "other"
            ? f(isEn ? "Write the type" : "اكتب نوع المنشأة", false,
                '<input type="text" class="form-control" data-factory-field="facilityTypeOther" value="' + (p.facilityTypeOther || "") + '" placeholder="' + (isEn ? "e.g. car wash" : "مثال: مغسلة عربيات") + '" />', "facilityTypeOther")
            : '') +
          '<div class="form-section-title">' + (isEn ? "2. Commercial registry & tax card" : "2. السجل التجاري والبطاقة الضريبية") + '</div>' +
          f(isEn ? "Commercial / industrial registry number" : "رقم السجل التجاري / الصناعي", true,
            '<input type="text" inputmode="numeric" class="form-control ltr-input" data-factory-field="registryNo" value="' + (p.registryNo || "") + '" placeholder="' + (isEn ? "6+ digits" : "6 أرقام أو أكثر") + '" />', "registryNo") +
          '<div class="grid-2" style="gap:14px;margin-top:12px;">' +
            v.upload({ isEn: isEn, id: "f-registry", name: "registryFile", value: p.registryFile, label: isEn ? "Registry file" : "ملف السجل التجاري", hint: isEn ? "Image or PDF" : "صورة أو PDF", accept: "image/*,application/pdf", errors: errs }) +
            v.upload({ isEn: isEn, id: "f-tax", name: "taxFile", value: p.taxFile, label: isEn ? "Tax card file" : "ملف البطاقة الضريبية", hint: isEn ? "Image or PDF" : "صورة أو PDF", accept: "image/*,application/pdf", errors: errs }) +
          '</div>' +
          '<div class="grid-2" style="gap:14px;margin-top:12px;">' +
            f(isEn ? "Registry expiry date" : "تاريخ انتهاء السجل التجاري", true,
              '<input type="date" class="form-control" data-factory-field="registryExpiry" value="' + (p.registryExpiry || "") + '" />', "registryExpiry") +
            f(isEn ? "Tax card expiry date" : "تاريخ انتهاء البطاقة الضريبية", true,
              '<input type="date" class="form-control" data-factory-field="taxExpiry" value="' + (p.taxExpiry || "") + '" />', "taxExpiry") +
          '</div>' +
          '<div style="margin-top:6px;">' + expiryLine(p.registryExpiry, "السجل", "Registry", isEn) + expiryLine(p.taxExpiry, "البطاقة الضريبية", "Tax card", isEn) + '</div>' +
          '<div class="btn-row" style="margin-top:12px;">' +
            '<button type="button" class="btn btn-outline btn-sm" data-action="run-registry-check">' + (isEn ? "Check registry & activity" : "فحص السجل والنشاط") + ' ' + v.simBadge(isEn) + '</button>' +
            (p.registryChecked ? '<span class="badge badge-emerald">' + (isEn ? "Matched (simulated)" : "مطابق (محاكاة)") + '</span>' : '') +
          '</div>' +
          '<div class="form-section-title">' + (isEn ? "3. Industrial activity & plant size" : "3. النشاط الصناعي وحجم المنشأة") + '</div>' +
          '<div class="grid-2" style="gap:14px;">' +
            f(isEn ? "Production field" : "مجال الإنتاج", true,
              '<input type="text" class="form-control" data-factory-field="activityAr" value="' + (p.activityAr || "") + '" placeholder="' + (isEn ? "e.g. engineering & packaging" : "مثال: صناعات هندسية وتعبئة") + '" />', "activityAr") +
            f(isEn ? "Current number of workers" : "عدد الموظفين الحالي", true,
              '<input type="number" min="1" max="5000" class="form-control" data-factory-field="currentWorkers" value="' + (p.currentWorkers || "") + '" />', "currentWorkers") +
          '</div>' +
          '<div class="form-section-title">' + (isEn ? "4. Actual address & map pin" : "4. العنوان الفعلي ودبوس الخريطة") + '</div>' +
          '<div class="grid-2" style="gap:14px;">' +
            '<div class="form-group"><label class="form-label">' + (isEn ? "Governorate" : "المحافظة") + '</label>' +
              '<input type="hidden" data-factory-field="govId" value="sohag" /><div class="form-control form-control-static">' + (isEn ? "Sohag — only governorate in this phase" : "سوهاج — المحافظة الوحيدة في المرحلة دي") + '</div></div>' +
            f(isEn ? "Markaz" : "المركز", true, '<select class="form-control" data-factory-field="zoneId">' +
              window.FA.data.markaz.map(function (z) { return '<option value="' + z.id + '" ' + (p.zoneId === z.id ? "selected" : "") + '>' + (isEn ? z.en : z.ar) + '</option>'; }).join("") + '</select>', "zoneId") +
          '</div>' +
          f(isEn ? "Full address (zone, street, plot)" : "العنوان بالكامل (منطقة، شارع، قطعة)", true,
            '<input type="text" class="form-control" data-factory-field="address" value="' + (p.address || "") + '" placeholder="' + (isEn ? "e.g. Sohag industrial zone — plot 14" : "مثال: المنطقة الصناعية بسوهاج — قطعة 14") + '" />', "address") +
          '<div class="form-group ' + (v.hasError(errs, "gps") ? "has-error" : "") + '" style="margin-top:12px;">' +
            '<label class="form-label">' + (isEn ? "Map pin" : "تثبيت الدبوس على الخريطة") + ' ' + v.reqMark(true, isEn) + '</label>' +
            v.gpsBox({ isEn: isEn, draft: { gpsCaptured: p.gpsCaptured, gpsLat: p.gpsLat || 0, gpsLng: p.gpsLng || 0 }, scope: "factory" }) +
            v.fieldError(errs, "gps", isEn) + '</div>' +
          photosBlock(p, isEn, errs) +
          '<div class="form-section-title">' + (isEn ? "5. HR officer" : "5. مسؤول التوظيف") + '</div>' +
          '<div class="grid-2" style="gap:14px;">' +
            f(isEn ? "Officer name" : "اسم المسؤول", true, '<input type="text" class="form-control" data-factory-field="officerName" value="' + (p.officerName || "") + '" />', "officerName") +
            f(isEn ? "Job title" : "المسمى الوظيفي", true, '<input type="text" class="form-control" data-factory-field="officerTitle" value="' + (p.officerTitle || "") + '" />', "officerTitle") +
            f(isEn ? "Private mobile (WhatsApp)" : "رقم التلفون الخاص وعليه واتساب", true, '<input type="tel" class="form-control" data-factory-field="officerPhone" value="' + (p.officerPhone || "") + '" placeholder="01xxxxxxxxx" />', "officerPhone") +
            f(isEn ? "The company email" : "الإيميل الخاص بالشركة", true, '<input type="email" class="form-control" data-factory-field="officerEmail" value="' + (p.officerEmail || "") + '" />', "officerEmail") +
          '</div>' +
          '<div class="inline-verify">' + v.otpBox({ isEn: isEn, draft: p, scope: "factory", sentKey: "officerOtpSent", verifiedKey: "officerVerified", field: "officerOtp", code: state.factoryOtpCode || "123456" }) + '</div>' +
          (p.officerVerified
            ? '<div class="alert alert-ok" style="margin-top:10px;"><strong>' + (isEn ? "HR officer verified" : "مسؤول التوظيف موثق") + '</strong> ' + v.simBadge(isEn) +
              '<br /><span class="muted-sm">' + (isEn ? "Mobile confirmed with a code" : "الجوال اتأكد بالكود") + ' — ' + (p.officerName || "—") + ' • ' + (p.officerTitle || "—") + ' • ' + (p.officerPhone || "—") + '</span></div>'
            : '') +
          v.upload({ isEn: isEn, id: "f-auth", name: "authorizationLetter", value: p.authorizationLetter, label: isEn ? "HR confirmation of the data review (optional)" : "تأكيد صحة مراجعة البيانات من الـHR (اختياري)", hint: isEn ? "A signed page from HR, in place of the confirmation call" : "ورقة موقّعة من الـHR بدل مكالمة التأكيد", accept: "image/*,application/pdf" }) +
          '<div class="form-section-title">' + (isEn ? "6. Financial link & publishing" : "6. الربط المالي والنشر") + '</div>' +
          '<div class="pay-box">' +
            '<div><strong>' + (isEn ? "Monthly ad package" : "باقة الإعلان الشهرية") + '</strong>' +
            '<span class="muted-sm">' + (isEn ? "Required to publish hiring requests." : "مطلوبة لنشر طلبات التوظيف.") + '</span></div>' +
            '<div class="pay-actions">' +
              (p.subscribed
                ? '<span class="badge badge-emerald">' + (isEn ? "Active — paid (simulated)" : "مفعلة — مدفوعة (محاكاة)") + '</span>'
                : '<button type="button" class="btn btn-amber btn-sm" data-action="pay-subscription">' + (isEn ? "Activate package" : "تفعيل الباقة") + ' ' + v.simBadge(isEn, isEn ? "Simulated payment" : "محاكاة دفع") + '</button>') +
            '</div>' +
          '</div>' +
          '<label class="check-card ' + (v.hasError(errs, "confirmedByPhone") ? "has-error" : "") + '">' +
            '<input type="checkbox" data-factory-field="confirmedByPhone" ' + (p.confirmedByPhone ? "checked" : "") + ' />' +
            '<span><strong>' + (isEn ? "Request confirmed by phone before publishing" : "تأكيد الطلب هاتفياً قبل النشر") + '</strong>' +
            '<span class="form-hint">' + (isEn ? "The platform calls the officer before a post goes live." : "تتصل المنصة بالمسؤول قبل نشر الإعلان.") + '</span></span>' +
          '</label>' +
          v.fieldError(errs, "confirmedByPhone", isEn) +
          '<div class="btn-row" style="margin-top:16px;">' +
            '<button type="button" class="btn btn-outline" data-action="reset-demo">' + (isEn ? "Reset demo data" : "إعادة ضبط البيانات") + '</button>' +
            '<button type="button" class="btn btn-primary" data-portal-tab="post">' + (isEn ? "Go to publishing" : "الانتقال لنشر الطلب") + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<h2 class="card-title">' + (isEn ? "Verification checklist" : "قائمة التحقق") + '</h2>' +
          '<p class="muted-sm">' + (isEn
            ? "Each item is a real platform check. Automated ones are simulated here."
            : "كل بند فحص حقيقي على المنصة. الفحوص الآلية هنا محاكاة.") + '</p>' +
          '<div class="verify-summary">' + checklist + '</div>' +
          '<div class="side-note" style="margin-top:14px;">' + (isEn
            ? "Requests stay blocked from publishing until the registry, the officer and the payment are done."
            : "يبقى نشر الطلبات موقوفاً حتى استكمال السجل وبيانات المسؤول والدفع.") + '</div>' +
        '</div>' +
      '</div>';

    return body;
  };
})();
