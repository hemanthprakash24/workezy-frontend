import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Link2,
  FileText,
  Megaphone,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ArrowRight,
  XCircle,
} from 'lucide-react';
import { agencyApi } from '../../api/agencyApi';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import type { VerifyPaymentParams } from '../../api/paymentApi';
import { retryRazorpayVerification, startRazorpayCheckout } from '../../utils/razorpayCheckout';
import { ReferralCodeBox } from '../../components/ReferralCodeBox';

export const HireSmartServices: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [source,setSource]=useState<'external_app'|'private_cv'>('external_app');
  const [selectedReqId, setSelectedReqId] = useState<string>('');
  const [modalMode, setModalMode] = useState<'reveal' | 'screening' | null>(null);
  const [selection, setSelection] = useState<{ name: string; credits: number; basePrice: number; packageType: string } | null>(null);
  const [quantity, setQuantity] = useState('1');
  const count = Number(quantity);
  const validCount = /^\d+$/.test(quantity) && count >= 1 && count <= 100;
  const closePackages = () => {
    setModalMode(null);
    setSelection(null);
    setQuantity('1');
  };
  const [busy, setBusy] = useState(false);
  const [pending,setPending]=useState<VerifyPaymentParams>();
  const retry=async()=>{
    if(!pending)return;
    await retryRazorpayVerification(pending,async()=>{
      setPending(undefined);
      setBanner({type:'success',text:'Verified payment received.'});
      await loadData();
    },(text,payload)=>{
      setPending(payload);
      setBanner({type:'error',text});
    });
  };
  const [banner, setBanner] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  const loadData = async () => {
    try {
      const sumRes = await agencyApi.getCreditsSummary();
      if (sumRes.data?.success) setSummary(sumRes.data);
      if (![...(sumRes.data?.revealPackages ?? []), ...(sumRes.data?.screeningSummary?.lots ?? [])].some(p => p.pendingAssignment)) return;
      const reqRes = await agencyApi.getRequirements();
      if (reqRes.data?.success) {
        const reqs = reqRes.data.requirements || [];
        setRequirements(reqs);
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Unable to load HireSmart Services.' });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pricing = summary?.pricing;
  const gstRate = Number(pricing?.gstRatePercent ?? 18);
  const subtotal = (selection?.basePrice ?? 0) * (validCount ? count : 0);
  const tax = Math.round(subtotal * (gstRate / 100) * 100) / 100;
  const inr = (amount: number) => amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
  const revealPkgs: any[] = pricing?.revealPackages || [
    { packageType: 'pkg_10', name: 'Starter', credits: 10, basePrice: 399 },
    { packageType: 'pkg_30', name: 'Growth', credits: 30, basePrice: 999 },
    { packageType: 'pkg_50', name: 'Professional', credits: 50, basePrice: 1249 },
    { packageType: 'pkg_100', name: 'Agency', credits: 100, basePrice: 1999 },
  ];
  const screeningPkgs: any[] = pricing?.screeningPackages || [
    { packageType: 'screen_50', name: 'Starter', credits: 50, basePrice: 499 },
    { packageType: 'screen_100', name: 'Growth', credits: 100, basePrice: 799 },
    { packageType: 'screen_250', name: 'Professional', credits: 250, basePrice: 1499 },
    { packageType: 'screen_500', name: 'Business', credits: 500, basePrice: 2499 },
    { packageType: 'screen_1000', name: 'Agency', credits: 1000, basePrice: 3999 },
  ];

  const recruitmentEnabled = Boolean(pricing?.launchControls?.recruitmentPaymentsEnabled);
  const paidScreeningEnabled = recruitmentEnabled && Boolean(pricing?.launchControls?.paidScreeningEnabled);
  const prepaid = [...(summary?.revealPackages ?? []), ...(summary?.screeningSummary?.lots ?? [])]
    .filter(p => p.pendingAssignment && p.status === 'active');
  const revealCredits = summary?.availableRevealCredits ?? 0;
  const screeningCredits = summary?.screeningSummary?.availableCredits ?? 0;

  const handleCheckout = async (mode: 'reveal' | 'screening', pkg: any) => {
    if (!validCount || busy || pending) return;
    if (mode === 'reveal' && !recruitmentEnabled) {
      setBanner({
        type: 'info',
        text: 'Talent Search online payments are currently disabled pending live merchant cutover.',
      });
      return;
    }
    if (mode === 'screening' && !paidScreeningEnabled) {
      setBanner({
        type: 'info',
        text: 'Smart Screening package purchases are currently disabled pending live AI capacity cutover.',
      });
      return;
    }
    setBanner(null);
    setBusy(true);
    await startRazorpayCheckout({
      orderParams:
        mode === 'reveal'
          ? { itemType: 'profile_package', packageType: pkg.packageType, quantity: count }
          : { itemType: 'screening_package', packageType: pkg.packageType, scopeSource: source, quantity: count },
      description:
        mode === 'reveal'
          ? `Talent Search — ${count} × ${pkg.name} (${pkg.credits * count} CV Reveals)`
          : `Smart Screening — ${count} × ${pkg.name} (${pkg.credits * count} Screening Credits)`,
      themeColor: '#4F46E5',
      onSuccess: async () => {
        setBusy(false);
        closePackages();
        setBanner({ type: 'success', text: 'Payment verified. Assign each package to a requirement when ready.' });
        await loadData();
      },
      onCancel: () => {
        setBusy(false);
        closePackages();
        setBanner({ type: 'info', text: 'Checkout closed. If no payment methods appeared, contact support. If debited, check Credits & Billing before retrying.' });
      },
      onError: (msg,payload) => {
        setPending(payload);
        closePackages();
        setBusy(false);
        setBanner({ type: 'error', text: msg });
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />

        <div className="flex-1 min-w-0 space-y-6">
          {/* Marketplace Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                HireSmart by Workezzy
              </span>
              <h1 className="text-2xl font-extrabold text-[#0F172A] mt-0.5">HireSmart Services</h1>
              <p className="text-xs text-[#64748B] mt-1">Intelligence behind every hire</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-right">
                <p className="text-[10px] font-bold uppercase text-indigo-700">CV Reveal Credits</p>
                <p className="text-lg font-black text-indigo-950">{revealCredits}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-right">
                <p className="text-[10px] font-bold uppercase text-emerald-700">Smart Screening Credits</p>
                <p className="text-lg font-black text-emerald-950">{screeningCredits}</p>
              </div>
            </div>
          </div>

          {pending && <button className="rounded-lg bg-indigo-700 p-2 text-white" onClick={retry}>Retry payment verification</button>}
          {banner && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center gap-2 ${
                banner.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : banner.type === 'info'
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {banner.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              <span>{banner.text}</span>
            </div>
          )}

          {prepaid.length > 0 && (
            <section className="rounded-2xl bg-white p-5 border border-indigo-200 space-y-3">
              <h2 className="font-bold">Packages ready to assign</h2>
              <p className="text-sm">Each package applies to one requirement. Assignment is permanent.</p>
              <select aria-label="Assign to requirement" value={selectedReqId} onChange={e => setSelectedReqId(e.target.value)} className="w-full rounded-lg border p-2">
                <option value="">Choose an active requirement</option>
                {requirements.filter(r => r.status === 'active' && r.postingType !== 'free_job_posting').map(r =>
                  <option key={r._id} value={r._id}>{r.title}</option>)}
              </select>
              <Link to="/agency/requirements/new" className="block text-indigo-700">Create a requirement</Link>
              {prepaid.map(p => {
                const kind = p.profileAllowance ? 'reveal' : 'screening';
                const label = kind === 'reveal' ? 'Talent Search' : p.scopeSource === 'private_cv' ? 'Private CV screening' : 'Application screening';
                const expired = p.resultExpiresAt && new Date(p.resultExpiresAt).getTime() <= Date.now();
                return <div key={p._id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>{label} · {p.profileAllowance ?? p.remainingCredits} credits
                    {p.resultExpiresAt && (expired ? ' · Results expired' : ' · Results expire ' + new Date(p.resultExpiresAt).toLocaleDateString())}
                  </span>
                  <button disabled={busy || !selectedReqId || expired} className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50" onClick={async () => {
                    if (!window.confirm(`Assign ${label} to ${requirements.find(r => r._id === selectedReqId)?.title}? This cannot be undone.`)) return;
                    setBusy(true);
                    try {
                      await agencyApi.assignPackage(kind, p._id, selectedReqId);
                      setBanner({ type: 'success', text: 'Package assigned.' });
                      await loadData();
                    } catch (err: any) {
                      setBanner({ type: 'error', text: err.response?.data?.message || 'Unable to assign package.' });
                    } finally { setBusy(false); }
                  }}>Assign package</button>
                </div>;
              })}
            </section>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 1. Talent Search */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Search className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                    Starting ₹{revealPkgs[0]?.basePrice ?? 399} • {revealCredits} Credits
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">Talent Search</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Find the right candidates from Workezzy&apos;s talent database using intelligent JD matching and verified skill insights.
                </p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Masked matches across 80%+, 70–79%, 50–69% tiers</li>
                  <li>• Mandatory skill rules &amp; keyword experience evidence</li>
                  <li>• Starting from ₹{revealPkgs[0]?.basePrice ?? 399} for {revealPkgs[0]?.credits ?? 10} CV reveals</li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalMode('reveal')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <CreditCard className="h-3.5 w-3.5" /> View Packages
                </button>
                <Link
                  to="/agency/requirements/new"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Search Talent <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* 2. Smart Application Screening */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Link2 className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                    Starting ₹{screeningPkgs[0]?.basePrice ?? 499} • {screeningCredits} Credits
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">Smart Application Screening</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Share your job application link across recruitment channels and automatically identify the most suitable applicants.
                </p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Shareable link across portals, LinkedIn, email &amp; WhatsApp</li>
                  <li>• Screen eligible applications against one requirement</li>
                  <li>• Uses common Smart Screening credits (₹{screeningPkgs[0]?.basePrice ?? 499} / 50 CVs)</li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setSource('external_app'); setModalMode('screening'); }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <CreditCard className="h-3.5 w-3.5" /> View Screening Packages
                </button>
                <Link
                  to="/agency/requirements/new"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Create Link
                </Link>
                <Link
                  to="/agency?tab=requirements"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  View Applications
                </Link>
              </div>
            </div>

            {/* 3. Private CV Screening */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold text-violet-700">
                    Starting ₹{screeningPkgs[0]?.basePrice ?? 499} • {screeningCredits} Credits
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">Private CV Screening</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Upload your own resumes and instantly identify suitable candidates using your agency&apos;s exclusive private talent pool.
                </p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Isolated agency-only PDF &amp; DOCX talent pool</li>
                  <li>• Unlimited re-matching without extra extraction charges</li>
                  <li>• Processing and identifiable results have separate limits</li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setSource('private_cv'); setModalMode('screening'); }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700"
                >
                  <CreditCard className="h-3.5 w-3.5" /> View Screening Packages
                </button>
                <Link
                  to="/agency/private-cvs"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Open Private Talent Pool <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* 4. Free Job Posting */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    FREE • Fair-Use Limits
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">Free Job Posting</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Publish your vacancies on Workezzy and receive applications directly from interested job seekers.
                </p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Publish active openings on Workezzy job board</li>
                  <li>• Collect direct applications from registered candidates</li>
                  <li>• Upgrade anytime with Smart Screening credits</li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <Link
                  to="/agency/job-postings/new"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Post a Job
                </Link>
                <Link
                  to="/agency?tab=requirements"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Manage Job Postings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Package Purchase Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          onClick={() => !busy && closePackages()}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto my-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 -mx-6 -mt-6 px-6 pt-6 pb-3 bg-white flex items-center justify-between border-b border-slate-100">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {modalMode === 'reveal' ? 'Talent Search CV Reveal Packages' : 'Common Smart Screening Packages'}
                </h3>
                <p className="text-xs text-slate-500">
                  Buy now and assign to one active requirement later. {modalMode === 'screening' && 'Choose the source now. Result access expires 30 days after purchase.'}
                </p>
              </div>
              <button aria-label="Close packages" disabled={busy} onClick={closePackages} className="text-slate-400 hover:text-slate-600">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {modalMode === 'screening' && <select className="rounded-lg border p-2" aria-label="Candidate source" value={source} onChange={e=>setSource(e.target.value==='private_cv'?'private_cv':'external_app')}><option value="external_app">Application screening</option><option value="private_cv">Private screening</option></select>}

            {((modalMode === 'reveal' && !recruitmentEnabled) || (modalMode === 'screening' && !paidScreeningEnabled)) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Online purchases for this service are currently disabled by Super Admin pending live acceptance.
              </div>
            )}


            {selection ? (
              <form className="mx-auto max-w-md space-y-4 text-sm text-slate-800" onSubmit={e => {
                e.preventDefault();
                void handleCheckout(modalMode, selection);
              }}>
                <button type="button" disabled={busy} onClick={() => setSelection(null)} className="font-semibold text-indigo-700">← Change package</button>
                <div className="rounded-xl bg-indigo-50 p-4">
                  <h4 className="font-bold text-lg">{selection.name} · {selection.credits} credits per package</h4>
                  <p>{inr(selection.basePrice)} per package before GST</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="package-count" className="font-semibold">Number of packages</label>
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button aria-label="Decrease packages" type="button" disabled={busy || count <= 1} onClick={() => setQuantity(String(Math.max(1, count - 1)))} className="h-11 w-11 text-xl disabled:opacity-40">−</button>
                    <input id="package-count" required inputMode="numeric" value={quantity} disabled={busy} onChange={e => setQuantity(e.target.value)} className="w-16 h-11 border-x text-center font-bold" />
                    <button aria-label="Increase packages" type="button" disabled={busy || count >= 100} onClick={() => setQuantity(String(count + 1))} className="h-11 w-11 text-xl disabled:opacity-40">+</button>
                  </div>
                </div>
                {validCount ? <dl aria-live="polite" className="grid grid-cols-2 gap-y-2 [&_dd]:text-right">
                  <dt>Total credits</dt><dd>{selection.credits * count}</dd>
                  <dt>Subtotal</dt><dd>{inr(subtotal)}</dd>
                  <dt>GST ({gstRate}%)</dt><dd>{inr(tax)}</dd>
                  <dt className="font-bold">Total due</dt><dd className="font-bold">{inr(subtotal + tax)}</dd>
                </dl> : <p role="alert" className="text-rose-700">Enter a whole number from 1 to 100.</p>}
                <ReferralCodeBox product="hiresmart" skuOrPlan={selection.packageType} />
                <button type="submit" disabled={!validCount || busy || !!pending} className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white disabled:opacity-50">
                  {busy ? 'Opening checkout…' : validCount ? `Pay ${inr(subtotal + tax)} via Razorpay` : 'Pay via Razorpay'}
                </button>
              </form>
            ) : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(modalMode === 'reveal' ? revealPkgs : screeningPkgs).map((pkg) => {
                const gst = Math.round(pkg.basePrice * (gstRate / 100) * 100) / 100;
                const total = Math.round((pkg.basePrice + gst) * 100) / 100;
                const perCv = Math.round((pkg.basePrice / pkg.credits) * 100) / 100;
                const enabled = modalMode === 'reveal' ? recruitmentEnabled : paidScreeningEnabled;
                return (
                  <div key={pkg.packageType} className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase text-indigo-700">{pkg.name}</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">₹{pkg.basePrice.toLocaleString()}</p>
                      <p className="text-xs font-semibold text-slate-700 mt-0.5">
                        {pkg.credits} credits (₹{perCv}/CV)
                        {modalMode === 'screening' && <span className="block">Up to {pkg.resultLimit ?? ({50:15,100:15,250:25,500:40,1000:75} as Record<number,number>)[pkg.credits]} identifiable results. Processing may yield zero qualifying results.</span>}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        + {gstRate}% GST (₹{gst}) = <strong>₹{total}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy || !!pending || !enabled}
                      onClick={() => { setSelection(pkg); setQuantity('1'); }}
                      className="mt-4 w-full rounded-lg bg-[#4F46E5] py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {enabled ? 'Select package' : 'Currently Unavailable'}
                    </button>
                  </div>
                );
              })}
            </div>}
          </div>
        </div>
      )}
    </div>
  );
};
