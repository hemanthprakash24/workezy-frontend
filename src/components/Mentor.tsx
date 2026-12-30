import {useState} from 'react';
import api from '../api/client';

export function Mentor({data}:{data:any}){
  const week=data.weekly;
  if(!week)return null;
  const jobs=data.recommendations||[];
  const gaps=[...new Set<string>(jobs.flatMap((j:any)=>j.missing||[]))].slice(0,3);
  const salaries=jobs.map((j:any)=>j.max).filter((n:number)=>n>0).sort((a:number,b:number)=>a-b);
  return <section className="rounded-2xl border bg-indigo-50 p-5 space-y-3 text-sm">
    <h2 className="font-bold text-lg">Career mentor · last 7 days</h2>
    <p>{week.count} applications · {week.interviews} reached interview or later · {week.practice.length} recent practice sessions</p>
    {!!salaries.length&&<p>Advertised salary ceilings in {salaries.length} matching listings range from ₹{salaries[0]} to ₹{salaries.at(-1)} LPA. These are employer budgets.</p>}
    <h3 className="font-semibold">Your next steps</h3>
    <ol className="list-decimal pl-5 space-y-1">
      <li>{jobs.length?'Compare your experience with '+jobs[0].title+'. Check project evidence before you apply.':'Review target role, locations and salary to broaden your search.'}</li>
      <li>{gaps.length?'Check these mandatory skills first: '+gaps.join(', ')+'. Build a small example for one you need to practise.':'Prepare a short example of a result you delivered.'}</li>
      <li>{week.interviews?'Rehearse a project walkthrough for your interview.':week.count?'Review your submitted applications and plan follow-ups.':'Review a role and choose whether to apply.'}</li>
    </ol>
    <details><summary className="cursor-pointer font-semibold">Application tracker</summary>
      {week.tracker.map((t:any,i:number)=><p key={i}>{new Date(t.date).toLocaleDateString()} · {t.title} · {t.status}</p>)}
      {!week.tracker.length&&<p>No Workezzy applications yet.</p>}
    </details>
    {data.profile.consents.allowInterviewPrep&&!!week.practice.length&&<details><summary>Recent practice</summary>
      {week.practice.map((p:any)=><p key={p._id} className="py-2">{p.question} · {p.score}/100 · {p.feedback}</p>)}
    </details>}
  </section>
}
export function Practice({job}:{job:any}){
  const [index,choose]=useState(0),[result,set]=useState<any>(),[busy,wait]=useState(false);
  if(!job.questions?.length)return null;
  return <details className="rounded-xl bg-slate-50 p-3">
    <summary className="cursor-pointer font-semibold">Mock interview · {job.questions.length} questions</summary>
    <form className="space-y-2 pt-2" onSubmit={async e=>{
      e.preventDefault();const f=new FormData(e.currentTarget);wait(true);
      try{set((await api.post('/career-agent/practice',{requirementId:job.id,question:job.questions[index],answer:f.get('answer'),ai:f.has('ai')})).data.result)}
      catch{set({feedback:'Could not save practice. Check this job is still open and practice is enabled.'})}finally{wait(false)}
    }}>
      <p>{index+1}. {job.questions[index]}</p>
      <textarea key={index} className="w-full rounded-lg border p-2" name="answer" placeholder="Describe the situation, your action, your reasoning and the outcome" minLength={20} maxLength={2500} required/>
      <label className="block"><input type="checkbox" name="ai"/> Send my answer to the configured AI provider for additional feedback</label>
      <p className="text-xs">Leave out personal and confidential details. The score checks four writing cues and explicit question-topic words; it cannot verify technical accuracy or judge eligibility. Questions and feedback are saved.</p>
      <button disabled={busy} className="rounded-lg bg-indigo-700 px-3 py-2 text-white">Check answer</button>
      <button type="button" disabled={busy} className="ml-3" onClick={()=>{choose((index+1)%job.questions.length);set(null)}}>Next question</button>
      {result&&<p role="status">{result.source&&result.source+' · '+result.score+'/100 · '}{result.feedback}</p>}
    </form>
  </details>
}
