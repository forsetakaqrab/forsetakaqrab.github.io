/* ==========================================================================
   Main Application Controller & Event Delegation
   ========================================================================== */
window.FA = window.FA || {};

(function () {
  var store = window.FA.store;

  function toast(message) {
    var root = document.getElementById("toast-root");
    if (!root) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3600);
  }

  function isEn() { return store.getState().lang === "en"; }

  var rendering = false;
  var pendingRender = false;

  /* ---------------- motion: screen transition + scroll reveal ---------------- */
  var lastView = null;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;

  function runMotion(main, fresh) {
    if (!fresh || reduceMotion) return;

    var blocks = [];
    Array.prototype.forEach.call(main.querySelectorAll("section > .container"), function (c) {
      Array.prototype.forEach.call(c.children, function (el) { blocks.push(el); });
    });

    if (!blocks.length) {
      main.classList.remove("view-enter");
      void main.offsetWidth;
      main.classList.add("view-enter");
      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    var io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -5% 0px", threshold: 0.04 });
    }

    blocks.forEach(function (el, i) {
      el.classList.add("fa-pre");
      el.style.setProperty("--fa-delay", Math.min(i, 5) * 55 + "ms");
      if (io) io.observe(el); else el.classList.add("is-in");
    });

    if (window.FA.motion && window.FA.motion.afterRender) window.FA.motion.afterRender(main);

    /* safety net: whatever is already on screen shows even if the observer misses it */
    setTimeout(function () {
      blocks.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-in");
      });
    }, 900);
  }

  function renderApp() {
    if (rendering) { pendingRender = true; return; }
    rendering = true;
    try { renderViews(); } finally { rendering = false; }
    if (pendingRender) {
      pendingRender = false;
      setTimeout(renderApp, 0);
    }
  }

  function renderViews() {
    var state = store.getState();
    var freshView = state.view !== lastView;
    lastView = state.view;
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "en" ? "ltr" : "rtl";

    var activeEl = document.activeElement;
    var activeId = activeEl && activeEl.id ? activeEl.id : null;
    var selStart = activeEl && typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : null;

    window.FA.renderNavbar();
    window.FA.renderFooter();

    var main = document.getElementById("main-content");
    if (!main) return;

    switch (state.view) {
      case "landing": main.innerHTML = window.FA.renderLandingView(); break;
      case "register": main.innerHTML = window.FA.renderRegisterChoice(); break;
      case "jury": main.innerHTML = window.FA.renderJuryView(); break;
      case "about": main.innerHTML = window.FA.renderAboutView(); break;
      case "trust": main.innerHTML = window.FA.renderTrustView(); break;
      case "numbers": main.innerHTML = window.FA.renderNumbersView(); break;
      case "demo": main.innerHTML = window.FA.renderDemoView(); break;
      case "admin": main.innerHTML = window.FA.renderAdminView(); break;
      case "facility": main.innerHTML = window.FA.renderFacilityView(); break;
      case "problem": main.innerHTML = window.FA.renderProblemView(); break;
      case "pricing": main.innerHTML = window.FA.renderPricingView(); break;
      case "trial-facility": main.innerHTML = window.FA.renderFacilityTrial(); break;
      case "bmc": main.innerHTML = window.FA.renderBmcSection(true); break;
      case "factory": main.innerHTML = window.FA.renderFactoryPortal(); break;
      case "worker":
        main.innerHTML = window.FA.renderWorkerFlow();
        /* الصفحة بتترسم الأول، وبعدها لو الموبايل سامح بالموقع بنحطه في الخلفية.
           لو مش سامح، مفيش أي سؤال بيظهر ومفيش حاجة بتستنى. */
        if (window.FA.autoLocateSilent && !store.getState().workerOnboarding.draft.gpsCaptured) {
          setTimeout(function () { window.FA.autoLocateSilent("worker"); }, 1200);
        }
        break;
      case "jobs": main.innerHTML = window.FA.renderJobsView(); break;
      case "myfile": main.innerHTML = window.FA.renderMyFileView(); break;
      case "governorates": main.innerHTML = window.FA.renderGovernoratesView(); break;
      case "idverify": main.innerHTML = window.FA.renderIdVerifyView(); break;
      case "training": main.innerHTML = window.FA.renderTrainingView(); break;
      case "support": main.innerHTML = window.FA.renderSupportView(); break;
      case "accessibility": main.innerHTML = window.FA.renderAccessibilityView(); break;
      case "exchange": main.innerHTML = window.FA.renderExchangeView(); break;
      case "startups": main.innerHTML = window.FA.renderStartupsView(); break;
      default: main.innerHTML = window.FA.renderLandingView();
    }

    if (activeId) {
      var restored = document.getElementById(activeId);
      if (restored && restored.focus) {
        restored.focus();
        if (selStart !== null && restored.setSelectionRange && restored.type === "text") {
          try { restored.setSelectionRange(selStart, selStart); } catch (e) {}
        }
      }
    }

    runMotion(main, freshView);
  }

  /* ------------------------- click delegation ------------------------- */
  document.addEventListener("click", function (e) {
    var t = e.target;

    if (t.closest("#mobile-menu-btn")) {
      var drawer = document.getElementById("mobile-drawer");
      if (drawer) drawer.classList.toggle("open");
      return;
    }

    if (t.closest("#nav-drop-btn")) {
      var panel = document.getElementById("nav-drop-panel");
      var btn = document.getElementById("nav-drop-btn");
      if (panel) {
        var open = panel.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      }
      return;
    }
    var dropPanel = document.getElementById("nav-drop-panel");
    if (dropPanel && dropPanel.classList.contains("open") && !t.closest("#nav-drop")) {
      dropPanel.classList.remove("open");
    }

    var navBtn = t.closest("[data-nav]");
    if (navBtn) {
      var navTo = navBtn.getAttribute("data-nav");
      /* صفحة الوظائف تفتح دايماً على «الوظائف المتاحة»، مش على آخر تبويب */
      if (navTo === "jobs") store.setJobsTab("browse");
      store.setView(navTo);
      var d = document.getElementById("mobile-drawer");
      if (d) d.classList.remove("open");
      return;
    }

    if (t.closest('[data-action="go-landing"]')) { store.setView("landing"); return; }

    if (t.closest('[data-action="go-my-work"]')) {
      store.setJobsTab("work");
      store.setView("jobs");
      return;
    }

    if (t.closest('[data-action="go-factory-followup"]')) {
      store.setFactoryTab("followup");
      store.setView("factory");
      return;
    }

    if (t.closest('[data-action="toggle-theme"]')) {
      if (window.FA.theme && window.FA.theme.toggle) window.FA.theme.toggle();
      return;
    }

    if (t.closest('[data-action="toggle-lang"]')) {
      store.setLanguage(store.getState().lang === "ar" ? "en" : "ar");
      return;
    }

    if (t.closest('[data-action="scroll-start"]')) {
      if (store.getState().view !== "landing") {
        store.setView("landing", "start-here");
      } else {
        var sh = document.getElementById("start-here");
        if (sh) sh.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      var md0 = document.getElementById("mobile-drawer");
      if (md0) md0.classList.remove("open");
      return;
    }

    if (t.closest('[data-action="start-factory"]')) {
      store.setFactoryTab("profile");
      store.setView("factory");
      return;
    }

    if (t.closest('[data-action="quick-post-request"]')) {
      store.setFactoryTab("post");
      store.setView("factory");
      return;
    }

    if (t.closest('[data-action="scroll-bmc"]')) {
      if (store.getState().view !== "landing") store.setView("landing", "bmc-section");
      else {
        var bmc = document.getElementById("bmc-section");
        if (bmc) bmc.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    var planBtn = t.closest('[data-action="select-plan"]');
    if (planBtn) {
      store.setFactoryTab("post");
      store.setView("factory");
      toast(isEn() ? "Plan selected — complete the factory file, then publish." : "تم اختيار الباقة — أكمل ملف المنشأة ثم انشر الطلب.");
      return;
    }

    var howBtn = t.closest("[data-how-step]");
    if (howBtn) { store.setHowStep(Number(howBtn.getAttribute("data-how-step"))); return; }

    var bmcModeBtn = t.closest("[data-bmc-mode]");
    if (bmcModeBtn) { store.setBmcMode(bmcModeBtn.getAttribute("data-bmc-mode")); return; }

    var bmcBlockBtn = t.closest("[data-bmc-id]");
    if (bmcBlockBtn) { store.selectBmcBlock(bmcBlockBtn.getAttribute("data-bmc-id")); return; }


  /* بعد ما تدوس على تبويب في «المزيد»: افتح المزيد وروح للقسم اللي التبويب بيقوله */
  function faGotoPortalTab(tabKey) {
    var map = { profile: "بياناتك", post: "انشر طلبك", matching: "المرشحين" };
    var want = map[tabKey];
    if (want) {
      var hs = document.querySelectorAll("#main-content .simple-step h2");
      for (var i = 0; i < hs.length; i++) {
        if (hs[i].textContent.trim() === want) {
          var step = hs[i].closest(".simple-step") || hs[i];
          step.style.scrollMarginTop = "70px";
          step.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }
    }
    var det = document.querySelector("#main-content details.portal-more");
    if (det && !det.open) det.open = true;
    var body = document.getElementById("portal-tab-body");
    if (body) {
      body.style.scrollMarginTop = "70px";
      body.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

    var portalTab = t.closest("[data-portal-tab]");
    if (portalTab) {
      var tabKey = portalTab.getAttribute("data-portal-tab");
      store.setFactoryTab(tabKey);
      setTimeout(function () { faGotoPortalTab(tabKey); }, 140);
      return;
    }

    var jobsTab = t.closest("[data-jobs-tab]");
    if (jobsTab) { store.setJobsTab(jobsTab.getAttribute("data-jobs-tab")); return; }

    var selReq = t.closest("[data-select-req]");
    if (selReq) { store.selectRequest(selReq.getAttribute("data-select-req")); toast(isEn() ? "Pipeline loaded." : "تم عرض مسار التوظيف للطلب."); return; }

    if (t.closest('[data-action="reset-filters"]')) { store.resetFilters(); return; }
    if (t.closest('[data-action="reset-job-filters"]')) { store.resetJobFilters(); return; }

    var markazPick = t.closest("[data-markaz-pick]");
    if (markazPick) {
      store.updateJobFilters({ zoneId: markazPick.getAttribute("data-markaz-pick") });
      store.setView("jobs");
      return;
    }

    var verifyBtn = t.closest('[data-action="verify-worker"]');
    if (verifyBtn) { store.verifyWorker(verifyBtn.getAttribute("data-worker-id")); toast(isEn() ? "Worker ID verified." : "تم التحقق من هوية الموظف."); return; }

    var pipeBtn = t.closest("[data-pipeline-action]");
    if (pipeBtn) {
      var stage = pipeBtn.getAttribute("data-pipeline-action");
      store.updateCandidatePipeline(pipeBtn.getAttribute("data-worker-id"), store.getState().selectedRequestId, stage);
      var mAr = stage === "contacted" ? "تم تسجيل التواصل مع المرشح." : stage === "attended" ? "تم تسجيل حضور المقابلة." : "تم تأكيد التعيين.";
      var mEn = stage === "contacted" ? "Contact recorded." : stage === "attended" ? "Interview attendance recorded." : "Hired.";
      toast(isEn() ? mEn : mAr);
      return;
    }

    var rateBtn = t.closest("[data-rate-worker]");
    if (rateBtn) {
      store.setCandidateRating(rateBtn.getAttribute("data-rate-worker"), Number(rateBtn.getAttribute("data-rating")));
      toast(isEn() ? "Quality rating saved." : "تم حفظ تقييم الجودة.");
      return;
    }

    /* ---------------- post-placement follow-up ---------------- */
    var fuGoto = t.closest("[data-fu-goto]");
    if (fuGoto) {
      var gotoId = fuGoto.getAttribute("data-fu-goto");
      store.setFactoryTab("followup");
      store.openFollowUp(gotoId);
      setTimeout(function () {
        var el = document.getElementById("fu-" + gotoId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
      return;
    }

    var fuOpenRate = t.closest("[data-fu-open-rate]");
    if (fuOpenRate) {
      store.setFollowUpUI({
        openRate: fuOpenRate.getAttribute("data-fu-open-rate"),
        openReport: null,
        side: fuOpenRate.getAttribute("data-fu-side") || "factory"
      });
      return;
    }

    var fuOpenReport = t.closest("[data-fu-open-report]");
    if (fuOpenReport) {
      store.setFollowUpUI({
        openReport: fuOpenReport.getAttribute("data-fu-open-report"),
        openRate: null,
        side: fuOpenReport.getAttribute("data-fu-side") || "factory"
      });
      return;
    }

    var fuRate = t.closest("[data-fu-rate]");
    if (fuRate) {
      store.setRateDraft(
        fuRate.getAttribute("data-fu-rate"),
        fuRate.getAttribute("data-fu-dim"),
        fuRate.getAttribute("data-fu-value")
      );
      return;
    }

    var fuSave = t.closest("[data-fu-save-rate]");
    if (fuSave) {
      var saveId = fuSave.getAttribute("data-fu-save-rate");
      var saveSide = fuSave.getAttribute("data-fu-side") || "factory";
      var rateDraft = (store.getState().followUpUI.rateDraft || {})[saveId] || {};
      var rated = store.setPlacementRating(saveId, saveSide, rateDraft);
      toast(rated
        ? (isEn() ? "Rating saved — it feeds the score on the other side." : "التقييم اتحفظ — وبيتحسب في درجة الطرف التاني.")
        : (isEn() ? "Give all four marks first." : "اختار الأربع علامات الأول."));
      return;
    }

    if (t.closest("[data-fu-cancel]")) {
      store.setFollowUpUI({ openRate: null, openReport: null });
      return;
    }

    var fuAction = t.closest("[data-fu-platform]");
    if (fuAction) {
      var actionId = fuAction.getAttribute("data-fu-platform");
      var actionReport = fuAction.getAttribute("data-fu-report-id");
      var applied = store.applyPlatformAction(actionReport, actionId);
      var act = window.FA.follow.actionById(actionId);
      if (applied && act) {
        toast((isEn() ? "The platform acted: " : "المنصة نفّذت إجراء: ") + (isEn() ? act.en : act.ar));
      }
      return;
    }

    if (t.closest('[data-action="facility-trial-run"]')) {
      if (window.FA.facilityTrial) window.FA.facilityTrial.run();
      return;
    }

    if (t.closest('[data-action="facility-trial-reset"]')) {
      if (window.FA.facilityTrial) window.FA.facilityTrial.reset();
      return;
    }

    if (t.closest('[data-action="start-worker-trial"]')) {
      store.startWorkerTrial();
      store.setView("worker");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    var typeBtn = t.closest("[data-work-type]");
    if (typeBtn) {
      var picked = typeBtn.getAttribute("data-work-type");
      var patch = { workType: picked };
      /* each type starts from its own sensible default */
      if (picked === "daily" && !store.getState().workerOnboarding.draft.daysPerWeek) patch.daysPerWeek = 3;
      if (picked === "student" && !store.getState().workerOnboarding.draft.studyTime) patch.studyTime = "morning";
      store.updateWorkerDraft(patch);
      return;
    }

    if (t.closest('[data-action="change-work-type"]')) {
      store.updateWorkerDraft({ workType: "" });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (t.closest('[data-action="exit-worker-trial"]')) {
      store.exitWorkerTrial();
      store.setView("landing");
      return;
    }

    if (t.closest('[data-action="demo-lock"]')) {
      window.FA.lockDemo();
      store.setView("demo");
      toast(isEn() ? "Locked." : "اتقفل.");
      return;
    }

    if (t.closest('[data-action="admin-lock"]')) {
      store.setAdminOpen(false);
      toast(isEn() ? "Closed." : "اتقفلت.");
      return;
    }

    if (t.closest('[data-action="submit-worker"]')) {
      var trialNow = !!store.getState().workerOnboarding.draft.trial;
      var w = store.submitWorkerProfile(trialNow);
      if (w) window.scrollTo({ top: 0, behavior: "smooth" });
      toast(w
        ? (trialNow
            ? (isEn() ? "Trial: these matches are examples, nothing was saved." : "تجربة: المنشآت دي أمثلة، ومفيش حاجة اتحفظت.")
            : (isEn() ? "Profile saved and matched." : "تم حفظ الملف وتشغيل المطابقة."))
        : (isEn() ? "Fix the highlighted fields first." : "يرجى تصحيح الحقول المحددة أولاً."));
      return;
    }

    if (t.closest('[data-action="reset-worker-flow"]')) { store.resetWorkerOnboarding(); return; }
    if (t.closest('[data-action="reset-demo"]')) { store.resetDemoData(); toast(isEn() ? "Sample data restored." : "تمت استعادة البيانات التجريبية."); return; }

    if (t.closest('[data-action="add-prev-field"]')) { store.addPrevField(); return; }

    var pwDel = t.closest('[data-action="remove-prev-field"]');
    if (pwDel) { store.removePrevField(Number(pwDel.getAttribute("data-index"))); return; }

    var avail = t.closest('[data-action="set-availability"]');
    if (avail) {
      var id = avail.getAttribute("data-value");
      store.updateWorkerDraft({
        availability: id,
        availableNow: id === "immediate",
        availabilityUpdatedAt: new Date().toISOString().slice(0, 10)
      });
      return;
    }

    var leaveBtn = t.closest('[data-action="set-leave-reason"]');
    if (leaveBtn) {
      store.updateWorkerDraft({ leaveReason: leaveBtn.getAttribute("data-value") });
      return;
    }

    var confirmAvail = t.closest('[data-action="confirm-availability"]');
    if (confirmAvail) {
      var cw = store.confirmAvailability(confirmAvail.getAttribute("data-worker-id") || null);
      toast(cw
        ? (isEn() ? "Thanks — your availability is confirmed for the next 14 days." : "تمام — توافرك اتأكد لمدة ١٤ يوم.")
        : (isEn() ? "No profile to confirm yet." : "مفيش ملف لتأكيد التوافر."));
      return;
    }

    var reasonBtn = t.closest('[data-action="set-need-reason"]');
    if (reasonBtn) {
      store.getState().needReasonDraft = reasonBtn.getAttribute("data-value");
      document.querySelectorAll('[data-action="set-need-reason"]').forEach(function (b) {
        b.classList.toggle("active", b === reasonBtn);
      });
      var hidden = document.getElementById("req-reason");
      if (hidden) hidden.value = reasonBtn.getAttribute("data-value");
      reqDraft()["req-reason"] = reasonBtn.getAttribute("data-value");
      store.save();
      return;
    }

    if (t.closest('[data-action="edit-my-profile"]')) {
      /* he reopens his own record on this phone and corrects it: the same row
         is updated, the unique national number never makes a second one */
      var wo = store.getState().workerOnboarding;
      if (wo.submittedWorkerId) {
        wo.editRef = wo.submittedWorkerId;
        wo.editKey = null;
        try {
          var mine = JSON.parse(localStorage.getItem("forsatak_my_worker") || "{}");
          wo.editKey = mine[wo.editRef] || null;
        } catch (e) {}
        wo.submittedWorkerId = null;
        wo.errors = [];
        store.updateWorkerDraft({});
      }
      return;
    }

    if (t.closest('[data-action="show-photo-uploads"]')) {
      /* correcting a file: the three photos are already on record, so the
         uploads stay folded away until he asks to change them */
      var pu = document.getElementById("photo-uploads");
      if (pu) pu.hidden = !pu.hidden;
      return;
    }

    if (t.closest('[data-action="send-otp"]')) {
      var code = String(Math.floor(100000 + Math.random() * 900000));
      store.getState().factoryOtpCode = code;
      store.updateFactory({ officerOtpSent: true, officerOtp: "" });
      toast(isEn() ? "Simulated OTP sent. Demo code: " + code : "تم إرسال رمز محاكاة. الرمز التجريبي: " + code);
      return;
    }

    if (t.closest('[data-action="verify-otp"]')) {
      var stt = store.getState();
      if (String(stt.factoryProfile.officerOtp) === String(stt.factoryOtpCode) && stt.factoryProfile.officerOtp) {
        store.updateFactory({ officerVerified: true });
        toast(isEn() ? "Officer mobile verified (simulated)." : "تم تأكيد جوال المسؤول (محاكاة).");
      } else toast(isEn() ? "Wrong code — use the demo code shown." : "الرمز غير صحيح — استخدم الرمز التجريبي الظاهر.");
      return;
    }

    if (t.closest('[data-action="capture-gps"]')) {
      autoLocate(t.closest('[data-action="capture-gps"]').getAttribute("data-gps-scope"), false);
      return;
    }

    if (t.closest('[data-action="pass-skill-test"]')) {
      var boxes = document.querySelectorAll("[data-skill-task]");
      var allChecked = boxes.length > 0;
      boxes.forEach(function (b) { if (!b.checked) allChecked = false; });
      if (!allChecked) { toast(isEn() ? "Tick every task you can do alone." : "أقر بكل المهام التي تجيدها بمفردك."); return; }
      store.updateWorkerDraft({ skillTestPassed: true });
      return;
    }

    if (t.closest('[data-action="run-id-check"]')) {
      var dd = store.getState().workerOnboarding.draft;
      if (!dd.idFront || !dd.idBack || !dd.selfie) { toast(isEn() ? "Upload the two sides of the card and your photo first." : "ارفع وش وظهر البطاقة وصورتك الأول."); return; }
      if (!/^[0-9]{14}$/.test(dd.nationalId || "")) { toast(isEn() ? "Enter the 14-digit national ID." : "أدخل الرقم القومي 14 رقماً."); return; }
      store.updateWorkerDraft({ idChecked: true, liveness: true });
      toast(isEn() ? "ID and face match passed (simulated)." : "تم التحقق من الهوية ومطابقة الوجه (محاكاة).");
      return;
    }

    if (t.closest('[data-action="run-registry-check"]')) {
      var fp = store.getState().factoryProfile;
      if (!fp.registryNo || !fp.registryFile || !fp.taxFile) { toast(isEn() ? "Enter the registry number and attach both files." : "أدخل رقم السجل وأرفق الملفين."); return; }
      store.updateFactory({ registryChecked: true });
      toast(isEn() ? "Registry & activity matched (simulated)." : "تم مطابقة السجل والنشاط (محاكاة).");
      return;
    }

    var approveBtn = t.closest('[data-action="approve-request"]');
    if (approveBtn) {
      store.setRequestStatus(approveBtn.getAttribute("data-request-id"), "matching");
      toast(isEn() ? "Request approved and published to workers (simulated review)." : "تم اعتماد الطلب ونشره للموظفين (مراجعة محاكاة).");
      return;
    }

    if (t.closest('[data-action="pay-subscription"]')) {
      store.updateFactory({ subscribed: true });
      toast(isEn() ? "Package activated (simulated payment)." : "تم تفعيل الباقة (محاكاة دفع).");
      return;
    }

    var removePhoto = t.closest("[data-upload-remove]");
    if (removePhoto) {
      var idx = Number(removePhoto.getAttribute("data-upload-remove"));
      var photos = (store.getState().factoryProfile.photos || []).slice();
      if (!isNaN(idx)) photos.splice(idx, 1);
      store.updateFactory({ photos: photos });
      return;
    }

    var clearBtn = t.closest("[data-upload-clear]");
    if (clearBtn) {
      var name = clearBtn.getAttribute("data-upload-clear");
      if (name === "photos") store.updateFactory({ photos: [] });
      else if (["logo", "registryFile", "taxFile", "authorizationLetter"].indexOf(name) !== -1) {
        var patch = {}; patch[name] = null; store.updateFactory(patch);
      } else {
        var p2 = {}; p2[name] = null; store.updateWorkerDraft(p2);
      }
      return;
    }

    var realApply = t.closest("[data-apply-real]");
    if (realApply) {
      var mw = window.FA.apps ? window.FA.apps.myWorker() : null;
      if (!mw) {
        toast(isEn() ? "Register your profile first (about 3 minutes), then apply." : "سجّل ملفك الأول (3 دقايق) وبعدها قدّم.");
        store.setView("worker");
        return;
      }
      var realJobId = realApply.getAttribute("data-apply-real");
      realApply.disabled = true;
      window.FA.apps.apply(realJobId, function (r) {
        var ok = r && r.ok && r.data && r.data.ok;
        var why = r && r.data && r.data.error;
        if (ok) toast(isEn() ? "Your application reached the facility." : "طلبك وصل للمنشأة.");
        else if (why === "already") toast(isEn() ? "You already applied to this job." : "انت قدّمت على الوظيفة دي قبل كده.");
        else { realApply.disabled = false; toast(isEn() ? "Could not send it. Try again." : "مش قادر أبعت الطلب. جرّب تاني."); }
        window.FA.apps.listMine(function () { store.refresh(); }, true);
      });
      return;
    }

    var applyBtn = t.closest("[data-apply-job]");
    if (applyBtn) {
      var d3 = store.getState().workerOnboarding.draft;
      if (!d3.nameAr || !/^01[0125][0-9]{8}$/.test(String(d3.phone || "").replace(/\s/g, ""))) {
        toast(isEn() ? "Register your profile first (name + mobile number)." : "سجّل ملفك أولاً (الاسم + رقم الموبايل).");
        store.setView("worker");
        return;
      }
      var app = store.applyToJob(applyBtn.getAttribute("data-apply-job"));
      toast(app ? (isEn() ? "Application sent to the factory." : "تم إرسال الطلب إلى المنشأة.") : (isEn() ? "Already applied." : "تم التقديم مسبقاً."));
      return;
    }

    var enrollBtn = t.closest("[data-enroll]");
    if (enrollBtn) {
      var pid = enrollBtn.getAttribute("data-enroll");
      var prog = (window.FA.spec.trainingPrograms || []).filter(function (p) { return String(p.id) === String(pid); })[0];
      var rq = window.FA.requests;
      if (!rq) { toast(isEn() ? "Try again in a moment." : "جرب تاني بعد لحظة."); return; }
      if (!rq.who().ref) { toast(isEn() ? "Register as a worker first, then join the program." : "سجّل كموظف الأول وبعدين التحق بالبرنامج."); return; }
      enrollBtn.disabled = true;
      rq.submitTraining(pid, prog ? (isEn() ? prog.enTitle : prog.arTitle) : pid, function (r) {
        var ok = r && r.ok && r.data && r.data.ok;
        toast(ok ? (isEn() ? "Request sent to the platform." : "تم إرسال الطلب للمنصة.") : (isEn() ? "Could not send the request." : "مقدرناش نرسل الطلب، جرب تاني."));
        if (!ok) enrollBtn.disabled = false;
      });
      return;
    }

    var compBtn = t.closest("[data-complete-training]");
    if (compBtn) {
      var cert = store.completeTraining(compBtn.getAttribute("data-complete-training"));
      toast(cert ? (isEn() ? "Certificate issued (demo): " + cert.certificateCode : "تم إصدار الشهادة (تجريبي): " + cert.certificateCode) : "");
      return;
    }

    var resolveBtn = t.closest("[data-resolve-ticket]");
    if (resolveBtn) { store.resolveTicket(resolveBtn.getAttribute("data-resolve-ticket")); return; }

    var exReq = t.closest("[data-exchange-request]");
    if (exReq) {
      var listing = store.getState().exchangeListings.find(function (l) { return l.id === exReq.getAttribute("data-exchange-request"); });
      store.requestExchange({
        listingId: listing.id,
        factoryName: isEn() ? listing.factoryEn : listing.factoryAr,
        contact: store.getState().factoryProfile.officerName || "—",
        needed: listing.surplus,
        note: ""
      });
      toast(isEn() ? "Request sent to the offering plant." : "تم إرسال الطلب إلى المنشأة المعروض.");
      return;
    }
  });

  /* ---- نموذج نشر الطلب: الإجابات تتحفظ عشان ما تضيعش لما الشاشة تتحدث ----
     الشاشة بتتبني من جديد بعد أي تحديث أو تبديل تاب، والخانات اللي بتتكتب
     ما كانش ليها مكان في الحالة، فكان كل اللي اتكتب بيضيع ويرجع فاضي. */
  var REQ_FIELDS = {
    "req-title": "title", "req-role": "roleId", "req-count": "neededCount", "req-exp": "experienceId",
    "req-skills": "skills", "req-reason": "needReason", "req-salary": "salary", "req-salarytype": "salaryType",
    "req-hours": "hours", "req-shift": "shiftId", "req-start": "startDate", "req-receiver": "receiver",
    "req-address": "interviewAddress", "req-zone": "zoneId", "req-notes": "notes"
  };
  var REQ_LABELS = {
    title: "المسمى الوظيفي", roleId: "التخصص", neededCount: "العدد المطلوب", skills: "المهارات الأساسية",
    needReason: "سبب الحاجة للموظفين", salary: "قيمة الأجر", hours: "ساعات العمل", shiftId: "نظام الورديات",
    startDate: "تاريخ استلام العمل", receiver: "مسؤول الاستقبال في المقابلة", interviewAddress: "عنوان المقابلة",
    govId: "المحافظة", zoneId: "المركز"
  };

  function reqDraft() {
    var st = store.getState();
    if (!st.requestDraft) st.requestDraft = {};
    return st.requestDraft;
  }

  function restoreReqDraft() {
    var st = store.getState();
    if (st.view !== "factory" || st.factoryTab !== "post") return;
    var form = document.getElementById("post-request-form");
    if (!form) return;
    var rd = st.requestDraft || {};
    Object.keys(REQ_FIELDS).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var v = rd[id];
      if (v === undefined || v === null) return;
      if (String(el.value) !== String(v)) el.value = v;
    });
    var tr = form.querySelector('[name="transport"]');
    if (tr && rd.transport !== undefined) tr.checked = !!rd.transport;
    var ins = form.querySelector('[name="insurance"]');
    if (ins && rd.insurance !== undefined) ins.checked = !!rd.insurance;
    Array.prototype.forEach.call(form.querySelectorAll('[data-action="set-need-reason"]'), function (b) {
      b.classList.toggle("active", !!rd["req-reason"] && b.getAttribute("data-value") === rd["req-reason"]);
    });
  }

  /* ملف المنشأة يتسجل على المنصة، مش في المتصفح بس، عشان ما يضيعش لو غيّر تليفونه */
  var facSaveTimer = null, facLoaded = false;
  function facilityRefNow() {
    var st = store.getState();
    var p = st.factoryProfile || {};
    return p.regRef || ((st.requests || [])[0] || {}).id || "";
  }
  function scheduleFacilitySave() {
    if (!window.FA.cloud || !window.FA.cloud.saveFacilityProfile) return;
    clearTimeout(facSaveTimer);
    facSaveTimer = setTimeout(function () {
      var p = store.getState().factoryProfile || {};
      var ref = facilityRefNow();
      if (!ref) return;
      var rec = {};
      ["nameAr", "activityAr", "address", "gpsCaptured", "gpsLat", "gpsLng", "officerName", "officerPhone", "currentWorkers", "zoneId", "facilityType"].forEach(function (k) {
        if (p[k] !== undefined) rec[k] = p[k];
      });
      window.FA.cloud.saveFacilityProfile(ref, rec, function () {});
    }, 1200);
  }
  /* البيانات المعروفة لمنشأة عوني: بتتحط مرة واحدة لو الملف فاضي */
  var FACILITY_SEED = {
    "REQ-1043": {
      nameAr: "مصنع عوني لتجارة الأدوات المنزلية",
      activityAr: "تجارة الأدوات المنزلية",
      officerName: "عوني عادل",
      officerPhone: "01141955869",
      currentWorkers: 1
    }
  };

  function loadFacilityOnce() {
    if (facLoaded || !window.FA.cloud || !window.FA.cloud.loadFacilityProfile) return;
    var ref = facilityRefNow();
    if (!ref) return;
    facLoaded = true;
    window.FA.cloud.loadFacilityProfile(ref, function (rec) {
      var patch = {};
      if (rec && typeof rec === "object") {
        Object.keys(rec).forEach(function (k) {
          if (rec[k] !== undefined && rec[k] !== null && rec[k] !== "") patch[k] = rec[k];
        });
      }
      var p = store.getState().factoryProfile || {};
      if (!p.nameAr && !patch.nameAr && FACILITY_SEED[ref]) {
        var seed = FACILITY_SEED[ref];
        Object.keys(seed).forEach(function (k) { if (!p[k]) patch[k] = seed[k]; });
      }
      if (Object.keys(patch).length) { store.updateFactory(patch); scheduleFacilitySave(); }
    });
  }

  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (store.getState().view === "factory") loadFacilityOnce();
      restoreReqDraft();
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ------------------------- input / change ------------------------- */
  document.addEventListener("input", function (e) {
    var t = e.target;

    if (t.id && REQ_FIELDS[t.id]) { reqDraft()[t.id] = t.value; store.save(); return; }
    if (t.name === "transport" || t.name === "insurance") { reqDraft()[t.name] = t.checked; store.save(); return; }

    if (t.id === "bulk-count") { store.setBulkWorkersCount(t.value); return; }
    if (t.id === "filter-search") { store.updateFilters({ search: t.value }); return; }
    if (t.id === "job-search") { store.updateJobFilters({ search: t.value }); return; }

    var pIdx = t.getAttribute("data-prev-index");
    if (pIdx !== null) {
      var pKey = t.getAttribute("data-prev-key");
      var pd = store.getState().workerOnboarding.draft;
      if (!Array.isArray(pd.prevFields)) pd.prevFields = [{ roleId: "", years: "", unit: "years" }];
      var pRow = pd.prevFields[Number(pIdx)];
      if (!pRow) { pRow = { roleId: "", years: "", unit: "years" }; pd.prevFields[Number(pIdx)] = pRow; }
      pRow[pKey] = t.value;
      store.save();
      return;
    }

    /* a typed answer that has to become an id: resolve it without re-rendering,
       so the field keeps the caret and the save button keeps its click */
    var wPick = t.getAttribute("data-worker-pick");
    if (wPick && window.FA.workerResolve) {
      var pickPatch = window.FA.workerResolve(wPick, t.value);
      if (pickPatch) {
        var pd = store.getState().workerOnboarding.draft;
        for (var pk in pickPatch) {
          if (Object.prototype.hasOwnProperty.call(pickPatch, pk)) pd[pk] = pickPatch[pk];
        }
        store.save();
        /* المركز بيحدد القرى اللي تحته: تتغير في نفس اللحظة بدل ما تفضل قرى المركز القديم */
        if (wPick === "zone" && window.FA.refreshVillages) window.FA.refreshVillages();
        return;
      }
    }

    var wField = t.getAttribute("data-worker-field");
    if (wField) {
      var patch = {};
      if (t.type === "checkbox") patch[wField] = t.checked;
      else if (t.type === "range" || t.type === "number") {
        var num = t.value === "" ? "" : Number(t.value);
        patch[wField] = num;
        if (wField === "experienceYears") patch.lastFactory = store.getState().workerOnboarding.draft.lastFactory || "";
        var label = t.closest(".form-group") && t.closest(".form-group").querySelector("label strong");
        if (label) label.textContent = t.value;
      } else patch[wField] = t.value;
      if (t.type === "checkbox" && wField === "skillTestPassed" && t.checked) {
        var sk = (window.FA.spec.skillTasks || {})[store.getState().workerOnboarding.draft.roleId];
        patch.skillTasksConfirmed = sk ? (store.getState().lang === "en" ? sk.en : sk.ar) : [];
      }
      if (t.type === "checkbox") store.updateWorkerDraft(patch);
      else {
        /* keep typing smooth: write straight into the draft, no re-render */
        var d = store.getState().workerOnboarding.draft;
        Object.assign(d, patch);
        store.getState().workerOnboarding.errors = [];
      }
      return;
    }

    var fField = t.getAttribute("data-factory-field");
    if (fField) {
      var fpatch = {};
      if (t.type === "checkbox") fpatch[fField] = t.checked;
      else if (t.type === "number") fpatch[fField] = Number(t.value) || 0;
      else fpatch[fField] = t.value;
      if (t.type === "checkbox") store.updateFactory(fpatch);
      else Object.assign(store.getState().factoryProfile, fpatch);
      scheduleFacilitySave();
      return;
    }

    var otpField = t.getAttribute("data-otp-field");
    if (otpField) {
      var scopeBox = t.closest(".otp-box");
      var isFactory = scopeBox && scopeBox.closest(".card") && document.querySelector('[data-portal-tab="profile"].active');
      if (isFactory) store.getState().factoryProfile[otpField] = t.value;
      else store.getState().workerOnboarding.draft[otpField] = t.value;
      return;
    }
  });

  document.addEventListener("change", function (e) {
    var t = e.target;

    if (t.id && REQ_FIELDS[t.id]) { reqDraft()[t.id] = t.value; store.save(); return; }
    if (t.name === "transport" || t.name === "insurance") { reqDraft()[t.name] = t.checked; store.save(); return; }

    if (t.id === "fu-worker-switch") { store.setActiveWorker(t.value); return; }

    if (t.id === "active-request-select") { store.selectRequest(t.value); return; }
    if (t.id === "filter-zone") { store.updateFilters({ zoneId: t.value }); return; }
    if (t.id === "filter-distance") { store.updateFilters({ maxDistanceKm: t.value }); return; }
    if (t.id === "filter-sort") { store.updateFilters({ sortBy: t.value }); return; }
    if (t.id === "filter-verified") { store.updateFilters({ verifiedOnly: t.checked }); return; }
    if (t.id === "job-zone") { store.updateJobFilters({ zoneId: t.value }); return; }
    if (t.id === "job-role") { store.updateJobFilters({ roleId: t.value }); return; }
    if (t.id === "job-shift") { store.updateJobFilters({ shiftId: t.value }); return; }
    if (t.id === "job-salary") { store.updateJobFilters({ minSalary: t.value }); return; }

    var up = t.getAttribute("data-upload");
    if (up && t.files && t.files[0]) {
      var file = t.files[0];
      var kind = file.type.indexOf("video") === 0 ? "video" : file.type === "application/pdf" ? "pdf" : "image";
      var val = { name: file.name, sizeKb: Math.round(file.size / 1024), kind: kind, previewUrl: kind === "image" ? URL.createObjectURL(file) : null };
      if (up === "photos") {
        var cur = (store.getState().factoryProfile.photos || []).slice();
        Array.prototype.slice.call(t.files).forEach(function (f) {
          var k = f.type === "application/pdf" ? "pdf" : "image";
          cur.push({ name: f.name, sizeKb: Math.round(f.size / 1024), kind: k, previewUrl: k === "image" ? URL.createObjectURL(f) : null });
        });
        store.updateFactory({ photos: cur.slice(0, 8) });
        return;
      }
      else if (["logo", "registryFile", "taxFile", "authorizationLetter"].indexOf(up) !== -1) {
        var fp = {}; fp[up] = val; store.updateFactory(fp);
      } else {
        var wp = {}; wp[up] = val; store.updateWorkerDraft(wp);
      }
      return;
    }

    var wField = t.getAttribute("data-worker-field");
    if (wField) {
      var val = t.type === "checkbox" ? t.checked : (t.type === "number" ? Number(t.value) : t.value);
      if (t.type === "checkbox" || t.tagName === "SELECT") {
        var patch = {}; patch[wField] = val;
        var wd = store.getState().workerOnboarding.draft;
        if (wField === "sameAsCard" && val === "yes" && wd.cardAddress) patch.city = wd.cardAddress;
        if (wField === "nationalId") {
          var dec = store.decodeNid(val);
          if (dec) { patch.birthDate = dec.birthDate; patch.gender = dec.gender; }
        }
        store.updateWorkerDraft(patch);
      } else {
        store.getState().workerOnboarding.draft[wField] = val;
        store.save();
      }
      return;
    }

    var fField = t.getAttribute("data-factory-field");
    if (fField) {
      var fval = t.type === "checkbox" ? t.checked : (t.type === "number" ? Number(t.value) || 0 : t.value);
      if (t.type === "checkbox" || t.tagName === "SELECT") {
        var fp2 = {}; fp2[fField] = fval; store.updateFactory(fp2);
        scheduleFacilitySave();
      } else {
        store.getState().factoryProfile[fField] = fval;
        store.save();
      }
      return;
    }

    if (t.id === "req-count") updateSanity(t.value);
  });

  function updateSanity(count) {
    var box = document.querySelector(".sanity-box");
    if (!box) return;
    var p = store.getState().factoryProfile;
    var s = store.sanityCheck(p, count);
    var en = isEn();
    box.classList.toggle("warn", s.status === "review");
    box.innerHTML = '<strong>' + (en ? "Headcount sanity check" : "فحص نسبة التناسب بين حجم المنشأة والعدد المطلوب") + ' ' + window.FA.vfy.simBadge(en, en ? "Auto check" : "فحص آلي") + '</strong>' +
      '<p>' + (en ? "Current workers: " : "عدد الموظفين الحالي: ") + (p.currentWorkers || 0) +
      (en ? " — requested now: " : " — المطلوب في هذا الطلب: ") + (count || 0) +
      (en ? " — ratio " : " — النسبة ") + (s.ratio === 99 ? "—" : s.ratio.toFixed(1) + "×") + '</p>' +
      '<p class="muted-sm">' + (s.status === "review"
        ? (en ? "This request exceeds the plant-size ratio and will be held for review before publishing."
              : "هذا الطلب يتجاوز نسبة التناسب مع حجم المنشأة، وسيُعلَّق للمراجعة قبل النشر.")
        : (en ? "Within the normal ratio — the request can be published."
              : "داخل النسبة الطبيعية — يمكن نشر الطلب.")) + '</p>';
  }

  /* ------------------------- submits ------------------------- */
  document.addEventListener("submit", function (e) {
    var form = e.target;
    e.preventDefault();
    var en = isEn();

    var fuReport = form.getAttribute("data-fu-report");
    if (fuReport) {
      var ffd = new FormData(form);
      var fuReason = ffd.get("reason");
      var fuDetail = String(ffd.get("detail") || "").trim();
      if (!fuReason || !fuDetail) {
        toast(en ? "Choose the reason and write what happened." : "اختار السبب واكتب اللي حصل.");
        return;
      }
      store.setFollowUpUI({ openReport: null });
      var sent = store.openFollowUpReport({
        placementId: fuReport,
        by: form.getAttribute("data-fu-side") || "factory",
        reasonId: fuReason,
        detail: fuDetail
      });
      toast(sent
        ? (en ? "Report " + sent.id + " is with the platform. The platform acts on it." : "البلاغ " + sent.id + " عند المنصة، وهي اللي هتتحرك.")
        : (en ? "Could not send the report." : "البلاغ مابعتش."));
      return;
    }

    if (form.id === "post-request-form") {
      var fd = new FormData(form);
      var state = store.getState();
      var missing = [];
      ["title", "roleId", "neededCount", "skills", "needReason", "salary", "hours", "shiftId", "startDate", "receiver", "interviewAddress", "govId", "zoneId"].forEach(function (k) {
        var val = fd.get(k);
        if (!val || String(val).trim() === "") missing.push(k);
      });
      if (missing.length) {
        state.factoryErrors = missing.map(function (k) { return { field: k, msg: (en ? "Required field: " : "حقل إلزامي: ") + (REQ_LABELS[k] || k) }; });
        var names = missing.slice(0, 3).map(function (k) { return REQ_LABELS[k] || k; }).join(en ? ", " : "، ");
        var rest = missing.length > 3 ? (en ? " and " + (missing.length - 3) + " more" : " و" + (missing.length - 3) + " كمان") : "";
        toast(en ? "Still missing: " + names + rest + "." : "ناقص: " + names + rest + ".");
        store.setFactoryTab("post");
        return;
      }
      var notReady = store.validateFactory(state.factoryProfile);
      if (notReady.length) {
        state.factoryErrorsShown = true;
        toast(en ? "Complete the factory file and verification first (" + notReady.length + " items)." : "أكمل ملف المنشأة والتحقق أولاً (" + notReady.length + " بنود).");
        store.setFactoryTab("profile");
        return;
      }
      state.factoryErrors = [];
      var req = store.createHiringRequest({
        roleId: fd.get("roleId"),
        neededCount: fd.get("neededCount"),
        experienceId: fd.get("experienceId"),
        shiftId: fd.get("shiftId"),
        zoneId: fd.get("zoneId"),
        govId: fd.get("govId"),
        urgency: "normal",
        titleAr: fd.get("title"),
        titleEn: fd.get("title"),
        notesAr: fd.get("notes"),
        needReason: fd.get("needReason"),
        skills: fd.get("skills"),
        salary: fd.get("salary"),
        salaryType: fd.get("salaryType"),
        hours: fd.get("hours"),
        transport: !!fd.get("transport"),
        insurance: !!fd.get("insurance"),
        startDate: fd.get("startDate"),
        interviewAddress: fd.get("interviewAddress"),
        receiver: fd.get("receiver")
      });
      if (req.status === "held") {
        toast(en ? "Request " + req.id + " held for review: headcount is out of proportion to plant size." : "الطلب " + req.id + " معلّق للمراجعة: العدد المطلوب غير متناسب مع حجم المنشأة.");
      } else {
        /* الطلب لازم يوصل لقاعدة المنصة، مش يفضل في المتصفح بس */
        var fp = state.factoryProfile || {};
        var pubRef = fp.regRef || fp.ref || ((state.requests || [])[0] || {}).id || "";
        var zoneId = String(fd.get("zoneId") || "");
        if (window.FA.jobsReal && pubRef) {
          window.FA.jobsReal.publish({
            facility_ref: String(pubRef),
            facility_name: String(fp.nameAr || "").slice(0, 80),
            facility_phone: String(fp.officerPhone || "").slice(0, 20),
            role_text: String(fd.get("title") || "").slice(0, 60),
            zone_id: zoneId,
            zone_text: store.getZoneLabel ? store.getZoneLabel(zoneId) : "",
            wage: Number(fd.get("salary")) || 0,
            salary_type: fd.get("salaryType") === "daily" ? "daily" : "monthly",
            workers_needed: Math.max(1, Math.min(200, Number(fd.get("neededCount")) || 1)),
            hours: String(fd.get("hours") || "").slice(0, 60),
            description: String(fd.get("notes") || fd.get("skills") || "").slice(0, 300),
            status: "pending"
          }, function () {});
          toast(en ? "Request " + req.id + " sent to the admin — it goes live once approved." : "الطلب " + req.id + " وصل للإدارة، وهينزل على صفحة الوظائف أول ما تتوافق عليه.");
        } else {
          toast(en ? "Request " + req.id + " published — matching now." : "تم نشر الطلب " + req.id + " — جاري المطابقة.");
        }
        state.requestDraft = {};
      }
      return;
    }

    if (form.id === "support-form") {
      var sfd = new FormData(form);
      if (!sfd.get("name") || !sfd.get("phone") || !sfd.get("subject") || !sfd.get("body")) {
        toast(en ? "Fill the required ticket fields." : "أكمل حقول التذكرة الإلزامية.");
        return;
      }
      if (!/^01[0125][0-9]{8}$/.test(String(sfd.get("phone")).replace(/\s/g, ""))) {
        toast(en ? "Enter a valid Egyptian mobile." : "أدخل رقماً مصرياً صحيحاً.");
        return;
      }
      var rq2 = window.FA.requests;
      if (!rq2) { toast(en ? "Try again in a moment." : "جرب تاني بعد لحظة."); return; }
      var sbtn = form.querySelector('button[type="submit"]');
      if (sbtn) sbtn.disabled = true;
      rq2.submitTicket({
        category: sfd.get("category"), name: sfd.get("name"), phone: sfd.get("phone"),
        subject: sfd.get("subject"), body: sfd.get("body")
      }, function (r) {
        var ok = r && r.ok && r.data && r.data.ok;
        toast(ok ? (en ? "Ticket sent to the support team." : "تم إرسال التذكرة لفريق الدعم.")
                : (en ? "Could not send the ticket, try again." : "مقدرناش نرسل التذكرة، جرب تاني."));
        if (ok) form.reset(); else if (sbtn) sbtn.disabled = false;
      });
      return;
    }

    if (form.id === "demo-gate") {
      var res = window.FA.checkDemoCode(new FormData(form).get("code"));
      if (res.ok) {
        store.setDemoError("");
        store.setView("demo");
        return;
      }
      if (res.waitMs) {
        store.setDemoError(isEn() ? "Wait " + Math.ceil(res.waitMs / 1000) + "s and try again." : "استنى " + Math.ceil(res.waitMs / 1000) + " ثانية وجرب تاني.");
        setTimeout(function () { store.setDemoError(""); }, res.waitMs + 300);
      } else {
        store.setDemoError(isEn() ? "Wrong code. Try again." : "الكود غلط. جرب تاني.");
      }
      store.setView("demo");
      return;
    }

    if (form.id === "admin-gate") {
      var acode = String(new FormData(form).get("code") || "").trim();
      if (acode === "2026") {
        store.setAdminOpen(true);
      } else {
        toast(isEn() ? "Wrong code — the demo code is 2026." : "الكود غلط — كود العرض التجريبي 2026.");
      }
      return;
    }

    if (form.id === "exchange-form") {
      var efd = new FormData(form);
      if (!efd.get("surplus") || !efd.get("period")) { toast(en ? "Fill the required fields." : "أكمل الحقول الإلزامية."); return; }
      var rq3 = window.FA.requests;
      if (!rq3) { toast(en ? "Try again in a moment." : "جرب تاني بعد لحظة."); return; }
      var roleId = String(efd.get("roleId") || "");
      var roleObj = (window.FA.data.roles || []).concat(window.FA.spec.extraRoles || []).filter(function (r) { return String(r.id) === roleId; })[0];
      var ebtn = form.querySelector('button[type="submit"]');
      if (ebtn) ebtn.disabled = true;
      rq3.submitOffer({
        roleId: roleId,
        roleText: roleObj ? (en ? roleObj.en : roleObj.ar) : roleId,
        surplus: efd.get("surplus"),
        zoneId: efd.get("zoneId"),
        period: efd.get("period"),
        note: efd.get("note") || ""
      }, function (r) {
        var ok = r && r.ok && r.data && r.data.ok;
        toast(ok ? (en ? "Offer sent — it appears in the exchange after platform approval." : "تم إرسال العرض — هيظهر في التبادل بعد موافقة المنصة.")
                : (en ? "Could not send the offer, try again." : "مقدرناش نرسل العرض، جرب تاني."));
        if (ok) form.reset(); else if (ebtn) ebtn.disabled = false;
      });
      return;
    }

    if (form.id === "startup-form") {
      var tfd = new FormData(form);
      if (!tfd.get("name") || !tfd.get("owner") || !tfd.get("scope")) { toast(en ? "Fill the required fields." : "أكمل الحقول الإلزامية."); return; }
      var st = store.applyStartup({
        name: tfd.get("name"), owner: tfd.get("owner"), zoneId: tfd.get("zoneId"), scope: tfd.get("scope"),
        idProof: !!tfd.get("idProof"), locationProof: !!tfd.get("locationProof")
      });
      toast(st.status === "review" ? (en ? "Submitted for review." : "تم الإرسال للمراجعة.") : (en ? "Saved — attach identity and location proof." : "تم الحفظ — أرفق إثبات الهوية والموقع."));
      return;
    }
  });

  /* Deep links: #trust, #worker, #jobs … open that view straight away, so a
     link can be sent to someone instead of telling them where to click. */

  /* مكانه على الخريطة بيتحدد لوحده: موقع الموبايل، وأقرب مركز ليه.
     لو المتصفح رفض أو مفيش إشارة، بنقولها بصراحة ونستخدم مركزه المختار. */
  function autoLocate(scope, silent) {
    var st2 = store.getState();
    var coords = window.FA.data.markazCoords || {};
    function nearest(lat, lng) {
      var best = null, bestD = Infinity;
      Object.keys(coords).forEach(function (z) {
        var c = coords[z];
        var dx = (c[0] - lat) * 111, dy = (c[1] - lng) * 100;
        var dd = dx * dx + dy * dy;
        if (dd < bestD) { bestD = dd; best = z; }
      });
      return best;
    }
    function apply(lat, lng, real) {
      var z = nearest(lat, lng);
      if (scope === "worker") {
        var patch = { gpsCaptured: true, gpsLat: lat, gpsLng: lng };
        if (z) { patch.zoneId = z; patch.zoneText = store.getZoneLabel(z); patch.village = ""; }
        store.updateWorkerDraft(patch);
      } else {
        var fpatch = { gpsCaptured: true, gpsLat: lat, gpsLng: lng };
        if (z) fpatch.zoneId = z;
        store.updateFactory(fpatch);
      }
      if (!silent) toast(real
        ? (isEn() ? "Your place is on the map." : "مكانك اتحدد على الخريطة.")
        : (isEn() ? "We could not read your location, so we used your markaz." : "مقدرناش نقرا موقعك، فثبّتناه على مركزك."));
    }
    function fallback() {
      var zid = scope === "worker" ? store.getState().workerOnboarding.draft.zoneId : store.getState().factoryProfile.zoneId;
      var c = coords[zid] || [26.5591, 31.6948];
      apply(c[0] + (Math.random() - 0.5) * 0.02, c[1] + (Math.random() - 0.5) * 0.02, false);
    }
    if (!navigator.geolocation) { if (!silent) fallback(); return; }
    navigator.geolocation.getCurrentPosition(
      function (pos) { apply(pos.coords.latitude, pos.coords.longitude, true); },
      function () { if (!silent) fallback(); },
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 900000 }
    );
  }
  window.FA.autoLocate = autoLocate;

  /* بيسأل الموبايل عن الموقع في الخلفية بس لو كان سامح قبل كده.
     مفيش رسالة صلاحيات بتظهر لوحدها، ومفيش أي حاجة بتستنى النتيجة. */
  window.FA.autoLocateSilent = function (scope) {
    try {
      if (!navigator.geolocation) return;
      if (!navigator.permissions || !navigator.permissions.query) return;
      navigator.permissions.query({ name: "geolocation" }).then(function (st) {
        if (st.state !== "granted") return;
        var d = scope === "worker" ? store.getState().workerOnboarding.draft : store.getState().factoryProfile;
        if (d && d.gpsCaptured) return;
        autoLocate(scope, true);
      }).catch(function () {});
    } catch (e) {}
  };

  var HASH_VIEWS = ["landing", "about", "trust", "bmc", "factory", "worker", "register", "jury", "jobs", "myfile", "numbers", "admin", "demo", "pricing", "problem", "facility",
    "governorates", "idverify", "training", "support", "accessibility", "exchange", "startups"];
  var hashView = (location.hash || "").replace(/^#/, "");
  /* A cold visit starts on the home page: the last view is not carried over,
     and a #hash in the link still opens that page directly. */
  if (hashView === "trial") {
    /* a link a judge can be sent: opens the four steps already filled */
    store.startWorkerTrial();
    store.setView("worker");
  } else if (hashView === "demo") {
    /* the sample screens, reached only from the labelled demo link */
    store.setView("demo");
  } else {
    store.setView(hashView && HASH_VIEWS.indexOf(hashView) > -1 ? hashView : "landing");
  }
  window.addEventListener("hashchange", function () {
    var v = (location.hash || "").replace(/^#/, "");
    if (v && HASH_VIEWS.indexOf(v) > -1) store.setView(v);
  });

  store.subscribe(renderApp);
  renderApp();
})();
