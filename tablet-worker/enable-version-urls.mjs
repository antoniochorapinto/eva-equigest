// Enables version URLs on the existing Worker; never deploys production traffic.
// Existing live workers.dev routing is read and preserved.
const account = process.env.CLOUDFLARE_ACCOUNT_ID || "2782838dabebf71dfa911dfd44907dc9";
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) throw new Error("Cloudflare build authentication unavailable");
const base = "https://api.cloudflare.com/client/v4/accounts/" + account + "/workers/scripts/eva-gemini-teste/subdomain";
async function api(method, body) {
  const response = await fetch(base, {
    method, headers: {Authorization: "Bearer " + token, "Content-Type": "application/json"},
    ...(body ? {body: JSON.stringify(body)} : {})
  });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error("Version URL configuration failed (HTTP " + response.status + "; codes " + (data.errors || []).map(e => e.code).join(",") + ")");
  return data.result;
}
const before = await api("GET");
if (typeof before.enabled !== "boolean") throw new Error("Cannot preserve existing workers.dev routing");
if (!before.previews_enabled) await api("POST", {enabled: before.enabled, previews_enabled: true});
const after = await api("GET");
if (!after.previews_enabled || after.enabled !== before.enabled) throw new Error("Version URL configuration verification failed");
console.log("Version URLs enabled; live routing preserved.");
