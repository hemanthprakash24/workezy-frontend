import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export const HireSmartServices: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [source,setSource]=useState<'external_app'|'private_cv'>('external_app');
  const navigate = useNavigate();
  const [selectedReqId, setSelectedReqId] = useState<string>('');
  const [modalMode, setModalMode] = useState<'reveal' | 'screening' | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending,setPending]=useState<VerifyPaymentParams>();
  const retry=async()=>{
    if(!pending)return;
    await retryRazorpayVerification(pending,async()=>{
      setPending(undefined);
      setBanner({type:'success',text:'Verified payment received.'});
      if(pending.itemType==='profile_package')return navigate('/agency/requirements/new?review='+pending.requirementId);
      await loadData();
    },(text,payload)=>{
      setPending(payload);
      setBanner({type:'error',text});
    });
  };
  const [banner, setBanner] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [sumRes, reqRes] = await Promise.all([
        agencyApi.getCreditsSummary(),
        agencyApi.getRequirements(),
      ]);
      if (sumRes.data?.success) setSummary(sumRes.data);
      if (reqRes.data?.success) {
        const reqs = reqRes.data.requirements || [];
        setRequirements(reqs);
        if (!selectedReqId && reqs.length > 0) setSelectedReqId(reqs[0]._id);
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
  const paidScreeningEnabled = Boolean(pricing?.launchControls?.paidScreeningEnabled);
  const revealCredits = summary?.availableRevealCredits ?? 0;
  const screeningCredits = summary?.screeningSummary?.availableCredits ?? 0;

  const handleCheckout = async (mode: 'reveal' | 'screening', pkg: any) => {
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
    setModalError(null);
    if (mode === 'reveal' && !selectedReqId) {
      const msg = 'Please create or select a requirement before purchasing a Talent Search package.';
      setModalError(msg);
      setBanner({ type: 'error', text: msg });
      return;
    }

    if (mode === 'reveal') {
      try {
        const {data} = await agencyApi.getRequirementDetail(selectedReqId);
        if (data.activePackage) return navigate('/agency/requirements/'+selectedReqId);
      } catch {
        setBanner({type:'error',text:'Unable to verify existing rights. Please retry.'});
        return;
      }
    }
    setBusy(true);
    await startRazorpayCheckout({
      orderParams:
        mode === 'reveal'
          ? { itemType: 'profile_package', packageType: pkg.packageType, requirementId: selectedReqId }
          : { itemType: 'screening_package', packageType: pkg.packageType,scopeSource:source,requirementId:selectedReqId },
      description:
        mode === 'reveal'
          ? `Talent Search — ${pkg.name} (${pkg.credits} CV Reveals)`
          : `Smart Screening — ${pkg.name} (${pkg.credits} Screening Credits)`,
      themeColor: '#4F46E5',
      onSuccess: async () => {
        setBusy(false);
        setModalMode(null);
        if (mode === 'reveal') return navigate('/agency/requirements/new?review=' + selectedReqId);
        setBanner({ type: 'success', text: `${pkg.name} package activated and credits allocated!` });
        await loadData();
      },
      onCancel: () => setBusy(false),
      onError: (msg,payload) => {
        setPending(payload);
        setModalMode(null);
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

          {/* 4 Primary Service Cards ONLY */}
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
                  onClick={() => setModalMode('screening')}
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
                  onClick={() => setModalMode('screening')}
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
          onClick={() => setModalMode(null)}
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
                  {modalMode === 'reveal'
                    ? 'Unlock matched Workezzy candidate profiles. Valid per selected requirement.'
                    : 'Applies to the selected source and requirement.'}
                </p>
              </div>
              <button onClick={() => setModalMode(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {modalMode === 'screening' && <select className="rounded-lg border p-2" aria-label="Candidate source" value={source} onChange={e=>setSource(e.target.value==='private_cv'?'private_cv':'external_app')}><option value="external_app">Application screening</option><option value="private_cv">Private screening</option></select>}
            {modalMode && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Apply Package to Requirement:
                  </label>
                  <Link
                    to="/agency/requirements/new"
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    + Create New Requirement
                  </Link>
                </div>
                <select
                  value={selectedReqId}
                  onChange={(e) => setSelectedReqId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {requirements.length === 0 && (
                    <option value="">
                      {modalMode === 'screening'
                        ? 'Agency-wide pool (assign to any requirement later)'
                        : 'No requirements yet — create one first'}
                    </option>
                  )}
                  {requirements.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.title} ({r.status})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500">
                  {modalMode === 'screening'
                    ? 'Common Smart Screening credits are agency-wide — buy as many packages as you need now and use them anytime across Private CV Screening or Application Screening.'
                    : 'This package is scoped to one requirement. Processing may return zero qualifying profiles.'}
                </p>
              </div>
            )}

            {((modalMode === 'reveal' && !recruitmentEnabled) || (modalMode === 'screening' && !paidScreeningEnabled)) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Online purchases for this service are currently disabled by Super Admin pending live acceptance.
              </div>
            )}

            {modalError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
                {modalError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                      onClick={() => handleCheckout(modalMode, pkg)}
                      className="mt-4 w-full rounded-lg bg-[#4F46E5] py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {enabled ? 'Purchase via Razorpay' : 'Currently Unavailable'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
