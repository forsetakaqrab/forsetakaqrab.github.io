/* ==========================================================================
   State Store, LocalStorage Persistence, Validation & Smart Matching Engine
   ========================================================================== */
window.FA = window.FA || {};

/* نوع المنشأة: قايمة ثابتة، والآخر «أخرى» بيكتبها بنفسه */
window.FA.facilityTypes = [
  { id: "restaurant", ar: "مطعم", en: "Restaurant" },
  { id: "cafe", ar: "مقهى", en: "Cafe" },
  { id: "factory", ar: "مصنع", en: "Factory" },
  { id: "pharmacy", ar: "صيدلية", en: "Pharmacy" },
  { id: "shop", ar: "محل تجاري", en: "Shop" },
  { id: "workshop", ar: "ورشة", en: "Workshop" },
  { id: "supermarket", ar: "سوبر ماركت", en: "Supermarket" },
  { id: "bakery", ar: "مخبز", en: "Bakery" },
  { id: "clinic", ar: "عيادة", en: "Clinic" },
  { id: "office", ar: "مكتب/شركة", en: "Office / company" },
  { id: "laundry", ar: "مغسلة", en: "Laundry" },
  { id: "other", ar: "أخرى", en: "Other" }
];
window.FA.facilityTypeLabel = function (id, isEn) {
  var list = window.FA.facilityTypes || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return isEn ? list[i].en : list[i].ar;
  }
  return "";
};

(function () {
  /* v4: the site no longer ships sample rows, so a browser that still holds
     the old demo state starts clean once. Real registrations live in the
     database, not here. */
  var STORAGE_KEY = "forsatak_aqrab_state_v4";
  var TRIAL_CARD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAADcCAIAAADSq6xVAAAF90lEQVR42u3Za2hW5wHA8edN3lxMjZ3iJZpMF2OuXta1lbpYL1RFM9ZgrVJ2/SC7UegsloFlrBf81AuFdjK2tdBaZOBmmYrg1Fmsri6ds3iJGs3QGRPzmjiNLZg0ey/7cNr0pSQWoZfgfr9PJ+c8ec/Decmf5zmJtSV6AsDNyPEIAOEAhAMQDkA4AOEAEA7g8xAf6sL2PU2eDtC4ZI4VB2CrAgyrrcqNFyrAre3GLyusOABbFUA4AOEAhAMQDgDhAIQDEA5AOADhABAOQDgA4QCEAxAOAOEAhAMQDkA4AOEAhANAOADhAIQDEA5AOACEAxAOQDgA4QCEA0A4AOEAhAMQDkA4AIQDEA5AOADhAIQDEA4A4QCEAxAOQDgA4QAQDkA4AOEAhAMQDgDhAIQDEA5AOADhABAOQDgA4QCEAxAOQDgAhAMQDkA4AOEAhANAOADhAIQDEA5AOACEAxAOQDgA4QCEA0A4AOEAhAMQDkA4AOEAEA5AOADhAIQDEA6AocQ9glvAw2ufKJ9SFovFksnU/Lmz6++5a+BkNOCOmXVL7rv34bW/+vqM2p+u/m508pWNm9892vybF9aHEN5uOvzm/oPx3HgylVy0YG79PXcOfPiBg4f2HWgqLCwoKMj//kMPjBl9+8D5P/xx2zPr140qHpl9u76+Dx568NtV08oHnRXCwbD5FuO5v1jzkxDCB/39G373en5+/t3fmDlwMmtYPNHVnU6nc3JyMplM9+Ur8Xg8hHDi1Jm//f3QY4/8uGhE4fXevl//9rXRXxlVWz0thHCypfUf/zyybu3P8vLymk+efnXTnx575EfRpx1tPrVoYf3xE6fnzrkrew4dFxMvb9z81ONrBp2VL8tWhWGnID9/5fKGvfveHmrA5LLSf7e1hxAudHSWlZZEJ3ft3b9y+beKRhSGEIpGFK5c3rBzz1vRpd17DzzQuDQvLy+EMKOuetzYMalUKoTQ3//f/v7+e+tnH2s+9YlbTJo4oafnvZuaFcLBl6xsUklX93+GujqjtvLEqdZolTG9tio62Znonlw2KTsunYmu6LgjcSn70g+/syI3N/ejX68uGT/u8pWryVQq+xYnW1prqqbe1KywVeFLlk6no7/tZDL13Iu/j06uaFxWUT45hFBXW/nmgab7Gxa1nDm7cN43h/iMTIh9dJTODDriyPGTF9o7Dx85fu3a+2daz9bVVEa3S6XSiUvdT//y0aFmhXAwHJ073146qST7pUO224qKcmKxK1evhRBGFBZEJyeWjG9r76gonxL9eP7CxdKSCdHxhPFjL7R3ln/tqyGETCbz6qYtq3+wKp1OX+q6/MS6n0dLj2PNLXU1lQO3+8tf9x9853DDkoWDzgpbFYad69d7t2zbuWzx/BuMmV5btXXHrujdZ2Tp4vlbtu7s7e0LIVzv7Xtj286lixdElxbOm/PnHbuTyWQI4dC7x6KDf509X1Y6MRpQWVF+oqU1+/PraqadO99+s7PCioMvWrRNiMViqVSqYfGC6sqpn9iqVJRPWdG4NDqeNb1m647dTz6+5uOU1FRe7bn2/Esvx+PRv2Pra6srokuz75zV1X15/bMbikfeVlw88nurGqN9Sk3VhwPy8/NGFY8ceCcSQigZP669I5HJZAadFbeGWFuiZ9AL2/c0RQeNS+Z4TPD/5sYFsFUBvOMAhAMQDkA4AOEAEA5AOADhAIQDEA4A4QCEAxAOQDgA4QAQDkA4AOEAhAMQDkA4AIQDEA5AOADhAIQDQDgA4QCEAxAOQDgAhAMQDkA4AOEAhANAOADhAIQDEA5AOADhABAOQDgA4QCEAxAOAOEAhAMQDkA4AOEAEA5AOADhAIQDEA4A4QCEAxAOQDgA4QCEA0A4AOEAhAMQDkA4AIQDEA5AOADhAIQDQDgA4QCEAxAOQDgAhAMQDkA4AOEAhAMQDgDhAIQDEA5AOADhABAOQDgA4QCEAxAOAOEAhAMQDkA4gFtM/FNHbN/T5DEBVhyAcABfrFhbosdTAKw4AOEAhAMQDkA4AIQD+Mz9D7bPlYLGpyjwAAAAAElFTkSuQmCC";  var listeners = [];

  /* تجارب الشغل: قايمة واحدة، ومجموع مددها هو عدد سنين الخبرة */
  function experiencesOf(d) {
    var list = (d && Array.isArray(d.experiences)) ? d.experiences : [];
    return list.filter(function (x) { return x && (x.place || x.roleId || Number(x.years) || Number(x.months)); });
  }
  function totalExperienceYears(d) {
    if (d && d.firstJob) return 0;
    var months = 0;
    experiencesOf(d).forEach(function (x) { months += (Number(x.years) || 0) * 12 + (Number(x.months) || 0); });
    if (!months) return Number(d && d.experienceYears) || 0;
    return Math.round((months / 12) * 10) / 10;
  }
  /* المدة بتتاختار بالضغط: سنة / ٣ سنين / ٥ سنين / أكثر من ٥ (بتتحسب ٦) */
  function expYearsLabel(years, months, isEn) {
    var y = Number(years) || 0, m = Number(months) || 0;
    if (!m) {
      if (y === 1) return isEn ? "1 year" : "سنة";
      if (y === 3) return isEn ? "3 years" : "٣ سنين";
      if (y === 5) return isEn ? "5 years" : "٥ سنين";
      if (y === 6) return isEn ? "More than 5 years" : "أكثر من ٥ سنين";
    }
    var out = y ? y + (isEn ? "y" : "س") : "";
    if (m) out += (out ? " " : "") + m + (isEn ? "m" : "ش");
    return out;
  }
  window.FA = window.FA || {};
  window.FA.totalExperienceYears = totalExperienceYears;
  window.FA.experiencesOf = experiencesOf;
  window.FA.expYearsLabel = expYearsLabel;

  function emptyWorkerDraft() {
    return {
      /* 1 identity */
      nameAr: "", nameEn: "",
      phone: "", phoneOtp: "", phoneOtpSent: false, phoneVerified: false,
      nationalId: "", idFront: null, idBack: null, idChecked: false,
      selfie: null, liveness: false,
      birthDate: "", gender: "male", military: "",
      education: "read_write",
      skillTasksConfirmed: [],
      /* read from the ID card */
      cardAddress: "", sameAsCard: "yes",
      /* 2 location & availability */
      govId: "sohag", zoneId: "sohag_city", city: "", landmark: "", village: "",
      gpsLat: null, gpsLng: null, gpsCaptured: false,
      availability: "immediate", availabilityUpdatedAt: "",
      /* 3 trade */
      roleId: "prod_operator", experienceYears: "", lastFactory: "",
      /* 4 previous work (optional) */
      prevWorkPlaces: "", prevFields: [{ roleId: "", duration: "" }],
      /* تجارب الشغل: مكان + حرفة + مدة، ومجموعها هو عدد سنين الخبرة */
      experiences: [], firstJob: false,
      leaveReason: "", skillsInput: "", referenceName: "", referencePhone: "",
      certificate: null, skillVideo: null, skillTestPassed: false,
      /* 4 expectations */
      expectedSalary: "", acceptShifts: true, healthNotes: "",
      declared: false,
      /* what kind of work he is after — the first question on the form */
      workType: "", studyTime: "morning", daysPerWeek: "", comfortNote: "",
      /* trial: the judge walk-through — prefilled, never saved */
      trial: false,
      /* legacy fields used by matching */
      shiftId: "morning", availableNow: true
    };
  }

  function emptyFactoryProfile() {
    return {
      /* a real facility starts blank: no invented factory name, no invented HR */
      nameAr: "",
      nameEn: "",
      zoneId: "sohag_city",
      govId: "sohag",
      planAr: "",
      planEn: "Monthly Basic Subscription",
      hrLeadAr: "",
      hrLeadEn: "",
      /* spec B */
      logo: null,
      registryNo: "", registryFile: null, taxFile: null, registryChecked: false,
      activityAr: "", facilityType: "", facilityTypeOther: "", currentWorkers: 40,
      address: "", gpsLat: null, gpsLng: null, gpsCaptured: false,
      officerName: "", officerTitle: "", officerPhone: "", officerEmail: "",
      officerOtpSent: false, officerOtp: "", officerVerified: false, officerVerifiedAt: "",
      authorizationLetter: null,
      registryExpiry: "", taxExpiry: "",
      photos: [],
      subscribed: false, confirmedByPhone: false,
      verification: {}
    };
  }

  function buildDefaultState() {
    return {
      lang: "ar",
      view: "landing",
      factoryTab: "profile",
      jobsTab: "browse",
      activeHowStep: 1,
      bmcMode: "grid",
      selectedBmcId: "vp",
      bulkWorkersCount: 20,
      factoryProfile: emptyFactoryProfile(),
      requests: [],
      workers: [],
      jobPosts: [],
      applications: [],
      tickets: [],
      enrollments: [],
      villages: (window.FA.villageData || {}),
      exchangeListings: [],
      exchangeRequests: [],
      startupApplications: [],
      selectedRequestId: "",
      filters: { search: "", zoneId: "all", maxDistanceKm: "all", shiftId: "all", verifiedOnly: false, sortBy: "match" },
      jobFilters: { zoneId: "all", roleId: "all", shiftId: "all", minSalary: "all", search: "" },
      workerOnboarding: { step: 1, errors: [], draft: emptyWorkerDraft(), submittedWorkerId: null, certificate: null },
      lastOtp: "",
      adminOpen: false,
      demoError: "",
      /* post-placement follow-up */
      placements: [],
      activeWorkerId: "W-206",
      followUpUI: { openRate: null, openReport: null, side: "factory", rateDraft: {}, focus: null, lastAction: null }
    };
  }

  function loadState() {
    var def = buildDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      var merged = Object.assign(def, parsed);
      merged.filters = Object.assign(def.filters, parsed.filters || {});
      merged.jobFilters = Object.assign(def.jobFilters, parsed.jobFilters || {});
      merged.factoryProfile = Object.assign(emptyFactoryProfile(), parsed.factoryProfile || {});
      merged.workerOnboarding = Object.assign({}, def.workerOnboarding, parsed.workerOnboarding || {});
      merged.workerOnboarding.draft = Object.assign(emptyWorkerDraft(), (parsed.workerOnboarding || {}).draft || {});
      merged.followUpUI = Object.assign({ openRate: null, openReport: null, side: "factory", rateDraft: {}, focus: null, lastAction: null }, parsed.followUpUI || {});
      merged.placements = Array.isArray(parsed.placements) ? parsed.placements : def.placements;
      return merged;
    } catch (e) {
      return def;
    }
  }

  var state = loadState();
  ensureAvailabilityStamps(state);
  ensurePlacements(state);

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function notify() {
    saveState();
    listeners.forEach(function (fn) { fn(state); });
  }
  function subscribe(fn) { listeners.push(fn); }

  /* ---------------- label helpers ---------------- */
  function pick(list, id, lang) {
    if (id === undefined || id === null || id === "") return "";
    var item = (list || []).find(function (x) { return x.id === id; });
    if (!item) return String(id);
    return lang === "en" ? item.en : item.ar;
  }
  function getZoneLabel(zoneId) { return pick(window.FA.data.markaz, zoneId, state.lang); }
  function getRoleLabel(roleId) {
    return pick(window.FA.data.roles.concat(window.FA.spec.extraRoles), roleId, state.lang);
  }
  function getShiftLabel(shiftId) { return pick(window.FA.data.shifts, shiftId, state.lang); }
  function getGovLabel(govId) { return pick(window.FA.spec.governorates, govId, state.lang); }
  function getAvailabilityLabel(id) { return pick(window.FA.spec.availabilityStatuses, id, state.lang); }
  function getNeedReasonLabel(id) { return pick(window.FA.spec.needReasons, id, state.lang); }
  function getLeaveReasonLabel(id) { return pick(window.FA.spec.leaveReasons, id, state.lang); }
  function getMilitaryLabel(id) { return pick(window.FA.spec.militaryStatuses, id, state.lang); }

  /* ---------------- validation ---------------- */
  function ageFrom(dateStr) {
    if (!dateStr) return null;
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    var now = new Date("2026-12-18T00:00:00");
    var age = now.getFullYear() - d.getFullYear();
    var m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age;
  }

  /* The national ID carries the birth date and the gender inside its 14
     digits, so they are derived from it instead of trusted from a typed box. */
  function decodeNid(nid) {
    var s = String(nid || "").replace(/\D/g, "");
    if (!/^[23][0-9]{13}$/.test(s)) return null;
    var century = s.charAt(0) === "2" ? 1900 : 2000;
    var year = century + Number(s.substr(1, 2));
    var month = Number(s.substr(3, 2));
    var day = Number(s.substr(5, 2));
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return {
      birthDate: year + "-" + ("0" + month).slice(-2) + "-" + ("0" + day).slice(-2),
      gender: Number(s.charAt(12)) % 2 === 1 ? "male" : "female"
    };
  }

  /* One national ID, one profile: the same number cannot open a second file. */
  function nidTaken(nid, exceptWorkerId) {
    var s = String(nid || "").replace(/\D/g, "");
    if (!s) return false;
    return state.workers.some(function (w) {
      return w.id !== exceptWorkerId && String(w.nationalId || "").replace(/\D/g, "") === s;
    });
  }

  /* Availability goes stale on its own: the platform asks the worker to confirm,
     and a profile nobody confirmed for two weeks stops showing as «متاح فوراً». */
  var AVAILABILITY_MAX_DAYS = 14;
  function availabilityAge(worker) {
    var stamp = worker && worker.availabilityUpdatedAt;
    if (!stamp) return null;
    var t = typeof stamp === "number" ? stamp : Date.parse(stamp);
    if (!t || isNaN(t)) return null;
    return Math.max(0, Math.floor((Date.now() - t) / 86400000));
  }
  function availabilityFresh(worker) {
    var days = availabilityAge(worker);
    if (days === null) return true;
    return days <= AVAILABILITY_MAX_DAYS;
  }

  /* Sample profiles get a confirmation date too, so the ageing is visible. */
  function ensureAvailabilityStamps(st) {
    (st.workers || []).forEach(function (w, i) {
      if (!w.availabilityUpdatedAt) {
        /* One sample profile is deliberately past its two weeks, so the
           «needs confirming» state is visible in the demo instead of described. */
        var daysAgo = i === 2 ? 21 : (i + 2);
        w.availabilityUpdatedAt = new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);
      }
    });
  }

  /* One-page worker form: a single pass over the fields that actually match him.
     No wizard steps — everything is on the page and validated at once. */
  function validateWorkerForm(d) {
    var errs = [];
    /* a bot fills the hidden field; a person never sees it */
    if (d.hp) return [{ field: "hp", msg: "" }];
    var isEn = state.lang === "en";
    var nid = String(d.nationalId || "").replace(/\D/g, "");
    var fromCard = decodeNid(nid);

    var parts = (d.nameAr || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length < 4) errs.push({ field: "nameAr", msg: isEn ? "Write the full four-part name exactly as it is on the ID card." : "اكتب الاسم الرباعي كامل زي ما هو على البطاقة (٤ أجزاء)." });

    if (!/^[23][0-9]{13}$/.test(nid)) errs.push({ field: "nationalId", msg: isEn ? "The national ID number must be the 14 digits from the card." : "الرقم القومي لازم يكون الـ14 رقم اللي على البطاقة." });
    else if (nidTaken(nid, state.workerOnboarding && state.workerOnboarding.editRef)) errs.push({ field: "nationalId", msg: isEn ? "This national ID is already registered — one number, one profile." : "الرقم القومي ده مسجل بالفعل — الرقم الواحد بيفتح ملف واحد بس." });

    /* correcting a record he already sent: the photos are already on file,
       so they are only asked for again if he chooses to replace them */
    var editingId = state.workerOnboarding && state.workerOnboarding.editRef;
    var alreadyHasPhotos = false;
    if (editingId) {
      for (var wi = 0; wi < state.workers.length; wi++) {
        if (state.workers[wi].id === editingId && state.workers[wi].idPhoto) { alreadyHasPhotos = true; break; }
      }
    }
    if (!d.idFront && !alreadyHasPhotos) errs.push({ field: "idFront", msg: isEn ? "Add the photo of the card's front." : "ارفع صورة وش البطاقة." });
    if (!d.idBack && !alreadyHasPhotos) errs.push({ field: "idBack", msg: isEn ? "Add the photo of the card's back." : "ارفع صورة ظهر البطاقة." });
    if (!d.selfie && !alreadyHasPhotos) errs.push({ field: "selfie", msg: isEn ? "Add a recent photo of yourself." : "ارفع صورة حديثة ليك." });

    var birth = fromCard ? fromCard.birthDate : d.birthDate;
    if (!birth) errs.push({ field: "birthDate", msg: isEn ? "The date of birth comes out of the ID number — check the number." : "تاريخ الميلاد بيتحسب من الرقم القومي — راجع الرقم." });
    var age = ageFrom(birth);
    if (age !== null && age < 15) errs.push({ field: "birthDate", msg: isEn ? "The minimum legal working age on the platform is 15." : "أقل سن قانوني للعمل على المنصة 15 سنة." });
    if (age !== null && age > 65) errs.push({ field: "birthDate", msg: isEn ? "The maximum age accepted is 65." : "أكبر سن مقبول 65 سنة." });

    if (!d.workType) errs.push({ field: "workType", msg: isEn ? "Write what kind of work you are after: factory work, daily work, work while studying, work that fits your disability, or any work." : "اكتب بتدوّر على شغل إيه: شغل في منشأة، شغل باليومية، شغل وأنا طالب، شغل يناسب إعاقتي، أو أي شغل متاح." });
    if (!d.zoneId) errs.push({ field: "zoneId", msg: isEn ? "Write your markaz as it is on the list (Sohag City, Tahta, Girga…)." : "اكتب اسم مركزك زي ما هو في القايمة (سوهاج، طهطا، جرجا…)." });
    if (d.sameAsCard === "no" && !String(d.city || "").trim()) {
      errs.push({ field: "city", msg: isEn ? "Write your village or nearest landmark, since you do not live at the card address." : "اكتب قريتك أو أقرب علامة، بما إنك مش ساكن في عنوان البطاقة." });
    }
    if (!d.roleId) errs.push({ field: "roleId", msg: isEn ? "Write your trade in your own words." : "اكتب صنعتك بكلامك." });
    /* الخبرة: يا إما «ده أول شغل ليا»، يا إما تجربة واحدة على الأقل بمكانها ومدتها */
    var expList = experiencesOf(d);
    var expOk = !!d.firstJob || expList.some(function (x) { return !!String(x.place || "").trim() && (Number(x.years) || Number(x.months)); });
    if (!expOk) errs.push({ field: "experiences", msg: isEn ? "Add where you worked before and for how long, or tick «this is my first job»." : "اكتب اشتغلت فين وقعدت قد إيه، أو اختار «ده أول شغل ليا»." });
    if (!/^01[0125][0-9]{8}$/.test(String(d.phone || "").replace(/\s/g, ""))) errs.push({ field: "phone", msg: isEn ? "Enter a valid Egyptian mobile number (11 digits)." : "أدخل رقم موبايل مصري صحيح (11 رقماً يبدأ بـ 010/011/012/015)." });
    if (!d.declared) errs.push({ field: "declared", msg: isEn ? "Tick that everything you wrote is true." : "علّم إن كل اللي كتبته صح." });
    return errs;
  }

  function validateFactory(profile) {
    var errs = [];
    var isEn = state.lang === "en";
    function need(val, field, ar, en) { if (!val || String(val).trim() === "") errs.push({ field: field, msg: isEn ? en : ar }); }
    need(profile.nameAr, "nameAr", "أدخل الاسم التجاري للمنشأة كما هو مسجل رسمياً.", "Enter the registered trade name.");
    if (!/^[0-9]{6,}$/.test(String(profile.registryNo || "").trim())) errs.push({ field: "registryNo", msg: isEn ? "Commercial registry number must be at least 6 digits." : "رقم السجل التجاري يجب أن يكون 6 أرقام على الأقل." });
    if (!profile.registryFile) errs.push({ field: "registryFile", msg: isEn ? "Attach the commercial registry file (image or PDF)." : "أرفق صورة أو PDF للسجل التجاري." });
    if (!profile.taxFile) errs.push({ field: "taxFile", msg: isEn ? "Attach the tax card file." : "أرفق صورة البطاقة الضريبية." });
    var today = todayISO();
    if (!profile.registryExpiry) errs.push({ field: "registryExpiry", msg: isEn ? "Write the commercial registry expiry date." : "اكتب تاريخ انتهاء السجل التجاري." });
    else if (String(profile.registryExpiry) < today) errs.push({ field: "registryExpiry", msg: isEn ? "The commercial registry has expired — it must still be valid." : "السجل التجاري منتهي — لازم يكون ساري." });
    if (!profile.taxExpiry) errs.push({ field: "taxExpiry", msg: isEn ? "Write the tax card expiry date." : "اكتب تاريخ انتهاء البطاقة الضريبية." });
    else if (String(profile.taxExpiry) < today) errs.push({ field: "taxExpiry", msg: isEn ? "The tax card has expired — it must still be valid." : "البطاقة الضريبية منتهية — لازم تكون سارية." });
    need(profile.activityAr, "activityAr", "اكتب مجال الإنتاج الصناعي.", "Describe the industrial production field.");
    if (!profile.currentWorkers || Number(profile.currentWorkers) < 1) errs.push({ field: "currentWorkers", msg: isEn ? "Enter the current number of workers." : "أدخل عدد الموظفين الحالي بالمنشأة." });
    need(profile.address, "address", "أدخل العنوان الفعلي للمنشأة.", "Enter the factory's actual address.");
    if (!(profile.photos || []).length) errs.push({ field: "photos", msg: isEn ? "Add at least one photo of the plant itself." : "ضيف صورة واحدة على الأقل للمنشأة نفسه." });
    if (!profile.gpsCaptured) errs.push({ field: "gps", msg: isEn ? "Pin the factory location on the map (simulated)." : "ثبّت دبوس موقع المنشأة على الخريطة (محاكاة)." });
    need(profile.officerName, "officerName", "أدخل اسم مسؤول التوظيف.", "Enter the HR officer's name.");
    need(profile.officerTitle, "officerTitle", "أدخل المسمى الوظيفي للمسؤول.", "Enter the officer's job title.");
    if (!/^01[0125][0-9]{8}$/.test(String(profile.officerPhone || "").replace(/\s/g, ""))) errs.push({ field: "officerPhone", msg: isEn ? "Officer mobile must be a valid Egyptian number." : "رقم جوال المسؤول يجب أن يكون رقماً مصرياً صحيحاً." });
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(String(profile.officerEmail || "").trim())) errs.push({ field: "officerEmail", msg: isEn ? "Enter a valid official email." : "أدخل بريداً رسمياً صحيحاً." });
    if (!profile.officerVerified) errs.push({ field: "officerOtp", msg: isEn ? "Confirm the officer's mobile with the code we send." : "أكد جوال المسؤول بالرمز اللي وصله." });
    if (!profile.subscribed) errs.push({ field: "subscribed", msg: isEn ? "Activate the ad package to publish requests." : "فعّل باقة الإعلان لنشر الطلبات." });
    if (!profile.confirmedByPhone) errs.push({ field: "confirmedByPhone", msg: isEn ? "Confirm the request by phone before publishing." : "أكد الطلب هاتفياً قبل النشر." });
    return errs;
  }

  /* Sanity ratio: a 10-worker plant asking for 100 workers is held for review */
  function sanityCheck(profile, neededCount) {
    var base = Number(profile.currentWorkers) || 0;
    var asked = Number(neededCount) || 0;
    var ratio = base > 0 ? asked / base : 99;
    var status = "ok";
    if (asked >= 20 && ratio >= 2) status = "review";
    else if (asked >= 10 && ratio >= 3) status = "review";
    return { status: status, ratio: ratio, base: base, asked: asked };
  }

  /* ---------------- matching ---------------- */

  /* ---- distance, worked out by the platform (never typed by a person) ---- */
  var MARKAZ_COORDS = (window.FA && window.FA.data && window.FA.data.markazCoords) || {};
  var INDUSTRIAL_ZONE = (window.FA && window.FA.data && window.FA.data.industrialZone) || [26.5760, 31.7180];

  function haversineKm(a, b) {
    var R = 6371, toRad = Math.PI / 180;
    var dLat = (b[0] - a[0]) * toRad;
    var dLng = (b[1] - a[1]) * toRad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a[0] * toRad) * Math.cos(b[0] * toRad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))) * 10) / 10;
  }

  function pointFor(lat, lng, zoneId) {
    if (typeof lat === "number" && typeof lng === "number" && !isNaN(lat) && !isNaN(lng)) return [lat, lng];
    return MARKAZ_COORDS[zoneId] || null;
  }

  /* From the worker's pinned location (or his markaz centre) to the other end:
     the request's own pinned factory if it has one, else the factory viewing,
     else the industrial zone. Returns null when there is nothing to measure from. */
  function distanceKmFor(worker, request) {
    if (!worker) return null;
    var a = pointFor(worker.gpsLat, worker.gpsLng, worker.zoneId);
    if (!a) return null;
    var b = null;
    if (request) b = pointFor(request.gpsLat, request.gpsLng, request.zoneId);
    if (!b && state.factoryProfile) b = pointFor(state.factoryProfile.gpsLat, state.factoryProfile.gpsLng, state.factoryProfile.zoneId);
    if (!b) b = INDUSTRIAL_ZONE;
    return haversineKm(a, b);
  }

  function formatDistance(worker, isEn, request) {
    var km = distanceKmFor(worker, request);
    if (km === null) return getZoneLabel(worker.zoneId);
    if (km < 0.5) return isEn ? "Same markaz" : "نفس المركز";
    return km.toLocaleString("en-US") + (isEn ? " km" : " كم");
  }

  function calculateMatch(worker, request) {
    if (!request) return { score: worker.verified ? 84 : 68, skillFit: true, proximityFit: true };
    var relatedRoles = {
      prod_operator: ["packaging", "qc_tech", "machines_tech", "food_proc"],
      packaging: ["prod_operator", "food_proc"],
      maintenance: ["welder", "electrical", "machines_tech"],
      welder: ["maintenance", "cnc"],
      forklift: ["packaging"],
      qc_tech: ["prod_operator", "food_proc"],
      machines_tech: ["maintenance", "prod_operator"],
      sewing: ["textile_ops"],
      textile_ops: ["sewing"],
      cnc: ["welder", "machines_tech"],
      food_proc: ["packaging", "prod_operator"],
      electrical: ["maintenance"]
    };
    var skillScore = 12;
    if (worker.roleId === request.roleId) skillScore = 40;
    else if ((relatedRoles[request.roleId] || []).indexOf(worker.roleId) !== -1) skillScore = 26;

    var proxScore = 6;
    var dist = distanceKmFor(worker, request);
    if (dist === null) dist = Number(worker.distanceKm) || 10;
    if (worker.zoneId === request.zoneId) proxScore = dist <= 5 ? 25 : dist <= 10 ? 22 : 18;
    else if (dist <= 15) proxScore = 14;
    else proxScore = 8;

    var expMeta = window.FA.data.experienceLevels.find(function (e) { return e.id === request.experienceId; }) || { minYears: 1 };
    var years = Number(worker.experienceYears) || 0;
    var expScore = years >= expMeta.minYears ? 20 : years + 1 >= expMeta.minYears ? 14 : 8;

    var availScore = 0;
    if (worker.shiftId === request.shiftId || worker.shiftId === "full_immediate" || worker.shiftId === "rotating") availScore += 8;
    else availScore += 3;
    if (worker.availableNow && availabilityFresh(worker)) availScore += 3;
    if (worker.verified) availScore += 4;

    var total = Math.min(99, Math.max(42, skillScore + proxScore + expScore + availScore));
    return { score: total, skillFit: worker.roleId === request.roleId, proximityFit: worker.zoneId === request.zoneId || dist <= 10 };
  }

  /* Job board matching: score a worker profile against a public job post */
  function scoreJob(draft, job) {
    var s = 0;
    if (draft.roleId === job.roleId) s += 40;
    else if (["packaging", "prod_operator", "food_proc"].indexOf(draft.roleId) !== -1 && ["packaging", "prod_operator", "food_proc"].indexOf(job.roleId) !== -1) s += 22;
    if (draft.zoneId === job.zoneId) s += 20;
    else if (draft.govId === job.govId) s += 14;
    if (Number(draft.experienceYears) >= 2) s += 20;
    else s += 10;
    if (draft.availability === "immediate") s += 12;
    if (draft.shiftId === job.shiftId || draft.acceptShifts) s += 8;
    return Math.min(99, s);
  }

  /* ==================== post-placement follow-up ====================
     The promise: after «تم التعيين» both sides keep answering to us. The
     factory rates and reports the worker, the worker rates and reports the
     workplace, the platform takes one of four defined actions, and the action
     is a status both of them can follow. Each side sees that a report exists,
     never the other side's words.
     ================================================================== */
  var FU = window.FA.follow;

  function todayISO() { return new Date().toISOString().slice(0, 10); }

  /* A placement exists for every hired candidate, including hires that were
     already in the sample data before this feature existed. */
  function ensurePlacements(st) {
    st.placements = st.placements || [];
    var seen = {};
    st.placements.forEach(function (p) { seen[p.workerId + "|" + p.requestId] = true; });
    st.workers.forEach(function (w) {
      var map = w.pipelineByReq || {};
      Object.keys(map).forEach(function (reqId) {
        if (map[reqId] !== "hired") return;
        var key = w.id + "|" + reqId;
        if (seen[key]) return;
        var req = st.requests.find(function (r) { return r.id === reqId; });
        st.placements.push(FU.seedFor(w.id, reqId) || FU.newPlacement(w, req, st.placements.length));
        seen[key] = true;
      });
    });
  }

  function dimAvg(obj, dims) {
    if (!obj) return null;
    var vals = [];
    dims.forEach(function (d) { var v = Number(obj[d.id]); if (v > 0) vals.push(v); });
    if (!vals.length) return null;
    return vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
  }

  function placementById(id) {
    return state.placements.find(function (p) { return p.id === id; }) || null;
  }

  function allReports() {
    var out = [];
    state.placements.forEach(function (p) { out = out.concat(p.reports || []); });
    return out;
  }

  var UPHELD = ["alert", "replace", "suspend"];

  /* One number for the worker, built from the factory's four ratings and from
     what the platform actually did about reports filed against him. */
  function standingForWorker(workerId) {
    var rated = [];
    var filedAgainst = [];
    state.placements.forEach(function (p) {
      if (p.workerId !== workerId) return;
      var a = dimAvg(p.factoryRating, FU.dims.factoryToWorker);
      if (a !== null) rated.push(a);
      (p.reports || []).forEach(function (r) { if (r.by === "factory") filedAgainst.push(r); });
    });
    var avg = rated.length ? rated.reduce(function (x, y) { return x + y; }, 0) / rated.length : null;
    var upheld = filedAgainst.filter(function (r) { return UPHELD.indexOf(r.status) !== -1; });
    var open = filedAgainst.filter(function (r) { return r.status === "review"; });
    var dismissed = filedAgainst.filter(function (r) { return r.status === "closed"; });
    /* مفيش رقم من غير بيانات: الدرجة بتظهر بس لما يبقى فيه تقييم حقيقي أو بلاغ */
    var hasData = rated.length > 0 || filedAgainst.length > 0;
    var score = null;
    if (hasData) {
      score = 70;
      if (avg !== null) score += (avg - 3) * 12;
      upheld.forEach(function (r) { score -= r.status === "suspend" ? 22 : r.status === "replace" ? 15 : 8; });
      score -= open.length * 6;
      score = Math.max(0, Math.min(100, Math.round(score)));
    }
    return {
      score: score, avg: avg, rated: rated.length,
      reports: filedAgainst.length, upheld: upheld.length, open: open.length, dismissed: dismissed.length,
      hasData: rated.length > 0 || filedAgainst.length > 0
    };
  }

  /* The factory carries a score too: what its own workers said about the place,
     plus how it uses the reporting channel (a plant that keeps filing reports
     that go nowhere shows it). */
  function standingForFactory() {
    var rated = [];
    state.placements.forEach(function (p) {
      var a = dimAvg(p.workerRating, FU.dims.workerToFactory);
      if (a !== null) rated.push(a);
    });
    var all = allReports();
    var filed = all.filter(function (r) { return r.by === "factory"; });
    var against = all.filter(function (r) { return r.by === "worker"; });
    var againstUpheld = against.filter(function (r) { return UPHELD.indexOf(r.status) !== -1; });
    var againstOpen = against.filter(function (r) { return r.status === "review"; });
    var filedDismissed = filed.filter(function (r) { return r.status === "closed"; });
    var filedUpheld = filed.filter(function (r) { return UPHELD.indexOf(r.status) !== -1; });
    var avg = rated.length ? rated.reduce(function (x, y) { return x + y; }, 0) / rated.length : null;
    var hasData = rated.length > 0 || all.length > 0;
    var score = null;
    if (hasData) {
      score = 70;
      if (avg !== null) score += (avg - 3) * 12;
      score -= againstUpheld.length * 10;
      score -= againstOpen.length * 3;
      score -= filedDismissed.length * 4;
      score = Math.max(0, Math.min(100, Math.round(score)));
    }
    return {
      score: score, avg: avg, rated: rated.length,
      filed: filed.length, filedUpheld: filedUpheld.length, filedDismissed: filedDismissed.length,
      against: against.length, againstUpheld: againstUpheld.length, againstOpen: againstOpen.length,
      flag: filedDismissed.length > 0 || filed.length >= 3,
      hasData: hasData
    };
  }

  function currentWorker() {
    var w = state.workers.find(function (x) { return x.id === state.activeWorkerId; });
    if (w) return w;
    var withPlacement = state.placements.length
      ? state.workers.find(function (x) { return x.id === state.placements[0].workerId; })
      : null;
    return withPlacement || state.workers[0];
  }

  window.FA.store = {
    getState: function () { return state; },
    subscribe: subscribe,
    /* إعادة رسم الشاشة من غير ما نغيّر حاجة — بتستعملها الوظائف لما تيجي من القاعدة */
    refresh: function () { notify(); },
    save: function () { saveState(); },
    emptyWorkerDraft: emptyWorkerDraft,
    getZoneLabel: getZoneLabel,
    getRoleLabel: getRoleLabel,
    getShiftLabel: getShiftLabel,
    getGovLabel: getGovLabel,
    getAvailabilityLabel: getAvailabilityLabel,
    getNeedReasonLabel: getNeedReasonLabel,
    getLeaveReasonLabel: getLeaveReasonLabel,
    getMilitaryLabel: getMilitaryLabel,
    calculateMatch: calculateMatch,
    distanceKmFor: distanceKmFor,
    formatDistance: formatDistance,
    scoreJob: scoreJob,
    validateWorkerForm: validateWorkerForm,
    decodeNid: decodeNid,
    nidTaken: nidTaken,
    availabilityAge: availabilityAge,
    availabilityFresh: availabilityFresh,
    availabilityMaxDays: AVAILABILITY_MAX_DAYS,
    confirmAvailability: function (workerId) {
      var w = workerId
        ? state.workers.find(function (x) { return x.id === workerId; })
        : state.workers.find(function (x) { return x.id === state.activeWorkerId; });
      if (!w) return null;
      w.availabilityUpdatedAt = new Date().toISOString().slice(0, 10);
      w.availableNow = w.availability === "immediate";
      notify();
      return w;
    },
    validateFactory: validateFactory,
    sanityCheck: sanityCheck,
    ageFrom: ageFrom,

    setView: function (view, scrollAnchor) {
      state.view = view;
      notify();
      if (scrollAnchor) {
        setTimeout(function () {
          var el = document.getElementById(scrollAnchor);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      } else window.scrollTo(0, 0);
    },
    setLanguage: function (lang) {
      state.lang = lang;
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
      notify();
    },
    setFactoryTab: function (tab) { state.factoryTab = tab; notify(); },
    setJobsTab: function (tab) { state.jobsTab = tab; notify(); },
    setHowStep: function (n) { state.activeHowStep = n; notify(); },
    setBmcMode: function (m) { state.bmcMode = m; notify(); },
    selectBmcBlock: function (id) { state.selectedBmcId = id; notify(); },
    setBulkWorkersCount: function (c) {
      var n = Math.round(Number(c));
      state.bulkWorkersCount = isFinite(n) && n > 0 ? Math.min(n, 500) : 1;
      notify();
    },
    selectRequest: function (id) { state.selectedRequestId = id; notify(); },
    updateFilters: function (p) { state.filters = Object.assign({}, state.filters, p); notify(); },
    resetFilters: function () { state.filters = buildDefaultState().filters; notify(); },
    updateJobFilters: function (p) { state.jobFilters = Object.assign({}, state.jobFilters, p); notify(); },
    resetJobFilters: function () { state.jobFilters = buildDefaultState().jobFilters; notify(); },

    updateWorkerDraft: function (patch) {
      state.workerOnboarding.draft = Object.assign({}, state.workerOnboarding.draft, patch);
      notify();
    },
    addPrevField: function () {
      var d = state.workerOnboarding.draft;
      if (!Array.isArray(d.prevFields)) d.prevFields = [];
      d.prevFields.push({ roleId: "", duration: "" });
      notify();
    },
    removePrevField: function (index) {
      var d = state.workerOnboarding.draft;
      if (!Array.isArray(d.prevFields) || d.prevFields.length <= 1) return;
      d.prevFields.splice(index, 1);
      notify();
    },
    submitWorkerProfile: function (previewOnly) {
      var errs = validateWorkerForm(state.workerOnboarding.draft);
      if (errs.length) { state.workerOnboarding.errors = errs; notify(); return null; }
      var d = state.workerOnboarding.draft;
      var newId = state.workerOnboarding.editRef || ("W-" + (213 + state.workers.length));
      var parsedSkills = (d.skillsInput || "").split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!parsedSkills.length) parsedSkills = [getRoleLabel(d.roleId)];
      var workerObj = {
        id: newId,
        nameAr: d.nameAr,
        nameEn: d.nameAr,
        roleId: d.roleId,
        skillsAr: parsedSkills,
        skillsEn: parsedSkills,
        experienceYears: totalExperienceYears(d),
        status: "pending",
        reviewed: false,
        prevWorkPlaces: experiencesOf(d).map(function (x) { return String(x.place || "").trim(); }).filter(Boolean).join(" / ") || String(d.prevWorkPlaces || "").trim(),
        experiences: experiencesOf(d).map(function (x) {
          return { place: String(x.place || "").trim(), roleId: x.roleId || "", years: Number(x.years) || 0, months: Number(x.months) || 0 };
        }),
        prevFields: (Array.isArray(d.prevFields) ? d.prevFields : [])
          .filter(function (r) { return !!(r && r.roleId); })
          .map(function (r) {
            return { roleId: r.roleId, duration: r.duration || "" };
          }),
        zoneId: d.zoneId,
        govId: d.govId,
        gpsLat: typeof d.gpsLat === "number" ? d.gpsLat : null,
        gpsLng: typeof d.gpsLng === "number" ? d.gpsLng : null,
        distanceKm: (function () {
          var p = pointFor(d.gpsLat, d.gpsLng, d.zoneId);
          return p ? haversineKm(p, INDUSTRIAL_ZONE) : null;
        })(),
        shiftId: d.shiftId,
        availability: d.availability,
        availabilityUpdatedAt: new Date().toISOString().slice(0, 10),
        availableNow: d.availability === "immediate",
        expectedSalary: Number(d.expectedSalary) || 0,
        acceptShifts: d.acceptShifts !== false,
        healthNotes: String(d.healthNotes || "").trim(),
        military: d.military || "not_applicable",
        leaveReason: d.leaveReason || "",
        idBack: d.idBack || null,
        selfie: d.selfie || null,
        liveness: !!d.liveness,
        idChecked: !!d.idChecked,
        skillTestPassed: !!d.skillTestPassed,
        skillTasksConfirmed: Array.isArray(d.skillTasksConfirmed) ? d.skillTasksConfirmed : [],
        nationalId: String(d.nationalId || "").replace(/\s/g, ""),
        birthDate: d.birthDate || (decodeNid(d.nationalId) || {}).birthDate || "",
        gender: (decodeNid(d.nationalId) || {}).gender || d.gender || "male",
        education: d.education || "read_write",
        qualification: d.education || "read_write",
        village: d.village || "",
        cardAddress: d.cardAddress || "",
        city: String(d.city || "").trim() || String(d.cardAddress || "").trim(),
        sameAsCard: d.sameAsCard !== "no",
        idPhoto: d.idFront || null,
        phone: d.phone,
        verified: !!(String(d.nationalId || "").length === 14 && d.idFront && /^01[0125][0-9]{8}$/.test(String(d.phone || "").replace(/\s/g, ""))),
        pipelineByReq: {},
        qualityRating: null,
        certificate: d.certificate,
        skillVideo: d.skillVideo,
        workType: d.workType || "any",
        studyTime: String(d.studyTime || ""),
        daysPerWeek: Number(d.daysPerWeek) || 0,
        comfortNote: String(d.comfortNote || "").trim()
      };
      /* a key that proves this record is his, so he can come back and correct it */
      var editKey = state.workerOnboarding.editKey || (function () {
        var s2 = "", hex = "0123456789abcdef";
        for (var i2 = 0; i2 < 32; i2++) s2 += hex[Math.floor(Math.random() * 16)];
        return s2;
      })();
      workerObj.editKey = editKey;
      try {
        var mine = JSON.parse(localStorage.getItem("forsatak_my_worker") || "{}");
        mine[newId] = editKey;
        localStorage.setItem("forsatak_my_worker", JSON.stringify(mine));
      } catch (e2) {}
      if (previewOnly) {
        /* the trial: show the matches, save nothing */
        workerObj.id = "TRIAL";
        state.workerOnboarding.trialPreview = workerObj;
        state.workerOnboarding.submittedWorkerId = null;
        state.workerOnboarding.errors = [];
        notify();
        return workerObj;
      }
      var editRef = state.workerOnboarding.editRef;
      if (editRef) {
        /* the same record, corrected — never a second one */
        var at = -1;
        for (var k2 = 0; k2 < state.workers.length; k2++) if (state.workers[k2].id === editRef) at = k2;
        if (at > -1) state.workers[at] = workerObj; else state.workers.unshift(workerObj);
        state.workerOnboarding.editRef = null;
        state.workerOnboarding.editKey = null;
        state.workerOnboarding.submittedWorkerId = newId;
        state.activeWorkerId = newId;
        state.workerOnboarding.step = 5;
        if (window.FA.cloud && window.FA.cloud.updateWorker) {
          window.FA.cloud.updateWorker(newId, editKey, workerObj, function () {});
        }
        notify();
        return workerObj;
      }
      state.workers.unshift(workerObj);
      state.workerOnboarding.submittedWorkerId = newId;
      state.activeWorkerId = newId;
      state.workerOnboarding.step = 5;
      notify();
        if (window.FA.cloud && window.FA.cloud.uploadDocs) {
          window.FA.cloud.uploadDocs(workerObj, function (paths) {
            if (paths && window.FA.cloud.updateWorker) {
              window.FA.cloud.updateWorker(newId, editKey, { docs: paths }, function () {});
            }
          });
        }
      return workerObj;
    },
    startWorkerTrial: function () {
      /* an ID that is not already in the sample list, so the trial always passes */
      var trialNid = "29905120101234";
      for (var n = 200; n < 999; n++) {
        var cand = "29905120101" + n;
        if (!state.workers.some(function (w) { return String(w.nationalId || "") === cand; })) { trialNid = cand; break; }
      }
      var sample = {
        trial: true,
        nameAr: "موظف تجريبي من سوهاج",
        nameEn: "Demo worker from Sohag",
        phone: "01000000000",
        phoneOtpSent: true,
        phoneVerified: true,
        nationalId: trialNid,
        idFront: TRIAL_CARD,
        idBack: TRIAL_CARD,
        idChecked: true,
        selfie: TRIAL_CARD,
        liveness: true,
        cardAddress: "سوهاج — سوهاج (المدينة)",
        sameAsCard: "yes",
        govId: "sohag",
        zoneId: "sohag_city",
        city: "",
        roleId: "prod_operator",
        experienceYears: 3,
        workType: "factory",
        studyTime: "morning",
        daysPerWeek: "",
        comfortNote: "",
        shiftId: "morning",
        availability: "immediate",
        availableNow: true,
        declared: true,
      };
      var d = emptyWorkerDraft();
      Object.keys(sample).forEach(function (k) { d[k] = sample[k]; });
      state.workerOnboarding = {
        step: 1, errors: [], draft: d, submittedWorkerId: null,
        trialPreview: null, certificate: null
      };
      notify();
    },
    exitWorkerTrial: function () {
      state.workerOnboarding = {
        step: 1, errors: [], draft: emptyWorkerDraft(), submittedWorkerId: null,
        trialPreview: null, certificate: null
      };
      notify();
    },
    setAdminOpen: function (open) {
      state.adminOpen = !!open;
      notify();
    },
    setDemoError: function (msg) {
      state.demoError = String(msg || "");
      notify();
    },
    resetWorkerOnboarding: function () {
      state.workerOnboarding = buildDefaultState().workerOnboarding;
      notify();
    },

    /* factory profile */
    updateFactory: function (patch) {
      state.factoryProfile = Object.assign({}, state.factoryProfile, patch);
      notify();
    },
    setFactoryVerification: function (key, val) {
      state.factoryProfile.verification = state.factoryProfile.verification || {};
      state.factoryProfile.verification[key] = val;
      notify();
    },

    publishRequestToJobs: function (req) {
      /* الوظايف بقت حقيقية: الطلب بيروح للإدارة «في الانتظار»، والإدارة هي
         اللي بتنشره. مفيش إعلان بيتحط على الجهاز لوحده خلاص. */
      return null;
      /* eslint-disable no-unreachable */
      if (!req || req.status === "held") return null;
      if (state.jobPosts.some(function (j) { return j.sourceRequestId === req.id; })) return null;
      var p = state.factoryProfile;
      var skills = String(req.skills || "").split(/[،,]/).map(function (x) { return x.trim(); }).filter(Boolean);
      var post = {
        id: "JOB-" + (5100 + state.jobPosts.length),
        sourceRequestId: req.id,
        factoryAr: p.nameAr,
        factoryEn: p.nameEn,
        govId: req.govId || p.govId,
        zoneId: req.zoneId,
        roleId: req.roleId,
        count: req.neededCount,
        salary: Number(req.salary) || 0,
        salaryType: req.salaryType || "monthly",
        shiftId: req.shiftId,
        hours: req.hours || "",
        transport: !!req.transport,
        insurance: !!req.insurance,
        experienceId: req.experienceId,
        skillsAr: skills.length ? skills : [getRoleLabel(req.roleId)],
        skillsEn: skills.length ? skills : [getRoleLabel(req.roleId)],
        reason: req.needReason || "replace",
        startDate: req.startDate || "",
        interviewAddress: req.interviewAddress || "",
        receiverAr: req.receiver || "",
        receiverEn: req.receiver || "",
        verified: !!p.registryChecked,
        postedAt: new Date().toISOString().slice(0, 10)
      };
      state.jobPosts.unshift(post);
      return post;
    },

    createHiringRequest: function (payload) {
      var roleObj = window.FA.data.roles.concat(window.FA.spec.extraRoles).find(function (r) { return r.id === payload.roleId; });
      var newId = "REQ-" + (1043 + state.requests.length);
      var sanity = sanityCheck(state.factoryProfile, payload.neededCount);
      var newReq = {
        id: newId,
        roleId: payload.roleId,
        titleAr: payload.titleAr || (roleObj ? roleObj.ar : "طلب عمالة جديد"),
        titleEn: payload.titleEn || (roleObj ? roleObj.en : "New Workforce Request"),
        zoneId: payload.zoneId,
        govId: payload.govId || state.factoryProfile.govId,
        experienceId: payload.experienceId,
        neededCount: Number(payload.neededCount) || 1,
        shiftId: payload.shiftId,
        urgency: payload.urgency || "normal",
        status: sanity.status === "review" ? "held" : "matching",
        sanity: sanity,
        needReason: payload.needReason,
        facilityType: state.factoryProfile.facilityType || "",
        facilityTypeOther: state.factoryProfile.facilityTypeOther || "",
        skills: payload.skills || "",
        salary: payload.salary || "",
        salaryType: payload.salaryType || "monthly",
        hours: payload.hours || "",
        transport: !!payload.transport,
        insurance: !!payload.insurance,
        startDate: payload.startDate || "",
        interviewAddress: payload.interviewAddress || "",
        receiver: payload.receiver || "",
        createdAt: new Date().toISOString().slice(0, 10),
        notesAr: payload.notesAr || "",
        notesEn: payload.notesAr || ""
      };
      /* أول طلب من منشأة = حسابها بقى تحت المراجعة لحد ما الإدارة تقبله */
      state.factoryProfile.status = state.factoryProfile.status || "pending";
      state.requests.unshift(newReq);
      state.selectedRequestId = newId;
      state.factoryTab = "matching";
      if (newReq.status !== "held") this.publishRequestToJobs(newReq);
      notify();
      return newReq;
    },

    setRequestStatus: function (reqId, status) {
      var r = state.requests.find(function (x) { return x.id === reqId; });
      if (!r) return;
      r.status = status;
      if (status === "matching") this.publishRequestToJobs(r);
      notify();
    },

    updateCandidatePipeline: function (workerId, requestId, nextStage) {
      var worker = state.workers.find(function (w) { return w.id === workerId; });
      if (!worker) return;
      worker.pipelineByReq = worker.pipelineByReq || {};
      worker.pipelineByReq[requestId] = nextStage;
      var req = state.requests.find(function (r) { return r.id === requestId; });
      if (req) {
        var hired = state.workers.filter(function (w) {
          return w.pipelineByReq && w.pipelineByReq[requestId] === "hired";
        }).length;
        if (hired >= req.neededCount) req.status = "completed";
        else if (hired > 0 || nextStage !== "new") req.status = "matching";
      }
      /* «تم التعيين» is where the follow-up begins, not where we stop. */
      if (nextStage === "hired") ensurePlacements(state);
      notify();
    },
    setCandidateRating: function (workerId, rating) {
      var w = state.workers.find(function (x) { return x.id === workerId; });
      if (w) { w.qualityRating = Number(rating); notify(); }
    },

    /* ---------------- post-placement follow-up ---------------- */
    placementById: placementById,
    placementsAll: function () { return state.placements.slice(); },
    placementsForWorker: function (workerId) {
      return state.placements.filter(function (p) { return p.workerId === workerId; });
    },
    /* التعيينات الحقيقية اللي جاية من القاعدة (قبول طلب) بتتحط هنا جنب تعيينات
       العينة، والبلاغات اللي على الجهاز بتفضل معلّقة على نفس التعيين */
    setRealPlacements: function (workerId, list) {
      var before = state.placements.filter(function (p) { return p.real; }).map(function (p) { return String(p.dbId); }).join(",");
      var keep = state.placements.filter(function (p) { return !p.real; });
      var real = (list || []).map(function (p) {
        var c = {};
        for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) c[k] = p[k];
        c.workerId = workerId;
        var old = state.placements.filter(function (x) { return x.real && String(x.dbId) === String(c.dbId); })[0];
        /* بلاغات القاعدة هي الأصل؛ المحلي بيفضل بس لو القاعدة لسه مارجعتوش */
        if ((!c.reports || !c.reports.length) && old && old.reports && old.reports.length) c.reports = old.reports;
        return c;
      });
      var after = real.map(function (p) { return String(p.dbId); }).join(",");
      state.placements = keep.concat(real);
      if (before !== after) notify();
    },
    reportsFor: function (placementId) {
      var p = placementById(placementId);
      return p ? (p.reports || []) : [];
    },
    workerStanding: standingForWorker,
    factoryStanding: standingForFactory,
    currentWorker: currentWorker,
    setActiveWorker: function (id) { state.activeWorkerId = id; notify(); },
    followUpCounts: function () {
      var open = 0, acted = 0, rated = [];
      state.placements.forEach(function (p) {
        (p.reports || []).forEach(function (r) {
          if (r.status === "review") open++; else acted++;
        });
        var a = dimAvg(p.factoryRating, FU.dims.factoryToWorker);
        if (a !== null) rated.push(a);
      });
      return {
        placements: state.placements.length,
        active: state.placements.filter(function (p) { return p.status === "active"; }).length,
        open: open,
        acted: acted,
        avgCommitment: rated.length ? rated.reduce(function (x, y) { return x + y; }, 0) / rated.length : null
      };
    },
    setFollowUpUI: function (patch) {
      state.followUpUI = Object.assign({}, state.followUpUI, patch);
      notify();
    },
    resetFollowUpUI: function () {
      state.followUpUI = { openRate: null, openReport: null, side: "factory", rateDraft: {}, focus: null, lastAction: null };
      notify();
    },
    setRateDraft: function (placementId, dim, value) {
      var draft = Object.assign({}, state.followUpUI.rateDraft || {});
      var one = Object.assign({}, draft[placementId] || {});
      one[dim] = Number(value);
      draft[placementId] = one;
      state.followUpUI = Object.assign({}, state.followUpUI, { rateDraft: draft });
      notify();
    },
    /* The factory rates the worker on الالتزام / الاهتمام / المهارة / الحضور,
       or the worker rates the place. All four have to be given. */
    setPlacementRating: function (placementId, side, dims) {
      var p = placementById(placementId);
      if (!p) return null;
      var rec = { at: todayISO() };
      var complete = true;
      FU.dimsFor(side).forEach(function (d) {
        var v = Math.max(0, Math.min(5, Number(dims[d.id]) || 0));
        rec[d.id] = v;
        if (!v) complete = false;
      });
      if (!complete) return null;
      if (side === "factory") p.factoryRating = rec;
      else p.workerRating = rec;
      var draft = Object.assign({}, state.followUpUI.rateDraft || {});
      delete draft[placementId];
      state.followUpUI = Object.assign({}, state.followUpUI, { rateDraft: draft, openRate: null });
      notify();
      return p;
    },
    /* A report always hangs off one placement and one fixed reason. */
    openFollowUpReport: function (payload) {
      var p = placementById(payload.placementId);
      if (!p) return null;
      var count = state.placements.reduce(function (n, x) { return n + (x.reports || []).length; }, 0);
      var rpt = {
        id: "RPT-" + (4210 + count),
        by: payload.by,
        reasonId: payload.reasonId,
        at: todayISO(),
        status: "review",
        actionAt: null,
        detailAr: payload.detail || "",
        detailEn: payload.detail || "",
        log: [{ at: todayISO(), kind: "filed" }]
      };
      p.reports = p.reports || [];
      p.reports.unshift(rpt);
      if (p.real && window.FA.apps && window.FA.apps.fileReport) {
        var w = state.workers.filter(function (x) { return x.id === p.workerId; })[0];
        window.FA.apps.fileReport({
          ref: p.id,
          side: payload.by,
          worker: (w && w.nameAr) || "",
          facility: p.factoryName || "",
          reason: payload.reasonId,
          detail: payload.detail,
          placementId: p.dbId
        });
      }
      notify();
      return rpt;
    },
    /* The platform acts. One of four defined moves, and it shows as a status. */
    applyPlatformAction: function (reportId, actionId) {
      var found = null, placement = null;
      state.placements.forEach(function (p) {
        (p.reports || []).forEach(function (r) { if (r.id === reportId) { found = r; placement = p; } });
      });
      var action = FU.actionById(actionId);
      if (!found || !placement || !action) return null;
      found.status = actionId;
      found.actionAt = todayISO();
      found.log = found.log || [];
      found.log.push({ at: todayISO(), kind: actionId });
      if (actionId === "replace") placement.status = "replacing";
      if (actionId === "suspend") {
        placement.status = "suspended";
        if (found.by === "factory") {
          var w = state.workers.find(function (x) { return x.id === placement.workerId; });
          if (w) w.suspended = true;
        } else {
          state.factoryProfile.suspended = true;
        }
      }
      state.followUpUI = Object.assign({}, state.followUpUI, { lastAction: { reportId: reportId, action: actionId } });
      notify();
      return found;
    },
    openFollowUp: function (placementId) {
      state.followUpUI = Object.assign({}, state.followUpUI, { focus: placementId, openRate: null, openReport: null });
      notify();
    },
    verifyWorker: function (workerId) {
      var w = state.workers.find(function (x) { return x.id === workerId; });
      if (w) { w.verified = true; notify(); }
    },

    /* jobs */
    applyToJob: function (jobId) {
      if (state.applications.some(function (a) { return a.jobId === jobId; })) return null;
      var job = state.jobPosts.find(function (j) { return j.id === jobId; });
      if (!job) return null;
      var d = state.workerOnboarding.draft;
      var app = {
        id: "APP-" + (900 + state.applications.length + 1),
        jobId: jobId,
        jobTitleAr: job.factoryAr + " — " + getRoleLabel(job.roleId),
        jobTitleEn: job.factoryEn + " — " + getRoleLabel(job.roleId),
        score: scoreJob(d, job),
        status: "sent",
        createdAt: new Date().toISOString().slice(0, 10)
      };
      state.applications.unshift(app);
      notify();
      return app;
    },

    /* support */
    createTicket: function (payload) {
      var t = {
        id: "TCK-" + (4100 + state.tickets.length + 1),
        category: payload.category,
        name: payload.name,
        phone: payload.phone,
        subject: payload.subject,
        body: payload.body,
        status: "open",
        createdAt: new Date().toISOString().slice(0, 10)
      };
      state.tickets.unshift(t);
      notify();
      return t;
    },
    resolveTicket: function (id) {
      var t = state.tickets.find(function (x) { return x.id === id; });
      if (t) { t.status = "answered"; notify(); }
    },

    /* training */
    enrollTraining: function (programId) {
      if (state.enrollments.some(function (e) { return e.programId === programId; })) return null;
      var p = window.FA.spec.trainingPrograms.find(function (x) { return x.id === programId; });
      var en = {
        programId: programId,
        titleAr: p.arTitle, titleEn: p.enTitle,
        status: "enrolled",
        certificateCode: null,
        enrolledAt: new Date().toISOString().slice(0, 10)
      };
      state.enrollments.unshift(en);
      notify();
      return en;
    },
    completeTraining: function (programId) {
      var en = state.enrollments.find(function (e) { return e.programId === programId; });
      if (!en) return null;
      en.status = "certified";
      en.certificateCode = "FA-CERT-" + programId.replace("TR-", "") + "-" + (2600 + state.enrollments.length * 7);
      state.workerOnboarding.certificate = { code: en.certificateCode, titleAr: en.titleAr, titleEn: en.titleEn };
      notify();
      return en;
    },

    /* labour exchange */
    requestExchange: function (payload) {
      var r = {
        id: "EXR-" + (700 + state.exchangeRequests.length + 1),
        listingId: payload.listingId,
        factoryName: payload.factoryName,
        contact: payload.contact,
        needed: payload.needed,
        note: payload.note,
        status: "pending",
        createdAt: new Date().toISOString().slice(0, 10)
      };
      state.exchangeRequests.unshift(r);
      notify();
      return r;
    },
    addExchangeListing: function (payload) {
      var l = {
        id: "EX-" + (310 + state.exchangeListings.length),
        factoryAr: payload.factoryAr,
        factoryEn: payload.factoryAr,
        zoneId: payload.zoneId,
        roleId: payload.roleId,
        surplus: Number(payload.surplus) || 1,
        arPeriod: payload.period,
        enPeriod: payload.period,
        arNote: payload.note,
        enNote: payload.note,
        verified: state.factoryProfile.subscribed === true
      };
      state.exchangeListings.unshift(l);
      notify();
      return l;
    },

    /* startups */
    applyStartup: function (payload) {
      var s = {
        id: "STA-" + (200 + state.startupApplications.length + 1),
        name: payload.name,
        owner: payload.owner,
        govId: "sohag",
        zoneId: payload.zoneId,
        scope: payload.scope,
        idProof: !!payload.idProof,
        locationProof: !!payload.locationProof,
        status: payload.idProof && payload.locationProof ? "review" : "incomplete",
        createdAt: new Date().toISOString().slice(0, 10)
      };
      state.startupApplications.unshift(s);
      notify();
      return s;
    },

    resetDemoData: function () {
      var lang = state.lang;
      state = buildDefaultState();
      state.lang = lang;
      notify();
    }
  };
})();
