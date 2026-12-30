// Run from frontend root after vite build with VITE_API_URL=/api. Network requests are intercepted.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
const b=await chromium.launch();
const base='http://127.0.0.1:5199';
const plan={code:'shop',name:'Shop',pricePaise:59900,months:1,employees:10,devices:2};
const response={findings:['Suspicious request'],advice:'Confirm independently',scope:'Text',decision:'VERIFY'};
try{
  for(const width of [1366,390]){
    const p=await b.newPage({viewport:{width,height:800}});
    const errors=[],writes=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    const data={examples:[{engine:1,name:'Scam Guard',input:{text:'Synthetic example'}}],plans:[plan],products:[],enabled:[1],subscriptions:[],seats:[],devices:[],incidents:[],owner:true,myStatus:'invited',subscription:{active:true,plan,expiresAt:'2099-05-01T00:00:00Z'},notice:''};
    await p.route('**/*',async r=>{
      const request=r.request(),u=new URL(request.url());
      if(u.origin!==base)return r.abort();
      if(u.pathname.startsWith('/api/')){
        if(request.method()!=='GET')writes.push(u.pathname);
        if(u.pathname.endsWith('/accept')){assert.equal(request.postDataJSON().consent,true);data.myStatus='accepted'}
        if(u.pathname.endsWith('/devices'))data.devices.push({id:'device',...request.postDataJSON()});
        if(u.pathname.endsWith('/demo'))assert.deepEqual(request.postDataJSON(),{engine:1});
        return r.fulfill({json:/\/(demo|analyze)$/.test(u.pathname)?response:u.pathname.includes('cybershield')?data:{}});
      }
      const file=resolve('dist','.'+(u.pathname.startsWith('/assets/')?u.pathname:'/index.html'));
      if(!file.startsWith(resolve('dist')+sep))return r.abort();
      return r.fulfill({path:file});
    });
    await p.addInitScript(()=>{
      for(const key of ['agency','admin']){
        sessionStorage.setItem('workessy_token_'+key,'local-fixture');
        sessionStorage.setItem('workessy_user_'+key,JSON.stringify({id:'1',role:key==='agency'?'agency_admin':'super_admin',fullName:'Example',agencyId:'example',email:'demo@example.invalid',isVerified:true}));
      }
    });
    const check=async label=>{
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1),false,'Overflow '+label);
    };
    const click=name=>p.getByRole('button',{name,exact:true}).click();
    const nav=name=>p.getByRole('link',{name,exact:true}).first().click();
    await p.goto(base+'/agency/addons');
    await p.getByText('Employee seats assigned',{exact:true}).count();
    await p.getByText('Paid subscription · In development').waitFor();
    await check('catalog');
    await p.locator('a[href="/agency/addons/cybershield"]').first().click();
    await nav('Demo');await click('Run simulation');await p.getByText('Suspicious request').waitFor();await check('demo');
    await nav('Devices');
    await click('Accept invitation');assert(!writes.some(s=>s.endsWith('/accept')));
    await p.getByLabel(/I accept/).check();await click('Accept invitation');
    await p.getByLabel('Device label').fill('Example');await p.getByLabel(/I consent/).check();await click('Enrol device');
    await p.getByText(/Example · mobile/).first().waitFor();await check('devices');
    await nav('Checks');await p.getByLabel('Your device').selectOption('device');
    await p.locator('textarea[name="text"]').fill('synthetic fixture');await click('Send for review');
    await p.getByText('Suspicious request').waitFor();await check('checks');
    for(const name of ['Employees','Incidents','Policies','Reports','Subscription']){
      await nav(name);await check(name);
    }
    await p.goto(base+'/admin/cybershield');await click('+ Add paid plan');await check('admin');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,writes);
    await p.close();
  }
}finally{await b.close()}
