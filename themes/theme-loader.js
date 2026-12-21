(function () {
  var m = /[?&]t=(1|2|3)\b/.exec(location.search);
  var t = m ? m[1] : '1';
  var base = { '1': '#0a0e13', '2': '#111316', '3': '#06110f' }[t];
  var fonts = {
    '2': 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap',
    '3': 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap'
  };
  document.documentElement.style.background = base;
  document.documentElement.setAttribute('data-theme', t);
  if (fonts[t]) document.write('<link rel="stylesheet" href="' + fonts[t] + '">');
  document.write('<link rel="stylesheet" href="theme-' + t + '.css?v=5">');
})();
