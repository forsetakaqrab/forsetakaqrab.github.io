/* ==========================================================================
   Post-placement follow-up — the core promise of the product.
   Both sides rate each other, both sides can report a problem on a specific
   placement, the platform acts, and the platform's action is a status the
   two people can follow. The other side never reads your private words.
   ========================================================================== */
window.FA = window.FA || {};

window.FA.follow = {
  /* What the factory scores the worker on (the four the owner named). */
  dims: {
    factoryToWorker: [
      { id: "commitment", ar: "الالتزام", en: "Commitment", arHint: "بيمسك الشغل ويخلّصه", enHint: "Owns the work and finishes it" },
      { id: "care", ar: "الاهتمام", en: "Care", arHint: "بيهتم بالجودة والماكينة", enHint: "Cares about quality and the machine" },
      { id: "skill", ar: "المهارة", en: "Skill", arHint: "بيعرف يعمل الشغل لوحده", enHint: "Can do the job alone" },
      { id: "attendance", ar: "الحضور", en: "Attendance", arHint: "بيجي في ميعاده", enHint: "Shows up on time" }
    ],
    workerToFactory: [
      { id: "pay", ar: "المرتب في ميعاده", en: "Pay on time", arHint: "بياخد حقه في ميعاده", enHint: "Gets paid on time" },
      { id: "safety", ar: "السلامة", en: "Safety", arHint: "شغل من غير خطر", enHint: "Safe place to work" },
      { id: "treatment", ar: "المعاملة", en: "Treatment", arHint: "بيدخل ويطلع بكرامة", enHint: "Treated with respect" },
      { id: "agreement", ar: "الالتزام بالاتفاق", en: "Keeps the deal", arHint: "نفس الشغل والوردية المتفق عليها", enHint: "Same job and shift as agreed" }
    ]
  },

  /* Reasons a factory files about a worker. Severity drives the platform's first move. */
  workerReasons: [
    { id: "no_show", ar: "غياب بدون إشعار", en: "Absent without telling anyone", severity: 3 },
    { id: "left_job", ar: "ساب الشغل من غير إشعار", en: "Left the job without notice", severity: 3 },
    { id: "safety_break", ar: "مش ملتزم بقواعد السلامة", en: "Not following safety rules", severity: 3 },
    { id: "late", ar: "تأخير متكرر", en: "Repeated lateness", severity: 2 },
    { id: "low_output", ar: "إنتاج أقل من المتفق", en: "Output below what was agreed", severity: 2 },
    { id: "quality_errors", ar: "أخطاء جودة متكررة", en: "Repeated quality errors", severity: 2 },
    { id: "conduct", ar: "مشكلة سلوك مع الفريق", en: "Problem with the team", severity: 2 }
  ],

  /* Reasons a worker files about the workplace. */
  factoryReasons: [
    { id: "unpaid", ar: "المرتب اتأخر أو نقص", en: "Pay late or short", severity: 3 },
    { id: "unsafe", ar: "بيئة العمل مش آمنة", en: "Unsafe workplace", severity: 3 },
    { id: "mistreatment", ar: "معاملة غير لائقة من المشرف", en: "Bad treatment by a supervisor", severity: 3 },
    { id: "hours", ar: "ساعات أطول من المتفق", en: "Longer hours than agreed", severity: 2 },
    { id: "role_change", ar: "الشغل مختلف عن المتفق", en: "Different job than agreed", severity: 2 },
    { id: "no_insurance", ar: "التأمينات مش مسجلة", en: "Not registered for insurance", severity: 2 },
    { id: "no_transport", ar: "المواصلات المتفق عليها مش موجودة", en: "Agreed transport not provided", severity: 1 }
  ],

  /* The four defined actions the platform takes after a report. */
  actions: [
    {
      id: "alert", ar: "تنبيه", en: "Formal warning", cls: "badge-amber",
      arNote: "المنصة نبّهت الطرف اللي عليه البلاغ رسمياً، والتنبيه محفوظ في سجله. البلاغ بيفضل متابع 30 يوم.",
      enNote: "The platform formally warned the reported side, and the warning stays on their record. The report is watched for 30 days.",
      arEffect: "التنبيه بيتحسب على سجل الطرف التاني، والتعيين بيفضل شغال.",
      enEffect: "The warning counts on the other side's record. The placement continues."
    },
    {
      id: "replace", ar: "طلب استبدال", en: "Request a replacement", cls: "badge-navy",
      arNote: "المنصة طلبت استبدال في التعيين ده وبتبحث عن بديل مناسب من نفس المنطقة. مفيش فلوس زيادة على المنشأة.",
      enNote: "The platform asked for a replacement on this placement and is looking for a suitable worker in the same area. No extra cost to the factory.",
      arEffect: "التعيين بيتحوّل لحالة «استبدال»، والمنصة بتفتح الترشيح من جديد.",
      enEffect: "The placement moves to “replacing” and the platform reopens the shortlist."
    },
    {
      id: "suspend", ar: "إيقاف الحساب", en: "Suspend the account", cls: "badge-rose",
      arNote: "المنصة أوقفت حساب الطرف اللي عليه البلاغ. الحساب مش بيظهر للطرف التاني لحد ما المراجعة تخلص.",
      enNote: "The platform suspended the reported account. It stays hidden from the other side until the review ends.",
      arEffect: "الحساب بيتوقف والتعيين بيقف.",
      enEffect: "The account is suspended and the placement stops."
    },
    {
      id: "close", ar: "إغلاق الشكوى", en: "Close the complaint", cls: "badge-teal",
      arNote: "المنصة راجعت البلاغ ومفيش مخالفة تتحسب على الطرف التاني. الشكوى اتقفلت، والبلاغ محفوظ في سجل اللي قدّمه.",
      enNote: "The platform reviewed the report and found nothing to hold against the other side. The complaint is closed and kept in the reporter's record.",
      arEffect: "مفيش إجراء على الطرف التاني، والبلاغ بيتحسب على اللي قدّمه.",
      enEffect: "No action against the other side; the report counts on the person who filed it."
    }
  ],

  /* Which of the four actions the platform would take first, from the reason
     and from what already happened on this placement. */
  recommend: function (report, allReports) {
    var reason = this.reasonById(report.reasonId) || { severity: 2 };
    var prior = (allReports || []).filter(function (r) {
      return r.id !== report.id && r.placementId === report.placementId && r.by === report.by &&
        ["alert", "replace", "suspend"].indexOf(r.status) !== -1;
    }).length;
    if (reason.severity >= 3) return prior ? "suspend" : "replace";
    if (reason.severity === 2) return prior ? "replace" : "alert";
    return "alert";
  },

  reasonById: function (id) {
    var all = this.workerReasons.concat(this.factoryReasons);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  },
  reasonsFor: function (side) { return side === "factory" ? this.workerReasons : this.factoryReasons; },
  actionById: function (id) {
    for (var i = 0; i < this.actions.length; i++) if (this.actions[i].id === id) return this.actions[i];
    return null;
  },
  /* Report statuses keep the past-tense name for a closed complaint. */
  actionForStatus: function (status) {
    return this.actionById(status === "closed" ? "close" : status);
  },
  dimsFor: function (side) { return side === "factory" ? this.dims.factoryToWorker : this.dims.workerToFactory; },

  levelFor: function (score) {
    if (score >= 85) return { ar: "ممتاز", en: "Excellent", cls: "badge-emerald" };
    if (score >= 70) return { ar: "مستقر", en: "Steady", cls: "badge-teal" };
    if (score >= 55) return { ar: "تحت المتابعة", en: "Under watch", cls: "badge-amber" };
    return { ar: "خطر", en: "At risk", cls: "badge-rose" };
  },

  statusMeta: function (status) {
    var map = {
      review: { ar: "قيد مراجعة المنصة", en: "With the platform", cls: "badge-amber" },
      alert: { ar: "تنبيه — تم", en: "Warning issued", cls: "badge-amber" },
      replace: { ar: "طلب استبدال — تم", en: "Replacement requested", cls: "badge-navy" },
      suspend: { ar: "إيقاف الحساب — تم", en: "Account suspended", cls: "badge-rose" },
      closed: { ar: "الشكوى مقفولة", en: "Complaint closed", cls: "badge-teal" }
    };
    return map[status] || map.review;
  },

  placementStatusMeta: function (status) {
    var map = {
      active: { ar: "شغال في المتابعة", en: "Active follow-up", cls: "badge-emerald" },
      replacing: { ar: "استبدال جارٍ", en: "Replacing", cls: "badge-amber" },
      ended: { ar: "التعيين اتقفل", en: "Placement closed", cls: "badge-rose" },
      suspended: { ar: "موقوف", en: "Suspended", cls: "badge-rose" }
    };
    return map[status] || map.active;
  },

  /* A placement created the moment a candidate is marked «تم التعيين». */
  newPlacement: function (worker, req, n) {
    return {
      id: "PLC-" + (3001 + n),
      workerId: worker.id,
      requestId: req ? req.id : "",
      roleId: (req && req.roleId) || worker.roleId,
      zoneId: (req && req.zoneId) || worker.zoneId,
      startDate: new Date().toISOString().slice(0, 10),
      status: "active",
      factoryRating: null,
      workerRating: null,
      reports: []
    };
  },

  seedPlacements: function () {
    var self = this;
    return ["W-205|REQ-1031", "W-206|REQ-1042", "W-208|REQ-1042", "W-212|REQ-1031"]
      .map(function (k) {
        var parts = k.split("|");
        return self.seedFor(parts[0], parts[1]);
      })
      .filter(Boolean);
  },

  seedFor: function (workerId, requestId) {
    var seeds = {
      "W-205|REQ-1031": {
        id: "PLC-3001", workerId: "W-205", requestId: "REQ-1031",
        roleId: "maintenance", zoneId: "akhmim", startDate: "2026-10-20", status: "active",
        factoryRating: { commitment: 5, care: 5, skill: 5, attendance: 5, at: "2026-12-01" },
        workerRating: { pay: 4, safety: 4, treatment: 5, agreement: 4, at: "2026-12-02" },
        reports: [{
          id: "RPT-4200", by: "factory", reasonId: "low_output", at: "2026-11-28",
          status: "closed", actionAt: "2026-12-01",
          detailAr: "إنتاجه أقل من زمايله على نفس الخط، والمشرف شايف إنه بيتمهل في الصيانة.",
          detailEn: "His output is lower than the others on the same line, and the supervisor thinks he takes too long on maintenance.",
          log: [{ at: "2026-11-28", kind: "filed" }, { at: "2026-12-01", kind: "closed" }]
        }, {
          id: "RPT-4201", by: "worker", reasonId: "no_transport", at: "2026-11-20",
          status: "closed", actionAt: "2026-11-22",
          detailAr: "المواصلات اللي اتفقنا عليها مش بتوصل بعد الوردية المسائية، وبيرجع البيت متأخر ساعتين.",
          detailEn: "The transport we agreed on does not run after the evening shift, so he gets home two hours late.",
          log: [{ at: "2026-11-20", kind: "filed" }, { at: "2026-11-22", kind: "closed" }]
        }]
      },
      "W-206|REQ-1042": {
        id: "PLC-3002", workerId: "W-206", requestId: "REQ-1042",
        roleId: "packaging", zoneId: "sohag_city", startDate: "2026-11-25", status: "active",
        factoryRating: { commitment: 3, care: 2, skill: 4, attendance: 3, at: "2026-12-10" },
        workerRating: { pay: 4, safety: 3, treatment: 4, agreement: 3, at: "2026-12-11" },
        reports: [{
          id: "RPT-4202", by: "factory", reasonId: "late", at: "2026-12-09",
          status: "alert", actionAt: "2026-12-10",
          detailAr: "بيوصل متأخر 20-30 دقيقة في 4 ورديات من آخر 6، ولما كلّمناه قال ظروف مواصلات.",
          detailEn: "He arrives 20-30 minutes late on 4 of the last 6 shifts; when we called him he blamed transport.",
          log: [{ at: "2026-12-09", kind: "filed" }, { at: "2026-12-10", kind: "alert" }]
        }]
      },
      "W-208|REQ-1042": {
        id: "PLC-3003", workerId: "W-208", requestId: "REQ-1042",
        roleId: "prod_operator", zoneId: "sohag_city", startDate: "2026-12-01", status: "replacing",
        factoryRating: { commitment: 2, care: 2, skill: 3, attendance: 2, at: "2026-12-14" },
        workerRating: { pay: 3, safety: 3, treatment: 4, agreement: 3, at: "2026-12-15" },
        reports: [{
          id: "RPT-4203", by: "factory", reasonId: "no_show", at: "2026-12-13",
          status: "replace", actionAt: "2026-12-14",
          detailAr: "غاب يومين متتاليين من غير إشعار ومردش على التليفون، والمشرف اضطر يشغّل موظف تاني على مكنته.",
          detailEn: "He missed two days in a row without a word and did not answer his phone; the supervisor had to move another worker onto his machine.",
          log: [{ at: "2026-12-13", kind: "filed" }, { at: "2026-12-14", kind: "replace" }]
        }]
      },
      "W-212|REQ-1031": {
        id: "PLC-3004", workerId: "W-212", requestId: "REQ-1031",
        roleId: "maintenance", zoneId: "sohag_city", startDate: "2026-10-19", status: "active",
        factoryRating: { commitment: 4, care: 4, skill: 5, attendance: 4, at: "2026-12-16" },
        workerRating: null,
        reports: [{
          id: "RPT-4204", by: "worker", reasonId: "unpaid", at: "2026-12-17",
          status: "review", actionAt: null,
          detailAr: "قبضت نص شهر نوفمبر بس، وقالوا الباقي الشهر الجاي، ولحد دلوقتي مفيش حاجة. وكمان مش مسجلين في التأمينات.",
          detailEn: "I was paid half of November only; they said the rest comes next month and nothing has come. I am also not registered for insurance.",
          log: [{ at: "2026-12-17", kind: "filed" }]
        }]
      }
    };
    var s = seeds[workerId + "|" + requestId];
    return s ? JSON.parse(JSON.stringify(s)) : null;
  }
};
