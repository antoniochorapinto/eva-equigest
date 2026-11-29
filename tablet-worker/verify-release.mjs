const expected=process.argv[2];
if(!/^[a-f0-9-]{36}$/.test(expected||""))throw Error("Expected version missing");
const account=process.env.CLOUDFLARE_ACCOUNT_ID||"2782838dabebf71dfa911dfd44907dc9";
const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/eva-gemini-teste/deployments",{headers:{Authorization:"Bearer "+process.env.CLOUDFLARE_API_TOKEN}});
const d=await r.json();if(!r.ok||!d.success)throw Error("Cannot verify active release: HTTP "+r.status);
const current=d.result?.deployments?.[0];
if(!current?.versions?.some(v=>v.version_id===expected&&v.percentage===100))throw Error("Active deployment does not match approved version");
console.log("Verified production version "+expected+" at 100% traffic.");
