/* ==========================================================================
   الوظائف الحقيقية — منشأة بتنشر وظيفة، الوظيفة بتتكتب في قاعدة بيانات
   المنصة، وبتظهر لكل زائر على الموقع، وبتوصل في لوحة الإدارة.

   الشغل هنا كله على جدول public.jobs. الزائر العادي بيقرأ الوظائف المفتوحة
   وبيكتب وظيفة جديدة، والمنشأة بتقفل وظيفتها، والإدارة (بعد الدخول) بتشوف
   الكل وتقفل وتفتح وتمسح.
   ========================================================================== */
(function () {
  window.FA = window.FA || {};

  var SUPA_URL = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var SUPA_KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  var cache = null;        /* الوظائف المفتوحة، الأحدث الأول */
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
    api("jobs?select=*&status=eq.open&order=created_at.desc&limit=60", null, function (r) {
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
    api("jobs?select=*&facility_ref=eq." + encodeURIComponent(ref) + "&order=created_at.desc&limit=100", null, function (r) {
      mineLoading[ref] = false;
      if (r.ok && r.data) mineCache[ref] = r.data;
      if (cb) cb(mineCache[ref] || []);
      redraw();
    });
  }

  function publish(row, cb) {
    api("jobs", { method: "POST", headers: { Prefer: "return=representation" }, body: row }, function (r) {
      if (r.ok) {
        cache = null; lastAt = 0;
        if (row.facility_ref) mineCache[row.facility_ref] = null;
      }
      if (cb) cb(r);
    });
  }

  function setStatus(id, status, cb) {
    api("jobs?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { Prefer: "return=minimal" }, body: { status: status } }, function (r) {
      if (r.ok) { cache = null; lastAt = 0; mineCache = {}; }
      if (cb) cb(r);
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
