var K = "sb_publishable_IB4C5-Z2x5xLEF-78-xMuA_ljZCEpew";
var B = "https://eikqphzwirbdaxzdcnfh.supabase.co/rest/v1/";
var ad = JSON.parse(localStorage.getItem("fa_admin_session_v1") || "{}");
var h = { apikey: K, Authorization: "Bearer " + ad.access_token, "Content-Type": "application/json" };
var r = await fetch(B + "rpc/platform_action", { method: "POST", headers: h, body: JSON.stringify({ p_report: "2dec5a52-28b9-409d-8ba5-4ecc9b593333", p_action: "replace" }) });
var txt = await r.text();
return { status: r.status, body: txt };
