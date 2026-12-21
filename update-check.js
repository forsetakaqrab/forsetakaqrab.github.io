/* بيجيب آخر نسخة لوحده: بيقارن أرقام ?v= اللي في الصفحة الحالية باللي على السيرفر،
   ولو فيه فرق بيعمل تحديث مرة واحدة بس (من غير لوب). */
(function () {
  var KEY = "fa_live_versions";
  var re = /([A-Za-z0-9._-]+\.js)\?v=(\d+)/g;

  function versionsFrom(text) {
    var out = {}, m;
    re.lastIndex = 0;
    while ((m = re.exec(text))) out[m[1]] = m[2];
    return out;
  }

  function currentVersions() {
    var out = {}, scripts = document.querySelectorAll("script[src]"), m;
    for (var i = 0; i < scripts.length; i++) {
      m = /([A-Za-z0-9._-]+\.js)\?v=(\d+)/.exec(scripts[i].getAttribute("src") || "");
      if (m) out[m[1]] = m[2];
    }
    return out;
  }

  function check() {
    if (!window.fetch) return;
    fetch("index.html?ts=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (text) {
        if (!text) return;
        var live = versionsFrom(text), cur = currentVersions(), stale = false, k;
        for (k in live) { if (cur[k] && cur[k] !== live[k]) { stale = true; break; } }
        if (!stale) return;
        var stamp = JSON.stringify(live);
        try {
          if (sessionStorage.getItem(KEY) === stamp) return;
          sessionStorage.setItem(KEY, stamp);
        } catch (e) {}
        location.replace(location.pathname + "?u=" + Date.now() + (location.hash || ""));
      })
      .catch(function () {});
  }

  function schedule() { setTimeout(check, 1500); }
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule);

  window.FA = window.FA || {};
  window.FA.checkForUpdate = check;
})();
