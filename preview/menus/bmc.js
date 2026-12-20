/* ==========================================================================
   Interactive 9-Block Business Model Canvas (BMC) Component
   ========================================================================== */
window.FA = window.FA || {};

window.FA.renderBmcSection = function (isStandalone) {
  var state = window.FA.store.getState();
  var t = window.FA.t;
  var isEn = state.lang === "en";
  var blocks = window.FA.data.bmcBlocks;
  var selected = blocks.find(function (b) {
    return b.id === state.selectedBmcId;
  }) || blocks[3];

  var boardHtml = "";
  if (state.bmcMode === "grid") {
    boardHtml =
      '<div class="bmc-board">' +
        blocks.map(function (b) {
          var isSelected = b.id === selected.id;
          var items = isEn ? b.enItems : b.arItems;
          return (
            '<button type="button" class="bmc-block ' + b.gridClass + ' ' + (isSelected ? "selected" : "") + '" data-bmc-id="' + b.id + '">' +
              '<div class="bmc-block-title">' +
                '<span>' + (isEn ? b.enTitle : b.arTitle) + '</span>' +
              '</div>' +
              '<ul class="bmc-block-items">' +
                items.map(function (it) { return '<li>' + it + '</li>'; }).join("") +
              '</ul>' +
            '</button>'
          );
        }).join("") +
      '</div>';
  } else {
    boardHtml =
      '<div class="bmc-cards-grid">' +
        blocks.map(function (b, idx) {
          var isSelected = b.id === selected.id;
          var items = isEn ? b.enItems : b.arItems;
          return (
            '<button type="button" class="bmc-block ' + (isSelected ? "selected" : "") + '" data-bmc-id="' + b.id + '">' +
              '<div class="bmc-block-title">' +
                '<span>' + (idx + 1) + '. ' + (isEn ? b.enTitle : b.arTitle) + '</span>' +
              '</div>' +
              '<ul class="bmc-block-items">' +
                items.map(function (it) { return '<li>' + it + '</li>'; }).join("") +
              '</ul>' +
            '</button>'
          );
        }).join("") +
      '</div>';
  }

  return (
    '<section id="bmc-section" class="section section-dark">' +
      '<div class="container">' +
        '<div class="section-header" style="margin-bottom:28px;">' +
          '<span class="section-eyebrow">' + t("bmcEyebrow") + '</span>' +
          '<h2 class="section-title">' + t("bmcTitle") + '</h2>' +
          '<p class="section-subtitle">' + t("bmcSub") + '</p>' +
        '</div>' +

        '<div class="bmc-toolbar">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-sm ' + (state.bmcMode === "grid" ? "btn-amber" : "btn-outline-light") + '" data-bmc-mode="grid">' + t("bmcViewGrid") + '</button>' +
            '<button type="button" class="btn btn-sm ' + (state.bmcMode === "cards" ? "btn-amber" : "btn-outline-light") + '" data-bmc-mode="cards">' + t("bmcViewCards") + '</button>' +
          '</div>' +
          '<span style="font-size:0.86rem;color:#cbd5e1;">' + t("bmcInspectorHint") + '</span>' +
        '</div>' +

        boardHtml +

        '<div class="bmc-inspector">' +
          '<div style="flex:1;min-width:260px;">' +
            '<span class="badge badge-amber" style="margin-bottom:8px;">' + (isEn ? "Selected Block Detail" : "تفاصيل العنصر المختار") + '</span>' +
            '<h3 style="margin:0 0 6px;color:#fff;font-size:1.2rem;">' + (isEn ? selected.enTitle : selected.arTitle) + '</h3>' +
            '<p style="margin:0;color:#cbd5e1;font-size:0.95rem;">' + (isEn ? selected.enDetail : selected.arDetail) + '</p>' +
          '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-nav="factory">' +
              (isEn ? "Test in Factory Portal" : "معاينة التطبيق في بوابة المنشآت") +
            '</button>' +
            (isStandalone
              ? '<button type="button" class="btn btn-outline-light btn-sm" data-nav="landing">' + (isEn ? "Back to Overview" : "العودة للرئيسية") + '</button>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>'
  );
};
