/* ==========================================================================
   Shared Verification UI helpers — simulated steps are always labelled
   ========================================================================== */
window.FA = window.FA || {};

window.FA.vfy = {
  /* "محاكاة" badge — attached to every step that would call a real service */
  simBadge: function (isEn, label) {
    return '<span class="sim-badge" title="' + (isEn ? "Simulated in this demo — no real service was called" : "خطوة محاكاة داخل العرض التجريبي — لا يوجد اتصال بخدمة حقيقية") + '">' +
      '<span class="sim-dot"></span>' + (label || (isEn ? "Simulated" : "محاكاة")) + '</span>';
  },

  reqMark: function (required, isEn) {
    return required
      ? '<span class="req-mark" aria-hidden="true">*</span><span class="sr-only">' + (isEn ? "required" : "إلزامي") + '</span>'
      : '<span class="opt-mark">' + (isEn ? "(optional)" : "(مستحسن)") + '</span>';
  },

  fieldError: function (errors, field, isEn) {
    var hit = (errors || []).filter(function (e) { return e.field === field; })[0];
    if (!hit) return "";
    return '<span class="field-error">' + hit.msg + '</span>';
  },

  hasError: function (errors, field) {
    return (errors || []).some(function (e) { return e.field === field; });
  },

  /* File upload control. The file never leaves the browser: name, size and a
     local preview only. Real storage is a backend job (see report). */
  upload: function (opts) {
    var isEn = opts.isEn;
    var value = opts.value;
    var errs = opts.errors || [];
    var hasErr = this.hasError(errs, opts.name);
    var preview = "";
    if (value && value.previewUrl) {
      preview = '<img src="' + value.previewUrl + '" alt="" class="upload-thumb" />';
    } else if (value) {
      preview = '<span class="upload-file-icon">' + (value.kind === "video" ? "🎬" : value.kind === "pdf" ? "📄" : "🖼") + '</span>';
    }
    return '<div class="upload-box ' + (hasErr ? "has-error" : "") + ' ' + (value ? "filled" : "") + '">' +
      '<label class="upload-label" for="' + opts.id + '">' +
        (preview || '<span class="upload-icon">⬆</span>') +
        '<span class="upload-text">' +
          '<strong>' + opts.label + '</strong>' +
          '<span class="upload-hint">' + opts.hint + '</span>' +
        '</span>' +
        '<input id="' + opts.id + '" type="file" class="upload-input" data-upload="' + opts.name + '"' +
          (opts.accept ? ' accept="' + opts.accept + '"' : "") + ' />' +
      '</label>' +
      (value ? '<div class="upload-meta">' + (value.name || "") + ' • ' + (value.sizeKb || 0) + ' KB' +
        ' <button type="button" class="upload-clear" data-upload-clear="' + opts.name + '">' + (isEn ? "remove" : "حذف") + '</button></div>' : '') +
      this.fieldError(errs, opts.name, isEn) +
      this.fieldError(errs, opts.name === "idFront" || opts.name === "idBack" ? "idImages" : "__none__", isEn) +
    '</div>';
  },

  /* One simulated verification row: label + state + action button */
  stepRow: function (opts) {
    var isEn = opts.isEn;
    var done = opts.done;
    return '<div class="vstep ' + (done ? "done" : "") + '">' +
      '<span class="vstep-state">' + (done ? "✓" : "•") + '</span>' +
      '<div class="vstep-body">' +
        '<div class="vstep-title">' + opts.label + ' ' + (opts.sim ? this.simBadge(isEn) : '') + '</div>' +
        (opts.note ? '<div class="vstep-note">' + opts.note + '</div>' : '') +
      '</div>' +
      (opts.action || '') +
    '</div>';
  },

  /* OTP block: sends a fake code, shows it openly because it is a demo */
  otpBox: function (opts) {
    var isEn = opts.isEn;
    var d = opts.draft;
    var sent = d[opts.sentKey];
    var verified = d[opts.verifiedKey];
    if (verified) {
      return '<div class="otp-box ok"><span class="vstep-state">✓</span><span>' +
        (isEn ? "Mobile confirmed with the code (simulated)." : "تم تأكيد رقم الموبايل بالرمز اللي وصلك (محاكاة).") + '</span></div>';
    }
    if (!sent) {
      return '<div class="otp-box">' +
        '<button type="button" class="btn btn-outline btn-sm" data-action="send-otp" data-otp-scope="' + opts.scope + '">' +
          (isEn ? "Send the confirmation code" : "ابعت رمز التأكيد") + '</button> ' + this.simBadge(isEn, isEn ? "Simulated SMS" : "محاكاة SMS") +
        '</div>';
    }
    return '<div class="otp-box">' +
      '<div class="otp-demo-note">' + (isEn ? "Demo code (no SMS was sent):" : "الرمز التجريبي (لم تُرسل رسالة فعلية):") +
        ' <strong class="otp-demo-code">' + opts.code + '</strong></div>' +
      '<div class="otp-row">' +
        '<input type="text" inputmode="numeric" maxlength="6" class="form-control otp-input" data-otp-field="' + opts.field + '" value="' + (d[opts.field] || "") + '" placeholder="------" />' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="verify-otp" data-otp-scope="' + opts.scope + '">' + (isEn ? "Verify" : "تأكيد") + '</button>' +
      '</div>' +
      '<div class="otp-help">' + (isEn ? "Wrong code? Send a new one." : "الرمز غير صحيح؟ أرسل رمزاً جديداً.") + '</div>' +
    '</div>';
  },

  /* GPS capture block (simulated coordinates near the chosen zone) */
  gpsBox: function (opts) {
    var isEn = opts.isEn;
    var d = opts.draft;
    if (d.gpsCaptured) {
      return '<div class="otp-box ok"><span class="vstep-state">✓</span><span>' +
        (isEn ? "Location pinned: " : "تم تثبيت الموقع: ") + d.gpsLat.toFixed(4) + ', ' + d.gpsLng.toFixed(4) +
        ' ' + this.simBadge(isEn) + '</span></div>';
    }
    return '<div class="otp-box gps-auto">' +
      '<span class="gps-auto-dot" aria-hidden="true"></span>' +
      '<span class="gps-auto-text">' + (isEn ? "Working out your place on the map…" : "بيتحدد مكانك على الخريطة لوحده…") + '</span>' +
      '<button type="button" class="btn btn-outline btn-sm" data-action="capture-gps" data-gps-scope="' + opts.scope + '">' +
        (isEn ? "Find my place now" : "حدّد مكاني دلوقتي") + '</button>' +
      '</div>';
  },

  comparisonTable: function (isEn) {
    var rows = window.FA.spec.comparisonRows;
    return '<div class="compare-table-wrap">' +
      '<table class="compare-table">' +
        '<thead><tr>' +
          '<th>' + (isEn ? "Verification axis" : "محور الإثبات") + '</th>' +
          '<th>' + (isEn ? "Worker" : "الموظف") + '</th>' +
          '<th>' + (isEn ? "Factory" : "المنشأة") + '</th>' +
        '</tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr>' +
            '<td class="ct-axis">' + (isEn ? r.enTitle : r.arTitle) + '</td>' +
            '<td>' + (isEn ? r.workerEn : r.workerAr) + '</td>' +
            '<td>' + (isEn ? r.factoryEn : r.factoryAr) + '</td>' +
          '</tr>';
        }).join("") +
      '</tbody></table></div>';
  }
};
