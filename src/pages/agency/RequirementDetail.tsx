import { ScreeningResults } from '../../components/ScreeningResults';
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { agencyApi } from '../../api/agencyApi';
import api from '../../api/client';
import {
  formatYearsAndMonths,
  formatMatchCategoryLabel,
  shouldDisplayMatchesList,
} from '../../utils/matchFormatting';
import { VerifyPaymentParams } from '../../api/paymentApi';
import { startRazorpayCheckout, retryRazorpayVerification } from '../../utils/razorpayCheckout';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { GlobalLoadingModal } from '../../components/GlobalLoadingModal';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle,
  Eye,
  Lock,
  Layers,
  FileText,
  AlertTriangle,
  RefreshCw,
  Coins,
  Users,
  Clock,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Check,
  Tag,
} from 'lucide-react';

export const RequirementDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [detail, setDetail] = useState<any>(null);
  const [preview,setPreview] = useState<any>(null);
  const [notice,setNotice] = useState('');
  const [prepaid,setPrepaid] = useState<any[]>([]);
  const [benefits,setBenefits] = useState(0);
  const started = React.useRef('');
  const [matches, setMatches] = useState<any[]>([]);
  const [unlocking,setUnlocking] = useState(false);
  const [prices,setPrices]=useState<Record<string,number>>({});
  const latest = React.useRef(0);
  const [checkoutEnabled,setCheckoutEnabled] = useState(false);
  useEffect(() => {
    agencyApi.getCreditsSummary().then(({data}) => {
      setPrepaid((data.revealPackages || []).filter((p:any)=>p.pendingAssignment && p.status==='active'));
      setPrices(Object.fromEntries((data.pricing?.revealPackages||[]).map((p:any)=>[p.packageType,p.basePrice])));
      setCheckoutEnabled(data.pricing?.launchControls?.recruitmentPaymentsEnabled === true);
    }).catch(() => setCheckoutEnabled(false));
    agencyApi.membershipBenefits().then(({data})=>{
      if (data.membershipConfig?.enabled && data.membershipConfig.config.eligiblePackageTypes.includes('profile_pkg_10'))
        setBenefits(data.entitlements?.totalsByCategory?.membership_benefit?.monthly_eligible_intelligence_service || 0);
    }).catch(()=>setBenefits(0));
  }, []);
  const review = () => navigate('/agency/requirements/new?review=' + id);
  const [selectedTier, setSelectedTier] = useState<string>('');
  const [matchPage, setMatchPage] = useState<number>(1);
  const [matchTotalPages, setMatchTotalPages] = useState<number>(1);
  const [matchTotal, setMatchTotal] = useState<number>(0);
  const [matchesLoading, setMatchesLoading] = useState<boolean>(false);
  const [matchesError, setMatchesError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [matchingRunning, setMatchingRunning] = useState(false);
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [pkgCheckoutBusy, setPkgCheckoutBusy] = useState(false);
  const [pkgFeedback, setPkgFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string; retryPayload?: VerifyPaymentParams } | null>(null);
  const [isRevealModalOpen, setIsRevealModalOpen] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const [revealing, setRevealing] = useState(false);
  const [closing, setClosing] = useState(false);
  const [showCriteriaDrawer, setShowCriteriaDrawer] = useState(false);

  // Application Pipeline & Recruiter Status Management
  const [applications, setApplications] = useState<any[]>([]);
  const [appSummary, setAppSummary] = useState<{
    total: number;
    new: number;
    reviewed: number;
    shortlisted: number;
    rejected: number;
  } | null>(null);
  const [profileModalApp, setProfileModalApp] = useState<any | null>(null);
  const [downloadingCvId, setDownloadingCvId] = useState<string | null>(null);

  const handleDownloadCandidateCv = async (candidateId?: string, candidateName?: string) => {
    if (!candidateId || !id) return;
    try {
      setDownloadingCvId(candidateId);
      const res = await api.get(
        `/candidates/documents/${candidateId}/resume?requirementId=${encodeURIComponent(id)}`,
        { responseType: 'blob' }
      );
      const contentDisposition = String(res.headers?.['content-disposition'] || '');
      const match = contentDisposition.match(/filename="?([^"]+)"?/i);
      const contentType = String(res.headers?.['content-type'] || 'application/pdf');
      const ext = contentType.includes('wordprocessingml')
        ? '.docx'
        : contentType.includes('msword')
        ? '.doc'
        : '.pdf';
      const fallbackFile = `${(candidateName || 'Candidate').replace(/[^a-z0-9]+/gi, '_')}_Resume${ext}`;
      const filename = match?.[1] || fallbackFile;

      const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: contentType }));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Unable to download candidate resume.');
    } finally {
      setDownloadingCvId(null);
    }
  };
  const [activeSection, setActiveSection] = useState<'matches' | 'applications'>(
    searchParams.get('tab') === 'applications' ? 'applications' : 'matches'
  );
  const [noticeFilter, setNoticeFilter] = useState<string>('');
  const [educationFilter, setEducationFilter] = useState<string>('');
  const [diversityFilter, setDiversityFilter] = useState<'all' | 'women'>('all');
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);
  const [appStatusMap, setAppStatusMap] = useState<Record<string, string>>({});
  const [appNotesMap, setAppNotesMap] = useState<Record<string, string>>({});
  const [expandedHistoryAppId, setExpandedHistoryAppId] = useState<string | null>(null);

  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [detRes, appRes] = await Promise.all([
        agencyApi.getRequirementDetail(id),
        agencyApi.getRequirementApplications(id),
      ]);

      if (detRes.data.success) setDetail(detRes.data);
      if (appRes.data.success) {
        setApplications(appRes.data.applications || []);
        setAppSummary(appRes.data.summary || null);
      }
    } catch (err) {
      console.error('Failed to load requirement details:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategoryMatches = async (tier: string, pageNum: number) => {
    const sequence=++latest.current;
    setMatches([]);
    if (!id || !shouldDisplayMatchesList(tier)) {
      setMatches([]);
      setMatchTotal(0);
      setMatchTotalPages(1);
      return;
    }
    try {
      setMatchesLoading(true);
      setMatchesError(null);
      const matRes = await agencyApi.getMatches(id, tier, pageNum, 20);
      if(sequence!==latest.current)return;
      if (matRes.data.success) {
        setMatches((matRes.data.matches || []).filter((row:any) => row.isRevealed === true && row.scoreCategory === tier));
        setMatchTotal(matRes.data.total ?? (matRes.data.matches?.length || 0));
        setMatchTotalPages(matRes.data.totalPages || 1);
      }
    } catch (err: any) {
      if(sequence!==latest.current)return;
      const code = err?.response?.data?.code;
      setMatchesError(
        code === 'TALENT_SEARCH_ENTITLEMENT_REQUIRED'
          ? 'TALENT_SEARCH_ENTITLEMENT_REQUIRED'
          : err?.response?.data?.message || 'Failed to load candidates for this category.'
      );
    } finally {
      if(sequence===latest.current)setMatchesLoading(false);
    }
  };

  const handleSelectTier = (tier: string) => {
    if (!detail?.activePackage) { setIsPackageModalOpen(true); return; }
    setSelectedTier((prev) => (prev === tier ? '' : tier));
    setMatchPage(1);
    setSelectedCandidates([]);
  };

  const handleUpdateStatus = async (appId: string, overrideStatus?: string) => {
    if (!id) return;
    const newStatus = overrideStatus || appStatusMap[appId];
    if (!newStatus) {
      alert('Please select a target status.');
      return;
    }
    const notes = appNotesMap[appId] || '';

    try {
      setUpdatingAppId(appId);
      const res = await agencyApi.updateApplicationStatus(id, appId, newStatus, notes);
      if (res.data.success) {
        const appRes = await agencyApi.getRequirementApplications(id);
        if (appRes.data.success) {
          setApplications(appRes.data.applications || []);
          setAppSummary(appRes.data.summary || null);
        }
        setAppStatusMap((prev) => ({ ...prev, [appId]: newStatus }));
        setAppNotesMap((prev) => ({ ...prev, [appId]: '' }));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to update status.');
    } finally {
      setUpdatingAppId(null);
    }
  };

  useEffect(() => {
    if (searchParams.get('tab') === 'applications') {
      setActiveSection('applications');
    }
  }, [searchParams]);

  useEffect(() => {
    setSelectedTier('');
    setMatchPage(1);
    setMatches([]);
    setSelectedCandidates([]);
    loadData();
  }, [id]);

  useEffect(() => {
    loadCategoryMatches(selectedTier, matchPage);
  }, [id, selectedTier, matchPage]);

  useEffect(()=>{
    if (id && searchParams.get('preview') === '1' && started.current !== id) {
      started.current = id;
      void handleRunMatching(true);
    }
  },[id,searchParams]);

  const applyCredit = async (packageId?:string) => {
    if (!id || pkgCheckoutBusy || !window.confirm('Use this ' + (packageId ? 'prepaid package' : 'monthly benefit') + ' for ' + detail.requirement.title + '? This cannot be undone.')) return;
    setPkgCheckoutBusy(true);
    try {
      if (packageId) await agencyApi.assignPackage('reveal',packageId,id);
      else await agencyApi.redeemRevealBenefit(id,detail.requirement.intelligenceVersion ?? 1);
      await handleRunMatching(false);
    } catch (err:any) { setNotice(err.response?.data?.message || 'Could not confirm activation. Refresh to check your balance.'); }
    finally { setPkgCheckoutBusy(false); }
  };

  const handleRunMatching = async (countsOnly:boolean) => {
    if (!id) return;
    setNotice('');
    try {
      setMatchingRunning(true);
      if (countsOnly) {
        const {data} = await agencyApi.previewMatches(id);
        setPreview({...data,id});
      } else {
        await agencyApi.runMatch(id);
        setActiveSection('matches');
      }
    } catch (err: any) {
      setNotice(err.response?.data?.message || 'Matching unavailable. Your requirement is saved. Retry matching later.');
    } finally {
      if (!countsOnly) await loadData();
      setMatchingRunning(false);
    }
  };

  const handlePurchasePackage = async (type: 'pkg_10' | 'pkg_30' | 'pkg_50' | 'pkg_100') => {
    if (!id || pkgCheckoutBusy) return;
    setPkgCheckoutBusy(true);
    setPkgFeedback(null);
    try {
      const res = await agencyApi.purchasePackage(id, type);
      if (res.data.success) {
        setPkgFeedback({ type: 'success', message: res.data.message || 'Profile package activated via wallet.' });
        setIsPackageModalOpen(false);
        await handleRunMatching(false);
      }
    } catch (err: any) {
      setPkgFeedback({
        type: 'error',
        message: err.response?.data?.message || (err.response?.status === 402 ? 'Insufficient wallet balance. Use Pay via Razorpay or recharge your wallet first.' : err.message),
      });
    } finally {
      setPkgCheckoutBusy(false);
    }
  };

  const handlePurchasePackageRazorpay = async (type: 'pkg_10' | 'pkg_30' | 'pkg_50' | 'pkg_100') => {
    if (!id || pkgCheckoutBusy) return;
    setPkgCheckoutBusy(true);
    setPkgFeedback(null);
    const labelMap: Record<string, string> = {
      pkg_10: 'Candidate Profile Package (10 Reveals)',
      pkg_30: 'Candidate Profile Package (30 Reveals)',
      pkg_50: 'Candidate Profile Package (50 Reveals)',
      pkg_100: 'Candidate Profile Package (100 Reveals)',
    };
    await startRazorpayCheckout({
      orderParams: { itemType: 'profile_package', packageType: type, requirementId: id },
      description: labelMap[type] || 'Candidate Profile Package',
      themeColor: '#4f46e5',
      onSuccess: async (verifyRes) => {
        setPkgCheckoutBusy(false);
        setPkgFeedback({ type: 'success', message: verifyRes?.message || 'Profile package activated via Razorpay!' });
        setIsPackageModalOpen(false);
        await handleRunMatching(false);
      },
      onCancel: () => {
        setPkgCheckoutBusy(false);
        setPkgFeedback({ type: 'info', message: 'Razorpay checkout was cancelled. No package was billed.' });
      },
      onError: (msg, retryPayload) => {
        setPkgCheckoutBusy(false);
        setPkgFeedback({ type: 'error', message: msg, retryPayload });
      },
    });
  };

  const handleRetryPackageVerification = async () => {
    if (!pkgFeedback?.retryPayload || pkgCheckoutBusy) return;
    setPkgCheckoutBusy(true);
    await retryRazorpayVerification(
      pkgFeedback.retryPayload,
      async (verifyRes) => {
        setPkgCheckoutBusy(false);
        setPkgFeedback({ type: 'success', message: verifyRes?.message || 'Profile package verified and activated!' });
        setIsPackageModalOpen(false);
        await handleRunMatching(false);
      },
      (msg, retryPayload) => {
        setPkgCheckoutBusy(false);
        setPkgFeedback({ type: 'error', message: msg, retryPayload });
      }
    );
  };

  const handleRevealSelected = async () => {
    if (!id || selectedCandidates.length === 0) return;
    try {
      setRevealing(true);
      const res = await agencyApi.revealProfiles(id, selectedCandidates);
      if (res.data.success) {
        alert(res.data.message);
        setIsRevealModalOpen(false);
        setSelectedCandidates([]);
        loadData();
      }
    } catch (err: any) {
      alert(`Reveal error: ${err.response?.data?.message || err.message}`);
    } finally {
      setRevealing(false);
    }
  };

  const toggleSelectCandidate = (cid: string) => {
    if (selectedCandidates.includes(cid)) {
      setSelectedCandidates(selectedCandidates.filter((c) => c !== cid));
    } else {
      setSelectedCandidates([...selectedCandidates, cid]);
    }
  };

  const handleCloseRequirement = async () => {
    if (!id) return;
    const confirmed = window.confirm(
      'Are you sure you want to close this requirement? Closing releases active capacity.'
    );
    if (!confirmed) return;

    try {
      setClosing(true);
      const res = await agencyApi.closeRequirement(id, 'Hiring completed / requirement closed by agency recruiter');
      if (res.data.success) {
        alert(res.data.message);
        loadData();
      }
    } catch (err: any) {
      alert(`Error closing requirement: ${err.message}`);
    } finally {
      setClosing(false);
    }
  };

  if (loading) {
    return (
      <GlobalLoadingModal
        isOpen={true}
        title="Loading Requirement Matches..."
        context="jobs"
      />
    );
  }

  const { requirement, skills, activePackage } = detail || {};
  const summary = activePackage ? detail : preview?.id === id ? preview : null;
  const distribution = summary?.distribution;
  const hidden = summary?.suppressedCategories || [];
  const displayCount = (key:string) => !summary ? '—' : hidden.includes(key) ? '1–4' : distribution?.[key] ?? 0;
  const remainingAllowance = activePackage
    ? activePackage.profileAllowance - activePackage.profilesRevealedCount
    : 0;
  const tier80 = distribution?.tier80Plus || 0;
  const tier70 = distribution?.tier70To79 || 0;
  const tier50 = distribution?.tier50To69 || 0;
  const tierBelow = distribution?.tierBelow50 || 0;
  const qualifyingCount = tier80 + tier70 + tier50;
  const totalEvaluated = qualifyingCount + tierBelow;
  const mandatorySkillCount = (skills || []).filter((sk: any) => (sk.matchRule || '').startsWith('mandatory')).length;
  const preferredSkillCount = (skills || []).length - mandatorySkillCount;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <GlobalLoadingModal
        isOpen={matchingRunning}
        title="Matching Project Evidence..."
        context="jobs"
      />
      <button
        onClick={() => navigate('/agency')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Requirements
      </button>

      {/* Top Compact Workspace Bar (Demo-style 5-KPI + Actions) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">{requirement?.title}</h1>
              <Badge variant="success">{requirement?.status?.toUpperCase()}</Badge>
            </div>
            <div className="text-xs text-[#64748B] mt-1 flex flex-wrap items-center gap-1.5">
              <span>Client:</span>
              {requirement?.isConfidential || requirement?.clientDisclosureMode === 'confidential' ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
                  Confidential Client ({requirement?.clientDisplayName || 'Managed'})
                </span>
              ) : (
                <span className="font-semibold text-[#0F172A]">
                  {requirement?.clientId?.clientName || requirement?.clientDisplayName || 'Client'}
                </span>
              )}
              <span>•</span>
              <span>
                Exp:{' '}
                {requirement?.minExperienceYears != null
                  ? `${requirement.minExperienceYears}-${requirement.maxExperienceYears || 'Open'} yrs`
                  : 'Unspecified'}
              </span>
              <span>•</span>
              <span>{requirement?.location}</span>
              {requirement?.domain && (
                <>
                  <span>•</span>
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-bold text-[#4F46E5] border border-indigo-200">
                    {requirement.domain}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={()=>handleRunMatching(!activePackage)}
              disabled={requirement?.status !== 'active' || matchingRunning}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 shadow-sm"
            >
              <RefreshCw className={`h-4 w-4 ${matchingRunning ? 'animate-spin' : ''}`} />
              {activePackage ? 'Run matching' : 'Preview matches free'}
            </button>

            {activePackage ? (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs">
                <span className="font-bold text-indigo-900">Active Plan: </span>
                <span className="text-[#4F46E5] font-semibold">{remainingAllowance} reveals left</span>
              </div>
            ) : (
              <button
                onClick={() => setIsPackageModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm"
              >
                <Layers className="h-4 w-4" /> Activate Talent Search
              </button>
            )}
            {activePackage && <button onClick={review} className="rounded-lg border p-2 text-sm">Review JD intelligence</button>}
            {requirement?.status === 'active' && (
              <button
                onClick={handleCloseRequirement}
                disabled={closing}
                className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
              >
                {closing ? 'Closing...' : 'Close requirement'}
              </button>
            )}
          </div>
        </div>

        {notice && <p role="alert" className="mt-3 text-sm text-red-700">{notice}</p>}
        {!activePackage && requirement?.status === 'active' && (
          <div className="mt-4 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950">
            <p className="font-bold">{summary ? 'Match preview' : 'Preview match counts before paying'}</p>
            <p>Small groups show a range for privacy. Activate Talent Search, then choose which profiles to reveal.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {prepaid.map(p=><button key={p._id} disabled={pkgCheckoutBusy} className="rounded-lg bg-indigo-600 px-3 py-2 text-white" onClick={()=>applyCredit(p._id)}>Use prepaid package ({p.profileAllowance} reveals)</button>)}
              {benefits>0 && <button disabled={pkgCheckoutBusy} className="rounded-lg bg-indigo-600 px-3 py-2 text-white" onClick={()=>applyCredit()}>Use membership benefit (10 reveals)</button>}
              <button className="rounded-lg border border-indigo-200 bg-white px-3 py-2" onClick={()=>navigate('/agency/services')}>Buy a package for later</button>
            </div>
          </div>
        )}
        {/* 5-Tile Clickable KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 pt-4 border-t border-slate-100">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5">
            <p className="text-[11px] font-semibold text-[#64748B]">Evaluated</p>
            <p className="text-lg font-extrabold text-[#0F172A]">{!summary || hidden.length ? 'See tiers' : totalEvaluated + ' Profiles'}</p>
          </div>
          <button
            type="button"
            onClick={() => { setActiveSection('matches'); handleSelectTier('80_plus'); }}
            className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-left hover:bg-emerald-50 transition"
          >
            <p className="text-[11px] font-semibold text-emerald-700">Exceptional (80%+)</p>
            <p className="text-lg font-extrabold text-emerald-900">{displayCount('tier80Plus')}</p>
          </button>
          <button
            type="button"
            onClick={() => { setActiveSection('matches'); handleSelectTier('70_to_79'); }}
            className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-left hover:bg-indigo-50 transition"
          >
            <p className="text-[11px] font-semibold text-[#4F46E5]">Strong (70–79%)</p>
            <p className="text-lg font-extrabold text-indigo-950">{displayCount('tier70To79')}</p>
          </button>
          <button
            type="button"
            onClick={() => { setActiveSection('matches'); handleSelectTier('50_to_69'); }}
            className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-left hover:bg-amber-50 transition"
          >
            <p className="text-[11px] font-semibold text-amber-800">Potential (50–69%)</p>
            <p className="text-lg font-extrabold text-amber-950">{displayCount('tier50To69')}</p>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('applications')}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left hover:bg-slate-50 transition"
          >
            <p className="text-[11px] font-semibold text-[#64748B]">Applications</p>
            <p className="text-lg font-extrabold text-[#0F172A]">{applications.length}</p>
          </button>
        </div>
      </div>

      {/* 2-Column Demo-Style Clickable Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Sticky Column: Skill Rules & Quick Candidate Filters */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#0F172A]">1. Requirement &amp; Skill Rules</h2>
              <span className="text-[11px] font-semibold text-[#4F46E5]">
                {mandatorySkillCount} Mandatory • {preferredSkillCount} Preferred
              </span>
            </div>

            {requirement?.alternateDesignations && requirement.alternateDesignations.length > 0 && (
              <div className="mb-3 pb-3 border-b border-slate-100">
                <p className="text-[11px] font-semibold text-[#64748B] mb-1.5">Equivalent Designations</p>
                <div className="flex flex-wrap gap-1.5">
                  {requirement.alternateDesignations.map((alt: string, i: number) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      <Tag className="h-2.5 w-2.5 text-slate-400" /> {alt}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              {(skills || []).map((sk: any, i: number) => {
                const isMandatory = (sk.matchRule || '').startsWith('mandatory');
                return (
                  <div
                    key={i}
                    className={`rounded-xl border p-2.5 text-xs ${
                      isMandatory ? 'border-amber-200 bg-amber-50/50' : 'border-slate-200 bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0F172A]">{sk.skillName}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          isMandatory ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isMandatory ? 'Mandatory' : 'Preferred'}
                      </span>
                    </div>
                    {showCriteriaDrawer && sk.synonyms && sk.synonyms.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {sk.synonyms.map((syn: string, sIdx: number) => (
                          <span
                            key={sIdx}
                            className="bg-white border border-slate-200 text-[10px] text-slate-600 px-1.5 py-0.5 rounded"
                          >
                            {syn}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {skills && skills.length > 0 && (
              <button
                type="button"
                onClick={() => setShowCriteriaDrawer((prev) => !prev)}
                className="mt-3 w-full inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
              >
                {showCriteriaDrawer ? (
                  <>Hide Auto-Expanded Aliases <ChevronUp className="h-3.5 w-3.5" /></>
                ) : (
                  <>Show Auto-Expanded Aliases <ChevronDown className="h-3.5 w-3.5" /></>
                )}
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-[#0F172A]">2. Quick Candidate Filters</h2>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Notice Period</label>
              <select
                value={noticeFilter}
                onChange={(e) => setNoticeFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="">Any Notice Period</option>
                <option value="0">Immediate Joiner (0 days)</option>
                <option value="15">Up to 15 Days</option>
                <option value="30">Up to 30 Days</option>
                <option value="60">Up to 60 Days</option>
                <option value="90">Up to 90 Days</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Education</label>
              <input
                type="text"
                value={educationFilter}
                onChange={(e) => setEducationFilter(e.target.value)}
                placeholder="e.g. B.Tech, BCA, MBA..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Diversity</label>
              <select
                value={diversityFilter}
                onChange={(e) => setDiversityFilter(e.target.value as 'all' | 'women')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="all">All Profiles</option>
                <option value="women">Women Candidates Only</option>
              </select>
            </div>
            {(noticeFilter !== '' || educationFilter !== '' || diversityFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setNoticeFilter('');
                  setEducationFilter('');
                  setDiversityFilter('all');
                }}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Segmented Results & Pipeline */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setActiveSection('matches')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeSection === 'matches'
                  ? 'bg-[#4F46E5] text-white shadow-sm'
                  : 'bg-white text-[#64748B] border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              AI Match Results {summary && !hidden.length ? '(' + qualifyingCount + ')' : ''}
            </button>
            <button
              onClick={() => setActiveSection('applications')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeSection === 'applications'
                  ? 'bg-[#4F46E5] text-white shadow-sm'
                  : 'bg-white text-[#64748B] border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Users className="h-4 w-4" />
              Applications &amp; Pipeline ({applications.length})
            </button>
            {id && detail?.requirement?.isPublic !== false && (
              <button
                type="button"
                onClick={() => {
                  const link = `${window.location.origin}/jobs/${id}`;
                  navigator.clipboard?.writeText(link).then(() => {
                    alert(`Shareable application link copied:\n${link}`);
                  }).catch(() => {
                    window.prompt('Copy shareable application link:', link);
                  });
                }}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition"
              >
                Copy Application Link
              </button>
            )}
            {id && (
              <button
                type="button"
                onClick={() => navigate(`/agency/private-cvs?requirementId=${id}`)}
                className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
              >
                Screen Private CVs
              </button>
            )}
          </div>

      {activeSection === 'applications' ? (
        /* Applications Pipeline & Recruiter Status Workflow */
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {id && <ScreeningResults key={id} id={id} source="external_app" labels={new Map(applications.map(a=>[a.candidateId?._id,a.candidateId?.fullName]))}/>}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {detail?.requirement?.title || 'Job Opening'} — Applicant Management ({appSummary?.total ?? applications.length})
              </h2>
              <p className="text-xs text-slate-500">
                Direct applications and auto-applied candidates with privacy-protected profile/CV access and pipeline actions
              </p>
            </div>
            {applications.some((a: any) => a.screeningStatus === 'pending_screening') && (
              <button
                type="button"
                onClick={async () => {
                  if (!id) return;
                  try {
                    const res = await agencyApi.screenPendingApplications(id);
                    alert(res.data?.message || 'Screening completed.');
                    await loadData();
                  } catch (err: any) {
                    alert(err.response?.data?.message || 'Insufficient screening credits.');
                  }
                }}
                className="shrink-0 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Screen Pending ({applications.filter((a: any) => a.screeningStatus === 'pending_screening').length})
              </button>
            )}
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-slate-500">Total</p>
              <p className="text-lg font-extrabold text-slate-900">{appSummary?.total ?? applications.length}</p>
            </div>
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-indigo-700">New</p>
              <p className="text-lg font-extrabold text-indigo-900">
                {appSummary?.new ?? applications.filter((a) => a.status === 'applied').length}
              </p>
            </div>
            <div className="rounded-xl border border-amber-100 bg-amber-50/60 px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-amber-700">Reviewed</p>
              <p className="text-lg font-extrabold text-amber-900">
                {appSummary?.reviewed ?? applications.filter((a) => a.status === 'under_review').length}
              </p>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-blue-700">Shortlisted</p>
              <p className="text-lg font-extrabold text-blue-900">
                {appSummary?.shortlisted ?? applications.filter((a) => a.status === 'shortlisted').length}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-rose-50/60 px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-rose-700">Rejected</p>
              <p className="text-lg font-extrabold text-rose-900">
                {appSummary?.rejected ?? applications.filter((a) => a.status === 'rejected').length}
              </p>
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Users className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No applications received yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Candidates applying directly or routed via Job Assist will appear in this pipeline.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {applications.map((app) => {
                const candidate = app.candidateId;
                const isHired = app.status === 'hired';

                const statusColor =
                  app.status === 'hired'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : app.status === 'rejected'
                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                    : app.status === 'interview'
                    ? 'bg-purple-100 text-purple-800 border-purple-200'
                    : app.status === 'shortlisted'
                    ? 'bg-blue-100 text-blue-800 border-blue-200'
                    : app.status === 'under_review'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200';

                return (
                  <div
                    key={app._id}
                    className="rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            {candidate?.fullName || 'Candidate Profile'}
                          </h3>
                          <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${statusColor}`}>
                            {app.status.toUpperCase().replace('_', ' ')}
                          </span>
                          {typeof app.matchScore === 'number' && app.matchScore > 0 && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                              Match: {app.matchScore}%
                            </span>
                          )}
                          {app.source === 'job_assist_auto' ? (
                            <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-purple-50 text-purple-700 border border-purple-100">
                              Job Assist
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-50 text-slate-600 border border-slate-100">
                              Direct Application
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600">
                          {candidate?.currentTitle || 'Candidate'} •{' '}
                          {candidate?.totalExperienceYears ? `${candidate.totalExperienceYears} yrs experience • ` : ''}
                          {candidate?.currentCity || 'India'}
                        </p>

                        {candidate?.isRevealed && candidate?.email ? (
                          <p className="text-xs text-slate-500">
                            Contact: <span className="font-mono text-slate-700">{candidate.email}</span>
                            {candidate.phone && (
                              <span>
                                {' '}
                                • Phone: <span className="font-mono text-slate-700">{candidate.phone}</span>
                              </span>
                            )}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-400 flex items-center gap-1">
                            <Lock className="h-3 w-3" /> Contact & CV protected until profile reveal
                          </p>
                        )}

                        {Array.isArray(candidate?.skills) && candidate.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {candidate.skills.slice(0, 8).map((skill: string) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-slate-100 text-slate-700 border border-slate-200"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setProfileModalApp(app)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                          >
                            <Eye className="h-3.5 w-3.5 text-indigo-600" /> View Profile
                          </button>
                          {candidate?.canAccessCv && candidate?.originalResumeUrl && candidate?._id ? (
                            <button
                              type="button"
                              disabled={downloadingCvId === candidate._id}
                              onClick={() => handleDownloadCandidateCv(candidate._id, candidate.fullName)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer disabled:opacity-50"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              {downloadingCvId === candidate._id ? 'Downloading...' : 'Download CV'}
                            </button>
                          ) : (
                            <span
                              title="Reveal candidate profile to unlock full CV access"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 cursor-not-allowed"
                            >
                              <Lock className="h-3 w-3" /> CV Locked
                            </span>
                          )}
                        </div>

                        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100 text-xs text-slate-600 mt-2">
                          <span className="font-semibold text-slate-700">Fit Explanation:</span>{' '}
                          {app.matchExplanation}
                        </div>

                        <p className="text-[11px] text-slate-400 mt-1">
                          Applied: {new Date(app.appliedAt).toLocaleDateString()}{' '}
                          {new Date(app.appliedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>

                      {/* Recruiter Status Transition Controls */}
                      <div className="lg:w-80 bg-slate-50 rounded-xl p-4 border border-slate-200 self-stretch flex flex-col justify-between">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1.5">
                            Recruiter Pipeline Status:
                          </label>

                          {isHired ? (
                            <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5 py-2">
                              <Check className="h-4 w-4" /> Candidate Hired (Final Status)
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                <button
                                  type="button"
                                  disabled={updatingAppId === app._id || app.status === 'under_review'}
                                  onClick={() => handleUpdateStatus(app._id, 'under_review')}
                                  className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-[10px] font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-40 transition"
                                >
                                  Reviewed
                                </button>
                                <button
                                  type="button"
                                  disabled={updatingAppId === app._id || app.status === 'shortlisted'}
                                  onClick={() => handleUpdateStatus(app._id, 'shortlisted')}
                                  className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1.5 text-[10px] font-bold text-blue-800 hover:bg-blue-100 disabled:opacity-40 transition"
                                >
                                  Shortlist
                                </button>
                                <button
                                  type="button"
                                  disabled={updatingAppId === app._id || app.status === 'offered'}
                                  onClick={() => handleUpdateStatus(app._id, 'offered')}
                                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[10px] font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-40 transition"
                                >
                                  Offered
                                </button>
                                <button
                                  type="button"
                                  disabled={updatingAppId === app._id || app.status === 'rejected'}
                                  onClick={() => handleUpdateStatus(app._id, 'rejected')}
                                  className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 text-[10px] font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-40 transition"
                                >
                                  Reject
                                </button>
                              </div>

                              <select
                                value={appStatusMap[app._id] || app.status}
                                onChange={(e) =>
                                  setAppStatusMap((prev) => ({ ...prev, [app._id]: e.target.value }))
                                }
                                className="w-full text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              >
                                <option value="under_review">Under Review</option>
                                <option value="shortlisted">Shortlist Candidate</option>
                                <option value="interview">Advance to Interview</option>
                                <option value="offered">Mark as Offered</option>
                                <option value="hired">Mark as Hired</option>
                                <option value="rejected">Reject Application</option>
                              </select>

                              <input
                                type="text"
                                value={appNotesMap[app._id] || ''}
                                onChange={(e) =>
                                  setAppNotesMap((prev) => ({ ...prev, [app._id]: e.target.value }))
                                }
                                placeholder="Recruiter notes (optional)..."
                                className="w-full text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />

                              <button
                                onClick={() => handleUpdateStatus(app._id)}
                                disabled={
                                  updatingAppId === app._id ||
                                  (appStatusMap[app._id] || app.status) === app.status
                                }
                                className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm"
                              >
                                {updatingAppId === app._id ? 'Updating...' : 'Update Status'}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Status History Audit Trail Toggle */}
                        {app.statusHistory && app.statusHistory.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-slate-200">
                            <button
                              onClick={() =>
                                setExpandedHistoryAppId(
                                  expandedHistoryAppId === app._id ? null : app._id
                                )
                              }
                              className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900"
                            >
                              {expandedHistoryAppId === app._id ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                              Status History ({app.statusHistory.length} events)
                            </button>

                            {expandedHistoryAppId === app._id && (
                              <div className="mt-2 space-y-1.5 pl-2 border-l-2 border-indigo-200">
                                {app.statusHistory.map((h: any, hIdx: number) => (
                                  <div key={hIdx} className="text-[10px] text-slate-600">
                                    <span className="font-bold text-slate-800 uppercase">{h.status}</span> •{' '}
                                    <span className="text-slate-500">
                                      {new Date(h.changedAt).toLocaleDateString()}{' '}
                                      {new Date(h.changedAt).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </span>{' '}
                                    • <span className="font-mono text-slate-700">{h.changedByRole}</span>
                                    {h.notes && (
                                      <p className="italic text-slate-500 mt-0.5">"{h.notes}"</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* HireSmart AI Match-Quality Distribution */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <button
              onClick={() => handleSelectTier('80_plus')}
              className={`rounded-2xl p-5 border text-left transition shadow-sm ${
                selectedTier === '80_plus'
                  ? 'border-[#10B981] bg-emerald-50/70 ring-2 ring-[#10B981]'
                  : 'border-slate-200 bg-white hover:border-emerald-300'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                Exceptional Match
              </span>
              <p className="text-2xl font-black text-[#0F172A] mt-2">{displayCount('tier80Plus')}</p>
              <p className="text-xs text-[#64748B] mt-1">80% and above • Mandatory passed</p>
            </button>

            <button
              onClick={() => handleSelectTier('70_to_79')}
              className={`rounded-2xl p-5 border text-left transition shadow-sm ${
                selectedTier === '70_to_79'
                  ? 'border-[#4F46E5] bg-indigo-50/70 ring-2 ring-[#4F46E5]'
                  : 'border-slate-200 bg-white hover:border-indigo-300'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
                Strong Match
              </span>
              <p className="text-2xl font-black text-[#0F172A] mt-2">{displayCount('tier70To79')}</p>
              <p className="text-xs text-[#64748B] mt-1">70–79% • High skill alignment</p>
            </button>

            <button
              onClick={() => handleSelectTier('50_to_69')}
              className={`rounded-2xl p-5 border text-left transition shadow-sm ${
                selectedTier === '50_to_69'
                  ? 'border-[#F59E0B] bg-amber-50/70 ring-2 ring-[#F59E0B]'
                  : 'border-slate-200 bg-white hover:border-amber-300'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                Potential Match
              </span>
              <p className="text-2xl font-black text-[#0F172A] mt-2">{displayCount('tier50To69')}</p>
              <p className="text-xs text-[#64748B] mt-1">50–69% • Transferable fit</p>
            </button>

            <button
              onClick={() => handleSelectTier('below_50')}
              className={`rounded-2xl p-5 border text-left transition ${
                selectedTier === 'below_50'
                  ? 'border-slate-500 bg-slate-100 ring-2 ring-slate-400'
                  : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
              }`}
            >
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Below 50%</span>
              <p className="text-2xl font-black text-slate-700 mt-2">{displayCount('tierBelow50')}</p>
              <p className="text-xs text-[#64748B] mt-1">Low relevance or mandatory unmet</p>
            </button>
          </div>

          {selectedTier && activePackage && remainingAllowance > 0 && (
            <button className="rounded-lg bg-indigo-700 p-3 text-white disabled:opacity-50" disabled={unlocking} onClick={async () => {
              if (!id || unlocking) return;
              setUnlocking(true);
              try {
                await agencyApi.unlockCategory(id,selectedTier,1);
                await loadData();
                await loadCategoryMatches(selectedTier,1);
                setMatchPage(1);
              } catch (err:any) {
                alert(err.response?.data?.message || 'Unable to unlock this category.');
              } finally {setUnlocking(false);}
            }}>Unlock one {formatMatchCategoryLabel(selectedTier)} profile · 1 reveal</button>
          )}
          {!shouldDisplayMatchesList(selectedTier) ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
              <Users className="h-8 w-8 text-indigo-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">
                Select a Match Category Card Above
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Candidates are segregated into mutually exclusive score tiers. Click any category card above to inspect only the profiles in that tier without running extra AI passes.
              </p>
            </div>
          ) : (() => {
            const filteredMatches = matches.filter((m) => {
              if (noticeFilter !== '') {
                const maxNotice = Number(noticeFilter);
                const candNotice = m.noticePeriodDays;
                if (candNotice === undefined || candNotice === null || Number(candNotice) > maxNotice) {
                  return false;
                }
              }
              if (educationFilter.trim()) {
                const q = educationFilter.trim().toLowerCase();
                const eduStr = (Array.isArray(m.education) ? m.education : [])
                  .map((e: any) => `${e.degree || ''} ${e.fieldOfStudy || ''} ${e.institution || ''}`)
                  .join(' ')
                  .toLowerCase();
                if (!eduStr.includes(q)) return false;
              }
              if (diversityFilter === 'women' && m.gender !== 'female') {
                return false;
              }
              return true;
            });

            return (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTier('');
                      setMatchPage(1);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <ArrowLeft className="h-3 w-3" /> All Categories
                  </button>
                  <h2 className="text-lg font-bold text-slate-900">
                    {formatMatchCategoryLabel(selectedTier)} ({matchTotal})
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Showing {filteredMatches.length} of {matchTotal} candidates in this category (Page {matchPage} of {matchTotalPages})
                </p>
              </div>

              <div className="flex items-center gap-3">
                {selectedCandidates.length > 0 && (
                  <button
                    onClick={() => setIsRevealModalOpen(true)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
                  >
                    <Eye className="h-4 w-4" /> Reveal {selectedCandidates.length} Selected Profiles
                  </button>
                )}
              </div>
            </div>

            {/* Optional Recruiter Profile Search Filters: Notice Period, Education, Diversity */}
            <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[160px] flex-1">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Notice Period (Optional)
                  </label>
                  <select
                    value={noticeFilter}
                    onChange={(e) => setNoticeFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">Any Notice Period</option>
                    <option value="0">Immediate Joiner (0 days)</option>
                    <option value="15">Up to 15 Days</option>
                    <option value="30">Up to 30 Days</option>
                    <option value="60">Up to 60 Days</option>
                    <option value="90">Up to 90 Days</option>
                  </select>
                </div>

                <div className="min-w-[180px] flex-1">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Education Filter (Optional)
                  </label>
                  <input
                    type="text"
                    value={educationFilter}
                    onChange={(e) => setEducationFilter(e.target.value)}
                    placeholder="e.g. Bachelor, B.Tech, BCA, MBA..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div className="min-w-[160px] flex-1">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Diversity Preference (Optional)
                  </label>
                  <select
                    value={diversityFilter}
                    onChange={(e) => setDiversityFilter(e.target.value as 'all' | 'women')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="all">All Profiles</option>
                    <option value="women">Women Candidates Only</option>
                  </select>
                </div>

                {(noticeFilter !== '' || educationFilter !== '' || diversityFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setNoticeFilter('');
                      setEducationFilter('');
                      setDiversityFilter('all');
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-6">
              {filteredMatches.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500">
                  No matched candidates satisfy the selected optional filters. Try widening Notice Period, Education, or Diversity.
                </div>
              ) : filteredMatches.map((m) => (
                <div
                  key={m.matchId}
                  className={`rounded-xl border p-5 transition ${
                    m.isRevealed ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {!m.isRevealed && activePackage && (
                        <input
                          type="checkbox"
                          checked={selectedCandidates.includes(m.matchId)}
                          onChange={() => toggleSelectCandidate(m.matchId)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
                        />
                      )}

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">{m.candidateName}</h3>
                          <Badge variant={m.mandatoryPassed ? 'strong' : 'danger'}>
                            {m.mandatoryPassed ? 'Mandatory Checks Passed' : 'Mandatory Check Failed'}
                          </Badge>
                          {m.isRevealed ? (
                            <Badge variant="success">Profile Revealed</Badge>
                          ) : (
                            <Badge variant="neutral">Contact Hidden</Badge>
                          )}
                          {m.appliedViaJobAssist && (
                            <Badge variant="info">Applied via Job Assist (Free Reveal)</Badge>
                          )}
                          {m.lastActiveAt && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200 px-2 py-0.5 text-[10px] font-bold text-cyan-800">
                              {(() => {
                                const days = Math.floor((Date.now() - new Date(m.lastActiveAt).getTime()) / (1000 * 60 * 60 * 24));
                                if (days <= 0) return 'Active today';
                                if (days === 1) return 'Active 1d ago';
                                return `Active ${days}d ago`;
                              })()}
                            </span>
                          )}
                          {m.recruiterStatus === 'shortlisted' && (
                            <Badge variant="info">Shortlisted</Badge>
                          )}
                          {m.recruiterStatus === 'offered' && (
                            <Badge variant="success">Offered</Badge>
                          )}
                        </div>
                        {m.isRevealed && m.candidateId && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <button type="button" className="rounded-lg border bg-white p-2 text-xs text-indigo-700" onClick={async()=>{
                              try{await api.post('/career-agent/matches/'+m.matchId+'/invite');setNotice('Invitation added to Career Agent.')}
                              catch(e:any){setNotice(e.response?.data?.message||'Invitation unavailable.')}
                            }}>Invite via Career Agent</button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!id || !m.candidateId) return;
                                const next = m.recruiterStatus === 'shortlisted' ? 'none' : 'shortlisted';
                                await agencyApi.updateMatchRecruiterStatus(id, m.candidateId, next);
                                setMatches((prev) =>
                                  prev.map((item) =>
                                    item.candidateId === m.candidateId ? { ...item, recruiterStatus: next } : item
                                  )
                                );
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                                m.recruiterStatus === 'shortlisted'
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                              }`}
                            >
                              {m.recruiterStatus === 'shortlisted' ? 'Shortlisted ✓' : 'Shortlist'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!id || !m.candidateId) return;
                                const next = m.recruiterStatus === 'offered' ? 'none' : 'offered';
                                await agencyApi.updateMatchRecruiterStatus(id, m.candidateId, next);
                                setMatches((prev) =>
                                  prev.map((item) =>
                                    item.candidateId === m.candidateId ? { ...item, recruiterStatus: next } : item
                                  )
                                );
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                                m.recruiterStatus === 'offered'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              }`}
                            >
                              {m.recruiterStatus === 'offered' ? 'Offered ✓' : 'Mark Offered'}
                            </button>
                          </div>
                        )}
                        <p className="text-xs text-slate-500 mt-1">
                          {m.isRevealed ? (
                            <>
                              {m.currentTitle ? `${m.currentTitle} • ` : ''}
                              {typeof m.relevantExperienceYears === 'number'
                                ? `${m.relevantExperienceYears} yrs relevant`
                                : typeof m.totalExperienceYears === 'number'
                                ? `${m.totalExperienceYears} yrs experience`
                                : m.experienceBand || 'Experience not verified'}
                              {typeof m.relevantExperienceYears === 'number' &&
                              typeof m.totalExperienceYears === 'number' &&
                              m.relevantExperienceYears !== m.totalExperienceYears
                                ? ` (${m.totalExperienceYears} yrs total)`
                                : ''}
                              {m.currentCity ? ` • ${m.currentCity}` : ''}
                            </>
                          ) : (
                            <>
                              {m.experienceBand || 'Experience not verified'}
                              {typeof m.relevantExperienceYears === 'number' ? ` • ${m.relevantExperienceYears} yrs relevant` : ''}
                            </>
                          )}
                        </p>
                        {(typeof m.technicalPercent === 'number' || (Array.isArray(m.experienceByTrack) && m.experienceByTrack.length > 0)) && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {typeof m.technicalPercent === 'number' && typeof m.clientFacingPercent === 'number' && (
                              <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 border border-indigo-200">
                                {m.technicalPercent}% Technical / {m.clientFacingPercent}% Client-Facing
                                {m.consultantRoleType && m.consultantRoleType !== 'standard' ? ` • ${m.consultantRoleType.replace(/_/g, ' ')}` : ''}
                              </span>
                            )}
                            {Array.isArray(m.experienceByTrack) && m.experienceByTrack.length > 1 && m.experienceByTrack.map((t: any, tidx: number) => (
                              <span key={tidx} className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium border ${t.isCurrentTrack ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                {t.track}: {t.years} yrs
                              </span>
                            ))}
                          </div>
                        )}
                        {m.isRevealed && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <p className="text-xs text-emerald-800 font-semibold">
                              Email: {m.email} • Phone: {m.phone}
                            </p>
                            {m.candidateId && (
                              <button
                                type="button"
                                disabled={downloadingCvId === m.candidateId}
                                onClick={() => handleDownloadCandidateCv(m.candidateId, m.candidateName)}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer disabled:opacity-50"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                {downloadingCvId === m.candidateId ? 'Downloading...' : 'Download Original CV'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="inline-flex items-baseline gap-1">
                        <span className="text-2xl font-black text-slate-900">
                          {m.isRevealed && m.overallScore !== undefined ? `${m.overallScore}%` : (m.scoreBandLabel || m.scoreCategory)}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">Match</span>
                      </div>
                    </div>
                  </div>

                  {/* Explainable Skill Matching Reason */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Project-to-Requirement Evidence:
                    </h4>
                    {!m.isRevealed ? (
                      <div className="space-y-2">
                        <p className="text-xs text-slate-500">
                          Matched skills count: <span className="font-bold text-slate-800">{m.matchedSkillCount ?? 0}</span>. Reveal profile to view full project responsibilities and CV.
                        </p>
                        {Array.isArray(m.skillMatchSummary) && m.skillMatchSummary.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {m.skillMatchSummary.map((sm: any, idx: number) => (
                              <span
                                key={idx}
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                                  sm.ruleSatisfied
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : sm.isMandatory
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-slate-50 text-slate-600 border-slate-200'
                                }`}
                              >
                                <span>{sm.ruleSatisfied ? '✓' : '✕'} {sm.skillName}</span>
                                {sm.matchedKeywordOrAlias &&
                                  sm.matchedKeywordOrAlias.toLowerCase() !== String(sm.skillName || '').toLowerCase() && (
                                    <span className="text-[10px] text-cyan-800 font-semibold">
                                      ({sm.matchedKeywordOrAlias})
                                    </span>
                                  )}
                                <span className="text-[10px] opacity-80">• {sm.candidateExperienceBand}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        {m.skillMatches?.map((sm: any, idx: number) => (
                          <div key={idx} className="rounded-lg bg-slate-50 p-2.5 border border-slate-200 space-y-1">
                            <div className="flex justify-between items-center gap-2">
                              <span className="font-bold text-slate-800">{sm.skillName}</span>
                              <Badge variant={sm.ruleSatisfied ? 'success' : 'danger'}>
                                {sm.ruleSatisfied ? 'Satisfied' : 'Not Satisfied'}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-semibold text-slate-700">
                                Exp: {formatYearsAndMonths(sm.candidateExperienceYears)}
                              </span>
                              {sm.candidateCategory && (
                                <span className="rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 font-semibold text-indigo-700">
                                  {String(sm.candidateCategory).replace(/_/g, ' ')}
                                </span>
                              )}
                              {sm.matchedAlternative && sm.matchedAlternative.toLowerCase() !== String(sm.skillName || '').toLowerCase() && (
                                <span className="rounded bg-cyan-50 border border-cyan-200 px-1.5 py-0.5 font-semibold text-cyan-800">
                                  Matched via: {sm.matchedAlternative}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600">{sm.reason}</p>
                            {Array.isArray(sm.demonstratedResponsibilities) && sm.demonstratedResponsibilities.length > 0 && (
                              <ul className="list-disc pl-4 text-[10px] text-slate-500 space-y-0.5">
                                {sm.demonstratedResponsibilities.slice(0, 2).map((resp: string, rIdx: number) => (
                                  <li key={rIdx}>{resp}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {matchesLoading && (
              <p className="mt-4 text-center text-xs font-semibold text-indigo-600">
                Loading category candidates...
              </p>
            )}
            {matchesError === 'TALENT_SEARCH_ENTITLEMENT_REQUIRED' ? (
              <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-5 text-center space-y-2">
                <p className="text-xs font-bold text-indigo-900">
                  Talent Search CV Reveal Package Required
                </p>
                <p className="text-[11px] text-indigo-700">
                  Purchase a Talent Search CV Reveal package (starting ₹399 for 10 reveals) to run Workezzy database matching for this requirement.
                </p>
                <button
                  type="button"
                  onClick={() => setIsPackageModalOpen(true)}
                  className="rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  View CV Reveal Packages
                </button>
              </div>
            ) : matchesError && (
              <p className="mt-4 text-center text-xs font-semibold text-rose-600">
                {matchesError}
              </p>
            )}
            {!matchesLoading && !matchesError && filteredMatches.length === 0 && (
              <p className="mt-4 text-center text-xs text-slate-500">
                No unlocked profiles are available for these filters.
              </p>
            )}

            {matchTotalPages > 1 && (
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={matchPage <= 1 || matchesLoading}
                  onClick={() => setMatchPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="font-semibold text-slate-600">
                  Page {matchPage} of {matchTotalPages}
                </span>
                <button
                  type="button"
                  disabled={matchPage >= matchTotalPages || matchesLoading}
                  onClick={() => setMatchPage((p) => Math.min(matchTotalPages, p + 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
            );
          })()}
        </>
      )}
        </div>
      </div>

      {/* Package Purchase Modal */}
      <Modal
        isOpen={isPackageModalOpen}
        onClose={() => setIsPackageModalOpen(false)}
        title={checkoutEnabled ? 'Purchase Talent Search' : 'Talent Search • purchases currently paused'}
        subtitle="For this requirement only. Processing may return zero qualifying results. No placement is guaranteed."
      >
        <div className="space-y-4">
          {pkgFeedback && (
            <div className={`rounded-xl p-3 text-xs ${pkgFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : pkgFeedback.type === 'info' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
              <p>{pkgFeedback.message}</p>
              {pkgFeedback.retryPayload && (
                <button onClick={handleRetryPackageVerification} disabled={pkgCheckoutBusy || !checkoutEnabled} className="mt-2 font-bold underline">
                  Retry Verification
                </button>
              )}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="text-xs font-bold text-slate-700 uppercase">Starter 10</span>
              <div className="text-2xl font-black text-slate-900 mt-1">₹{prices.pkg_10??399}</div>
              <p className="text-xs text-slate-600 mt-1">Up to 10 candidate profile reveals</p>
              <p className="text-[11px] font-semibold text-slate-700 mt-1">+ 18% GST (₹71.82) = ₹470.82 total</p>
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => handlePurchasePackage('pkg_10')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg border border-slate-600 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Wallet'}
                </button>
                <button
                  onClick={() => handlePurchasePackageRazorpay('pkg_10')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg bg-slate-800 py-2 text-xs font-bold text-white hover:bg-slate-900 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Razorpay'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <span className="text-xs font-bold text-indigo-700 uppercase">Growth 30</span>
              <div className="text-2xl font-black text-indigo-900 mt-1">₹{prices.pkg_30??999}</div>
              <p className="text-xs text-slate-600 mt-1">Up to 30 candidate profile reveals</p>
              <p className="text-[11px] font-semibold text-indigo-800 mt-1">+ 18% GST (₹179.82) = ₹1,178.82 total</p>
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => handlePurchasePackage('pkg_30')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg border border-indigo-600 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Wallet'}
                </button>
                <button
                  onClick={() => handlePurchasePackageRazorpay('pkg_30')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Razorpay'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <span className="text-xs font-bold text-emerald-700 uppercase">Professional 50</span>
              <div className="text-2xl font-black text-emerald-900 mt-1">₹{prices.pkg_50??1249}</div>
              <p className="text-xs text-slate-600 mt-1">Up to 50 candidate profile reveals</p>
              <p className="text-[11px] font-semibold text-emerald-800 mt-1">+ 18% GST (₹226.80) = ₹1,486.80 total</p>
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => handlePurchasePackage('pkg_50')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg border border-emerald-600 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Wallet'}
                </button>
                <button
                  onClick={() => handlePurchasePackageRazorpay('pkg_50')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Razorpay'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4">
              <span className="text-xs font-bold text-violet-700 uppercase">Agency 100</span>
              <div className="text-2xl font-black text-violet-900 mt-1">₹{prices.pkg_100??1999}</div>
              <p className="text-xs text-slate-600 mt-1">Up to 100 candidate profile reveals</p>
              <p className="text-[11px] font-semibold text-violet-800 mt-1">+ 18% GST (₹359.82) = ₹2,358.82 total</p>
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => handlePurchasePackage('pkg_100')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg border border-violet-600 py-2 text-xs font-bold text-violet-700 hover:bg-violet-100 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Wallet'}
                </button>
                <button
                  onClick={() => handlePurchasePackageRazorpay('pkg_100')}
                  disabled={pkgCheckoutBusy || !checkoutEnabled}
                  className="w-full rounded-lg bg-violet-600 py-2 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50"
                >
                  {pkgCheckoutBusy ? 'Processing...' : 'Pay via Razorpay'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Reveal Confirmation Modal */}
      <Modal
        isOpen={isRevealModalOpen}
        onClose={() => setIsRevealModalOpen(false)}
        title="Confirm Profile Reveal"
        subtitle={`Deducts ${selectedCandidates.length} profile(s) from active package quota`}
      >
        <div className="space-y-4 text-xs text-slate-700">
          <p>
            You are revealing <strong>{selectedCandidates.length}</strong> candidate profile(s).
          </p>
          <p>
            Active package allowance remaining: <strong>{remainingAllowance}</strong>
          </p>
          <div className="rounded-lg bg-amber-50 p-3 border border-amber-200 text-amber-800">
            Important: Candidate identities and contact details will be fully unlocked. Once revealed under this requirement, you will never be charged again for these candidates under this opening.
          </div>
          <button
            onClick={handleRevealSelected}
            disabled={revealing}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            {revealing ? 'Revealing...' : 'Confirm & Reveal Selected Profiles'}
          </button>
        </div>
      </Modal>

      {/* Applicant Profile Modal */}
      <Modal
        isOpen={Boolean(profileModalApp)}
        onClose={() => setProfileModalApp(null)}
        title={profileModalApp?.candidateId?.fullName || 'Candidate Profile'}
        subtitle={
          profileModalApp?.candidateId?.currentTitle
            ? `${profileModalApp.candidateId.currentTitle}${profileModalApp.candidateId.totalExperienceYears ? ` • ${profileModalApp.candidateId.totalExperienceYears} yrs` : ''}`
            : 'Applicant Summary'
        }
      >
        {profileModalApp && (
          <div className="space-y-4 text-xs text-slate-700">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Location</p>
                <p className="font-bold text-slate-900">{profileModalApp.candidateId?.currentCity || 'India'}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Application Status</p>
                <p className="font-bold text-slate-900 uppercase">{String(profileModalApp.status || '').replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Email</p>
                <p className="font-mono text-slate-800">
                  {profileModalApp.candidateId?.isRevealed && profileModalApp.candidateId?.email
                    ? profileModalApp.candidateId.email
                    : 'Masked (Reveal Required)'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Phone</p>
                <p className="font-mono text-slate-800">
                  {profileModalApp.candidateId?.isRevealed && profileModalApp.candidateId?.phone
                    ? profileModalApp.candidateId.phone
                    : 'Masked (Reveal Required)'}
                </p>
              </div>
            </div>

            {profileModalApp.candidateId?.summary && (
              <div>
                <p className="text-[11px] font-bold text-slate-600 mb-1">Profile Summary</p>
                <p className="text-slate-700 leading-relaxed">{profileModalApp.candidateId.summary}</p>
              </div>
            )}

            {Array.isArray(profileModalApp.candidateId?.skills) && profileModalApp.candidateId.skills.length > 0 && (
              <div>
                <p className="text-[11px] font-bold text-slate-600 mb-1.5">Verified & Listed Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {profileModalApp.candidateId.skills.map((skill: string) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              {profileModalApp.candidateId?.canAccessCv && profileModalApp.candidateId?._id && (
                <button
                  type="button"
                  disabled={downloadingCvId === profileModalApp.candidateId._id}
                  onClick={() =>
                    handleDownloadCandidateCv(
                      profileModalApp.candidateId._id,
                      profileModalApp.candidateId.fullName
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer disabled:opacity-50"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {downloadingCvId === profileModalApp.candidateId._id
                    ? 'Downloading...'
                    : 'Download Original CV'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setProfileModalApp(null)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
