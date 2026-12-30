import {useState,useEffect} from 'react';
import {Link} from 'react-router-dom';
import api from '../../api/client';
import {AdminState,engineNames,message,shield} from '../../api/cyberShield';

const section='rounded-2xl bg-white p-5 space-y-4 shadow-sm border';
const field='block mt-1 border rounded-lg p-2.5 text-base w-full';
const btn='font-bold text-indigo-700';
const monthlyLabels={personal_monthly:'Personal',family_monthly:'Family',shop_msme_monthly:'Shop / MSME',business_monthly:'Business & manufacturing'} as const;
type MonthlyCode=keyof typeof monthlyLabels;
type MonthlyPrices=Record<MonthlyCode,number|null>;
type UpdateCentreState={
  nativeWindowsApproved:boolean;
  nativeWindowsUrl:string;
  nativeAndroidApproved:boolean;
  nativeAndroidUrl:string;
  browserEdgeApproved:boolean;
  browserEdgeUrl:string;
  browserFirefoxApproved:boolean;
  browserFirefoxUrl:string;
  browserChromeApproved:boolean;
  browserChromeUrl:string;
  releaseNotes:string;
};
const DEFAULT_UPDATE_CENTRE:UpdateCentreState={
  nativeWindowsApproved:false,
  nativeWindowsUrl:'',
  nativeAndroidApproved:false,
  nativeAndroidUrl:'',
  browserEdgeApproved:false,
  browserEdgeUrl:'',
  browserFirefoxApproved:false,
  browserFirefoxUrl:'',
  browserChromeApproved:false,
  browserChromeUrl:'',
  releaseNotes:'',
};

export default function CyberShieldAdmin(){
  const [d,set]=useState<AdminState>(),[busy,wait]=useState(false),[notice,tell]=useState('');
  const [customerMonthly,setCustomerMonthly]=useState<MonthlyPrices|null>(null);
  const [updateCentre,setUpdateCentre]=useState<UpdateCentreState>(DEFAULT_UPDATE_CENTRE);
  useEffect(()=>{
    let active=true;
    api.get<{monthlyPrices:MonthlyPrices}>('/cybershield/admin/customer-pricing').then(r=>{if(active)setCustomerMonthly(r.data.monthlyPrices);}).catch(e=>{if(active)tell(message(e));});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    let active=true;
    api.get<{releaseConfig?:Partial<UpdateCentreState>}&Partial<UpdateCentreState>>('/cybershield/admin/release-config').then(r=>{
      const cfg=r.data?.releaseConfig??r.data;
      if(active&&cfg)setUpdateCentre({...DEFAULT_UPDATE_CENTRE,...cfg});
    }).catch(()=>{});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    let active=true;
    shield.config().then(data=>{if(active)set(data)}).catch(e=>{if(active)tell(message(e))});
    return ()=>{active=false};
  },[]);
  async function run(action:()=>Promise<unknown>,text:string){
    wait(true);tell('');
    try{await action();tell(text)}catch(e){tell(message(e))}
    finally{wait(false)}
  }
  return <main className="mx-auto max-w-5xl p-4 space-y-5 text-sm text-slate-800">
    <Link className={btn} to="/admin">← Super Admin</Link>
    <h1 className="text-2xl font-bold">Cyber THaD management</h1>
    <p>Publishing changes updates the catalog and enabled checks. Existing paid terms keep their purchased limits. Checkout is closed.</p>
    <form className={section} onSubmit={e=>{
      e.preventDefault();
      if(!customerMonthly)return;
      if(confirm('Save standalone customer monthly prices? This does not enable payments.')){
        run(async()=>{const result=await api.put<{monthlyPrices:MonthlyPrices}>('/cybershield/admin/customer-pricing',customerMonthly);setCustomerMonthly(result.data.monthlyPrices);},'Customer monthly prices saved.');
      }
    }}>
      <h2 className="font-bold text-lg">Standalone customer monthly prices</h2>
      <p className="text-slate-600">Prices exclude GST. Enter INR per one-month term; leave blank for an unavailable monthly plan. Existing annual prices and already purchased terms are unchanged. Renewal is manual; saving prices does not enable live checkout.</p>
      {customerMonthly?<fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(monthlyLabels) as MonthlyCode[]).map(code=><label key={code}>{monthlyLabels[code]} (INR/month)
          <input className={field} type="number" min="1" max="10000000" step="0.01" placeholder="Not configured" value={customerMonthly[code]===null?'':customerMonthly[code]!/100}
            onChange={e=>{const value=e.target.value;setCustomerMonthly({...customerMonthly,[code]:value===''?null:Math.round(Number(value)*100)});}}/>
        </label>)}
        <button type="submit" className="rounded-xl px-4 py-3 text-white bg-indigo-700 font-bold sm:col-span-2">Save monthly prices</button>
      </fieldset>:<p>Loading standalone customer pricing.</p>}
    </form>
    <section className={section}><h2 className="font-bold text-lg">Hybrid Update Centre</h2>
      <p className="text-slate-600">Control public release approval for native Windows/Android apps and Browser Guard extensions.</p>
      <form className="space-y-3" onSubmit={e=>{
        e.preventDefault();
        run(async()=>{
          const res=await api.put<{releaseConfig?:Partial<UpdateCentreState>}&Partial<UpdateCentreState>>('/cybershield/admin/release-config',updateCentre);
          const cfg=res.data?.releaseConfig??res.data;
          if(cfg)setUpdateCentre({...DEFAULT_UPDATE_CENTRE,...cfg});
        },'Hybrid Update Centre settings saved.');
      }}>
        <fieldset disabled={busy} className="space-y-3">
          {([
            ['nativeWindowsApproved','nativeWindowsUrl','Approve Native Windows App','Windows Store / Verified Download URL'],
            ['nativeAndroidApproved','nativeAndroidUrl','Approve Native Android App','Google Play / Verified APK URL'],
            ['browserEdgeApproved','browserEdgeUrl','Approve Microsoft Edge Extension','Edge Add-ons Store URL'],
            ['browserFirefoxApproved','browserFirefoxUrl','Approve Mozilla Firefox Extension','Firefox Add-ons URL'],
            ['browserChromeApproved','browserChromeUrl','Approve Google Chrome Extension','Chrome Web Store URL'],
          ] as const).map(([flagKey,urlKey,flagLabel,urlLabel])=><div key={flagKey} className="grid gap-2 sm:grid-cols-2 items-center border-t pt-3">
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={updateCentre[flagKey]} onChange={e=>setUpdateCentre({...updateCentre,[flagKey]:e.target.checked})}/>
              <span>{flagLabel}</span>
            </label>
            <label className="block text-xs text-slate-600">{urlLabel}
              <input type="url" className={field} placeholder="https://..." value={updateCentre[urlKey]} onChange={e=>setUpdateCentre({...updateCentre,[urlKey]:e.target.value})}/>
            </label>
          </div>)}
          <label className="block">Release notes
            <textarea rows={3} className={field} value={updateCentre.releaseNotes} onChange={e=>setUpdateCentre({...updateCentre,releaseNotes:e.target.value})}/>
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="rounded-xl px-4 py-3 text-white bg-indigo-700 font-bold">Save Update Centre</button>
            <button type="button" className="rounded-xl px-4 py-3 text-indigo-900 bg-indigo-100 font-bold" onClick={()=>{
              run(()=>api.post('/cybershield/admin/release-config/notify-upgrade',{}),'Eligible customers notified of native upgrade.');
            }}>Notify Eligible Customers of Native Upgrade</button>
          </div>
        </fieldset>
      </form>
    </section>
    {d?<><form onSubmit={e=>{
      e.preventDefault();
      if(confirm('Publish the catalog and enabled checks to all organizations?'))run(()=>shield.save(d),'Configuration published.');
    }}>
      <fieldset disabled={busy} className="space-y-5 min-w-0">
        <section className={section}><h2 className="font-bold text-lg">Company workspace paid plans</h2>
          {d.plans.map((plan,i)=><div key={i} className="grid gap-3 sm:grid-cols-3 border-t pt-3">
            {([['name','Plan name'],['code','Unique code'],['pricePaise','Price in paise',Number.MAX_SAFE_INTEGER],['employees','Employee seats',10000],['devices','Devices per seat',50],['months','Renewal period (months)',120]] as const).map(([key,label,max])=>
              <label key={key}>{label}<input required pattern={key==='code'?'[a-z][a-z0-9_\\-]{1,39}':undefined} maxLength={80} className={field} type={max?'number':'text'} min={1} max={max} value={plan[key]||''} onChange={e=>set({...d,plans:d.plans.map((p,j)=>j===i?{...p,[key]:max?Number(e.target.value):e.target.value}:p)})}/></label>)}
            <button type="button" className="text-left text-red-700" onClick={()=>set({...d,plans:d.plans.filter((_,j)=>j!==i)})}>Remove plan</button>
          </div>)}
          <button className={btn} type="button" disabled={d.plans.length>=100} onClick={()=>set({...d,plans:[...d.plans,{code:'',name:'',pricePaise:0,employees:1,devices:1,months:1}]})}>+ Add paid plan</button>
        </section>
        <section className={section}><h2 className="font-bold text-lg">Upcoming add-ons</h2>
          {d.products.map((p,i)=><div key={i} className="space-y-2">
            {(['name','description'] as const).map(k=><label key={k} className="block capitalize">{k}
              <input value={p[k]} required maxLength={k==='name'?80:400} className={field} onChange={e=>set({...d,products:d.products.map((v,j)=>i===j?{...v,[k]:e.target.value}:v)})}/></label>)}
            <button type="button" className="text-red-700" onClick={()=>set({...d,products:d.products.filter((_,j)=>j!==i)})}>Remove listing</button>
          </div>)}
          <button className={btn} type="button" disabled={d.products.length>=50} onClick={()=>set({...d,products:[...d.products,{name:'',description:''}]})}>+ Add upcoming product</button>
        </section>
        <section className={section}><h2 className="font-bold text-lg">On-demand checks for paid subscribers</h2>
          <div className="grid sm:grid-cols-2 gap-3">{engineNames.map((name,i)=><label key={name}><input type="checkbox" checked={d.enabled.includes(i+1)} onChange={e=>set({...d,enabled:e.target.checked?[...d.enabled,i+1]:d.enabled.filter(v=>v!==i+1)})}/> {name}</label>)}</div>
        </section>
        <button className="rounded-xl px-4 py-3 text-white bg-indigo-700 font-bold">Publish configuration</button>
      </fieldset>
    </form>
    <section className={section}><h2 className="font-bold text-lg">Recent company terms</h2>
      {!d.subscriptions.length&&<p>No subscriptions returned.</p>}
      {d.subscriptions.map((s,i)=><div key={i} className="break-all">Agency {s.agencyId} · Ends {new Date(s.expiresAt).toLocaleString()} · {s.revoked?'Revoked':Date.parse(s.expiresAt)<=Date.now()?'Expired':
        <button disabled={busy} className="text-red-700" onClick={()=>{
          if(confirm('Revoke all unexpired Cyber THaD terms for '+s.agencyId+'?'))run(async()=>{
            await shield.revoke(s.agencyId);
            set({...d,subscriptions:d.subscriptions.map(v=>v.agencyId===s.agencyId&&Date.parse(v.expiresAt)>Date.now()?{...v,revoked:true}:v)});
          },'Revocation processed.');
        }}>Revoke agency access</button>}</div>)}
    </section></>:!notice&&<p>Loading…</p>}
    {notice&&<p role="status" className="sticky bottom-1 p-3 rounded-xl bg-slate-950 text-white">{notice}</p>}
  </main>
}
