/* ==========================================================================
   الطلبات — العامل بيقدّم على وظيفة منشورة، والطلب بيتكتب في قاعدة المنصة
   مربوط بالوظيفة وبالمنشأة وبالموظف (من التسجيلات). القبول بيعمل تعيين حقيقي،
   والتعيين هو اللي بيفتح «شغلي ومتابعتي».

   الشغل هنا كله على:
     public.applications   — الطلبات
     public.placements     — التعيينات (اللي جاية من قبول طلب)
   والقراءة عن طريق دوال في القاعدة عشان كل واحد يشوف اللي يخصه بس.
   ========================================================================== */
(function () {
  window.FA = window.FA || {};

  var SUPA_URL = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var SUPA_KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  var TTL = 20000;

  var mine = null, mineAt = 0, mineBusy = false;
  var facCache = {}, facAt = {}, facBusy = {};
  var plc = null, plcAt = 0, plcBusy = false;

  function api(path, opts, cb) {
    var o = opts || {};
    var headers = { apikey: SUPA_KEY, Authorization: "Bearer " + SUPA_KEY, "Content-Type": "application/json" };
    if (o.headers) for (var k in o.headers) headers[k] = o.headers[k];
    fetch(SUPA_URL + "/rest/v1/" + path, {
      method: o.method || "GET",
      headers: headers,
      body: o.body ? JSON.stringify(o.body) : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) {}
        cb({ ok: r.ok, status: r.status, data: d });
      });
    }).catch(function () { cb({ ok: false, status: 0, data: null }); });
  }

  function redraw() {
    var S = window.FA.store;
    if (S && S.refresh) S.refresh();
  }

  /* الموظف المسجّل على الجهاز ده — مش أي موظف في العينة */
  function myWorker() {
    var st;
    try { st = window.FA.store.getState(); } catch (e) { return null; }
    var mineMap = {};
    try { mineMap = JSON.parse(localStorage.getItem("forsatak_my_worker") || "{}") || {}; } catch (e) { mineMap = {}; }
    var ids = Object.keys(mineMap);
    if (!ids.length) return null;
    function pick(id) {
      return (st.workers || []).filter(function (w) { return w && w.id === id; })[0] || null;
    }
    var active = st.activeWorkerId ? pick(st.activeWorkerId) : null;
    if (active && mineMap[active.id]) return active;
    for (var i = 0; i < ids.length; i++) {
      var w = pick(ids[i]);
      if (w) return w;
    }
    return null;
  }

  /* الملف الحقيقي مش دايماً في القايمة المحلية: على جهاز جديد، أو بعد ما
     حالة المتصفح تتمسح، الـ ref ومفتاحه بيكونوا في localStorage بس، والسجل
     نفسه في القاعدة. هنا بنجيبه بمفتاحه ونحطه في القايمة مرة واحدة، عشان
     التقديم و«طلباتي» و«شغلي ومتابعتي» يشتغلوا من أي جهاز. */
  var ensuring = null;
  function ensureMine(cb) {
    var map = {};
    try { map = JSON.parse(localStorage.getItem("forsatak_my_worker") || "{}") || {}; } catch (e) { map = {}; }
    var ids = Object.keys(map);
    if (!ids.length) { if (cb) cb(false); return; }
    var st = (window.FA.store && window.FA.store.getState) ? window.FA.store.getState() : null;
    if (!st) { if (cb) cb(false); return; }
    var have = (st.workers || []).some(function (w) { return w && map[w.id]; });
    if (have) { if (cb) cb(true); return; }
    if (ensuring) { if (cb) ensuring.push(cb); return; }
    ensuring = cb ? [cb] : [];
    function finish(ok) {
      var waiters = ensuring || [];
      ensuring = null;
      waiters.forEach(function (f) { if (f) f(ok); });
      if (ok) redraw();
    }
    function next(i) {
      if (i >= ids.length) { finish(false); return; }
      var ref = String(ids[i]), key = String(map[ids[i]] || "");
      api("rpc/worker_file", { method: "POST", body: { p_ref: ref, p_key: key } }, function (r) {
        if (!r.ok || !r.data || !r.data.ok || !r.data.reg) { next(i + 1); return; }
        var reg = r.data.reg, rec = reg.record || {};
        var w = {
          id: ref,
          nameAr: rec.nameAr || reg.name || "",
          nameEn: rec.nameEn || reg.name || "",
          phone: rec.phone || reg.phone || "",
          markaz: reg.markaz || rec.markaz || "",
          roleId: rec.roleId || "",
          zoneId: rec.zoneId || "",
          real: true
        };
        var st2 = window.FA.store.getState();
        st2.workers = (st2.workers || []).filter(function (x) { return x && x.id !== ref; });
        st2.workers.unshift(w);
        if (window.FA.store.setActiveWorker) window.FA.store.setActiveWorker(ref);
        finish(true);
      });
    }
    next(0);
  }

  /* ---------------- التقديم ---------------- */
  function apply(jobId, cb) {
    ensureMine(function () {
      var w = myWorker();
      if (!w) { if (cb) cb({ ok: false, error: "worker" }); return; }
      api("rpc/apply_to_job", { method: "POST", body: {
        p_job: jobId,
        p_worker_ref: String(w.id || ""),
        p_worker_name: String(w.nameAr || "").slice(0, 120),
        p_worker_phone: String(w.phone || "").slice(0, 20)
      } }, function (r) {
        if (r.ok && r.data && r.data.ok) { mine = null; mineAt = 0; }
        if (cb) cb(r);
      });
    });
  }

  /* ---------------- طلباتي ---------------- */
  function listMine(cb, force) {
    ensureMine(function () {
      var w = myWorker();
      if (!w) { mine = null; if (cb) cb([]); return; }
      if (!force && mine && (Date.now() - mineAt) < TTL) { if (cb) cb(mine); return; }
      if (mineBusy) { if (cb) cb(mine || []); return; }
      mineBusy = true;
      api("rpc/worker_applications", { method: "POST", body: { p_ref: String(w.id || "") } }, function (r) {
        mineBusy = false;
        if (r.ok && r.data) { mine = r.data; mineAt = Date.now(); }
        if (cb) cb(mine || []);
        redraw();
      });
    });
  }

  function mineCached() { return mine; }

  /* ---------------- طلبات وظايف المنشأة ---------------- */
  function listFacility(ref, cb, force) {
    if (!ref) { if (cb) cb([]); return; }
    if (!force && facCache[ref] && (Date.now() - (facAt[ref] || 0)) < TTL) { if (cb) cb(facCache[ref]); return; }
    if (facBusy[ref]) { if (cb) cb(facCache[ref] || []); return; }
    facBusy[ref] = true;
    api("rpc/facility_applications_ext", { method: "POST", body: { p_ref: String(ref) } }, function (r) {
      facBusy[ref] = false;
      if (r.ok && r.data) { facCache[ref] = r.data; facAt[ref] = Date.now(); }
      if (cb) cb(facCache[ref] || []);
      redraw();
    });
  }

  function facilityCached(ref) { return ref ? (facCache[ref] || null) : null; }

  /* ---------------- قرار المنشأة على الطلب ---------------- */
  function decide(id, status, cb) {
    api("rpc/decide_application", { method: "POST", body: { p_id: id, p_status: status } }, function (r) {
      if (r.ok) {
        mine = null; mineAt = 0;
        facCache = {}; facAt = {};
        plc = null; plcAt = 0;
      }
      if (cb) cb(r);
    });
  }

  /* ---------------- تعيينات الموظف الحقيقية ---------------- */
  function placements(cb, force) {
    ensureMine(function () {
    var w = myWorker();
    if (!w) { plc = null; if (cb) cb([]); return; }
    if (!force && plc && (Date.now() - plcAt) < TTL) { if (cb) cb(plc); return; }
    if (plcBusy) { if (cb) cb(plc || []); return; }
    plcBusy = true;
    api("rpc/worker_placements", { method: "POST", body: { p_ref: String(w.id || "") } }, function (r) {
      if (!r.ok || !r.data) {
        plcBusy = false;
        if (cb) cb(plc || []);
        redraw();
        return;
      }
      plc = r.data.map(function (row) { return toPlacement(row, w.id); });
      plcAt = Date.now();
      /* بلاغات التعيينات الحقيقية، وإجراء المنصة عليها، من نفس القاعدة */
      api("rpc/worker_placement_reports", { method: "POST", body: { p_ref: String(w.id || "") } }, function (rr) {
        if (rr.ok && rr.data) attachReports(rr.data);
        api("rpc/worker_placement_ratings", { method: "POST", body: { p_ref: String(w.id || "") } }, function (rg) {
          plcBusy = false;
          if (rg.ok && rg.data) attachRatings(rg.data);
          if (window.FA.store && window.FA.store.setRealPlacements) window.FA.store.setRealPlacements(w.id, plc);
          if (cb) cb(plc || []);
          redraw();
        });
      });
    });
    });
  }

  function reportStatus(row) {
    var st = String(row.status || "");
    if (st === "warned") return "alert";
    if (st === "resolved") return "closed";
    if (st === "new" || !st) return "review";
    return row.action || st;
  }

  /* صف البلاغ من القاعدة → شكل كارت البلاغ اللي شاشة المتابعة بتفهمه */
  function toReport(row) {
    return {
      id: row.ref || ("RPT-" + String(row.id || "").slice(0, 6)),
      dbId: row.id,
      real: true,
      by: row.side === "facility" ? "factory" : "worker",
      reasonId: row.reason || "other",
      at: String(row.created_at || "").slice(0, 10),
      status: reportStatus(row),
      actionAt: row.acted_at ? String(row.acted_at).slice(0, 10) : null,
      detailAr: row.details || "",
      detailEn: row.details || "",
      log: []
    };
  }

  /* التقييم من القاعدة: تقييم المنشأة للموظف، وتقييم الموظف للمكان */
  function attachRatings(rows) {
    if (!plc) return;
    var byPl = {};
    (rows || []).forEach(function (row) {
      if (!row || !row.placement_id) return;
      byPl[row.placement_id] = byPl[row.placement_id] || {};
      var rec = {};
      var dims = row.dims || {};
      for (var k in dims) if (Object.prototype.hasOwnProperty.call(dims, k) && typeof dims[k] === "number") rec[k] = dims[k];
      rec.at = String(row.created_at || "").slice(0, 10);
      byPl[row.placement_id][row.by_side] = rec;
    });
    plc.forEach(function (p) {
      var set = byPl[p.dbId] || {};
      if (set.facility) p.factoryRating = set.facility;
      if (set.worker) p.workerRating = set.worker;
    });
  }

  function attachReports(rows) {
    if (!plc) return;
    var byPl = {};
    (rows || []).forEach(function (row) {
      if (!row || !row.placement_id) return;
      byPl[row.placement_id] = byPl[row.placement_id] || [];
      byPl[row.placement_id].push(toReport(row));
    });
    plc.forEach(function (p) {
      var list = byPl[p.dbId] || [];
      p.reports = list.map(function (r) {
        var c = {};
        for (var k in r) if (Object.prototype.hasOwnProperty.call(r, k)) c[k] = r[k];
        c.placementId = p.id;
        return c;
      });
    });
  }

  function placementsCached() { return plc; }

  /* صف التعيين من القاعدة → شكل الكارت اللي شاشة «شغلي ومتابعتي» بتفهمه */
  function toPlacement(row, workerId) {
    var stage = String(row.stage || "");
    return {
      id: "PLC-" + String(row.id || "").slice(0, 8),
      dbId: row.id,
      real: true,
      workerId: workerId,
      requestId: "",
      factoryName: row.factory_name || "",
      factoryRef: row.factory_ref || "",
      roleId: "",
      zoneId: "",
      startDate: String(row.start_date || row.created_at || "").slice(0, 10),
      status: stage === "problem" ? "replacing" : (stage === "ended" || stage === "cancelled" ? "ended" : "active"),
      reports: [],
      factoryRating: null,
      workerRating: null
    };
  }

  /* ---------------- بلاغ على تعيين حقيقي ---------------- */
  function fileReport(payload, cb) {
    var w = myWorker();
    var row = {
      ref: String(payload.ref || "").slice(0, 40),
      side: payload.side === "facility" ? "facility" : "worker",
      worker: String(payload.worker || "").slice(0, 120),
      facility: String(payload.facility || "").slice(0, 120),
      reason: String(payload.reason || "").slice(0, 40),
      details: String(payload.detail || "").slice(0, 1000),
      phone: String((w && w.phone) || "").slice(0, 20),
      placement_id: payload.placementId || null
    };
    api("problem_reports", { method: "POST", headers: { Prefer: "return=minimal" }, body: row }, function (r) {
      if (cb) cb(r);
    });
  }

  /* إجراء المنصة على بلاغ حقيقي: بيتكتب على البلاغ وعلى التعيين في نفس القاعدة */
  function actOnReport(reportDbId, action, cb) {
    api("rpc/platform_action", { method: "POST", body: { p_report: reportDbId, p_action: action } }, function (r) {
      if (r.ok) { plc = null; plcAt = 0; }
      if (cb) cb(r);
    });
  }

  /* تقييم بيتكتب على التعيين نفسه */
  function rate(placementDbId, side, dims, cb) {
    var clean = {}, sum = 0, n = 0;
    for (var k in dims) {
      if (!Object.prototype.hasOwnProperty.call(dims, k)) continue;
      var v = Number(dims[k]);
      if (!isFinite(v) || v <= 0) continue;
      clean[k] = v; sum += v; n++;
    }
    var score = n ? Math.round((sum / n) * 10) / 10 : null;
    api("rpc/rate_placement", { method: "POST", body: {
      p_placement: placementDbId, p_side: side, p_dims: clean, p_score: score, p_note: ""
    } }, function (r) {
      if (r.ok) { plc = null; plcAt = 0; }
      if (cb) cb(r);
    });
  }

  /* تقييمات الموظفين على تعيينات المنشأة، لسجل المنشأة */
  var facRateCache = null, facRateAt = 0, facRateBusy = false;
  function facilityRatings(ref, cb) {
    if (!ref) { if (cb) cb([]); return; }
    if (facRateCache && (Date.now() - facRateAt) < TTL) { if (cb) cb(facRateCache); return; }
    if (facRateBusy) { if (cb) cb(facRateCache || []); return; }
    facRateBusy = true;
    api("rpc/facility_placement_ratings", { method: "POST", body: { p_ref: String(ref) } }, function (r) {
      facRateBusy = false;
      if (r.ok && r.data) {
        facRateCache = r.data; facRateAt = Date.now();
        if (window.FA.store && window.FA.store.setFacilityRatings) window.FA.store.setFacilityRatings(r.data);
      }
      if (cb) cb(facRateCache || []);
      redraw();
    });
  }

  /* أول ما الصفحة تفتح: لو سجل الموظف مش في القايمة المحلية، هاته من القاعدة */
  setTimeout(function () { ensureMine(function () {}); }, 400);

  window.FA.apps = {
    myWorker: myWorker,
    ensureMine: ensureMine,
    apply: apply,
    listMine: listMine,
    mineCached: mineCached,
    listFacility: listFacility,
    facilityCached: facilityCached,
    decide: decide,
    placements: placements,
    placementsCached: placementsCached,
    actOnReport: actOnReport,
    rate: rate,
    facilityRatings: facilityRatings,
    fileReport: fileReport,
    api: api,
    url: SUPA_URL,
    key: SUPA_KEY
  };
})();
