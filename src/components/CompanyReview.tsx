import {useState} from 'react';

function WorkLog({day}:{day:any}){
  return <div className="space-y-1 break-words">
    <p className="text-indigo-800">{day.brief}</p>
    {day.work.map((w:any)=><p key={w._id}>{w.assignmentTitle} · {w.status.replace('_',' ')}</p>)}
    {day.events.map((e:any)=><p key={e._id} className="text-slate-600">{new Date(e.at).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})} · {e.action} · {e.title} {e.note}</p>)}
    {day.report&&<><p>{day.report.completedSummary}</p><p>{day.report.ceoMessage}</p><p>{day.report.evidence}</p><p>{day.report.tip}</p><p>{day.report.employeeReply}</p></>}
  </div>
}

export function CompanyReview({data,edit}:{data:any,edit?:(m:any)=>void}){
  const [date,pick]=useState('');
  const rows:any[]=data.history||[];
  const people:any[]=data.employees||[];
  const dates=Array.from(new Set<string>(rows.map(d=>d.day))).sort().reverse();
  const day=date||dates[0];
  const active=rows.filter(d=>d.day===day);
  const p=data.progress;
  const month=rows.filter(r=>r.day.startsWith(day?.slice(0,7)));
  const pending=active.filter(d=>d.state==='report overdue'||d.state==='reply due');
  const completed=active.flatMap(d=>d.work).filter(t=>t.status==='completed').length;
  const workload=active.flatMap(d=>d.work).length;
  const getName=(d:any)=>people.find(m=>m._id===d.employeeId)?.fullName||'Team member';
  const tree=(parent:string,seen:string[]):any=>people.filter(m=>(m.managerId||'')===parent&&!seen.includes(m._id)).map(m=>
    <li key={m._id} className="ml-2 border-l pl-3 py-1">
      <strong>{m.fullName}</strong> · {m.roleTitle} {edit&&<button type="button" className="text-indigo-700 underline" onClick={()=>edit(m)}>Edit</button>}
      <p className="text-slate-600">{m.responsibilities||'Responsibilities pending'} · {m.dailyTargetCount} {m.dailyTargetMetric}</p>
      <ul>{tree(m._id,[...seen,m._id])}</ul>
    </li>);
  return <section className="bg-white border rounded-2xl p-4 space-y-3 text-sm">
    {edit&&<><h2 className="font-bold">Reporting tree</h2><p>Director</p><ul className="overflow-x-auto">{tree('',[])}</ul></>}
    {p&&<p className="rounded-xl bg-indigo-50 p-3">{p.guidance}</p>}
    <div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold">Daily review · IST</h2>
      <select aria-label="Report date" value={day||''} onChange={e=>pick(e.target.value)}>{dates.map(d=><option key={d}>{d}</option>)}</select>
    </div>
    <p>{active.filter(d=>d.state==='closed').length} closed · {active.filter(d=>d.state==='report overdue').length} missing · {active.filter(d=>d.state==='reply due').length} awaiting replies</p>
    <div className="p-3 bg-slate-50 rounded-xl space-y-2">
      <p>{completed} of {workload} assignments completed · {active.reduce((n,d)=>n+(d.report?.leadsBroughtCount||0),0)} leads · {active.reduce((n,d)=>n+(d.report?.submissionsCount||0),0)} submissions reported</p>
      {pending.length>0&&<p>Follow up with {pending.map(getName).join(', ')}.</p>}
      {active.filter(d=>d.work.length>=4&&d.work.some((w:any)=>w.status!=='completed')).map(d=><p key={d._id}>Review priorities with {getName(d)} before assigning more work.</p>)}
      {month.length>0&&<p>{day.slice(0,7)} · {month.filter(d=>d.report).length} reports · {month.filter(d=>['met','exceeded'].includes(d.report?.ceoEvaluation)).length} met or exceeded the goal</p>}
    </div>
    {Array.from(new Set(active.map(d=>d.department))).map(dept=>{
      const group=active.filter(d=>d.department===dept);
      const missed=group.filter(d=>d.report?.ceoEvaluation==='missed').length;
      return <div key={dept} className="border-t pt-2"><strong>{dept}</strong> · {group.filter(d=>d.report).length}/{group.length} reported · {missed} below target
        {group.map(d=><details key={d._id} className="py-2"><summary className="cursor-pointer">{people.find(m=>m._id===d.employeeId)?.fullName||'Employee'} · {d.report?.achievedCount??'—'}/{d.target} {d.metric} · {d.state} · {d.work.length} tasks</summary><WorkLog day={d}/></details>)}</div>
    })}
    {rows.filter(d=>d.day!==dates[0]&&['reply due','report overdue'].includes(d.state)).map(d=><p key={d._id} className="text-amber-800">{d.day} · {people.find(m=>m._id===d.employeeId)?.fullName} · {d.state}</p>)}
  </section>
}
export {WorkLog};
