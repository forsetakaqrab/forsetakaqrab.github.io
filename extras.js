/* ==========================================================================
   Extras: the shared demo notice, the field-interview story, the numbers page
   and the admin mock-up. Everything here reads the sample data that already
   ships in the build and says out loud that it is sample data.
   ========================================================================== */
window.FA = window.FA || {};

/* ---------------- the one demo label used everywhere ---------------- */
window.FA.demoNote = function () { return ""; };

/* The demo screens show the sample rows that ship with the site; the real
   screens show only what actually came in. The two never mix: the sample rows
   are read from the data files here, never loaded into the live state. */
function demoSampleState() {
  var st = window.FA.store.getState();
  var out = {};
  for (var k in st) if (Object.prototype.hasOwnProperty.call(st, k)) out[k] = st[k];
  out.workers = (window.FA.data && window.FA.data.initialWorkers) || [];
  out.requests = (window.FA.data && window.FA.data.initialRequests) || [];
  out.jobPosts = (window.FA.spec && window.FA.spec.jobPosts) || [];
  out.exchangeListings = (window.FA.spec && window.FA.spec.exchangeListings) || [];
  out.startupApplications = (window.FA.spec && window.FA.spec.startups) || [];
  out.trainingPrograms = (window.FA.spec && window.FA.spec.trainingPrograms) || [];
  try { out.placements = window.FA.follow.seedPlacements(); } catch (e) { out.placements = []; }
  return out;
}
window.FA.demoSampleState = demoSampleState;


/* ---------------- the owner / demo area: one code, then two screens ----------------
   THE DEMO CODE LIVES HERE AND NOWHERE ELSE.
   To change it later, edit this one line. Nothing else in the build holds the code.
   --------------------------------------------------------------------------------- */
var DEMO_CODE = "2026";
var DEMO_MAX_TRIES = 5;
var DEMO_LOCK_MS = 15000;
var demoDoorsOpen = false;

function ss(key, val) {
  try {
    if (val === undefined) return sessionStorage.getItem(key);
    sessionStorage.setItem(key, val);
  } catch (e) {}
  return null;
}

window.FA.demoAccess = function () { return true; };

window.FA.demoGateState = function () {
  var until = Number(ss("fa-demo-lock") || 0);
  return {
    tries: Number(ss("fa-demo-tries") || 0),
    lockedUntil: until,
    waitMs: Math.max(0, until - Date.now())
  };
};

/* the code is checked here so the view and the click handler agree */
window.FA.checkDemoCode = function (code) {
  var st = window.FA.demoGateState();
  if (st.waitMs > 0) return { ok: false, waitMs: st.waitMs };
  if (String(code || "").trim() === DEMO_CODE) {
    ss("fa-demo", "1");
    try { sessionStorage.removeItem("fa-demo-tries"); sessionStorage.removeItem("fa-demo-lock"); } catch (e) {}
    return { ok: true };
  }
  var tries = st.tries + 1;
  if (tries >= DEMO_MAX_TRIES) {
    ss("fa-demo-tries", "0");
    ss("fa-demo-lock", String(Date.now() + DEMO_LOCK_MS));
    return { ok: false, locked: true, waitMs: DEMO_LOCK_MS };
  }
  ss("fa-demo-tries", String(tries));
  return { ok: false, wrong: true, left: DEMO_MAX_TRIES - tries };
};

window.FA.lockDemo = function () {
  try {
    sessionStorage.removeItem("fa-demo");
    sessionStorage.removeItem("fa-demo-tries");
    sessionStorage.removeItem("fa-demo-lock");
  } catch (e) {}
};

/* the gate: one field, nothing about what is behind it */
window.FA.renderDemoGate = function () {
  var state = window.FA.store.getState();
  var isEn = state.lang === "en";
  var wait = window.FA.demoGateState().waitMs;
  var err = state.demoError || "";

  return '<section class="section-sm demo-gate-wrap">' +
    '<div class="container">' +
      '<form id="demo-gate" class="card demo-gate" autocomplete="off">' +
        '<span class="demo-gate-icon">' + (window.FA.icons.shield || "") + '</span>' +
        '<label class="form-label" for="demo-code">' + (isEn ? "Access code" : "كود الدخول") + '</label>' +
        '<input class="form-control ltr-input" id="demo-code" name="code" inputmode="numeric" autocomplete="off" ' +
          (wait > 0 ? "disabled " : "") + 'placeholder="••••" />' +
        '<button type="submit" class="btn btn-primary btn-block" style="margin-top:12px;"' + (wait > 0 ? " disabled" : "") + '>' +
          (isEn ? "Open" : "دخول") + '</button>' +
        (err ? '<p class="demo-gate-err">' + err + '</p>' : "") +
        (wait > 0 ? '<p class="demo-gate-err">' + (isEn ? "Wait " : "استنى ") + Math.ceil(wait / 1000) + (isEn ? "s and try again." : ' ثانية وجرب تاني.') + '</p>' : "") +
      '</form>' +
    '</div>' +
  '</section>';
};

window.FA.renderDemoView = function () {
  var state = window.FA.demoSampleState();
  var isEn = state.lang === "en";

  if (!window.FA.demoAccess()) return window.FA.renderDemoGate();

  /* the demo opens on what actually came in; the other screens are one tap away */
  if (!demoDoorsOpen) return adminPanelBody(state, isEn, true);

  function door(view, icon, title, text, btn) {
    return '<div class="card demo-door" data-spot>' +
      '<span class="feature-icon-box teal">' + (window.FA.icons[icon] || window.FA.icons.chart) + '</span>' +
      '<h2 class="card-title">' + title + '</h2>' +
      '<p class="muted-sm">' + text + '</p>' +
      '<button type="button" class="btn btn-primary btn-block" data-nav="' + view + '">' + btn + '</button>' +
    '</div>';
  }

  return '<section class="section-sm">' +
    '<div class="container container-narrow">' +
      '<div class="page-head">' +
        '<span class="section-eyebrow">' + (isEn ? "Demo area" : "نسخة العرض") + '</span>' +
        '<h1 class="page-title">' + (isEn ? "The demo screens" : "شاشات العرض") + '</h1>' +
        '<p class="page-sub">' + (isEn
          ? "For you and the judges. Nothing here appears in the menu or the footer."
          : 'اللينك ده ليك انت واللجنة. مفيش حاجة من اللي هنا ظاهرة في القايمة ولا في الفوتر.') + '</p>' +
      '</div>' +
      '<div class="grid-2" style="margin-top:18px;align-items:stretch;">' +
        door("numbers", "chart",
          isEn ? "The platform in numbers" : "أرقام المنصة",
          isEn ? "Workers, factories, hires and average days, from the sample rows."
               : 'الموظفين والمنشآت والتعيينات ومتوسط الأيام، من الصفوف التجريبية.',
          isEn ? "Open the numbers" : "افتح الأرقام") +
        door("admin", "users",
          isEn ? "The registrations" : "التسجيلات",
          isEn ? "Everyone registered: what came in on this device, then the sample rows."
               : 'كل اللي سجلوا: اللي وصل من الجهاز ده، وبعده الصفوف التجريبية.',
          isEn ? "Open the registrations" : "افتح التسجيلات") +
        door("facility", "factory",
          isEn ? "The facility screen" : "شاشة المنشأة",
          isEn ? "Requests, candidates, days to hire and commitment alerts, from the sample rows."
               : "الطلبات، والمرشحين، وأيام التوظيف، وتنبيهات الالتزام، من الصفوف التجريبية.",
          isEn ? "Open the facility screen" : "افتح شاشة المنشأة") +
        door("trial-facility", "userCheck",
          isEn ? "Try it as a facility" : "جرّبها كمنشأة",
          isEn ? "The facility form prefilled, ending in matched candidates. Nothing is saved."
               : "فورم المنشأة مليان بيانات جاهزة، وآخره مرشحين مطابقين. مفيش حاجة بتتحفظ.",
          isEn ? "Start the facility trial" : "ابدأ تجربة المنشأة") +
      '</div>' +
      '<div class="demo-lock-row">' +
        '<button type="button" class="btn btn-outline btn-sm" data-action="demo-lock">' + (isEn ? "Lock" : "اقفل") + '</button>' +
        '<span class="muted-sm">' + (isEn
          ? "Locks the demo again for this tab."
          : 'بيقفل النسخة تاني في التاب ده.') + '</span>' +
      '</div>' +
    '</div>' +
  '</section>';
};

/* ---------------- field interviews, told as one short story ---------------- */
window.FA.fieldStory = function (isEn) {
  if (isEn) {
    return '<section class="section section-muted" id="field-story">' +
      '<div class="container container-narrow">' +
        '<div class="story-card" data-spot>' +
          '<span class="story-eyebrow">' + (isEn ? "From the field" : "من الميدان") + '</span>' +
          '<h2 class="story-title">' + (isEn ? "What we heard from owners of places in Sohag" : "اللي سمعناه من أصحاب أماكن في سوهاج") + '</h2>' +
          '<p class="story-lead">' + (isEn
            ? "The team sat with owners of restaurants, shops and a clinic in Sohag and asked one thing: how do you actually hire?"
            : 'الفريق قعد مع أصحاب أماكن في سوهاج — مطاعم ومحلات وعيادة — وسأل سؤال واحد: إنتو بتوظّفوا إزاي فعلاً؟') + '</p>' +
          '<p class="story-body">' + (isEn
            ? "The answer was the same everywhere: a name from a friend, or a post on Facebook. Nobody opens a job site. When someone leaves without warning, the search starts from zero, and an urgent vacancy usually takes a week or two to fill. And what keeps the owner up at night is not the first week — it is the person who stops coming, or keeps arriving late, and never says a word."
            : 'الإجابة كانت واحدة في كل مكان: اسم من صاحب أو بوست على فيسبوك. مفيش حد بيفتح موقع وظائف. ولما حد بيسيب الشغل من غير ما يقول، البحث بيرجع من الأول، والوظيفة المستعجلة بتاخد أسبوع أو اتنين لحد ما تتملا. واللي مخلّي صاحب المكان مش مرتاح مش أول أسبوع، ده اللي بيبطّل يجي أو بيتأخر كل يوم ومش بيقول حاجة.') + '</p>' +
          '<p class="story-note">' + (isEn
            ? "These are the team's own interviews with owners of places in Sohag, not factory data and not a statistic. The names stay out of it."
            : 'دي مقابلات الفريق نفسه مع أصحاب أماكن في سوهاج، مش بيانات منشآت ومش إحصائية. والأسماء مش منشورة.') + '</p>' +
        '</div>' +
      '</div>' +
    '</section>';
  }
  return '<section class="section section-muted" id="field-story">' +
    '<div class="container container-narrow">' +
      '<div class="story-card" data-spot>' +
        '<span class="story-eyebrow">من الميدان</span>' +
        '<h2 class="story-title">اللي سمعناه من أصحاب أماكن في سوهاج</h2>' +
        '<p class="story-lead">الفريق قعد مع أصحاب أماكن في سوهاج — مطاعم ومحلات وعيادة — وسأل سؤال واحد: إنتو بتوظّفوا إزاي فعلاً؟</p>' +
        '<p class="story-body">الإجابة كانت واحدة في كل مكان: اسم من صاحب أو بوست على فيسبوك. مفيش حد بيفتح موقع وظائف. ولما حد بيسيب الشغل من غير ما يقول، البحث بيرجع من الأول، والوظيفة المستعجلة بتاخد أسبوع أو اتنين لحد ما تتملا. واللي مخلّي صاحب المكان مش مرتاح مش أول أسبوع، ده اللي بيبطّل يجي أو بيتأخر كل يوم ومش بيقول حاجة.</p>' +
        '<p class="story-note">دي مقابلات الفريق نفسه مع أصحاب أماكن في سوهاج، مش بيانات منشآت ومش إحصائية. والأسماء مش منشورة.</p>' +
      '</div>' +
    '</div>' +
  '</section>';
};

/* ---------------- numbers page ---------------- */
window.FA.numbers = function (state) {
  var factories = {};
  (state.requests || []).forEach(function (r) {
    var key = r.factoryAr || r.factoryEn || r.id;
    factories[key] = 1;
  });
  var placements = state.placements || [];
  var days = [];
  placements.forEach(function (p) {
    var req = (state.requests || []).filter(function (r) { return r.id === p.requestId; })[0];
    if (!req || !req.createdAt || !p.startDate) return;
    var a = new Date(req.createdAt), b = new Date(p.startDate);
    var diff = Math.round((b - a) / 86400000);
    if (diff >= 0 && diff < 400) days.push(diff);
  });
  var avgDays = days.length ? Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length) : null;

  var byZone = {};
  (state.workers || []).forEach(function (w) { byZone[w.zoneId] = (byZone[w.zoneId] || 0) + 1; });
  var zoneRows = Object.keys(byZone).map(function (z) {
    return { label: window.FA.store.getZoneLabel(z), n: byZone[z] };
  }).sort(function (a, b) { return b.n - a.n; });
  var maxZone = zoneRows.length ? zoneRows[0].n : 1;

  return {
    workers: (state.workers || []).length,
    zones: zoneRows.length,
    jobs: (state.jobPosts || []).length,
    factories: Object.keys(factories).length,
    hires: placements.length,
    avgDays: avgDays,
    zoneRows: zoneRows,
    maxZone: maxZone
  };
};

window.FA.renderNumbersView = function () {
  var state = window.FA.demoSampleState();
  var isEn = state.lang === "en";
  var n = window.FA.numbers(state);

  var kpis = [
    { label: isEn ? "registered workers" : "موظف مسجّل", value: (state.workers || []).length, icon: "users" },
    { label: isEn ? "factories with a request" : "منشأة له طلب", value: n.factories, icon: "factory" },
    { label: isEn ? "completed hires" : "تعيين تم", value: n.hires, icon: "userCheck" },
    { label: isEn ? "average days to hire" : "متوسط أيام التوظيف", value: n.avgDays === null ? "—" : n.avgDays, icon: "clock" }
  ];

  return '<section class="section-sm">' +
    '<div class="container">' +
      '<div class="page-head">' +
        '<span class="section-eyebrow">' + (isEn ? "For factories" : "للمنشأة") + '</span>' +
        '<h1 class="page-title">' + (isEn ? "The platform in numbers" : "أرقام المنصة") + '</h1>' +
        '<p class="page-sub">' + (isEn
          ? "Everything below is counted from the sample data that ships inside this demo. It is an example of what the platform would report, not a measured result."
          : 'كل الأرقام اللي تحت محسوبة من البيانات التجريبية اللي جوه النسخة دي. دي أمثلة لشكل التقرير اللي المنصة هتعرضه، مش نتايج مقاسة.') + '</p>' +
      '</div>' +
      window.FA.demoNote(isEn, isEn
        ? "Sample data only: the workers, factories and hires below are examples built into the demo."
        : 'بيانات تجريبية بس: الموظفين والمنشآت والتعيينات اللي تحت أمثلة موجودة جوه النسخة.') +
      '<div class="kpi-cards">' +
        kpis.map(function (k) {
          return '<div class="kpi-card" data-spot>' +
            '<span class="kpi-icon">' + (window.FA.icons[k.icon] || window.FA.icons.chart) + '</span>' +
            '<strong class="kpi-num">' + k.value + '</strong>' +
            '<span class="kpi-label">' + k.label + '</span>' +
            '<span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span>' +
          '</div>';
        }).join("") +
      '</div>' +
      '<div class="grid-2" style="margin-top:22px;align-items:start;">' +
        '<div class="card">' +
          '<h2 class="card-title">' + (isEn ? "Workers by markaz (sample)" : "الموظفين حسب المركز (أمثلة)") + '</h2>' +
          '<ul class="bar-list">' +
            n.zoneRows.map(function (z) {
              return '<li><span class="bar-label">' + z.label + '</span>' +
                '<span class="bar-track"><span class="bar-fill" style="width:' + Math.max(6, Math.round(z.n / n.maxZone * 100)) + '%"></span></span>' +
                '<span class="bar-num">' + z.n + '</span></li>';
            }).join("") +
          '</ul>' +
        '</div>' +
        '<div class="card">' +
          '<h2 class="card-title">' + (isEn ? "How these numbers were counted" : "الأرقام دي اتحسبت إزاي") + '</h2>' +
          '<ul class="tick-list">' +
            '<li><span class="tick">' + window.FA.icons.check + '</span><span>' + (isEn ? "Workers: rows in the demo's worker list." : "الموظفين: عدد الصفوف في قائمة الموظفين التجريبية.") + '</span></li>' +
            '<li><span class="tick">' + window.FA.icons.check + '</span><span>' + (isEn ? "Factories: distinct factory names across the demo requests." : "المنشآت: أسماء المنشآت المختلفة في الطلبات التجريبية.") + '</span></li>' +
            '<li><span class="tick">' + window.FA.icons.check + '</span><span>' + (isEn ? "Hires: placements that exist in the demo." : "التعيينات: التعيينات الموجودة في النسخة التجريبية.") + '</span></li>' +
            '<li><span class="tick">' + window.FA.icons.check + '</span><span>' + (isEn ? "Average days: from the request date to the start date, over the demo placements only." : "متوسط الأيام: من تاريخ الطلب لتاريخ بدء العمل، على تعيينات النسخة بس.") + '</span></li>' +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="btn-row" style="margin-top:22px;">' +
        '<button type="button" class="btn btn-primary" data-nav="factory">' + (isEn ? "Open the factory portal" : "افتح بوابة المنشأة") + '</button>' +
        '<button type="button" class="btn btn-outline" data-nav="trust">' + (isEn ? "How the checks work" : "الثقة والتحقق") + '</button>' +
      '</div>' +
    '</div>' +
  '</section>';
};

/* ---------------- admin mock-up ----------------
   The sample rows ship inside the build. Anything a visitor registers is
   written to this device's localStorage, so the panel tells the two apart by
   id and lists what actually came in, in full, next to the examples.
   ------------------------------------------------------------------------- */

function adminEsc(v) {
  return String(v === undefined || v === null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

var SAMPLE_IDS = null;
function sampleIdSets() {
  if (SAMPLE_IDS) return SAMPLE_IDS;
  var sets = { workers: {}, requests: {}, jobPosts: {}, exchangeListings: {}, placements: {} };
  ((window.FA.data && window.FA.data.initialWorkers) || []).forEach(function (w) { sets.workers[w.id] = 1; });
  ((window.FA.data && window.FA.data.initialRequests) || []).forEach(function (r) { sets.requests[r.id] = 1; });
  ((window.FA.spec && window.FA.spec.jobPosts) || []).forEach(function (j) { sets.jobPosts[j.id] = 1; });
  ((window.FA.spec && window.FA.spec.exchangeListings) || []).forEach(function (l) { sets.exchangeListings[l.id] = 1; });
  try {
    (window.FA.follow.seedPlacements() || []).forEach(function (p) { sets.placements[p.id] = 1; });
  } catch (e) {}
  SAMPLE_IDS = sets;
  return sets;
}

function adminStatusLabel(status, isEn) {
  var map = {
    matching: ["مطابقة جارية", "Matching"],
    held: ["محجوب للمراجعة", "Held for review"],
    completed: ["تم", "Done"],
    sent: ["اتبعت", "Sent"],
    open: ["مفتوح", "Open"],
    answered: ["اترد عليه", "Answered"],
    enrolled: ["مسجل", "Enrolled"],
    certified: ["معتمد", "Certified"],
    pending: ["قيد الانتظار", "Pending"],
    review: ["مراجعة", "In review"],
    incomplete: ["ناقص", "Incomplete"],
    active: ["شغال", "Active"],
    replacing: ["استبدال", "Replacing"],
    suspended: ["موقوف", "Suspended"]
  };
  var hit = map[String(status || "")];
  if (hit) return isEn ? hit[1] : hit[0];
  return status ? adminEsc(status) : "—";
}

function regYes(v, isEn) {
  if (v === true) return isEn ? "Yes" : "أيوة";
  if (v === false) return isEn ? "No" : "لأ";
  return "—";
}

function regKindLabel(id, isEn) {
  var list = (window.FA.spec && window.FA.spec.supportCategories) || [];
  var hit = list.filter(function (c) { return c.id === id; })[0];
  return hit ? (isEn ? hit.en : hit.ar) : (id || "—");
}

function regWorkType(id, isEn) {
  var map = {
    factory: ["شغل في منشأة", "In a facility"],
    shop: ["شغل في محل أو مطعم", "Shop or restaurant"],
    daily: ["باليومية", "Day work"],
    student: ["طالب بدور على شغل جانبي", "Student, part time"],
    any: ["أي شغل", "Any work"]
  };
  var hit = map[String(id || "")];
  if (hit) return isEn ? hit[1] : hit[0];
  return id ? adminEsc(id) : "—";
}

/* Every kind the site accepts, read back from this device's saved state,
   with the whole record so the panel can show what the person actually wrote. */
window.FA.realRegistrations = function (state, isEn) {
  var sets = sampleIdSets();
  var S = window.FA.store;
  var rows = [];
  function zone(id) { return id ? S.getZoneLabel(id) : "—"; }
  function st(status) { return adminStatusLabel(status, isEn); }
  function push(row) { row.detail = (row.detail || []).map(function (kv) { return [kv[0], kv[1] === 0 ? "0" : (kv[1] === undefined || kv[1] === null || kv[1] === "" ? "—" : adminEsc(kv[1]))]; }); rows.push(row); }

  (state.workers || []).forEach(function (w) {
    if (sets.workers[w.id]) return;
    var age = S.ageFrom(w.birthDate);
    push({
      key: "worker:" + w.id,
      kindAr: "موظف", kindEn: "Worker",
      title: w.nameAr || w.nameEn || "—",
      sub: [S.getRoleLabel(w.roleId), w.phone].filter(Boolean).join(" · "),
      place: zone(w.zoneId),
      date: w.availabilityUpdatedAt || "",
      status: w.verified ? (isEn ? "Verified" : "موثّق") : (isEn ? "Not yet" : "لسه"),
      detail: [
        [isEn ? "Full name" : "الاسم الرباعي", w.nameAr],
        [isEn ? "National ID" : "الرقم القومي", w.nationalId],
        [isEn ? "Birth date (from the number)" : "تاريخ الميلاد (من الرقم)", w.birthDate],
        [isEn ? "Gender (from the number)" : "النوع (من الرقم)", w.gender === "female" ? (isEn ? "Female" : "أنثى") : (isEn ? "Male" : "ذكر")],
        [isEn ? "Age" : "السن", age === null ? "" : age],
        [isEn ? "Phone" : "الموبايل", w.phone],
        [isEn ? "Markaz" : "المركز", zone(w.zoneId)],
        [isEn ? "Village / nearest landmark" : "القرية أو أقرب علامة", w.city],
        [isEn ? "Address on the card" : "عنوان البطاقة", w.cardAddress],
        [isEn ? "Lives at the card address" : "ساكن في عنوان البطاقة", regYes(w.sameAsCard !== false, isEn)],
        [isEn ? "Trade" : "الصنعة", S.getRoleLabel(w.roleId)],
        [isEn ? "Experience" : "الخبرة", (function () {
          var yrs = (window.FA && typeof window.FA.totalExperienceYears === "function") ? window.FA.totalExperienceYears(w) : (Number(w.experienceYears) || 0);
          return yrs ? yrs + (isEn ? " years" : " سنة") : (isEn ? "First job" : "أول شغل");
        })()],
        [isEn ? "Skills" : "المهارات", (w.skillsAr || []).join("، ")],
        [isEn ? "Last workplace" : "آخر مكان عمل", w.prevWorkPlaces],
        [isEn ? "Experience entries" : "تجارب الشغل", (Array.isArray(w.experiences) ? w.experiences : []).map(function (x) {
          var bits = [];
          if (x.place) bits.push(x.place);
          if (x.roleId && S.getRoleLabel) bits.push(S.getRoleLabel(x.roleId));
          var dur = (window.FA && window.FA.expYearsLabel) ? window.FA.expYearsLabel(x.years, x.months, isEn) : "";
          if (dur) bits.push(dur);
          return bits.join(" — ");
        }).filter(Boolean).join(" / ")],
        [isEn ? "Expected monthly pay" : "الراتب المتوقع", w.expectedSalary ? w.expectedSalary + (isEn ? " EGP" : " جنيه") : ""],
        [isEn ? "Availability" : "الجاهزية", S.getAvailabilityLabel(w.availability)],
        [isEn ? "Kind of work wanted" : "نوع الشغل المطلوب", regWorkType(w.workType, isEn)],
        [isEn ? "Study time" : "وقت الدراسة", w.studyTime === "evening" ? (isEn ? "Evening" : "مسائي") : (w.studyTime === "morning" ? (isEn ? "Morning" : "صباحي") : "")],
        [isEn ? "Days per week" : "أيام في الأسبوع", w.daysPerWeek || ""],
        [isEn ? "Distance to the industrial zone" : "المسافة للمنطقة الصناعية", w.distanceKm ? w.distanceKm + (isEn ? " km" : " كم") : ""],
        [isEn ? "Phone confirmed" : "الموبايل متأكد", regYes(!!w.phoneVerified, isEn)],
        [isEn ? "Skill test" : "اختبار المهارة", regYes(!!w.skillTestPassed, isEn)],
        [isEn ? "Registered on" : "تاريخ التسجيل", w.availabilityUpdatedAt]
      ],
      photos: [
        w.idFront ? { label: isEn ? "Card front" : "وش البطاقة", src: w.idFront } : null,
        w.idBack ? { label: isEn ? "Card back" : "ظهر البطاقة", src: w.idBack } : null,
        w.selfie ? { label: isEn ? "Personal photo" : "الصورة الشخصية", src: w.selfie } : null
      ].filter(Boolean)
    });
  });

  var p = state.factoryProfile || {};
  var facilityReal = !!(p.registryNo || p.registryFile || p.taxFile || p.officerName || p.officerPhone ||
    p.officerEmail || p.address || (p.photos || []).length || p.subscribed || p.confirmedByPhone ||
    p.gpsCaptured || p.activityAr);
  if (facilityReal) {
    var myRequests = (state.requests || []).filter(function (r) { return !sets.requests[r.id]; });
    var reqLines = myRequests.length
      ? myRequests.map(function (r) {
          return (r.titleAr || "—") + " — " + (r.neededCount || 1) + (isEn ? " needed" : " مطلوب") + " · " + st(r.status);
        }).join(" / ")
      : (isEn ? "None published yet" : "لسه مفيش طلب منشور");
    push({
      key: "facility:1",
      kindAr: "منشأة", kindEn: "Facility",
      title: p.nameAr || "—",
      sub: [p.activityAr, p.officerName, p.officerPhone].filter(Boolean).join(" · "),
      place: zone(p.zoneId),
      date: "",
      status: p.subscribed ? (isEn ? "Package active" : "الباقة مفعلة") : (isEn ? "File open" : "ملف مفتوح"),
      detail: [
        [isEn ? "Trade name" : "الاسم التجاري", p.nameAr],
        [isEn ? "Activity" : "النشاط", p.activityAr],
        [isEn ? "Facility type" : "نوع المنشأة", (window.FA.facilityTypeLabel ? window.FA.facilityTypeLabel(p.facilityType, isEn) : "") + (p.facilityType === "other" && p.facilityTypeOther ? " — " + p.facilityTypeOther : "")],
        [isEn ? "Current workers" : "عدد الموظفين الحالي", p.currentWorkers],
        [isEn ? "Markaz" : "المركز", zone(p.zoneId)],
        [isEn ? "Full address" : "العنوان بالكامل", p.address],
        [isEn ? "Map pin" : "الدبوس على الخريطة", p.gpsCaptured ? (p.gpsLat + ", " + p.gpsLng) : ""],
        [isEn ? "Commercial register no." : "رقم السجل التجاري", p.registryNo],
        [isEn ? "Register expiry" : "انتهاء السجل", p.registryExpiry],
        [isEn ? "Tax card expiry" : "انتهاء البطاقة الضريبية", p.taxExpiry],
        [isEn ? "Register matched" : "السجل مطابق", regYes(!!p.registryChecked, isEn)],
        [isEn ? "Officer" : "المسؤول", [p.officerName, p.officerTitle].filter(Boolean).join(" — ")],
        [isEn ? "Officer mobile" : "جوال المسؤول", p.officerPhone],
        [isEn ? "Official email" : "البريد الرسمي", p.officerEmail],
        [isEn ? "Officer mobile confirmed" : "جوال المسؤول متأكد", regYes(!!p.officerVerified, isEn)],
        [isEn ? "Ad package" : "باقة الإعلان", regYes(!!p.subscribed, isEn)],
        [isEn ? "Confirmed by phone" : "اتأكد هاتفياً", regYes(!!p.confirmedByPhone, isEn)],
        [isEn ? "Hiring requests" : "طلبات التوظيف", reqLines]
      ],
      photos: [
        p.logo ? { label: isEn ? "Logo" : "الشعار", src: p.logo } : null,
        p.registryFile ? { label: isEn ? "Register file" : "ملف السجل", src: p.registryFile } : null,
        p.taxFile ? { label: isEn ? "Tax card file" : "ملف البطاقة الضريبية", src: p.taxFile } : null
      ].concat((p.photos || []).slice(0, 4).map(function (src, i) {
        return { label: (isEn ? "Plant photo " : "صورة المنشأة ") + (i + 1), src: src };
      })).filter(Boolean)
    });
  }

  (state.requests || []).forEach(function (r) {
    if (sets.requests[r.id]) return;
    push({
      key: "request:" + r.id,
      kindAr: "طلب توظيف", kindEn: "Hiring request",
      title: r.titleAr || "—",
      sub: [(r.neededCount || 1) + (isEn ? " needed" : " مطلوب"), p.nameAr].filter(Boolean).join(" · "),
      place: zone(r.zoneId),
      date: r.createdAt || "",
      status: st(r.status),
      detail: [
        [isEn ? "Request" : "الطلب", r.titleAr],
        [isEn ? "Facility" : "المنشأة", p.nameAr],
        [isEn ? "Trade" : "الصنعة", S.getRoleLabel(r.roleId)],
        [isEn ? "Workers needed" : "عدد المطلوب", r.neededCount],
        [isEn ? "Markaz" : "المركز", zone(r.zoneId)],
        [isEn ? "Shift" : "الوردية", S.getShiftLabel(r.shiftId)],
        [isEn ? "Salary" : "الراتب", r.salary ? r.salary + (r.salaryType === "daily" ? (isEn ? " / day" : " / يوم") : (isEn ? " / month" : " / شهر")) : ""],
        [isEn ? "Hours" : "الساعات", r.hours],
        [isEn ? "Transport" : "المواصلات", regYes(!!r.transport, isEn)],
        [isEn ? "Insurance" : "التأمين", regYes(!!r.insurance, isEn)],
        [isEn ? "Experience wanted" : "الخبرة المطلوبة", r.experienceId ? S.getRoleLabel(r.experienceId) : ""],
        [isEn ? "Start date" : "تاريخ البدء", r.startDate],
        [isEn ? "Interview address" : "مكان المقابلة", r.interviewAddress],
        [isEn ? "Receiver" : "المستلم", r.receiver],
        [isEn ? "Skills" : "المهارات", r.skills],
        [isEn ? "Notes" : "ملاحظات", r.notesAr],
        [isEn ? "Created" : "تاريخ الإنشاء", r.createdAt]
      ]
    });
  });

  (state.jobPosts || []).forEach(function (j) {
    if (sets.jobPosts[j.id]) return;
    push({
      key: "jobPost:" + j.id,
      kindAr: "إعلان وظيفة", kindEn: "Job post",
      title: [j.factoryAr, S.getRoleLabel(j.roleId)].filter(Boolean).join(" — "),
      sub: (j.count || 1) + (isEn ? " needed" : " مطلوب"),
      place: zone(j.zoneId),
      date: j.postedAt || "",
      status: isEn ? "Published" : "منشور",
      detail: [
        [isEn ? "Facility" : "المنشأة", j.factoryAr],
        [isEn ? "Trade" : "الصنعة", S.getRoleLabel(j.roleId)],
        [isEn ? "Workers needed" : "عدد المطلوب", j.count],
        [isEn ? "Salary" : "الراتب", j.salary],
        [isEn ? "Shift" : "الوردية", S.getShiftLabel(j.shiftId)],
        [isEn ? "Hours" : "الساعات", j.hours],
        [isEn ? "Transport" : "المواصلات", regYes(!!j.transport, isEn)],
        [isEn ? "Markaz" : "المركز", zone(j.zoneId)],
        [isEn ? "Posted" : "تاريخ النشر", j.postedAt]
      ]
    });
  });

  (state.applications || []).forEach(function (a, i) {
    push({
      key: "application:" + i,
      kindAr: "تقديم على وظيفة", kindEn: "Job application",
      title: a.jobTitleAr || "—",
      sub: "",
      place: "—",
      date: a.createdAt || "",
      status: st(a.status),
      detail: [
        [isEn ? "Job" : "الوظيفة", a.jobTitleAr],
        [isEn ? "Match score" : "نسبة المطابقة", a.score === undefined ? "" : a.score + "%"],
        [isEn ? "Status" : "الحالة", st(a.status)],
        [isEn ? "Sent" : "تاريخ التقديم", a.createdAt]
      ]
    });
  });

  (state.tickets || []).forEach(function (t) {
    push({
      key: "ticket:" + t.id,
      kindAr: "رسالة دعم", kindEn: "Support message",
      title: t.subject || t.category || "—",
      sub: [t.name, t.phone].filter(Boolean).join(" · "),
      place: "—",
      date: t.createdAt || "",
      status: st(t.status),
      detail: [
        [isEn ? "Ticket" : "رقم التذكرة", t.id],
        [isEn ? "Name" : "الاسم", t.name],
        [isEn ? "Mobile" : "الموبايل", t.phone],
        [isEn ? "Category" : "نوع المشكلة", regKindLabel(t.category, isEn)],
        [isEn ? "Subject" : "الموضوع", t.subject],
        [isEn ? "Details" : "التفاصيل", t.body],
        [isEn ? "Created" : "تاريخ الإنشاء", t.createdAt]
      ]
    });
  });

  (state.enrollments || []).forEach(function (e) {
    push({
      key: "enrollment:" + e.programId,
      kindAr: "تسجيل في تدريب", kindEn: "Training enrollment",
      title: e.titleAr || "—",
      sub: e.certificateCode || "",
      place: "—",
      date: e.enrolledAt || "",
      status: st(e.status),
      detail: [
        [isEn ? "Program" : "البرنامج", e.titleAr],
        [isEn ? "Status" : "الحالة", st(e.status)],
        [isEn ? "Certificate code" : "كود الشهادة", e.certificateCode],
        [isEn ? "Enrolled" : "تاريخ التسجيل", e.enrolledAt]
      ]
    });
  });

  (state.exchangeRequests || []).forEach(function (r) {
    push({
      key: "exchangeRequest:" + r.id,
      kindAr: "طلب تبادل عمالة", kindEn: "Labour exchange request",
      title: r.factoryName || "—",
      sub: [(r.needed || 1) + (isEn ? " workers" : " عامل"), r.contact].filter(Boolean).join(" · "),
      place: "—",
      date: r.createdAt || "",
      status: st(r.status),
      detail: [
        [isEn ? "Request" : "الطلب", r.id],
        [isEn ? "Facility" : "المنشأة", r.factoryName],
        [isEn ? "Contact" : "التواصل", r.contact],
        [isEn ? "Workers needed" : "عدد العمال", r.needed],
        [isEn ? "Note" : "ملاحظة", r.note],
        [isEn ? "Status" : "الحالة", st(r.status)],
        [isEn ? "Created" : "تاريخ الإنشاء", r.createdAt]
      ]
    });
  });

  (state.exchangeListings || []).forEach(function (l) {
    if (sets.exchangeListings[l.id]) return;
    push({
      key: "exchangeListing:" + l.id,
      kindAr: "عرض عمالة فائضة", kindEn: "Surplus listing",
      title: l.factoryAr || "—",
      sub: (l.surplus || 1) + (isEn ? " workers" : " عامل"),
      place: zone(l.zoneId),
      date: "",
      status: isEn ? "Published" : "منشور",
      detail: [
        [isEn ? "Facility" : "المنشأة", l.factoryAr],
        [isEn ? "Markaz" : "المركز", zone(l.zoneId)],
        [isEn ? "Trade" : "الصنعة", S.getRoleLabel(l.roleId)],
        [isEn ? "Surplus" : "عدد الفائض", l.surplus],
        [isEn ? "Period" : "المدة", l.arPeriod],
        [isEn ? "Note" : "ملاحظة", l.arNote]
      ]
    });
  });

  (state.startupApplications || []).forEach(function (s) {
    push({
      key: "startup:" + s.id,
      kindAr: "طلب مشروع", kindEn: "Startup application",
      title: s.name || "—",
      sub: [s.owner, s.scope].filter(Boolean).join(" · "),
      place: zone(s.zoneId),
      date: s.createdAt || "",
      status: st(s.status),
      detail: [
        [isEn ? "Project" : "المشروع", s.name],
        [isEn ? "Owner" : "صاحب المشروع", s.owner],
        [isEn ? "Markaz" : "المركز", zone(s.zoneId)],
        [isEn ? "Scope" : "النشاط", s.scope],
        [isEn ? "ID proof" : "إثبات الهوية", regYes(!!s.idProof, isEn)],
        [isEn ? "Location proof" : "إثبات المكان", regYes(!!s.locationProof, isEn)],
        [isEn ? "Status" : "الحالة", st(s.status)],
        [isEn ? "Created" : "تاريخ الإنشاء", s.createdAt]
      ]
    });
  });

  (state.placements || []).forEach(function (pl) {
    if (sets.placements[pl.id]) return;
    var w = (state.workers || []).filter(function (x) { return x.id === pl.workerId; })[0];
    push({
      key: "placement:" + pl.id,
      kindAr: "تعيين جديد", kindEn: "New hire",
      title: w ? w.nameAr : pl.workerId,
      sub: [pl.requestId, pl.roleId ? S.getRoleLabel(pl.roleId) : ""].filter(Boolean).join(" · "),
      place: zone(pl.zoneId),
      date: pl.startDate || "",
      status: st(pl.status),
      detail: [
        [isEn ? "Worker" : "الموظف", w ? w.nameAr : pl.workerId],
        [isEn ? "Request" : "الطلب", pl.requestId],
        [isEn ? "Trade" : "الصنعة", pl.roleId ? S.getRoleLabel(pl.roleId) : ""],
        [isEn ? "Markaz" : "المركز", zone(pl.zoneId)],
        [isEn ? "Start date" : "تاريخ البدء", pl.startDate],
        [isEn ? "Status" : "الحالة", st(pl.status)]
      ]
    });
  });

  rows.sort(function (a, b) {
    if (a.date && b.date) return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    if (a.date) return -1;
    if (b.date) return 1;
    return 0;
  });
  return rows;
};

/* ---------------- one row of the real block: closed it is a summary,
   opened it shows every field the person filled in ---------------- */
function regDetailHtml(row, isEn) {
  var rows = (row.detail || []).map(function (kv) {
    return '<div style="display:flex;gap:10px;padding:6px 0;border-bottom:1px dashed var(--border-color);">' +
      '<span style="flex:0 0 42%;color:var(--text-secondary);font-size:.8rem;line-height:1.5;">' + kv[0] + '</span>' +
      '<span style="flex:1;font-weight:600;font-size:.85rem;line-height:1.5;word-break:break-word;">' + kv[1] + '</span>' +
    '</div>';
  }).join("");
  var photos = (row.photos || []).map(function (ph) {
    return '<figure style="margin:0;text-align:center;">' +
      '<img src="' + ph.src + '" alt="" style="width:96px;height:72px;object-fit:cover;border-radius:10px;border:1px solid var(--border-color);background:var(--white);" />' +
      '<figcaption class="muted-sm" style="font-size:.7rem;">' + ph.label + '</figcaption>' +
    '</figure>';
  }).join("");
  return '<div style="padding:4px 14px 14px;">' +
    rows +
    (photos ? '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">' + photos + '</div>' : '') +
    '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">' +
      ((String(row.key).indexOf("worker:") === 0 || String(row.key).indexOf("facility:") === 0)
        ? '<button type="button" class="btn btn-sm btn-primary" data-admin-record="' + adminEsc(row.key) + '">' +
            (isEn ? "Full status" : "الحالة الكاملة") + '</button>'
        : '') +
      '<button type="button" class="btn btn-sm btn-outline" data-action="reg-delete" data-reg-key="' + adminEsc(row.key) + '" style="color:#b91c1c;border-color:#fca5a5;">' +
        (isEn ? "Delete this registration" : "امسح التسجيل ده") +
      '</button>' +
    '</div>' +
  '</div>';
}

function regRowHtml(row, isEn) {
  var meta = [isEn ? row.kindEn : row.kindAr, row.place && row.place !== "—" ? row.place : "", row.date]
    .filter(Boolean).join(" · ");
  return '<details style="border:1px solid var(--border-color);border-radius:14px;background:var(--slate-50);margin:0 0 10px;">' +
    '<summary style="cursor:pointer;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '<div style="flex:1;min-width:180px;">' +
        '<strong style="display:block;">' + adminEsc(row.title) + '</strong>' +
        '<span class="muted-sm">' + adminEsc(meta) + (row.sub ? ' — ' + adminEsc(row.sub) : '') + '</span>' +
      '</div>' +
      '<div class="row-actions">' +
        '<span class="badge badge-emerald">' + (isEn ? "Real" : "حقيقي") + '</span>' +
        '<span class="badge badge-navy">' + adminEsc(row.status) + '</span>' +
        '<span class="badge badge-teal">' + (isEn ? "Details" : "التفاصيل") + '</span>' +
      '</div>' +
    '</summary>' +
    regDetailHtml(row, isEn) +
  '</details>';
}

/* the panel itself: first on the page are the real registrations, then the samples */
function adminPanelBody(state, isEn, isDemo) {
  /* a worker's or a facility's file, opened from one of the rows below */
  if (window.FA.adminRecordKey && window.FA.adminRecordKey() && window.FA.adminRecordHtml) {
    return window.FA.adminRecordHtml(state, isEn);
  }
  var real = window.FA.realRegistrations(state, isEn);
  var sets = sampleIdSets();
  var workers = (state.workers || []).slice(0, 20);
  var factories = (window.FA.adminFacilities ? window.FA.adminFacilities(state) : []).map(function (f) {
    return {
      name: f.name,
      key: f.key,
      zone: window.FA.store.getZoneLabel(f.zoneId),
      id: f.requests.map(function (r) { return r.id; }).join(" · "),
      real: f.requests.some(function (r) { return !sets.requests[r.id]; })
    };
  });
  var samplePlacements = (state.placements || []).filter(function (pl) { return sets.placements[pl.id]; }).length;

  var clearBar = real.length
    ? (regsConfirm
        ? '<div class="alert" style="margin-top:12px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:12px 14px;">' +
            '<strong style="display:block;margin-bottom:4px;">' + (isEn ? "Delete every real registration on this device?" : "نمسح كل التسجيلات الحقيقية من الجهاز ده؟") + '</strong>' +
            '<span class="muted-sm">' + (isEn ? "This cannot be undone. The sample rows stay." : "مش هينفع نرجّعها. الصفوف التجريبية هتفضل زي ما هي.") + '</span>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">' +
              '<button type="button" class="btn btn-sm" data-action="regs-clear-confirm" style="background:#b91c1c;color:#fff;border-color:#b91c1c;">' + (isEn ? "Yes, delete all" : "أيوة، امسح الكل") + '</button>' +
              '<button type="button" class="btn btn-sm btn-outline" data-action="regs-clear-cancel">' + (isEn ? "Cancel" : "إلغاء") + '</button>' +
            '</div>' +
          '</div>'
        : '<button type="button" class="btn btn-sm btn-outline" data-action="regs-clear" style="color:#b91c1c;border-color:#fca5a5;">' + (isEn ? "Delete all registrations" : "امسح كل التسجيلات") + '</button>')
    : "";

  var realBlock =
    '<div class="card" style="margin-top:18px;" data-spot>' +
      '<div class="split-head">' +
        '<div>' +
          '<h2 class="card-title">' + (isEn ? "Real registrations from this device" : "تسجيلات حقيقية من الجهاز ده") + '</h2>' +
          '<p class="muted-sm">' + (isEn
            ? "Everything anyone registers here lands in this list. Open a row to see every field they filled in."
            : 'أي حد يسجل من الجهاز ده بيوصل في الليستة دي. افتح أي صف تشوف كل البيانات اللي كتبها.') + '</p>' +
        '</div>' +
        '<div class="row-actions" style="flex-wrap:wrap;">' +
          '<span class="badge badge-emerald">' + real.length + (isEn ? " real" : " حقيقي") + '</span>' +
          clearBar +
        '</div>' +
      '</div>' +
      (real.length
        ? '<div style="margin-top:12px;">' + real.map(function (r) { return regRowHtml(r, isEn); }).join("") + '</div>'
        : '<p class="muted-sm" style="margin-top:12px;">' + (isEn
            ? "Nothing real has come in on this device yet. Register as a worker or a facility and it appears here straight away."
            : 'لسه مفيش أي تسجيل حقيقي على الجهاز ده. سجّل كموظف أو كمنشأة وهتلاقيه هنا على طول.') + '</p>') +
      '<p class="muted-sm" style="margin-top:10px;">' + (isEn
        ? "These rows are saved in this device's storage only, so a registration made on another phone does not show here."
        : 'الصفوف دي محفوظة على الجهاز ده بس، فالتسجيل اللي يتعمل من موبايل تاني مش هيظهر هنا.') + '</p>' +
    '</div>';

  return '<section class="section-sm">' +
    '<div class="container">' +
      '<div class="split-head">' +
        '<div>' +
          '<span class="section-eyebrow">' + (isEn ? "Admin" : "الإدارة") + '</span>' +
          '<h1 class="page-title">' + (isEn ? "Everyone registered" : "كل اللي سجلوا") + '</h1>' +
          '<p class="page-sub">' + (isEn
            ? "What actually came in on this device, then the demo's sample rows."
            : 'اللي وصل فعلاً من الجهاز ده، وتحته الصفوف التجريبية بتاعة النسخة.') + '</p>' +
        '</div>' +
        (isDemo
          ? '<button type="button" class="btn btn-outline btn-sm" data-action="demo-doors">' + (isEn ? "The other demo screens" : "شاشات العرض التانية") + '</button>'
          : '<button type="button" class="btn btn-outline btn-sm" data-action="admin-lock">' + (isEn ? "Close" : "اقفل") + '</button>') +
      '</div>' +
      window.FA.demoNote(isEn, isEn
        ? "Rows tagged Real are registrations saved on this device. Rows tagged Example ship inside the demo. Nothing here can approve or change anyone; the only thing that deletes is the button you press."
        : 'الصفوف اللي عليها شارة «حقيقي» دي تسجيلات محفوظة على الجهاز ده. واللي عليها «مثال» دي بيانات جوه النسخة. مفيش هنا أي موافقة أو تعديل لأي حد، والحاجة الوحيدة اللي بتمسح هي الزرار اللي بتدوس عليه.') +

      realBlock +

      '<div class="kpi-cards" style="margin-top:18px;">' +
        '<div class="kpi-card"><strong class="kpi-num">' + real.length + '</strong><span class="kpi-label">' + (isEn ? "real registrations" : "تسجيل حقيقي") + '</span><span class="kpi-tag">' + (isEn ? "real" : "حقيقي") + '</span></div>' +
        '<div class="kpi-card"><strong class="kpi-num">' + workers.length + '</strong><span class="kpi-label">' + (isEn ? "workers" : "موظف") + '</span><span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span></div>' +
        '<div class="kpi-card"><strong class="kpi-num">' + factories.length + '</strong><span class="kpi-label">' + (isEn ? "factories" : "منشأة") + '</span><span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span></div>' +
        '<div class="kpi-card"><strong class="kpi-num">' + samplePlacements + '</strong><span class="kpi-label">' + (isEn ? "placements" : "تعيين") + '</span><span class="kpi-tag">' + (isEn ? "example" : "مثال") + '</span></div>' +
      '</div>' +

      '<h2 class="card-title" style="margin-top:26px;">' + (isEn ? "Workers" : "الموظفين") + '</h2>' +
      '<div class="table-wrap"><table class="compare-table admin-table">' +
        '<thead><tr><th>' + (isEn ? "Name" : "الاسم") + '</th><th>' + (isEn ? "Trade" : "الصنعة") + '</th><th>' + (isEn ? "Markaz" : "المركز") + '</th></tr></thead><tbody>' +
        workers.map(function (w) {
          var isReal = !sets.workers[w.id];
          var badge = isReal
            ? '<span class="badge badge-emerald">' + (isEn ? "Real" : "حقيقي") + (w.verified ? (isEn ? " · verified" : " · موثّق") : "") + '</span>'
            : '<span class="badge badge-navy">' + (isEn ? "Example" : "مثال") + '</span>';
          return '<tr data-admin-record="worker:' + adminEsc(w.id) + '"><td>' + adminEsc(w.nameAr) + badge +
            '<span class="badge badge-teal">' + (isEn ? "Status" : "الحالة") + '</span></td><td>' +
            adminEsc(window.FA.store.getRoleLabel(w.roleId)) + '</td><td>' +
            adminEsc(window.FA.store.getZoneLabel(w.zoneId)) + '</td></tr>';
        }).join("") +
      '</tbody></table></div>' +
      '<h2 class="card-title" style="margin-top:24px;">' + (isEn ? "Factories" : "المنشآت") + '</h2>' +
      '<div class="table-wrap"><table class="compare-table admin-table">' +
        '<thead><tr><th>' + (isEn ? "Factory" : "المنشأة") + '</th><th>' + (isEn ? "Area" : "المنطقة") + '</th><th>' + (isEn ? "Request" : "الطلب") + '</th></tr></thead><tbody>' +
        factories.map(function (f) {
          return '<tr data-admin-record="' + adminEsc(f.key) + '"><td>' + adminEsc(f.name) +
            (f.real ? '<span class="badge badge-emerald">' + (isEn ? "Real" : "حقيقي") + '</span>' : '<span class="badge badge-navy">' + (isEn ? "Example" : "مثال") + '</span>') +
            '<span class="badge badge-teal">' + (isEn ? "Status" : "الحالة") + '</span></td><td>' + adminEsc(f.zone) + '</td><td class="ltr-input">' + adminEsc(f.id) + '</td></tr>';
        }).join("") +
      '</tbody></table></div>' +
    '</div>' +
  '</section>';
}

window.FA.renderAdminView = function () {
  var state = window.FA.demoSampleState();
  var isEn = state.lang === "en";

  if (!state.adminOpen) {
    return '<section class="section-sm">' +
      '<div class="container container-narrow">' +
        '<div class="page-head">' +
          '<span class="section-eyebrow">' + (isEn ? "Admin" : "الإدارة") + '</span>' +
          '<h1 class="page-title">' + (isEn ? "The admin view" : "لوحة الإدارة") + '</h1>' +
          '<p class="page-sub">' + (isEn
            ? "Everyone registered, behind a code: the real registrations made on this device, and the demo's sample rows under them."
            : 'كل اللي سجلوا، ورا كود: التسجيلات الحقيقية اللي اتعملت من الجهاز ده، وتحتها الصفوف التجريبية.') + '</p>' +
        '</div>' +
        window.FA.demoNote(isEn, isEn
          ? "View only for the sample rows: nothing behind the code can approve or change anyone."
          : 'شاشة عرض للصفوف التجريبية: مفيش أي حاجة ورا الكود بتوافق أو بتعدّل حد.') +
        '<form id="admin-gate" class="card" style="max-width:420px;margin-top:18px;">' +
          '<label class="form-label" for="admin-code">' + (isEn ? "Access code" : "كود الدخول") + '</label>' +
          '<input class="form-control ltr-input" id="admin-code" name="code" inputmode="numeric" autocomplete="off" placeholder="••••" />' +
          '<span class="form-hint">' + (isEn ? "Demo code: 2026" : "كود العرض التجريبي: 2026") + '</span>' +
          '<button type="submit" class="btn btn-primary btn-block" style="margin-top:12px;">' + (isEn ? "Open the view" : "افتح الشاشة") + '</button>' +
        '</form>' +
      '</div>' +
    '</section>';
  }

  return adminPanelBody(state, isEn, false);
};

/* ---------------- demo panel controls: delete one, delete all ---------------- */
var regsConfirm = false;

window.FA.showDemoDoors = function (v) { demoDoorsOpen = !!v; regPanelRefresh(); };

function regPanelRefresh() {
  window.FA.store.save();
  window.FA.store.setView(window.FA.store.getState().view);
}

function clearFacilityRecord(p) {
  ["registryNo", "registryFile", "taxFile", "registryExpiry", "taxExpiry", "activityAr", "address",
   "officerName", "officerTitle", "officerPhone", "officerEmail", "officerOtp", "officerVerifiedAt",
   "authorizationLetter", "logo"].forEach(function (k) { p[k] = ""; });
  p.photos = [];
  p.subscribed = false;
  p.confirmedByPhone = false;
  p.gpsCaptured = false;
  p.gpsLat = null;
  p.gpsLng = null;
  p.registryChecked = false;
  p.officerOtpSent = false;
  p.officerVerified = false;
  p.verification = {};
}

window.FA.deleteRegistration = function (key) {
  if (!key) return false;
  var st = window.FA.store.getState();
  var parts = String(key).split(":");
  var kind = parts[0];
  var ref = parts.slice(1).join(":");
  var hit = false;
  if (kind === "worker") {
    var n = st.workers.length;
    st.workers = st.workers.filter(function (w) { return w.id !== ref; });
    hit = st.workers.length !== n;
    if (hit && st.activeWorkerId === ref) st.activeWorkerId = (st.workers[0] || {}).id || "";
    if (hit && st.workerOnboarding && st.workerOnboarding.submittedWorkerId === ref) st.workerOnboarding.submittedWorkerId = null;
  } else if (kind === "request") {
    st.requests = st.requests.filter(function (r) { return r.id !== ref; }); hit = true;
  } else if (kind === "jobPost") {
    st.jobPosts = st.jobPosts.filter(function (j) { return j.id !== ref; }); hit = true;
  } else if (kind === "application") {
    var i = Number(ref);
    if (!isNaN(i) && st.applications[i]) { st.applications.splice(i, 1); hit = true; }
  } else if (kind === "ticket") {
    st.tickets = st.tickets.filter(function (t) { return t.id !== ref; }); hit = true;
  } else if (kind === "enrollment") {
    st.enrollments = st.enrollments.filter(function (e) { return e.programId !== ref; }); hit = true;
  } else if (kind === "exchangeRequest") {
    st.exchangeRequests = st.exchangeRequests.filter(function (r) { return r.id !== ref; }); hit = true;
  } else if (kind === "exchangeListing") {
    st.exchangeListings = st.exchangeListings.filter(function (l) { return l.id !== ref; }); hit = true;
  } else if (kind === "startup") {
    st.startupApplications = st.startupApplications.filter(function (s) { return s.id !== ref; }); hit = true;
  } else if (kind === "placement") {
    st.placements = st.placements.filter(function (pl) { return pl.id !== ref; }); hit = true;
  } else if (kind === "facility") {
    clearFacilityRecord(st.factoryProfile || {});
    hit = true;
  }
  if (hit) regPanelRefresh();
  return hit;
};

window.FA.deleteAllRegistrations = function () {
  var st = window.FA.store.getState();
  var sets = sampleIdSets();
  st.workers = st.workers.filter(function (w) { return sets.workers[w.id]; });
  st.requests = st.requests.filter(function (r) { return sets.requests[r.id]; });
  st.jobPosts = st.jobPosts.filter(function (j) { return sets.jobPosts[j.id]; });
  st.exchangeListings = st.exchangeListings.filter(function (l) { return sets.exchangeListings[l.id]; });
  st.placements = st.placements.filter(function (p) { return sets.placements[p.id]; });
  st.applications = [];
  st.tickets = [];
  st.enrollments = [];
  st.exchangeRequests = [];
  st.startupApplications = [];
  clearFacilityRecord(st.factoryProfile || {});
  if (st.workerOnboarding) st.workerOnboarding.submittedWorkerId = null;
  st.activeWorkerId = (st.workers[0] || {}).id || "";
  regsConfirm = false;
  regPanelRefresh();
  return true;
};

document.addEventListener("click", function (e) {
  var el = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
  if (!el) return;
  var action = el.getAttribute("data-action");
  if (action === "reg-delete") {
    e.preventDefault(); e.stopPropagation();
    window.FA.deleteRegistration(el.getAttribute("data-reg-key"));
  } else if (action === "regs-clear") {
    e.preventDefault(); e.stopPropagation();
    regsConfirm = true; regPanelRefresh();
  } else if (action === "regs-clear-cancel") {
    e.preventDefault(); e.stopPropagation();
    regsConfirm = false; regPanelRefresh();
  } else if (action === "regs-clear-confirm") {
    e.preventDefault(); e.stopPropagation();
    regsConfirm = false; window.FA.deleteAllRegistrations();
  } else if (action === "demo-doors") {
    e.preventDefault(); e.stopPropagation();
    window.FA.showDemoDoors(true);
  }
}, true);

/* ---------------- the public problem page: both sides report, we act ---------------- */
window.FA.renderProblemView = function () {
  var state = window.FA.store.getState();
  var isEn = state.lang === "en";
  var fu = window.FA.follow;
  var icons = window.FA.icons;

  function list(items) {
    return '<ul class="tick-list">' + items.map(function (t) {
      return '<li><span class="tick">' + icons.check + '</span><span>' + t + '</span></li>';
    }).join("") + '</ul>';
  }

  var factoryReasons = fu.reasonsFor("factory").map(function (r) { return isEn ? r.en : r.ar; });
  var workerReasons = fu.reasonsFor("worker").map(function (r) { return isEn ? r.en : r.ar; });
  var actions = fu.actions.map(function (a) { return isEn ? a.en : a.ar; });

  return '<section class="section-sm">' +
    '<div class="container container-narrow">' +
      '<div class="page-head">' +
        '<span class="section-eyebrow">' + (isEn ? "Problem report" : "بلاغ") + '</span>' +
        '<h1 class="page-title">' + (isEn ? "A problem between an establishment and an employee" : "مشكلة بين منشأة وموظف") + '</h1>' +
        '<p class="page-sub">' + (isEn
          ? "Both sides report here, and the platform acts on the report."
          : 'الطرفين بيبلّغوا هنا، والمنصة بتتحرك على البلاغ.') + '</p>' +
      '</div>' +
      window.FA.demoNote(isEn, isEn
        ? "Demo: the reports and placements below are sample rows inside this build."
        : 'تجريبي: البلاغات والتعيينات اللي تحت صفوف أمثلة جوه النسخة.') +

      '<div class="grid-2" style="margin-top:18px;align-items:start;">' +
        '<div class="card" data-spot>' +
          '<h2 class="card-title">' + (isEn ? "What the establishment reports" : "المنشأة بتبلّغ عن إيه؟") + '</h2>' +
          '<p class="muted-sm">' + (isEn ? "Anything that breaks the agreement after the hire." : 'أي حاجة بتكسر الاتفاق بعد التعيين.') + '</p>' +
          list(factoryReasons) +
        '</div>' +
        '<div class="card" data-spot>' +
          '<h2 class="card-title">' + (isEn ? "What the employee reports" : "الموظف بيبلّغ عن إيه؟") + '</h2>' +
          '<p class="muted-sm">' + (isEn ? "Anything wrong with the place or the deal." : 'أي مشكلة في المكان أو في الاتفاق.') + '</p>' +
          list(workerReasons) +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:18px;" data-spot>' +
        '<h2 class="card-title">' + (isEn ? "What the platform does" : "المنصة بتعمل إيه؟") + '</h2>' +
        '<p class="muted-sm">' + (isEn ? "One of four defined moves, and both sides see it." : 'واحد من أربع إجراءات محددة، والطرفين بيشوفوه.') + '</p>' +
        list(actions) +
      '</div>' +

      '<p class="muted-sm" style="margin-top:14px;">' + (isEn
        ? "Every report is tied to one placement, so the other side sees that a report exists and what it is about."
        : 'كل بلاغ مربوط بتعيين واحد، فالطرف التاني بيعرف إن فيه بلاغ وموضوعه إيه.') + '</p>' +

      '<div class="btn-row" style="margin-top:18px;">' +
        '<button type="button" class="btn btn-primary" data-action="go-factory-followup">' + (isEn ? "Report from the establishment" : "بلاغ من ناحية المنشأة") + '</button>' +
        '<button type="button" class="btn btn-amber" data-action="go-my-work">' + (isEn ? "Report as the employee" : "بلاغ من ناحية الموظف") + '</button>' +
      '</div>' +
    '</div>' +
  '</section>';
};
