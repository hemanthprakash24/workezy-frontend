import React,{useState} from 'react';
import { Link,useNavigate,useSearchParams } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { agencyApi } from '../api/agencyApi';
import { useAuthStore } from '../store/authStore';
import { SeoHead } from '../components/SeoHead';
import { ForgotPasswordModal } from '../components/ForgotPasswordModal';
import { getAiChiefsLoginDestination } from '../utils/aiChiefsNavigation';
export function AiChiefsBusinessLogin(){
  const [params]=useSearchParams(); const period=params.get('period')==='annual'?'annual':'monthly';
  const workspace=params.get('workspace');
  const isWorkspace=workspace==='ai-ceo'||workspace==='ai-cso'||workspace==='my-work';
  const destination=getAiChiefsLoginDestination(workspace,period,params.get('purchase'),params.get('bundle'));
  const navigate=useNavigate();const setAuth=useAuthStore(s=>s.setAuth);
  const [register,setRegister]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [method,setMethod]=useState<'password'|'otp'>('password');
  const [otp,setOtp]=useState(''),[otpSent,setOtpSent]=useState(false),[notice,setNotice]=useState(''),[forgot,setForgot]=useState(false);
  const changeMode=(value:boolean)=>{setRegister(value);setError('');setNotice('');setPassword('');setOtp('');setOtpSent(false);setMethod('password');};
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[owner,setOwner]=useState(''),[phone,setPhone]=useState(''),[city,setCity]=useState(''),[consent,setConsent]=useState(false);
  const sendOtp=async()=>{const normalized=email.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)){setError('Enter your registered business email.');return;}setBusy(true);setError('');setNotice('');try{await authApi.sendOtp({email:normalized});setOtpSent(true);setNotice('If the email is registered, a sign-in code has been sent. Check your inbox and spam folder.');}catch(err:any){setError(err?.response?.data?.message||'Could not request a sign-in code.');}finally{setBusy(false);}};
  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();setBusy(true);setError('');setNotice('');
    try{
      if(register&&!consent)throw new Error('Accept the account policies before registering.');
      const r=register?await agencyApi.registerAiChiefs({name,officialEmail:email.trim().toLowerCase(),phone,city,adminFullName:owner,password,policyAccepted:true}):await authApi.login({email:email.trim().toLowerCase(),...(method==='otp'?{otpCode:otp.trim()}:{password})});
      if(!r.data?.success || !r.data.token || (r.data.user?.role!=='agency_admin' && !(isWorkspace && r.data.user?.role==='recruiter')))throw new Error(isWorkspace?'Use a Workezzy business account.':'Use a verified business owner account.');
      setAuth(r.data.token,r.data.user);navigate(destination,{replace:true});
    }catch(err:any){const status=err?.response?.status;if(register&&(status===409||status===400&&/already exists/i.test(err?.response?.data?.message||''))){changeMode(false);setError('An account already exists. Sign in or reset your password below.');}else if(status===429){const seconds=Number(err?.response?.data?.retryAfterSeconds||900);setError('Too many attempts. Wait about '+Math.max(1,Math.ceil(seconds/60))+' minutes or use Forgot Password.');}else{setError(err?.response?.data?.message||err?.message||'Sign-in failed.');}}finally{setBusy(false);}
  };
  const input='w-full rounded-xl border border-slate-300 p-3 text-sm';
  return <main className="min-h-screen bg-[#F8FAFC] px-4 py-12">
    <SeoHead title="AI Boardroom Business Account | Workezzy" description="Sign in to your independent AI Boardroom business workspace." canonicalPath="/ai-chiefs/login" robots="noindex, nofollow"/>
    <section className="mx-auto max-w-lg rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
      <Link to="/ai-chiefs" className="text-sm text-violet-700">Back to AI Boardroom</Link>
      <h1 className="text-2xl font-extrabold">{register?'Create your business account':'Sign in to AI Boardroom'}</h1>
      <p className="text-sm text-slate-600">{isWorkspace?'Sign in to access your AI Boardroom workspace.':'A Workezzy business account is required before payment.'} No HireSmart subscription required.</p>
      <button type="button" className="text-violet-700 font-semibold" onClick={()=>changeMode(!register)}>{register?'Already registered? Sign in':'New business? Create account'}</button>
      {!register&&<div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1" aria-label="Sign-in method">
        <button type="button" aria-pressed={method==='password'} onClick={()=>{setMethod('password');setError('');setNotice('');setOtpSent(false);}} className={`rounded-lg py-2 text-sm font-semibold ${method==='password'?'bg-white shadow text-violet-800':'text-slate-600'}`}>Password Login</button>
        <button type="button" aria-pressed={method==='otp'} onClick={()=>{setMethod('otp');setPassword('');setError('');setNotice('');}} className={`rounded-lg py-2 text-sm font-semibold ${method==='otp'?'bg-white shadow text-violet-800':'text-slate-600'}`}>OTP Login</button>
      </div>}
      <form className="space-y-3" onSubmit={submit}>
        {register&&<>
          <label className="block text-sm">Business name<input className={input} value={name} onChange={e=>setName(e.target.value)} required/></label>
          <label className="block text-sm">Owner full name<input className={input} value={owner} onChange={e=>setOwner(e.target.value)} required/></label>
          <label className="block text-sm">Phone<input className={input} value={phone} onChange={e=>setPhone(e.target.value)} required type="tel"/></label>
          <label className="block text-sm">City<input className={input} value={city} onChange={e=>setCity(e.target.value)} required/></label>
        </>}
        <label className="block text-sm">Official business email<input className={input} value={email} onChange={e=>{setEmail(e.target.value);setOtpSent(false);setOtp('');setNotice('');}} required type="email" autoComplete="username"/></label>
        {(register||method==='password')?<div className="space-y-1"><label className="block text-sm">Password<input className={input} value={password} onChange={e=>setPassword(e.target.value)} required type="password" minLength={register?8:undefined} autoComplete={register?'new-password':'current-password'}/></label>{!register&&<button type="button" className="w-full text-right text-sm font-semibold text-violet-700 hover:underline" onClick={()=>setForgot(true)}>Forgot Password?</button>}</div>:<><button type="button" disabled={busy} className="rounded-lg border border-violet-300 px-4 py-2 text-sm font-semibold text-violet-700 disabled:opacity-50" onClick={sendOtp}>{otpSent?'Resend OTP':'Send OTP'}</button>{otpSent&&<label className="block text-sm">Email verification code<input className={input} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} required pattern="[0-9]{6}" inputMode="numeric" autoComplete="one-time-code"/></label>}<button type="button" onClick={()=>setForgot(true)} className="block text-sm font-semibold text-violet-700 hover:underline">Forgot Password?</button></>}
        {register&&<label className="flex gap-2 items-start text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>I accept the <Link to="/terms-and-conditions" target="_blank" className="text-indigo-700 underline">Terms</Link> and <Link to="/privacy-policy" target="_blank" className="text-indigo-700 underline">Privacy Policy</Link>.</span></label>}
        {notice&&<p role="status" className="text-sm text-emerald-700">{notice}</p>}
        {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy||(register&&!consent)||(!register&&method==='otp'&&(!otpSent||otp.length!==6))} className="w-full rounded-xl bg-violet-700 px-4 py-3 text-white font-bold disabled:opacity-50">{busy?'Please wait...':register?'Create business account':isWorkspace?'Sign in to workspace':'Sign in and review plan'}</button>
      </form>
    </section>
    <ForgotPasswordModal isOpen={forgot} onClose={()=>setForgot(false)} defaultEmail={email}/>
  </main>;
}
