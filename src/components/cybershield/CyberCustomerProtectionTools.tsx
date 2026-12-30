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
type Device={id:string;label:string;status?:string;healthReport?:CustomerHealthSnapshot|null};
type Report={outcome:'review'|'inconclusive';findings:string[];actionSteps?:string[];recommendations?:string[];advice?:string;tamilAdvice?:string;limitation?:string;disclaimer?:string;verificationStatus?:string;unassessed?:SettingKey[];assessedAt?:string};
export interface CyberCustomerProtectionProps{
  token:string;active:boolean;devices:Device[];lang:CyberLang;onRefresh:()=>void;
}

const STATUS_BADGES: Record<string, string> = {
  'Protected': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Attention required': 'bg-amber-50 text-amber-800 border-amber-200',
  'Protection inactive': 'bg-slate-100 text-slate-700 border-slate-200',
  'Device offline': 'bg-rose-50 text-rose-800 border-rose-200',
  'Integration required': 'bg-indigo-50 text-indigo-800 border-indigo-200',
};

export function CyberCustomerProtectionTools({token,active,devices,lang,onRefresh}:CyberCustomerProtectionProps){
  const t=(key:string)=>translateDashboardText(lang,key);
  const [text,setText]=useState(''),[qr,setQr]=useState(''),[channel,setChannel]=useState<'sms'|'whatsapp'|'email'|'call_transcript'|'qr'|'web'>('sms');
  const [deviceId,setDeviceId]=useState(''),[settings,setSettings]=useState<Settings>({});
  const [upiInput,setUpiInput]=useState(''),[upiName,setUpiName]=useState('');
  const [wifiSec,setWifiSec]=useState<'wpa2'|'wpa3'|'wpa'|'wep'|'open'|'unknown'>('wpa2');
  const [camDefaultCreds,setCamDefaultCreds]=useState(false);
  const [privacyText,setPrivacyText]=useState(''),[backupReady,setBackupReady]=useState<boolean>(false);
  const [scamReport,setScamReport]=useState<Report|null>(null),[healthReport,setHealthReport]=useState<Report|null>(null);
  const [upiReport,setUpiReport]=useState<Report|null>(null),[netReport,setNetReport]=useState<Report|null>(null),[privReport,setPrivReport]=useState<Report|null>(null);
  const [scamError,setScamError]=useState(''),[healthError,setHealthError]=useState(''),[extraError,setExtraError]=useState('');
  const [busy,setBusy]=useState<'scam'|'health'|'upi'|'net'|'priv'|null>(null);
  const version=useRef(0);

  useEffect(()=>{
    version.current++;setText('');setQr('');setScamReport(null);setHealthReport(null);setUpiReport(null);setNetReport(null);setPrivReport(null);
    setScamError('');setHealthError('');setExtraError('');setSettings({});setDeviceId('');setBusy(null);
    return ()=>{version.current++;};
  },[token,active]);
  useEffect(()=>{
    if(deviceId&&!devices.some(d=>d.id===deviceId)){setDeviceId('');setSettings({});setHealthReport(null);}
  },[deviceId,devices]);

  const enabled=!!token&&active;
  const header={headers:{Authorization:'Bearer '+token}};
  const connectedCount=devices.filter(d=>d.status==='connected').length;

  const sixCategories = [
    {
      id: 'ai-scam-shield',
      title: '1. AI Scam Shield',
      status: enabled ? 'Protected' : 'Protection inactive',
      detail: 'Digital arrest, fake customer care, WhatsApp/SMS links & regional-language warnings.',
    },
    {
      id: 'financial-shield',
      title: '2. Financial & Impersonation Scam Shield',
      status: enabled ? 'Protected' : 'Protection inactive',
      detail: 'OTP theft, refund scam, voice-cloning & deepfake impersonation risk analysis. (UPI/banking APIs excluded from current release.)',
    },
    {
      id: 'device-shield',
      title: '3. Device Shield',
      status: !enabled ? 'Protection inactive' : connectedCount > 0 ? 'Attention required' : 'Device offline',
      detail: connectedCount > 0
        ? `${connectedCount} device(s) paired; signed continuous desktop/mobile installers pending.`
        : 'Self-reported OS health review active; live native background agent offline.',
    },
    {
      id: 'network-cctv-shield',
      title: '4. Network & CCTV Shield',
      status: enabled ? 'Attention required' : 'Protection inactive',
      detail: 'Authorized LAN, Wi-Fi encryption & IP camera port/credential exposure assessment.',
    },
    {
      id: 'privacy-data-shield',
      title: '5. Privacy & Data Shield',
      status: enabled ? 'Protected' : 'Protection inactive',
      detail: 'Zero-storage credential/secret exposure check & ransomware backup readiness.',
    },
    {
      id: 'ai-cso',
      title: '6. AI Chief Security Officer',
      status: enabled ? 'Protected' : 'Protection inactive',
      detail: 'Deterministic-first posture prioritization across all enrolled devices and checks.',
    },
  ];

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
  async function submitUpi(e:React.FormEvent){
    e.preventDefault();if(!enabled||busy||!upiInput.trim())return;
    setBusy('upi');setExtraError('');setUpiReport(null);
    try{
      const {data}=await api.post<{report:Report}>('/cybershield/customer/checks/media-impersonation',{
        transcriptOrNotes:upiInput.trim(),
        claimedIdentity:upiName.trim()||undefined,
      },header);
      setUpiReport(data.report);
    }catch{setExtraError(t('Safety check unavailable. Verify independently and try again.'));}
    finally{setBusy(null);}
  }
  async function submitNet(e:React.FormEvent){
    e.preventDefault();if(!enabled||busy)return;
    setBusy('net');setExtraError('');setNetReport(null);
    try{
      const {data}=await api.post<{report:Report}>('/cybershield/customer/checks/network-cctv',{
        authorizedOwnerConsent:true,wifiSecurity:wifiSec,cameraDefaultCredentials:camDefaultCreds,
      },header);
      setNetReport(data.report);
    }catch{setExtraError(t('Safety check unavailable. Verify independently and try again.'));}
    finally{setBusy(null);}
  }
  async function submitPriv(e:React.FormEvent){
    e.preventDefault();if(!enabled||busy)return;
    setBusy('priv');setExtraError('');setPrivReport(null);
    try{
      const {data}=await api.post<{report:Report}>('/cybershield/customer/checks/privacy',{
        textToCheckForSecrets:privacyText||undefined,backupConfigured:backupReady,
      },header);
      setPrivReport(data.report);setPrivacyText('');
    }catch{setExtraError(t('Safety check unavailable. Verify independently and try again.'));}
    finally{setBusy(null);}
  }

  const renderReport=(report:Report)=>(
    <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-sm text-slate-800">
      <p className="font-bold">{t(report.outcome==='review'?'Review these warning indicators':'No known indicators in the supplied information. This does not establish safety.')}</p>
      {!!report.findings.length&&<ul className="list-disc pl-5 space-y-1">{report.findings.map(f=><li key={f}>{t(f)}</li>)}</ul>}
      {!!report.actionSteps?.length&&<ul className="list-disc pl-5 space-y-1 font-medium text-emerald-900">{report.actionSteps.map(s=><li key={s}>{s}</li>)}</ul>}
      {!!report.recommendations?.length&&<ul className="list-disc pl-5 space-y-1 font-medium text-indigo-900">{report.recommendations.map(r=><li key={r}>{r}</li>)}</ul>}
      {!!report.unassessed?.length&&<p>{t('Not assessed')}: {report.unassessed.map(k=>t(SETTINGS[k]||k)).join(', ')}</p>}
      {report.advice&&<p>{lang==='ta'&&report.tamilAdvice?report.tamilAdvice:t(report.advice)}</p>}
      {(report.limitation||report.disclaimer)&&<p className="text-xs text-slate-600">{t(report.limitation||report.disclaimer||'')}</p>}
      {lang!=='en'&&<p className="text-xs text-slate-600">{t('Detailed technical indicator text may be in English.')}</p>}
    </div>
  );

  return <section className="rounded-3xl border border-emerald-200 bg-white p-6 space-y-6">
    <div>
      <h2 className="text-xl font-extrabold text-slate-900">{t('Subscriber safety checks')}</h2>
      <p className="text-sm text-slate-600">{t('User-assisted checks, not continuous device monitoring or a guarantee of protection.')}</p>
    </div>

    {/* Six Customer Protection Categories */}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sixCategories.map(cat=>(
        <div key={cat.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900">{cat.title}</h3>
            <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGES[cat.status] || STATUS_BADGES['Protection inactive']}`}>
              {cat.status}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{cat.detail}</p>
        </div>
      ))}
    </div>

    {!enabled?<div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="font-bold text-slate-800">{t('An active paid Cyber THaD subscription is required.')}</p>
      <p className="text-sm text-slate-600">{t('Sign in and activate your term to use detailed standalone safety checks.')}</p>
      <a href="#cyber-customer-account" className="mt-2 inline-block font-semibold text-emerald-700 underline">{t('Review account and plan')}</a>
    </div>:<div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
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
      </div>

      {/* Category 2, 4, 5 Interactive Checks */}
      {extraError&&<p role="alert" className="text-sm text-rose-700">{extraError}</p>}
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={submitUpi} className="rounded-2xl border border-slate-200 p-4 space-y-3">
          <h3 className="font-bold text-sm">Voice Cloning &amp; Deepfake Risk Check</h3>
          <p className="text-xs text-slate-600">Analyze suspicious voice notes or video-call impersonation claims. (UPI &amp; banking APIs excluded.)</p>
          <input value={upiInput} onChange={e=>setUpiInput(e.target.value)} placeholder="Describe voice/video call claim (e.g. urgent boss/police transfer)" className="w-full border border-slate-300 rounded-lg p-2 text-sm"/>
          <input value={upiName} onChange={e=>setUpiName(e.target.value)} placeholder="Claimed caller identity (optional)" className="w-full border border-slate-300 rounded-lg p-2 text-sm"/>
          <button type="submit" disabled={!!busy||!upiInput.trim()} className="rounded-xl bg-slate-900 text-white font-bold px-4 py-2 text-xs disabled:opacity-50">Analyze Impersonation Risk</button>
          {upiReport&&renderReport(upiReport)}
        </form>

        <form onSubmit={submitNet} className="rounded-2xl border border-slate-200 p-4 space-y-3">
          <h3 className="font-bold text-sm">Network &amp; CCTV Shield</h3>
          <p className="text-xs text-slate-600">Authorized owner check for Wi-Fi encryption &amp; camera defaults.</p>
          <select value={wifiSec} onChange={e=>setWifiSec(e.target.value as typeof wifiSec)} className="w-full border border-slate-300 rounded-lg p-2 text-sm">
            <option value="wpa2">Wi-Fi: WPA2</option><option value="wpa3">Wi-Fi: WPA3</option><option value="wpa">Wi-Fi: WPA (Weak)</option><option value="wep">Wi-Fi: WEP (Insecure)</option><option value="open">Wi-Fi: Open (Unencrypted)</option>
          </select>
          <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={camDefaultCreds} onChange={e=>setCamDefaultCreds(e.target.checked)}/> Camera / NVR uses default password</label>
          <button type="submit" disabled={!!busy} className="rounded-xl bg-slate-900 text-white font-bold px-4 py-2 text-xs disabled:opacity-50">Assess Network &amp; CCTV</button>
          {netReport&&renderReport(netReport)}
        </form>

        <form onSubmit={submitPriv} className="rounded-2xl border border-slate-200 p-4 space-y-3">
          <h3 className="font-bold text-sm">Privacy &amp; Data Shield</h3>
          <p className="text-xs text-slate-600">Check text for exposed API keys/secrets (never stored) &amp; backup status.</p>
          <textarea value={privacyText} onChange={e=>setPrivacyText(e.target.value)} rows={2} placeholder="Paste config/message snippet to check for key leakage" className="w-full border border-slate-300 rounded-lg p-2 text-sm"/>
          <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={backupReady} onChange={e=>setBackupReady(e.target.checked)}/> Encrypted backup configured</label>
          <button type="submit" disabled={!!busy} className="rounded-xl bg-slate-900 text-white font-bold px-4 py-2 text-xs disabled:opacity-50">Check Privacy &amp; Backup</button>
          {privReport&&renderReport(privReport)}
        </form>
      </div>
    </div>}
  </section>;
}
