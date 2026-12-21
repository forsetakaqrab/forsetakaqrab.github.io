/* ==========================================================================
   الوظائف الحقيقية — منشأة تبعت احتياجها، الاحتياج بيتكتب في قاعدة بيانات
   المنصة «في الانتظار»، وبيوصل في لوحة الإدارة. الإدارة هي اللي بتنشره،
   وبعد كده بس بيظهر لكل زائر على الموقع.

   الشغل هنا كله على جدول public.jobs. الزائر العادي بيقرأ الوظائف المفتوحة
   وبيكتب وظيفة جديدة، والمنشأة بتقفل وظيفتها، والإدارة (بعد الدخول) بتشوف
   الكل وتقفل وتفتح وتمسح.
   ========================================================================== */
(function () {
  window.FA = window.FA || {};

  var SUPA_URL = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var SUPA_KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  var cache = null;        /* الوظائف المنشورة على الموقع، الأحدث الأول */
  var mineCache = {};      /* ref المنشأة -> وظايفها هي */
  var loading = false;
  var mineLoading = {};
  var lastAt = 0;
  var TTL = 30000;         /* مش بنسأل القاعدة أكتر من مرة كل نص دقيقة */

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

  /* إعادة رسم الشاشة اللي واقف عليها الزائر، من غير ما نقفّله مكانه */
  function redraw() {
    var S = window.FA.store;
    if (!S || !S.refresh) return;
    var st = S.getState();
    if (st.view === "landing" || st.view === "jobs" || st.view === "factory") S.refresh();
  }

  function list(cb, force) {
    if (!force && cache && (Date.now() - lastAt) < TTL) { if (cb) cb(cache); return; }
    if (loading) { if (cb) cb(cache); return; }
    loading = true;
    api("jobs?select=*&status=eq.published&order=created_at.desc&limit=60", null, function (r) {
      loading = false;
      if (r.ok && r.data) { cache = r.data; lastAt = Date.now(); }
      if (cb) cb(cache || []);
      redraw();
    });
  }

  function mine(ref, cb) {
    if (!ref) { if (cb) cb([]); return; }
    if (mineLoading[ref]) { if (cb) cb(mineCache[ref] || []); return; }
    mineLoading[ref] = true;
    api("rpc/facility_jobs", { method: "POST", body: { p_ref: ref } }, function (r) {
      mineLoading[ref] = false;
      if (r.ok && r.data) mineCache[ref] = r.data;
      if (cb) cb(mineCache[ref] || []);
      redraw();
    });
  }

  function publish(row, cb) {
    api("jobs", { method: "POST", headers: { Prefer: "return=minimal" }, body: row }, function (r) {
      if (r.ok) {
        cache = null; lastAt = 0;
        if (row.facility_ref) mineCache[row.facility_ref] = null;
      }
      if (cb) cb(r);
    });
  }

  /* مفتاح المنشأة اللي على جهازها — هو اللي بيسمح لها تقفل وظيفتها أو تفتحها */
  function facKey(ref) {
    var map = {};
    try { map = JSON.parse(localStorage.getItem("forsatak_my_factory") || "{}") || {}; } catch (e) { map = {}; }
    return map[String(ref)] || "";
  }

  function setStatus(id, status, cb, ref) {
    api("rpc/set_job_status", { method: "POST", body: { p_id: id, p_status: status, p_fac_key: facKey(ref) } }, function (r) {
      var ok = !!(r.ok && r.data && r.data.ok);
      if (ok) { cache = null; lastAt = 0; mineCache = {}; }
      if (cb) cb({ ok: ok, status: r.status, data: r.data });
    });
  }

  function remove(id, cb) {
    api("jobs?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: { Prefer: "return=minimal" } }, function (r) {
      if (r.ok) { cache = null; lastAt = 0; mineCache = {}; }
      if (cb) cb(r);
    });
  }

  window.FA.jobsReal = {
    list: list,
    mine: mine,
    publish: publish,
    setStatus: setStatus,
    remove: remove,
    cached: function () { return cache; },
    mineCached: function (ref) { return mineCache[ref] || null; },
    api: api,
    url: SUPA_URL,
    key: SUPA_KEY
  };

  /* أول ما الصفحة تفتح: نجيب الوظائف المفتوحة عشان الرئيسية تبقى حقيقية */
  function boot() { setTimeout(function () { list(); }, 250); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
