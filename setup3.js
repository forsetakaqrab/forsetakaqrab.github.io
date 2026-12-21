var K = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";
var B = "https://eikqphzwirbdaxzdcnfh.supabase.co/rest/v1/";
function req(method, path, body, tok, prefer) {
  return fetch(B + path, {
    method: method,
    headers: { apikey: K, Authorization: "Bearer " + (tok || K), "Content-Type": "application/json", Prefer: prefer || "return=minimal" },
    body: body ? JSON.stringify(body) : undefined
  }).then(function (r) { return r.text().then(function (t) { return { s: r.status, t: t }; }); });
}
var ad = JSON.parse(localStorage.getItem("fa_admin_session_v1") || "{}");
var AT = ad.access_token;
var out = {};

/* نضّف محاولة الاختبار اللي فاتت */
await req("DELETE", "applications?worker_ref=eq.W-902", null, AT);
await req("DELETE", "placements?worker_ref=eq.W-902", null, AT);
await req("DELETE", "jobs?facility_ref=eq.REQ-TEST03", null, AT);

out.fac = await req("POST", "registrations", { kind: "factory", name: "ورشة اختبار المنصة", national_id: "29901011234569", phone: "01000000002", markaz: "sohag_city", ref: "REQ-TEST03", record: { status: "approved", nameAr: "ورشة اختبار المنصة" } });
out.work = await req("POST", "registrations", { kind: "worker", name: "موظف اختبار المنصة", national_id: "29901011234570", phone: "01000000003", markaz: "sohag_city", ref: "W-902", record: { status: "approved", nameAr: "موظف اختبار المنصة" } });

out.job = await req("POST", "jobs", { facility_ref: "REQ-TEST03", facility_name: "ورشة اختبار المنصة", facility_phone: "01000000002", role_text: "عامل تعبئة وتغليف", zone_id: "sohag_city", zone_text: "سوهاج (المدينة)", wage: 7500, salary_type: "monthly", workers_needed: 2, hours: "8 ساعات", description: "تعبئة وتغليف.", status: "pending" });
var mine = await req("GET", "jobs?select=id&facility_ref=eq.REQ-TEST03", null, AT);
var jobId = JSON.parse(mine.t)[0].id;
out.pub = await req("PATCH", "jobs?id=eq." + jobId, { status: "published" }, AT);
out.apply = await req("POST", "rpc/apply_to_job", { p_job: jobId, p_worker_ref: "W-902", p_worker_name: "موظف اختبار المنصة", p_worker_phone: "01000000003" });
var appId = JSON.parse(out.apply.t).id;
out.appId = appId;
out.accept = await req("POST", "rpc/decide_application", { p_id: appId, p_status: "accepted" }, AT);

var rows = await req("GET", "applications?select=*&id=eq." + appId, null, AT);
out.appRow = JSON.parse(rows.t)[0];

var S = window.FA.store, st = S.getState();
st.workers = [{ id: "W-902", nameAr: "موظف اختبار المنصة", nameEn: "موظف اختبار المنصة", phone: "01000000003", nationalId: "29901011234570", zoneId: "sohag_city", govId: "sohag", roleId: "packaging", skillsAr: [], skillsEn: [], status: "approved", verified: true, experiences: [], prevFields: [], pipelineByReq: {}, qualityRating: null, reports: [] }];
st.activeWorkerId = "W-902";
st.placements = [];
st.applications = [];
st.jobPosts = [];
st.jobsTab = "work";
localStorage.setItem("forsatak_my_worker", JSON.stringify({ "W-902": "test" }));
S.save();
out.jobId = jobId;
return out;
