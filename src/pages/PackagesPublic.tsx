import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Package, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FaqAccordion, type FaqItem } from '../components/ui/DesignSystem';



const PACKAGE_FAQS: FaqItem[] = [
  {
    q: 'Are package prices and discounts fixed?',
    a: 'All published packages reflect Super Admin configured regular and discounted INR pricing with transparent savings.',
  },
  {
    q: 'Can I switch or upgrade my bundle later?',
    a: 'You can contact support for custom enterprise bundles. Online bundle checkout opens only after independent product activation is verified.',
  },
];
import {
  formatInr,

  PACKAGE_CATEGORIES,
  PackageCategory,
  WORK_DIVISIONS,
  WorkezzyPackage,
} from '../data/workezzyCatalog';
import { packagesApi, type OwnerBundleQuote, type ServerBundle } from '../api/packagesApi';
import { useAuthStore } from '../store/authStore';
import { POLICY_VERSION } from '../config/merchantConfig';
import { startRazorpayCheckout, retryRazorpayVerification } from '../utils/razorpayCheckout';
import { ReferralCodeBox } from '../components/ReferralCodeBox';
import type { VerifyPaymentParams } from '../api/paymentApi';

interface PackagesPublicProps {
  initialPackages?: WorkezzyPackage[];
}

export const PackagesPublic: React.FC<PackagesPublicProps> = ({ initialPackages }) => {
  const [searchParams] = useSearchParams();
  const initialCatParam = searchParams.get('category');
  const validInitialCat =
    initialCatParam && (PACKAGE_CATEGORIES as readonly string[]).includes(initialCatParam)
      ? (initialCatParam as PackageCategory)
      : 'All';
  const [selectedCategory, setSelectedCategory] = useState<'All' | PackageCategory>(validInitialCat);
  const [payingPkgId, setPayingPkgId] = useState<string | null>(null);
  const [payFeedback, setPayFeedback] = useState<string | null>(null);



  const [serverPackages,setServerPackages]=useState<WorkezzyPackage[]>([]);
  const [loading,setLoading]=useState(!initialPackages);
  const [catalogError,setCatalogError]=useState('');
  useEffect(()=>{
    if(initialPackages)return;
    let cancelled=false;
    setLoading(true);
    packagesApi.publicList().then(rows=>{if(!cancelled){setServerPackages(rows);setLoading(false);}})
      .catch(()=>{if(!cancelled){setCatalogError('Catalogue temporarily unavailable. Please try again later.');setLoading(false);}});
    return ()=>{cancelled=true;};
  },[initialPackages]);

  const {user,isAuthenticated}=useAuthStore();
  const [ownerQuote,setOwnerQuote]=useState<OwnerBundleQuote|null>(null);
  const [signInBundle,setSignInBundle]=useState<string|null>(null);
  const [accepted,setAccepted]=useState(false);
  const [busy,setBusy]=useState(false);
  const [quoteLoading,setQuoteLoading]=useState(false);
  const [retry,setRetry]=useState<VerifyPaymentParams|null>(null);
  const [paid,setPaid]=useState(false);
  const quoteRequest=useRef(false);
  const autoQuote=useRef('');
  const allPackages=useMemo(()=>(initialPackages??serverPackages).filter(p=>p.status==='published'),[initialPackages,serverPackages]);

  const handlePayPackage=async(pkg:WorkezzyPackage)=>{
    if(quoteRequest.current||busy||retry)return;
    quoteRequest.current=true;setQuoteLoading(true);setPayingPkgId(pkg.id);setOwnerQuote(null);setSignInBundle(null);setAccepted(false);setPaid(false);setPayFeedback('Checking the current server quote...');
    try{
      const publicQuote=await packagesApi.quote(pkg.id);
      const summary=pkg.name+' - INR '+(publicQuote.totalPayablePaise/100).toFixed(2)+' inclusive of GST. ';
      if(!publicQuote.checkoutAvailable){setPayFeedback(summary+publicQuote.checkoutReason);return;}
      if(!isAuthenticated||user?.role!=='agency_admin'){
        setSignInBundle(pkg.id);setPayFeedback(summary+'Sign in with a business owner account to confirm eligibility.');return;
      }
      const result=await packagesApi.ownerQuote(pkg.id);
      if(result.quote.packageId!==pkg.id||!Number.isSafeInteger(result.quote.totalPaise)||!/^[a-f0-9]{64}$/.test(result.quote.reviewToken))throw new Error('Package quote mismatch.');
      if(!result.checkoutAvailable){setPayFeedback(summary+result.checkoutReason);return;}
      setOwnerQuote(result.quote);setPayFeedback('Review the native product subscription terms and total before paying.');
    }catch(e:any){setPayFeedback(e?.response?.data?.message||e?.message||'Server quote unavailable. No payment has been taken.');}
    finally{quoteRequest.current=false;setQuoteLoading(false);}
  };
  useEffect(()=>{
    const id=searchParams.get('bundle');
    if(!id||!isAuthenticated||user?.role!=='agency_admin'||autoQuote.current===id)return;
    const pkg=allPackages.find(p=>p.id===id);
    if(pkg){autoQuote.current=id;void handlePayPackage(pkg);}
  },[searchParams.get('bundle'),allPackages,isAuthenticated,user?.id]);
  const onVerified=()=>{setBusy(false);setRetry(null);setPaid(true);setOwnerQuote(null);setPayFeedback('Payment verified. Selected AI Boardroom subscriptions are active. Open My Products to use them.');};
  const startBundleCheckout=async()=>{
    if(!ownerQuote||!accepted||busy||retry||quoteLoading||!isAuthenticated||user?.role!=='agency_admin')return;
    const q=ownerQuote;setBusy(true);setPayFeedback(null);
    await startRazorpayCheckout({
      orderParams:{itemType:'workezzy_bundle',bundleId:q.packageId,bundleVersion:q.packageVersion,quotedTotalPaise:q.totalPaise,bundleReviewToken:q.reviewToken,policyAccepted:true,policyVersion:POLICY_VERSION},
      description:'Workezzy AI Boardroom bundle ('+q.period+')',prefill:{name:user?.fullName,email:user?.email},themeColor:'#4C1D95',
      onSuccess:onVerified,onCancel:()=>setBusy(false),
      onError:(message,payload)=>{setBusy(false);setPayFeedback(message);if(payload)setRetry(payload);}
    });
  };
  const retryBundleCheckout=async()=>{
    if(!retry||busy)return;
    setBusy(true);
    await retryRazorpayVerification(retry,onVerified,(message,payload)=>{setBusy(false);setPayFeedback(message);if(payload)setRetry(payload);});
  };
  const filteredPackages = useMemo(() => {
    if (selectedCategory === 'All') return allPackages;
    return allPackages.filter((pkg) => pkg.category === selectedCategory);
  }, [allPackages, selectedCategory]);

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen">
      <SeoHead
        title="Workezzy Packages — Combination Bundles & Savings"
        description="Compare published Workezzy combination packages across Personal, Family, Shop, Manufacturing, Enterprise, Recruitment, and AI Leadership."
        canonicalPath="/packages"
      />

      {/* Corporate Gradient Header */}
      <section className="bg-gradient-to-br from-[#10162F] via-[#1E2554] to-[#4C1D95] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-1 text-xs font-bold text-indigo-200">
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Workezzy Combination Packages</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Packages Built for Life &amp; Business
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-300">
            Explore configured bundles and transparent billing. Online checkout currently supports verified AI Boardroom combinations; cross-business offers remain review-only.
          </p>
        </div>
      </section>

      {/* Category Filter Bar */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Package categories">
          {(['All', ...PACKAGE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Package Cards */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {payFeedback && (
          <div className="mb-6 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-900">
            {payFeedback}
          </div>
        )}
        {signInBundle && <Link to={'/ai-chiefs/login?bundle='+encodeURIComponent(signInBundle)} className="mb-4 inline-flex rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white">Sign in as business owner</Link>}
        {ownerQuote && <section aria-label="Verified bundle quote" className="mb-6 rounded-3xl border border-indigo-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-extrabold">Your verified bundle quote</h2>
          <p className="text-sm">Billing: {ownerQuote.period === 'annual' ? 'Annual (12 months)' : 'Monthly (1 month)'}. Only the selected products are activated.</p>
          <ul className="text-sm space-y-2">{ownerQuote.lines.map(line=><li key={line.sku} className="flex justify-between gap-2">
            <span><strong>{line.item.label}</strong>{line.maxEmployees ? ' / Up to '+line.maxEmployees+' employees' : ''}</span><span>INR {(line.basePaise/100).toFixed(2)}</span>
          </li>)}</ul>
          <dl className="text-sm space-y-1 border-t pt-3">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>INR {(ownerQuote.basePaise/100).toFixed(2)}</dd></div>
            <div className="flex justify-between"><dt>GST</dt><dd>INR {(ownerQuote.taxPaise/100).toFixed(2)}</dd></div>
            <div className="flex justify-between font-bold text-base"><dt>Total payable</dt><dd>INR {(ownerQuote.totalPaise/100).toFixed(2)}</dd></div>
          </dl>
          <label className="flex gap-2 text-sm items-start"><input type="checkbox" checked={accepted} disabled={busy||!!retry} onChange={e=>setAccepted(e.target.checked)} /> <span>I accept the current <Link to="/terms-and-conditions" target="_blank" className="underline">Terms</Link>, <Link to="/privacy-policy" target="_blank" className="underline">Privacy Policy</Link> and <Link to="/refund-policy" target="_blank" className="underline">Refund Policy</Link>.</span></label>
          <ReferralCodeBox product="ai_chiefs" skuOrPlan={ownerQuote.packageId} />
          <button type="button" disabled={!accepted||busy||quoteLoading||!!retry} onClick={()=>void startBundleCheckout()} className="rounded-xl bg-violet-700 px-5 py-3 font-bold text-white disabled:opacity-50">{busy?'Processing...':'Pay INR '+(ownerQuote.totalPaise/100).toFixed(2)}</button>
        </section>}
        {retry&&<button type="button" onClick={()=>void retryBundleCheckout()} disabled={busy} className="mb-4 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white">Retry payment verification (do not pay again)</button>}
        {paid&&<Link to="/my-products" className="mb-4 inline-flex rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white">Open activated products</Link>}
        {loading ? (<p role="status" className="p-6">Loading approved packages...</p>) : catalogError ? (<p role="alert" className="p-6 text-red-700">{catalogError}</p>) : filteredPackages.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No published packages in the {selectedCategory} category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => {
              const savingsInr = Math.max(0, pkg.regularPriceInr - pkg.discountedPriceInr);
              return (
                <article
                  key={pkg.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-[11px] font-bold text-indigo-800">
                        {pkg.category}
                      </span>
                      {pkg.badge && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          <Sparkles className="h-3 w-3" aria-hidden="true" /> {pkg.badge}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 text-xl font-extrabold text-slate-900">{pkg.name}</h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{pkg.description}</p>

                    {typeof (pkg as Partial<ServerBundle>).checkoutAvailable === 'boolean' && <p className="mt-3 rounded-xl bg-slate-100 p-3 text-xs text-slate-700">{(pkg as Partial<ServerBundle>).checkoutAvailable ? 'Checkout available for eligible business owners after server quote.' : (pkg as Partial<ServerBundle>).checkoutReason}</p>}
                    {/* Pricing Block */}
                    <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="text-xs text-slate-400 line-through mr-2">
                            {formatInr(pkg.regularPriceInr)}
                          </span>
                          <span className="text-2xl font-extrabold text-slate-900">
                            {formatInr(pkg.discountedPriceInr)}
                          </span>
                        </div>
                        <span className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                          {pkg.billingPeriod}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-bold text-emerald-700">
                        Save {formatInr(savingsInr)} ({pkg.discountPercent.toFixed(0)}% off)
                      </p>
                    </div>

                    {/* Divisions */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {pkg.divisions.map((divId) => (
                        <span
                          key={divId}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                        >
                          {WORK_DIVISIONS[divId].shortName}
                        </span>
                      ))}
                    </div>

                    {/* Entitlements */}
                    <ul className="mt-4 space-y-2 text-xs text-slate-700">
                      {pkg.products.map((prod) => (
                        <li key={prod.productId} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            <strong className="text-slate-900">{prod.name}</strong> — {prod.entitlement}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      aria-expanded={payingPkgId === pkg.id}
                      disabled={busy||quoteLoading||!!retry} onClick={() => void handlePayPackage(pkg)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6246EA] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5237D6] transition cursor-pointer disabled:opacity-60"
                    >
                      <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                      {`Review ${formatInr(pkg.discountedPriceInr)} plan`}
                    </button>
                    <Link
                      to="/my-products"
                      className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      My Products
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Side-by-Side Comparison */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs overflow-x-auto">
          <h2 className="text-xl font-extrabold text-slate-900 mb-4">Package Comparison</h2>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Divisions</th>
                <th className="py-3 pr-4">Billing Period</th>
                <th className="py-3 pr-4">Regular Price</th>
                <th className="py-3 pr-4">Discounted Price</th>
                <th className="py-3">You Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPackages.map((pkg) => {
                const savingsInr = Math.max(0, pkg.regularPriceInr - pkg.discountedPriceInr);
                return (
                  <tr key={pkg.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-bold text-slate-900">{pkg.name}</td>
                    <td className="py-3 pr-4 text-slate-700">{pkg.category}</td>
                    <td className="py-3 pr-4 text-slate-700">
                      {pkg.divisions.map((d) => WORK_DIVISIONS[d].shortName).join(' + ')}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{pkg.billingPeriod}</td>
                    <td className="py-3 pr-4 line-through text-slate-400">{formatInr(pkg.regularPriceInr)}</td>
                    <td className="py-3 pr-4 font-extrabold text-slate-900">{formatInr(pkg.discountedPriceInr)}</td>
                    <td className="py-3 font-bold text-emerald-700">{formatInr(savingsInr)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Packages FAQ & Support */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">Packages FAQ</h2>
        <FaqAccordion items={PACKAGE_FAQS} />
        <div className="text-center text-xs text-slate-500">
          Looking for a custom multi-division plan?{' '}
          <Link to="/contact" className="font-bold text-[#6246EA] hover:underline">
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
};
