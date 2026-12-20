/* Worker registration menus — the answers that are really choices become real
   menus instead of typed boxes. The original input stays in the page, hidden,
   with all of its data attributes, so every existing handler, every validation
   rule and the save path keep working exactly as they did. */
(function () {
  if (!window.FA) return;

  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function isEn() { return window.FA.store.getState().lang === "en"; }
  function labelOf(x) { return isEn() ? (x.en || x.ar) : (x.ar || x.en); }

  /* Style once, so the menus look like the other inputs on the page. */
  function style() {
    if (document.getElementById("fa-menu-style")) return;
    var st = document.createElement("style");
    st.id = "fa-menu-style";
    st.textContent =
      ".menu-select{appearance:none;-webkit-appearance:none;width:100%;cursor:pointer;" +
      "background-image:url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\");" +
      "background-repeat:no-repeat;background-position:left 14px center;padding-left:38px}" +
      "[dir=ltr] .menu-select{background-position:right 14px center;padding-left:14px;padding-right:38px}" +
      ".menu-select:invalid,.menu-select option[value='']{color:var(--text-muted)}";
    document.head.appendChild(st);
  }

  /* swap(input, [{v,l}], emptyLabel): the hidden input keeps the value the app
     expects, the menu shows the words. */
  function swap(input, pairs, emptyLabel) {
    if (!input || input.getAttribute("data-menu-done")) return null;
    var sel = document.createElement("select");
    sel.className = "form-control menu-select";
    sel.setAttribute("data-menu-for", input.id || "");
    sel.setAttribute("aria-label", (document.querySelector('label[for="' + input.id + '"]') || {}).textContent || "");
    var html = '<option value="">' + esc(emptyLabel) + "</option>";
    for (var i = 0; i < pairs.length; i++) {
      html += '<option value="' + esc(pairs[i].v) + '">' + esc(pairs[i].l) + "</option>";
    }
    sel.innerHTML = html;
    if (input.value) {
      var hit = false;
      for (var j = 0; j < pairs.length; j++) if (pairs[j].v === input.value || pairs[j].l === input.value) { sel.value = pairs[j].v; hit = true; break; }
      if (!hit) sel.value = "";
    }
    input.style.display = "none";
    input.setAttribute("data-menu-done", "1");
    input.parentNode.insertBefore(sel, input.nextSibling);
    sel.addEventListener("change", function () {
      input.value = sel.value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      /* This answer decides whether the village box is asked at all, so the
         form has to be redrawn straight away instead of on the next keystroke. */
      if (input.getAttribute("data-worker-pick") === "sameAddr" && window.FA.store) {
        var no = /^(لا|لأ|no)/i.test(sel.value);
        window.FA.store.updateWorkerDraft({ sameAsCard: no ? "no" : "yes" });
      }
    });
    return sel;
  }

  function texts(list) {
    return (list || []).map(function (x) { return { v: labelOf(x), l: labelOf(x) }; });
  }

  function enhance() {
    if (!window.FA || !window.FA.store) return;
    var data = window.FA.data || {};
    var spec = window.FA.spec || {};
    style();

    var pick = isEn() ? "Choose from the list" : "اختار من القائمة";

    var zone = document.querySelector('input[data-worker-pick="zone"]');
    if (zone) swap(zone, texts(data.markaz), isEn() ? "Choose your markaz" : "اختار مركزك");

    var role = document.querySelector('input[data-worker-pick="role"]');
    if (role) swap(role, texts((data.roles || []).concat(spec.extraRoles || [])), isEn() ? "Choose your trade" : "اختار صنعتك");

    var study = document.querySelector('input[data-worker-pick="study"]');
    if (study) swap(study, [{ v: isEn() ? "Morning" : "صباحي", l: isEn() ? "Morning" : "صباحي" },
                            { v: isEn() ? "Evening" : "مسائي", l: isEn() ? "Evening" : "مسائي" }], pick);

    var same = document.querySelector('input[data-worker-pick="sameAddr"]');
    if (same) swap(same, [{ v: isEn() ? "Yes" : "أيوة", l: isEn() ? "Yes — the card address" : "أيوة — نفس عنوان البطاقة" },
                          { v: isEn() ? "No" : "لأ", l: isEn() ? "No — somewhere else" : "لأ — ساكن في حتة تانية" }], pick);

    /* Numbers stay numbers: the value is the digit, the words are only shown. */
    var exp = document.querySelector('input[data-worker-field="experienceYears"]');
    if (exp) {
      var years = [];
      for (var i = 0; i <= 40; i++) {
        var yl;
        if (i === 0) yl = isEn() ? "No experience yet" : "مفيش خبرة — ده أول شغل ليا";
        else if (i === 1) yl = isEn() ? "1 year" : "سنة واحدة";
        else if (i === 2) yl = isEn() ? "2 years" : "سنتين";
        else if (i <= 10) yl = isEn() ? i + " years" : i + " سنين";
        else yl = isEn() ? i + " years" : i + " سنة";
        years.push({ v: String(i), l: yl });
      }
      swap(exp, years, isEn() ? "Choose the number of years" : "اختار عدد السنين");
    }

    var days = document.querySelector('input[data-worker-field="daysPerWeek"]');
    if (days) {
      var ds = [];
      for (var k = 1; k <= 7; k++) ds.push({ v: String(k), l: isEn() ? k + (k === 1 ? " day" : " days") : k + (k === 1 ? " يوم" : " أيام") });
      swap(days, ds, isEn() ? "Choose the days" : "اختار عدد الأيام");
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
  document.addEventListener("change", function () { setTimeout(enhance, 60); });
})();
