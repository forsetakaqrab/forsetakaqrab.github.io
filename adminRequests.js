/* ==========================================================================
   الطلبات — تاب في لوحة الإدارة بيجمع التلات طلبات الحقيقية في مكان واحد:
   طلبات التدريب · تذاكر الدعم · عروض التبادل.
   كل واحد بياخد قراره من هنا، والقرار بيتكتب في القاعدة وعلى صاحب الطلب.
   ========================================================================== */
(function () {
  var SESSION = "fa_admin_session_v1";
  var URL_BASE = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  var D = { training: [], tickets: [], offers: [], err: "", open: "" };
  var loaded = false, busy = false;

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
  function fmt(d) { return d ? String(d).slice(0, 10) : ""; }

  function pendingTraining() { return D.training.filter(function (r) { return r.status === "pending"; }); }
  function openTickets() { return D.tickets.filter(function (r) { return r.status === "open"; }); }
  function pendingOffers() { return D.offers.filter(function (r) { return r.status === "pending"; }); }
  function badgeCount() { return pendingTraining().length + openTickets().length + pendingOffers().length; }

  function load() {
    if (busy) return Promise.resolve();
    busy = true;
    return Promise.all([
      rest("GET", "training_requests?select=*&order=created_at.desc&limit=200"),
      rest("GET", "support_tickets?select=*&order=created_at.desc&limit=200"),
      rest("GET", "exchange_offers?select=*&order=created_at.desc&limit=200")
    ]).then(function (r) {
      busy = false;
      D.training = r[0].ok ? (r[0].body || []) : [];
      D.tickets = r[1].ok ? (r[1].body || []) : [];
      D.offers = r[2].ok ? (r[2].body || []) : [];
      D.err = (r[0].status === 401 || r[1].status === 401 || r[2].status === 401) ? "الجلسة انتهت. اعمل خروج وسجّل دخول تاني." : "";
      loaded = true;
      ensureTab();
      draw();
    });
  }

  /* ---------------- التاب ---------------- */
  function ensureTab() {
    var nav = document.getElementById("ops-tabs");
    if (!nav) return;
    var mine = nav.querySelector('[data-tab="rq"]');
    var n = badgeCount();
    var html = "الطلبات" + (n ? "<i>" + n + "</i>" : "");
    if (!mine) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-tab", "rq");
      b.innerHTML = html;
      nav.appendChild(b);
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); show(); load(); }, true);
    } else if (mine.innerHTML !== html) {
      mine.innerHTML = html;
    }
  }

  function hideMine() { var s = document.getElementById("ops-rq"); if (s) s.classList.add("hidden"); }

  function show() {
    var s = section();
    if (!s) return;
    ["ops-over", "ops-pl", "ops-sub", "ops-regs", "ops-rev"].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.classList.add("hidden");
    });
    document.querySelectorAll("#panel .ops-sec").forEach(function (e) { if (e.id !== "ops-rq") e.classList.add("hidden"); });
    s.classList.remove("hidden");
    document.querySelectorAll("#ops-tabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab") === "rq");
    });
    window.scrollTo(0, 0);
  }

  function section() {
    var panel = document.getElementById("panel");
    if (!panel) return null;
    var s = document.getElementById("ops-rq");
    if (!s) {
      s = document.createElement("section");
      s.id = "ops-rq";
      s.className = "card ops-sec hidden";
      panel.appendChild(s);
    }
    return s;
  }

  /* ---------------- الشاشات ---------------- */
  function trainingHtml() {
    var list = pendingTraining();
    var done = D.training.filter(function (r) { return r.status !== "pending"; });
    var head = '<div class="rv-head"><h2>طلبات التدريب</h2><span class="rv-count">' + list.length + ' في الانتظار</span></div>';
    var rows = list.map(function (r) {
      return '<div class="app-row"><div><strong>' + esc(r.program_title || r.program_id) + '</strong>' +
        '<span class="muted-sm">' + esc(r.worker_name || "بدون اسم") + ' • ' + esc(r.worker_phone || "") + ' • ' + fmt(r.created_at) + '</span></div>' +
        '<div class="row-actions">' +
          '<button class="btn btn-sm btn-primary" data-rq-act="training" data-rq-id="' + r.id + '" data-rq-to="accepted">قبول</button>' +
          '<button class="btn btn-sm btn-outline" data-rq-act="training" data-rq-id="' + r.id + '" data-rq-to="declined">رفض</button>' +
        '</div></div>';
    }).join("");
    if (!list.length) rows = '<p class="muted-sm">مفيش طلبات تدريب مستنية.</p>';
    var tail = done.length ? '<p class="muted-sm" style="margin-top:12px">اتقرر في ' + done.length + ' طلب تاني.</p>' : "";
    return head + '<div class="apps-list">' + rows + '</div>' + tail;
  }

  function ticketsHtml() {
    var list = D.tickets;
    var head = '<div class="rv-head"><h2>تذاكر الدعم</h2><span class="rv-count">' + openTickets().length + ' مفتوحة</span></div>';
    if (!list.length) return head + '<p class="muted-sm">مفيش تذاكر لسه.</p>';
    return head + '<div class="apps-list">' + list.map(function (r) {
      var st = String(r.status || "open");
      var label = st === "open" ? "مفتوحة" : st === "answered" ? "تم الرد" : "مقفولة";
      var cls = st === "open" ? "badge-amber" : st === "answered" ? "badge-teal" : "badge-emerald";
      var open = D.open === "tk-" + r.id;
      var body = open
        ? '<div style="margin-top:10px">' +
            '<p class="muted-sm" style="white-space:pre-wrap">' + esc(r.body) + '</p>' +
            '<textarea class="form-control" rows="3" data-rq-reply="' + r.id + '" placeholder="اكتب الرد هنا">' + esc(r.reply || "") + '</textarea>' +
            '<div class="row-actions" style="margin-top:8px">' +
              '<button class="btn btn-sm btn-primary" data-rq-act="reply" data-rq-id="' + r.id + '">إرسال الرد</button>' +
              '<button class="btn btn-sm btn-outline" data-rq-act="close" data-rq-id="' + r.id + '">إغلاق التذكرة</button>' +
            '</div></div>'
        : (r.reply ? '<span class="muted-sm">الرد: ' + esc(r.reply) + '</span>' : '');
      return '<div class="app-row"><div><strong>' + esc(r.subject) + '</strong>' +
        '<span class="muted-sm">' + esc(r.worker_name || "بدون اسم") + ' • ' + esc(r.worker_phone || "") + ' • ' + fmt(r.created_at) + '</span>' + body + '</div>' +
        '<div class="row-actions"><span class="badge ' + cls + '">' + label + '</span>' +
          '<button class="btn btn-sm btn-outline" data-rq-act="open" data-rq-id="' + r.id + '">' + (open ? "قفل" : "افتح") + '</button>' +
        '</div></div>';
    }).join("") + '</div>';
  }

  function offersHtml() {
    var list = pendingOffers();
    var done = D.offers.filter(function (r) { return r.status !== "pending"; });
    var head = '<div class="rv-head"><h2>عروض التبادل</h2><span class="rv-count">' + list.length + ' في الانتظار</span></div>';
    var rows = list.map(function (r) {
      return '<div class="app-row"><div><strong>' + esc(r.role_text || r.role_id) + ' — ' + esc(r.surplus) + ' موظف</strong>' +
        '<span class="muted-sm">' + esc(r.facility_name || "بدون اسم") + ' • ' + esc(r.zone_id) + ' • ' + esc(r.period || "") + ' • ' + fmt(r.created_at) + '</span>' +
        (r.note ? '<span class="muted-sm">' + esc(r.note) + '</span>' : '') + '</div>' +
        '<div class="row-actions">' +
          '<button class="btn btn-sm btn-primary" data-rq-act="offer" data-rq-id="' + r.id + '" data-rq-to="approved">موافقة</button>' +
          '<button class="btn btn-sm btn-outline" data-rq-act="offer" data-rq-id="' + r.id + '" data-rq-to="rejected">رفض</button>' +
        '</div></div>';
    }).join("");
    if (!list.length) rows = '<p class="muted-sm">مفيش عروض مستنية الموافقة.</p>';
    var tail = done.length ? '<p class="muted-sm" style="margin-top:12px">اتقرر في ' + done.length + ' عرض تاني.</p>' : "";
    return head + '<div class="apps-list">' + rows + '</div>' + tail;
  }

  function draw() {
    var s = section();
    if (!s) return;
    if (!s.classList.contains("hidden")) {
      s.innerHTML = (D.err ? '<div class="alert alert-error">' + esc(D.err) + '</div>' : "") +
        trainingHtml() + '<hr class="ops-hr">' + ticketsHtml() + '<hr class="ops-hr">' + offersHtml();
    }
  }

  /* ---------------- القرارات ---------------- */
  function decide(kind, id, to) {
    var now = new Date().toISOString();
    var path, body;
    if (kind === "training") { path = "training_requests?id=eq." + id; body = { status: to, decided_at: now }; }
    else if (kind === "offer") { path = "exchange_offers?id=eq." + id; body = { status: to, decided_at: now }; }
    else if (kind === "close") { path = "support_tickets?id=eq." + id; body = { status: "closed", closed_at: now }; }
    else return;
    rest("PATCH", path, body).then(function (r) {
      if (!r.ok) { D.err = "مقدرناش نحفظ القرار. جرب تاني."; draw(); return; }
      load();
    });
  }

  function reply(id) {
    var ta = document.querySelector('[data-rq-reply="' + id + '"]');
    var text = ta ? String(ta.value || "").trim() : "";
    if (!text) return;
    rest("PATCH", "support_tickets?id=eq." + id, { reply: text, status: "answered", replied_at: new Date().toISOString() }).then(function (r) {
      if (!r.ok) { D.err = "مقدرناش نحفظ الرد. جرب تاني."; draw(); return; }
      D.open = "";
      load();
    });
  }

  function onClick(e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-rq-act]") : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    var act = b.getAttribute("data-rq-act"), id = b.getAttribute("data-rq-id");
    if (act === "open") { D.open = D.open === "tk-" + id ? "" : "tk-" + id; draw(); return; }
    if (act === "reply") { reply(id); return; }
    if (act === "close") { decide("close", id); return; }
    decide(act, id, b.getAttribute("data-rq-to"));
  }

  function boot() {
    var panel = document.getElementById("panel");
    if (!panel) return;
    panel.addEventListener("click", onClick, true);
    ensureTab();
    load();
    /* لوحة الإدارة بتعيد بناء التابات، فنتأكد إن تابنا موجود */
    var nav = document.getElementById("ops-tabs");
    if (nav && window.MutationObserver) {
      new MutationObserver(function () { ensureTab(); }).observe(nav, { childList: true });
    }
    /* أي تاب تاني يتفتح، نخفي بتاعنا */
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("#ops-tabs [data-tab]") : null;
      if (b && b.getAttribute("data-tab") !== "rq") hideMine();
    }, true);
    /* تحديث الدوريات */
    setInterval(function () { if (tok()) load(); }, 60000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
