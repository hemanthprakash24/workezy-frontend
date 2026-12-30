import {useEffect,useState} from 'react';
import api from '../src/api/client';
import {prepare,type Dashboard} from './handoff';

export function Companion() {
  const [data,setData]=useState<Dashboard>(), [device,setDevice]=useState('');
  const [engine,setEngine]=useState(5), [raw,setRaw]=useState('');
  const [message,setMessage]=useState(''), [pending,setPending]=useState(false);
  const [version,refresh]=useState(0);
  useEffect(()=>{
    let live=true;
    api.get<Dashboard>('/cybershield/dashboard').then(({data})=>{
      if(live) setData(data);
    }).catch(()=>{if(live)setMessage('Unable to load devices. Check your connection and refresh.')});
    return ()=>{live=false};
  },[version]);
  async function run() {
    if(!data || pending)return;
    setPending(true);
    setMessage('');
    try {
      const body=prepare(data,device,engine,raw);
      const {data:result}=await api.post('/cybershield/analyze',body,{timeout:15000});
      setMessage([...(result.findings.length?result.findings:['No indicators in this limited check. Safety is not guaranteed.']),result.scope,result.advice].join(' '));
      setRaw('');
    } catch(e) {
      setMessage(e instanceof Error && e.name==='Error' ? e.message : 'Check unavailable. Confirm your device and subscription before retrying.');
    } finally {setPending(false)}
  }
  return <section className="rounded-2xl border bg-white p-5 text-sm text-slate-800">
    <h3 className="font-bold">Check from a companion app</h3>
    <p className="my-2">Paste a settings code, message or file name for a single check. These inputs are self-reported. This does not monitor your device.</p>
    <fieldset disabled={pending} className="grid min-w-0 gap-3">
      <label>Enrolled device
        <select value={device} onChange={e=>{setDevice(e.target.value);setMessage('')}} className="block w-full rounded-lg border p-2">
          <option value="">Choose a device</option>
          {data?.devices.map(d=><option key={d.id} value={d.id}>{d.label} ({d.kind})</option>)}
        </select>
      </label>
      <label>Check type
        <select value={engine} onChange={e=>{setEngine(Number(e.target.value));setRaw('');setMessage('')}} className="block w-full rounded-lg border p-2">
          <option value="5">Device settings</option>
          <option value="1">Suspicious text or link</option>
          <option value="3">File name only</option>
        </select>
      </label>
      <label>{engine===5?'Settings code (1 means enabled, 0 means disabled)':engine===3?'File name without path':'Message or link'}
        <textarea value={raw} maxLength={engine===5?64:engine===3?255:4096} onChange={e=>{setRaw(e.target.value);setMessage('')}} className="block w-full rounded-lg border p-2"/>
      </label>
      <p>Only submit content you can share with Workezzy. Remove names, passwords, verification codes and private details before sending.</p>
      <div className="flex flex-wrap gap-3"><button type="button" disabled={!device||!raw.trim()} onClick={run} className="rounded-lg bg-indigo-700 px-4 py-2 text-white disabled:opacity-50">{pending?'Checking…':'Send for analysis'}</button>
      <button type="button" onClick={()=>{setDevice('');setData(undefined);setMessage('');refresh(n=>n+1)}}>Refresh devices</button></div>
    </fieldset>
    <p role="status" className="mt-3 break-words">{message}</p>
  </section>
}
