(function () {
  var q = location.search;
  var d = (/[?&]d=([abc])\b/.exec(q) || [])[1] || 'a';
  var m = (/[?&]m=(light|dark)\b/.exec(q) || [])[1] || 'light';
  var bg = { a: { light: '#faf8f4', dark: '#12110f' }, b: { light: '#f2f5f6', dark: '#0d1317' }, c: { light: '#fbf6ef', dark: '#171310' } };
  var fonts = {
    a: 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap',
    b: 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap',
    c: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap'
  };
  document.documentElement.style.background = (bg[d] || bg.a)[m];
  document.documentElement.setAttribute('data-dir', d);
  document.documentElement.setAttribute('data-mode', m);
  document.write('<link rel="stylesheet" href="' + fonts[d] + '">');
  document.write('<link rel="stylesheet" href="dir-' + d + '-' + m + '.css?v=3">');
})();
