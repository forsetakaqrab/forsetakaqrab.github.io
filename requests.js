/* ==========================================================================
   الطلبات الحقيقية للتلات شاشات: التدريب، الدعم، التبادل.
   كل طلب بيتكتب في قاعدة المنصة بحالة «في الانتظار»، والأدمن هو اللي بيقرر،
   وصاحب الطلب بيشوف اللي بتاعه بس من دوال القاعدة.
     public.training_requests · public.support_tickets · public.exchange_offers
   ========================================================================== */
(function () {
  window.FA = window.FA || {};

  var SUPA_URL = "https://eikqphzwirbdaxzdcnfh.supabase.co";
  var SUPA_KEY = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";
  var TTL = 20000;

  var cache = { training: null, trainingAt: 0, tickets: null, ticketsAt: 0, offers: null, offersAt: 0, pub: null, pubAt: 0 };
  var busy = { training: false, tickets: false, offers: false, pub: false };

  function api(path, opts, cb) {
    var o = opts || {};
    var headers = { apikey: SUPA_KEY, Authorization: "Bearer " + SUPA_KEY, "Content-Type": "application/json" };
    if (o.headers) for (var k in o.headers) headers[k] = o.headers[k];
    fetch(SUPA_URL + "/rest/v1/" + path, {
      method: o.method || "GET",
      headers: headers,
      body: o.body ? JSON.stringify(o.body) : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) {}
        cb({ ok: r.ok, status: r.status, data: d });
      });
    }).catch(function () { cb({ ok: false, status: 0, data: null }); });
  }

  function redraw() {
    var S = window.FA.store;
    if (S && S.refresh) S.refresh();
  }

  /* الموظف/المنشأة المسجلين على الجهاز ده */
  function myWorker() {
    var st = null;
    try { st = window.FA.store.getState(); } catch (e) { st = null; }
    var map = {};
    try { map = JSON.parse(localStorage.getItem("forsatak_my_worker") || "{}") || {}; } catch (e) { map = {}; }
    var ids = Object.keys(map);
    if (!ids.length || !st) return null;
    var active = st.activeWorkerId ? (st.workers || []).filter(function (w) { return w && w.id === st.activeWorkerId; })[0] : null;
    if (active && map[active.id]) return active;
    for (var i = 0; i < ids.length; i++) {
      var w = (st.workers || []).filter(function (x) { return x && x.id === ids[i]; })[0];
      if (w) return w;
    }
    return null;
  }

  function myFacility() {
    var st = null;
    try { st = window.FA.store.getState(); } catch (e) { st = null; }
    if (!st) return null;
    var map = {};
    try { map = JSON.parse(localStorage.getItem("forsatak_my_factory") || "{}") || {}; } catch (e) { map = {}; }
    var ids = Object.keys(map);
    if (!ids.length) return null;
    var active = st.activeFactoryId ? (st.factories || []).filter(function (f) { return f && f.id === st.activeFactoryId; })[0] : null;
    if (active && map[active.id]) return active;
    for (var i = 0; i < ids.length; i++) {
      var f = (st.factories || []).filter(function (x) { return x && x.id === ids[i]; })[0];
      if (f) return f;
    }
    return null;
  }

  function who() {
    var w = myWorker(), f = myFacility();
    if (w) return { ref: String(w.id || ""), name: String(w.nameAr || w.name || ""), phone: String(w.phone || ""), kind: "worker" };
    if (f) return { ref: String(f.id || ""), name: String(f.nameAr || f.name || ""), phone: String(f.phone || ""), kind: "factory" };
    return { ref: "", name: "", phone: "", kind: "" };
  }

  /* ---------------- التدريب ---------------- */
  function submitTraining(programId, title, cb) {
    var me = who();
    api("rpc/submit_training_request", { method: "POST", body: {
      p_ref: me.ref, p_name: me.name, p_phone: me.phone,
      p_program: String(programId || ""), p_title: String(title || "")
    } }, function (r) {
      cache.training = null; cache.trainingAt = 0;
      if (r.ok && r.data && r.data.ok) loadTraining(null, true);
      if (cb) cb(r);
    });
  }

  function loadTraining(cb, force) {
    var me = who();
    if (!me.ref) { cache.training = []; if (cb) cb([]); return; }
    if (!force && cache.training && (Date.now() - cache.trainingAt) < TTL) { if (cb) cb(cache.training); return; }
    if (busy.training) { if (cb) cb(cache.training || []); return; }
    busy.training = true;
    api("rpc/my_training_requests", { method: "POST", body: { p_ref: me.ref } }, function (r) {
      busy.training = false;
      if (r.ok && r.data) { cache.training = r.data; cache.trainingAt = Date.now(); }
      if (cb) cb(cache.training || []);
      redraw();
    });
  }
  function trainingCached() { return cache.training || []; }
  function trainingFor(programId) {
    var list = cache.training || [];
    for (var i = 0; i < list.length; i++) if (list[i] && String(list[i].program_id) === String(programId)) return list[i];
    return null;
  }

  /* ---------------- الدعم ---------------- */
  function submitTicket(data, cb) {
    var me = who();
    api("rpc/submit_support_ticket", { method: "POST", body: {
      p_ref: me.ref || String((data && data.phone) || ""),
      p_name: String((data && data.name) || me.name || ""),
      p_phone: String((data && data.phone) || me.phone || ""),
      p_category: String((data && data.category) || ""),
      p_subject: String((data && data.subject) || ""),
      p_body: String((data && data.body) || "")
    } }, function (r) {
      cache.tickets = null; cache.ticketsAt = 0;
      if (r.ok && r.data && r.data.ok) loadTickets(null, true);
      if (cb) cb(r);
    });
  }

  function loadTickets(cb, force) {
    var me = who();
    var key = me.ref || String(me.phone || "");
    if (!key) { cache.tickets = []; if (cb) cb([]); return; }
    if (!force && cache.tickets && (Date.now() - cache.ticketsAt) < TTL) { if (cb) cb(cache.tickets); return; }
    if (busy.tickets) { if (cb) cb(cache.tickets || []); return; }
    busy.tickets = true;
    api("rpc/my_support_tickets", { method: "POST", body: { p_ref: key } }, function (r) {
      busy.tickets = false;
      if (r.ok && r.data) { cache.tickets = r.data; cache.ticketsAt = Date.now(); }
      if (cb) cb(cache.tickets || []);
      redraw();
    });
  }
  function ticketsCached() { return cache.tickets || []; }

  /* ---------------- التبادل ---------------- */
  function submitOffer(data, cb) {
    var me = who();
    api("rpc/submit_exchange_offer", { method: "POST", body: {
      p_ref: me.ref,
      p_name: me.name,
      p_role_id: String((data && data.roleId) || ""),
      p_role_text: String((data && data.roleText) || ""),
      p_surplus: parseInt((data && data.surplus) || 0, 10) || 0,
      p_zone: String((data && data.zoneId) || ""),
      p_period: String((data && data.period) || ""),
      p_note: String((data && data.note) || "")
    } }, function (r) {
      cache.offers = null; cache.offersAt = 0; cache.pub = null; cache.pubAt = 0;
      if (r.ok && r.data && r.data.ok) { loadOffers(null, true); loadPublic(null, true); }
      if (cb) cb(r);
    });
  }

  function loadOffers(cb, force) {
    var me = who();
    if (!me.ref) { cache.offers = []; if (cb) cb([]); return; }
    if (!force && cache.offers && (Date.now() - cache.offersAt) < TTL) { if (cb) cb(cache.offers); return; }
    if (busy.offers) { if (cb) cb(cache.offers || []); return; }
    busy.offers = true;
    api("rpc/my_exchange_offers", { method: "POST", body: { p_ref: me.ref } }, function (r) {
      busy.offers = false;
      if (r.ok && r.data) { cache.offers = r.data; cache.offersAt = Date.now(); }
      if (cb) cb(cache.offers || []);
      redraw();
    });
  }
  function offersCached() { return cache.offers || []; }

  /* العروض الموافق عليها بس — دي اللي بتظهر في قايمة التبادل */
  function loadPublic(cb, force) {
    if (!force && cache.pub && (Date.now() - cache.pubAt) < TTL) { if (cb) cb(cache.pub); return; }
    if (busy.pub) { if (cb) cb(cache.pub || []); return; }
    busy.pub = true;
    api("rpc/public_exchange_offers", { method: "POST", body: {} }, function (r) {
      busy.pub = false;
      if (r.ok && r.data) { cache.pub = r.data; cache.pubAt = Date.now(); }
      if (cb) cb(cache.pub || []);
      redraw();
    });
  }
  function publicCached() { return cache.pub || []; }

  function boot() {
    loadTraining();
    loadTickets();
    loadOffers();
    loadPublic();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 900); });
  else setTimeout(boot, 900);

  window.FA.requests = {
    who: who,
    submitTraining: submitTraining, loadTraining: loadTraining, trainingCached: trainingCached, trainingFor: trainingFor,
    submitTicket: submitTicket, loadTickets: loadTickets, ticketsCached: ticketsCached,
    submitOffer: submitOffer, loadOffers: loadOffers, offersCached: offersCached,
    loadPublic: loadPublic, publicCached: publicCached
  };
})();
