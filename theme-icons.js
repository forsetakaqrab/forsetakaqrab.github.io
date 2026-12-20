/* «ورشة» icon set — 21 icons drawn on one grid: 24x24, 1.6 stroke,
   square caps and joins, no fills, geometric corners. Replaces the site's
   mixed-stroke set wherever it renders. */
(function () {
  var S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter"';
  function w(p) { return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" ' + S + '>' + p + '</svg>'; }
  /* أيقونة بلونين: شكل ممتلئ خفيف تحت، والخط فوقه — بيدي عمق من غير ما تتقل */
  function wf(fill, stroke) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">' +
      '<g fill="currentColor" fill-opacity="0.16" stroke="none">' + fill + '</g>' +
      '<g ' + S + '>' + stroke + '</g></svg>';
  }
  var I = {
    factory: wf('<path d="M4 11l5 3V11l5 3V7h5v12H4z"/>', '<path d="M3 20h18"/><path d="M4 20V10l5 3V10l5 3V6h5v14"/><path d="M8 16h2"/><path d="M14 16h2"/>'),
    zap: w('<path d="M13 3 5 14h5l-1 7 8-11h-5z"/>'),
    trending: w('<path d="M3 17 9 11l4 4 8-8"/><path d="M15 7h6v6"/>'),
    pin: wf('<path d="M6 9h12l-6 6z"/><path d="M8 3h8l-1.5 6H9.5z"/>', '<path d="M12 21v-6"/><path d="M8 3h8l-1.5 6H9.5z"/><path d="M6 9h12l-6 6z"/>'),
    shield: wf('<path d="M12 3 4 6v6c0 4 3.4 7.4 8 9 4.6-1.6 8-5 8-9V6z"/>', '<path d="M12 3 4 6v6c0 4 3.4 7.4 8 9 4.6-1.6 8-5 8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>'),
    check: w('<path d="M4 12.5 9.5 18 20 6.5"/>'),
    menu: w('<path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h12"/>'),
    userCheck: wf('<circle cx="10" cy="8" r="3.4"/><path d="M4.6 19.2c0-2.4 2.4-3.8 5.4-3.8 1 0 1.9.15 2.7.45V19H4.6z"/>', '<path d="M4 20v-2c0-2.8 2.7-4.5 6-4.5 1.2 0 2.3.2 3.2.7"/><path d="M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M15 17.5 17 20l4.5-5"/>'),
    briefcase: wf('<path d="M3 8h18v12H3z"/><path d="M9 5h6v3H9z"/>', '<path d="M3 8h18v12H3z"/><path d="M9 8V5h6v3"/><path d="M3 13h18"/><path d="M11 13h2v3h-2z"/>'),
    layers: w('<path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13l9 5 9-5"/>'),
    chevron: w('<path d="M9 5l7 7-7 7"/>'),
    cash: wf('<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="3"/>', '<path d="M3 6h18v12H3z"/><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M6 9v6"/><path d="M18 9v6"/>'),
    clock: wf('<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/>', '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/><path d="M12 7v5l4 2"/>'),
    users: w('<path d="M3 20v-1.5C3 16 5.5 14.5 8 14.5s5 1.5 5 4V20"/><path d="M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/><path d="M16 5.2A3.5 3.5 0 0 1 16 11"/><path d="M17 14.8c2.2.5 4 2 4 4.2V20"/>'),
    phone: w('<path d="M7 3h10v18H7z"/><path d="M11 18h2"/>'),
    idcard: wf('<path d="M3 5h18v14H3z"/><rect x="7" y="10" width="4" height="5"/>', '<path d="M3 5h18v14H3z"/><path d="M7 10h4v5H7z"/><path d="M14 10h4"/><path d="M14 13h4"/>'),
    star: w('<path d="M12 3l2.6 6.1 6.4.5-4.9 4.2 1.5 6.2-5.6-3.4-5.6 3.4 1.5-6.2L3 9.6l6.4-.5z"/>'),
    sparkle: w('<path d="M12 3v6"/><path d="M12 15v6"/><path d="M3 12h6"/><path d="M15 12h6"/><path d="M6.5 6.5l3 3"/><path d="M14.5 14.5l3 3"/><path d="M17.5 6.5l-3 3"/><path d="M9.5 14.5l-3 3"/>'),
    arrow: w('<path d="M20 12H4"/><path d="M10 6l-6 6 6 6"/>'),
    alert: w('<path d="M12 3 2 20h20z"/><path d="M12 9v5"/><path d="M12 17h.01"/>'),
    chart: w('<path d="M3 21h18"/><path d="M6 21V11"/><path d="M11 21V5"/><path d="M16 21v-7"/><path d="M21 21V8"/>')
  };
  var EMOJI = { '⏱': 'clock', '📞': 'phone', '📍': 'pin', '✅': 'check', '⚡': 'zap', '🏭': 'factory', '💼': 'briefcase', '🛡': 'shield', '⭐': 'star', '✨': 'sparkle', '📊': 'chart', '💰': 'cash', '👥': 'users', '🪪': 'idcard', '⚠': 'alert', '🔎': 'trending', '🔍': 'trending' };
  var originals = null;
  function patchIcons() {
    if (!window.FA || !window.FA.icons) return false;
    if (!originals) { originals = {}; for (var k in window.FA.icons) originals[k] = window.FA.icons[k]; }
    for (var k in I) window.FA.icons[k] = I[k];
    return true;
  }
  if (!patchIcons()) {
    var n = 0, t = setInterval(function () { if (patchIcons() || ++n > 100) clearInterval(t); }, 20);
  }
  function sig(html) {
    var m = html.match(/(?:d|cx|cy|r|points)="[^"]*"/g) || [];
    return m.join('|').replace(/\s+/g, ' ').trim();
  }
  function sweepSvg() {
    if (!originals) return;
    var map = {};
    for (var k in originals) { var v = originals[k]; map[sig(v)] = k; }
    var svgs = document.querySelectorAll('svg');
    for (var i = 0; i < svgs.length; i++) {
      var el = svgs[i];
      if (el.getAttribute('data-t3')) continue;
      var key = map[sig(el.innerHTML)];
      if (key && I[key]) {
        var tmp = document.createElement('div'); tmp.innerHTML = I[key];
        var nu = tmp.firstChild;
        nu.setAttribute('data-t3', key);
        if (el.getAttribute('class')) nu.setAttribute('class', el.getAttribute('class'));
        if (el.getAttribute('width')) { nu.setAttribute('width', el.getAttribute('width')); nu.setAttribute('height', el.getAttribute('height') || el.getAttribute('width')); }
        el.parentNode.replaceChild(nu, el);
      }
    }
  }
  function sweepEmoji(root) {
    var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
    var nodes = [], node;
    while ((node = walker.nextNode())) if (/[\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF]/.test(node.nodeValue)) nodes.push(node);
    nodes.forEach(function (n2) {
      var parts = n2.nodeValue.split(/([\u2600-\u27BF]|[\uD83C-\uDBFF][\uDC00-\uDFFF])/);
      var frag = document.createDocumentFragment(), changed = false;
      parts.forEach(function (p) {
        var name = EMOJI[p.replace(/\uFE0F/g, '')];
        if (name) { var s = document.createElement('span'); s.className = 't3-ico'; s.innerHTML = I[name]; frag.appendChild(s); changed = true; }
        else if (p) frag.appendChild(document.createTextNode(p));
      });
      if (changed) n2.parentNode.replaceChild(frag, n2);
    });
  }
  function run() { sweepSvg(); sweepEmoji(); }
  window.addEventListener('load', function () { setTimeout(run, 60); });
  var mo = new MutationObserver(function () { clearTimeout(mo._t); mo._t = setTimeout(run, 80); });
  document.addEventListener('DOMContentLoaded', function () { mo.observe(document.body, { childList: true, subtree: true }); setTimeout(run, 120); });
})();
