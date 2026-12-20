/* ===== حركة الموقع — خفيفة، من غير مكتبات، وبتحترم إعداد تقليل الحركة =====
   كل حاجة هنا بتتلغي لو الجهاز طالب حركة أقل (prefers-reduced-motion). */
(function () {
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  /* 1 — عناصر بتظهر وهي نازلة، مرة واحدة لكل عنصر */
  function watch(root) {
    var sel = ".section, .card, .role-card, .job-card, .wf-sec, .myf-card, .pricing-card, .comparison-card, .feature-card, .compare-table-wrap, .footer-grid > div";
    var items = root.querySelectorAll(sel);
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("mp-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("mp-in");
        countUp(el);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    Array.prototype.forEach.call(items, function (el, i) {
      if (el.classList.contains("mp-in")) return;
      el.classList.add("mp-reveal");
      el.style.setProperty("--mp-delay", (Math.min(i, 6) * 45) + "ms");
      io.observe(el);
    });
  }

  /* 2 — الأرقام بتعد لحد ما توصل */
  function countUp(el) {
    if (reduce) return;
    var nums = el.querySelectorAll(".num, .stat-value, .admin-count, .hero-count");
    Array.prototype.forEach.call(nums, function (n) {
      var target = parseFloat(String(n.textContent).replace(/[^0-9.]/g, ""));
      if (!isFinite(target) || target <= 0 || target > 100000) return;
      var started = null, from = 0, dur = 700;
      function step(t) {
        if (!started) started = t;
        var p = Math.min(1, (t - started) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        n.textContent = String(Math.round(from + (target - from) * eased));
        if (p < 1) requestAnimationFrame(step);
        else n.textContent = String(Math.round(target));
      }
      requestAnimationFrame(step);
    });
  }

  /* 3 — كل صفحة بتدخل بحركة، والعناصر ورا بعضها */
  function enter(main) {
    if (!main) return;
    main.classList.remove("mp-page-enter");
    void main.offsetWidth;
    main.classList.add("mp-page-enter");
    Array.prototype.forEach.call(main.children, function (c, i) {
      c.style.setProperty("--mp-delay", (i * 60) + "ms");
      c.classList.add("mp-enter-child");
    });
  }

  /* 4 — كرات بتطفو في أول الصفحة */
  function orbs() {
    var hero = document.querySelector(".hero-section");
    if (!hero || hero.querySelector(".mp-orbs") || reduce) return;
    var box = document.createElement("div");
    box.className = "mp-orbs";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<span></span><span></span><span></span>';
    hero.appendChild(box);
  }

  ready(function () {
    var main = document.getElementById("main-content");
    if (!reduce) document.documentElement.classList.add("mp-motion");
    enter(main);
    watch(document);
    orbs();

    if (main && "MutationObserver" in window) {
      var t = null;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { enter(main); watch(main); orbs(); }, 40);
      }).observe(main, { childList: true });
    }
    /* خريطة الموقع بتتغيّر من غير ما الصفحة تتبني تاني */
    document.addEventListener("fa:view", function () { enter(main); watch(main); });
  });
})();
