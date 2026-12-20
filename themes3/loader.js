(function () {
  var q = location.search;
  var d = (/[?&]d=([12])\b/.exec(q) || [])[1] || '1';
  var m = (/[?&]m=(light|dark)\b/.exec(q) || [])[1] || 'light';
  var bg = { '1': { light: '#efece4', dark: '#101314' }, '2': { light: '#fbf7f0', dark: '#12100e' } };
  var fonts = {
    '1': 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap',
    '2': 'https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;700;800&family=Manrope:wght@500;600;700&display=swap'
  };
  document.documentElement.style.background = (bg[d] || bg['1'])[m];
  document.documentElement.setAttribute('data-dir', d);
  document.documentElement.setAttribute('data-mode', m);
  document.write('<link rel="stylesheet" href="' + fonts[d] + '">');
  document.write('<link rel="stylesheet" href="dir-' + d + '-' + m + '.css?v=14">');
  document.write('<script src="icons-' + d + '.js?v=8"><\/script>');
  document.write('<script src="copy-' + d + '.js?v=8"><\/script>');
  document.write('<script src="motion-' + d + '.js?v=12"><\/script>');
})();
