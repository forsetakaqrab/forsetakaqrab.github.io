/* Preview only: turns the typed-answer fields that are really choices into
   real menus. The original input stays in the page (hidden) and keeps all its
   data attributes, so every existing handler, validation and save path runs
   exactly as before. */
(function () {
  if (!window.FA) return;

  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function isEn() { return window.FA.store.getState().lang === "en"; }
  function labelOf(x) { return isEn() ? (x.en || x.ar) : (x.ar || x.en); }

  function swap(input, values, emptyLabel) {
    if (!input || input.getAttribute("data-menu-done")) return;
    var sel = document.createElement("select");
    sel.className = "form-control menu-select";
    sel.setAttribute("data-menu-for", input.id || "");
    var head = '<option value="">' + esc(emptyLabel || "") + "</option>";
    var body = "";
    for (var i = 0; i < values.length; i++) {
      var v = values[i];
      body += '<option value="' + esc(v) + '">' + esc(v) + "</option>";
    }
    sel.innerHTML = head + body;
    if (input.value) sel.value = input.value;
    input.style.display = "none";
    input.setAttribute("data-menu-done", "1");
    input.parentNode.insertBefore(sel, input.nextSibling);
    sel.addEventListener("change", function () {
      input.value = sel.value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    return sel;
  }

  function enhance() {
    var data = window.FA.data || {};
    var spec = window.FA.spec || {};

    var zone = document.querySelector('input[data-worker-pick="zone"]');
    if (zone) swap(zone, (data.markaz || []).map(labelOf), zone.placeholder);

    var wt = document.querySelector('input[data-worker-pick="workType"]');
    if (wt) swap(wt, (window.FA.workerTypes || []).map(labelOf), wt.placeholder);

    var role = document.querySelector('input[data-worker-pick="role"]');
    if (role) {
      var roles = (data.roles || []).concat(spec.extraRoles || []);
      swap(role, roles.map(labelOf), role.placeholder);
    }

    var study = document.querySelector('input[data-worker-pick="study"]');
    if (study) swap(study, isEn() ? ["Morning", "Evening"] : ["صباحي", "مسائي"], study.placeholder);

    var same = document.querySelector('input[data-worker-pick="sameAddr"]');
    if (same) swap(same, isEn() ? ["Yes", "No"] : ["أيوة", "لأ"], same.placeholder);

    var exp = document.querySelector('input[data-worker-field="experienceYears"]');
    if (exp) {
      var years = [];
      for (var i = 0; i <= 20; i++) years.push(isEn() ? (i + (i === 1 ? " year" : " years")) : (i === 0 ? "أقل من سنة" : i + (i === 1 ? " سنة" : " سنين")));
      swap(exp, years, exp.placeholder);
    }

    var days = document.querySelector('input[data-worker-field="daysPerWeek"]');
    if (days) {
      var ds = [];
      for (var d = 1; d <= 7; d++) ds.push(isEn() ? (d + (d === 1 ? " day" : " days")) : (d + (d === 1 ? " يوم" : " أيام")));
      swap(days, ds, days.placeholder);
    }
  }

  function boot() {
    if (!window.FA || !window.FA.renderWorkerFlow) { setTimeout(boot, 120); return; }
    if (window.FA.renderWorkerFlow.__menusWrapped) return;
    var orig = window.FA.renderWorkerFlow;
    var wrapped = function () {
      var out = orig.apply(this, arguments);
      setTimeout(enhance, 0);
      return out;
    };
    wrapped.__menusWrapped = true;
    window.FA.renderWorkerFlow = wrapped;
    enhance();
  }
  boot();
  document.addEventListener("click", function () { setTimeout(enhance, 60); });
})();
