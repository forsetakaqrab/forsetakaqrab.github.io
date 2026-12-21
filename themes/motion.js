/* ==========================================================================
   Motion & feel — the site-wide polish layer.
   No external library: everything here is a few kilobytes of vanilla JS so
   the worker form never waits on a download. All of it is off when the device
   asks for reduced motion.
   ========================================================================== */
window.FA = window.FA || {};

(function () {
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;

  /* ---------------- scroll progress + sticky header state ---------------- */
  var bar = null;
  var header = null;
  var ticking = false;

  function readScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (h > 4 ? Math.min(1, y / h) : 0) + ")";
    if (!header) header = document.querySelector(".site-header");
    if (header) header.classList.toggle("is-scrolled", y > 6);
    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(readScroll);
  }

  /* ---------------- counters ---------------- */
  function fmt(n) { return Number(n).toLocaleString("en-US"); }

  function runCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    if (reduce) { el.textContent = fmt(target); return; }
    var dur = 950;
    var start = null;
    var settled = false;
    function finish() {
      if (settled) return;
      settled = true;
      el.textContent = fmt(target);
    }
    function step(now) {
      if (settled) return;
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
      else finish();
    }
    el.textContent = "0";
    window.requestAnimationFrame(step);
    /* the real number always lands, even if frames are throttled */
    window.setTimeout(finish, dur + 220);
  }

  var countObserver = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        runCount(en.target);
        countObserver.unobserve(en.target);
      }
    });
  }, { threshold: 0.4 }) : null;

  /* ---------------- per-render wiring ---------------- */
  function afterRender(main) {
    if (!main) return;
    if (countObserver) {
      Array.prototype.forEach.call(main.querySelectorAll("[data-count]"), function (el) {
        if (el.getAttribute("data-counted") === "1") return;
        el.setAttribute("data-counted", "1");
        countObserver.observe(el);
      });
    } else if (reduce) {
      Array.prototype.forEach.call(main.querySelectorAll("[data-count]"), function (el) {
        runCount(el);
      });
    }
  }

  /* ---------------- spotlight that follows the pointer on cards ---------------- */
  document.addEventListener("pointermove", function (e) {
    if (reduce || (e.pointerType && e.pointerType !== "mouse")) return;
    var el = e.target && e.target.closest ? e.target.closest("[data-spot]") : null;
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  /* ---------------- a small ripple on every button press ---------------- */
  document.addEventListener("pointerdown", function (e) {
    if (reduce) return;
    var btn = e.target && e.target.closest ? e.target.closest(".btn") : null;
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 1.4;
    var dot = document.createElement("span");
    dot.className = "fa-ripple";
    dot.style.width = dot.style.height = size + "px";
    dot.style.left = (e.clientX - r.left - size / 2) + "px";
    dot.style.top = (e.clientY - r.top - size / 2) + "px";
    btn.appendChild(dot);
    window.setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 620);
  }, { passive: true });

  /* ---------------- in-page jump links (the trust page's own index) ---------------- */
  document.addEventListener("click", function (e) {
    var jump = e.target && e.target.closest ? e.target.closest("[data-jump]") : null;
    if (!jump) return;
    var id = jump.getAttribute("data-jump");
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    var offset = (header ? header.offsetHeight : 76) + 10;
    var top = el.getBoundingClientRect().top + (window.pageYOffset || 0) - offset;
    window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    jump.blur();
  });

  /* ---------------- boot ---------------- */
  function boot() {
    bar = document.getElementById("scroll-progress");
    header = document.querySelector(".site-header");
    readScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.FA.motion = { afterRender: afterRender, reduced: reduce };
})();
