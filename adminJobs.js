/* ==========================================================================
   تاب «الوظائف» في لوحة الإدارة — المنشأة تبعت احتياجها، وهو يوصل هنا
   «في الانتظار»، والإدارة هي اللي تنشره على صفحة الوظائف أو ترفضه.
   المنشور بيقدر يتقفل أو يتمسح من نفس المكان.
   ========================================================================== */
(function () {
  var SESSION = "fa_admin_session_v1";
  var URL_BASE = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";

  var rows = [], openId = "", flash = "", confirmDel = "", busy = false;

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
  function fmt(d) { return d ? String(d).slice(0, 10) : ""; }
  function money(n) { return (Number(n) || 0).toLocaleString("en-US"); }
  function st(j) { return j.status || "pending"; }
  function pendingRows() { return rows.filter(function (j) { return st(j) === "pending"; }); }
  function liveRows() { return rows.filter(function (j) { return st(j) !== "pending"; }); }
  function stLabel(s) {
    return s === "published" ? "منشورة على الموقع"
      : s === "closed" ? "مقفولة"
      : s === "rejected" ? "مرفوضة"
      : "مستنية النشر";
  }

  function loadJobs() {
    return rest("GET", "jobs?select=*&order=created_at.desc&limit=300").then(function (r) {
      rows = r.ok ? (r.body || []) : [];
      draw();
    });
  }

  function ensureTab() {
    var nav = document.getElementById("ops-tabs");
    if (!nav) return;
    var n = pendingRows().length;
    var html = "الوظائف" + (n ? "<i>" + n + "</i>" : "");
    var mine = nav.querySelector('[data-tab="jobs"]');
    if (!mine) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-tab", "jobs");
      b.innerHTML = html;
      nav.appendChild(b);
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); show(); loadJobs(); }, true);
    } else if (mine.innerHTML !== html) mine.innerHTML = html;
  }

  function section() {
    var panel = document.getElementById("panel");
    if (!panel) return null;
    var s = document.getElementById("ops-jobs");
    if (!s) {
      s = document.createElement("section");
      s.id = "ops-jobs";
      s.className = "card ops-sec hidden";
      panel.appendChild(s);
    }
    return s;
  }
  function hideMine() { var s = document.getElementById("ops-jobs"); if (s) s.classList.add("hidden"); }
  function show() {
    var s = section();
    if (!s) return;
    ["over", "pl", "sub", "regs", "rev", "reports"].forEach(function (k) {
      var e = document.getElementById("ops-" + k);
      if (e) e.classList.add("hidden");
    });
    s.classList.remove("hidden");
    document.querySelectorAll("#ops-tabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab") === "jobs");
    });
    window.scrollTo(0, 0);
  }

  function meta(j) {
    return esc(money(j.wage)) + " ج.م · " + esc(j.zone_text || "") + " · " + esc(j.workers_needed || 1) + " فرد · " + esc(fmt(j.created_at));
  }

  function queueHtml() {
    var pend = pendingRows();
    var live = liveRows();
    var head = '<div class="rv-head"><h2>وظائف المنشآت</h2>' +
      '<span class="rv-count">' + pend.length + ' مستنية النشر · ' + live.length + ' عندك</span></div>' +
      '<p class="rv-sub">أي منشأة تبعت احتياجها بيوصل هنا الأول. اضغط «نشر» فتنزل على صفحة الوظائف وتظهر لكل زائر، أو «رفض» فمتتنشرش خالص.</p>';

    var pendHtml = pend.length
      ? '<h3 class="rv-h">مستنية النشر (' + pend.length + ')</h3>' +
        '<div class="rv-list">' + pend.map(function (j) {
          return '<div class="rv-row" style="cursor:default;flex-wrap:wrap;gap:10px;">' +
            '<div class="rv-row-main">' +
              '<strong>' + esc(j.role_text || "وظيفة") + '</strong>' +
              '<span class="rv-kind">' + esc(j.facility_name || "منشأة") + '</span>' +
              '<div class="rv-meta">' + meta(j) + '</div>' +
            '</div>' +
            '<div class="rv-row-side" style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<button type="button" class="rv-act rv-ok" data-jb-act="published" data-jb-id="' + esc(j.id) + '">نشر</button>' +
              '<button type="button" class="rv-act rv-no" data-jb-act="rejected" data-jb-id="' + esc(j.id) + '">رفض</button>' +
              '<button type="button" class="rv-act" data-jb-open="' + esc(j.id) + '">التفاصيل</button>' +
            '</div>' +
          '</div>';
        }).join("") + '</div>'
      : '<div class="rv-empty">مفيش وظائف مستنية النشر دلوقتي.</div>';

    var liveHtml = live.length
      ? '<h3 class="rv-h" style="margin-top:18px;">على الموقع (' + live.length + ')</h3>' +
        '<div class="rv-list">' + live.map(function (j) {
          return '<div class="rv-row" style="cursor:default;flex-wrap:wrap;gap:10px;">' +
            '<div class="rv-row-main">' +
              '<strong>' + esc(j.role_text || "وظيفة") + '</strong>' +
              '<span class="rv-kind" style="' + (st(j) === "published" ? "" : "opacity:.6;") + '">' + stLabel(st(j)) + '</span>' +
              '<div class="rv-meta">' + esc(j.facility_name || "منشأة") + ' · ' + meta(j) + '</div>' +
            '</div>' +
            '<div class="rv-row-side" style="display:flex;gap:6px;flex-wrap:wrap;">' +
              (st(j) === "published"
                ? '<button type="button" class="rv-act rv-wait" data-jb-act="closed" data-jb-id="' + esc(j.id) + '">اقفلها</button>'
                : st(j) === "closed"
                  ? '<button type="button" class="rv-act rv-ok" data-jb-act="published" data-jb-id="' + esc(j.id) + '">افتحها تاني</button>'
                  : '') +
              '<button type="button" class="rv-act" data-jb-open="' + esc(j.id) + '">التفاصيل</button>' +
            '</div>' +
          '</div>';
        }).join("") + '</div>'
      : "";

    return head + (flash ? '<div class="rv-flash">' + esc(flash) + '</div>' : "") + pendHtml + liveHtml;
  }

  function field(k, v) {
    if (v === undefined || v === null || v === "") return "";
    return '<div class="rv-f"><span>' + k + '</span><b>' + esc(v) + '</b></div>';
  }

  function fileHtml(j) {
    var s = st(j);
    return '<button type="button" class="rv-back" data-jb-back="1">← رجوع للوظائف</button>' +
      '<div class="rv-file-head"><h2>' + esc(j.role_text || "وظيفة") + '</h2>' +
        '<span class="rv-kind">' + stLabel(s) + '</span></div>' +
      '<p class="rv-sub">اتبعتت في ' + esc(fmt(j.created_at)) + '</p>' +
      '<div class="rv-fields">' +
        field("المنشأة", j.facility_name) +
        field("موبايل المنشأة", j.facility_phone) +
        field("المركز", j.zone_text) +
        field("الأجر", money(j.wage) + " ج.م شهري") +
        field("عدد الأفراد", j.workers_needed) +
        field("ساعات العمل", j.hours) +
        field("الوصف", j.description) +
        field("التاريخ", fmt(j.created_at)) +
        field("رقم المنشأة في التسجيلات", j.facility_ref) +
      '</div>' +
      '<div class="rv-actions">' +
        (s === "pending"
          ? '<button type="button" class="rv-act rv-ok" data-jb-act="published" data-jb-id="' + esc(j.id) + '">نشر على صفحة الوظائف</button>' +
            '<button type="button" class="rv-act rv-no" data-jb-act="rejected" data-jb-id="' + esc(j.id) + '">رفض</button>'
          : s === "published"
            ? '<button type="button" class="rv-act rv-wait" data-jb-act="closed" data-jb-id="' + esc(j.id) + '">اقفلها</button>'
            : s === "closed"
              ? '<button type="button" class="rv-act rv-ok" data-jb-act="published" data-jb-id="' + esc(j.id) + '">افتحها تاني</button>'
              : '') +
        (confirmDel === String(j.id)
          ? '<button type="button" class="rv-act rv-no" data-jb-act="delete" data-jb-id="' + esc(j.id) + '">تأكيد المسح</button>' +
            '<button type="button" class="rv-act" data-jb-cancel="1">إلغاء</button>'
          : '<button type="button" class="rv-act rv-no" data-jb-ask="' + esc(j.id) + '">امسحها</button>') +
      '</div>';
  }

  function draw() {
    ensureTab();
    var s = section();
    if (!s) return;
    if (openId) {
      var j = rows.filter(function (x) { return String(x.id) === String(openId); })[0];
      s.innerHTML = j ? fileHtml(j) : '<p class="rv-empty">الوظيفة دي مش موجودة.</p>';
    } else {
      s.innerHTML = queueHtml();
    }
  }

  function refreshTabButton() {
    ensureTab();
    var tb = document.querySelector('[data-tab="jobs"]');
    if (tb) tb.click();
  }

  function act(id, what) {
    var j = rows.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!j || busy) return;
    if (what === "delete") {
      busy = true;
      rest("DELETE", "jobs?id=eq." + encodeURIComponent(id)).then(function (r) {
        busy = false;
        if (r.ok) {
          rows = rows.filter(function (x) { return String(x.id) !== String(id); });
          flash = "اتمسحت الوظيفة: " + (j.role_text || "") + " — وشيلناها من على الموقع.";
          openId = ""; confirmDel = "";
          draw(); refreshTabButton();
        } else {
          flash = "مش قادر أمسح. جرّب تاني.";
          draw();
        }
      });
      return;
    }
    busy = true;
    rest("PATCH", "jobs?id=eq." + encodeURIComponent(id), { status: what }).then(function (r) {
      busy = false;
      if (r.ok) {
        j.status = what;
        flash = what === "published" ? "اتنشرت: " + (j.role_text || "") + " — بقت على صفحة الوظائف لكل زائر."
              : what === "rejected" ? "اترفضت: " + (j.role_text || "") + " — ومش هتظهر على الموقع."
              : what === "closed" ? "اتقفلت: " + (j.role_text || "") + " — وشيلناها من على الموقع."
              : "اتفتحت تاني: " + (j.role_text || "") + ".";
        openId = "";
        draw(); refreshTabButton();
      } else {
        flash = "مش قادر أحفظ. جرّب تاني.";
        draw();
      }
    });
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var open = t.closest("[data-jb-open]");
    if (open) { e.preventDefault(); openId = open.getAttribute("data-jb-open"); flash = ""; confirmDel = ""; draw(); show(); return; }
    var back = t.closest("[data-jb-back]");
    if (back) { e.preventDefault(); openId = ""; confirmDel = ""; draw(); show(); return; }
    var cancel = t.closest("[data-jb-cancel]");
    if (cancel) { e.preventDefault(); confirmDel = ""; draw(); show(); return; }
    var ask = t.closest("[data-jb-ask]");
    if (ask) { e.preventDefault(); confirmDel = ask.getAttribute("data-jb-ask"); draw(); show(); return; }
    var a = t.closest("[data-jb-act]");
    if (!a) return;
    e.preventDefault();
    act(a.getAttribute("data-jb-id"), a.getAttribute("data-jb-act"));
  }, true);

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#ops-tabs [data-tab]") : null;
    if (!b) return;
    if (b.getAttribute("data-tab") !== "jobs") hideMine();
  }, true);

  function boot() {
    loadJobs();
    var nav = document.getElementById("ops-tabs");
    if (nav && window.MutationObserver) new MutationObserver(function () { ensureTab(); }).observe(nav, { childList: true });
    setTimeout(function () { ensureTab(); }, 1200);
    setTimeout(function () { ensureTab(); }, 3000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.FAAdminJobs = { reload: loadJobs, pendingCount: function () { return pendingRows().length; } };
})();
