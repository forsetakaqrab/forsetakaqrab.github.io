/* ==========================================================================
   Post-placement follow-up — shared screens for the factory portal and the
   worker's area. One placement, two sides, one platform that acts.
   ========================================================================== */
window.FA = window.FA || {};

window.FA.fu = (function () {
  var FU = window.FA.follow;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stars(v) {
    var out = "";
    for (var i = 1; i <= 5; i++) out += '<span class="fu-star ' + (i <= v ? "on" : "") + '">★</span>';
    return '<span class="fu-stars" aria-label="' + v + ' / 5">' + out + '</span>';
  }

  function dimsRead(obj, dims, isEn, emptyText) {
    if (!obj) return '<p class="fu-empty">' + (emptyText || (isEn ? "Not rated yet" : "لسه مفيش تقييم")) + '</p>';
    return '<div class="fu-dims">' + dims.map(function (d) {
      return '<div class="fu-dim">' +
        '<span class="fu-dim-label">' + (isEn ? d.en : d.ar) + '</span>' +
        stars(Number(obj[d.id]) || 0) +
      '</div>';
    }).join("") + '</div>';
  }

  /* الدرجة بتظهر بس لما يبقى فيه بيانات حقيقية. قبل كده مفيش رقم خالص */
  function scoreChip(score, isEn, size) {
    if (score === null || score === undefined) {
      return '<span class="fu-score ' + (size === "lg" ? "lg" : "") + '">' +
        '<span class="fu-score-num" style="font-size:14px;font-weight:800;">' + (isEn ? "No ratings yet" : "مفيش تقييمات لسه") + '</span>' +
      '</span>';
    }
    var lvl = FU.levelFor(score);
    return '<span class="fu-score ' + (size === "lg" ? "lg" : "") + '">' +
      '<span class="fu-score-num" dir="ltr"><strong>' + score + '</strong>/100</span>' +
      '<em class="badge ' + lvl.cls + '">' + (isEn ? lvl.en : lvl.ar) + '</em>' +
    '</span>';
  }

  function workerName(w, isEn) { return w ? (isEn ? w.nameEn : w.nameAr) : (isEn ? "Worker" : "موظف"); }

  function initials(name) {
    return String(name || "").split(" ").slice(0, 2).map(function (p) { return p.charAt(0); }).join("");
  }

  function reqTitle(state, p, isEn) {
    var req = state.requests.find(function (r) { return r.id === p.requestId; });
    return req ? (isEn ? req.titleEn : req.titleAr) : p.requestId;
  }

  /* The promise, said in one line, wherever the follow-up lives. */
  function promiseStrip(isEn) {
    return '<div class="fu-promise">' +
      '<span class="fu-promise-icon">' + window.FA.icons.shield + '</span>' +
      '<div>' +
        '<strong>' + (isEn ? "Our promise after the hire" : "وعدنا بعد التعيين") + '</strong>' +
        '<p>' + (isEn
          ? "If the worker is not committed, the factory tells us and we act. If the worker has a problem with the place, he tells us and we act. Every report is tied to one placement, and the platform's move shows as a status both of them follow."
          : 'لو الموظف مش ملتزم، المنشأة بتقولنا وإحنا بنتحرك. ولو الموظف عنده مشكلة في المكان، هو بيقولنا وإحنا بنتحرك. كل بلاغ مربوط بتعيين واحد بالاسم، وإجراء المنصة بيظهر كحالة الطرفين بيتابعوها.') + '</p>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- rating ---------------- */
  function ratePanel(p, side, state, isEn) {
    var store = window.FA.store;
    var draft = (state.followUpUI.rateDraft || {})[p.id] || {};
    var dims = FU.dimsFor(side);
    var complete = dims.every(function (d) { return Number(draft[d.id]) > 0; });
    var who = side === "factory" ? (isEn ? "the worker" : "الموظف") : (isEn ? "the workplace" : "المكان");
    var rows = dims.map(function (d) {
      var cur = Number(draft[d.id]) || 0;
      var btns = "";
      for (var i = 1; i <= 5; i++) {
        btns += '<button type="button" class="fu-rate-btn ' + (i <= cur ? "on" : "") + '" ' +
          'data-fu-rate="' + p.id + '" data-fu-side="' + side + '" data-fu-dim="' + d.id + '" data-fu-value="' + i + '" ' +
          'aria-label="' + (isEn ? d.en : d.ar) + ' ' + i + '/5">★</button>';
      }
      return '<div class="fu-rate-row">' +
        '<div class="fu-rate-head">' +
          '<strong>' + (isEn ? d.en : d.ar) + '</strong>' +
          '<span class="muted-sm">' + (isEn ? d.enHint : d.arHint) + '</span>' +
        '</div>' +
        '<div class="fu-rate-btns" dir="ltr">' + btns + '</div>' +
      '</div>';
    }).join("");

    return '<div class="fu-panel">' +
      '<div class="fu-panel-head">' +
        '<strong>' + (isEn ? "Rate " + who : "قيّم " + who) + '</strong>' +
        '<span class="muted-sm">' + (isEn
          ? "Four marks. They feed the score the platform shows on the other side."
          : 'أربع علامات، وهي اللي بتبني الدرجة اللي المنصة بتعرضها للطرف التاني.') + '</span>' +
      '</div>' +
      rows +
      '<div class="fu-panel-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" data-fu-save-rate="' + p.id + '" data-fu-side="' + side + '" ' + (complete ? "" : "disabled") + '>' +
          (isEn ? "Save the rating" : "احفظ التقييم") + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-fu-cancel="1">' + (isEn ? "Cancel" : "إلغاء") + '</button>' +
        (complete ? "" : '<span class="muted-sm">' + (isEn ? "Give all four marks first." : "اختار الأربع علامات الأول.") + '</span>') +
      '</div>' +
    '</div>';
  }

  /* ---------------- reporting ---------------- */
  function reportPanel(p, side, state, isEn) {
    var reasons = FU.reasonsFor(side);
    var w = state.workers.find(function (x) { return x.id === p.workerId; });
    var subject = side === "factory"
      ? (isEn ? "worker " + workerName(w, isEn) : "الموظف " + workerName(w, isEn))
      : (isEn ? "the workplace " : "المكان ");
    return '<form class="fu-panel fu-form" data-fu-report="' + p.id + '" data-fu-side="' + side + '">' +
      '<div class="fu-panel-head">' +
        '<strong>' + (isEn ? "Report a problem" : "بلّغ عن مشكلة") + '</strong>' +
        '<span class="fu-tie">' + (isEn ? "Tied to placement " : "مربوط بالتعيين ") + p.id + ' · ' +
          esc(reqTitle(state, p, isEn)) + ' · ' + (isEn ? "started " : "بدأ ") + p.startDate + '</span>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="fu-reason-' + p.id + '">' + (isEn ? "What happened, as a category" : "المشكلة إيه بالتصنيف") + '</label>' +
        '<select id="fu-reason-' + p.id + '" name="reason" class="form-control" required>' +
          '<option value="">' + (isEn ? "Choose the reason" : "اختار السبب") + '</option>' +
          reasons.map(function (r) {
            return '<option value="' + r.id + '">' + (isEn ? r.en : r.ar) + '</option>';
          }).join("") +
        '</select>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="fu-detail-' + p.id + '">' + (isEn ? "What happened, in your words" : "احكي اللي حصل بكلامك") + '</label>' +
        '<textarea id="fu-detail-' + p.id + '" name="detail" rows="3" class="form-control" required placeholder="' +
          (isEn ? "Dates, shifts, who you spoke to…" : "تواريخ وورديات ومين كلّمته…") + '"></textarea>' +
      '</div>' +
      '<p class="fu-privacy">🔒 ' + (isEn
        ? "The platform reads these words. " + subject.charAt(0).toUpperCase() + subject.slice(1) + " sees that a report exists and what it is about, never what you wrote."
        : "الكلام ده بتقراه المنصة بس. الطرف التاني بيعرف إن فيه بلاغ مفتوح وموضوعه إيه، ومش بيقرا اللي إنت كتبته.") + '</p>' +
      '<div class="fu-panel-actions">' +
        '<button type="submit" class="btn btn-primary btn-sm">' + (isEn ? "Send it to the platform" : "ابعت البلاغ للمنصة") + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-fu-cancel="1">' + (isEn ? "Cancel" : "إلغاء") + '</button>' +
      '</div>' +
    '</form>';
  }

  /* ---------------- one report, seen from one side ---------------- */
  function reportCard(r, side, state, isEn, showPlatform) {
    var reason = FU.reasonById(r.reasonId) || { ar: "بلاغ", en: "Report", severity: 2 };
    var meta = FU.statusMeta(r.status);
    var mine = r.by === side;
    var reporter = r.by === "factory" ? (isEn ? "the factory" : "المنشأة") : (isEn ? "the worker" : "الموظف");
    var acted = r.status !== "review";
    var actMeta = acted
      ? (FU.actionForStatus(r.status) || { ar: "اتاخد إجراء", en: "Action taken", arNote: "", enNote: "" })
      : null;

    var timeline =
      '<ol class="fu-timeline">' +
        '<li class="done"><span class="fu-dot"></span><span>' +
          (isEn ? "Report filed" : "البلاغ اتسجل") + ' · ' + r.at + '</span></li>' +
        (acted
          ? '<li class="done"><span class="fu-dot"></span><span><strong>' +
              (isEn ? actMeta.en : actMeta.ar) + '</strong> · ' + r.actionAt +
              '<span class="muted-sm">' + (isEn ? "The platform took this action" : "المنصة نفّذت الإجراء ده") + '</span></span></li>'
          : '<li class="active"><span class="fu-dot"></span><span><strong>' + (isEn ? "With the platform" : "قيد مراجعة المنصة") +
              '</strong><span class="muted-sm">' + (isEn ? "The platform reviews it and acts." : "المنصة بتراجعه وبتتحرك.") + '</span></span></li>') +
      '</ol>';

    var note = acted
      ? '<div class="fu-platform-note"><span class="badge badge-navy">' + (isEn ? "The platform acted" : "إجراء المنصة") + '</span>' +
        '<p>' + (isEn ? actMeta.enNote : actMeta.arNote) + '</p></div>'
      : "";

    var words = mine
      ? (r.detailAr || r.detailEn
          ? '<div class="fu-words"><span class="fu-words-tag">' + (isEn ? "Your words — the platform only" : "كلامك — للمنصة بس") + '</span>' +
            '<p>' + esc(isEn ? (r.detailEn || r.detailAr) : (r.detailAr || r.detailEn)) + '</p></div>'
          : "")
      : '<div class="fu-words hidden-words"><span class="fu-words-tag">🔒 ' + (isEn ? "Private" : "خاص") + '</span>' +
        '<p>' + (isEn
          ? "The " + reporter + " wrote this in their own words. You can see that a report exists and what it is about, but not what they wrote."
          : "الطرف التاني كتب تفاصيله بكلامه. إنت شايف إن فيه بلاغ وموضوعه إيه، لكن مش شايف اللي كتبه.") + '</p></div>';

    return '<div class="fu-report ' + (acted ? "acted" : "waiting") + '">' +
      '<div class="fu-report-head">' +
        '<div>' +
          '<span class="badge ' + meta.cls + '">' + (isEn ? meta.en : meta.ar) + '</span>' +
          '<strong class="fu-report-reason">' + (isEn ? reason.en : reason.ar) + '</strong>' +
          '<span class="muted-sm">' + (isEn ? "Report from " : "بلاغ من ") + reporter + ' · ' + r.id + ' · ' + r.at + '</span>' +
        '</div>' +
      '</div>' +
      words +
      timeline +
      note +
      (showPlatform && r.status === "review" ? platformPanel(r, state, isEn) : "") +
    '</div>';
  }

  /* ---------------- the platform's four defined actions ---------------- */
  function platformPanel(r, state, isEn) {
    var store = window.FA.store;
    var suggested = FU.recommend(r, store.reportsFor(r.placementId));
    var sugAction = FU.actionById(suggested);
    return '<div class="fu-platform">' +
      '<div class="fu-platform-head">' +
        '<span class="badge badge-navy">' + (isEn ? "Platform action" : "إجراء المنصة") + '</span>' +
        '<strong>' + (isEn ? "The platform acts, not the two sides" : "المنصة هي اللي بتتحرك، مش الطرفين") + '</strong>' +
        '<span class="muted-sm">' + (isEn
          ? "Suggested from the reason and this placement's history: " + sugAction.en
          : "المقترح حسب سبب البلاغ وسجل التعيين ده: " + sugAction.ar) + '</span>' +
      '</div>' +
      '<div class="fu-platform-actions">' +
        FU.actions.map(function (a) {
          return '<button type="button" class="fu-action-btn ' + (a.id === suggested ? "suggested" : "") + '" ' +
            'data-fu-platform="' + a.id + '" data-fu-report-id="' + r.id + '">' +
            '<strong>' + (isEn ? a.en : a.ar) + '</strong>' +
            '<span>' + (isEn ? a.enEffect : a.arEffect) + '</span>' +
          '</button>';
        }).join("") +
      '</div>' +
      '<p class="fu-platform-demo"><span class="badge badge-amber">' + (isEn ? "Demo" : "تجريبي") + '</span> ' +
        (isEn
          ? "In this demo you play the platform so you can see all four moves. On the real platform the operations team presses it, and both people see the status change."
          : "في النسخة التجريبية إنت بتلعب دور المنصة عشان تشوف الأربع إجراءات. في المنصة الحقيقية فريق التشغيل هو اللي بيضغط، والطرفين بيشوفوا الحالة وهي بتتغير.") + '</p>' +
    '</div>';
  }

  /* ---------------- one placement, seen from one side ---------------- */
  function placementCard(p, side, state, isEn) {
    var store = window.FA.store;
    var w = state.workers.find(function (x) { return x.id === p.workerId; });
    var pMeta = FU.placementStatusMeta(p.status);
    var reports = p.reports || [];
    var standing = side === "factory" ? store.workerStanding(p.workerId) : store.factoryStanding();
    var openReport = state.followUpUI.openReport === p.id && state.followUpUI.side === side;
    var openRate = state.followUpUI.openRate === p.id && state.followUpUI.side === side;
    var focused = state.followUpUI.focus === p.id;

    var myRating = side === "factory" ? p.factoryRating : p.workerRating;
    var theirRating = side === "factory" ? p.workerRating : p.factoryRating;
    var myDims = FU.dimsFor(side);
    var theirDims = FU.dimsFor(side === "factory" ? "worker" : "factory");

    var head = side === "factory"
      ? '<div class="fu-who">' +
          '<div class="avatar-badge">' + esc(initials(workerName(w, isEn))) + '</div>' +
          '<div>' +
            '<div class="fu-name-line"><strong>' + esc(workerName(w, isEn)) + '</strong>' +
              (w && w.suspended ? '<span class="badge badge-rose">' + (isEn ? "Account suspended" : "الحساب موقوف") + '</span>' : '') +
            '</div>' +
            '<span class="muted-sm">' + esc(store.getRoleLabel(p.roleId)) + ' · ' + p.id + ' · ' +
              (isEn ? "started " : "بدأ ") + p.startDate + '</span>' +
            '<span class="muted-sm">' + esc(reqTitle(state, p, isEn)) + '</span>' +
          '</div>' +
        '</div>'
      : '<div class="fu-who">' +
          '<div class="avatar-badge factory">' + window.FA.icons.factory + '</div>' +
          '<div>' +
            '<div class="fu-name-line"><strong>' + esc(p.real ? (p.factoryName || "—") : (isEn ? state.factoryProfile.nameEn : state.factoryProfile.nameAr)) + '</strong>' +
              (!p.real && state.factoryProfile.suspended ? '<span class="badge badge-rose">' + (isEn ? "Account suspended" : "الحساب موقوف") + '</span>' : '') +
            '</div>' +
            '<span class="muted-sm">' + (p.real ? "" : esc(store.getRoleLabel(p.roleId)) + ' · ') + p.id + ' · ' +
              (isEn ? "started " : "بدأ ") + p.startDate + '</span>' +
            (p.real
              ? '<span class="muted-sm">' + (isEn ? "Hired through an accepted application" : "تعيين من طلب اتقبل على المنصة") + '</span>'
              : '<span class="muted-sm">' + esc(store.getZoneLabel(p.zoneId)) + ' · ' + esc(reqTitle(state, p, isEn)) + '</span>') +
          '</div>' +
        '</div>';

    var reportsHtml = reports.length
      ? '<div class="fu-reports">' + reports.map(function (r) {
          return reportCard(r, side, state, isEn, side === "factory");
        }).join("") + '</div>'
      : '<p class="fu-empty">' + (isEn ? "No reports on this placement." : "مفيش بلاغات على التعيين ده.") + '</p>';

    return '<article class="fu-card ' + (focused ? "fu-card-focus" : "") + '" id="fu-' + p.id + '">' +
      '<div class="fu-card-head">' +
        head +
        '<div class="fu-head-side">' +
          '<span class="badge ' + pMeta.cls + '">' + (isEn ? pMeta.en : pMeta.ar) + '</span>' +
          (side === "factory" ? scoreChip(standing.score, isEn) : "") +
        '</div>' +
      '</div>' +

      '<div class="fu-rating-grid">' +
        '<div class="fu-rating-block">' +
          '<div class="fu-block-head">' +
            '<strong>' + (side === "factory" ? (isEn ? "Your rating of the worker" : "تقييمك للموظف") : (isEn ? "Your rating of the place" : "تقييمك للمكان")) + '</strong>' +
            (myRating ? '<span class="muted-sm">' + (isEn ? "saved " : "اتحفظ ") + myRating.at + '</span>' : '') +
          '</div>' +
          dimsRead(myRating, myDims, isEn, isEn ? "You have not rated yet" : "لسه ما قيّمتش") +
        '</div>' +
        '<div class="fu-rating-block">' +
          '<div class="fu-block-head">' +
            '<strong>' + (side === "factory" ? (isEn ? "The worker's rating of the place" : "تقييم الموظف للمكان") : (isEn ? "The factory's rating of you" : "تقييم المنشأة ليك")) + '</strong>' +
            (theirRating ? '<span class="muted-sm">' + (isEn ? "saved " : "اتحفظ ") + theirRating.at + '</span>' : '') +
          '</div>' +
          dimsRead(theirRating, theirDims, isEn, isEn ? "Waiting for their rating" : "مستنيين تقييم الطرف التاني") +
        '</div>' +
      '</div>' +

      '<div class="fu-actions-row">' +
        '<button type="button" class="btn ' + (myRating ? "btn-outline" : "btn-primary") + ' btn-sm" data-fu-open-rate="' + p.id + '" data-fu-side="' + side + '">' +
          (myRating ? (isEn ? "Edit my rating" : "عدّل تقييمي") : (isEn ? "Rate now" : "قيّم دلوقتي")) + '</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-fu-open-report="' + p.id + '" data-fu-side="' + side + '">' +
          (side === "factory" ? (isEn ? "Report a problem with the worker" : "بلّغ عن مشكلة مع الموظف") : (isEn ? "Report a problem with the place" : "بلّغ عن مشكلة في المكان")) + '</button>' +
        '<span class="muted-sm fu-tie-note">' + (isEn
          ? "Every rating and report here is tied to this placement."
          : "كل تقييم وبلاغ هنا مربوط بالتعيين ده بالاسم.") + '</span>' +
      '</div>' +

      (openRate ? ratePanel(p, side, state, isEn) : "") +
      (openReport ? reportPanel(p, side, state, isEn) : "") +
      reportsHtml +
    '</article>';
  }

  /* ---------------- the factory's own record ---------------- */
  function factoryReputation(state, isEn) {
    var st = window.FA.store.factoryStanding();
    var lvl = st.score === null ? null : FU.levelFor(st.score);
    var rows = [
      {
        label: isEn ? "What its workers said about the place" : "تقييم الموظفين للمكان",
        value: st.avg !== null ? st.avg.toFixed(1) + " / 5" : (isEn ? "no ratings yet" : "لسه مفيش تقييم"),
        sub: isEn ? st.rated + " worker rating(s)" : st.rated + " تقييم من الموظفين"
      },
      {
        label: isEn ? "Complaints from workers about the place" : "شكاوى الموظفين على المكان",
        value: st.against,
        sub: isEn ? st.againstOpen + " open · " + st.againstUpheld + " upheld" : st.againstOpen + " مفتوحة · " + st.againstUpheld + " اتأكدت"
      },
      {
        label: isEn ? "Reports the factory filed on workers" : "بلاغات المنشأة على الموظفين",
        value: st.filed,
        sub: isEn ? st.filedUpheld + " upheld · " + st.filedDismissed + " closed with no fault" : st.filedUpheld + " اتأكدت · " + st.filedDismissed + " اتقفلت من غير مخالفة"
      }
    ];
    return '<div class="card fu-rep">' +
      '<div class="fu-rep-head">' +
        '<div>' +
          '<span class="badge badge-navy">' + (isEn ? "The factory's record" : "سجل المنشأة") + '</span>' +
          '<h3>' + (isEn ? "The platform holds the factory to the same standard" : "المنصة بتحاسب المنشأة بنفس المعيار") + '</h3>' +
        '</div>' +
        scoreChip(st.score, isEn, "lg") +
      '</div>' +
      '<div class="fu-rep-rows">' +
        rows.map(function (r) {
          return '<div class="fu-rep-row"><span>' + r.label + '</span><strong>' + r.value + '</strong><span class="muted-sm">' + r.sub + '</span></div>';
        }).join("") +
      '</div>' +
      (st.flag
        ? '<div class="alert alert-warn" style="margin:0;">' + (isEn
            ? "Repeated reporting pattern: this factory filed " + st.filed + " reports, and " + st.filedDismissed + " of them were closed with no fault. The operations team follows up on the pattern itself."
            : "نمط بلاغات متكررة: المنشأة قدّمت " + st.filed + " بلاغات، منهم " + st.filedDismissed + " اتقفلوا من غير مخالفة على الموظف. فريق التشغيل بيتابع النمط نفسه، مش البلاغ لوحده.") + '</div>'
        : '<p class="muted-sm" style="margin:0;">' + (isEn
            ? "A plant that keeps filing reports that go nowhere shows it here, the same way a worker who keeps getting reported shows it."
            : "المنشأة اللي بيكرر بلاغات مبتوصلش لحاجة بيظهر هنا، بنفس الطريقة اللي الموظف اللي بيتكرر عليه البلاغ بيظهر بيها.") + '</p>') +
      '<div class="fu-rep-foot">' + (lvl ? '<span class="badge ' + lvl.cls + '">' + (isEn ? lvl.en : lvl.ar) + '</span>' : '') +
        '<span class="muted-sm">' + (isEn
          ? "Built from the workers' ratings, upheld complaints, and reports the factory filed that were closed."
          : "محسوب من تقييم الموظفين، والشكاوى اللي اتأكدت، والبلاغات اللي المنشأة قدّمها واتقفلت.") + '</span></div>' +
    '</div>';
  }

  /* ---------------- the worker's own record ---------------- */
  function workerStandingCard(w, isEn) {
    var st = window.FA.store.workerStanding(w.id);
    var lvl = st.score === null ? null : FU.levelFor(st.score);
    return '<div class="card fu-rep">' +
      '<div class="fu-rep-head">' +
        '<div>' +
          '<span class="badge badge-teal">' + (isEn ? "Your record" : "سجلك") + '</span>' +
          '<h3>' + (isEn ? "What factories see about you after the hire" : "المنشأة بتشوف عنك إيه بعد التعيين") + '</h3>' +
        '</div>' +
        scoreChip(st.score, isEn, "lg") +
      '</div>' +
      '<div class="fu-rep-rows">' +
        '<div class="fu-rep-row"><span>' + (isEn ? "Average of the factories' four marks" : "متوسط تقييم المنشآت (الأربع علامات)") + '</span>' +
          '<strong>' + (st.avg !== null ? st.avg.toFixed(1) + " / 5" : (isEn ? "—" : "—")) + '</strong>' +
          '<span class="muted-sm">' + (isEn ? st.rated + " rating(s)" : st.rated + " تقييم") + '</span></div>' +
        '<div class="fu-rep-row"><span>' + (isEn ? "Reports filed on you" : "بلاغات اتقدمت عليك") + '</span>' +
          '<strong>' + st.reports + '</strong>' +
          '<span class="muted-sm">' + (isEn
            ? st.open + " open · " + st.upheld + " upheld · " + st.dismissed + " closed with no fault"
            : st.open + " مفتوحة · " + st.upheld + " اتأكدت · " + st.dismissed + " اتقفلت من غير مخالفة") + '</span></div>' +
      '</div>' +
      '<div class="fu-rep-foot">' + (lvl ? '<span class="badge ' + lvl.cls + '">' + (isEn ? lvl.en : lvl.ar) + '</span>' : '') +
        '<span class="muted-sm">' + (isEn
          ? "Reports that were closed with no fault do not count against you."
          : "البلاغات اللي بتتقفل من غير مخالفة مش بتتحسب عليك.") + '</span></div>' +
    '</div>';
  }

  return {
    esc: esc,
    stars: stars,
    scoreChip: scoreChip,
    promiseStrip: promiseStrip,
    placementCard: placementCard,
    reportCard: reportCard,
    ratePanel: ratePanel,
    reportPanel: reportPanel,
    platformPanel: platformPanel,
    factoryReputation: factoryReputation,
    workerStandingCard: workerStandingCard
  };
})();
