/* لوحة الإدارة — نظرة عامة + متابعة المطابقات + الباقات
   كله مربوط ببعض: التسجيلات (موظف/منشأة) ← طلبات التواصل ← مطابقة ← تقييم/مشكلة ← باقة المنشأة.
   محتاج تشغيل schema.sql مرة واحدة في Supabase. */
(function () {
  "use strict";
  var U = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var K = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";
  var SESSION = "fa_admin_session_v1";
  var $ = function (id) { return document.getElementById(id); };
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function tok() { try { var s = JSON.parse(localStorage.getItem(SESSION) || "null"); return s && s.access_token || null; } catch (e) { return null; } }

  function rest(method, path, body) {
    var t = tok();
    if (!t) return Promise.resolve({ ok: false, status: 401, body: null });
    return fetch(U + "/rest/v1/" + path, {
      method: method,
      headers: { apikey: K, Authorization: "Bearer " + t, "Content-Type": "application/json", Prefer: "return=representation" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.text().then(function (x) { var d = null; try { d = x ? JSON.parse(x) : null; } catch (e) {} return { ok: r.ok, status: r.status, body: d }; });
    }).catch(function () { return { ok: false, status: 0, body: null }; });
  }

  var STAGES = [["contacted", "تم التواصل"], ["interview", "مقابلة"], ["hired", "اتعيّن"], ["working", "شغّال"], ["ended", "خلّص"], ["problem", "فيه مشكلة"], ["cancelled", "اتلغى"]];
  var STAGE = {}; STAGES.forEach(function (s) { STAGE[s[0]] = s[1]; });
  var PLANS = { pay_per_post: ["الدفع لكل إعلان", 450], monthly_basic: ["الاشتراك الشهري الأساسي", 1450], bulk: ["باقة التوظيف الجماعي", 0], custom: ["باقة مخصصة", 0] };

  var D = { regs: [], contacts: [], pl: [], subs: [], missing: false, err: "" };
  var tab = "over", plFilter = "all", inited = false, prefill = {};

  function today() { return new Date().toISOString().slice(0, 10); }
  function addDays(s, n) { var d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function daysLeft(end) { return Math.round((new Date(end + "T00:00:00Z") - new Date(today() + "T00:00:00Z")) / 864e5); }
  function fmtD(s) { return s ? String(s).slice(0, 10) : "—"; }
  function money(n) { return Number(n || 0).toLocaleString("en-US") + " ج"; }

  function byKind(k) { return D.regs.filter(function (r) { return r.kind === k; }); }
  function reg(id) { for (var i = 0; i < D.regs.length; i++) if (String(D.regs[i].id) === String(id)) return D.regs[i]; return null; }
  function facName(r) { return r ? (r.name || (r.record && (r.record.factoryAr || r.record.titleAr)) || "منشأة") : ""; }
  function subState(s) {
    if (s.status === "cancelled") return ["ملغية", "badge-grey", 9];
    var d = daysLeft(s.ends_on);
    if (d < 0) return ["منتهية", "b-bad", 0];
    if (d <= 7) return ["تخلص خلال " + d + " يوم", "b-warn", 1];
    return ["نشطة", "b-ok", 2];
  }
  function activeSub(ref) {
    return D.subs.some(function (s) { return String(s.factory_ref) === String(ref) && s.status !== "cancelled" && daysLeft(s.ends_on) >= 0; });
  }

  /* ---------- تحميل ---------- */
  function load() {
    return Promise.all([
      rest("GET", "registrations?select=id,kind,name,phone,markaz,record,created_at&order=created_at.desc&limit=500"),
      rest("GET", "contact_requests?select=*&order=created_at.desc&limit=300"),
      rest("GET", "placements?select=*&order=created_at.desc&limit=500"),
      rest("GET", "subscriptions?select=*&order=ends_on.asc&limit=500")
    ]).then(function (r) {
      D.err = "";
      D.regs = r[0].ok ? r[0].body || [] : [];
      D.contacts = r[1].ok ? r[1].body || [] : [];
      D.missing = !(r[2].ok && r[3].ok);
      D.pl = r[2].ok ? r[2].body || [] : [];
      D.subs = r[3].ok ? r[3].body || [] : [];
      if (r[0].status === 401 || r[0].status === 403) D.err = "الجلسة انتهت. اعمل خروج وسجّل دخول تاني.";
      render();
    });
  }

  /* ---------- الهيكل ---------- */
  function build() {
    var panel = $("panel");
    var first = panel.querySelector(".card");
    if (first) first.id = "ops-regs";
    var nav = document.createElement("div");
    nav.id = "ops-tabs";
    panel.insertBefore(nav, panel.firstChild);
    ["over", "pl", "sub"].forEach(function (k) {
      var s = document.createElement("section");
      s.id = "ops-" + k; s.className = "card ops-sec";
      panel.appendChild(s);
    });
    nav.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-tab]") : null;
      if (b) go(b.getAttribute("data-tab"));
    });
    panel.addEventListener("click", onClick);
    panel.addEventListener("change", onChange);
    render();
    var rf = $("refresh");
    if (rf) rf.addEventListener("click", function () { load(); });
  }

  function go(t) { tab = t; render(); window.scrollTo(0, 0); }

  function pendingContacts() {
    return D.contacts.filter(function (c) { return !D.pl.some(function (p) { return String(p.contact_id) === String(c.id); }); });
  }
  function openProblems() { return D.pl.filter(function (p) { return p.stage === "problem" && !p.resolution; }); }
  function expiring() { return D.subs.filter(function (s) { return s.status !== "cancelled" && daysLeft(s.ends_on) <= 7; }); }
  function noPlan() { return byKind("factory").filter(function (f) { return !activeSub(f.id); }); }

  function render() {
    if (!$("ops-tabs")) return;
    var counts = { over: 0, pl: pendingContacts().length + openProblems().length, sub: expiring().length + noPlan().length };
    var labels = [["over", "نظرة عامة"], ["regs", "التسجيلات"], ["pl", "المتابعة"], ["sub", "الباقات"]];
    $("ops-tabs").innerHTML = labels.map(function (l) {
      return '<button type="button" data-tab="' + l[0] + '" class="' + (tab === l[0] ? "on" : "") + '">' + l[1] +
        (counts[l[0]] ? "<i>" + counts[l[0]] + "</i>" : "") + "</button>";
    }).join("");
    $("ops-regs").classList.toggle("hidden", tab !== "regs");
    ["over", "pl", "sub"].forEach(function (k) { $("ops-" + k).classList.toggle("hidden", tab !== k); });
    var note = D.err ? '<div class="alert alert-error">' + esc(D.err) + "</div>" : "";
    if (tab === "over") $("ops-over").innerHTML = note + overHtml();
    if (tab === "pl") $("ops-pl").innerHTML = note + plHtml();
    if (tab === "sub") $("ops-sub").innerHTML = note + subHtml();
  }

  function setupNote() {
    return '<div class="ops-note"><b>خطوة عليك مرة واحدة:</b> جداول المتابعة والباقات لسه مش موجودة في قاعدة البيانات. افتح Supabase ← SQL Editor، والصق محتوى ملف <code>schema.sql</code> وشغّله، وبعدين دوس «حدّث».</div>';
  }

  /* ---------- نظرة عامة ---------- */
  function stat(n, label, hot, to) {
    return '<div class="ops-stat' + (hot && n ? " hot" : "") + '"' + (to ? ' data-tab="' + to + '" style="cursor:pointer"' : "") + "><b>" + n + "</b><span>" + label + "</span></div>";
  }
  function overHtml() {
    var workers = byKind("worker"), facs = byKind("factory");
    var unrev = workers.filter(function (w) { return !(w.record && w.record.reviewed); }).length;
    var live = D.pl.filter(function (p) { return p.stage === "hired" || p.stage === "working"; }).length;
    var activeSubs = D.subs.filter(function (s) { return s.status !== "cancelled" && daysLeft(s.ends_on) >= 0; });
    var rev = activeSubs.reduce(function (n, s) { return n + Number(s.amount || 0); }, 0);
    var rated = D.pl.filter(function (p) { return p.factory_rating; });
    var avg = rated.length ? (rated.reduce(function (n, p) { return n + p.factory_rating; }, 0) / rated.length).toFixed(1) : "—";
    var todo = [];
    if (unrev) todo.push(["موظفين مستنيين مراجعة بياناتهم", unrev, "regs"]);
    var pc = pendingContacts().length;
    if (pc) todo.push(["طلبات تواصل من منشآت لسه ما اتحولتش لمتابعة", pc, "pl"]);
    var op = openProblems().length;
    if (op) todo.push(["مشاكل مفتوحة بين منشأة وموظف", op, "pl"]);
    var ex = expiring().length;
    if (ex) todo.push(["باقات منتهية أو قربت تنتهي — تجديد", ex, "sub"]);
    var np = noPlan().length;
    if (np) todo.push(["منشآت مسجلة من غير باقة — فرصة بيع", np, "sub"]);
    return "<h2>نظرة عامة</h2>" +
      '<p class="muted">الصورة الكاملة: مين سجّل، مين اتوصّل بمين، المتابعة، والفلوس.</p>' +
      (D.missing ? setupNote() : "") +
      '<div class="ops-grid">' +
        stat(workers.length, "موظف مسجّل") + stat(facs.length, "منشأة مسجّلة") +
        stat(pc, "طلب تواصل جديد", true, "pl") + stat(D.pl.length, "مطابقة اتسجلت", false, "pl") +
        stat(live, "شغّالين فعلاً") + stat(op, "مشكلة مفتوحة", true, "pl") +
        stat(activeSubs.length, "باقة نشطة", false, "sub") + stat(money(rev), "قيمة الباقات النشطة") +
        stat(avg, "متوسط تقييم المنشآت للموظفين") +
      "</div>" +
      "<h2 style=\"margin-top:18px\">محتاج إجراء منك</h2>" +
      (todo.length ? todo.map(function (t) {
        return '<div class="ops-todo"><span>' + t[0] + ' <span class="badge b-warn">' + t[1] + '</span></span><button class="btn btn-sm" data-tab="' + t[2] + '">افتح</button></div>';
      }).join("") : '<p class="muted">مفيش حاجة معلّقة. 👌</p>');
  }

  /* ---------- المتابعة ---------- */
  function opts(list, sel) {
    return list.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(sel) ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("");
  }
  function ratingOpts(v) {
    return '<option value="">—</option>' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (Number(v) === n ? " selected" : "") + ">" + n + " ★</option>"; }).join("");
  }

  function plHtml() {
    if (D.missing) return "<h2>متابعة المطابقات</h2>" + setupNote();
    var workers = byKind("worker").map(function (w) { return [w.id, (w.name || "—") + " · " + (w.markaz || "")]; });
    var facs = byKind("factory").map(function (f) { return [f.id, facName(f) + " · " + (f.markaz || "")]; });
    var pend = pendingContacts();
    var list = plFilter === "all" ? D.pl : D.pl.filter(function (p) { return p.stage === plFilter; });
    var chips = [["all", "الكل", D.pl.length]].concat(STAGES.map(function (s) { return [s[0], s[1], D.pl.filter(function (p) { return p.stage === s[0]; }).length]; }));

    return "<h2>متابعة المطابقات</h2>" +
      '<p class="muted">كل مرة منشأة تتواصل مع موظف: سجّلها هنا وتابعها لحد التعيين، وبعدين التقييم أو المشكلة.</p>' +
      (pend.length ? '<h3 style="margin:16px 0 4px;font-size:1rem">طلبات تواصل جديدة (' + pend.length + ")</h3>" + pend.map(function (c) {
        var w = reg(c.worker_ref);
        return '<div class="ops-todo"><div><strong>' + esc(w ? w.name : c.worker_ref) + '</strong> <span class="muted">← ' + esc(c.factory_name || "—") + " · " +
          (c.factory_phone ? '<a href="tel:' + esc(c.factory_phone) + '">' + esc(c.factory_phone) + "</a>" : "—") + "</span>" +
          (c.note ? '<div class="muted">' + esc(c.note) + "</div>" : "") + '</div><button class="btn btn-sm" data-conv="' + esc(c.id) + '">ابدأ متابعة</button></div>';
      }).join("") : "") +
      '<details class="item" style="margin-top:14px"><summary><strong>+ مطابقة جديدة يدوي</strong></summary><div class="ops-form" id="pl-new">' +
        '<label>الموظف<select data-n="worker_ref"><option value="">اختار…</option>' + opts(workers, "") + "</select></label>" +
        '<label>المنشأة<select data-n="factory_ref"><option value="">اختار…</option>' + opts(facs, "") + "</select></label>" +
        '<label>المرحلة<select data-n="stage">' + opts(STAGES, "contacted") + "</select></label>" +
        '<button class="btn" data-addpl="1">إضافة</button></div></details>' +
      '<div class="chips">' + chips.map(function (c) {
        return '<button type="button" class="chip' + (plFilter === c[0] ? " on" : "") + '" data-plf="' + c[0] + '">' + c[1] + "<i>" + c[2] + "</i></button>";
      }).join("") + "</div>" +
      '<div class="list">' + (list.length ? list.map(plItem).join("") : '<div class="empty">مفيش مطابقات في القسم ده.</div>') + "</div>";
  }

  function plItem(p) {
    var bad = p.stage === "problem" && !p.resolution;
    return '<details class="item" data-pl="' + esc(p.id) + '"><summary><div><strong style="display:block">' + esc(p.worker_name || "—") + " ← " + esc(p.factory_name || "—") + "</strong>" +
      '<span class="muted">' + esc(fmtD(p.created_at)) + "</span></div>" +
      '<div class="row" style="gap:8px"><span class="badge ' + (bad ? "b-bad" : p.stage === "working" || p.stage === "hired" ? "b-ok" : "") + '">' + esc(STAGE[p.stage] || p.stage) + "</span>" +
      (p.factory_rating || p.worker_rating ? '<span class="badge badge-grey">★ ' + (p.factory_rating || "—") + " / " + (p.worker_rating || "—") + "</span>" : "") + "</div></summary>" +
      '<div class="ops-form">' +
        '<label>المرحلة<select data-f="stage">' + opts(STAGES, p.stage) + "</select></label>" +
        '<label>تاريخ بداية الشغل<input type="date" data-f="start_date" value="' + esc(fmtD(p.start_date) === "—" ? "" : fmtD(p.start_date)) + '"></label>' +
        '<label>تقييم المنشأة للموظف<select data-f="factory_rating">' + ratingOpts(p.factory_rating) + "</select></label>" +
        '<label>تقييم الموظف للمنشأة<select data-f="worker_rating">' + ratingOpts(p.worker_rating) + "</select></label>" +
        '<label class="wide">المشكلة (لو فيه)<textarea data-f="issue">' + esc(p.issue || "") + "</textarea></label>" +
        '<label class="wide">الحل اللي اتعمل<textarea data-f="resolution">' + esc(p.resolution || "") + "</textarea></label>" +
        '<label class="wide">ملاحظات<textarea data-f="note">' + esc(p.note || "") + "</textarea></label>" +
        '<div class="row wide" style="justify-content:flex-start"><button class="btn btn-sm" data-savepl="' + esc(p.id) + '">حفظ</button>' +
        '<button class="btn btn-danger btn-sm" data-delpl="' + esc(p.id) + '">حذف</button></div></div></details>';
  }

  /* ---------- الباقات ---------- */
  function subHtml() {
    if (D.missing) return "<h2>الباقات</h2>" + setupNote();
    var facs = byKind("factory");
    var pre = prefill.factory || "";
    var np = noPlan();
    var plans = Object.keys(PLANS).map(function (k) { return [k, PLANS[k][0]]; });
    return "<h2>الباقات والاشتراكات</h2>" +
      '<p class="muted">كل منشأة لازم يبقى ليها باقة. هنا بتسجّل الاشتراك، الدفع، وتاريخ التجديد.</p>' +
      (np.length ? '<h3 style="margin:14px 0 6px;font-size:1rem">منشآت من غير باقة (' + np.length + ")</h3>" +
        '<div class="chips">' + np.map(function (f) {
          return '<button type="button" class="chip" data-sellto="' + esc(f.id) + '">' + esc(facName(f)) + (f.phone ? " · " + esc(f.phone) : "") + "</button>";
        }).join("") + "</div>" : "") +
      '<div class="ops-form" id="sub-new">' +
        '<label>المنشأة<select data-n="factory_ref"><option value="">اختار…</option>' + opts(facs.map(function (f) { return [f.id, facName(f)]; }), pre) + "</select></label>" +
        '<label>الباقة<select data-n="plan">' + opts(plans, "monthly_basic") + "</select></label>" +
        '<label>المبلغ (جنيه)<input type="number" min="0" data-n="amount" value="1450"></label>' +
        '<label>تبدأ<input type="date" data-n="starts_on" value="' + today() + '"></label>' +
        '<label>المدة (يوم)<input type="number" min="1" data-n="days" value="30"></label>' +
        '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-n="paid" style="width:auto;margin:0"> اتدفعت</label>' +
        '<button class="btn" data-addsub="1">تسجيل الاشتراك</button></div>' +
      '<div class="list">' + (D.subs.length ? D.subs.slice().sort(function (a, b) { return subState(a)[2] - subState(b)[2]; }).map(subItem).join("") : '<div class="empty">لسه مفيش اشتراكات.</div>') + "</div>";
  }

  function subItem(s) {
    var st = subState(s), f = reg(s.factory_ref);
    return '<div class="item"><div class="row"><div><strong>' + esc(s.factory_name || facName(f) || "—") + "</strong>" +
      '<div class="muted">' + esc((PLANS[s.plan] || [s.plan])[0]) + " · " + money(s.amount) + " · لحد " + esc(fmtD(s.ends_on)) + "</div></div>" +
      '<div class="row" style="gap:8px"><span class="badge ' + st[1] + '">' + st[0] + "</span>" +
      '<span class="badge ' + (s.paid ? "b-ok" : "b-warn") + '">' + (s.paid ? "مدفوعة" : "مستنية الدفع") + "</span></div></div>" +
      '<div class="row" style="justify-content:flex-start;gap:8px;margin-top:10px">' +
      (s.paid ? "" : '<button class="btn btn-sm" data-paid="' + esc(s.id) + '">تم الدفع</button>') +
      '<button class="btn btn-outline btn-sm" data-renew="' + esc(s.id) + '">تجديد 30 يوم</button>' +
      (s.status !== "cancelled" ? '<button class="btn btn-outline btn-sm" data-cancelsub="' + esc(s.id) + '">إلغاء</button>' : "") +
      '<button class="btn btn-danger btn-sm" data-delsub="' + esc(s.id) + '">حذف</button></div></div>';
  }

  /* ---------- أحداث ---------- */
  function val(root, sel) { var r = {}; Array.prototype.forEach.call(root.querySelectorAll(sel), function (el) { r[el.getAttribute("data-f") || el.getAttribute("data-n")] = el.type === "checkbox" ? el.checked : el.value; }); return r; }
  function done(r, msg) {
    if (r.ok) { load(); return; }
    alert(msg + " (" + r.status + ")" + (r.status === 404 ? "\nشغّل schema.sql الأول." : ""));
  }
  function nul(v) { return v === "" || v == null ? null : v; }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (!t) return;
    var a = function (n) { return t.getAttribute(n); };
    if (a("data-plf")) { plFilter = a("data-plf"); render(); return; }
    if (a("data-conv")) {
      var c = D.contacts.filter(function (x) { return String(x.id) === a("data-conv"); })[0]; if (!c) return;
      var w = reg(c.worker_ref);
      var fac = byKind("factory").filter(function (f) { return (c.factory_phone && f.phone === c.factory_phone) || (c.factory_name && facName(f) === c.factory_name); })[0];
      t.disabled = true;
      rest("POST", "placements", { worker_ref: String(c.worker_ref || ""), worker_name: w ? w.name : null, factory_ref: fac ? String(fac.id) : null, factory_name: c.factory_name || (fac ? facName(fac) : null), contact_id: String(c.id), stage: "contacted" })
        .then(function (r) { if (r.ok) rest("PATCH", "contact_requests?id=eq." + encodeURIComponent(c.id), { status: "done" }); done(r, "مش قادر أبدأ المتابعة"); });
      return;
    }
    if (a("data-addpl")) {
      var v = val($("pl-new"), "[data-n]");
      if (!v.worker_ref || !v.factory_ref) { alert("اختار الموظف والمنشأة."); return; }
      var w2 = reg(v.worker_ref), f2 = reg(v.factory_ref);
      t.disabled = true;
      rest("POST", "placements", { worker_ref: String(v.worker_ref), worker_name: w2 && w2.name, factory_ref: String(v.factory_ref), factory_name: facName(f2), stage: v.stage }).then(function (r) { done(r, "مش قادر أضيف"); });
      return;
    }
    if (a("data-savepl")) {
      var box = t.closest("details"), f = val(box, "[data-f]");
      f.factory_rating = f.factory_rating ? Number(f.factory_rating) : null;
      f.worker_rating = f.worker_rating ? Number(f.worker_rating) : null;
      f.start_date = nul(f.start_date); f.updated_at = new Date().toISOString();
      t.disabled = true;
      rest("PATCH", "placements?id=eq." + encodeURIComponent(a("data-savepl")), f).then(function (r) { done(r, "مش قادر أحفظ"); });
      return;
    }
    if (a("data-delpl")) { if (confirm("تحذف المطابقة دي؟")) rest("DELETE", "placements?id=eq." + encodeURIComponent(a("data-delpl"))).then(function (r) { done(r, "مش قادر أحذف"); }); return; }
    if (a("data-sellto")) { prefill.factory = a("data-sellto"); render(); var s = document.querySelector('#sub-new [data-n="factory_ref"]'); if (s) s.scrollIntoView({ block: "center" }); return; }
    if (a("data-addsub")) {
      var x = val($("sub-new"), "[data-n]");
      if (!x.factory_ref) { alert("اختار المنشأة."); return; }
      var fr = reg(x.factory_ref), days = Math.max(1, Number(x.days) || 30);
      t.disabled = true;
      rest("POST", "subscriptions", { factory_ref: String(x.factory_ref), factory_name: facName(fr), plan: x.plan, amount: Number(x.amount) || 0, starts_on: x.starts_on || today(), ends_on: addDays(x.starts_on || today(), days), paid: !!x.paid })
        .then(function (r) { prefill = {}; done(r, "مش قادر أسجّل الاشتراك"); });
      return;
    }
    var sid = a("data-paid") || a("data-renew") || a("data-cancelsub") || a("data-delsub");
    if (!sid) return;
    var q = "subscriptions?id=eq." + encodeURIComponent(sid);
    if (a("data-paid")) rest("PATCH", q, { paid: true }).then(function (r) { done(r, "مش قادر أسجّل الدفع"); });
    else if (a("data-cancelsub")) { if (confirm("تلغي الباقة دي؟")) rest("PATCH", q, { status: "cancelled" }).then(function (r) { done(r, "مش قادر ألغي"); }); }
    else if (a("data-delsub")) { if (confirm("تحذف الاشتراك ده؟")) rest("DELETE", q).then(function (r) { done(r, "مش قادر أحذف"); }); }
    else {
      var s2 = D.subs.filter(function (z) { return String(z.id) === sid; })[0]; if (!s2) return;
      var base = daysLeft(s2.ends_on) > 0 ? s2.ends_on : today();
      rest("PATCH", q, { ends_on: addDays(base, 30), status: "active", paid: false }).then(function (r) { done(r, "مش قادر أجدّد"); });
    }
  }

  function onChange(e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute("data-n") === "plan" && PLANS[el.value]) {
      var amt = document.querySelector('#sub-new [data-n="amount"]');
      if (amt && PLANS[el.value][1]) amt.value = PLANS[el.value][1];
    }
  }

  /* ---------- تشغيل لما اللوحة تظهر ---------- */
  function boot() {
    var panel = $("panel"); if (!panel) return;
    function visible() { return !panel.classList.contains("hidden"); }
    function check() {
      if (!visible() || !tok()) return;
      if (!inited) { inited = true; build(); }
      load();
    }
    new MutationObserver(function () { if (visible()) check(); }).observe(panel, { attributes: true, attributeFilter: ["class"] });
    check();
    setInterval(function () { if (visible() && inited && (tab === "over" || tab === "pl")) load(); }, 90000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
