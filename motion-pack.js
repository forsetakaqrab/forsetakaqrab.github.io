/* ===== حركة الموقع — خفيفة، من غير مكتبات، ومبتوقفش أي حاجة =====
   قواعد ثابتة:
   - مفيش أي حاجة بتتخفي أو بتتأجل جوه فورم أو بوابة المنشأة.
   - مفيش حركة بتتشغّل تاني مع كل حرف بيتكتب: بس لما الصفحة تتغيّر.
   - لو حاجة اتخفت وما ظهرتش في ثانية، بتظهر لوحدها (حزام أمان).
   - prefers-reduced-motion بيطفي كل حاجة. */
(function () {
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var OFF_LIMITS = "form, .portal-shell, .wf-sec, .modal-backdrop, #modal-root, [data-no-fx]";
  var TARGETS = ".section, .card, .role-card, .job-card, .myf-card, .pricing-card, .comparison-card, .compare-table-wrap, .footer-grid > div";

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  /* 1 — ظهور ناعم أول ما العنصر يدخل الشاشة، مرة واحدة */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (!entries[i].isIntersecting) continue;
      entries[i].target.classList.add("mp-in");
      io.unobserve(entries[i].target);
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }) : null;

  function watch(root) {
    if (!root || reduce || !io) return;
    var els = root.querySelectorAll(TARGETS);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("data-mp-wired") === "1") continue;
      el.setAttribute("data-mp-wired", "1");
      if (el.closest && el.closest(OFF_LIMITS)) continue;
      var box = el.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.92) continue;   /* already on screen: leave it visible */
      el.style.setProperty("--mp-delay", (Math.min(i, 5) * 50) + "ms");
      el.classList.add("mp-hide");
      io.observe(el);
    }
  }

  /* حزام أمان: أي حاجة فضلت مخفية بتظهر */
  function safety() {
    setTimeout(function () {
      var hidden = document.querySelectorAll(".mp-hide:not(.mp-in)");
      for (var i = 0; i < hidden.length; i++) {
        var b = hidden[i].getBoundingClientRect();
        if (b.top < window.innerHeight) hidden[i].classList.add("mp-in");
      }
    }, 1100);
  }

  /* 2 — الأرقام بتعد لحد ما توصل */
  function countUp(root) {
    if (reduce || !root) return;
    var nums = root.querySelectorAll("[data-count]");
    for (var i = 0; i < nums.length; i++) {
      (function (n) {
        if (n.getAttribute("data-mp-counted") === "1") return;
        n.setAttribute("data-mp-counted", "1");
        var target = parseFloat(n.getAttribute("data-count"));
        if (!isFinite(target) || target <= 0) return;
        var start = null;
        function step(t) {
          if (!start) start = t;
          var p = Math.min(1, (t - start) / 800);
          n.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
          else n.textContent = String(Math.round(target));
        }
        requestAnimationFrame(step);
      })(nums[i]);
    }
  }

  /* 3 — الصفحة بتدخل بحركة، مرة واحدة لما تتغيّر بس */
  function enter(main) {
    if (!main || reduce) return;
    main.classList.remove("mp-page-enter");
    void main.offsetWidth;
    main.classList.add("mp-page-enter");
  }

  /* 3b — كلمات العنوان الرئيسي بتطلع واحدة ورا التانية */
  function words() {
    if (reduce) return;
    var h = document.querySelector(".hero-title");
    if (!h || h.getAttribute("data-mp-words") === "1") return;
    h.setAttribute("data-mp-words", "1");
    var html = h.innerHTML;
    var parts = html.split(/(\s+)/);
    var n = 0;
    h.innerHTML = parts.map(function (p) {
      if (!p.trim()) return p;
      return '<span class="mp-word" style="--wi:' + (n++) + '">' + p + "</span>";
    }).join("");
  }

  /* 4 — أشكال بتطفو في أول الصفحة */
  function orbs() {
    if (reduce) return;
    var hero = document.querySelector(".hero-section");
    if (!hero || hero.querySelector(".mp-orbs")) return;
    var box = document.createElement("div");
    box.className = "mp-orbs";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<span></span><span></span><span></span>';
    hero.appendChild(box);
  }

  var lastKey = null;
  function paint() {
    var main = document.getElementById("main-content");
    if (!main) return;
    var key = (location.hash || "#landing");
    if (key !== lastKey) { lastKey = key; enter(main); }
    watch(main);
    countUp(main);
    words();
    orbs();
    safety();
  }

  ready(function () {
    if (!reduce) document.documentElement.classList.add("mp-motion");
    paint();
    window.addEventListener("hashchange", function () { setTimeout(paint, 30); });
    document.addEventListener("fa:view", function () { setTimeout(paint, 30); });
    /* أول لمسة على أي زرار في القائمة = صفحة جديدة */
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("[data-nav], .nav-tab, [data-portal-tab]")) setTimeout(paint, 60);
    }, true);
  });
})();
