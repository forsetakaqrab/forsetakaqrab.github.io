/* ==========================================================================
   Admin record screens: tap a worker or a facility in the admin list and see
   the whole story on one screen — who he is, his state now, his record since
   he registered, his numbers, and the actions the admin can take from there.
   Everything here is the demo's own data; the actions are saved on this
   device only and say so.
   ========================================================================== */
window.FA = window.FA || {};
(function () {
  var OPEN = "";        /* the record on screen, "" means the list */
  var FLASH = "";       /* the confirmation of the last action */
  var LS = "forsatak_admin_record_v1";

  function esc(v) {
    var s = (v === undefined || v === null) ? "" : String(v);
    if (s === "undefined" || s === "null" || s === "NaN") s = "";
    return s.replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function dash(v) {
    var s = esc(v);
    return s ? s : "—";
  }
  function loadAll() {
    try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveAll(all) {
    try { localStorage.setItem(LS, JSON.stringify(all)); } catch (e) {}
  }
  function recOf(key) {
    var all = loadAll();
    var r = all[key] || {};
    return {
      status: r.status || "",
      notes: Array.isArray(r.notes) ? r.notes : [],
      log: Array.isArray(r.log) ? r.log : []
    };
  }
  function putRec(key, r) {
    var all = loadAll();
    all[key] = r;
    saveAll(all);
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function daysBetween(a, b) {
    if (!a) return null;
    var d1 = new Date(a + "T00:00:00");
    var d2 = new Date((b || today()) + "T00:00:00");
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return null;
    return Math.max(0, Math.round((d2 - d1) / 86400000));
  }

  /* ---------------- the facilities the admin lists ---------------- */
  /* A sample request carries no facility name, so it takes the name of the
     plant already in the build for its markaz. A real request carries its own. */
  function facilityNameFor(state, req) {
    if (!req) return "";
    if (req.factoryAr) return req.factoryAr;
    var posts = (window.FA.spec && window.FA.spec.jobPosts) || [];
    var sameZone = posts.filter(function (p) { return p.zoneId === req.zoneId; });
    if (sameZone.length) return sameZone[0].factoryAr;
    var zone = window.FA.store.getZoneLabel(req.zoneId || "");
    return zone ? "منشأة " + zone : "منشأة";
  }
  function facilityKey(name) { return "facility:" + name; }

  function facilities(state) {
    var sets = {};
    var out = [];
    (state.requests || []).forEach(function (r) {
      var name = facilityNameFor(state, r);
      if (!name) return;
      if (!sets[name]) {
        sets[name] = { name: name, zoneId: r.zoneId || "", requests: [], key: facilityKey(name) };
        out.push(sets[name]);
      }
      sets[name].requests.push(r);
    });
    return out;
  }

  /* الأرقام بتتحسب من نفس البيانات اللي الشاشة شايفاها، مش من حالة المتصفح الحية */
  var UPHELD = ["alert", "replace", "suspend"];
  function dimAvg(obj, dims) {
    if (!obj) return null;
    var n = 0, sum = 0;
    (dims || []).forEach(function (d) {
      var v = Number(obj[d.id]);
      if (v > 0) { sum += v; n++; }
    });
    return n ? sum / n : null;
  }
  function standingFor(state, workerId) {
    var FU = window.FA.follow || {};
    var dims = (FU.dims && FU.dims.factoryToWorker) || [];
    var rated = [], against = [];
    (state.placements || []).forEach(function (p) {
      if (p.workerId !== workerId) return;
      var a = dimAvg(p.factoryRating, dims);
      if (a !== null) rated.push(a);
      (p.reports || []).forEach(function (r) { if (r.by === "factory") against.push(r); });
    });
    var avg = rated.length ? rated.reduce(function (x, y) { return x + y; }, 0) / rated.length : null;
    var upheld = against.filter(function (r) { return UPHELD.indexOf(r.status) !== -1; });
    var open = against.filter(function (r) { return r.status === "review"; });
    var dismissed = against.filter(function (r) { return r.status === "closed"; });
    var score = 70;
    if (avg !== null) score += (avg - 3) * 12;
    upheld.forEach(function (r) { score -= r.status === "suspend" ? 22 : r.status === "replace" ? 15 : 8; });
    score -= open.length * 6;
    return {
      score: Math.max(0, Math.min(100, Math.round(score))),
      avg: avg, rated: rated.length,
      reports: against.length, upheld: upheld.length, open: open.length, dismissed: dismissed.length
    };
  }

  function placementsFor(state, workerId) {
    return (state.placements || []).filter(function (p) { return p.workerId === workerId; });
  }
  function requestById(state, id) {
    return (state.requests || []).filter(function (r) { return r.id === id; })[0] || null;
  }

  /* ---------------- shared bits ---------------- */
  function shell(isEn, opts) {
    var flash = FLASH
      ? '<div class="adm-flash">' + esc(FLASH) + '</div>'
      : "";
    return '<section class="section-sm">' +
      '<div class="container container-narrow">' +
        '<button type="button" class="adm-back" data-admin-record="">' + (isEn ? "← Back to the list" : "← رجوع للليستة") + '</button>' +
        '<div class="adm-head">' +
          '<div>' +
            '<span class="section-eyebrow">' + esc(opts.eyebrow) + '</span>' +
            '<h1 class="page-title" style="margin:2px 0 6px;">' + esc(opts.title) + '</h1>' +
            '<div class="adm-badges">' + opts.badges + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="adm-demo">' + (isEn
          ? "Demo screen. The actions below are saved on this device only, and nothing is sent to a database."
          : "شاشة عرض توضيحي. الأزرار اللي تحت بتتحفظ على الجهاز ده بس، ومفيش حاجة بتتبعت لقاعدة بيانات.") + '</p>' +
        flash +
        opts.body +
        actionBlock(opts.key, isEn) +
        logBlock(opts.key, isEn) +
      '</div>' +
    '</section>';
  }

  function card(title, inner, extra) {
    return '<div class="adm-card">' +
      '<h2 class="adm-card-title">' + title + '</h2>' +
      (extra ? '<p class="adm-card-sub">' + extra + '</p>' : '') +
      inner +
    '</div>';
  }

  /* الحقول الفاضية مش بتظهر خالص — لا شرطة ولا فراغ */
  function fieldRows(rows) {
    var shown = rows.filter(function (kv) { return kv[1] && kv[1] !== "—" && kv[1] !== "&mdash;"; });
    return '<div class="adm-fields">' + shown.map(function (kv) {
      return '<div class="adm-field"><span class="adm-k">' + kv[0] + '</span><span class="adm-v">' + kv[1] + '</span></div>';
    }).join("") + '</div>';
  }

  function actionBlock(key, isEn) {
    var r = recOf(key);
    var suspended = r.status === "suspended";
    return '<div class="adm-card">' +
      '<h2 class="adm-card-title">' + (isEn ? "What you can do" : "تتحرك من هنا") + '</h2>' +
      '<div class="adm-actions">' +
        (suspended
          ? '<button type="button" class="adm-act adm-act-ok" data-admin-act="restore" data-admin-key="' + esc(key) + '">' + (isEn ? "Bring back" : "رجّع") + '</button>'
          : '<button type="button" class="adm-act adm-act-stop" data-admin-act="suspend" data-admin-key="' + esc(key) + '">' + (isEn ? "Suspend" : "وقف") + '</button>') +
        '<button type="button" class="adm-act" data-admin-act="warn" data-admin-key="' + esc(key) + '">' + (isEn ? "Warn" : "أنذر") + '</button>' +
      '</div>' +
      '<label class="adm-label" for="adm-note">' + (isEn ? "A note on the record" : "ملاحظة على السجل") + '</label>' +
      '<textarea id="adm-note" class="adm-note" rows="3" placeholder="' + (isEn ? "What happened, in your own words" : "اللي حصل، بكلامك") + '"></textarea>' +
      '<button type="button" class="adm-act adm-act-save" data-admin-act="note" data-admin-key="' + esc(key) + '">' + (isEn ? "Save the note" : "احفظ الملاحظة") + '</button>' +
    '</div>';
  }

  function logBlock(key, isEn) {
    var r = recOf(key);
    var items = r.log.concat(r.notes.map(function (n) { return { at: n.at, text: n.text }; }))
      .filter(function (x) { return x && x.text; })
      .sort(function (a, b) { return String(b.at || "") < String(a.at || "") ? -1 : 1; });
    return '<div class="adm-card">' +
      '<h2 class="adm-card-title">' + (isEn ? "What you did from here" : "اللي عملته من هنا") + '</h2>' +
      (items.length
        ? '<ul class="adm-log">' + items.map(function (x) {
            return '<li><span class="adm-log-date">' + esc(x.at) + '</span><span>' + esc(x.text) + '</span></li>';
          }).join("") + '</ul>'
        : '<p class="adm-empty">' + (isEn ? "Nothing yet. Any action you take appears here with its date." : "لسه مفيش حاجة. أي حركة تعملها هتظهر هنا بتاريخها.") + '</p>') +
    '</div>';
  }

  /* ---------------- the worker screen ---------------- */
  function workerScreen(state, isEn, key, w, isReal) {
    var S = window.FA.store;
    var rec = recOf(key);
    var places = placementsFor(state, w.id);
    var live = places.filter(function (p) { return p.status === "active" || p.status === "replacing"; })[0] || null;
    var standing = standingFor(state, w.id);

    var stateLabel, stateCls;
    if (rec.status === "suspended") { stateLabel = isEn ? "Suspended" : "موقوف"; stateCls = "adm-state-stop"; }
    else if (live) { stateLabel = isEn ? "Hired" : "تم توظيفه"; stateCls = "adm-state-hired"; }
    else if (w.verified) { stateLabel = isEn ? "Available" : "متاح"; stateCls = "adm-state-ok"; }
    else { stateLabel = isEn ? "Still registered" : "لسه مسجل"; stateCls = "adm-state-new"; }

    var badges = '<span class="adm-state ' + stateCls + '">' + stateLabel + '</span>' +
      '<span class="badge ' + (isReal ? "badge-emerald" : "badge-navy") + '">' + (isReal ? (isEn ? "Real" : "حقيقي") : (isEn ? "Example" : "مثال")) + '</span>' +
      (w.verified ? '<span class="badge badge-teal">' + (isEn ? "ID verified" : "موثّق الهوية") + '</span>' : '');

    /* who he is */
    var expRows = (Array.isArray(w.experiences) ? w.experiences : []).map(function (x) {
      var bits = [esc(x.place)];
      if (x.roleId) bits.push(esc(S.getRoleLabel(x.roleId)));
      var dur = window.FA.expYearsLabel ? window.FA.expYearsLabel(x.years, x.months, isEn) : "";
      if (dur) bits.push(esc(dur));
      return bits.filter(Boolean).join(" · ");
    }).filter(Boolean);

    var identity = fieldRows([
      [isEn ? "Full name" : "الاسم", dash(w.nameAr || w.nameEn)],
      [isEn ? "National number" : "الرقم القومي", dash(w.nationalId)],
      [isEn ? "Mobile" : "الموبايل", dash(w.phone)],
      [isEn ? "Markaz" : "المركز", dash(w.zoneId ? S.getZoneLabel(w.zoneId) : "")],
      [isEn ? "Village / landmark" : "القرية أو أقرب علامة", dash(w.city || w.village)],
      [isEn ? "Trade" : "الصنعة", dash(w.roleId ? S.getRoleLabel(w.roleId) : "")],
      [isEn ? "Total experience" : "إجمالي الخبرة", (function () {
        var yrs = (typeof window.FA.totalExperienceYears === "function") ? window.FA.totalExperienceYears(w) : (Number(w.experienceYears) || 0);
        return yrs ? esc(yrs + (isEn ? " years" : " سنة")) : (isEn ? "First job" : "أول شغل");
      })()]
    ]) + (expRows.length
      ? '<div class="adm-sub">' + (isEn ? "Where he worked" : "اشتغل فين") + '</div>' +
        '<ul class="adm-exp">' + expRows.map(function (t) { return '<li>' + t + '</li>'; }).join("") + '</ul>'
      : "");

    var photos = [
      w.idFront ? { label: isEn ? "Card front" : "وش البطاقة", src: w.idFront } : null,
      w.idBack ? { label: isEn ? "Card back" : "ظهر البطاقة", src: w.idBack } : null,
      w.selfie ? { label: isEn ? "Photo" : "الصورة" } : null
    ].filter(Boolean);
    var photoHtml = photos.length
      ? '<div class="adm-photos">' + photos.map(function (ph) {
          return '<figure><img src="' + esc(ph.src) + '" alt="" /><figcaption>' + esc(ph.label) + '</figcaption></figure>';
        }).join("") + '</div>'
      : "";

    /* his state now */
    var nowLines = [];
    if (rec.status === "suspended") {
      nowLines.push(isEn ? "Suspended by the platform. He does not appear to facilities until you bring him back." : "موقوف من المنصة. مش بيظهر للمنشآت لحد ما ترجّعه.");
    }
    places.forEach(function (p) {
      var req = requestById(state, p.requestId);
      var fac = facilityNameFor(state, req) || (isEn ? "a facility" : "منشأة");
      var role = p.roleId ? S.getRoleLabel(p.roleId) : "";
      var st = (window.FA.follow && window.FA.follow.placementStatusMeta ? window.FA.follow.placementStatusMeta(p.status) : null);
      nowLines.push((isEn ? "Hired at " : "اتعين في ") + esc(fac) + (role ? " · " + esc(role) : "") +
        (p.startDate ? (isEn ? " from " : " من ") + esc(p.startDate) : "") +
        (st ? " · " + esc(isEn ? st.en : st.ar) : ""));
    });
    if (!places.length) nowLines.push(isEn ? "No placement yet." : "لسه مفيش تعيين.");

    /* his record since he registered */
    var events = [];
    places.forEach(function (p) {
      var req = requestById(state, p.requestId);
      var fac = facilityNameFor(state, req) || "";
      events.push({ at: p.startDate, text: (isEn ? "Placed at " : "اتعين في ") + fac + (p.roleId ? " · " + S.getRoleLabel(p.roleId) : "") });
      (p.reports || []).forEach(function (r) {
        var reason = window.FA.follow && window.FA.follow.reasonById ? window.FA.follow.reasonById(r.reasonId) : null;
        var who = r.by === "factory" ? (isEn ? "The facility reported: " : "المنشأة بلّغت: ") : (isEn ? "He reported: " : "هو بلّغ: ");
        var act = window.FA.follow && window.FA.follow.actionForStatus ? window.FA.follow.actionForStatus(r.status) : null;
        events.push({ at: r.at, text: who + (reason ? (isEn ? reason.en : reason.ar) : r.reasonId) + (act ? " · " + (isEn ? act.en : act.ar) : "") });
        if (r.actionAt) events.push({ at: r.actionAt, text: (isEn ? "The platform acted on the report: " : "المنصة اتحركت على البلاغ: ") + (act ? (isEn ? act.en : act.ar) : "") });
      });
    });
    rec.log.concat(rec.notes.map(function (n) { return { at: n.at, text: n.text }; })).forEach(function (x) {
      if (x && x.text) events.push({ at: x.at, text: x.text });
    });
    events = events.filter(function (x) { return x.text; }).sort(function (a, b) {
      return String(b.at || "") < String(a.at || "") ? -1 : 1;
    });
    var timeline = events.length
      ? '<ul class="adm-timeline">' + events.map(function (x) {
          return '<li><span class="adm-dot"></span><span class="adm-t-date">' + dash(x.at) + '</span><span class="adm-t-text">' + esc(x.text) + '</span></li>';
        }).join("") + '</ul>'
      : '<p class="adm-empty">' + (isEn ? "Nothing on his record yet." : "لسه مفيش حاجة على سجله.") + '</p>';

    /* his numbers */
    var atWork = live && live.startDate ? daysBetween(live.startDate) : null;
    var followUps = places.filter(function (p) { return p.factoryRating && p.workerRating; }).length;
    function pl(n, one, many) { return Number(n) === 1 ? one : many; }
    var numbers = '<div class="adm-stats">' +
      stat(standing.avg !== null ? standing.avg.toFixed(1) + " / 5" : (isEn ? "No rating yet" : "لسه مفيش تقييم"), isEn ? "Facility rating" : "تقييم المنشآت") +
      stat(String(standing.reports), isEn ? pl(standing.reports, "Report against him", "Reports against him") : pl(standing.reports, "بلاغ ضده", "بلاغات ضده")) +
      stat(String(standing.upheld), isEn ? "Upheld" : pl(standing.upheld, "بلاغ اتأيد", "بلاغات اتأيدت")) +
      stat(String(standing.open), isEn ? "Still open" : pl(standing.open, "بلاغ مفتوح", "بلاغات مفتوحة")) +
      stat(atWork !== null ? String(atWork) : (isEn ? "None" : "مفيش"), isEn ? "Days at work" : "يوم على رأس العمل") +
      stat(String(followUps), isEn ? "Follow-ups passed" : pl(followUps, "متابعة كاملة", "متابعات كاملة")) +
    '</div>';

    var body = card(isEn ? "Who he is" : "هو مين", identity + photoHtml) +
      card(isEn ? "His state now" : "حالته دلوقتي",
        '<ul class="adm-now">' + nowLines.map(function (t) { return '<li>' + t + '</li>'; }).join("") + '</ul>') +
      card(isEn ? "His record since he registered" : "سجله من وقت التسجيل", timeline) +
      card(isEn ? "His numbers" : "أرقامه", numbers);

    return shell(isEn, {
      key: key,
      eyebrow: isEn ? "Worker file" : "ملف عامل",
      title: w.nameAr || w.nameEn || (isEn ? "Worker" : "عامل"),
      badges: badges,
      body: body
    });
  }

  function stat(value, label) {
    return '<div class="adm-stat"><strong>' + esc(value) + '</strong><span>' + esc(label) + '</span></div>';
  }

  /* ---------------- the facility screen ---------------- */
  function facilityScreen(state, isEn, key, fac) {
    var S = window.FA.store;
    var rec = recOf(key);
    var profile = state.factoryProfile || {};
    var isReal = !!(profile && profile.nameAr && profile.nameAr === fac.name);
    var stateLabel = rec.status === "suspended" ? (isEn ? "Suspended" : "موقوفة") : (isEn ? "Active" : "نشطة");
    var badges = '<span class="adm-state ' + (rec.status === "suspended" ? "adm-state-stop" : "adm-state-ok") + '">' + stateLabel + '</span>' +
      '<span class="badge ' + (isReal ? "badge-emerald" : "badge-navy") + '">' + (isReal ? (isEn ? "Real" : "حقيقي") : (isEn ? "Example" : "مثال")) + '</span>';

    /* its data */
    var rows = [
      [isEn ? "Facility" : "المنشأة", dash(fac.name)],
      [isEn ? "Markaz" : "المركز", dash(fac.zoneId ? S.getZoneLabel(fac.zoneId) : "")]
    ];
    if (profile.facilityType && window.FA.facilityTypeLabel) rows.push([isEn ? "Type" : "النوع", esc(window.FA.facilityTypeLabel(profile.facilityType, isEn))]);
    if (profile.officerName) rows.push([isEn ? "Responsible person" : "المسؤول", esc(profile.officerName)]);
    if (profile.officerPhone) rows.push([isEn ? "Mobile" : "الموبايل", esc(profile.officerPhone)]);
    if (profile.registryNo) rows.push([isEn ? "Commercial register" : "السجل التجاري", esc(profile.registryNo)]);
    if (profile.taxNo) rows.push([isEn ? "Tax card" : "البطاقة الضريبية", esc(profile.taxNo)]);
    var wanted = fac.requests.reduce(function (a, r) { return a + (Number(r.neededCount) || 1); }, 0);
    if (wanted) rows.push([isEn ? "Workers it asked for" : "عمال طلبتهم", esc(String(wanted))]);
    var dataNote = (!profile.registryNo && !profile.taxNo)
      ? '<p class="adm-hint">' + (isEn
          ? "The responsible person, the mobile, the commercial register and the tax card appear here when the facility fills them in on its own screen."
          : "المسؤول والموبايل والسجل التجاري والبطاقة الضريبية بيظهروا هنا لما المنشأة تكتبهم في شاشتها.") + '</p>'
      : "";

    /* what it asked for and who it hired */
    var reqRows = fac.requests.map(function (r) {
      var role = r.roleId ? S.getRoleLabel(r.roleId) : "";
      var placed = (state.placements || []).filter(function (p) { return p.requestId === r.id; });
      var inside = placed.map(function (p) {
        var w = (state.workers || []).filter(function (x) { return x.id === p.workerId; })[0];
        var st = window.FA.follow && window.FA.follow.placementStatusMeta ? window.FA.follow.placementStatusMeta(p.status) : null;
        return '<div class="adm-hire">' +
          '<strong>' + dash(w ? w.nameAr : p.workerId) + '</strong>' +
          '<span>' + (p.startDate ? esc(p.startDate) : "") + (st ? " · " + esc(isEn ? st.en : st.ar) : "") + '</span>' +
        '</div>';
      }).join("");
      return '<div class="adm-req">' +
        '<div class="adm-req-head">' +
          '<strong>' + dash(role || r.titleAr) + '</strong>' +
          '<span class="adm-req-meta">' + esc(r.id) + (r.createdAt ? " · " + esc(r.createdAt) : "") + '</span>' +
        '</div>' +
        '<div class="adm-req-line">' + (isEn ? "Asked for " : "طلبت ") + dash(r.neededCount || 1) + (isEn ? " workers" : " عمال") +
          (placed.length ? "" : (isEn ? " · no one placed yet" : " · لسه مفيش تعيين")) + '</div>' +
        (inside || "") +
      '</div>';
    }).join("");

    /* its behaviour */
    var allPlacements = state.placements || [];
    var reqIds = {};
    fac.requests.forEach(function (r) { reqIds[r.id] = 1; });
    var mine = allPlacements.filter(function (p) { return reqIds[p.requestId]; });
    var filed = 0, upheld = 0, dismissed = 0;
    mine.forEach(function (p) {
      (p.reports || []).forEach(function (r) {
        if (r.by !== "factory") return;
        filed++;
        if (["alert", "replace", "suspend"].indexOf(r.status) !== -1) upheld++;
        if (r.status === "closed") dismissed++;
      });
    });
    var dayGaps = [];
    mine.forEach(function (p) {
      var r = requestById(state, p.requestId);
      var d = (r && r.createdAt && p.startDate) ? daysBetween(r.createdAt, p.startDate) : null;
      if (d !== null) dayGaps.push(d);
    });
    var avgDays = dayGaps.length ? Math.round(dayGaps.reduce(function (a, b) { return a + b; }, 0) / dayGaps.length) : null;
    var activeNow = mine.filter(function (p) { return p.status === "active"; }).length;

    function plf(n, one, many) { return Number(n) === 1 ? one : many; }
    var behaviour = '<div class="adm-stats">' +
      stat(String(fac.requests.length), isEn ? plf(fac.requests.length, "Request", "Requests") : plf(fac.requests.length, "طلب", "طلبات")) +
      stat(String(mine.length), isEn ? plf(mine.length, "Hire", "Hires") : plf(mine.length, "تعيين", "تعيينات")) +
      stat(String(activeNow), isEn ? "Still there" : "لسه شغالين") +
      stat(String(filed), isEn ? plf(filed, "Report it filed", "Reports it filed") : plf(filed, "بلاغ قدمته", "بلاغات قدمتها")) +
      stat(String(upheld), isEn ? "Upheld" : "اتأيدت") +
      stat(avgDays !== null ? String(avgDays) : (isEn ? "None" : "مفيش"), isEn ? "Days to hire" : "يوم للتوظيف") +
    '</div>';

    var body = card(isEn ? "Its data" : "بياناتها", fieldRows(rows) + dataNote) +
      card(isEn ? "What it asked for and who it hired" : "طلبت إيه وعيّنت مين", reqRows || '<p class="adm-empty">' + (isEn ? "No requests yet." : "لسه مفيش طلبات.") + '</p>') +
      card(isEn ? "How it behaves" : "سلوكها", behaviour);

    return shell(isEn, {
      key: key,
      eyebrow: isEn ? "Facility file" : "ملف منشأة",
      title: fac.name,
      badges: badges,
      body: body
    });
  }

  /* ---------------- entry points ---------------- */
  window.FA.adminRecordKey = function () { return OPEN; };
  window.FA.adminRecordOpen = function (key) { OPEN = key || ""; FLASH = ""; };
  window.FA.adminFacilities = facilities;
  window.FA.adminFacilityKey = facilityKey;

  window.FA.adminRecordHtml = function (state, isEn) {
    if (!OPEN) return "";
    var parts = String(OPEN).split(":");
    var kind = parts[0];
    var ref = parts.slice(1).join(":");
    if (kind === "worker") {
      var w = (state.workers || []).filter(function (x) { return x.id === ref; })[0];
      var isRealW = false;
      if (!w) {
        var dev = window.FA.store.getState();
        w = (dev.workers || []).filter(function (x) { return x.id === ref; })[0];
        isRealW = !!w;
        if (w) state = dev;
      }
      if (!w) return notFound(isEn);
      return workerScreen(state, isEn, OPEN, w, isRealW);
    }
    if (kind === "facility") {
      var list = facilities(state);
      var fac = list.filter(function (f) { return f.name === ref; })[0];
      if (!fac) {
        var dev2 = window.FA.store.getState();
        fac = facilities(dev2).filter(function (f) { return f.name === ref; })[0];
        if (fac) state = dev2;
      }
      if (!fac) return notFound(isEn);
      return facilityScreen(state, isEn, OPEN, fac);
    }
    return notFound(isEn);
  };

  function notFound(isEn) {
    return '<section class="section-sm"><div class="container container-narrow">' +
      '<button type="button" class="adm-back" data-admin-record="">' + (isEn ? "← Back to the list" : "← رجوع للليستة") + '</button>' +
      '<p class="adm-empty">' + (isEn ? "This record is not on this device." : "السجل ده مش موجود على الجهاز ده.") + '</p>' +
    '</div></section>';
  }

  /* ---------------- the actions ---------------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var open = t.closest("[data-admin-record]");
    if (open) {
      e.preventDefault();
      window.FA.adminRecordOpen(open.getAttribute("data-admin-record"));
      window.FA.store.save();
      window.FA.store.setView(window.FA.store.getState().view);
      window.scrollTo(0, 0);
      return;
    }

    var act = t.closest("[data-admin-act]");
    if (!act) return;
    var key = act.getAttribute("data-admin-key");
    var what = act.getAttribute("data-admin-act");
    if (!key) return;
    e.preventDefault();
    var r = recOf(key);
    var isEn = window.FA.store.getState().lang === "en";
    if (what === "suspend") {
      r.status = "suspended";
      r.log.push({ at: today(), text: isEn ? "Suspended from the admin panel" : "اتوقف من لوحة الإدارة" });
      FLASH = isEn ? "Suspended. The record shows it now." : "اتوقف. السجل بيوضح كده دلوقتي.";
    } else if (what === "restore") {
      r.status = "";
      r.log.push({ at: today(), text: isEn ? "Brought back from the admin panel" : "اترجّع من لوحة الإدارة" });
      FLASH = isEn ? "Back on. The record shows it now." : "رجع. السجل بيوضح كده دلوقتي.";
    } else if (what === "warn") {
      r.log.push({ at: today(), text: isEn ? "A formal warning was recorded" : "اتسجل إنذار رسمي" });
      FLASH = isEn ? "Warning recorded on the file." : "الإنذار اتسجل على الملف.";
    } else if (what === "note") {
      var box = document.getElementById("adm-note");
      var text = box ? String(box.value || "").trim() : "";
      if (!text) {
        FLASH = isEn ? "Write the note first." : "اكتب الملاحظة الأول.";
      } else {
        r.notes.push({ at: today(), text: text });
        FLASH = isEn ? "Note saved on the file." : "الملاحظة اتحفظت على الملف.";
      }
    }
    putRec(key, r);
    window.FA.store.save();
    window.FA.store.setView(window.FA.store.getState().view);
  }, true);
})();
