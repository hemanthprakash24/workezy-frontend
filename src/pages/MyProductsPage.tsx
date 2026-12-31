import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Briefcase, Layers, Package, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { DivisionId, WORK_DIVISIONS } from '../data/workezzyCatalog';
import { useAuthStore } from '../store/authStore';
import api from '../api/client';
import cyberCustomerApi from '../api/cyberCustomerApi';
import {getCyberCustomerSession,onCyberCustomerSessionChange} from '../store/cyberCustomerSession';

interface MyProductsPageProps {
  purchasedDivisions?: DivisionId[];
}

type ProductAccountScope='agency'|'cyber_customer';
interface ProductAccess {
  accountScope?: ProductAccountScope;
  division:DivisionId; productCode:string; access:'account_access'|'subscription'|'bundle';
  workspacePath:string; expiresAt?:string|null;
}
export function filterVerifiedProducts(rows:unknown):ProductAccess[]{
  if(!Array.isArray(rows))return [];
  const allowed:Record<string,{division:DivisionId;workspacePath:string}>={
    hiresmart:{division:'hiresmart',workspacePath:'/agency'},
    'ai-ceo':{division:'ai_chiefs',workspacePath:'/agency/ai-ceo'},
    'ai-cso':{division:'ai_chiefs',workspacePath:'/agency/ai-cso'},
    cybershield:{division:'cybershield',workspacePath:'/cybershield/dashboard'},
  };
  return rows.flatMap((row:any)=>{
    const definition=row && Object.prototype.hasOwnProperty.call(allowed,row.productCode)?allowed[row.productCode]:null;
    if(!definition || definition.division!==row.division || !['account_access','subscription','bundle'].includes(row.access))return [];
    if(row.expiresAt && (!Number.isFinite(Date.parse(row.expiresAt))||Date.parse(row.expiresAt)<=Date.now()))return [];
    return [{...definition,productCode:row.productCode,access:row.access,expiresAt:row.expiresAt} as ProductAccess];
  }).filter((row,i,all)=>all.findIndex(x=>x.productCode===row.productCode)===i);
}
export function filterScopedProducts(data:unknown,scope:ProductAccountScope):ProductAccess[]{
  const reply=data as {subscriberKind?:string;activeProducts?:unknown}|null;
  const expectedKind=scope==='agency'?'agency':'customer';
  if(reply?.subscriberKind!==expectedKind)return [];
  return filterVerifiedProducts(reply.activeProducts)
    .filter(row=>scope==='cyber_customer'?row.division==='cybershield':row.division!=='cybershield')
    .map(row=>({...row,accountScope:scope}));
}
const DIVISION_ICON: Record<DivisionId, React.ElementType> = {
  cybershield: ShieldCheck,
  ai_chiefs: Bot,
  hiresmart: Briefcase,
};

export const MyProductsPage: React.FC<MyProductsPageProps> = ({ purchasedDivisions }) => {
  const { user, isAuthenticated, token }=useAuthStore();
  const agencyToken=isAuthenticated&&user&&['agency_admin','recruiter'].includes(user.role)?token:null;
  const [cyberToken,setCyberToken]=React.useState(()=>getCyberCustomerSession());
  const [agencyProducts,setAgencyProducts]=React.useState<{token:string|null;rows:ProductAccess[]}>({token:null,rows:[]});
  const [cyberProducts,setCyberProducts]=React.useState<{token:string|null;rows:ProductAccess[]}>({token:null,rows:[]});
  const [agencyLoading,setAgencyLoading]=React.useState(false);
  const [cyberLoading,setCyberLoading]=React.useState(false);
  const [agencyError,setAgencyError]=React.useState('');
  const [cyberError,setCyberError]=React.useState('');
  useEffect(()=>onCyberCustomerSessionChange(()=>setCyberToken(getCyberCustomerSession())),[]);
  useEffect(()=>{
    let cancelled=false;
    setAgencyProducts({token:null,rows:[]});setAgencyError('');
    if(!agencyToken){setAgencyLoading(false);return;}
    setAgencyLoading(true);
    api.get('/packages/my-products',{headers:{Authorization:'Bearer '+agencyToken}})
      .then(({data})=>{if(!cancelled){setAgencyProducts({token:agencyToken,rows:filterScopedProducts(data,'agency')});setAgencyLoading(false);}})
      .catch(()=>{if(!cancelled){setAgencyProducts({token:null,rows:[]});setAgencyError('Could not verify business account access. Sign in to HireSmart or AI Boardroom.');setAgencyLoading(false);}});
    return ()=>{cancelled=true;};
  },[agencyToken,user?.id]);
  useEffect(()=>{
    let cancelled=false;
    setCyberProducts({token:null,rows:[]});setCyberError('');
    if(!cyberToken){setCyberLoading(false);return;}
    setCyberLoading(true);
    cyberCustomerApi.get('/packages/my-products',{headers:{Authorization:'Bearer '+cyberToken}})
      .then(({data})=>{if(!cancelled&&getCyberCustomerSession()===cyberToken){setCyberProducts({token:cyberToken,rows:filterScopedProducts(data,'cyber_customer')});setCyberLoading(false);}})
      .catch(()=>{if(!cancelled){setCyberProducts({token:null,rows:[]});setCyberError('Could not verify Cyber THaD access. Sign in to your Cyber THaD account.');setCyberLoading(false);}});
    return ()=>{cancelled=true;};
  },[cyberToken]);
  // Each account is verified independently. Sharing an email creates no link between accounts.
  const products=[...(agencyToken&&agencyProducts.token===agencyToken?agencyProducts.rows:[]),...(cyberToken&&cyberProducts.token===cyberToken?cyberProducts.rows:[])];
  const loading=agencyLoading||cyberLoading;
  // Explicit injected fixtures only; the public route never supplies this prop.
  const activeProducts:ProductAccess[]=purchasedDivisions?purchasedDivisions.map(division=>({division,productCode:division,access:'subscription' as const,workspacePath:WORK_DIVISIONS[division].workspacePath})):products;
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="My Products — Workezzy Product Switcher"
        description="Neutral product switcher for your purchased Workezzy divisions: Cyber THaD, AI Boardroom, and HireSmart."
        canonicalPath="/my-products"
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Workezzy Product Switcher</span>
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
                My Products
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Your product access is checked independently for each signed-in account.
              </p>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              <Package className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Browse Workezzy Packages
            </Link>
          </div>
        </header>

        {agencyError && <p role="alert" className="text-red-700">{agencyError}</p>}
        {cyberError && <p role="alert" className="text-red-700">{cyberError}</p>}
        {loading && <p role="status">Checking verified product access...</p>}
        {activeProducts.length > 0 ? (
          <section aria-label="Purchased divisions" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeProducts.map((product) => { const divId=product.division;
              const meta = WORK_DIVISIONS[divId];
              const Icon = DIVISION_ICON[divId];
              return (
                <article
                  key={(product.accountScope||'fixture')+':'+product.productCode}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-800">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {product.access === 'account_access' ? 'Account access' : 'Active subscription'}
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-extrabold text-slate-900">{product.productCode === 'ai-cso' ? 'AI Chief Sales Officer' : product.productCode === 'ai-ceo' ? 'AI CEO' : meta.name}</h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{meta.description}</p>
                    {product.accountScope && <p className="mt-2 text-xs font-semibold text-slate-600">{product.accountScope==='cyber_customer'?'Cyber THaD account':'Workezzy business account'}</p>}
                  </div>
                  <Link
                    to={product.workspacePath}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white hover:bg-slate-800 transition"
                  >
                    Open {product.productCode === 'ai-cso' ? 'AI CSO' : product.productCode === 'ai-ceo' ? 'AI CEO' : meta.shortName} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </section>
        ) : !loading ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">No Active Division Selected Yet</h2>
            <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-600">
              Your workspace stays completely neutral — we only show verified product access. Explore our divisions or sign in to view your active subscriptions.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/cybershield/dashboard"
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                Sign in to Cyber THaD
              </Link>
              <Link
                to="/ai-chiefs"
                className="rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700 transition"
              >
                Explore AI Boardroom
              </Link>
              <Link
                to="/hiresmart"
                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 transition"
              >
                Explore HireSmart
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
};
