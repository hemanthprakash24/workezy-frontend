import {CompanyReview,WorkLog} from './CompanyReview';
import {useEffect,useState} from 'react';
import api from '../api/client';

export function DailyCheckin(){
  const [data,update]=useState<any>({});
  const {goal,employee,members,report,work,history=[],team=[]}=data;
  const [status,notice]=useState('');
  const [selected,choose]=useState('');
  const prior=history.slice(1).filter((d:any)=>d.state!=='closed');
  const set=(goal:any)=>update({...data,goal});
  const [error,fail]=useState(false);
  const url='/ai-ceo/my-checkin';
  useEffect(()=>{
    const refresh=()=>api.get(url).then(r=>update(r.data)).catch(()=>update({}));
    void refresh();const timer=setInterval(refresh,300000);return ()=>clearInterval(timer);
  },[]);
  if(employee||members?.length){
    const submit=async(e:React.FormEvent<HTMLFormElement>)=>{
      e.preventDefault();
      const payload:any=Object.fromEntries(new FormData(e.currentTarget));
      for(const k of ['achievedCount','leadsBroughtCount','submissionsCount'])if(k in payload)payload[k]=Number(payload[k]);
      try{update((await api.post(url,payload)).data);notice("Saved");fail(false)}catch{fail(true)}
    };
    return <details className="rounded-xl bg-indigo-50 p-3 mb-3 text-xs break-words">
      <summary className="cursor-pointer font-semibold">Daily report · My work today ({work.length}) {prior.length? " · "+prior.length+" pending":""}</summary>
      {status&&<p role="status">{status}</p>}
      {prior.map((d:any)=><details key={d._id} className="my-2 border bg-amber-50 p-2"><summary className="cursor-pointer">{d.day} · {d.state}</summary>
        <WorkLog day={d}/>
        <form onSubmit={submit} className="space-y-2">
          <input type="hidden" name="day" value={d.day}/>
          <input type="hidden" name="action" value={d.report?'reply':'report'}/>
          {d.report?<textarea className="w-full" name="message" required placeholder="What blocked you?"/>:<>
            <textarea className="w-full" name="completedSummary" placeholder="Previous day summary" required/>
            <label>{d.metric} completed<input className="w-full" type="number" name="achievedCount" min="0" required/></label>
            <label>Leads<input className="w-full" type="number" name="leadsBroughtCount" min="0" defaultValue="0"/></label>
            <label>Submissions<input className="w-full" type="number" name="submissionsCount" min="0" defaultValue="0"/></label>
          </>}
          <button className="font-bold text-indigo-700">Save for {d.day}</button>
        </form>
      </details>)}
      {!!members.length&&<CompanyReview data={{employees:members,history:team}}/>}
      {!!members.length&&<form className="space-y-2 py-3" onSubmit={submit}>
        <input type="hidden" name="action" value="assign"/>
        <select name="employeeId" aria-label="Assign to" className="w-full">{members.map((m:any)=><option key={m._id} value={m._id}>{m.fullName}</option>)}</select>
        <select className="w-full" name="requirementId" aria-label="Requirement" value={selected} onChange={e=>choose(e.target.value)}><option value="">General task</option>{data.requirements.map((j:any)=><option key={j._id} value={j._id}>{j.title}</option>)}</select>
        <input key={selected} defaultValue={data.requirements.find((j:any)=>j._id===selected)?.title||''} className="w-full p-1" name="title" required placeholder="Today's assignment"/>
        <button className="font-bold text-indigo-700" aria-expanded="true">Assign task</button>
      </form>}
      {employee&&<>
        <p>{employee.roleTitle} · {employee.responsibilities}</p>
        {history[0]?.reminder&&!report&&<p className="bg-amber-50 p-2">{history[0].reminder}</p>}
        {work.map((w:any)=><form key={w._id} onSubmit={submit} className="my-2 rounded bg-white p-2">
          <p>{w.managerName} · {w.assignmentTitle} · {w.status}</p>
          <input type="hidden" name="action" value="track"/><input type="hidden" name="taskId" value={w._id}/>
          <select aria-label="Work status" name="kind" className="border rounded p-1 w-full">{['start','pause','update','finish'].map(k=><option key={k}>{k}</option>)}</select>
          <textarea className="w-full border" placeholder="Progress or reason for switch" name="note"/>
          <button className="text-indigo-700">Log change</button>
        </form>)}
        <form key={history[0]?.day} className="space-y-2 py-2" onSubmit={submit}>
          <input type="hidden" name="action" value="report"/>
          <label>Daily summary<textarea name="completedSummary" className="w-full" required defaultValue={report?.completedSummary}/></label>
          {Object.entries({achievedCount:employee.dailyTargetMetric+' / '+employee.dailyTargetCount,leadsBroughtCount:'Leads brought',submissionsCount:'CV submissions'}).map(([name,label])=><label className="block" key={name}>{label}<input className="block w-full p-1" name={name} type="number" required min="0" defaultValue={report?.[name]??0}/></label>)}
          <button className="font-bold text-indigo-700" aria-expanded="true">Save daily report</button>
        </form>
        {report&&<form onSubmit={submit}><p role="status">{report.ceoMessage}</p><p>{report.evidence}</p><p className="font-semibold">{report.tip}</p>
          <input type="hidden" name="action" value="reply"/>
          <textarea className="w-full" name="message" placeholder="Reply to director" required defaultValue={report.employeeReply}/>
          <button aria-expanded="true" className="text-indigo-700">Save reply</button>
        </form>}
      </>}
      {error&&<p role="alert">Could not save update.</p>}
    </details>
  }
  if(!goal) return null;
  return <details className="rounded-xl bg-indigo-50 p-3 mb-3 text-xs">
    <summary className="cursor-pointer font-semibold">Today · {goal.actual}/{goal.target} {goal.metric}{goal.response?' · Reply':''}</summary>
    <form className="space-y-2 mt-2" onSubmit={async e=>{
      e.preventDefault();const data=new FormData(e.currentTarget);
      try{set((await api.post(url,{message:data.get('message'),contacts:Number(data.get('contacts')),conversions:Number(data.get('conversions'))})).data.goal);fail(false)}catch{fail(true)}
    }}>
      <p>{goal.suggestion}</p>
      {goal.role==='sales'&&['contacts','conversions'].map(k=><label key={k} className="block">Reported {k}<input className="w-full p-1" name={k} type="number" min="0" required defaultValue={k==='contacts'?goal.actual:goal.conversions}/></label>)}
      <label className="block">Update for owner<textarea className="w-full p-1" name="message" required maxLength={600} defaultValue={goal.blocker}/></label>
      <button className="text-indigo-700 font-bold">Save check-in</button>
      {error?<p role="alert">Could not save update.</p>:goal.blocker&&<p>Saved · {goal.blocker}</p>}
      {goal.response&&<p>Owner reply · {goal.response}</p>}
    </form>
  </details>
}
