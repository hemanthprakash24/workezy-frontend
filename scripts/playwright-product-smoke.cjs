// Repeatable Playwright smoke: local built UI + synthetic data, no production mutation.
// Run npm run build, then node scripts/playwright-product-smoke.cjs.
// Optionally set PLAYWRIGHT_MODULE to your installed Playwright package path,
// PLAYWRIGHT_CHANNEL to a browser channel (default msedge).
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '../dist');
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server = http.createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost');
  if(url.pathname.startsWith('/api/')) {res.writeHead(200,{'Content-Type':'application/json'}); res.end(JSON.stringify({success:true})); return;}
  let file = path.resolve(root,'.'+url.pathname);
  if(file!==root && !file.startsWith(root+path.sep)) {res.writeHead(404);res.end();return;}
  if(url.pathname==='/') file=path.join(root,'index.html');
  else if(!fs.existsSync(file)||!fs.statSync(file).isFile()) file=fs.existsSync(file+'.html')?file+'.html':path.join(root,'spa.html');
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
});
async function run(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try {
    browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||'msedge',headless:true});
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const page=await context.newPage(), errors=[], queries=[];
    page.on('pageerror',e=>errors.push(e.message));
    const job={id:'synthetic-job',_id:'synthetic-job',title:'QA Desktop Support Engineer',companyName:'Synthetic Employer',description:'Support desktop systems and troubleshoot networks.',domain:'IT',location:'Bengaluru',openToRemote:false,employmentType:'full_time',minExperienceYears:0,maxExperienceYears:2,minSalaryLPA:3,maxSalaryLPA:4,openingsCount:1,postedAt:new Date().toISOString(),postingType:'requirement',skills:[{skillName:'Desktop Support',matchRule:'mandatory'}]};
    await page.route('**/*',async route=>{
      const u=new URL(route.request().url());
      if(u.pathname.includes('/api/')){
        let payload={success:true};
        if(u.pathname.endsWith('/jobs/public')){queries.push(u.searchParams.get('search'));payload={success:true,jobs:[job],total:1}}
        else if(u.pathname.endsWith('/jobs/public/synthetic-job'))payload={success:true,job};
        else if(u.pathname.includes('public-readiness'))payload={products:{}};
        else if(u.pathname.includes('public-catalog'))payload={products:[]};
        await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(payload)});return;
      }
      if(u.origin!==origin) return route.abort();
      await route.continue();
    });
    await page.goto(origin+'/app');
    const cardNav=page.locator('nav[aria-label="Workezzy app products"]');await cardNav.waitFor();
    const cards=cardNav.locator('a');assert.equal(await cards.count(),3);assert.equal(await page.locator('footer').count(),0);
    assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
    console.log('PASS app has three cards, no corporate footer, noindex');
    await cards.filter({hasText:'Cyber THaD'}).click();await page.waitForURL('**/cybershield');await page.goBack();await cardNav.waitFor();
    await cards.filter({hasText:'AI Boardroom'}).click();await page.waitForURL('**/ai-chiefs');await page.getByText('Actionable Daily Sales Goals',{exact:true}).waitFor();
    console.log('PASS independent Cyber THaD and AI Boardroom flows and sales highlights');
    await page.goBack();await cardNav.waitFor();await cards.filter({hasText:'Hiring'}).click();await page.waitForURL('**/hiring');
    await page.getByRole('heading',{name:'Candidate',exact:true}).waitFor();await page.getByRole('heading',{name:'HireSmart (Recruiter)',exact:true}).waitFor();
    await page.getByRole('link',{name:'Candidate',exact:true}).click();await page.waitForURL('**/jobs');await page.getByText(job.title,{exact:true}).first().waitFor();
    await page.getByPlaceholder('Job title, skill (e.g. Sales, QuickBooks, React)...').fill('Desktop Support');
    await page.getByRole('button',{name:'Find Jobs'}).click();
    await page.getByText(job.title,{exact:true}).first().waitFor();
    await page.getByRole('button',{name:/Apply for this Role|Apply Now/}).first().click();await page.waitForURL('**/candidate/login?redirect=**');
    assert.ok(queries.includes('Desktop Support'),'Search API should be called with the typed term');
    console.log('PASS candidate fixture job search, details, and sign-in redirect');
    await page.goto(origin+'/hiring');await page.getByRole('link',{name:'HireSmart (Recruiter)',exact:true}).click();await page.waitForURL('**/agency/login');
    await page.goto(origin+'/agency/my-work');await page.waitForURL(/\/ai-chiefs\/login|\/hiresmart\/login|\/agency\/login/);
    console.log('PASS recruiter entry and protected employee work access');
    await page.setViewportSize({width:1280,height:900});await page.goto(origin+'/');
    await page.locator('section#products a[href="/hiring"]').waitFor();assert.equal(await page.locator('section#products a[href="/hiring"]').count(),1);
    assert.match(await page.locator('body').innerText(),/Technology that makes life and business simpler/);
    assert.equal(errors.length,0,errors.join('; '));
    console.log('PASS desktop corporate site preserved; zero page errors');
    await context.close();
  }finally{
    if(browser)await browser.close();
    server.closeAllConnections?.(); server.close();
  }
}
run().catch(e=>{console.error(e);server.closeAllConnections?.();server.close();process.exitCode=1;});
