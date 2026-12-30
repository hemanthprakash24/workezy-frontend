import React,{useEffect,useRef,useState} from 'react';
import api from '../../api/cyberCustomerApi';
import {translateDashboardText} from '../../data/cyberDashboardText';
import type {CyberLang} from '../../data/cyberShieldI18n';

type SettingKey='encrypted'|'locked'|'updates'|'firewall'|'rootedOrJailbroken'|'unknownSourcesEnabled';
const SETTINGS:Record<SettingKey,string>={
  encrypted:'Storage encryption enabled',locked:'Screen lock enabled',updates:'Automatic updates enabled',
  firewall:'Firewall enabled',rootedOrJailbroken:'Rooted or jailbroken',unknownSourcesEnabled:'Unknown-source apps enabled',
};
type Settings=Partial<Record<SettingKey,boolean>>;
export type CustomerHealthSnapshot={source:'user_reported';assessedAt:string;settings:Settings};
type Device={id:string;label:string;healthReport?:CustomerHealthSnapshot|null};
type Report={outcome:'review'|'inconclusive';findings:string[];advice:string;tamilAdvice?:string;limitation:string;unassessed?:SettingKey[];assessedAt?:string};
export interface CyberCustomerProtectionProps{
  token:string;active:boolean;devices:Device[];lang:CyberLang;onRefresh:()=>void;
}
export function CyberCustomerProtectionTools({token,active,devices,lang,onRefresh}:CyberCustomerProtectionProps){
  const t=(key:string)=>translateDashboardText(lang,key);
  const [text,setText]=useState(''),[qr,setQr]=useState(''),[channel,setChannel]=useState<'sms'|'whatsapp'|'email'|'call_transcript'|'qr'|'web'>('sms');
  const [deviceId,setDeviceId]=useState(''),[settings,setSettings]=useState<Settings>({});
  const [scamReport,setScamReport]=useState<Report|null>(null),[healthReport,setHealthReport]=useState<Report|null>(null);
  const [scamError,setScamError]=useState(''),[healthError,setHealthError]=useState('');
  const [busy,setBusy]=useState<'scam'|'health'|null>(null);
  const version=useRef(0);
  useEffect(()=>{
    version.current++;setText('');setQr('');setScamReport(null);setHealthReport(null);setScamError('');setHealthError('');setSettings({});setDeviceId('');setBusy(null);
    return ()=>{version.current++;};
  },[token,active]);
  useEffect(()=>{
    if(deviceId&&!devices.some(d=>d.id===deviceId)){setDeviceId('');setSettings({});setHealthReport(null);}
  },[deviceId,devices]);
  const enabled=!!token&&active;
  const header={headers:{Authorization:'Bearer '+token}};
  async function submitScam(e:React.FormEvent){
    e.preventDefault();if(!enabled||busy||(!text.trim()&&!qr.trim()))return;
    const current=version.current;
    setBusy('scam');setScamError('');setScamReport(null);
    try{
      const {data}=await api.post<{report:Report}>('/cybershield/customer/checks/scam',{text:text.trim()||undefined,qrPayload:qr.trim()||undefined,sourceChannel:channel,language:lang==='ta'?'ta':'auto'},header);
      if(current===version.current){setScamReport(data.report);setText('');setQr('');}
    }catch{if(current===version.current)setScamError(t('Safety check unavailable. Verify independently and try again.'));}
    finally{if(current===version.current)setBusy(null);}
  }
  async function submitHealth(e:React.FormEvent){
    e.preventDefault();if(!enabled||busy||!devices.some(d=>d.id===deviceId)||!Object.keys(settings).length)return;
    const current=version.current;
    setBusy('health');setHealthError('');setHealthReport(null);
    try{
      const {data}=await api.post<{report:Report}>('/cybershield/customer/checks/health',{deviceId,settings},header);
      if(current===version.current){setHealthReport(data.report);onRefresh();}
    }catch{if(current===version.current)setHealthError(t('Safety check unavailable. Verify independently and try again.'));}
    finally{if(current===version.current)setBusy(null);}
  }
  const renderReport=(report:Report)=>(
    <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-sm text-slate-800">
      <p className="font-bold">{t(report.outcome==='review'?'Review these warning indicators':'No known indicators in the supplied information. This does not establish safety.')}</p>
      {!!report.findings.length&&<ul className="list-disc pl-5 space-y-1">{report.findings.map(f=><li key={f}>{t(f)}</li>)}</ul>}
      {!!report.unassessed?.length&&<p>{t('Not assessed')}: {report.unassessed.map(k=>t(SETTINGS[k]||k)).join(', ')}</p>}
      <p>{lang==='ta'&&report.tamilAdvice?report.tamilAdvice:t(report.advice)}</p>
      <p className="text-xs text-slate-600">{t(report.limitation)}</p>
      {lang!=='en'&&<p className="text-xs text-slate-600">{t('Detailed technical indicator text may be in English.')}</p>}
    </div>
  );
  return <section className="rounded-3xl border border-emerald-200 bg-white p-6 space-y-5">
    <h2 className="text-xl font-extrabold text-slate-900">{t('Subscriber safety checks')}</h2>
    <p className="text-sm text-slate-600">{t('User-assisted checks, not continuous device monitoring or a guarantee of protection.')}</p>
    {!enabled?<div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="font-bold text-slate-800">{t('An active paid Cyber THaD subscription is required.')}</p>
      <p className="text-sm text-slate-600">{t('Sign in and activate your term to use detailed standalone safety checks.')}</p>
      <a href="#cyber-customer-account" className="mt-2 inline-block font-semibold text-emerald-700 underline">{t('Review account and plan')}</a>
    </div>:<div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={submitScam} className="rounded-2xl border border-slate-200 p-4 space-y-3">
        <h3 className="font-bold">{t('Detailed scam, link and QR assessment')}</h3>
        <p className="text-xs text-slate-600">{t('Paste only suspicious text. Never include passwords, OTPs, PINs, or private account data. Submitted text is not stored.')}</p>
        <label className="block text-sm font-medium">{t('Message source')}
          <select value={channel} onChange={e=>setChannel(e.target.value as typeof channel)} className="block w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm">
            {[['sms','SMS'],['whatsapp','WhatsApp'],['email','Email'],['call_transcript','Call transcript'],['qr','QR'],['web','Website']].map(([value,label])=><option value={value} key={value}>{t(label)}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">{t('Suspicious message or link')}
          <textarea value={text} maxLength={4096} rows={4} onChange={e=>setText(e.target.value)} className="block w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm" placeholder={t('Paste suspicious text')}/>
        </label>
        <label className="block text-sm font-medium">{t('Decoded QR text (optional)')}
          <textarea value={qr} maxLength={1024} rows={2} onChange={e=>setQr(e.target.value)} className="block w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm" placeholder="upi://pay?..."/>
        </label>
        <button type="submit" disabled={!!busy||(!text.trim()&&!qr.trim())} className="rounded-xl bg-emerald-700 text-white font-bold px-4 py-2 disabled:opacity-50">{t(busy==='scam'?'Checking...':'Run detailed assessment')}</button>
        {scamError&&<p role="alert" className="text-sm text-rose-700">{scamError}</p>}
        {scamReport&&renderReport(scamReport)}
      </form>
      <form onSubmit={submitHealth} className="rounded-2xl border border-slate-200 p-4 space-y-3">
        <h3 className="font-bold">{t('Device health review')}</h3>
        <p className="text-xs text-slate-600">{t('Review your device settings or Windows companion results. Report only what you know; unknown settings remain unassessed.')}</p>
        <label className="block text-sm font-medium">{t('Choose your enrolled device')}
          <select required value={deviceId} onChange={e=>{
            setDeviceId(e.target.value);setSettings(devices.find(d=>d.id===e.target.value)?.healthReport?.settings||{});setHealthReport(null);
          }} className="block w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm">
            <option value="">{t('Select device')}</option>
            {devices.map(device=><option key={device.id} value={device.id}>{device.label}</option>)}
          </select>
        </label>
        {!devices.length&&<a href="#cyber-customer-account" className="text-sm text-emerald-700 underline">{t('Add a device to your account first.')}</a>}
        {(Object.keys(SETTINGS) as SettingKey[]).map(key=><label className="flex flex-wrap gap-2 items-center justify-between text-sm" key={key}>
          {t(SETTINGS[key])}
          <select disabled={!deviceId} value={settings[key]===undefined?'unknown':settings[key]?'yes':'no'} onChange={e=>setSettings(previous=>{const next={...previous};if(e.target.value==='unknown')delete next[key];else next[key]=e.target.value==='yes';return next;})} className="min-w-24 border border-slate-300 rounded-lg p-2">
            <option value="unknown">{t('Unknown')}</option><option value="yes">{t('Yes')}</option><option value="no">{t('No')}</option>
          </select>
        </label>)}
        <button type="submit" disabled={!!busy||!deviceId||!Object.keys(settings).length} className="rounded-xl bg-emerald-700 text-white font-bold px-4 py-2 disabled:opacity-50">{t(busy==='health'?'Checking...':'Review and save settings')}</button>
        {devices.find(d=>d.id===deviceId)?.healthReport?.assessedAt&&<p className="text-xs text-slate-600">{t('Last self-reported review')}: {new Date(devices.find(d=>d.id===deviceId)!.healthReport!.assessedAt).toLocaleString()}</p>}
        {healthError&&<p role="alert" className="text-sm text-rose-700">{healthError}</p>}
        {healthReport&&renderReport(healthReport)}
      </form>
    </div>}
  </section>;
}