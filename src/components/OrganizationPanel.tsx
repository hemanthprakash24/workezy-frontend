import { useState,useEffect,FormEvent } from 'react';
import api from '../api/client';
import { Link } from 'react-router-dom';

type Member={userId:string;email:string;role:string;active:boolean;spend:boolean};
type Workspace={plan:string;nextPlan?:string;role:string;seats:number;enabled:boolean;permissions:string[];members:Member[];plans:Record<string,{seats:number;basePrice:number}>};
const field='min-w-0 rounded-lg border bg-white p-2';
const button='rounded-lg bg-indigo-700 px-3 py-2 text-white disabled:opacity-50';
const roles=['recruiter','manager','administrator','finance'];

export function AcceptInvitation(){
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function accept(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;
    setBusy(true);
    try{
      await api.post('/organization/accept',Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage('Invitation accepted. Sign in to continue.');
    }catch(e:any){setMessage(e.response?.data?.message||'Invitation unavailable. Check the code and seat availability.');}
    finally{setBusy(false);}
  }
  return <form onSubmit={accept} className="mx-auto my-16 grid max-w-md gap-4 rounded-xl border bg-white p-6">
    <h1 className="text-xl font-bold">Join a HireSmart team</h1>
    <input className={field} aria-label="Invitation code" name="token" required placeholder="Invitation code" autoComplete="off"/>
    <input className={field} aria-label="Full name" name="fullName" required placeholder="Full name"/>
    <input className={field} aria-label="New password" name="password" type="password" required minLength={12} placeholder="New password (12+ characters)" autoComplete="new-password"/>
    <button className={button} disabled={busy}>Join team</button>
    <p role="status">{message}</p>
    <Link to="/agency/login">Sign in</Link>
  </form>
}

export function OrganizationPanel(){
  const [workspace,setWorkspace]=useState<Workspace>();
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const load=async()=>setWorkspace((await api.get('/organization')).data);
  useEffect(()=>{load().catch(()=>setStatus('Team information unavailable.'));},[]);
  async function change(path:string,data:object){
    if(busy)return;
    setBusy(true);
    try{
      await api.request({method:path.startsWith('members/')?'patch':'post',url:'/organization/'+path,data});
      setStatus('Request accepted.');
      await load();
    }catch(e:any){setStatus(e.response?.data?.message||'Unable to confirm the change. Refresh to verify.');}
    finally{setBusy(false);}
  }
  if(!workspace)return <p role="status">{status||'Loading team…'}</p>
  const {plan,plans,seats,members,enabled,permissions,role}=workspace;
  return <section className="space-y-4 rounded-xl border bg-white p-5 text-sm">
    <h2 className="text-lg font-bold">Team membership · {plan} · {seats} seats</h2>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Object.entries(plans).map(([name,p])=>
      <div key={name} className="rounded-lg bg-slate-50 p-3">
        <strong className="capitalize">{name}</strong> · {p.seats} seats
        <p>₹{p.basePrice} + GST / 30 days</p><p>₹{p.basePrice} credits · 60 days</p>
        {enabled&&role==='owner'&&p.seats<seats&&<button disabled={busy} onClick={()=>change('downgrade',{plan:name})} className="text-indigo-700 underline">Select for next renewal</button>}
      </div>)}</div>
    <p>Membership sales are paused. {workspace.nextPlan && 'Next renewal plan — '+workspace.nextPlan}</p>
    <p role="status">{status}</p>
    {enabled&&permissions.includes('manage')&&<>
      <form className="flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();void change('invitations',Object.fromEntries(new FormData(e.currentTarget)));}}>
        <input type="email" name="email" aria-label="Invite email" required placeholder="Recruiter email" className={field}/>
        <select className={field} name="role" aria-label="Team role">{roles.map(r=><option key={r}>{r}</option>)}</select>
        <button disabled={busy||seats<=members.filter(m=>m.active).length} className={button}>Invite</button>
      </form>
      {members.map(m=><div className="flex flex-wrap items-center gap-2 border-t pt-2" key={m.userId}>
        <span className="break-all">{m.email} · {m.role}</span>
        {m.role!=='owner'&&<>
          <button className={button} disabled={busy} onClick={()=>change('members/'+m.userId,{active:!m.active})}>{m.active?'Suspend':'Activate'}</button>
          {role==='owner'&&<>
            <button disabled={busy} className={field} onClick={()=>change('members/'+m.userId,{spend:!m.spend})}>{m.spend?'Remove spending':'Allow spending'}</button>
            <button disabled={busy||!m.active} className={field} onClick={()=>{if(confirm('Offer ownership to '+m.email+'?'))void change('transfer',{userId:m.userId});}}>Offer ownership</button>
          </>}
        </>}
      </div>)}
    </>}
    {enabled&&role!=='owner'&&<button className={field} disabled={busy} onClick={()=>{if(confirm('Accept a pending ownership transfer?'))void change('transfer/confirm',{});}}>Accept ownership transfer</button>}
  </section>
}
