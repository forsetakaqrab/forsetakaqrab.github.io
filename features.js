/* ==========================================================================
   Five product features, built on the data the demo already holds.
     1. «ليه الوظيفة دي ظاهرة لك؟»  — the match explained, on every job card
     2. «تعيين واحد من الأول لآخر 30 يوم» — the promise as a timeline
     3. «درجة الالتزام» — one number for the worker, and what moved it
     4. «شاشة المنشأة» — requests, candidates, days-to-hire, commitment alerts
     5. «جرّب كمنشأة» — the facility form prefilled, matched, never saved
   Read-only over the sample rows. Nothing here writes to a real record.
   ========================================================================== */
window.FA = window.FA || {};

(function () {
  function S() { return window.FA.store; }
  function st() { return S().getState(); }

  /* The facility screens are a walk-through before anything is registered on
     this device, so they read the sample rows that ship with the site (the
     same pool the landing demo uses). The moment a real request exists here,
     the screens show only what actually came in. */
  function shownState() {
    var live = st();
    if ((live.requests || []).length || (live.workers || []).length) {
      return { state: live, sample: false };
    }
    var demo = window.FA.demoSampleState ? window.FA.demoSampleState() : live;
    return { state: demo, sample: true };
  }

  function sampleNote(isEn) {
    return '<div class="trial-banner"><span class="badge badge-amber">' + (isEn ? "sample" : "مثال") + '</span>' +
      '<span>' + (isEn
        ? "These rows are the sample data that ships with the site, not real requests or real people."
        : 'الصفوف اللي هنا بيانات نموذجية جاهزة مع الموقع — مش طلبات ولا أشخاص حقيقيين.') + '</span></div>';
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* Dates are plain calendar days: parse and format in UTC so a timezone
     ahead of GMT never shifts a step by one day. */
  function parseDay(iso) {
    var d = new Date(String(iso).slice(0, 10) + "T00:00:00Z");
    return isNaN(d) ? null : d;
  }

  function addDays(iso, n) {
    var d = parseDay(iso);
    if (!d) return iso;
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function dayMonth(iso, isEn) {
    var d = parseDay(iso);
    if (!d) return iso;
    var months = isEn
      ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      : ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return d.getUTCDate() + " " + months[d.getUTCMonth()];
  }

  function daysBetween(a, b) {
    var x = parseDay(a), y = parseDay(b);
    if (!x || !y) return null;
    return Math.round((y - x) / 86400000);
  }

  /* ---------------- who is looking at the job board ---------------- */
  /* Whose file the match is explained against: a registered worker, a draft
     the person actually started filling, or the demo worker the walk-through
     signs you in as. An untouched form does not count as a profile. */
  function viewer() {
    var s = st();
    var w = S().currentWorker();
    if (w) return w;
    var d = s.workerOnboarding && s.workerOnboarding.draft;
    if (d && (d.nameAr || d.phone || d.declared || d.idFront || d.workType || d.trial)) return d;
    var tp = s.workerOnboarding && s.workerOnboarding.trialPreview;
    if (tp) return tp;
    return null;
  }

  function isDemoProfile(p) {
    if (!p || !p.id) return false;
    return String(p.id).indexOf("W-") === 0 && st().workerOnboarding.submittedWorkerId !== p.id;
  }

  var RELATED = ["packaging", "prod_operator", "food_proc"];

  /* ==========================================================================
     1. Why this job is in front of you — the same weights the score uses
     ========================================================================== */
  function explain(state, isEn, job, p) {
    var store = S();
    var rows = [];
    var total = 0;

    /* --- trade --- */
    var role = store.getRoleLabel(job.roleId);
    var mine = p.roleId ? store.getRoleLabel(p.roleId) : "";
    var pts = 0, tone = "low", value;
    if (p.roleId && p.roleId === job.roleId) {
      pts = 40; tone = "good";
      value = isEn ? "Same trade: " + role : "نفس صنعتك: " + role;
    } else if (p.roleId && RELATED.indexOf(p.roleId) !== -1 && RELATED.indexOf(job.roleId) !== -1) {
      pts = 22; tone = "mid";
      value = isEn ? "Close trade: " + mine + " → " + role : "صنعة قريبة: " + mine + " ← " + role;
    } else {
      value = isEn ? "Different trade: " + role + ", and yours is " + (mine || "not set")
                   : "مختلفة عن صنعتك: الوظيفة " + role + (mine ? " وصنعتك " + mine : "");
    }
    rows.push({ key: isEn ? "Trade" : "الصنعة", value: value, pts: pts, max: 40, tone: tone });
    total += pts;

    /* --- place --- */
    var km = store.distanceKmFor(p, job);
    var distLabel = store.formatDistance(p, isEn, job);
    var zoneLabel = store.getZoneLabel(job.zoneId);
    pts = 0; tone = "low";
    if (p.zoneId === job.zoneId) { pts = 20; tone = km !== null && km > 10 ? "mid" : "good"; }
    else if (p.govId === job.govId) { pts = 14; tone = "mid"; }
    rows.push({
      key: isEn ? "Distance" : "المسافة",
      value: isEn
        ? distLabel + " from you — the job is in " + zoneLabel
        : distLabel + " من مكانك — والوظيفة في " + zoneLabel,
      pts: pts, max: 20, tone: tone
    });
    total += pts;

    /* --- experience --- */
    var levels = window.FA.data.experienceLevels;
    var lvl = levels.filter(function (e) { return e.id === job.experienceId; })[0] || { minYears: 1 };
    var years = Number(p.experienceYears) || 0;
    pts = years >= 2 ? 20 : 10;
    tone = years >= lvl.minYears ? "good" : years + 1 >= lvl.minYears ? "mid" : "low";
    rows.push({
      key: isEn ? "Experience" : "الخبرة",
      value: isEn
        ? years + " years of experience, the job asks for " + lvl.minYears + "+"
        : years + " سنة خبرة، والوظيفة عايزة " + lvl.minYears + " سنة على الأقل",
      pts: pts, max: 20, tone: tone
    });
    total += pts;

    /* --- availability + shift --- */
    pts = 0; tone = "low";
    var bits = [];
    if (p.availability === "immediate" || p.availableNow) { pts += 12; tone = "good"; bits.push(isEn ? "available now" : "متاح فوراً"); }
    else { tone = "mid"; bits.push(isEn ? "not available today" : "مش متاح دلوقتي"); }
    if (p.shiftId === job.shiftId || p.acceptShifts) { pts += 8; bits.push(isEn ? "shift fits" : "ورديتك مناسبة"); }
    else { bits.push(isEn ? "shift differs" : "الوردية مختلفة عن ورديتك"); }
    rows.push({
      key: isEn ? "Availability" : "التوفر",
      value: bits.join(isEn ? " · " : " · ") + " — " + store.getShiftLabel(job.shiftId),
      pts: pts, max: 20, tone: tone
    });
    total += pts;

    var score = Math.min(99, total);
    return { score: score, rows: rows };
  }

  window.FA.whyJob = function (isEn, job, opts) {
    var state = st();
    var p = viewer();
    opts = opts || {};
    var openAttr = opts.open ? " open" : "";
    var summary = isEn ? "Why is this job in front of you?" : "ليه الوظيفة دي ظاهرة لك؟";

    if (!p) {
      return '<details class="why-job"' + openAttr + '>' +
        '<summary>' + summary + '</summary>' +
        '<p class="why-empty">' + (isEn
          ? "Register your file once and every job comes with the reasons it was picked for you."
          : "سجّل ملفك مرة واحدة، وكل وظيفة هتيجي معاها أسباب اختيارها.") + '</p>' +
        '<button type="button" class="btn btn-sm btn-outline" data-nav="worker">' +
          (isEn ? "Register my file" : "سجّل ملفك") + '</button>' +
      '</details>';
    }

    var e = explain(state, isEn, job, p);
    var rowsHtml = e.rows.map(function (r) {
      return '<li class="why-row tone-' + r.tone + '">' +
        '<span class="why-key">' + esc(r.key) + '</span>' +
        '<span class="why-val">' + esc(r.value) + '</span>' +
        '<span class="why-pts">' + (r.pts ? "+" + r.pts : "0") + '<i>/' + r.max + '</i></span>' +
      '</li>';
    }).join("");

    return '<details class="why-job"' + openAttr + '>' +
      '<summary>' + summary + '<span class="why-score">' + e.score + '%</span></summary>' +
      '<ul class="why-list">' + rowsHtml + '</ul>' +
      '<p class="why-foot">' + (isEn
        ? "These four numbers are the whole match."
        : "الأربع أرقام دي هي المطابقة كلها.") +
        (isDemoProfile(p) ? (isEn
          ? " Worked out on the demo profile."
          : " محسوبة على الملف التجريبي.") : "") + '</p>' +
    '</details>';
  };

  /* ==========================================================================
     2. One hire, start to finish
     ========================================================================== */
  /* The clearest story is the one where the platform actually acted on a
     factory report, so rank by how consequential that action was. */
  var ACTION_RANK = { alert: 0, replace: 1, suspend: 2, review: 3, closed: 4 };

  function pickPlacement() {
    var state = st();
    var best = null, bestRank = 99;
    (state.placements || []).forEach(function (p) {
      (p.reports || []).forEach(function (r) {
        if (r.by !== "factory") return;
        var rank = ACTION_RANK[r.status];
        if (rank === undefined) rank = 5;
        if (rank < bestRank) { bestRank = rank; best = p; }
      });
    });
    return best || (state.placements || [])[0] || null;
  }

  window.FA.oneHireSection = function (isEn) {
    var state = st();
    var p = pickPlacement();
    var req = p ? (state.requests || []).filter(function (r) { return r.id === p.requestId; })[0] : null;
    var start = (p && p.startDate) || "2026-11-25";
    var reports = (p && p.reports) || [];
    var report = reports.filter(function (r) { return r.by === "factory" && r.status !== "closed"; })[0] ||
                 reports.filter(function (r) { return r.by === "factory"; })[0] || null;
    var act = report ? window.FA.follow.actionForStatus(report.status) : null;
    var acted = report && report.actionAt ? report.actionAt : addDays(report ? report.at : start, 1);
    var filed = report ? report.at : addDays(start, 14);
    var worker = p ? (state.workers || []).filter(function (w) { return w.id === p.workerId; })[0] : null;
    var reason = report
      ? ((window.FA.follow.workerReasons.filter(function (r) { return r.id === report.reasonId; })[0] || {}).ar || "")
      : "";

    var steps = [
      {
        t: isEn ? "The request" : "الطلب",
        d: (req && req.createdAt) || addDays(start, -8),
        s: "done",
        txt: isEn
          ? "The establishment posts the request: " + (req ? req.neededCount + " people, " + S().getShiftLabel(req.shiftId) : "the shift it needs") + "."
          : "المنشأة نشرت الطلب: " + (req ? req.neededCount + " موظفين، " + S().getShiftLabel(req.shiftId) : "الوردية اللي محتاجاها") + "."
      },
      {
        t: isEn ? "The shortlist" : "الترشيح",
        d: (req && req.createdAt ? addDays(req.createdAt, 1) : addDays(start, -7)),
        s: "done",
        txt: isEn
          ? "Five people from the same markaz, ordered by trade and distance. The top one is 86%."
          : "خمسة من نفس المركز، مرتبين بالصنعة والمسافة. أعلى واحد 86%."
      },
      {
        t: isEn ? "The hire" : "التعيين",
        d: start,
        s: "done",
        txt: isEn
          ? "The worker starts and the establishment confirms day one. The placement stays open on our side."
          : "الموظف بدأ، والمنشأة أكدت أول يوم. التعيين بيفضل مفتوح عندنا."
      },
      {
        t: isEn ? "Week one" : "أول أسبوع",
        d: addDays(start, 7),
        s: "done",
        txt: isEn
          ? "We ask both sides: is he showing up, is pay on time, is the shift as agreed?"
          : "سألنا الطرفين: حاضر؟ المرتب في ميعاده؟ الوردية زي المتفق عليه؟"
      },
      {
        t: isEn ? "The report" : "التقرير",
        d: filed,
        s: report ? "acted" : "open",
        txt: report
          ? (isEn
              ? "The establishment reports: " + (reason || "a problem on the placement") + ". The worker is told a report is open and what it is about."
              : "المنشأة بلّغت: " + (reason || "مشكلة في التعيين") + ". الموظف عرف إن فيه بلاغ وموضوعه، مش كلام صاحب المنشأة.")
          : (isEn ? "No report was filed on this placement." : "مفيش بلاغ اتفتح على التعيين ده.")
      },
      {
        t: act ? (isEn ? act.en : act.ar) : (isEn ? "The action" : "الإجراء"),
        d: acted,
        s: "done",
        txt: act
          ? (isEn ? act.enNote : act.arNote)
          : (isEn ? "The platform takes one of four defined actions and both sides follow the status."
                  : "المنصة بتاخد واحد من أربع إجراءات محددة، والطرفين بيتابعوا الحالة.")
      }
    ];

    var items = steps.map(function (s, i) {
      return '<li class="oh-step state-' + s.s + '">' +
        '<span class="oh-dot">' + (i + 1) + '</span>' +
        '<div class="oh-body">' +
          '<div class="oh-head">' +
            '<strong>' + esc(s.t) + '</strong>' +
            '<time>' + esc(dayMonth(s.d, isEn)) + '</time>' +
          '</div>' +
          '<p>' + esc(s.txt) + '</p>' +
        '</div>' +
      '</li>';
    }).join("");

    var total = daysBetween((req && req.createdAt) || addDays(start, -8), acted);

    return '<section class="section" id="one-hire">' +
      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">' + (isEn ? "One hire" : "تعيين واحد") + '</span>' +
          '<h2 class="section-title">' + (isEn ? "From the request to day 30" : "من الطلب لحد اليوم 30") + '</h2>' +
          '<p class="section-subtitle">' + (isEn
            ? "And what the platform did at each step."
            : "وإيه اللي المنصة عملته في كل خطوة.") + '</p>' +
        '</div>' +
        '<div class="one-hire-card">' +
          '<div class="oh-top">' +
            '<div class="oh-who">' +
              '<strong>' + esc(worker ? (isEn ? worker.nameEn : worker.nameAr) : (isEn ? "A worker" : "موظف")) + '</strong>' +
              '<span>' + esc((req && (isEn ? req.titleEn : req.titleAr)) || "") + ' · ' + esc(S().getZoneLabel((p && p.zoneId) || "sohag_city")) + '</span>' +
            '</div>' +
            '<div class="oh-meta">' +
              '<span class="oh-chip">' + (total !== null ? (isEn ? total + " days from request to action" : total + " يوم من الطلب للإجراء") : "") + '</span>' +
              '<span class="badge badge-amber">' + (isEn ? "demo" : "مثال") + '</span>' +
            '</div>' +
          '</div>' +
          '<ol class="oh-track">' + items + '</ol>' +
          '<p class="oh-foot">' + (isEn
            ? "Every step is a row in the demo data, and the same track opens on any placement."
            : "كل خطوة دي صف في البيانات التجريبية، ونفس المسار بيتفتح على أي تعيين.") + '</p>' +
        '</div>' +
      '</div>' +
    '</section>';
  };

  /* ==========================================================================
     3. The commitment score
     ========================================================================== */
  function standingParts(state, workerId) {
    var FU = window.FA.follow;
    var parts = [];
    var rated = [];
    var filed = [];
    (state.placements || []).forEach(function (p) {
      if (p.workerId !== workerId) return;
      var dims = FU.dims.factoryToWorker;
      var vals = dims.map(function (d) { return p.factoryRating ? p.factoryRating[d.id] : null; })
        .filter(function (v) { return typeof v === "number"; });
      if (vals.length) rated.push(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length);
      (p.reports || []).forEach(function (r) { if (r.by === "factory") filed.push(r); });
    });
    var avg = rated.length ? rated.reduce(function (a, b) { return a + b; }, 0) / rated.length : null;
    var score = 70;
    parts.push({ ar: "الأساس", en: "Starting point", delta: 70 });

    if (avg !== null) {
      var dv = Math.round((avg - 3) * 12);
      parts.push({
        ar: "تقييم المنشأة " + avg.toFixed(1) + " من 5",
        en: "The establishment rated him " + avg.toFixed(1) + " of 5",
        delta: dv
      });
      score += dv;
    }
    filed.forEach(function (r) {
      var reason = FU.workerReasons.filter(function (x) { return x.id === r.reasonId; })[0] || { ar: "بلاغ", en: "a report" };
      if (r.status === "review") {
        parts.push({ ar: "بلاغ مفتوح: " + reason.ar, en: "Open report: " + reason.en, delta: -6 });
        score -= 6;
      } else if (r.status !== "closed") {
        var hit = r.status === "suspend" ? -22 : r.status === "replace" ? -15 : -8;
        parts.push({ ar: "بلاغ مؤكد: " + reason.ar, en: "Upheld report: " + reason.en, delta: hit });
        score += hit;
      }
    });
    score = Math.max(0, Math.min(100, Math.round(score)));
    return { score: score, parts: parts, avg: avg, rated: rated.length, filed: filed.length };
  }

  window.FA.standingBlock = function (isEn, workerId, opts) {
    var state = st();
    opts = opts || {};
    var s = standingParts(state, workerId);
    var tone = s.score >= 75 ? "good" : s.score >= 60 ? "mid" : "low";
    var label = s.score >= 75 ? (isEn ? "Steady" : "ثابت") : s.score >= 60 ? (isEn ? "Watch it" : "محتاج متابعة") : (isEn ? "At risk" : "في خطر");

    var rows = s.parts.map(function (p) {
      return '<li class="' + (p.delta > 0 ? "up" : p.delta < 0 ? "down" : "base") + '">' +
        '<span>' + esc(isEn ? p.en : p.ar) + '</span>' +
        '<b>' + (p.delta > 0 ? "+" + p.delta : p.delta) + '</b>' +
      '</li>';
    }).join("");

    return '<div class="standing tone-' + tone + (opts.compact ? " is-compact" : "") + '">' +
      '<div class="standing-gauge" style="--p:' + s.score + '">' +
        '<strong>' + s.score + '</strong><span>' + (isEn ? "of 100" : "من 100") + '</span>' +
      '</div>' +
      '<div class="standing-body">' +
        '<div class="standing-title">' +
          '<strong>' + (isEn ? "Commitment score" : "درجة الالتزام") + '</strong>' +
          '<span class="standing-tone">' + label + '</span>' +
          '<span class="badge badge-amber">' + (isEn ? "demo" : "مثال") + '</span>' +
        '</div>' +
        '<ul class="standing-parts">' + rows + '</ul>' +
        (opts.compact ? "" : '<p class="standing-foot">' + (isEn
          ? "Built from the establishment's four ratings and what came out of the reports."
          : "مبنية من تقييم المنشأة على أربع حاجات، ومن نتيجة البلاغات.") + '</p>') +
      '</div>' +
    '</div>';
  };

  /* ==========================================================================
     4. The facility screen
     ========================================================================== */
  function facilityRequests(state) {
    var store = S();
    var rows = (state.requests || []).map(function (r) {
      var cands = (state.workers || []).filter(function (w) {
        return w.pipelineByReq && w.pipelineByReq[r.id];
      }).map(function (w) {
        var m = store.calculateMatch(w, r);
        return { w: w, stage: w.pipelineByReq[r.id], score: m.score };
      }).sort(function (a, b) { return b.score - a.score; });
      var hired = cands.filter(function (c) { return c.stage === "hired"; }).length;
      var placements = (state.placements || []).filter(function (p) { return p.requestId === r.id; });
      return { req: r, cands: cands, hired: hired, placements: placements };
    });
    return rows;
  }

  window.FA.renderFacilityView = function () {
    var shown = shownState();
    var state = shown.state;
    var isEn = state.lang === "en";
    var store = S();
    var rows = facilityRequests(state);
    var nums = window.FA.numbers ? window.FA.numbers(state) : { avgDays: null };

    var openReports = [];
    (state.placements || []).forEach(function (p) {
      (p.reports || []).forEach(function (r) { if (r.status === "review") openReports.push({ p: p, r: r }); });
    });
    var lowStanding = (state.workers || []).filter(function (w) {
      var s = standingParts(state, w.id);
      return s.filed > 0 && s.score < 70;
    });

    var totalCandidates = rows.reduce(function (n, r) { return n + r.cands.length; }, 0);
    var activeReq = rows.filter(function (r) { return r.req.status !== "completed"; }).length;

    var kpis =
      '<div class="kpi-cards fac-kpis">' +
        '<div class="kpi-card" data-spot><span class="kpi-label">' + (isEn ? "Open requests" : "طلبات نشطة") + '</span>' +
          '<strong class="kpi-num">' + activeReq + '</strong><span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span></div>' +
        '<div class="kpi-card" data-spot><span class="kpi-label">' + (isEn ? "Candidates in matching" : "مرشحين في المطابقة") + '</span>' +
          '<strong class="kpi-num">' + totalCandidates + '</strong><span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span></div>' +
        '<div class="kpi-card" data-spot><span class="kpi-label">' + (isEn ? "Average days to hire" : "متوسط أيام التوظيف") + '</span>' +
          '<strong class="kpi-num">' + (nums.avgDays === null ? "—" : nums.avgDays) + '</strong><span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span></div>' +
        '<div class="kpi-card" data-spot><span class="kpi-label">' + (isEn ? "Commitment alerts" : "تنبيهات الالتزام") + '</span>' +
          '<strong class="kpi-num">' + (openReports.length + lowStanding.length) + '</strong><span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span></div>' +
      '</div>';

    var reqCards = rows.map(function (row) {
      var r = row.req;
      var pctDone = Math.min(100, Math.round((row.hired / Math.max(1, r.neededCount)) * 100));
      var stageLabel = row.hired >= r.neededCount
        ? (isEn ? "Filled" : "اتغطى")
        : row.hired > 0 ? (isEn ? "Hiring" : "بيتعيّن") : (isEn ? "Matching" : "بيدوّر");
      var cands = row.cands.slice(0, 4).map(function (c) {
        var sb = standingParts(state, c.w.id);
        return '<li class="fac-cand">' +
          '<span class="fac-cand-name">' + esc(isEn ? c.w.nameEn : c.w.nameAr) + '</span>' +
          '<span class="fac-cand-meta">' + esc(store.getRoleLabel(c.w.roleId)) + ' · ' + esc(store.getZoneLabel(c.w.zoneId)) + ' · ' + (c.w.experienceYears || 0) + (isEn ? " yrs" : " سنة") + '</span>' +
          '<span class="fac-cand-score">' + c.score + '%</span>' +
          '<span class="fac-cand-stand ' + (sb.score >= 75 ? "good" : sb.score >= 60 ? "mid" : "low") + '">' + sb.score + '</span>' +
          '<span class="fac-cand-stage">' + esc(c.stage === "hired" ? (isEn ? "hired" : "اتعيّن") : c.stage === "shortlisted" ? (isEn ? "shortlisted" : "مرشح") : (isEn ? "new" : "جديد")) + '</span>' +
        '</li>';
      }).join("");

      return '<article class="fac-req" data-spot>' +
        '<div class="fac-req-head">' +
          '<div>' +
            '<h3>' + esc(isEn ? r.titleEn : r.titleAr) + '</h3>' +
            '<p class="muted-sm">' + esc(r.id) + ' · ' + esc(store.getZoneLabel(r.zoneId)) + ' · ' + esc(store.getShiftLabel(r.shiftId)) + '</p>' +
          '</div>' +
          '<span class="fac-stage">' + stageLabel + '</span>' +
        '</div>' +
        '<div class="fac-progress"><span style="width:' + pctDone + '%"></span></div>' +
        '<div class="fac-progress-line">' + row.hired + ' / ' + r.neededCount + ' ' + (isEn ? "hired" : "اتعيّنوا") + ' · ' + row.cands.length + ' ' + (isEn ? "candidates" : "مرشح") + '</div>' +
        (cands ? '<ul class="fac-cands">' + cands + '</ul>' : '<p class="muted-sm">' + (isEn ? "No candidates yet." : "لسه مفيش مرشحين.") + '</p>') +
      '</article>';
    }).join("");

    var alerts = openReports.map(function (o) {
      var w = (state.workers || []).filter(function (x) { return x.id === o.p.workerId; })[0];
      var reason = window.FA.follow.workerReasons.filter(function (x) { return x.id === o.r.reasonId; })[0];
      var sb = w ? standingParts(state, w.id) : null;
      return '<li class="fac-alert">' +
        '<details class="fac-alert-d">' +
          '<summary>' +
            '<span class="fac-alert-dot"></span>' +
            '<div><strong>' + esc(w ? (isEn ? w.nameEn : w.nameAr) : "") + '</strong>' +
            '<span>' + esc(reason ? (isEn ? reason.en : reason.ar) : "") + ' · ' + esc(o.r.at) + '</span></div>' +
            (sb ? '<span class="fac-alert-score ' + (sb.score >= 75 ? "good" : sb.score >= 60 ? "mid" : "low") + '">' + sb.score + '</span>' : '') +
            '<span class="badge badge-amber">' + (isEn ? "open with the platform" : "مفتوح عند المنصة") + '</span>' +
          '</summary>' +
          (w ? window.FA.standingBlock(isEn, w.id) : '') +
        '</details>' +
      '</li>';
    }).join("");

    return '<section class="page-hero fac-hero">' +
        '<div class="container">' +
          '<div class="page-hero-inner">' +
            '<span class="section-eyebrow eyebrow-onDark">' + (isEn ? "Facility screen" : "شاشة المنشأة") + '</span>' +
            '<h1 class="page-hero-title">' + esc(isEn ? (state.factoryProfile.nameEn || "Your establishment") : (state.factoryProfile.nameAr || "منشأتك")) + '</h1>' +
            '<p class="page-hero-sub">' + (isEn
              ? "Your requests, the candidates on each one, and where commitment needs a look."
              : "طلباتك، والمرشحين لكل طلب، وفين الالتزام محتاج نظرة.") + '</p>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="section-sm">' +
        '<div class="container">' +
          (shown.sample ? sampleNote(isEn) : '') +
          kpis +
          '<h2 class="sub-head">' + (isEn ? "My requests" : "طلباتي") + '</h2>' +
          '<div class="fac-reqs">' + reqCards + '</div>' +
          '<h2 class="sub-head">' + (isEn ? "Commitment alerts" : "تنبيهات الالتزام") + '</h2>' +
          (alerts ? '<ul class="fac-alerts">' + alerts + '</ul>'
                  : '<p class="muted-sm">' + (isEn ? "Nothing needs a look right now." : "مفيش حاجة محتاجة نظرة دلوقتي.") + '</p>') +
          '<div class="fac-actions">' +
            '<button type="button" class="btn btn-primary" data-nav="trial-facility">' + (isEn ? "Try it as a facility" : "جرّبها كمنشأة") + '</button>' +
            '<button type="button" class="btn btn-outline" data-nav="factory">' + (isEn ? "Open the real portal" : "افتح بوابة المنشأة") + '</button>' +
          '</div>' +
        '</div>' +
      '</section>';
  };

  /* ==========================================================================
     5. Try it as a facility
     ========================================================================== */
  var trial = {
    draft: { zoneId: "sohag_city", roleId: "prod_operator", experienceId: "mid", shiftId: "morning", count: 4 },
    results: null
  };

  function trialMatches(draft) {
    var state = shownState().state;
    var store = S();
    var req = {
      roleId: draft.roleId, zoneId: draft.zoneId, govId: "sohag",
      experienceId: draft.experienceId, shiftId: draft.shiftId
    };
    return (state.workers || []).map(function (w) {
      var m = store.calculateMatch(w, req);
      return { w: w, score: m.score, dist: store.distanceKmFor(w, req) };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 4);
  }

  window.FA.facilityTrial = {
    run: function () {
      var g = function (id, fb) { var el = document.getElementById(id); return el ? el.value : fb; };
      trial.draft = {
        zoneId: g("tf-zone", "sohag_city"),
        roleId: g("tf-role", "prod_operator"),
        experienceId: g("tf-exp", "mid"),
        shiftId: g("tf-shift", "morning"),
        count: Number(g("tf-count", 4)) || 4
      };
      trial.results = trialMatches(trial.draft);
      S().setView("trial-facility");
    },
    reset: function () {
      trial.results = null;
      S().setView("trial-facility");
    }
  };

  window.FA.renderFacilityTrial = function () {
    var shown = shownState();
    var state = shown.state;
    var isEn = state.lang === "en";
    var store = S();
    var d = trial.draft;
    var data = window.FA.data;

    function opts(list, sel, labelFn) {
      return list.map(function (o) {
        return '<option value="' + o.id + '" ' + (o.id === sel ? "selected" : "") + '>' + esc(labelFn(o)) + '</option>';
      }).join("");
    }

    var form =
      '<div class="trial-form card">' +
        '<div class="trial-grid">' +
          '<div class="form-group"><label class="form-label" for="tf-zone">' + (isEn ? "Markaz" : "المركز") + '</label>' +
            '<select id="tf-zone" class="form-control">' + opts(data.markaz, d.zoneId, function (o) { return isEn ? o.en : o.ar; }) + '</select></div>' +
          '<div class="form-group"><label class="form-label" for="tf-role">' + (isEn ? "Trade" : "الصنعة") + '</label>' +
            '<select id="tf-role" class="form-control">' + opts(data.roles, d.roleId, function (o) { return isEn ? o.en : o.ar; }) + '</select></div>' +
          '<div class="form-group"><label class="form-label" for="tf-exp">' + (isEn ? "Experience" : "الخبرة") + '</label>' +
            '<select id="tf-exp" class="form-control">' + opts(data.experienceLevels, d.experienceId, function (o) { return isEn ? o.en : o.ar; }) + '</select></div>' +
          '<div class="form-group"><label class="form-label" for="tf-shift">' + (isEn ? "Shift" : "الوردية") + '</label>' +
            '<select id="tf-shift" class="form-control">' + opts(data.shifts, d.shiftId, function (o) { return isEn ? o.en : o.ar; }) + '</select></div>' +
          '<div class="form-group"><label class="form-label" for="tf-count">' + (isEn ? "How many" : "عدد المطلوب") + '</label>' +
            '<input id="tf-count" type="number" min="1" max="20" class="form-control" value="' + d.count + '" /></div>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary btn-lg" data-action="facility-trial-run">' + (isEn ? "Show me the candidates" : "وريني المرشحين") + '</button>' +
          (trial.results ? '<button type="button" class="btn btn-outline" data-action="facility-trial-reset">' + (isEn ? "Start over" : "ابدأ من الأول") + '</button>' : '') +
        '</div>' +
      '</div>';

    var results = "";
    if (trial.results) {
      var cards = trial.results.map(function (c, i) {
        var sb = standingParts(state, c.w.id);
        return '<article class="trial-cand" data-spot>' +
          '<div class="trial-cand-top">' +
            '<span class="trial-rank">' + (i + 1) + '</span>' +
            '<div class="trial-cand-who">' +
              '<strong>' + esc(isEn ? c.w.nameEn : c.w.nameAr) + '</strong>' +
              '<span>' + esc(store.getRoleLabel(c.w.roleId)) + ' · ' + esc(store.getZoneLabel(c.w.zoneId)) + ' · ' + (c.w.experienceYears || 0) + (isEn ? " yrs" : " سنة") + '</span>' +
            '</div>' +
            '<span class="trial-match">' + c.score + '%</span>' +
          '</div>' +
          '<div class="trial-why">' +
            '<span>' + (c.w.roleId === d.roleId ? (isEn ? "same trade" : "نفس الصنعة") : (isEn ? "close trade" : "صنعة قريبة")) + '</span>' +
            '<span>' + (c.dist !== null ? (isEn ? c.dist + " km away" : c.dist + " كم عن المكان") : store.getZoneLabel(c.w.zoneId)) + '</span>' +
            '<span>' + (c.w.availableNow ? (isEn ? "available now" : "متاح فوراً") : (isEn ? "not available today" : "مش متاح دلوقتي")) + '</span>' +
          '</div>' +
          '<div class="trial-stand">' +
            '<span class="trial-stand-label">' + (isEn ? "commitment" : "الالتزام") + '</span>' +
            '<span class="trial-stand-val ' + (sb.score >= 75 ? "good" : sb.score >= 60 ? "mid" : "low") + '">' + sb.score + '</span>' +
          '</div>' +
        '</article>';
      }).join("");

      results = '<div class="trial-results">' +
        '<h2 class="sub-head">' + (isEn ? "The platform would shortlist these" : "المنصة هترشّح دول") +
          (shown.sample ? ' <span class="badge badge-amber">' + (isEn ? "sample" : "مثال") + '</span>' : '') + '</h2>' +
        '<p class="muted-sm">' + (isEn
          ? (shown.sample
            ? "Ordered by trade, distance, experience and availability. These names are sample data: nothing was saved and no real person was contacted."
            : "Ordered by trade, distance, experience and availability. Nothing was saved, and no real person was contacted.")
          : (shown.sample
            ? "مرتبين بالصنعة والمسافة والخبرة والتوفر. الأسماء دي نموذجية — مفيش حاجة اتحفظت، ومحدش حقيقي اتعمله تواصل."
            : "مرتبين بالصنعة والمسافة والخبرة والتوفر. مفيش حاجة اتحفظت، ومحدش حقيقي اتعمله تواصل.")) + '</p>' +
        '<div class="trial-cands">' + cards + '</div>' +
      '</div>';
    }

    return '<section class="page-hero">' +
        '<div class="container">' +
          '<div class="page-hero-inner">' +
            '<span class="section-eyebrow eyebrow-onDark">' + (isEn ? "Trial" : "تجربة") + '</span>' +
            '<h1 class="page-hero-title">' + (isEn ? "Try it as an establishment" : "جرّبها كمنشأة") + '</h1>' +
            '<p class="page-hero-sub">' + (isEn
              ? "The form is already filled with a sample request. Change the trade or the markaz and see who comes back."
              : "الفورم مليان بطلب تجريبي. غيّر الصنعة أو المركز وشوف مين بيرجع لك.") + '</p>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="section-sm">' +
        '<div class="container container-narrow">' +
          '<div class="trial-banner">' +
            '<span class="badge badge-amber">' + (isEn ? "trial" : "تجربة") + '</span>' +
            '<span>' + (isEn
              ? "Nothing on this page is saved. It is the same walk-through the worker trial gives a judge, from the other side."
              : 'مفيش حاجة في الصفحة دي بتتحفظ. دي نفس التجربة اللي الموظف بيوريها للجنة، بس من ناحية المنشأة.') + '</span>' +
          '</div>' +
          form +
          results +
          '<div class="trial-foot">' +
            '<button type="button" class="btn btn-amber" data-nav="factory">' + (isEn ? "Register my establishment for real" : "سجّل منشأتك بجد") + '</button>' +
            '<button type="button" class="btn btn-ghost" data-nav="trial-worker">' + (isEn ? "Try it as a worker instead" : "جرّبها كموظف بدل كده") + '</button>' +
          '</div>' +
        '</div>' +
      '</section>';
  };
})();
