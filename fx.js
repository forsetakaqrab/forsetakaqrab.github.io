/* ==========================================================================
   fx.js — the motion engine behind effects.css.
   Vanilla, no library, ~4KB. Three jobs:
     1. reveal blocks as they come into view (stagger inside a grid),
     2. a subtle 3D tilt on the three home cards (pointer devices only),
     3. count the dashboard numbers up when they appear.
   Rules it never breaks:
     - nothing is wired inside a form, a form container, or around a field,
       so the worker form and the factory portal never wait for an animation;
     - while any field is focused the page pauses its decorative motion;
     - with prefers-reduced-motion everything is simply shown, already still.
   ========================================================================== */
window.FA = window.FA || {};

(function () {
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduce = !!(mq && mq.matches);
  var hasIO = "IntersectionObserver" in window;

  /* ---------------- 1. reveal ---------------- */
  var TARGETS = [
    ".section-header",
    ".split-head",
    ".page-hero-inner > *",
    ".job-card",
    ".candidate-card",
    ".pricing-card",
    ".chk-card",
    ".kpi-card",
    ".door",
    ".trust-card",
    ".process-step",
    ".gov-tile",
    ".faq-item"
  ].join(",");

  /* containers whose contents must never be hidden or delayed */
  var OFF_LIMITS = "form, .portal-shell, .modal-backdrop, #modal-root, [class*=\"wf-\"], [data-no-fx]";

  function hasField(el) {
    return !!el.querySelector("input, select, textarea, [contenteditable]");
  }

  var io = hasIO ? new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var en = entries[i];
      if (!en.isIntersecting) continue;
      en.target.classList.add("fx-in");
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }) : null;

  function wire(root) {
    if (!root || reduce || !io) return;
    var els = root.querySelectorAll(TARGETS);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("data-fx-wired") === "1") continue;
      el.setAttribute("data-fx-wired", "1");
      if (el.closest && el.closest(OFF_LIMITS)) continue;
      if (hasField(el)) continue;

      /* stagger siblings inside the same grid/list */
      var parent = el.parentNode;
      if (parent && parent.children && parent.children.length > 1) {
        var idx = Array.prototype.indexOf.call(parent.children, el);
        if (idx > 0) el.style.transitionDelay = Math.min(idx, 6) * 70 + "ms";
      }

      el.classList.add("fx-rv");
      io.observe(el);
    }

    /* safety net: anything already on screen shows even if the observer
       never fires (a hidden tab, a missed frame, a very short page) */
    window.setTimeout(function () {
      var live = root.querySelectorAll(".fx-rv:not(.fx-in)");
      for (var j = 0; j < live.length; j++) {
        var r = live[j].getBoundingClientRect();
        if (r.top < (window.innerHeight || 0) + 40) live[j].classList.add("fx-in");
      }
    }, 1100);
  }

  /* ---------------- 2. tilt on the three home cards ---------------- */
  var tiltOn = !reduce && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (tiltOn) {
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      var card = e.target && e.target.closest ? e.target.closest(".role-card") : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--ry", (px * 5.5).toFixed(2) + "deg");
      card.style.setProperty("--rx", (-py * 4.5).toFixed(2) + "deg");
    }, { passive: true });

    var reset = function (e) {
      var card = e.target && e.target.closest ? e.target.closest(".role-card") : null;
      if (!card) return;
      if (card.contains(e.relatedTarget)) return;
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    };
    document.addEventListener("pointerout", reset, { passive: true });
  }

  /* ---------------- 3. counters ---------------- */
  function animateNumber(el) {
    if (el.getAttribute("data-counted") === "1") return;
    var raw = (el.textContent || "").replace(/\s+/g, "");
    if (!/^\d{1,4}$/.test(raw)) return;          /* only plain small integers */
    var target = parseInt(raw, 10);
    if (!target) return;
    el.setAttribute("data-counted", "1");
    if (reduce) return;

    var dur = 900;
    var start = null;
    var done = false;

    function settle() {
      if (done) return;
      done = true;
      el.textContent = target.toLocaleString("en-US");
    }

    function step(now) {
      if (done) return;
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) window.requestAnimationFrame(step);
      else settle();
    }

    el.textContent = "0";
    window.requestAnimationFrame(step);
    /* the real number always lands, even if frames are throttled */
    window.setTimeout(settle, dur + 240);
  }

  var countIO = hasIO ? new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (!entries[i].isIntersecting) continue;
      animateNumber(entries[i].target);
      countIO.unobserve(entries[i].target);
    }
  }, { threshold: 0.5 }) : null;

  function wireCounters(root) {
    if (!root) return;
    var els = root.querySelectorAll(".kpi-num, [data-count]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("data-counted") === "1") continue;
      if (el.closest && el.closest(OFF_LIMITS)) continue;
      if (countIO) countIO.observe(el);
    }
  }

  /* ---------------- 4. keep a focused field free of motion ---------------- */
  var FIELD = /^(INPUT|TEXTAREA|SELECT)$/;

  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (t && (FIELD.test(t.tagName) || t.isContentEditable)) {
      document.body.classList.add("is-typing");
    }
  }, true);

  document.addEventListener("focusout", function () {
    window.setTimeout(function () {
      var a = document.activeElement;
      if (!a || !(FIELD.test(a.tagName) || a.isContentEditable)) {
        document.body.classList.remove("is-typing");
      }
    }, 60);
  }, true);

  /* ---------------- 5. run on every render ---------------- */
  function boot() {
    var main = document.getElementById("main-content");
    if (!main) return;

    wire(main);
    wireCounters(main);

    if (!("MutationObserver" in window)) return;
    var queued = false;
    var mo = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        wire(main);
        wireCounters(main);
      });
    });
    mo.observe(main, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* re-read the motion preference if the user changes it mid-session */
  if (mq && mq.addEventListener) {
    mq.addEventListener("change", function (e) { reduce = e.matches; });
  }

  window.FA.fx = { reduced: reduce };
})();
