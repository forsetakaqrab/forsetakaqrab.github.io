/* theme boot — runs in <head>, before anything paints.
   Picks the saved choice, else the system preference, then loads one palette. */
(function () {
  var KEY = "forsatak_theme";
  var mode = null;
  try { mode = localStorage.getItem(KEY); } catch (e) {}
  if (mode !== "light" && mode !== "dark") {
    try {
      mode = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    } catch (e) { mode = "light"; }
  }
  var root = document.documentElement;
  root.setAttribute("data-mode", mode);
  root.setAttribute("data-theme", "warsha");
  function href(m) { return (m === "dark" ? "theme-dark.css" : "theme.css") + "?v=16"; }
  /* الصفحة اللي بتستخدم الشكل الكلاسيكي مش بتحمّل باليت «ورشة» */
  var classic = root.getAttribute("data-palette") === "classic";
  if (!classic) document.write('<link id="fa-theme-link" rel="stylesheet" href="' + href(mode) + '">');

  window.FA = window.FA || {};
  window.FA.theme = {
    get: function () { return root.getAttribute("data-mode") || "light"; },
    set: function (v) {
      v = v === "dark" ? "dark" : "light";
      root.setAttribute("data-mode", v);
      var l = document.getElementById("fa-theme-link");
      if (l) l.setAttribute("href", (v === "dark" ? "theme-dark.css" : "theme.css") + "?v=16");
      try { localStorage.setItem(KEY, v); } catch (e) {}
      Array.prototype.forEach.call(document.querySelectorAll("img[src]"), function (im) {
        var s = im.getAttribute("src") || "";
        if (v === "dark" && /logo-mark\.png$/.test(s)) im.setAttribute("src", "logo-mark-light.png");
        else if (v === "dark" && /logo\.png$/.test(s)) im.setAttribute("src", "logo-light.png");
        else if (v === "light" && /logo-light\.png$/.test(s)) im.setAttribute("src", "logo.png");
        else if (v === "light" && /logo-mark-light\.png$/.test(s)) im.setAttribute("src", "logo-mark.png");
      });
      try { document.dispatchEvent(new CustomEvent("fa:theme")); } catch (e) {}
    },
    toggle: function () { this.set(this.get() === "dark" ? "light" : "dark"); }
  };
})();
