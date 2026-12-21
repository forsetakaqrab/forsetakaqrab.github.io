/* ==========================================================================
   تسجيل المنشأة — ثلاث خطوات قصيرة بدل الفورم الطويل.
   المطلوب بس: اسم المنشأة ونوعها ومركزها، المسؤول ورقمه، والحرفة وعدد العمال.
   السجل التجاري والبطاقة الضريبية والعنوان والدبوس والصور اختيارية ومخبّية،
   وبعد ما الإدارة تقبل الحساب بتفتح شاشة المنشأة الكاملة.
   ========================================================================== */
window.FA = window.FA || {};
(function () {
  var step = 1;
  var done = false;
  var errs = [];

  function esc(v) {
    var s = (v === undefined || v === null) ? "" : String(v);
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function P() { return window.FA.store.getState().factoryProfile || {}; }
  function isEnNow() { return window.FA.store.getState().lang === "en"; }

  function labels() {
    var S = window.FA.store;
    var isEn = isEnNow();
    return {
      zones: (window.FA.data.markaz || []).map(function (z) {
        return { id: z.id, ar: isEn ? z.en : z.ar };
      }),
      roles: (window.FA.data.roles || []).concat(window.FA.spec.extraRoles || []).map(function (r) {
        return { id: r.id, ar: isEn ? r.en : r.ar };
      }),
      shifts: (window.FA.data.shifts || []).map(function (s) {
        return { id: s.id, ar: isEn ? s.en : s.ar };
      }),
      types: (window.FA.facilityTypes || []).map(function (t) {
        return { id: t.id, ar: isEn ? t.en : t.ar };
      })
    };
  }

  function field(label, inner, required, key) {
    var bad = errs.indexOf(key) !== -1;
    return '<label class="fs-field' + (bad ? " fs-bad" : "") + '">' +
      '<span class="fs-label">' + label + (required ? ' <i class="fs-req">مطلوب</i>' : ' <i class="fs-opt">اختياري</i>') + '</span>' +
      inner +
    '</label>';
  }
  function select(key, list, value, placeholder) {
    return '<select class="fs-input" data-factory-field="' + key + '">' +
      '<option value="">' + placeholder + '</option>' +
      list.map(function (x) {
        return '<option value="' + x.id + '"' + (value === x.id ? " selected" : "") + '>' + esc(x.ar) + '</option>';
      }).join("") +
    '</select>';
  }

  function progress(isEn) {
    var names = isEn ? ["The facility", "The contact", "The job"] : ["المنشأة", "المسؤول", "الشغل"];
    return '<div class="fs-progress">' + names.map(function (n, i) {
      var num = i + 1;
      var cls = step === num ? "on" : (step > num ? "done" : "");
      return '<div class="fs-step ' + cls + '"><span class="fs-dot">' + (step > num ? "✓" : num) + '</span><span class="fs-name">' + n + '</span></div>';
    }).join('<span class="fs-line"></span>') + '</div>';
  }

  function stepOne(isEn) {
    var p = P(), L = labels();
    return field(isEn ? "Facility name" : "اسم المنشأة", '<input class="fs-input" type="text" data-factory-field="nameAr" value="' + esc(p.nameAr) + '" placeholder="' + (isEn ? "e.g. El-Nour Plastics" : "مثال: مصنع النور للبلاستيك") + '" />', true, "nameAr") +
      field(isEn ? "What kind of place?" : "نوع المنشأة", select("facilityType", L.types, p.facilityType, isEn ? "Choose the type" : "اختار النوع"), true, "facilityType") +
      (p.facilityType === "other"
        ? field(isEn ? "Write the type" : "اكتب النوع", '<input class="fs-input" type="text" data-factory-field="facilityTypeOther" value="' + esc(p.facilityTypeOther) + '" />', true, "facilityTypeOther")
        : "") +
      field(isEn ? "Markaz" : "المركز", select("zoneId", L.zones, p.zoneId, isEn ? "Choose the markaz" : "اختار المركز"), true, "zoneId");
  }

  function stepTwo(isEn) {
    var p = P();
    return field(isEn ? "Who do we talk to?" : "نتكلم مع مين؟", '<input class="fs-input" type="text" data-factory-field="officerName" value="' + esc(p.officerName) + '" placeholder="' + (isEn ? "Name of the person in charge" : "اسم المسؤول") + '" />', true, "officerName") +
      field(isEn ? "His mobile" : "رقمه", '<input class="fs-input ltr-input" type="tel" inputmode="numeric" data-factory-field="officerPhone" value="' + esc(p.officerPhone) + '" placeholder="01xxxxxxxxx" />', true, "officerPhone") +
      field(isEn ? "His job title" : "وظيفته", '<input class="fs-input" type="text" data-factory-field="officerTitle" value="' + esc(p.officerTitle) + '" placeholder="' + (isEn ? "e.g. HR officer" : "مثال: مسؤول التوظيف") + '" />', false, "") +
      field(isEn ? "Email" : "الإيميل", '<input class="fs-input ltr-input" type="email" data-factory-field="officerEmail" value="' + esc(p.officerEmail) + '" placeholder="name@company.com" />', false, "");
  }

  function stepThree(isEn) {
    var p = P(), L = labels();
    var req = (window.FA.store.getState().requests || [])[0] || {};
    return field(isEn ? "What trade do you need?" : "محتاجين إيه؟", select("roleId", L.roles, p.roleId || req.roleId, isEn ? "Choose the trade" : "اختار الحرفة"), true, "roleId") +
      field(isEn ? "How many workers?" : "كام عامل؟", '<input class="fs-input ltr-input" type="number" inputmode="numeric" min="1" max="200" data-factory-field="neededCount" value="' + esc(p.neededCount || 1) + '" />', true, "neededCount") +
      field(isEn ? "Shift" : "الوردية", select("shiftId", L.shifts, p.shiftId, isEn ? "Any shift" : "أي وردية"), false, "") +
      '<details class="fs-more"><summary>' + (isEn ? "Optional: registry, tax card, address, map" : "اختياري: السجل التجاري والبطاقة الضريبية والعنوان والدبوس") + '</summary>' +
        field(isEn ? "Commercial register number" : "رقم السجل التجاري", '<input class="fs-input ltr-input" type="text" data-factory-field="registryNo" value="' + esc(p.registryNo) + '" />', false, "") +
        field(isEn ? "Tax card number" : "رقم البطاقة الضريبية", '<input class="fs-input ltr-input" type="text" data-factory-field="taxNo" value="' + esc(p.taxNo) + '" />', false, "") +
        field(isEn ? "Activity" : "النشاط", '<input class="fs-input" type="text" data-factory-field="activityAr" value="' + esc(p.activityAr) + '" />', false, "") +
        field(isEn ? "Address" : "العنوان", '<input class="fs-input" type="text" data-factory-field="address" value="' + esc(p.address) + '" />', false, "") +
      '</details>';
  }

  window.FA.factorySignupReset = function () { step = 1; done = false; errs = []; };

  /* ---------------- حالة الحساب من قاعدة البيانات ----------------
     الإدارة لما تقبل المنشأة، القبول بيتكتب في القاعدة مش على الموبايل.
     هنا بنسأل القاعدة مرة كل دقيقة بالـ ref بتاع التسجيل، وأول ما يبقى
     «مقبول» بنفتح شاشة المنشأة على طول. */
  var checkedRefs = {};
  function syncApproval() {
    var S = window.FA.store;
    var p = P();
    if (p.status === "approved") return;
    var ref = p.regRef || (((S.getState().requests || [])[0] || {}).id || "");
    if (!ref || !window.FA.cloud || !window.FA.cloud.statusOf) return;
    var last = checkedRefs[ref] || 0;
    if (Date.now() - last < 60000) return;
    checkedRefs[ref] = Date.now();
    window.FA.cloud.statusOf(ref, function (row) {
      if (!row || !row.status) return;
      if (row.status === "approved") {
        S.updateFactory({ status: "approved" });
        S.setView("factory");
      } else if (row.status === "rejected") {
        S.updateFactory({ status: "rejected" });
        if (S.refresh) S.refresh();
      }
    });
  }

  window.FA.renderFactorySignup = function (state, isEn) {
    var p = state.factoryProfile || {};
    if (p.status !== "approved") syncApproval();
    var shell = function (inner) {
      return '<section class="section-sm"><div class="container container-narrow">' +
        '<div class="fs-head"><span class="section-eyebrow">' + (isEn ? "For facilities" : "للمنشآت") + '</span>' +
        '<h1 class="page-title" style="margin:4px 0 6px;">' + (isEn ? "Register your facility in three steps" : "سجّل منشأتك في ٣ خطوات") + '</h1>' +
        '<p class="page-sub" style="margin:0;">' + (isEn ? "Three short steps, and the rest can wait until we accept the account." : "تلات خطوات قصيرة، والباقي يستنى لما نقبل الحساب.") + '</p></div>' +
        inner +
      '</div></section>';
    };

    if (done) {
      return shell('<div class="fs-done">' +
        '<span class="fs-tick">✓</span>' +
        '<h2>' + (isEn ? "Your request arrived. It is under review." : "طلبك وصل، وهو تحت المراجعة") + '</h2>' +
        '<p>' + (isEn ? "We check the name and the contact number, usually in under a day. When the account is accepted you can post jobs and see candidates, and we will call you on the number you wrote."
                       : "بنتأكد من اسم المنشأة ورقم المسؤول، وغالبًا في أقل من يوم. لما الحساب يتقبل تقدر تنشر طلبات وتشوف المرشحين، وهنكلمك على الرقم اللي كتبته.") + '</p>' +
        '<div class="fs-done-actions">' +
          '<button type="button" class="btn btn-primary" data-nav="landing">' + (isEn ? "Back to the home page" : "ارجع للرئيسية") + '</button>' +
        '</div>' +
      '</div>');
    }

    var body = step === 1 ? stepOne(isEn) : step === 2 ? stepTwo(isEn) : stepThree(isEn);
    var back = step > 1 ? '<button type="button" class="btn btn-outline" data-fs-back="1">' + (isEn ? "Back" : "رجوع") + '</button>' : '';
    var next = step < 3
      ? '<button type="button" class="btn btn-primary" data-fs-next="1">' + (isEn ? "Next" : "اللي بعده") + '</button>'
      : '<button type="button" class="btn btn-primary" data-fs-send="1">' + (isEn ? "Send for review" : "ابعت الطلب للمراجعة") + '</button>';

    return shell(progress(isEn) +
      '<div class="fs-card">' +
        '<h2 class="fs-title">' + (isEn ? ["The facility", "The contact", "The job"][step - 1] : ["المنشأة", "المسؤول", "الشغل"][step - 1]) + '</h2>' +
        (errs.length ? '<div class="fs-err">' + (isEn ? "Fill the fields marked in red." : "كمّل الخانات اللي بالأحمر.") + '</div>' : "") +
        body +
        '<div class="fs-actions">' + back + next + '</div>' +
      '</div>' +
      '<p class="fs-note">' + (isEn ? "Nothing is published before we accept the account." : "مفيش حاجة بتتنشر قبل ما نقبل الحساب.") + '</p>');
  };

  function check(which) {
    var p = P();
    var bad = [];
    if (which === 1) {
      if (!String(p.nameAr || "").trim()) bad.push("nameAr");
      if (!p.facilityType) bad.push("facilityType");
      if (p.facilityType === "other" && !String(p.facilityTypeOther || "").trim()) bad.push("facilityTypeOther");
      if (!p.zoneId) bad.push("zoneId");
    } else if (which === 2) {
      if (!String(p.officerName || "").trim()) bad.push("officerName");
      if (!/^01[0125][0-9]{8}$/.test(String(p.officerPhone || "").replace(/\s/g, ""))) bad.push("officerPhone");
    } else {
      if (!p.roleId) bad.push("roleId");
      if (!(Number(p.neededCount) > 0)) bad.push("neededCount");
    }
    return bad;
  }

  function refresh() {
    var S = window.FA.store;
    S.save();
    S.setView(S.getState().view);
    window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var nx = t.closest("[data-fs-next]");
    if (nx) {
      e.preventDefault();
      errs = check(step);
      if (errs.length) { refresh(); return; }
      step = Math.min(3, step + 1);
      refresh();
      return;
    }
    var bk = t.closest("[data-fs-back]");
    if (bk) {
      e.preventDefault();
      errs = [];
      step = Math.max(1, step - 1);
      refresh();
      return;
    }
    var send = t.closest("[data-fs-send]");
    if (send) {
      e.preventDefault();
      errs = check(3);
      if (errs.length) { refresh(); return; }
      var S = window.FA.store;
      var p = S.getState().factoryProfile || {};
      S.updateFactory({ status: "pending" });
      var req = S.createHiringRequest({
        roleId: p.roleId,
        zoneId: p.zoneId,
        neededCount: Number(p.neededCount) || 1,
        shiftId: p.shiftId || "morning",
        titleAr: "",
        titleEn: ""
      });
      if (req && p.roleId) {
        var r = (window.FA.data.roles || []).concat(window.FA.spec.extraRoles || []).filter(function (x) { return x.id === p.roleId; })[0];
        if (r) { req.titleAr = r.ar; req.titleEn = r.en; }
      }
      if (req && req.id) S.updateFactory({ status: "pending", regRef: req.id });
      S.save();
      try { if (window.FA.cloud && window.FA.cloud.mirror) window.FA.cloud.mirror(); } catch (err) {}
      done = true;
      refresh();
      return;
    }
  }, true);
})();
