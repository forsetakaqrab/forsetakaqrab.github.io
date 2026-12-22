/* بلاغ مشكلة — شاشة بلاغ حقيقية: مين بيبلّغ، عن مين، السبب، والتفاصيل.
   كل حاجة عليها «عرض توضيحي» عشان محدش يفتكر إن بلاغ حقيقي اتسجل. */
(function () {
  window.FA = window.FA || {};

  var S = { sent: false, side: "", worker: "", facility: "", reason: "", details: "", phone: "", errors: [], busy: false, ref: "", failed: false };

  var SUPA_URL = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var SUPA_KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  /* البلاغ بيتكتب في نفس قاعدة بيانات المشروع، زي التسجيلات بالظبط */
  function sendReport(cb) {
    var ref = "BLG-" + (Date.now().toString(36) + Math.random().toString(36).slice(2, 5)).replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase();
    var row = {
      ref: ref,
      side: S.side === "facility" ? "facility" : "worker",
      worker: String(S.worker || "").slice(0, 120),
      facility: String(S.facility || "").slice(0, 120),
      reason: String(S.reason || "").slice(0, 40),
      details: String(S.details || "").slice(0, 1000),
      phone: String(S.phone || "").slice(0, 20)
    };
    fetch(SUPA_URL + "/rest/v1/problem_reports", {
      method: "POST",
      headers: { apikey: SUPA_KEY, Authorization: "Bearer " + SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row)
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) {}
        cb(r.ok ? { ref: ref } : null);
      });
    }).catch(function () { cb(null); });
  }

  var REASONS = [
    { id: "late", ar: "مش بيجي في المواعيد", en: "Keeps missing the hours" },
    { id: "quit", ar: "سايب الشغل من غير إبلاغ", en: "Left the job without telling anyone" },
    { id: "work", ar: "مش بيعمل شغله", en: "Not doing the work" },
    { id: "behaviour", ar: "سلوك غير مناسب", en: "Inappropriate behaviour" },
    { id: "other", ar: "سبب تاني", en: "Another reason" }
  ];

  var SAMPLE = {
    worker: "أحمد محمود — W-206",
    facility: "مصنع أخميم للصلب",
    phone: "01012345678",
    reason: "late",
    details: {
      ar: "بيوصل متأخر 20-30 دقيقة في 4 ورديات من آخر 6، ولما كلّمناه قال ظروف مواصلات.",
      en: "He arrives 20-30 minutes late on 4 of the last 6 shifts; when we called him he blamed transport."
    }
  };

  function isEn() { return window.FA.store.getState().lang === "en"; }
  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function L(ar, en) { return isEn() ? en : ar; }

  function err(field) {
    for (var i = 0; i < S.errors.length; i++) if (S.errors[i] === field) return true;
    return false;
  }

  function formHtml() {
    var reasons = REASONS.map(function (r) {
      return '<option value="' + r.id + '"' + (S.reason === r.id ? " selected" : "") + '>' + (isEn() ? r.en : r.ar) + '</option>';
    }).join("");

    return '' +
      '<form id="problem-report" class="rep-form" novalidate>' +
        '<div class="rep-block">' +
          '<span class="rep-label">' + L("مين اللي بيبلّغ؟", "Who is reporting?") + '</span>' +
          '<div class="rep-sides">' +
            '<button type="button" class="rep-side' + (S.side === "factory" ? " is-on" : "") + '" data-rep="side" data-value="factory">' +
              L("منشأة", "Establishment") + '</button>' +
            '<button type="button" class="rep-side' + (S.side === "worker" ? " is-on" : "") + '" data-rep="side" data-value="worker">' +
              L("عامل", "Worker") + '</button>' +
          '</div>' +
          (err("side") ? '<span class="rep-err">' + L("اختار مين بيبلّغ", "Choose who is reporting") + '</span>' : '') +
        '</div>' +

        '<div class="rep-block">' +
          '<div class="rep-block-head">' +
            '<span class="rep-label">' + L("البلاغ عن مين؟", "Who is the report about?") + '</span>' +
            '<button type="button" class="rep-sample" data-rep="sample">' + L("مثال", "Example") + '</button>' +
          '</div>' +
          '<input type="text" class="form-control" id="rep-worker" placeholder="' + L("اسم العامل أو رقم ملفه", "Worker name or file number") + '" value="' + esc(S.worker) + '" />' +
          (err("worker") ? '<span class="rep-err">' + L("اكتب اسم العامل", "Write the worker's name") + '</span>' : '') +
          '<input type="text" class="form-control" id="rep-facility" placeholder="' + L("اسم المنشأة", "Establishment name") + '" value="' + esc(S.facility) + '" style="margin-top:8px;" />' +
          (err("facility") ? '<span class="rep-err">' + L("اكتب اسم المنشأة", "Write the establishment name") + '</span>' : '') +
        '</div>' +

        '<div class="rep-block">' +
          '<span class="rep-label">' + L("المشكلة إيه؟", "What is the problem?") + '</span>' +
          '<select class="form-control" id="rep-reason">' +
            '<option value="">' + L("اختار السبب", "Choose the reason") + '</option>' + reasons +
          '</select>' +
          (err("reason") ? '<span class="rep-err">' + L("اختار السبب من القائمة", "Choose a reason from the list") + '</span>' : '') +
        '</div>' +

        '<div class="rep-block">' +
          '<span class="rep-label">' + L("التفاصيل", "The details") + '</span>' +
          '<textarea class="form-control" id="rep-details" rows="3" placeholder="' + L("اكتب اللي حصل في سطرين", "Two lines on what happened") + '">' + esc(S.details) + '</textarea>' +
        '</div>' +

        '<div class="rep-block">' +
          '<span class="rep-label">' + L("رقم تليفونك للمتابعة", "Your phone for follow-up") + '</span>' +
          '<input type="tel" inputmode="tel" class="form-control" id="rep-phone" placeholder="01xxxxxxxxx" value="' + esc(S.phone) + '" />' +
          (err("phone") ? '<span class="rep-err">' + L("اكتب رقم صحيح", "Write a valid number") + '</span>' : '') +
        '</div>' +

        (S.failed ? '<p class="rep-fine" style="background:#fff7f6;border:1px solid #fca5a5;border-radius:10px;padding:9px 12px;color:#b42318;">' + L("مش قادر أوصل للمنصة دلوقتي. جرّب تاني بعد شوية.", "Cannot reach the platform right now. Try again in a moment.") + '</p>' : "") +
        '<button type="submit" class="btn btn-primary btn-lg btn-block">' + (S.busy ? L("بيتبعت…", "Sending…") : L("ابعت البلاغ", "Send the report")) + '</button>' +
        '<p class="rep-fine">' + L("عرض توضيحي — البلاغ ده مش بيتسجل في قاعدة بيانات حقيقية.",
          "Demo — this report is not saved to a real database.") + '</p>' +
      '</form>';
  }

  function sentHtml() {
    var ref = S.ref || "";
    return '' +
      '<div class="rep-sent">' +
        '<div class="rep-sent-head">' +
          '<span class="rep-sent-icon">✓</span>' +
          '<div>' +
            '<strong>' + L("البلاغ اتسجل", "The report is in") + '</strong>' +
            '<span>' + L("رقم البلاغ ", "Report number ") + ref + '</span>' +
          '</div>' +
        '</div>' +
        '<ol class="rep-next">' +
          '<li><b>' + L("البلاغ", "The report") + '</b><span>' + L("بيوصل للمنصة مربوط بالتعيين، والطرف التاني بيعرف إن فيه بلاغ.", "It reaches the platform tied to the placement, and the other side is told a report exists.") + '</span></li>' +
          '<li><b>' + L("إنذار في نفس اليوم", "A warning the same day") + '</b><span>' + L("الطرف اللي عليه البلاغ بياخد إنذار مكتوب في نفس اليوم.", "The side being reported gets a written warning that day.") + '</span></li>' +
          '<li><b>' + L("بديل خلال ٧٢ ساعة", "A replacement within 72 hours") + '</b><span>' + L("لو اتكرر، المنصة بتبعت بديل للمنشأة خلال ٧٢ ساعة.", "If it happens again, the platform sends the facility a replacement within 72 hours.") + '</span></li>' +
        '</ol>' +
        '<p class="rep-fine">' + L("البلاغ ده متسجل عند المنصة فعلًا، ورقمه اللي فوق هو اللي تتابع بيه.", "This report is saved at the platform, and the number above is what you follow it by.") + '</p>' +
        '<div class="rep-sent-actions">' +
          '<button type="button" class="btn btn-outline" data-rep="again">' + L("بلاغ تاني", "Another report") + '</button>' +
          '<button type="button" class="btn btn-primary" data-rep="home">' + L("ارجع للرئيسية", "Back to the site") + '</button>' +
        '</div>' +
      '</div>';
  }

  window.FA.renderProblemView = function () {
    var body = S.sent ? sentHtml() : formHtml();
    return '' +
      '<section class="section-sm rep">' +
        '<div class="container container-narrow">' +
          '<div class="page-head">' +
            '<span class="section-eyebrow">' + L("بلاغ", "Report") + '</span>' +
            '<h1 class="page-title">' + L("مشكلة بين منشأة وموظف", "A problem between an establishment and an employee") + '</h1>' +
            '<p class="page-sub">' + L("اكتب البلاغ هنا، والمنصة بتتحرك عليه في نفس اليوم.", "Write the report here, and the platform acts on it the same day.") + '</p>' +
            '<span class="rep-badge rep-badge-real">' + L("بلاغ حقيقي", "A real report") + '</span>' +
          '</div>' +
          body +
        '</div>' +
      '</section>';
  };

  /* ---------------- behaviour ---------------- */
  function read() {
    var w = document.getElementById("rep-worker");
    var f = document.getElementById("rep-facility");
    var r = document.getElementById("rep-reason");
    var d = document.getElementById("rep-details");
    var p = document.getElementById("rep-phone");
    S.worker = w ? w.value : S.worker;
    S.facility = f ? f.value : S.facility;
    S.reason = r ? r.value : S.reason;
    S.details = d ? d.value : S.details;
    S.phone = p ? p.value : S.phone;
  }
  function redraw() { window.FA.store.setView("problem"); }

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-rep]") : null;
    if (!b) return;
    var act = b.getAttribute("data-rep");
    if (act === "side") {
      read();
      S.side = b.getAttribute("data-value");
      S.errors = [];
      redraw();
    } else if (act === "sample") {
      read();
      S.worker = SAMPLE.worker;
      S.facility = SAMPLE.facility;
      S.reason = SAMPLE.reason;
      S.details = isEn() ? SAMPLE.details.en : SAMPLE.details.ar;
      S.phone = S.phone || SAMPLE.phone;
      S.errors = [];
      redraw();
    } else if (act === "again") {
      S.sent = false; S.reason = ""; S.details = ""; S.errors = [];
      redraw();
    } else if (act === "home") {
      S.sent = false;
      window.FA.store.setView("landing");
    }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || f.id !== "problem-report") return;
    e.preventDefault();
    read();
    var errs = [];
    if (!S.side) errs.push("side");
    if (!S.worker.trim()) errs.push("worker");
    if (!S.facility.trim()) errs.push("facility");
    if (!S.reason) errs.push("reason");
    var digits = String(S.phone).replace(/\D/g, "");
    if (digits.length < 10) errs.push("phone");
    S.errors = errs;
    if (errs.length) { redraw(); return; }
    if (S.busy) return;
    S.busy = true; S.failed = false;
    sendReport(function (row) {
      S.busy = false;
      if (!row) { S.failed = true; redraw(); return; }
      S.ref = row.ref || (row.id ? "BLG-" + String(row.id).replace(/-/g, "").slice(0, 6).toUpperCase() : "BLG");
      S.sent = true;
      redraw();
    });
  }, true);
})();
