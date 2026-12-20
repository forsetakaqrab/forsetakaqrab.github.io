/* ==========================================================================
   Navigation Bar, SVG Icons & Footer Components
   ========================================================================== */
window.FA = window.FA || {};

window.FA.icons = {
  factory: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/></svg>',
  zap: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  trending: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  pin: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  userCheck: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>',
  briefcase: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
  layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  cash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
  clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
  users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13A4 4 0 0 1 19 7a4 4 0 0 1-3 3.87"/></svg>',
  phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
  idcard: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5.5 16.5a3 3 0 0 1 5 0"/><path d="M14 10h5M14 13h4"/></svg>',
  star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2.5 14.9 9 22 9.8 16.8 14.6 18.2 21.5 12 18 5.8 21.5 7.2 14.6 2 9.8 9.1 9 12 2.5"/></svg>',
  sparkle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 5 5 12 12 19"/></svg>',
  alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  chart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="1"/><rect x="12" y="8" width="3" height="10" rx="1"/><rect x="17" y="5" width="3" height="13" rx="1"/></svg>'
};

window.FA.navGroups = function (isEn) {
  return {
    /* The four things a visitor actually needs, in the order they need them */
    primary: (function () {
      var list = [
        { view: "landing", ar: "الرئيسية", en: "Home" },
        { view: "jobs", ar: "الوظائف", en: "Jobs" },
        { view: "worker", ar: "بدور على شغل", en: "Looking for work", icon: "userCheck" },
        { view: "factory", ar: "أنا منشأة", en: "I am an establishment", icon: "briefcase" }
      ];
      /* a device that holds this worker's record gets its own page */
      var mine = null;
      try { mine = localStorage.getItem("forsatak_my_worker"); } catch (e) {}
      if (mine) list.push({ view: "myfile", ar: "ملفي", en: "My file", icon: "idcard" });
      return list;
    })(),
    /* Demo-only pages are reachable by /#demo alone: no menu, no footer link */
    sections: []
  };
};

window.FA.renderNavbar = function () {
  var state = window.FA.store.getState();
  var t = window.FA.t;
  var isEn = state.lang === "en";
  var root = document.getElementById("navbar-root");
  if (!root) return;
  var g = window.FA.navGroups(isEn);

  var primary = g.primary.map(function (n) {
    return '<button type="button" class="nav-tab ' + (state.view === n.view ? "active" : "") + '" data-nav="' + n.view + '">' +
      (n.icon ? window.FA.icons[n.icon] : "") + '<span>' + (isEn ? n.en : n.ar) + '</span></button>';
  }).join("");

  var drawerSections = "";

  root.innerHTML =
    '<div class="container navbar-inner">' +
      '<div class="brand-lockup" data-action="go-landing" role="button" tabindex="0" aria-label="' + t("brandName") + '">' +
        '<img class="brand-logo" src="logo.png" alt="' + t("brandName") + ' — Forsatak Aqrab" />' +
        '<img class="brand-logo-mark" src="logo-mark.png" alt="' + t("brandName") + '" />' +
      '</div>' +
      '<nav class="nav-links" aria-label="Main navigation">' + primary + '</nav>' +
      '<div class="nav-actions">' +
        '<button type="button" class="lang-toggle" data-action="toggle-lang" aria-label="Switch language">' + t("langBtn") + '</button>' +
        '<button type="button" class="theme-toggle" data-action="toggle-theme" aria-label="' + (isEn ? "Dark mode" : "الوضع الليلي") + '" title="' + (isEn ? "Light / dark" : "فاتح / غامق") + '">' +
          '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>' +
          '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"/></svg>' +
        '</button>' +
        '<button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Menu" aria-expanded="false">' + window.FA.icons.menu + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="mobile-drawer" id="mobile-drawer">' +
      '<div class="drawer-roles">' +
        '<button type="button" class="btn btn-primary btn-block" data-nav="factory">' + (isEn ? "I am an establishment" : "أنا منشأة") + '</button>' +
        '<button type="button" class="btn btn-amber btn-block" data-nav="worker">' + (isEn ? "Looking for work" : "بدور على شغل") + '</button>' +
        '<button type="button" class="btn btn-outline-light btn-block" data-nav="problem">' + (isEn ? "A problem report" : "مشكلة بين منشأة وموظف") + '</button>' +
      '</div>' +
      g.primary.filter(function (n) { return n.view === "landing" || n.view === "jobs"; }).map(function (n) {
        return '<button type="button" class="drawer-link ' + (state.view === n.view ? "active" : "") + '" data-nav="' + n.view + '">' + (isEn ? n.en : n.ar) + '</button>';
      }).join("") +
      drawerSections +
    '</div>';
};

window.FA.renderFooter = function () {
  var state = window.FA.store.getState();
  var isEn = state.lang === "en";
  var root = document.getElementById("footer-root");
  if (!root) return;

  root.innerHTML =
    '<div class="container">' +
      '<div class="footer-grid">' +
        '<div>' +
          '<div class="footer-logo-plate">' +
            '<img src="logo.png" alt="' + (isEn ? "Forsatak Aqrab" : "فرصتك أقرب") + '" />' +
          '</div>' +
          '<p style="font-size:0.9rem;color:#94a3b8;max-width:340px;">' +
            (isEn
              ? "A site that connects a factory owner in Sohag with the worker who lives nearest to him."
              : 'موقع بيوصّل المنشأة بالموظف اللي ساكن قريب منها.') +
          '</p>' +
        '</div>' +
        '<div>' +
          '<strong style="color:#fff;">' + (isEn ? "Start here" : "ابدأ من هنا") + '</strong>' +
          '<ul class="footer-links">' +
            '<li><button type="button" data-nav="factory">' + (isEn ? "I am an establishment" : "أنا منشأة") + '</button></li>' +
            '<li><button type="button" data-nav="worker">' + (isEn ? "Looking for work" : "بدور على شغل") + '</button></li>' +
            '<li><button type="button" data-nav="problem">' + (isEn ? "A problem report" : "مشكلة بين منشأة وموظف") + '</button></li>' +
            '<li><button type="button" data-nav="jobs">' + (isEn ? "Open jobs" : "الوظائف المتاحة") + '</button></li>' +
          '</ul>' +
        '</div>' +
        '<div>' +
          '<strong style="color:#fff;">' + (isEn ? "About the platform" : "عن المنصة") + '</strong>' +
          '<ul class="footer-links">' +
            '<li><button type="button" data-nav="pricing">' + (isEn ? "Prices & plans" : "الأسعار والباقات") + '</button></li>' +
            '<li><button type="button" data-nav="trust">' + (isEn ? "Trust & verification" : "الثقة والتحقق") + '</button></li>' +
            '<li><button type="button" data-nav="support">' + (isEn ? "Help & support" : "المساعدة والدعم") + '</button></li>' +
          '</ul>' +
        '</div>' +
        '<div>' +
          '<strong style="color:#fff;">' + (isEn ? "Sample screens" : "شاشات تجريبية") + '</strong>' +
          '<p style="font-size:0.84rem;color:#94a3b8;margin-top:10px;">' +
            (isEn ? "The site itself is live. The sample screens are separate: they show example rows only."
                  : 'الموقع نفسه حقيقي. الشاشات التجريبية منفصلة عنه، وبتعرض صفوف أمثلة بس.') +
          '</p>' +
          '<button type="button" class="btn btn-outline-light btn-sm" data-nav="demo">' +
            (isEn ? "Open the sample view" : "افتح العرض التجريبي") +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding-top:20px;font-size:0.82rem;color:#64748b;">' +
        '<span>© 2026 Forsatak Aqrab — ' + (isEn ? "All rights reserved" : "جميع الحقوق محفوظة لمنصة فرصتك أقرب") + '</span>' +
      '</div>' +
    '</div>';
};
