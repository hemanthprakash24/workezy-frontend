import { useRef, useState } from 'react';
import api from '../api/client';

type Result = { candidateId:string; overallScore:number; scoreCategory:string };
type Summary = { qualifying:number|null; remaining:number; results:Result[] };

export function ScreeningResults({id,source,labels}: {
  id:string; source:'external_app'|'private_cv'; labels:Map<string,string>;
}) {
  const [summary,setSummary] = useState<Summary>();
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const requestId = useRef('');
  async function load(unlock=false) {
    if (!id || busy) return;
    setBusy(true);
    setError('');
    try {
      if (unlock && !requestId.current) requestId.current = crypto.randomUUID();
      const { data } = await api.post<Summary>(
        '/requirements/'+id+'/screening/'+source+(unlock?'/unlock':'/summary'),
        unlock?{count:1,requestId:requestId.current}:{}
      );
      setSummary(data);
      if (unlock) requestId.current = '';
    } catch(e:any) {
      setError(e.response?.data?.message || 'Screening unavailable. Retry to check the same request.');
    } finally { setBusy(false); }
  }
  return <section className="space-y-3 rounded-xl border border-indigo-200 bg-white p-4 text-sm">
    <h3 className="font-bold">Screening results</h3>
    <button type="button" disabled={busy||!id} onClick={()=>load()} className="text-indigo-700 underline disabled:opacity-50">Check authorized results</button>
    {error && <p role="alert">{error}</p>}
    {summary && <>
      <p>{summary.qualifying == null ? 'Count withheld for privacy' : summary.qualifying+' qualifying'} · {summary.remaining} unlocks left</p>
      <button type="button" disabled={busy||summary.remaining<1} onClick={()=>load(true)} className="rounded-lg bg-indigo-700 px-4 py-2 text-white disabled:opacity-50">{requestId.current ? 'Retry unlock' : 'Unlock one result'}</button>
      {summary.results.map(row=><p key={row.candidateId}>{labels.get(row.candidateId)||'Authorized profile'} · {row.overallScore}%</p>)}
    </>}
  </section>;
}
