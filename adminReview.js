/* ==========================================================================
   مراجعة التسجيلات — تاب خامس في لوحة الإدارة الحقيقية.
   كل تسجيل جديد (عامل أو منشأة) بيوصل «قيد المراجعة» في القاعدة، والتسجيلات
   اللي قبل كده بتتعامل على إنها مقبولة. من هنا: قبول · رفض · استنى شوية.
   ========================================================================== */
(function () {
  var SESSION = "fa_admin_session_v1";
  var URL_BASE = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";
  var REJECT_REASONS = [
    ["incomplete", "البيانات ناقصة أو مش واضحة"],
    ["id", "الرقم القومي أو صور البطاقة مش مطابقة"],
    ["phone", "الموبايل مش بيترد عليه"],
    ["duplicate", "فيه تسجيل تاني بنفس الشخص"],
    ["fake", "بيانات مش حقيقية"],
    ["other", "سبب تاني"]
  ];

  var rows = [];
  var openId = "";
  var flash = "";
  var busy = false;

  function esc(v) {
    var s = (v === undefined || v === null) ? "" : String(v);
    if (s === "undefined" || s === "null" || s === "NaN") s = "";
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function tok() {
    try { var s = JSON.parse(localStorage.getItem(SESSION) || "null"); return s && s.access_token || null; } catch (e) { return null; }
  }
  function rest(method, path, body) {
    var t = tok();
    if (!t) return Promise.resolve({ ok: false, status: 401, body: null });
    return fetch(URL_BASE + "/rest/v1/" + path, {
      method: method,
      headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json", Prefer: "return=representation" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.text().then(function (x) { var d = null; try { d = x ? JSON.parse(x) : null; } catch (e) {} return { ok: r.ok, status: r.status, body: d }; });
    }).catch(function () { return { ok: false, status: 0, body: null }; });
  }
  function statusOf(r) { return (r.record && r.record.status) || "approved"; }
  function pending() { return rows.filter(function (r) { return statusOf(r) === "pending"; }); }
  function kindLabel(r) { return r.kind === "factory" ? "منشأة" : "عامل"; }
  function fmt(d) { return d ? String(d).slice(0, 10) : ""; }

  function load() {
    return rest("GET", "registrations?select=id,kind,name,phone,markaz,record,created_at&order=created_at.desc&limit=500").then(function (r) {
      rows = r.ok ? (r.body || []) : [];
      draw();
    });
  }

  /* ---------------- the tab ---------------- */
  function ensureTab() {
    var nav = document.getElementById("ops-tabs");
    if (!nav) return;
    var mine = nav.querySelector('[data-tab="rev"]');
    var n = pending().length;
    var html = "المراجعة" + (n ? "<i>" + n + "</i>" : "");
    if (!mine) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-tab", "rev");
      b.innerHTML = html;
      nav.appendChild(b);
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); show(); load(); }, true);
    } else if (mine.innerHTML !== html) {
      mine.innerHTML = html;
    }
  }

  function hideMine() {
    var s = document.getElementById("ops-rev");
    if (s) s.classList.add("hidden");
  }
  function show() {
    var s = document.getElementById("ops-rev");
    if (!s) return;
    ["over", "pl", "sub"].forEach(function (k) { var e = document.getElementById("ops-" + k); if (e) e.classList.add("hidden"); });
    var regs = document.getElementById("ops-regs");
    if (regs) regs.classList.add("hidden");
    s.classList.remove("hidden");
    document.querySelectorAll("#ops-tabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab") === "rev");
    });
    window.scrollTo(0, 0);
  }

  function section() {
    var panel = document.getElementById("panel");
    if (!panel) return null;
    var s = document.getElementById("ops-rev");
    if (!s) {
      s = document.createElement("section");
      s.id = "ops-rev";
      s.className = "card ops-sec hidden";
      panel.appendChild(s);
    }
    return s;
  }

  /* ---------------- the screens ---------------- */
  function queueHtml() {
    var list = pending();
    var head = '<div class="rv-head"><h2>طلبات مستنية المراجعة</h2>' +
      '<span class="rv-count">' + list.length + ' في الانتظار</span></div>' +
      '<p class="rv-sub">كل تسجيل جديد من أي موبايل بيوصل هنا. افتح الطلب، بص على بياناته وصوره، وبعدين اقبل أو ارفض.</p>';
    if (!list.length) {
      return head + '<div class="rv-empty">مفيش طلبات مستنية دلوقتي. أي حد يسجل جديد هيظهر هنا على طول.</div>' +
        (flash ? '<div class="rv-flash">' + esc(flash) + '</div>' : "");
    }
    return head + (flash ? '<div class="rv-flash">' + esc(flash) + '</div>' : "") +
      '<div class="rv-list">' + list.map(function (r) {
        var rec = r.record || {};
        var LB = window.FA_LABELS;
        var trade = r.kind === "factory"
          ? (rec.activityAr || (LB && LB.facilityType(rec.facilityType)) || rec.facilityTypeOther || "منشأة")
          : (rec.roleText || (LB && LB.role(rec.roleId)) || "");
        return '<button type="button" class="rv-row" data-rv-open="' + esc(r.id) + '">' +
          '<div class="rv-row-main">' +
            '<strong>' + esc(r.name || "بدون اسم") + '</strong>' +
            '<span class="rv-kind">' + kindLabel(r) + '</span>' +
            '<div class="rv-meta">' + esc(r.markaz || "—") + (trade ? " · " + esc(trade) : "") + '</div>' +
          '</div>' +
          '<div class="rv-row-side">' +
            '<span class="rv-date">' + esc(fmt(r.created_at)) + '</span>' +
            '<span class="rv-open">افتح الملف</span>' +
          '</div>' +
        '</button>';
      }).join("") + '</div>';
  }

  function field(k, v) {
    var val = (v === undefined || v === null || v === "") ? "" : String(v);
    if (!val || val === "undefined" || val === "null") return "";
    return '<div class="rv-f"><span>' + k + '</span><b>' + esc(val) + '</b></div>';
  }

  function fileHtml(r) {
    var rec = r.record || {};
    var LB = window.FA_LABELS;
    var isFactory = r.kind === "factory";
    var S = window.FA && window.FA.store;
    var zone = r.markaz || "";
    var rowsHtml = "";
    if (isFactory) {
      var fRole = (LB && LB.role(rec.roleId)) || rec.roleId || "";
      var fShift = (LB && LB.shift(rec.shiftId)) || "";
      rowsHtml = field("المنشأة", r.name) +
        field("نوع المنشأة", (LB && LB.facilityType(rec.facilityType)) || rec.facilityTypeOther) +
        field("المركز", zone) +
        field("المسؤول", rec.officerName) +
        field("الموبايل", r.phone || rec.officerPhone) +
        field("محتاجة إيه", fRole || rec.titleAr) +
        field("عدد العمال المطلوبين", rec.neededCount) +
        field("الوردية", fShift) +
        field("النشاط", rec.activityAr) +
        field("السجل التجاري", rec.registryNo) +
        field("البطاقة الضريبية", rec.taxNo) +
        field("العنوان", rec.address);
    } else {
      var exps = (Array.isArray(rec.experiences) ? rec.experiences : []).map(function (x) {
        var bits = [];
        if (x.place) bits.push(x.place);
        var rl = (window.FA_LABELS && window.FA_LABELS.role(x.roleId)) || "";
        if (rl) bits.push(rl);
        if (Number(x.years)) bits.push(Number(x.years) + " سنة");
        return bits.filter(Boolean).join(" · ");
      }).filter(Boolean);
      var wtLabel = (LB && LB.workType(rec.workType)) || "";
      var avLabel = (LB && LB.availability(rec.availability)) || "";
      var roleLabel = rec.roleText || (LB && LB.role(rec.roleId)) || "";
      rowsHtml = field("الاسم", r.name) +
        field("الرقم القومي", rec.nationalId) +
        field("الموبايل", r.phone) +
        field("المركز", zone) +
        field("القرية أو أقرب علامة", rec.city) +
        field("الصنعة", roleLabel) +
        field("إجمالي الخبرة", rec.experienceYears ? rec.experienceYears + " سنة" : "") +
        field("نوع الشغل المطلوب", wtLabel) +
        field("الراتب المتوقع", Number(rec.expectedSalary) ? rec.expectedSalary + " جنيه" : "") +
        field("الجاهزية", avLabel) +
        (exps.length ? '<div class="rv-f rv-f-block"><span>تجارب الشغل</span><b>' + exps.map(function (t) { return '<i>' + esc(t) + '</i>'; }).join("") + '</b></div>' : "");
    }
    var photos = (rec.photos && rec.photos.length) ? rec.photos : [];
    var photoNote = photos.length
      ? '<div class="rv-photos">' + photos.slice(0, 4).map(function (src) {
          return '<img src="' + esc(src) + '" alt="" />';
        }).join("") + '</div>'
      : '<p class="rv-hint">الصور (البطاقة والصورة الشخصية) بتتشاف على جهاز اللي سجل، مش بتترفع لقاعدة البيانات.</p>';

    return '<button type="button" class="rv-back" data-rv-back="1">← رجوع للطلبات</button>' +
      '<div class="rv-file-head"><h2>' + esc(r.name || "بدون اسم") + '</h2>' +
        '<span class="rv-kind">' + kindLabel(r) + '</span></div>' +
      '<p class="rv-sub">وصل في ' + esc(fmt(r.created_at)) + '</p>' +
      '<div class="rv-fields">' + rowsHtml + '</div>' +
      photoNote +
      ((r.kind === "worker" && rec.nationalId && !field("الرقم القومي", rec.nationalId))
        ? '<p class="rv-hint">الرقم القومي اللي كتبه: ' + esc(rec.nationalId) + '</p>'
        : "") +
      '<div class="rv-actions">' +
        '<button type="button" class="rv-act rv-ok" data-rv-act="approved" data-rv-id="' + esc(r.id) + '">قبول</button>' +
        '<button type="button" class="rv-act rv-no" data-rv-act="reject" data-rv-id="' + esc(r.id) + '">رفض</button>' +
        '<button type="button" class="rv-act rv-wait" data-rv-act="pending" data-rv-id="' + esc(r.id) + '">استنى شوية</button>' +
      '</div>' +
      '<div class="rv-reject" id="rv-reject" hidden>' +
        '<label class="rv-label" for="rv-reason">سبب الرفض</label>' +
        '<select id="rv-reason" class="rv-select">' + REJECT_REASONS.map(function (x) {
          return '<option value="' + x[0] + '">' + x[1] + '</option>';
        }).join("") + '</select>' +
        '<input id="rv-note" class="rv-input" type="text" placeholder="سطر توضيحي (اختياري)" />' +
        '<div class="rv-actions">' +
          '<button type="button" class="rv-act rv-no" data-rv-act="reject-confirm" data-rv-id="' + esc(r.id) + '">تأكيد الرفض</button>' +
          '<button type="button" class="rv-act" data-rv-cancel="1">إلغاء</button>' +
        '</div>' +
      '</div>';
  }

  function draw() {
    ensureTab();
    var s = section();
    if (!s) return;
    if (openId) {
      var r = rows.filter(function (x) { return String(x.id) === String(openId); })[0];
      s.innerHTML = r ? fileHtml(r) : '<p class="rv-empty">الطلب ده مش موجود.</p>';
    } else {
      s.innerHTML = queueHtml();
    }
  }

  function mergeRecord(r, patch) {
    var rec = {};
    for (var k in (r.record || {})) if (Object.prototype.hasOwnProperty.call(r.record, k)) rec[k] = r.record[k];
    for (var j in patch) if (Object.prototype.hasOwnProperty.call(patch, j)) rec[j] = patch[j];
    return rec;
  }

  function act(id, what, extra) {
    var r = rows.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!r || busy) return;
    busy = true;
    var patch = { status: what, reviewedAt: new Date().toISOString() };
    if (what === "approved") patch.reviewed = true;
    if (extra) for (var k in extra) patch[k] = extra[k];
    var rec = mergeRecord(r, patch);
    rest("PATCH", "registrations?id=eq." + encodeURIComponent(id), { record: rec }).then(function (res) {
      busy = false;
      if (res.ok) {
        r.record = rec;
        flash = what === "approved"
          ? "اتقبل: " + (r.name || "") + " بقى ظاهر للمنشآت."
          : what === "pending"
            ? "اتساب في الانتظار: " + (r.name || "")
            : "اترفض: " + (r.name || "") + "، والسبب وصل له.";
        openId = "";
        draw();
        var tb = document.querySelector('[data-tab="rev"]');
        if (tb) tb.click();
      } else {
        flash = "مش قادر أحفظ. جرّب تاني.";
        draw();
      }
    });
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var open = t.closest("[data-rv-open]");
    if (open) { e.preventDefault(); openId = open.getAttribute("data-rv-open"); flash = ""; draw(); show(); window.scrollTo(0, 0); return; }
    var back = t.closest("[data-rv-back]");
    if (back) { e.preventDefault(); openId = ""; draw(); show(); return; }
    var cancel = t.closest("[data-rv-cancel]");
    if (cancel) { e.preventDefault(); var box = document.getElementById("rv-reject"); if (box) box.hidden = true; return; }
    var a = t.closest("[data-rv-act]");
    if (!a) return;
    var what = a.getAttribute("data-rv-act");
    var id = a.getAttribute("data-rv-id");
    if (what === "reject") {
      e.preventDefault();
      var b = document.getElementById("rv-reject");
      if (b) { b.hidden = false; b.scrollIntoView({ block: "center" }); }
      return;
    }
    if (what === "reject-confirm") {
      e.preventDefault();
      var sel = document.getElementById("rv-reason");
      var note = document.getElementById("rv-note");
      var reasonId = sel ? sel.value : "other";
      var label = (REJECT_REASONS.filter(function (x) { return x[0] === reasonId; })[0] || REJECT_REASONS[5])[1];
      act(id, "rejected", { rejectReason: label, reviewNote: note && note.value ? note.value : "" });
      return;
    }
    e.preventDefault();
    act(id, what);
  }, true);

  function boot() {
    load();
    var nav = document.getElementById("ops-tabs");
    if (nav && window.MutationObserver) {
      new MutationObserver(function () { ensureTab(); }).observe(nav, { childList: true });
    }
    /* الشارة لازم تبان حتى لو الصفحة اترسمت تاني بعد ما البيانات وصلت */
    setTimeout(function () { ensureTab(); }, 1200);
    setTimeout(function () { ensureTab(); }, 3000);
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("#ops-tabs [data-tab]") : null;
      if (!b) return;
      if (b.getAttribute("data-tab") !== "rev") hideMine();
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.FAReview = { reload: load, pendingCount: function () { return pending().length; } };
})();

/* ==========================================================================
   تاب «البلاغات»: كل بلاغ حقيقي من صفحة المشكلة بيوصل هنا، والإدارة تتصرف.
   ========================================================================== */
(function () {
  var SESSION = "fa_admin_session_v1";
  var URL_BASE = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";
  var rows = [], openId = "", flash = "";

  function esc(v) {
    var s = (v === undefined || v === null) ? "" : String(v);
    if (s === "undefined" || s === "null" || s === "NaN") s = "";
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function tok() { try { var s = JSON.parse(localStorage.getItem(SESSION) || "null"); return s && s.access_token || null; } catch (e) { return null; } }
  function rest(method, path, body) {
    var t = tok();
    if (!t) return Promise.resolve({ ok: false, status: 401, body: null });
    return fetch(URL_BASE + "/rest/v1/" + path, {
      method: method,
      headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json", Prefer: "return=representation" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.text().then(function (x) { var d = null; try { d = x ? JSON.parse(x) : null; } catch (e) {} return { ok: r.ok, status: r.status, body: d }; });
    }).catch(function () { return { ok: false, status: 0, body: null }; });
  }
  function waiting() { return rows.filter(function (r) { return (r.status || "new") === "new"; }); }
  function fmt(d) { return d ? String(d).slice(0, 10) : ""; }
  function sideLabel(v) { return v === "facility" ? "منشأة" : "عامل"; }
  function reasonLabel(id) {
    var m = { late: "مش بيجي في المواعيد", quit: "سايب الشغل من غير إبلاغ", work: "مش بيعمل شغله", behaviour: "سلوك غير مناسب", other: "سبب تاني" };
    return m[id] || "";
  }
  function statusLabel(s) {
    var m = {
      new: "جديد", warned: "اتاخد إنذار", resolved: "اتحل",
      alert: "اتاخد إنذار", replace: "اتطلب استبدال", suspend: "اتوقف الحساب", closed: "اتقفل"
    };
    return m[s || "new"] || "جديد";
  }
  var ACTION_LABEL = { alert: "إنذار", replace: "طلب استبدال", suspend: "إيقاف الحساب", closed: "إقفال البلاغ" };

  function loadReports() {
    return rest("GET", "problem_reports?select=*&order=created_at.desc&limit=300").then(function (r) {
      rows = r.ok ? (r.body || []) : [];
      draw();
    });
  }

  function ensureTab() {
    var nav = document.getElementById("ops-tabs");
    if (!nav) return;
    var n = waiting().length;
    var html = "البلاغات" + (n ? "<i>" + n + "</i>" : "");
    var mine = nav.querySelector('[data-tab="reports"]');
    if (!mine) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-tab", "reports");
      b.innerHTML = html;
      nav.appendChild(b);
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); show(); loadReports(); }, true);
    } else if (mine.innerHTML !== html) mine.innerHTML = html;
  }

  function section() {
    var panel = document.getElementById("panel");
    if (!panel) return null;
    var s = document.getElementById("ops-reports");
    if (!s) {
      s = document.createElement("section");
      s.id = "ops-reports";
      s.className = "card ops-sec hidden";
      panel.appendChild(s);
    }
    return s;
  }
  function hideMine() { var s = document.getElementById("ops-reports"); if (s) s.classList.add("hidden"); }
  function show() {
    var s = section();
    if (!s) return;
    ["over", "pl", "sub"].forEach(function (k) { var e = document.getElementById("ops-" + k); if (e) e.classList.add("hidden"); });
    var regs = document.getElementById("ops-regs"); if (regs) regs.classList.add("hidden");
    var rev = document.getElementById("ops-rev"); if (rev) rev.classList.add("hidden");
    s.classList.remove("hidden");
    document.querySelectorAll("#ops-tabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab") === "reports");
    });
    window.scrollTo(0, 0);
  }

  function reportRow(r, done) {
    return '<button type="button" class="rv-row" data-rp-open="' + esc(r.id) + '">' +
      '<div class="rv-row-main"><strong>' + esc(r.worker || r.facility || "بلاغ") + '</strong>' +
        '<span class="rv-kind">' + sideLabel(r.side) + '</span>' +
        '<div class="rv-meta">' + esc(reasonLabel(r.reason)) +
          (r.facility ? " · " + esc(r.facility) : "") +
          (done ? " · " + esc(statusLabel(r.status)) + (r.placement_id ? " · مربوط بتعيين" : "") : "") + '</div></div>' +
      '<div class="rv-row-side"><span class="rv-date">' + esc(fmt(done ? (r.acted_at || r.created_at) : r.created_at)) + '</span><span class="rv-open">افتح البلاغ</span></div>' +
    '</button>';
  }

  function queueHtml() {
    var list = waiting();
    var done = rows.filter(function (r) { return (r.status || "new") !== "new"; });
    var head = '<div class="rv-head"><h2>بلاغات مستنية التصرف</h2><span class="rv-count">' + list.length + ' في الانتظار</span></div>' +
      '<p class="rv-sub">كل بلاغ من صفحة «مشكلة بين منشأة وموظف» بيوصل هنا. افتحه، شوف مين بلّغ عن مين والسبب والتفاصيل، وبعدين إنذار أو طلب استبدال أو إيقاف أو إقفال. الإجراء بيتسجل على البلاغ وعلى التعيين نفسه.</p>' +
      (flash ? '<div class="rv-flash">' + esc(flash) + '</div>' : '');
    var waitHtml = list.length
      ? '<div class="rv-list">' + list.map(function (r) { return reportRow(r, false); }).join("") + '</div>'
      : '<div class="rv-empty">مفيش بلاغات مستنية دلوقتي.</div>';
    var doneHtml = done.length
      ? '<h3 class="rv-h" style="margin-top:18px;">اتصرف فيها (' + done.length + ')</h3>' +
        '<div class="rv-list">' + done.map(function (r) { return reportRow(r, true); }).join("") + '</div>'
      : '';
    return head + waitHtml + doneHtml;
  }

  function field(k, v) {
    if (!v) return "";
    return '<div class="rv-f"><span>' + k + '</span><b>' + esc(v) + '</b></div>';
  }

  function fileHtml(r) {
    return '<button type="button" class="rv-back" data-rp-back="1">← رجوع للبلاغات</button>' +
      '<div class="rv-file-head"><h2>بلاغ ' + esc(r.ref || "") + '</h2><span class="rv-kind">' + esc(statusLabel(r.status)) + '</span></div>' +
      '<p class="rv-sub">وصل في ' + esc(fmt(r.created_at)) + '</p>' +
      '<div class="rv-fields">' +
        field("اللي بلّغ", sideLabel(r.side)) +
        field("الموظف", r.worker) +
        field("المنشأة", r.facility) +
        field("السبب", reasonLabel(r.reason)) +
        field("التفاصيل", r.details) +
        field("الموبايل", r.phone) +
        field("التاريخ", fmt(r.created_at)) +
        field("التصرف", ACTION_LABEL[r.action] || r.action) +
        field("تاريخ التصرف", fmt(r.acted_at)) +
        field("التعيين", r.placement_id ? String(r.placement_id).slice(0, 8) : "") +
      '</div>' +
      (r.placement_id
        ? '<p class="rv-sub">البلاغ ده مربوط بتعيين على المنصة: الإنذار بيسيب التعيين شغال، وطلب الاستبدال بيحوّله لـ«استبدال جارٍ»، وإيقاف الحساب بيقفل التعيين، والإقفال بيسيب كل حاجة زي ما هي.</p>'
        : '<p class="rv-sub">البلاغ ده مش مربوط بتعيين، فالإجراء بيتسجل على البلاغ بس.</p>') +
      '<div class="rv-actions">' +
        '<button type="button" class="rv-act rv-wait" data-rp-act="alert" data-rp-id="' + esc(r.id) + '">إنذار</button>' +
        '<button type="button" class="rv-act" data-rp-act="replace" data-rp-id="' + esc(r.id) + '">طلب استبدال</button>' +
        '<button type="button" class="rv-act rv-no" data-rp-act="suspend" data-rp-id="' + esc(r.id) + '">إيقاف الحساب</button>' +
        '<button type="button" class="rv-act rv-ok" data-rp-act="closed" data-rp-id="' + esc(r.id) + '">إقفال البلاغ</button>' +
      '</div>';
  }

  function draw() {
    ensureTab();
    var s = section();
    if (!s) return;
    if (openId) {
      var r = rows.filter(function (x) { return String(x.id) === String(openId); })[0];
      s.innerHTML = r ? fileHtml(r) : '<p class="rv-empty">البلاغ ده مش موجود.</p>';
    } else {
      s.innerHTML = queueHtml();
    }
  }

  function act(id, what) {
    var r = rows.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!r) return;
    var label = ACTION_LABEL[what] || what;
    /* الإجراء بيتكتب على البلاغ وعلى التعيين اللي هو مربوط بيه، في نفس القاعدة */
    rest("POST", "rpc/platform_action", { p_report: id, p_action: what }).then(function (res) {
      if (res.ok && res.body && res.body.ok) {
        r.status = what; r.action = what; r.acted_at = new Date().toISOString();
        flash = "اتسجل: " + label + " على البلاغ " + (r.ref || "") +
          (r.placement_id ? " وعلى التعيين." : ".");
        openId = "";
        loadReports();
        var tb = document.querySelector('[data-tab="reports"]');
        if (tb) tb.click();
      } else {
        flash = "مش قادر أسجّل الإجراء. جرّب تاني.";
        draw();
      }
    });
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var open = t.closest("[data-rp-open]");
    if (open) { e.preventDefault(); openId = open.getAttribute("data-rp-open"); flash = ""; draw(); show(); return; }
    var back = t.closest("[data-rp-back]");
    if (back) { e.preventDefault(); openId = ""; draw(); show(); return; }
    var a = t.closest("[data-rp-act]");
    if (!a) return;
    e.preventDefault();
    act(a.getAttribute("data-rp-act-id") || a.getAttribute("data-rp-id"), a.getAttribute("data-rp-act"));
  }, true);

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#ops-tabs [data-tab]") : null;
    if (!b) return;
    if (b.getAttribute("data-tab") !== "reports") hideMine();
  }, true);

  function boot() {
    loadReports();
    var nav = document.getElementById("ops-tabs");
    if (nav && window.MutationObserver) new MutationObserver(function () { ensureTab(); }).observe(nav, { childList: true });
    setTimeout(function () { ensureTab(); }, 1200);
    setTimeout(function () { ensureTab(); }, 3000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.FAReports = { reload: loadReports, waiting: function () { return waiting().length; } };
})();
