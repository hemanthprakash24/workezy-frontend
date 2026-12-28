import {useEffect,useState} from 'react';
import api from '../api/client';

const money=(n:number|null)=>n==null?'Unavailable':n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});
const topics=['Daily briefing','Revenue changes','Recruiters & teams','Clients','Next month','Priorities','Leakage','Payroll','Hiring simulator','Overdue invoices'];
const intents=[
  /today|brief|attention|urgent/,
  /declin|drop|decreas|fell|fall|lower|revenue|collections|compar|change/,
  /profit|contribution|salary cost|team|best recruiter/,
  /client|effort/,
  /forecast|predict|likely|next month|expected collection/,
  /priority|prioritis|prioritiz|mandate|requirement|commercial return|open role/,
  /leak|losing|lost|loss|drop.off|withdraw|reject|declin.*offer/,
  /cash|payroll|cover|runway|afford/,
  /simulate|what if|add |hir(e|ing)|recruiters? more/,
  /overdue|invoice|follow.up|outstanding|receivable/
];
function match(q:string){
  const s=q.toLowerCase();
  return [9,8,7,5,6,3,2,4,1,0].find(i=>intents[i].test(s))??-1;
}
function Table({headers,rows}:{headers:string[],rows:(string|number)[][]}){
  return rows.length?<div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-xs tabular-nums">
    <thead className="bg-slate-50"><tr>{headers.map(h=><th className="p-3" key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((row,i)=><tr key={i} className="border-t">{row.map((v,j)=><td className="p-3" key={j}>{v}</td>)}</tr>)}</tbody>
  </table></div>:<p className="text-slate-500">No matching records for this period.</p>
}
export function ExecutiveInsights({version}:{version:unknown}){
  const [d,set]=useState<any>(),[error,fail]=useState(false),[refresh,reload]=useState(0);
  const [index,select]=useState(0),[q,ask]=useState(''),[question,asked]=useState('');
  const [cash,balance]=useState(0),[bills,expenses]=useState(0),[hires,hire]=useState(5),[salary,pay]=useState(40000),[sales,collect]=useState(0),[odds,chance]=useState(50);
  useEffect(()=>{
    let active=true;
    fail(false);
    api.get('/ai-ceo/executive-insights').then(r=>{if(active)set(r.data)}).catch(()=>{if(active)fail(true)});
    return ()=>{active=false};
  },[version,refresh]);
  if(error)return <button onClick={()=>reload(refresh+1)}>Executive data unavailable · Retry</button>;
  if(!d)return <p>Loading executive briefing…</p>;
  const delta=d.current-d.prior;
  const total=d.overdue.reduce((sum:number,i:any)=>sum+i.balance,0);
  const payroll=d.payroll+hires*salary;
  const projected=cash+d.expected-bills-d.payroll;
  const ranks=(rows:any[])=>rows.map(t=>[t.name,money(t.received),money(t.salary),money(t.net)]);
  const input=(label:string,n:number,change:(v:number)=>void,max=10000000000)=><label className="block text-xs">{label}<input type="number" min="0" max={max} className="mt-1 block w-full rounded-lg border p-2" value={n} onChange={e=>change(Math.min(max,Math.max(0,Math.floor(Number(e.target.value)))))}/></label>;
  const top=d.changes.find((x:any)=>x.delta<0);
  return <section className="space-y-4 rounded-2xl border bg-white p-4 text-sm text-slate-800 shadow-sm sm:p-6">
    <div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold text-lg">Ask AI CEO</h2><button className="text-indigo-700" onClick={()=>reload(refresh+1)}>Refresh · {d.today} IST</button></div>
    <form className="flex gap-2" onSubmit={e=>{
      e.preventDefault();const i=match(q);select(i);asked(q);
      const count=q.toLowerCase().match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:new )?recruiters?\b/)?.[1];
      if((i===8||index===8)&&count){
        select(8);
        hire(Math.min(10000,Number.isNaN(Number(count))?'zero one two three four five six seven eight nine ten'.split(' ').indexOf(count):Number(count)));
      }
      ask('');
    }}>
      <input required aria-label="Ask about the business" placeholder="Why did revenue decline this month?" value={q} onChange={e=>ask(e.target.value)} className="min-w-0 flex-1 rounded-xl border p-3"/>
      <button className="rounded-xl bg-indigo-700 px-5 text-white font-bold">Ask</button>
    </form>
    <p className="text-xs text-slate-500">Ask about these topics. Answers use your agency records and the assumptions shown below.</p>
    <div className="flex flex-wrap gap-2">{topics.map((t,i)=><button key={t} aria-pressed={i===index} onClick={()=>{select(i);asked('')}} className={'rounded-full border px-3 py-1.5 text-xs '+(i===index?'border-indigo-700 bg-indigo-700 text-white':'hover:bg-indigo-50')}>{t}</button>)}</div>
    {question&&<p className="break-words text-slate-500">{question}</p>}
    <div aria-live="polite" className="space-y-3">
    <h3 className="font-semibold">{topics[index]||'Choose a topic above or ask a more specific question.'}</h3>
    {index===0&&d.overdue.length>0&&<p>Follow up with {d.overdue[0].client} on invoice {d.overdue[0].number} first. It is {d.overdue[0].days} days overdue.</p>}
    {index===0&&<div className="grid gap-3 sm:grid-cols-3">{[
      ['Collections',money(total),d.overdue.length+' invoices past due',9],
      ['Hiring pipeline',String(d.losses.reduce((s:number,t:any)=>s+t.count,0)),'Current rejected, declined or withdrawn profiles',6],
      ['Team check-ins',String(d.missing)+' pending',d.questions+' open follow-ups',-1]
    ].map(([title,value,note,id])=><button key={title} className="rounded-xl bg-slate-50 p-4 text-left" onClick={()=>{if(id===-1)document.getElementById('company-pulse')?.scrollIntoView({block:'center'});else select(Number(id))}}>
      <span className="text-xs text-slate-600">{title}</span><strong className="block text-lg">{value}</strong>{note}</button>)}</div>}
    {index===1&&<>
      <p>Collected {money(d.current)} this month against {money(d.prior)} at the equivalent point last month. Change {money(delta)}.</p>
      {top&&<p>Largest decrease · {top.name} ({money(top.delta)}). Check invoice timing and overdue amounts before drawing conclusions.</p>}
      <Table headers={['Client','Collection change']} rows={d.changes.map((x:any)=>[x.name,money(x.delta)])}/>
    </>}
    {index===2&&<>
      {d.teams.length>0&&<p>Highest recorded contribution comes from {d.teams[0].name} at {money(d.teams[0].net)}.</p>}
      <p>{d.period} · Collections attributed to each placement’s assigned recruiter less current monthly salary. Team rows use direct reports only. Overhead is excluded.</p>
      <Table headers={['Team','Collected','Salary','Contribution']} rows={ranks(d.teams)}/>
      <Table headers={['Employee','Collected','Salary','Contribution']} rows={ranks(d.people)}/>
      <p>Unattributed collections {money(d.unattributed)} · {d.missingSalaries} employees with zero or missing salary. Review indirect roles separately.</p>
    </>}
    {index===3&&<>
      {d.clients.length>0&&<p>Lowest estimated contribution is {money(d.clients[0].net)} for {d.clients[0].name}. Check whether collections lag the work completed.</p>}
      <p>{d.period} · Each employee’s current salary is divided equally across their logged assignments. This estimates effort using task counts. {d.uncosted} assignments have no salary data.</p>
      <Table headers={['Client','Tasks','Collected','Estimated cost','Contribution']} rows={d.clients.map((t:any)=>[t.name,t.effort,money(t.received),money(t.cost),money(t.net)])}/>
    </>}
    {index===4&&<>
      <p>{d.nextMonth} · Three-month average {money(d.forecast)}. Open invoices expected or due next month total {money(d.expected)}.</p>
      <p>Last three complete months, oldest first · {d.periods.map(money).join(' / ')}. Missing months count as zero. The two estimates overlap and should not be added.</p>
    </>}
    {index===5&&<>
      {input('Assumed chance of filling each open seat (%)',odds,chance,100)}
      <p>Open seats × fixed fee or approved plan average × your assumed fill rate. Actual fees and outcomes may differ.</p>
      <Table headers={['Requirement','Open seats','Active profiles','Fee basis','Potential','Expected']} rows={d.priority.map((t:any)=>[t.title,t.slots,t.active,t.basis,money(t.potential),money(t.potential==null?null:t.potential*odds/100)])}/>
    </>}
    {index===6&&<>
      {d.losses.length>0&&<p>Review {d.losses[0].name} first ({d.losses[0].count} profiles).</p>}
      <p>Current pipeline outcomes by requirement. Review reasons with the recruiter before treating these as preventable losses.</p>
      <Table headers={['Requirement and outcome','Profiles']} rows={d.losses.map((t:any)=>[t.name,t.count])}/>
    </>}
    {index===7&&<>
      <div className="grid gap-3 sm:grid-cols-2">{input('Available cash at start of next month (₹)',cash,balance)}{input('Other outflows next month (₹)',bills,expenses)}</div>
      <p>Monthly salaries {money(d.payroll)} · Expected receipts {money(d.expected)} · {projected>=0?'Estimated surplus':'Estimated shortfall'} {money(Math.abs(projected))}.</p>
      <p>If receipts are late, balance after payroll and other outflows is {money(cash-bills-d.payroll)}. {d.missingSalaries} missing or zero salaries. Verify payment dates and cash before committing.</p>
    </>}
    {index===8&&<>
      <div className="grid gap-3 sm:grid-cols-3">{input('New recruiters',hires,hire,10000)}{input('Monthly salary each (₹)',salary,pay)}{input('Monthly collections per hire (₹)',sales,collect)}</div>
      <p>Added payroll {money(hires*salary)} · New monthly payroll {money(payroll)} · Change after salaries {money(hires*(sales-salary))}.</p>
      <p>{d.averageFee?'Break-even at the approved average fee requires '+Math.ceil(hires*salary/d.averageFee)+' extra paid placements per month.':'Approve an average placement fee for a break-even estimate.'} Ramp-up and overhead are excluded. Scenario inputs stay on this page.</p>
    </>}
    {index===9&&<>
      <p>{money(total)} unpaid across {d.overdue.length} overdue invoices. Start with the oldest and confirm a payment date.</p>
      <Table headers={['Client','Invoice','Due','Days late','Balance']} rows={d.overdue.map((i:any)=>[i.client,i.number,i.due,i.days,money(i.balance)])}/>
    </>}
    </div>
  </section>
}
