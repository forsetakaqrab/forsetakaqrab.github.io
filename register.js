/* سجّل ملفك — أول حاجة تظهر: اختيار من اتنين.
   من غير صفحة في النص، ومن غير هيرو، ومن غير سكرول: تارجتين كبار، ضغطة واحدة. */
(function () {
  window.FA = window.FA || {};

  window.FA.renderRegisterChoice = function () {
    var state = window.FA.store.getState();
    var isEn = state.lang === "en";
    var icons = window.FA.icons || {};

    function card(kind, icon, label, sub, action) {
      return '<button type="button" class="reg-choice-card reg-choice-' + kind + '" ' + (action ? 'data-action="' + action + '"' : 'data-nav="' + kind + '"') + '>' +
        '<span class="reg-choice-icon">' + (icons[icon] || "") + '</span>' +
        '<span class="reg-choice-label">' + label + '</span>' +
        '<span class="reg-choice-sub">' + sub + '</span>' +
        '</button>';
    }

    return '' +
      '<section class="section reg-choice">' +
        '<div class="container">' +
          '<h1 class="reg-choice-title">' + (isEn ? "What are you here for?" : "إنت جاي تعمل إيه؟") + '</h1>' +
          '<div class="reg-choice-grid">' +
            card("worker", "userCheck",
              isEn ? "I am looking for work" : "بدور على شغل",
              isEn ? "Register your file once, and facilities near you see it." : "سجّل ملفك مرة واحدة، والمنشآت القريبة منك تشوفه.") +
            card("factory", "factory",
              isEn ? "I am an establishment" : "أنا منشأة",
              isEn ? "Post what you need, and see the nearest people." : "انشر احتياجك، وشوف أقرب الناس ليه.",
              "start-factory") +
          '</div>' +
        '</div>' +
      '</section>';
  };
})();
