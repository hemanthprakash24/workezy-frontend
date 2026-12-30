import React,{useState} from 'react';
import { Link,useNavigate,useSearchParams } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { agencyApi } from '../api/agencyApi';
import { useAuthStore } from '../store/authStore';
import { SeoHead } from '../components/SeoHead';
import { getAiChiefsLoginDestination } from '../utils/aiChiefsNavigation';
export function AiChiefsBusinessLogin(){
  const [params]=useSearchParams(); const period=params.get('period')==='annual'?'annual':'monthly';
  const workspace=params.get('workspace');
  const isWorkspace=workspace==='ai-ceo'||workspace==='ai-cso';
  const destination=getAiChiefsLoginDestination(workspace,period,params.get('purchase'));
  const navigate=useNavigate();const setAuth=useAuthStore(s=>s.setAuth);
  const [register,setRegister]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[owner,setOwner]=useState(''),[phone,setPhone]=useState(''),[city,setCity]=useState(''),[consent,setConsent]=useState(false);
  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();setBusy(true);setError('');
    try{
      if(register&&!consent)throw new Error('Accept the account policies before registering.');
      const r=register?await agencyApi.registerAiChiefs({name,officialEmail:email.trim().toLowerCase(),phone,city,adminFullName:owner,password,policyAccepted:true}):await authApi.login({email:email.trim().toLowerCase(),password});
      if(!r.data?.success || !r.data.token || (r.data.user?.role!=='agency_admin' && !(isWorkspace && r.data.user?.role==='recruiter')))throw new Error(isWorkspace?'Use a Workezzy business account.':'Use a verified business owner account.');
      setAuth(r.data.token,r.data.user);navigate(destination,{replace:true});
    }catch(err:any){setError(err?.response?.data?.message||err?.message||'Sign-in failed.');}finally{setBusy(false);}
  };
  const input='w-full rounded-xl border border-slate-300 p-3 text-sm';
  return <main className="min-h-screen bg-[#F8FAFC] px-4 py-12">
    <SeoHead title="AI Chiefs Business Account | Workezzy" description="Sign in to your independent AI Chiefs business workspace." canonicalPath="/ai-chiefs/login" robots="noindex, nofollow"/>
    <section className="mx-auto max-w-lg rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
      <Link to="/ai-chiefs" className="text-sm text-violet-700">Back to AI Chiefs</Link>
      <h1 className="text-2xl font-extrabold">{register?'Create your business account':'Sign in to AI Chiefs'}</h1>
      <p className="text-sm text-slate-600">{isWorkspace?'Sign in to access your AI Chiefs workspace.':'A Workezzy business account is required before payment.'} No HireSmart subscription required.</p>
      <button type="button" className="text-violet-700 font-semibold" onClick={()=>{setRegister(!register);setError('');}}>{register?'Already registered? Sign in':'New business? Create account'}</button>
      <form className="space-y-3" onSubmit={submit}>
        {register&&<>
          <label className="block text-sm">Business name<input className={input} value={name} onChange={e=>setName(e.target.value)} required/></label>
          <label className="block text-sm">Owner full name<input className={input} value={owner} onChange={e=>setOwner(e.target.value)} required/></label>
          <label className="block text-sm">Phone<input className={input} value={phone} onChange={e=>setPhone(e.target.value)} required type="tel"/></label>
          <label className="block text-sm">City<input className={input} value={city} onChange={e=>setCity(e.target.value)} required/></label>
        </>}
        <label className="block text-sm">Official business email<input className={input} value={email} onChange={e=>setEmail(e.target.value)} required type="email" autoComplete="username"/></label>
        <label className="block text-sm">Password<input className={input} value={password} onChange={e=>setPassword(e.target.value)} required type="password" minLength={register?8:undefined} autoComplete={register?'new-password':'current-password'}/></label>
        {register&&<label className="flex gap-2 items-start text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>I accept the <Link to="/terms-and-conditions" target="_blank" className="text-indigo-700 underline">Terms</Link> and <Link to="/privacy-policy" target="_blank" className="text-indigo-700 underline">Privacy Policy</Link>.</span></label>}
        {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy||(register&&!consent)} className="w-full rounded-xl bg-violet-700 px-4 py-3 text-white font-bold disabled:opacity-50">{busy?'Please wait...':register?'Create business account':isWorkspace?'Sign in to workspace':'Sign in and review plan'}</button>
      </form>
    </section>
  </main>;
}
