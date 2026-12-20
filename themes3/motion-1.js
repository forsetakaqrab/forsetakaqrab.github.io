/* «ورشة» motion — mechanical: short travel, fast ease, ruled reveals.
   No bounce, no scale pop, nothing that overshoots. */
(function () {
  function reveal() {
    var els = document.querySelectorAll('main section, main .card, main .job-card, main .hero-cards>*, .site-footer > *, .wf-sec, .wf-card, .admin-card');
    if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(els, function (e) { e.setAttribute('data-t3-reveal', ''); e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    Array.prototype.forEach.call(els, function (e, i) {
      if (e.hasAttribute('data-t3-reveal')) return;
      e.setAttribute('data-t3-reveal', '');
      e.style.transitionDelay = (Math.min(i, 6) * 30) + 'ms';
      io.observe(e);
    });
  }
  function stepWatch() {
    var mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type !== 'childList') return;
        var t = m.target.closest ? m.target.closest('.wf-body, .wf-form, .wf-step-body, .admin-list, #main-content') : null;
        if (!t) return;
        var panel = t.querySelector('.wf-sec, .wf-card, .card');
        if (panel && !panel.hasAttribute('data-t3-step')) { panel.setAttribute('data-t3-step', ''); setTimeout(function () { panel.removeAttribute('data-t3-step'); }, 260); }
      });
    });
    var host = document.querySelector('main');
    if (host) mo.observe(host, { childList: true, subtree: true });
  }
  function failsafe() {
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('[data-t3-reveal]'), function (e) { e.classList.add('is-in'); });
    }, 700);
  }
  function fixImages() {
    Array.prototype.forEach.call(document.querySelectorAll('img[src]'), function (im) {
      var v = im.getAttribute('src');
      if (v && v.indexOf('//') === -1 && v.charAt(0) !== '/' && v.indexOf('data:') !== 0) im.setAttribute('src', '/' + v);
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    fixImages(); reveal(); stepWatch(); failsafe();
    window.addEventListener('hashchange', function () { setTimeout(reveal, 140); });
  });
  window.addEventListener('load', function () { setTimeout(function () { fixImages(); reveal(); }, 100); });
})();

/* the site's ornament bar and glows are drawn with pseudo-elements; a style
   block added last is the only thing that reliably wins over them */
(function () {
  var css = '.hero-title-plain::after,.hero-title-plain::before,.hero-title::after,.hero-title::before,' +
            '.role-card::before{display:none!important;content:none!important;background:none!important;width:0!important;height:0!important;box-shadow:none!important;animation:none!important}' +
            '.role-card::after{display:block!important;position:absolute;inset-inline-end:0;top:1.5rem;background:none!important;' +
            'width:auto!important;height:auto!important;box-shadow:none!important;animation:none!important;' +
            'font-family:var(--mono);font-size:.9rem;letter-spacing:.12em;color:var(--text-muted)}' +
            '.role-card .t3-idx{position:absolute;inset-inline-end:0;top:1.5rem;font-family:var(--mono);' +
            'font-size:.9rem;letter-spacing:.12em;color:var(--text-muted)}' +
            '.role-card:hover .t3-idx{color:var(--accent)}';
  function add() {
    var s = document.createElement('style');
    s.setAttribute('data-t3-kill', '1');
    s.appendChild(document.createTextNode(css));
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  function numberRows() {
    var cards = document.querySelectorAll('.role-grid .role-card');
    Array.prototype.forEach.call(cards, function (c, i) {
      if (c.querySelector('.t3-idx')) return;
      var s = document.createElement('span');
      s.className = 't3-idx';
      s.textContent = ('0' + (i + 1)).slice(-2);
      c.appendChild(s);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', numberRows); else numberRows();
  window.addEventListener('load', function () { setTimeout(numberRows, 80); setTimeout(numberRows, 600); });
  window.addEventListener('hashchange', function () { setTimeout(numberRows, 250); });
})();

/* dark mode gets the light-ink logo, so the mark is not lost on a dark header */
(function () {
  function swap() {
    if (document.documentElement.getAttribute('data-mode') !== 'dark') return;
    Array.prototype.forEach.call(document.querySelectorAll('img[src]'), function (im) {
      var v = im.getAttribute('src') || '';
      if (v.indexOf('logo-light') !== -1) return;
      if (/logo-mark\.png$/.test(v)) im.setAttribute('src', '/themes3/logo-mark-light.png');
      else if (/logo\.png$/.test(v)) im.setAttribute('src', '/themes3/logo-light.png');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', swap); else swap();
  window.addEventListener('load', function () { setTimeout(swap, 60); setTimeout(swap, 500); });
  window.addEventListener('hashchange', function () { setTimeout(swap, 200); });
})();
