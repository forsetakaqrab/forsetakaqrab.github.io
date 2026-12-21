/* ==========================================================================
   التسجيل المشترك — one Supabase table on the project's own account.

   Every registration (a worker's file, a facility's request, a startup
   application) is also written to one table in the project's Supabase
   database. That gives three things this page could not do alone:

     1. a registration made on any phone is kept somewhere other than that
        phone, so it is not lost when the visitor closes the page;
     2. the demo panel reads the same rows, so the owner's phone shows what
        every other phone sent;
     3. a national ID already in the table is refused with
        «الرقم ده مسجل قبل كده» — the database itself holds a
        unique index on national_id, so "one registration per worker" is real
        on any device even if the page's own check is skipped.

   If the database cannot be reached the page still works exactly as before:
   the record is saved on the device, put in a queue, and sent again on the
   next visit. Nothing in here can break the demo in front of a judge.

   To point this at another project, change SUPA_URL and SUPA_KEY below and
   publish this file again. Nothing else needs to change.
   ========================================================================== */
window.FA = window.FA || {};

(function () {
  "use strict";

  /* ---------------- the endpoint ---------------- */
  var SUPA_URL = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var SUPA_KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  var SEEN = "forsatak_cloud_seen_v1";
  var QUEUE = "forsatak_cloud_queue_v1";
  var TIMEOUT_MS = 15000;
  var MAX_FIELD = 380;          /* nothing longer than this leaves the device */

  var busy = false;
  var bypass = false;
  var cache = null;             /* last rows read from the database */
  var pending = false;
  var autoTried = false;
  var status = "";              /* "", "loading", "error" */
  var refused = null;           /* {nid, phone, msg} — kept across re-renders */

  function on() { return !!(SUPA_URL && SUPA_KEY); }
  function isEn() { return window.FA.store && window.FA.store.getState().lang === "en"; }

  /* ---------------- talking to the database (plain REST, no library) ----------------
     The site is static, so it calls Supabase's REST endpoint directly with
     fetch. The key below is the project's public anon key: it can only do
     what the table's row-level security allows — insert a row, read the
     rows — and nothing else in the database. */
  function headers(extra) {
    var h = {
      "apikey": SUPA_KEY,
      "Authorization": "Bearer " + SUPA_KEY,
      "Content-Type": "application/json"
    };
    for (var k in extra) if (extra.hasOwnProperty(k)) h[k] = extra[k];
    return h;
  }

  function api(path, opts, cb) {
    if (!on()) { cb(null); return; }
    if (typeof fetch !== "function") { cb(null); return; }
    var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, TIMEOUT_MS) : null;
    var o = {
      method: (opts && opts.method) || "GET",
      headers: headers(opts && opts.headers),
      cache: "no-store"
    };
    if (opts && opts.body !== undefined) o.body = JSON.stringify(opts.body);
    if (ctl) o.signal = ctl.signal;
    fetch(SUPA_URL + "/rest/v1/" + path, o).then(function (res) {
      if (timer) clearTimeout(timer);
      var ct = res.headers.get("content-type") || "";
      if (ct.indexOf("json") < 0) { cb({ status: res.status, data: null }); return null; }
      return res.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        cb({ status: res.status, data: d });
      });
    }).catch(function () {
      if (timer) clearTimeout(timer);
      cb(null);                 /* no answer: the page carries on as before */
    });
  }

  /* is this national ID or mobile number already registered?
     The table itself is not readable with the public key, so this asks a
     small function in the database that only answers yes or no. */
  function check(nid, phone, cb) {
    if (!nid && !phone) { cb(null); return; }
    api("rpc/registration_exists", { method: "POST", body: { p_nid: nid || "", p_phone: phone || "" } }, function (r) {
      if (r && r.status === 200 && typeof r.data === "boolean") { cb({ ok: true, duplicate: r.data }); return; }
      cb(null);
    });
  }

  /* one row per registration. A repeated national ID comes back 409 from the
     unique index, and that is the database refusing it, not this page. */
  /* ---- a low wall against junk rows: no captcha, no cost ----
     one registration per device per minute, hard caps on every field, and a
     record that is too large is refused instead of stored. */
  var COOLDOWN_MS = 60000;
  function cooled() {
    try {
      var t = Number(localStorage.getItem("forsatak_last_reg") || 0);
      return !!(t && (Date.now() - t) < COOLDOWN_MS);
    } catch (e) { return false; }
  }

  function register(body, cb) {
    if (cooled()) { cb({ ok: false, cooldown: true }); return; }
    var rec = body.record || {};
    /* حقول الإعاقة بتيجي من مسودة الفورم (المسار: شغل يناسب إعاقتي) */
    try {
      var draft = (window.FA && window.FA.store && window.FA.store.getState().workerOnboarding || {}).draft || {};
      if (draft.workType === "disability") {
        rec.disability = {
          type: String(draft.disType || ""),
          degree: String(draft.disDegree || ""),
          card: String(draft.disCard || ""),
          needs: [
            draft.needRamp ? "ramp" : "",
            draft.needLift ? "lift" : "",
            draft.needBath ? "bath" : "",
            draft.needTransport ? "transport" : "",
            draft.needFlex ? "flex" : "",
            draft.needTools ? "tools" : ""
          ].filter(Boolean),
          note: String(draft.comfortNote || "").trim()
        };
      }
    } catch (e) {}
    /* كل تسجيل جديد بيوصل «قيد المراجعة» لحد ما الإدارة تقبله */
    if (body.kind === "worker" || body.kind === "factory") rec.status = "pending";
    else if (!rec.status) rec.status = "pending";
    rec.reviewed = false;
    var size = 0;
    try { size = JSON.stringify(rec).length; } catch (e) { size = 0; }
    if (size > 20000) { cb({ ok: false, tooBig: true }); return; }
    var row = {
      kind: String(body.kind || "").slice(0, 20),
      name: String(body.name || "").slice(0, 80),
      national_id: String(body.nid || "").slice(0, 20),
      phone: String(body.phone || "").slice(0, 15),
      markaz: String(body.markaz || "").slice(0, 40),
      ref: String(body.ref || "").slice(0, 40),
      record: rec
    };
    /* التسجيل بيمشي من دالة السيرفر بس: الجدول نفسه مقفول على anon،
       فمحدش يقدر يقرا صفوف حد تاني ولا يكتب فيها مباشرة. */
    api("rpc/register_worker", { method: "POST", body: {
      p_name: row.name,
      p_phone: row.phone,
      p_nid: row.national_id,
      p_markaz: row.markaz,
      p_ref: row.ref,
      p_key: String(rec.key || ""),
      p_record: rec
    } }, function (r) {
      if (!r) { cb(null); return; }                              /* offline: queue it */
      var d = r.data || {};
      if ((r.status === 200 || r.status === 201) && d && d.ok) {
        try { localStorage.setItem("forsatak_last_reg", String(Date.now())); } catch (e) {}
        cb({ ok: true, ref: d.ref, key: d.key }); return;
      }
      if (d && d.error === "phone") { cb({ ok: false, error: "phone" }); return; }
      if (d && d.error === "nid") { cb({ ok: false, error: "nid" }); return; }
      if (d && d.error === "name") { cb({ ok: false, error: "name" }); return; }
      cb({ ok: false });
    });
  }

  function list(cb) {
    status = "loading";
    /* read the view, not the table: it hands back the national ID already
       masked, and only the two record fields the panel shows. */
    api("registrations_public?select=kind,name,national_id,phone,markaz,created_at," +
        "role_id,experience_years&order=created_at.desc&limit=120", null, function (r) {
      if (r && r.status === 200 && r.data) {
        cache = r.data.map(function (x) {
          return {
            kind: x.kind, name: x.name, nid: x.national_id, phone: x.phone,
            markaz: x.markaz, time: x.created_at,
            record: { roleId: x.role_id || "", experienceYears: x.experience_years || "" }
          };
        });
        status = "";
      } else {
        status = "error";
      }
      pending = false;
      cb && cb(cache);
      render();
    });
  }

  /* ---------------- what is allowed to leave the device ----------------
     Photos, files and anything long stay on the phone: the database keeps the
     facts. A record is copied field by field so a base64 image can never
     ride along. */
  var DROP = {
    idFront: 1, idBack: 1, selfie: 1, idPhoto: 1, logo: 1, photos: 1,
    registryFile: 1, taxFile: 1, authorizationLetter: 1, certificate: 1,
    skillVideo: 1, phoneOtp: 1, officerOtp: 1
  };

  function trim(v, depth) {
    depth = depth || 0;
    if (v === null || v === undefined) return v;
    if (typeof v === "string") return v.length > MAX_FIELD ? v.slice(0, MAX_FIELD) : v;
    if (typeof v === "number" || typeof v === "boolean") return v;
    if (depth > 3) return undefined;
    if (Object.prototype.toString.call(v) === "[object Array]") {
      return v.slice(0, 40).map(function (x) { return trim(x, depth + 1); }).filter(function (x) { return x !== undefined; });
    }
    if (typeof v === "object") {
      var out = {};
      for (var k in v) {
        if (!Object.prototype.hasOwnProperty.call(v, k) || DROP[k]) continue;
        var t = trim(v[k], depth + 1);
        if (t !== undefined) out[k] = t;
      }
      return out;
    }
    return undefined;
  }

  /* what the panel needs to be useful, and nothing else: the request stays
     short enough to travel as a URL, and no long text leaves the phone */
  var BRIEF = {
    worker: ["nameAr", "nationalId", "phone", "zoneId", "city", "cardAddress", "roleId",
      "experienceYears", "prevWorkPlaces", "skillsAr", "availability", "workType", "village", "qualification",
      "expectedSalary", "gender", "birthDate", "education", "verified", "idChecked",
      "gpsLat", "gpsLng", "daysPerWeek", "studyTime", "comfortNote", "sameAsCard",
      "editKey", "reviewed", "reviewedAt", "status", "rejectReason", "reviewNote", "roleText", "city", "workType"],
    factory: ["factoryAr", "titleAr", "roleId", "neededCount", "zoneId", "salary",
      "salaryType", "hours", "shiftId", "startDate", "status", "skills", "facilityType"],
    startup: ["name", "owner", "zoneId", "scope", "status", "rejectReason"]
  };

  function brief(kind, rec) {
    rec = rec || {};
    var keys = BRIEF[kind] || [];
    var out = {};
    keys.forEach(function (k) {
      if (rec[k] === undefined || rec[k] === null || rec[k] === "") return;
      var v = rec[k];
      if (Object.prototype.toString.call(v) === "[object Array]") v = v.slice(0, 6).join(" · ");
      if (typeof v === "object") return;
      if (typeof v === "string" && v.length > MAX_FIELD) v = v.slice(0, MAX_FIELD);
      out[k] = v;
    });
    return out;
  }

  function zone(id) {
    try { return window.FA.store.getZoneLabel(id) || ""; } catch (e) { return ""; }
  }

  /* ---------------- the queue: nothing is lost when the phone is offline ---------------- */
  function queueRead() {
    try { return JSON.parse(localStorage.getItem(QUEUE) || "[]"); } catch (e) { return []; }
  }
  function queueWrite(q) {
    try { localStorage.setItem(QUEUE, JSON.stringify(q.slice(-80))); } catch (e) {}
  }
  function queuePush(body) {
    var q = queueRead();
    for (var i = 0; i < q.length; i++) if (q[i] && q[i].ref === body.ref && q[i].kind === body.kind) return;
    q.push(body);
    queueWrite(q);
  }
  function queueFlush() {
    if (!on()) return;
    var q = queueRead();
    if (!q.length) return;
    queueWrite([]);
    q.forEach(function (body) {
      /* محاولتين وبس: قبل كده كان بيفضل يعيد المحاولة، وده اللي كان بيهنّج صفحة المنشأة */
      var tries = Number(body.__tries || 0);
      if (tries >= 2) return;
      register(body, function (res) {
        if (!res || (!res.ok && !res.duplicate)) { body.__tries = tries + 1; queuePush(body); }
      });
    });
  }

  /* ---------------- mirroring what the page records ----------------
     The page still keeps everything in its own storage. This watches for a
     record that was just created and sends it on; the sample rows that ship
     with the demo are marked as already seen on the first run, so they are
     never sent. */
  function seenRead() {
    try { return JSON.parse(localStorage.getItem(SEEN) || "null"); } catch (e) { return null; }
  }
  function seenWrite(o) {
    try { localStorage.setItem(SEEN, JSON.stringify(o)); } catch (e) {}
  }
  function seed(st) {
    var o = {};
    (st.workers || []).forEach(function (w) { if (w && w.id) o["worker:" + w.id] = 1; });
    (st.requests || []).forEach(function (r) { if (r && r.id) o["request:" + r.id] = 1; });
    (st.startupApplications || []).forEach(function (s) { if (s && s.id) o["startup:" + s.id] = 1; });
    return o;
  }

  function mirror() {
    if (!on()) return;
    var st;
    try { st = window.FA.store.getState(); } catch (e) { return; }
    var seen = seenRead();
    if (!seen) { seenWrite(seed(st)); return; }
    var changed = false;

    (st.workers || []).forEach(function (w) {
      if (!w || !w.id || w.trial || seen["worker:" + w.id]) return;
      seen["worker:" + w.id] = 1; changed = true;
      send("worker", {
        name: w.nameAr || "", nid: w.nationalId || "", phone: w.phone || "",
        markaz: zone(w.zoneId), ref: w.id, record: w
      });
    });

    (st.requests || []).forEach(function (r) {
      if (!r || !r.id || seen["request:" + r.id]) return;
      seen["request:" + r.id] = 1; changed = true;
      send("factory", {
        name: r.factoryAr || (st.factoryProfile || {}).nameAr || "",
        nid: (st.factoryProfile || {}).registryNo || "",
        phone: (st.factoryProfile || {}).officerPhone || "",
        markaz: zone(r.zoneId), ref: r.id, record: r
      });
    });

    (st.startupApplications || []).forEach(function (s) {
      if (!s || !s.id || seen["startup:" + s.id]) return;
      seen["startup:" + s.id] = 1; changed = true;
      send("startup", {
        name: s.name || "", nid: "", phone: "", markaz: zone(s.zoneId),
        ref: s.id, record: s
      });
    });

    if (changed) seenWrite(seen);
  }

  function send(kind, p) {
    var body = {
      kind: kind,
      name: p.name || "",
      nid: p.nid || "",
      phone: p.phone || "",
      markaz: p.markaz || "",
      ref: p.ref || "",
      record: brief(kind, p.record)
    };
    register(body, function (res) {
      if (res && res.ok) { cache = null; return; }
      queuePush(body);
    });
  }

  /* ---------------- refusing a second registration ---------------- */
  function showRefused(msg, nid, phone) {
    refused = { msg: msg, nid: String(nid || ""), phone: String(phone || "") };
    paintRefused();
    toast(msg);
  }

  function paintRefused() {
    if (!refused) return;
    var st = window.FA.store.getState();
    if (st.view !== "worker" && st.view !== "trial-worker") return;
    var d = st.workerOnboarding && st.workerOnboarding.draft;
    if (!d || String(d.nationalId || "") !== refused.nid) { refused = null; return; }
    var btn = document.querySelector('[data-action="submit-worker"]');
    if (!btn || document.getElementById("fa-refused")) return;
    var box = document.createElement("div");
    box.id = "fa-refused";
    box.className = "alert alert-error";
    box.setAttribute("role", "alert");
    box.style.margin = "0 0 12px";
    box.style.fontWeight = "700";
    box.textContent = refused.msg;
    btn.parentNode.insertBefore(box, btn);
  }

  function clearRefused() {
    refused = null;
    var box = document.getElementById("fa-refused");
    if (box) box.parentNode.removeChild(box);
  }

  /* ---------------- a small toast of our own ---------------- */
  function toast(msg) {
    var host = document.getElementById("fa-cloud-toast");
    if (!host) {
      host = document.createElement("div");
      host.id = "fa-cloud-toast";
      host.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;" +
        "max-width:90vw;background:#0f172a;color:#fff;padding:12px 18px;border-radius:14px;" +
        "font-family:Cairo,system-ui,sans-serif;font-size:.95rem;line-height:1.5;text-align:center;" +
        "box-shadow:0 10px 30px rgba(15,23,42,.28);opacity:0;transition:opacity .18s ease;";
      document.body.appendChild(host);
    }
    host.textContent = msg;
    host.style.opacity = "1";
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { host.style.opacity = "0"; }, 4000);
  }

  /* ---------------- catching the worker's submit before it is saved ----------------
     A capture listener runs before the page's own click handler, so a
     duplicate can be refused before anything is written on the phone. */
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-action="submit-worker"]') : null;
    if (!btn || !on()) return;
    var st = window.FA.store.getState();
    var d = st.workerOnboarding && st.workerOnboarding.draft;
    if (!d || d.trial) return;                 /* the trial saves nothing */
    if (bypass) { bypass = false; return; }    /* second pass: let the page save it */
    var errs = window.FA.store.validateWorkerForm(d);
    if (errs && errs.length) return;           /* the page shows its own "fix these fields" */
    if (busy) return;

    e.preventDefault();
    e.stopPropagation();
    clearRefused();
    busy = true;
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = isEn() ? "Checking the number…" : "بنتأكد من الرقم…";

    check(d.nationalId, d.phone, function (res) {
      busy = false;
      btn.disabled = false;
      btn.textContent = label;
      if (res && res.duplicate) {
        showRefused(
          (isEn() ? "This number is already registered." : "الرقم ده مسجل قبل كده"),
          d.nationalId, d.phone
        );
        return;
      }
      bypass = true;
      btn.click();                             /* save it on the phone, as before */
    });
  }, true);

  document.addEventListener("input", function (e) {
    var f = e.target && e.target.getAttribute ? e.target.getAttribute("data-worker-field") : "";
    if (f === "phone" || f === "nationalId") clearRefused();
  }, true);

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-action="cloud-refresh"]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    if (pending) return;
    pending = true;
    cache = null;
    list(function () {});
  }, true);

  /* ---------------- the panel: what every other phone sent ---------------- */
  function fmt(iso) {
    if (!iso) return "";
    try {
      var d = new Date(iso);
      return d.toLocaleString(isEn() ? "en-GB" : "ar-EG-u-nu-latn",
        { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" });
    } catch (e) { return String(iso).slice(0, 16); }
  }

  function kindLabel(k) {
    var map = {
      worker: ["Worker", "موظف"],
      factory: ["Facility request", "طلب منشأة"],
      startup: ["Startup", "مشروع"]
    };
    var m = map[k] || [k, k];
    return isEn() ? m[0] : m[1];
  }

  function rowHtml(r) {
    var rec = r.record || {};
    var bits = [];
    var ph = rec.phone || r.phone;
    var nid = rec.nationalId || r.nid;
    if (ph) bits.push(isEn() ? "phone " + ph : "ت " + ph);
    if (nid) bits.push(isEn() ? "ID " + maskId(nid) : "ق " + maskId(nid));
    if (rec.roleId) { try { bits.push(window.FA.store.getRoleLabel(rec.roleId)); } catch (e) {} }
    if (rec.experienceYears !== undefined && rec.experienceYears !== "") bits.push(rec.experienceYears + (isEn() ? " yrs" : " سنة"));
    return '<details style="border:1px solid var(--border-color);border-radius:14px;background:var(--slate-50);margin:0 0 10px;">' +
      '<summary style="cursor:pointer;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<div style="flex:1;min-width:180px;">' +
          '<strong style="display:block;">' + esc(r.name || "—") + '</strong>' +
          '<span class="muted-sm">' + esc([kindLabel(r.kind), r.markaz, fmt(r.time)].filter(Boolean).join(" · ")) + '</span>' +
        '</div>' +
        '<div class="row-actions">' +
          '<span class="badge badge-emerald">' + (isEn() ? "from another phone" : "من موبايل تاني") + '</span>' +
        '</div>' +
      '</summary>' +
      '<div style="padding:4px 14px 14px;">' +
        '<div class="muted-sm" style="margin-bottom:8px;">' + esc(bits.join(" · ")) + '</div>' +
        '<div class="muted-sm">' + (isEn()
          ? "The ID photos stay on the worker's own phone; the database keeps the facts."
          : "صور البطاقة بتفضل على موبايل العامل نفسه، وقاعدة البيانات بتحفظ البيانات.") + '</div>' +
      '</div>' +
    '</details>';
  }

  /* the middle of a national ID never goes on screen */
  function maskId(v) {
    var s = String(v === undefined || v === null ? "" : v).replace(/\s/g, "");
    if (!s) return "";
    if (s.length < 6) return "•••";
    return s.slice(0, 3) + new Array(s.length - 4).join("•") + s.slice(-2);
  }

  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function panelHtml() {
    var rows = cache || [];
    var st = status;
    var line = st === "error"
      ? (isEn() ? "Could not reach the database just now — the rows below are the last ones read." : "مش قادرين نوصل لقاعدة البيانات دلوقتي — اللي تحت آخر حاجة اتقرت.")
      : (isEn() ? "Read from the project's database: what every phone sent." : "بتتقرأ من قاعدة بيانات المشروع: كل اللي اتبعت من أي موبايل.");
    return '<div class="card" style="margin-top:18px;" id="fa-cloud-card">' +
      '<div class="split-head">' +
        '<div>' +
          '<h2 class="card-title">' + (isEn() ? "Registrations from other phones" : "تسجيلات جاية من موبايلات تانية") + '</h2>' +
          '<p class="muted-sm">' + esc(line) + '</p>' +
        '</div>' +
        '<div class="row-actions" style="flex-wrap:wrap;">' +
          '<span class="badge badge-emerald">' + rows.length + (isEn() ? " shared" : " مشترك") + '</span>' +
          '<button type="button" class="btn btn-sm btn-outline" data-action="cloud-refresh">' +
            (pending ? (isEn() ? "Reading…" : "بيقرأ…") : (isEn() ? "Refresh" : "حدّث")) + '</button>' +
        '</div>' +
      '</div>' +
      (rows.length
        ? '<div style="margin-top:12px;">' + rows.map(rowHtml).join("") + '</div>'
        : '<p class="muted-sm" style="margin-top:12px;">' + (isEn()
            ? "Nothing has come in from another phone yet. The moment someone registers on their own phone it appears here."
            : "لسه مفيش حاجة وصلت من موبايل تاني. أول ما حد يسجل من موبايله هتلاقيه هنا.") + '</p>') +
    '</div>';
  }

  var lastPaint = "";

  function render() {
    var st;
    try { st = window.FA.store.getState(); } catch (e) { return; }
    if (!on()) return;
    /* The real registrations live on admin.html behind a sign-in now.
       Nothing from the database is painted inside the public demo. */
    if (true) return;
    if (st.view !== "admin" && st.view !== "demo") return;
    if (!st.adminOpen) return;

    var sig = [st.lang, status, pending, (cache || []).length, (cache && cache[0] ? cache[0].time : "")].join("|");
    var old = document.getElementById("fa-cloud-card");
    if (old && sig === lastPaint) return;
    lastPaint = sig;
    if (old) old.parentNode.removeChild(old);

    var anchor = document.querySelector(".kpi-cards");
    if (!anchor) return;
    var holder = document.createElement("div");
    holder.innerHTML = panelHtml();
    var card = holder.firstChild;
    anchor.parentNode.insertBefore(card, anchor);

    var note = document.querySelectorAll("p.muted-sm");
    for (var i = 0; i < note.length; i++) {
      if (note[i].textContent && note[i].textContent.indexOf("موبايل تاني") > -1 &&
          note[i].textContent.indexOf("الجهاز ده بس") > -1) {
        note[i].textContent = isEn()
          ? "The block above reads the shared database, so a registration from another phone does show here."
          : "البلوك اللي فوق بيقرأ من قاعدة البيانات المشتركة، فالتسجيل اللي يتعمل من موبايل تاني بيظهر هنا.";
        break;
      }
    }
  }

  /* ---------------- the card must survive the panel re-rendering ----------------
     The app redraws the admin panel on its own; when that happens the card goes
     with it. Watch for it disappearing and put it back, so a judge who opens the
     demo always sees what came in from other phones. */
  function watch() {
    if (!window.MutationObserver || !document.body) return;
    var t = null;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () {
        t = null;
        var st;
        try { st = window.FA.store.getState(); } catch (e) { return; }
        if (!st.adminOpen) return;
        if (st.view !== "admin" && st.view !== "demo") return;
        if (document.getElementById("fa-cloud-card")) return;
        render();
      }, 250);
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------------- start ---------------- */
  function boot() {
    if (!on()) return;
    window.FA.store.subscribe(function () {
      mirror();
      paintRefused();
      render();
      if (cache === null && !pending && !autoTried && window.FA.store.getState().adminOpen) {
        var v = window.FA.store.getState().view;
        if (v === "admin" || v === "demo") { autoTried = true; pending = true; list(function () {}); }
      }
    });
    setTimeout(queueFlush, 1200);
    setTimeout(function () { try { mirror(); } catch (e) {} }, 400);
    watch();
    watchCandidates();
    setTimeout(mountCandidates, 600);

    /* no rows are read here any more: the panel moved to admin.html */
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();


  /* ---------------- across devices ----------------
     A facility reads candidates from the database, not from its own phone.
     The function behind this returns no name, no phone and no national number;
     it returns the village, the trade, the experience and the coordinates. */
  function candidates(p, cb) {
    api("rpc/worker_candidates", { method: "POST",
      body: { p_zone: (p && p.zone) || "", p_role: (p && p.role) || "" } }, function (r) {
      if (r && r.status === 200 && r.data) { cb && cb(r.data); return; }
      cb && cb(null);
    });
  }

  /* the facility asks for the contact; the request lands in the panel and the
     admin opens the number. The platform stays in the middle. */
  function askContact(p, cb) {
    api("contact_requests", { method: "POST", headers: { "Prefer": "return=minimal" },
      body: { worker_ref: p.ref || "", factory_name: p.name || "", factory_phone: p.phone || "", note: p.note || "" } },
      function (r) { cb && cb(!!(r && (r.status === 201 || r.status === 200))); });
  }

  /* the worker corrects his own record: the key he got when he registered. */
  function updateWorker(ref, key, record, cb) {
    api("rpc/worker_update", { method: "POST",
      body: { p_ref: ref || "", p_key: key || "", p_record: trim(record || {}) } },
      function (r) { cb && cb(!!(r && r.status === 200 && r.data === true)); });
  }


  /* ---------------- the photos leave the phone ----------------
     A private bucket, one folder per registration. The record keeps the path,
     never the bytes. A failed upload never costs the registration: the row is
     already saved, the photos are retried on the next attempt. */
  var DOC_KEYS = ["idFront", "idBack", "selfie", "certificate"];

  function uploadDocs(rec, cb) {
    if (!on() || !rec || !rec.id) { cb && cb(null); return; }
    var paths = {}, waiting = 0, failed = 0, started = false;
    DOC_KEYS.forEach(function (k) {
      var v = rec[k];
      if (typeof v !== "string" || v.indexOf("data:") !== 0) return;
      waiting++; started = true;
      var path = rec.id + "/" + k + "-" + Date.now() + "." ;
      fetch(v).then(function (r) { return r.blob(); }).then(function (b) {
        var ext = (String(b.type || "image/jpeg").split("/")[1] || "jpg").replace("jpeg", "jpg");
        var full = path + ext;
        return fetch(SUPA_URL + "/storage/v1/object/worker-docs/" + full, {
          method: "POST",
          headers: { apikey: SUPA_KEY, Authorization: "Bearer " + SUPA_KEY,
            "Content-Type": b.type || "image/jpeg", "cache-control": "3600" },
          body: b
        }).then(function (res) {
          if (res && (res.ok || res.status === 200)) paths[k] = full; else failed++;
        });
      }).catch(function () { failed++; }).then(function () {
        if (--waiting === 0) cb && cb(failed ? null : paths);
      });
    });
    if (!started) cb && cb({});
  }

  /* a short-lived link to one photo — signed for the signed-in admin only */
  function signDoc(path, token, cb) {
    fetch(SUPA_URL + "/storage/v1/object/sign/worker-docs/" + path, {
      method: "POST",
      headers: { apikey: SUPA_KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 600 })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.signedURL) { cb && cb(SUPA_URL + "/storage/v1" + j.signedURL); return; }
      cb && cb(null);
    }).catch(function () { cb && cb(null); });
  }


  /* ---------------- the facility sees who registered from any phone ---------------- */
  function km(a, b) {
    if (!a || !b || a[0] == null || b[0] == null) return null;
    var R = 6371, dLat = (b[0] - a[0]) * Math.PI / 180, dLon = (b[1] - a[1]) * Math.PI / 180;
    var s1 = Math.sin(dLat / 2), s2 = Math.sin(dLon / 2);
    var x = s1 * s1 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * s2 * s2;
    return Math.round(2 * R * Math.asin(Math.sqrt(x)) * 10) / 10;
  }

  function mountCandidates() {
    var box = document.getElementById("cloud-cands");
    if (!box || box.getAttribute("data-done") || !on()) return;
    box.setAttribute("data-done", "1");
    var st;
    try { st = window.FA.store.getState(); } catch (e) { return; }
    var isEn = st.lang === "en";
    var fac = st.factoryProfile || {};
    var facPt = (fac.gpsLat && fac.gpsLng) ? [fac.gpsLat, fac.gpsLng] : null;

    box.innerHTML = '<div class="card" style="margin-bottom:16px"><h3 class="card-title" style="margin:0 0 4px">' +
      (isEn ? "Registered from their own phones" : "سجّلوا من موبايلاتهم") + '</h3>' +
      '<p class="muted-sm" style="margin:0 0 10px">' +
      (isEn ? "Read from the platform database. No name, no number — ask for the contact and the platform opens it."
            : "من قاعدة بيانات المنصة. من غير اسم ولا رقم — اطلب التواصل والمنصة تفتحه.") + '</p>' +
      '<div class="muted-sm">…</div></div>';

    var z0 = box.getAttribute("data-zone") || "", r0 = box.getAttribute("data-role") || "";
    if (z0 === "all") z0 = "";
    if (r0 === "all") r0 = "";
    /* the database only answers a named markaz and a named trade — nothing else */
    if (!z0 || !r0) {
      box.innerHTML = '<div class="card" style="margin-bottom:16px"><h3 class="card-title" style="margin:0 0 4px">' +
        (isEn ? "Registered from their own phones" : "سجّلوا من موبايلاتهم") + '</h3>' +
        '<p class="muted-sm" style="margin:0">' +
        (isEn ? "Pick a markaz and a trade to see who registered near you."
              : "اختار المركز والصنعة عشان تشوف مين سجّل قريب منك.") + '</p></div>';
      return;
    }
    candidates({ zone: z0, role: r0 }, function (rows) {
      if (!rows) {
        box.innerHTML = '<div class="card"><p class="muted-sm" style="margin:0">' +
          (isEn ? "Could not read the database right now." : "مش قادر أقرأ من قاعدة البيانات دلوقتي.") + '</p></div>';
        return;
      }
      if (!rows.length) {
        box.innerHTML = '<div class="card" style="margin-bottom:16px"><h3 class="card-title" style="margin:0 0 4px">' +
          (isEn ? "Registered from their own phones" : "سجّلوا من موبايلاتهم") + '</h3>' +
          '<p class="muted-sm" style="margin:0">' +
          (isEn ? "Nobody has registered from another phone yet." : "لسه محدش سجل من موبايل تاني.") + '</p></div>';
        return;
      }
      var html = rows.map(function (r) {
        var role = "";
        try { role = window.FA.store.getRoleLabel(r.role_id) || r.role_id; } catch (e) { role = r.role_id || ""; }
        var d = km(facPt, (r.lat != null && r.lng != null) ? [r.lat, r.lng] : null);
        var dist = d != null ? (d + (isEn ? " km" : " كم")) : (r.markaz || "");
        return '<div class="cand-row" style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-top:1px solid rgba(0,0,0,.08)">' +
          '<div><strong>' + (role || "—") + '</strong>' +
          '<div class="muted-sm">' + (r.village || r.markaz || "—") + ' · ' + (r.experience_years != null ? r.experience_years : 0) +
          (isEn ? " yrs" : " سنة خبرة") + ' · ' + dist + (r.reviewed ? " · " + (isEn ? "reviewed" : "اتُراجع") : "") + '</div></div>' +
          '<button type="button" class="btn btn-sm btn-outline" data-ask="' + String(r.ref || "") + '">' +
          (isEn ? "Ask for the contact" : "اطلب التواصل") + '</button></div>';
      }).join("");
      box.innerHTML = '<div class="card" style="margin-bottom:16px"><h3 class="card-title" style="margin:0 0 4px">' +
        (isEn ? "Registered from their own phones" : "سجّلوا من موبايلاتهم") + ' <span class="badge">' + rows.length + '</span></h3>' +
        '<p class="muted-sm" style="margin:0 0 6px">' +
        (isEn ? "No name, no number — ask for the contact and the platform opens it."
              : "من غير اسم ولا رقم — اطلب التواصل والمنصة تفتحه.") + '</p>' + html + '</div>';
      Array.prototype.forEach.call(box.querySelectorAll("[data-ask]"), function (b) {
        b.addEventListener("click", function () {
          b.disabled = true;
          b.textContent = isEn ? "Sending…" : "بيتبعت…";
          askContact({ ref: b.getAttribute("data-ask"), name: fac.nameAr || "", phone: fac.officerPhone || "" }, function (ok) {
            b.textContent = ok ? (isEn ? "Sent" : "وصل الطلب") : (isEn ? "Try again" : "جرّب تاني");
            if (!ok) b.disabled = false;
          });
        });
      });
    });
  }

  /* the page redraws itself; put the block back when it does */
  function watchCandidates() {
    if (!document.body || !window.MutationObserver) return;
    var t = null;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = null; mountCandidates(); }, 200);
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* حالة التسجيل من قاعدة البيانات بالـ ref بتاعه (view مفتوح للقراءة) */
  function statusOf(ref, cb) {
    if (!on() || !ref) { cb(null); return; }
    api("registration_status?select=status,review_note&ref=eq." + encodeURIComponent(String(ref)) + "&limit=1", null, function (r) {
      if (r && r.status === 200 && r.data && r.data.length) cb(r.data[0]);
      else cb(null);
    });
  }

  /* ---------------- ملف المنشأة على المنصة، مش في المتصفح بس ---------------- */
  function facKey(ref) {
    var map = {};
    try { map = JSON.parse(localStorage.getItem("forsatak_my_factory") || "{}") || {}; } catch (e) { map = {}; }
    if (!map[ref]) {
      var s2 = "", hex = "0123456789abcdef";
      for (var i = 0; i < 32; i++) s2 += hex[Math.floor(Math.random() * 16)];
      map[ref] = s2;
      try { localStorage.setItem("forsatak_my_factory", JSON.stringify(map)); } catch (e2) {}
    }
    return map[ref];
  }

  function saveFacilityProfile(ref, rec, cb) {
    if (!ref) { if (cb) cb(null); return; }
    var key = facKey(String(ref));
    api("facility_profiles?on_conflict=ref", {
      method: "POST",
      headers: { "x-fac-key": key, "Prefer": "resolution=merge-duplicates,return=minimal" },
      body: { ref: String(ref), edit_key: key, record: rec || {}, updated_at: new Date().toISOString() }
    }, function (r) { if (cb) cb(r); });
  }

  function loadFacilityProfile(ref, cb) {
    if (!ref) { if (cb) cb(null); return; }
    var key = facKey(String(ref));
    api("facility_profiles?ref=eq." + encodeURIComponent(String(ref)) + "&select=record", { headers: { "x-fac-key": key } }, function (r) {
      var rec = (r && r.data && r.data.length && r.data[0]) ? r.data[0].record : null;
      if (cb) cb(rec);
    });
  }

  window.FA.cloud = {
    statusOf: statusOf,
    on: on,
    check: check,
    list: list,
    mirror: mirror,
    queueFlush: queueFlush,
    panelHtml: panelHtml,
    candidates: candidates,
    askContact: askContact,
    updateWorker: updateWorker,
    uploadDocs: uploadDocs,
    signDoc: signDoc,
    mountCandidates: mountCandidates,
    cooled: cooled,
    saveFacilityProfile: saveFacilityProfile,
    loadFacilityProfile: loadFacilityProfile
  };
})();
