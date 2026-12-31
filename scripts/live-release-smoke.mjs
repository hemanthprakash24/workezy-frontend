/**
 * Public, non-mutating release smoke checks.
 * No credentials, private records, payment creation, or active vulnerability probes.
 * Run: node scripts/live-release-smoke.mjs
 * A passing smoke check is NOT a certification of paid fulfillment or endpoint protection.
 */
const site = process.env.WORKEZZY_SITE || 'https://www.workezzy.co.in';
const api = process.env.WORKEZZY_API || 'https://workezy-backend.onrender.com';
let failures = 0;
const results = [];
async function check(label, fn) {
  try { results.push({label, pass: true, detail: await fn()}); }
  catch (e) { failures++; results.push({label, pass:false, detail: String(e.message||e).slice(0,180)}); }
}
function requireThat(ok, message) { if(!ok) throw new Error(message); }
async function get(url, opts={}) { return fetch(url, {signal:AbortSignal.timeout(25000), ...opts}); }
for(const path of ['/', '/hiresmart','/ai-chiefs','/cybershield','/downloads','/packages','/about']){
  await check('Public '+path, async()=>{
    const r=await get(site+path);
    requireThat(r.ok,'HTTP '+r.status);
    const html=await r.text();
    requireThat(/<title>[^<]+<\/title>/i.test(html),'Missing title');
    requireThat(/rel="canonical"/i.test(html),'Missing canonical');
    requireThat(r.headers.get('strict-transport-security'),'Missing HSTS');
    requireThat(r.headers.get('x-content-type-options')==='nosniff','Missing nosniff');
    return r.status;
  });
}
for(const path of ['/hiresmart/login','/ai-chiefs/login','/cybershield/dashboard']){
  await check('Private '+path,async()=>{
    const r=await get(site+path);
    requireThat(r.ok,'HTTP '+r.status);
    const html=await r.text();
    requireThat(/<meta[^>]+name="robots"[^>]+content="noindex/i.test(html),'Missing noindex');
    return 'noindex';
  });
}
await check('Sitemap',async()=>{
  const r=await get(site+'/sitemap.xml');
  requireThat(r.ok,'HTTP '+r.status);
  const xml=await r.text();
  const urls=xml.match(/<loc>/g)||[];
  requireThat(urls.length>0,'Empty sitemap');
  requireThat(!/<loc>[^<]+\/(?:agency|admin|candidate|cybershield\/dashboard|ai-chiefs\/login)(?:\/|<)/i.test(xml),'Private URL in sitemap');
  return urls.length+' URLs';
});
await check('Robots and AI-readable product information',async()=>{
  const [robots,llms]=await Promise.all([get(site+'/robots.txt'),get(site+'/llms.txt')]);
  requireThat(robots.ok&&llms.ok,'Missing robots or llms.txt');
  requireThat((await robots.text()).includes('/sitemap.xml'),'No sitemap declaration');
  requireThat((await llms.text()).includes('Workezzy'),'Missing brand');
  return 'available';
});
await check('Backend health',async()=>{
  const r=await get(api+'/api/health');requireThat(r.ok,'HTTP '+r.status);
  const d=await r.json();requireThat(d.status==='healthy'&&d.database==='connected','Backend degraded');
  return {status:d.status,revision:d.revision||'not exposed',redis:d.redis};
});
await check('Customer authentication required',async()=>{
  const [customer,products]=await Promise.all([get(api+'/api/cybershield/customer/dashboard'),get(api+'/api/packages/my-products')]);
  requireThat(customer.status===401&&products.status===401,'Unauthenticated access did not fail closed');
  return '401 on both';
});
await check('Cyber THaD public price catalog',async()=>{
  const r=await get(api+'/api/cybershield/public/catalog');requireThat(r.ok,'HTTP '+r.status);
  const d=await r.json();requireThat(d.paidOnly===true&&d.freeTrialsAvailable===false&&Array.isArray(d.plans),'Invalid public catalog');
  return {checkoutMode:d.checkoutMode,checkoutEnabled:d.checkoutEnabled,plans:d.plans.length,renewalType:d.renewalType};
});
await check('AI Boardroom public payment status',async()=>{
  const r=await get(api+'/api/payments/ai-chiefs/public-readiness');requireThat(r.ok,'HTTP '+r.status);
  const d=await r.json();requireThat(d.success===true&&d.products,'Invalid readiness status');
  return {checkoutMode:d.checkoutMode,products:d.products};
});
console.log(JSON.stringify({checkedAt:new Date().toISOString(),pass:results.length-failures,failures,results,note:'Read-only smoke evidence only; signing, actual paid fulfillment and native protection require separate verified gates.'},null,2));
process.exitCode=failures?1:0;
