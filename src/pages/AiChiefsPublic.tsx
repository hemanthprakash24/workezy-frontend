import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';
import { CheckoutConsentBox } from '../components/CheckoutConsentBox';
import { POLICY_VERSION } from '../config/merchantConfig';
import { startRazorpayCheckout, retryRazorpayVerification } from '../utils/razorpayCheckout';
import { ReferralCodeBox } from '../components/ReferralCodeBox';
import type { VerifyPaymentParams } from '../api/paymentApi';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileBarChart2,
  MessageSquareWarning,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { AI_CHIEFS_CATALOG, formatInr, type FeatureHighlightIcon } from '../data/workezzyCatalog';
import { FaqAccordion, ProductBadge, type FaqItem } from '../components/ui/DesignSystem';

const FEATURE_ICONS: Record<FeatureHighlightIcon, React.ComponentType<{ className?: string }>> = {
  target: Target,
  activity: ClipboardCheck,
  alert: MessageSquareWarning,
  trending: TrendingUp,
  report: FileBarChart2,
  sliders: SlidersHorizontal,
};

const money = (amount:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2,maximumFractionDigits:2}).format(amount);
const AI_CHIEFS_FAQS: FaqItem[] = [
  {
    q: 'Does AI Boardroom require HireSmart to run?',
    a: 'No. AI CEO and AI Chief Sales Officer are standalone products under Workezzy AI Boardroom with independent pricing and workspaces.',
  },
  {
    q: 'Does the AI take major business or employment actions on its own?',
    a: 'No. Scheduled pulse checks and follow-up reminders run automatically, while consequential decisions (terminations, staffing, budget changes, large discounts, contract changes) require human approval.',
  },
  {
    q: 'Can AI CEO and AI Chief Sales Officer work together?',
    a: 'Yes. When both are active for a company, notifications and daily pulse questions are deduplicated automatically.',
  },
];

export const AiChiefsPublic: React.FC = () => {
  const [params]=useSearchParams();
  const navigate=useNavigate();
  const {user,isAuthenticated}=useAuthStore();
  const [billing,setBilling]=useState<'monthly'|'annual'>(()=>params.get('period')==='annual'?'annual':'monthly');
  const [quote,setQuote]=useState<{sku:'ai-ceo'|'ai-cso';period:'monthly'|'annual';bill:{basePriceRupees:number;gstAmountRupees:number;totalAmountRupees:number};checkoutEnabled:boolean;mode:string}|null>(null);
  const [accepted,setAccepted]=useState(false);
  const [quoteLoading,setQuoteLoading]=useState(false);
  const quoteRequest=useRef(false);
  const [readiness,setReadiness]=useState<Record<string,boolean>>({});
  useEffect(()=>{let ok=true;api.get('/payments/ai-chiefs/public-readiness').then(r=>{if(ok&&r.data?.products)setReadiness(r.data.products);}).catch(()=>{});return()=>{ok=false;};},[]);
  const [publicPrices,setPublicPrices]=useState<Record<string,{monthlyPricePaise:number;annualPricePaise:number;available:boolean}>>({});
  useEffect(()=>{let active=true;api.get('/ai-ceo/public-catalog').then(r=>{if(active&&Array.isArray(r.data?.products))setPublicPrices(Object.fromEntries(r.data.products.filter((p:any)=>['ai-ceo','ai-cso'].includes(p.sku)&&Number.isSafeInteger(p.monthlyPricePaise)&&Number.isSafeInteger(p.annualPricePaise)&&p.monthlyPricePaise>0&&p.annualPricePaise>0).map((p:any)=>[p.sku,p])));}).catch(()=>{});return()=>{active=false;};},[]);
  const [busy,setBusy]=useState(false);
  const [retry,setRetry]=useState<VerifyPaymentParams|null>(null);
  const [payMsg, setPayMsg] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);



  const availableChiefs = AI_CHIEFS_CATALOG.filter((c) => c.status === 'Available');
  const plannedChiefs = AI_CHIEFS_CATALOG.filter((c) => c.status === 'Planned');

  const handleDirectPay = async (chiefName:string,chiefId:string,_amountRupees:number) => {
    if (quoteRequest.current || busy || retry) return;
    if (chiefId!=='ai-cso'&&chiefId!=='ai-ceo')return;
    setPayingId(chiefId);setQuote(null);setAccepted(false);setPayMsg(null);
    if(!isAuthenticated||user?.role!=='agency_admin'){navigate('/ai-chiefs/login?purchase='+chiefId+'&period='+billing);return;}
    quoteRequest.current=true;setQuoteLoading(true);
    try{
      const result=await api.get('/payments/ai-chiefs/quote',{params:{sku:chiefId,period:billing}});
      if(result.data.sku!==chiefId||result.data.period!==billing)throw Error('The plan quote could not be verified.');
      setQuote(result.data);
      if(!result.data.checkoutEnabled)setPayMsg(chiefName+' checkout is not yet available. No payment has been taken.');
    }catch(e:any){setPayMsg(e?.response?.data?.message||'Unable to load the business subscription quote.');}
    finally{quoteRequest.current=false;setQuoteLoading(false);}
  };
  useEffect(()=>{const sku=params.get('purchase');if((sku==='ai-cso'||sku==='ai-ceo')&&isAuthenticated&&user?.role==='agency_admin'){void handleDirectPay(sku==='ai-ceo'?'AI CEO':'AI Chief Sales Officer',sku,0);}},[params.get('purchase'),isAuthenticated,user?.id]);
  const paySelected=async()=>{
    if(!quote?.checkoutEnabled||!accepted||busy||retry||quoteLoading)return;
    const sku=quote.sku,period=quote.period;
    setBusy(true);setPayMsg(null);
    await startRazorpayCheckout({
      orderParams:{itemType:'ai_chiefs_subscription',sku,period,policyAccepted:true,policyVersion:POLICY_VERSION},
      description:(sku==='ai-ceo'?'AI CEO':'AI Chief Sales Officer')+' ('+period+')',prefill:{name:user?.fullName,email:user?.email},themeColor:'#4C1D95',
      onSuccess:()=>{setBusy(false);setRetry(null);navigate('/agency/'+sku);},
      onCancel:()=>setBusy(false),
      onError:(message,payload)=>{setBusy(false);setPayMsg(message);if(payload)setRetry(payload);}
    });
  };
  const retrySelected=async()=>{
    if(!retry||busy||!quote)return;
    const sku=quote.sku;setBusy(true);
    await retryRazorpayVerification(retry,()=>{setBusy(false);setRetry(null);navigate('/agency/'+sku);},(message,payload)=>{setBusy(false);setPayMsg(message);if(payload)setRetry(payload);});
  };

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen">
      <SeoHead
        title="AI Boardroom — Your Intelligent Business Leadership Team | Workezzy"
        description="Compare AI CEO and AI Chief Sales Officer in Workezzy AI Boardroom for revenue targets, team performance and sales follow-ups. Review current plan availability."
        canonicalPath="/ai-chiefs"
      />

      {/* Deep Violet & Gold Split-Screen Hero */}
      <section className="bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#6D28D9] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3.5 py-1 text-xs font-bold text-[#FDE68A]">
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Boardroom — Intelligent Business Management</span>
            </div>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
              Your Intelligent Business Leadership Team
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#F3E8FF] leading-relaxed">
              Dedicated AI executive agents with independent workspaces and transparent pricing. Explore AI CEO and AI Chief Sales Officer, and review available subscription plans.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl border border-white/15 bg-white/10 p-1 text-xs font-bold">
                <button
                  type="button"
                  disabled={busy||quoteLoading||!!retry}
                  onClick={() => {setBilling('monthly');setQuote(null);setAccepted(false);}}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    billing === 'monthly' ? 'bg-[#F59E0B] text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  Monthly Pricing
                </button>
                <button
                  type="button"
                  disabled={busy||quoteLoading||!!retry}
                  onClick={() => {setBilling('annual');setQuote(null);setAccepted(false);}}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    billing === 'annual' ? 'bg-[#F59E0B] text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  Annual Pricing (Save 20%)
                </button>
              </div>
              <Link
                to="/packages?category=AI%20Leadership"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
              >
                View Leadership Bundles <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl">
              <img
                src="/images/workezzy/ai-chiefs-showcase.jpg"
                alt="AI Boardroom executive leadership dashboard, revenue target arc, and sales pipeline"
                loading="eager"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Available AI Chiefs */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <ProductBadge theme="aiChiefs">Available products</ProductBadge>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Active AI Boardroom Agents</h2>
          </div>
          <span className="rounded-full bg-[#F3E8FF] border border-[#DDD6FE] px-3 py-1 text-xs font-bold text-[#4C1D95]">
            {availableChiefs.length} AI Boardroom plans
          </span>
        </div>

        <ReferralCodeBox product="ai_chiefs" skuOrPlan={quote?.sku} className="mb-6" />
        {quote && <div className="mb-6 rounded-2xl border border-violet-200 bg-white p-5 space-y-3" aria-live="polite">
          <h3 className="font-bold">{quote.sku==='ai-ceo'?'AI CEO':'AI Chief Sales Officer'} subscription</h3>
          <p>Plan amount: {money(quote.bill.basePriceRupees)} + GST {money(quote.bill.gstAmountRupees)}</p>
          <p className="font-extrabold">Total payable: {money(quote.bill.totalAmountRupees)}</p>
          {quote.mode==='test' && <p>Test payment only. No real money will be collected.</p>}
          {quote.checkoutEnabled && <>
            <CheckoutConsentBox accepted={accepted} onChange={setAccepted} productLabel={quote.sku==='ai-ceo'?'AI CEO':'AI Chief Sales Officer'}/>
            <button type="button" onClick={paySelected} disabled={!accepted||busy||quoteLoading||!!retry||quote?.period!==billing} className="rounded-xl bg-violet-700 px-5 py-2 font-bold text-white disabled:opacity-50">Pay and activate</button>
          </>}
          {retry && <button type="button" onClick={retrySelected} disabled={busy} className="rounded-xl border border-violet-600 px-4 py-2 font-bold text-violet-700">Check payment status</button>}
        </div>}
        {payMsg && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {payMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableChiefs.map((chief) => {
            const publicPricing=publicPrices[chief.id];
            const price = publicPricing?(billing==='monthly'?publicPricing.monthlyPricePaise:publicPricing.annualPricePaise)/100:null;
            return (
              <article
                key={chief.id}
                className="flex flex-col justify-between rounded-3xl border border-[#DDD6FE] bg-white p-7 shadow-xs hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E8FF] px-3 py-1 text-xs font-bold text-[#4C1D95]">
                      <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" /> {chief.role}
                    </span>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      {readiness[chief.id]===true?'Available to purchase':readiness[chief.id]===false?'Checkout pending':'Check plan availability'}
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-extrabold text-slate-900">{chief.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#6D28D9]">{chief.tagline}</p>

                  <div className="mt-5 rounded-2xl border border-[#F3E8FF] bg-[#FAF5FF] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4C1D95]">
                      Independent Pricing
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                      {price===null?'Price in plan review':formatInr(price)}{' '}
                      <span className="text-xs font-semibold text-slate-500">
                        / {billing === 'monthly' ? 'month' : 'year'}
                      </span>
                    </p>
                  </div>

                  {chief.featureHighlights && chief.featureHighlights.length > 0 ? (
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {chief.featureHighlights.map((item) => {
                        const Icon = FEATURE_ICONS[item.icon] || CheckCircle2;
                        return (
                          <div
                            key={item.title}
                            className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3"
                          >
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3E8FF] text-[#4C1D95]">
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 leading-snug">{item.title}</p>
                              <p className="mt-0.5 text-[11px] text-slate-600 leading-relaxed">{item.detail}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <ul className="mt-5 space-y-2 text-xs text-slate-700">
                      {chief.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8B5CF6] mt-0.5" aria-hidden="true" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    aria-expanded={payingId === chief.id}
                    disabled={busy||quoteLoading||!!retry}
                    onClick={() => handleDirectPay(chief.name, chief.id, price??0)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4C1D95] px-4 py-3 text-xs font-bold text-white hover:bg-[#3E167A] transition cursor-pointer disabled:opacity-60"
                  >
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    {price===null?'Review plan':`Review ${formatInr(price)} plan`}
                  </button>
                  <Link
                    to={chief.workspacePath}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF5FF] px-4 py-3 text-xs font-bold text-[#4C1D95] hover:bg-[#F3E8FF] transition"
                  >
                    {chief.workspaceLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/packages?category=AI%20Leadership"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    View Bundles
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Planned AI Chiefs */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Roadmap</p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">Planned Future AI Boardroom Roles</h2>
        </div>

        {payMsg && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {payMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plannedChiefs.map((chief) => (
            <article
              key={chief.id}
              className="rounded-3xl border border-dashed border-slate-300 bg-white p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {chief.role}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                  <Clock className="h-3 w-3" aria-hidden="true" /> Planned
                </span>
              </div>
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">{chief.name}</h3>
              <p className="mt-1 text-xs font-semibold text-slate-600">{chief.tagline}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ & Support */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">AI Boardroom FAQ</h2>
        <FaqAccordion items={AI_CHIEFS_FAQS} />
        <div className="text-center text-xs text-slate-500">
          Need help configuring AI Boardroom for your team?{' '}
          <Link to="/contact" className="font-bold text-[#4C1D95] hover:underline">
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AiChiefsPublic;
