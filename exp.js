/* خانة الخبرة: مكان + حرفة + مدة، وأكتر من تجربة لو احتاج.
   المجموع بيتحسب هنا وبيتحفظ في experienceYears عشان المطابقة تفضل شغالة. */
(function () {
  window.FA = window.FA || {};

  function draft() {
    var st = window.FA.store && window.FA.store.getState();
    return st && st.workerOnboarding ? st.workerOnboarding.draft : null;
  }
  function list(d) {
    if (!Array.isArray(d.experiences)) d.experiences = [];
    return d.experiences;
  }
  function ensureRow(d) {
    var l = list(d);
    if (!l.length) l.push({ place: "", roleId: "", years: "", months: "" });
    return l;
  }
  function totalText(total, en) {
    if (!total) return "";
    var yrs = Math.floor(total), mos = Math.round((total - yrs) * 12);
    if (en) return "Total: " + (yrs ? yrs + (yrs === 1 ? " year" : " years") : "") + (mos ? (yrs ? " and " : "") + mos + " months" : "");
    return "إجمالي الخبرة: " + (yrs ? yrs + " سنين" : "") + (mos ? (yrs ? " و" : "") + mos + " شهور" : "");
  }
  function refreshTotal() {
    var d = draft();
    if (!d) return;
    d.experienceYears = window.FA.totalExperienceYears ? window.FA.totalExperienceYears(d) : d.experienceYears;
    var box = document.querySelector(".exp-total");
    var en = window.FA.store.getState().lang === "en";
    var txt = totalText(Number(d.experienceYears) || 0, en);
    if (box) { box.textContent = txt; box.style.display = txt ? "" : "none"; }
    else if (txt) {
      var wrap = document.querySelector(".exp-wrap");
      if (wrap) {
        var div = document.createElement("div");
        div.className = "exp-total";
        div.textContent = txt;
        wrap.appendChild(div);
      }
    }
    window.FA.store.save();
  }

  function onEdit(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var field = t.getAttribute("data-exp");
    if (!field) return;
    var d = draft();
    if (!d) return;
    var l = ensureRow(d);
    var i = Number(t.getAttribute("data-exp-idx")) || 0;
    if (!l[i]) l[i] = { place: "", roleId: "", years: "", months: "" };
    l[i][field] = t.value;
    if (field === "roleId" || field === "years" || field === "months") refreshTotal();
    else window.FA.store.save();
  }
  document.addEventListener("input", onEdit, true);
  document.addEventListener("change", onEdit, true);

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var d = draft();
    if (!d) return;

    if (t.closest("[data-exp-add]")) {
      e.preventDefault();
      var l = ensureRow(d);
      l.push({ place: "", roleId: "", years: "", months: "" });
      d.firstJob = false;
      window.FA.store.updateWorkerDraft({ experiences: l });
      return;
    }
    var del = t.closest("[data-exp-del]");
    if (del) {
      e.preventDefault();
      var i = Number(del.getAttribute("data-exp-del"));
      var arr = list(d);
      if (arr.length > 1) {
        arr.splice(i, 1);
        window.FA.store.updateWorkerDraft({ experiences: arr });
      }
      return;
    }
    var yr = t.closest("[data-exp-year]");
    if (yr) {
      e.preventDefault();
      var yi = Number(yr.getAttribute("data-exp-idx")) || 0;
      var yv = Number(yr.getAttribute("data-exp-year")) || 0;
      var yl = ensureRow(d);
      if (!yl[yi]) yl[yi] = { place: "", roleId: "", years: "", months: "" };
      yl[yi].years = yv;
      yl[yi].months = 0;
      /* من غير ما الصفحة تترسم تاني: الزرار اللي اتضغط بس هو اللي بيتعلم */
      var row = yr.closest(".exp-entry");
      if (row) {
        var btns = row.querySelectorAll("[data-exp-year]");
        for (var b = 0; b < btns.length; b++) {
          var on = btns[b] === yr;
          btns[b].classList.toggle("is-on", on);
          btns[b].setAttribute("aria-pressed", on ? "true" : "false");
        }
      }
      refreshTotal();
      return;
    }
    var first = t.closest("[data-exp-first]");
    if (first) {
      e.preventDefault();
      var want = first.getAttribute("data-exp-first") === "1";
      d.firstJob = want;
      if (!want) ensureRow(d);
      d.experienceYears = want ? 0 : (window.FA.totalExperienceYears ? window.FA.totalExperienceYears(d) : d.experienceYears);
      window.FA.store.updateWorkerDraft({ firstJob: want, experienceYears: d.experienceYears });
    }
  }, true);
})();
