import { cyberDisplay } from '../../data/cyberBrand';
import {useEffect,useState} from 'react';
import {Link,NavLink,useLocation} from 'react-router-dom';
import {ArrowLeft,Blocks,ShieldCheck,ArrowUpRight} from 'lucide-react';
import {HireSmartSidebar} from '../../components/HireSmartSidebar';
import {Companion} from '../../../clients/Companion';
import {useAuthStore} from '../../store/authStore';
import {shield,price,message,canCheck,engineNames,Dashboard,Example,Result} from '../../api/cyberShield';

const base='/agency/addons/cybershield';
const card='min-w-0 rounded-2xl border bg-white p-5 space-y-3 shadow-sm break-words';
const btn='inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-indigo-700 text-white rounded-xl disabled:opacity-50';
const field='w-full rounded-xl border bg-white px-3 py-2.5 text-base';
const title='text-lg font-bold text-slate-950';
const links=['Overview','Devices','Employees','Incidents','Policies','Reports','Subscription','Demo','Checks'];
const choices:Record<string,string[]>={
  wifi:['open','wep','wpa','wpa2','wpa3'],
  action:['payment','supplier-change','refund','login','password-reset','export','share','install','policy','tool','agent-payment']
};

export function Catalog({data}:{data?:Dashboard}){
  const items=[
    ['AI CEO','For agency owners','Review revenue targets, team check-ins and hiring progress.','Existing product · Access checked in AI CEO','/agency/ai-ceo'],
    ['Cyber THaD','For companies and employees','Review scam signals, manage employee enrolment and check security settings.',data?.subscription?.active?'Paid subscription · In development':'In development',base],
    ['AI Chief Sales Officer','For sales teams','Planned support for sales pipelines and lead reviews.','Coming soon'],
    ['AI Finance Officer','For finance teams','Planned support for budgeting and financial reviews.','Coming soon'],
    ['AI Operations Officer','For operations teams','Planned support for operational planning and delivery.','Coming soon'],
    ...(data?.products||[]).map(p=>[cyberDisplay(p.name),'For Workezzy customers',cyberDisplay(p.description),'Coming soon'])
  ];
  return <>
    <h1 className="flex gap-3 items-center text-2xl font-bold"><Blocks/> Add-ons</h1>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(([name,target,desc,status,url],i)=><article key={i} className={card}>
        <p className="text-xs text-indigo-700 font-semibold">{status}</p>
        <h2 className={title}>{name}</h2><p>{desc}</p>
        <details><summary className="cursor-pointer font-semibold">View details</summary>
          <p className="mt-2">{target}</p>
          {url===base?<>
            <p>{data?data.subscription?.active?'Subscription active':data.subscription?'Subscription inactive':'No subscription':'Subscription unknown'}</p>
            {data?.plans.map(p=><p key={p.code}>{p.name} · {price(p)}</p>)}
          </>:<p>{url?'Pricing and access are managed in the existing workspace.':'No subscription available.'}</p>}
        </details>
        {url&&<Link className={btn} to={url}>{url===base&&!data?.subscription?.active?'Explore Cyber THaD':'Open workspace'} <ArrowUpRight size={16}/></Link>}
      </article>)}
    </div>
  </>
}

function Check({example,demo,data,updated}:{example:Example;demo:boolean;data:Dashboard;updated:()=>void}){
  const [result,set]=useState<Result>(),[busy,wait]=useState(false),[error,fail]=useState('');
  const allowed=demo||canCheck(data,example.engine);
  if(!allowed)return <p>This check requires an enabled service, active subscription, accepted invitation and an enrolled device.</p>;
  return <form className="space-y-3" onSubmit={async e=>{
    e.preventDefault();
    const form=e.currentTarget,values=new FormData(form);
    wait(true);fail('');set(undefined);
    try{
      if(demo)set(await shield.demo(example.engine));
      else{
        const input=Object.fromEntries(Object.entries(example.input).map(([key,v])=>{
          const value=String(values.get(key));
          return [key,typeof v==='number'?Number(value):typeof v==='boolean'?value==='yes':Array.isArray(v)?JSON.parse(value):value];
        }));
        set(await shield.analyze(example.engine,String(values.get('device')),input));
        form.reset();updated();
      }
    }catch(err){fail(err instanceof SyntaxError?'Check the format of the incidents array.':message(err))}
    finally{wait(false)}
  }}>
    {demo?<><p>Synthetic example only. This does not activate protection or access your devices.</p>
      <pre className="whitespace-pre-wrap break-all rounded-xl bg-slate-100 p-3">{JSON.stringify(example.input,null,2)}</pre></>:<>
      <label className="block">Your device<select className={field} name="device" required defaultValue=""><option value="">Choose a device</option>{data.devices.map(d=><option key={d.id} value={d.id}>{d.label}</option>)}</select></label>
      <p>Only the information you enter is checked. Remove names, passwords, account numbers and codes. Findings appear in your private history.</p>
      {Object.entries(example.input).map(([key,v])=><label className="block first-letter:uppercase" key={key}>{key.replace(/([A-Z])/g,' $1').toLowerCase()}
        {typeof v==='boolean'?<select required className={field} name={key} defaultValue=""><option value="">Choose</option><option value="yes">Yes</option><option value="no">No</option></select>:
        choices[key]?<select className={field} name={key} required defaultValue=""><option value="">Choose</option>{choices[key].map(value=><option key={value}>{value}</option>)}</select>:
        typeof v==='number'?<input className={field} name={key} type="number" min={key==='tlsDays'?-36500:0} step={['amount','expected'].includes(key)?'any':1} required/>:
        <textarea required maxLength={2000} className={field} name={key} placeholder={Array.isArray(v)?JSON.stringify(v):''}/>}</label>)}
    </>}
    <button className={btn} disabled={busy}>{demo?'Run simulation':'Send for review'}</button>
    {error&&<p role="alert">{error}</p>}
    {result&&<div role="status" className="rounded-xl bg-slate-50 p-4 space-y-2">
      <strong>{demo?'Simulation · ':''}{result.decision}{typeof result.riskScore==='number'?` · Risk ${result.riskScore}/100`:''}</strong><p>{result.scope}</p>
      {result.findings.map((f,i)=><p key={i}>{f}</p>)}<p>{result.advice}</p>
      {result.tamilAdvice&&<div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-amber-950 space-y-1">
        <p className="font-semibold">{result.tamilAdvice}</p>
        {typeof window!=='undefined'&&'speechSynthesis' in window&&<button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={()=>{
          const u=new SpeechSynthesisUtterance(result.tamilAdvice!);u.lang='ta-IN';window.speechSynthesis.speak(u);
        }}>தமிழ் எச்சரிக்கையைக் கேட்க (Listen)</button>}
      </div>}
    </div>}
  </form>
}

export default function AddOns(){
  const userId=useAuthStore(s=>s.user?.id);
  const path=useLocation().pathname.replace(/\/$/,'');
  const tab=path===base?'overview':path.slice(base.length+1);
  const [data,set]=useState<Dashboard>(),[error,fail]=useState(''),[refresh,reload]=useState(0);
  const [busy,wait]=useState(false),[engine,choose]=useState(1);
  const [lang,setLang]=useState<'en'|'ta'>('en');
  const [sosResult,setSosResult]=useState<{helpline:string;portal:string;checklist:string[]}|null>(null);
  const update=()=>reload(i=>i+1);
  useEffect(()=>{
    let live=true;
    fail('');
    shield.dashboard().then(d=>{if(live)set(d)}).catch(e=>{if(live){set(undefined);fail(message(e))}});
    return ()=>{live=false};
  },[refresh,path]);
  const sub=data?.subscription;
  useEffect(()=>{
    if(!sub?.active)return;
    const timer=setTimeout(update,Math.max(1000,Math.min(60000,Date.parse(sub.expiresAt)-Date.now()+100)));
    return ()=>clearTimeout(timer);
  },[sub]);
  async function run(action:()=>Promise<unknown>,form?:HTMLFormElement){
    wait(true);fail('');
    try{await action();form?.reset();update()}catch(e){fail(message(e))}finally{wait(false)}
  }
  const example=data?.examples.find(e=>e.engine===engine);
  const active=sub?.active&&Date.parse(sub.expiresAt)>Date.now();
  return <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50">
    <HireSmartSidebar/>
    <main className="mx-auto w-full max-w-6xl min-w-0 space-y-5 p-4 sm:p-7 text-sm text-slate-700">
      {error&&<div role="alert" className={card}>{error} <button className="text-indigo-700" onClick={update}>Refresh</button></div>}
      {!data&&!error&&<p role="status">Loading availability…</p>}
      {path==='/agency/addons'?<Catalog data={data}/>:<>
        <Link to="/agency/addons" className="flex items-center gap-2 text-indigo-700"><ArrowLeft size={16}/> All add-ons</Link>
        <header className="space-y-2 bg-slate-950 text-white p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold flex items-center gap-2"><ShieldCheck/> {lang==='ta'?'சைபர்ஷீல்ட் AI (Cyber THaD)':'Cyber THaD'}</h1>
            <p>{lang==='ta'?'மக்களைப் பாதுகாக்கவும் · பணத்தைப் பாதுகாக்கவும் · வணிகத்தைப் பாதுகாக்கவும்':'In development · On-demand checks only. Continuous protection is unavailable.'}</p>
            {data&&<p className="text-indigo-200">{active?'Paid subscription active':sub?'Subscription inactive':'No subscription'} {sub&&' · Term ends '+new Date(sub.expiresAt).toLocaleString()}</p>}
          </div>
          <button type="button" onClick={()=>setLang(l=>l==='en'?'ta':'en')} className="rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-white shrink-0">
            {lang==='en'?'தமிழ் (Tamil)':'English'}
          </button>
        </header>
        <nav className="flex flex-wrap gap-2" aria-label="Cyber THaD">{links.map((name,i)=><NavLink key={name} end to={base+(i?'/'+name.toLowerCase():'')} className={({isActive})=>'px-3 py-2 rounded-xl font-semibold '+(isActive?'bg-indigo-700 text-white':'bg-white border')}>{name}</NavLink>)}</nav>
        {data&&<>
          {data.notice&&<p role="status">{cyberDisplay(data.notice)}</p>}
          {tab==='overview'&&<>
            <div className="grid sm:grid-cols-2 gap-4">
              {[['My devices',data.devices.length,'devices'],['My incident records',data.incidents.length,'incidents'],...(data.owner?[[ 'Employee seats assigned',data.seats.length,'employees']]:[]),['Enabled checks',data.enabled.length,'checks']].map(([name,count,url])=><Link key={name} className={card} to={base+'/'+url}>{name}<strong className="block text-2xl">{count}</strong></Link>)}
            </div>
            <div className={card}><h2 className={title}>{data.myStatus==='invited'?'Your invitation is ready':'Explore a security check'}</h2>
              <Link className={btn} to={base+(data.myStatus==='invited'?'/devices':'/demo')}>{data.myStatus==='invited'?'Review invitation':'View synthetic demo'}</Link></div>
          </>}
          {tab==='devices'&&<section className={card}>
            <h2 className={title}>My devices</h2>
            <p>Enrolment records a device label and type. Your organization can see seat status and device counts. Personal findings remain private. No monitoring software is installed.</p>
            {active&&data.myStatus==='invited'&&<form onSubmit={e=>{e.preventDefault();run(shield.accept)}}>
              <label className="block mb-2"><input required type="checkbox"/> I accept my company-sponsored seat and the sharing described above.</label><button disabled={busy} className={btn}>Accept invitation</button></form>}
            {data.devices.map(d=><p key={d.id}>{d.label} · {d.kind} <button className="text-red-700" disabled={busy} onClick={()=>confirm('Remove this device from your enrolment?')&&run(()=>shield.remove('devices',d.id))}>Remove</button></p>)}
            {active&&data.myStatus==='accepted'?<form className="space-y-3" onSubmit={e=>{
              e.preventDefault();const f=e.currentTarget,values=new FormData(f);
              run(()=>shield.enrol(String(values.get('label')),String(values.get('kind'))),f)
            }}>
              <label className="block">Device label<input required maxLength={40} name="label" className={field}/></label>
              <label className="block">Device type<select className={field} name="kind"><option value="mobile">Mobile</option><option value="computer">Computer</option></select></label>
              <label className="block"><input required type="checkbox"/> I consent to registering this device.</label>
              <button className={btn} disabled={busy}>Enrol device</button>
            </form>:<p>Enrolment requires an active subscription and accepted invitation.</p>}
            {data.myStatus&&userId&&<button className="text-red-700" disabled={busy} onClick={()=>confirm('Release this seat and all enrolled devices?')&&run(()=>shield.remove('seats',userId))}>Release my seat</button>}
            {active&&data.myStatus==='accepted'&&data.devices.length>0&&<Companion key={data.devices.map(d=>d.id).join()}/>}
          </section>}
          {tab==='employees'&&<section className={card}><h2 className={title}>Employee licences</h2>
            {!data.owner?<p>Managed by your organization owner.</p>:<>
              {active&&<form className="space-y-2" onSubmit={e=>{e.preventDefault();const f=e.currentTarget;const email=String(new FormData(f).get('email'));run(()=>shield.invite(email),f)}}>
                <label>Team member email<input required type="email" name="email" className={field}/></label>
                <button disabled={busy} className={btn}>Invite member</button><p>Members can accept under Devices. Invite yourself to use a seat.</p>
              </form>}
              {data.seats.map(s=><div key={s.userId} className="border-t pt-2">User {s.userId} · {s.status} · {s.devices} devices <button disabled={busy} className="text-red-700" onClick={()=>confirm('Revoke this seat and its device access?')&&run(()=>shield.remove('seats',s.userId))}>Revoke seat</button></div>)}
            </>}
          </section>}
          {tab==='incidents'&&<section className={card}><h2 className={title}>My incident history</h2>
            {!data.incidents.length&&<p>No incident records returned.</p>}
            {data.incidents.map((item,i)=><div key={i} className="border-t pt-3"><strong>{engineNames[item.engine-1]}</strong> · {new Date(item.at).toLocaleString()}<p>{item.findings.join(' · ')}</p></div>)}
          </section>}
          {tab==='reports'&&<section className={card}><h2 className={title}>Personal findings by check</h2>
            <p>Counts cover the returned incident history only. They do not measure prevented threats.</p>
            {engineNames.map((name,i)=>{const rows=data.incidents.filter(r=>r.engine===i+1);return rows.length?<p key={name}>{name} · {rows.reduce((n,r)=>n+r.findings.length,0)} findings</p>:null})}
            {!data.incidents.length&&<p>No incident records returned.</p>}
          </section>}
          {tab==='policies'&&<section className={card}><h2 className={title}>Check availability</h2>
            <p>Super Admin controls which checks can be used with paid access. These policies do not change operating system settings.</p>
            {engineNames.map((name,i)=><p key={name}>{name} · {data.enabled.includes(i+1)?'Enabled for subscribers':'Disabled'}</p>)}
          </section>}
          {tab==='subscription'&&<section className={card}><h2 className={title}>Subscription</h2>
            {sub&&<p>{sub.plan.name} · {price(sub.plan)} · {sub.plan.employees} employees · Device limit {sub.plan.devices}</p>}
            <p>Commercial checkout and renewal are unavailable during development.</p>
            {data.plans.map(p=><p key={p.code}>{p.name} · {price(p)} · {p.employees} employees · Device limit {p.devices}</p>)}
          </section>}
          {(tab==='demo'||tab==='checks')&&<section className={card}>
            <h2 className={title}>{tab==='demo'?'Synthetic demo':'Private on-demand check'}</h2>
            <label className="block">Choose a check<select className={field} value={engine} onChange={e=>choose(Number(e.target.value))}>{data.examples.map(e=><option key={e.engine} value={e.engine}>{e.name}</option>)}</select></label>
            {example&&<Check key={tab+engine} example={example} demo={tab==='demo'} data={data} updated={update}/>}
          </section>}
        </>}
      </>}
      <details className={card}><summary className="cursor-pointer font-bold">{lang==='ta'?'அவசர உதவி தேவையா? (Emergency SOS 1930)':'Need emergency help in India? (One-Touch SOS 1930)'}</summary>
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap gap-3">
            <a className={btn} href="tel:1930">Call 1930</a>
            <a className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-indigo-700" href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer">National Cyber Crime Portal</a>
            {data&&<button type="button" className="rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white" onClick={()=>run(async()=>{const res=await shield.sos({incidentType:'digital_arrest',summary:'Emergency SOS assistance requested from Cyber THaD'});setSosResult(res);})}>
              {lang==='ta'?'அவசர உதவி பதிவு செய்':'Log Emergency SOS'}
            </button>}
          </div>
          {sosResult&&<div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-950 space-y-1">
            <strong>Helpline {sosResult.helpline} · {sosResult.portal}</strong>
            {sosResult.checklist.map((c,i)=><p key={i}>• {c}</p>)}
          </div>}
        </div>
      </details>
    </main>
  </div>
}
