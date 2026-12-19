import { ScreeningResults } from '../../components/ScreeningResults';
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Upload,
  FileText,
  Sparkles,
  ShieldCheck,
  Trash2,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Search,
  Layers,
  CreditCard,
  ArrowLeft,
  Clock,
  Check,
  XCircle,
} from 'lucide-react';
import { agencyApi, privateCvApi } from '../../api/agencyApi';
import type { VerifyPaymentParams } from '../../api/paymentApi';
import { retryRazorpayVerification, startRazorpayCheckout } from '../../utils/razorpayCheckout';

interface CreditSummary {
  availableCredits: number;
  reservedCredits: number;
  totalPurchasedCredits: number;
  trialClaimed: boolean;
  paidScreeningEnabled: boolean;
}

interface UploadItemResult {
  fileName: string;
  status: 'queued' | 'processing' | 'extracted' | 'duplicate' | 'failed' | 'insufficient_credits';
  candidateId?: string;
  creditConsumed: boolean;
  message: string;
}

function formatYearsAndMonths(years?: number): string {
  if (typeof years !== 'number' || !Number.isFinite(years) || years < 0) return 'Not verified';
  if (years === 0) return '0 yrs 0 mos';
  const totalMonths = Math.round(years * 12);
  const yrs = Math.floor(totalMonths / 12);
  const mos = totalMonths % 12;
  return `${yrs} yr${yrs === 1 ? '' : 's'} ${mos} mo${mos === 1 ? '' : 's'}`;
}

const SCREENING_PACKAGES = [
  { id: 'screen_50', label: 'Starter 50', credits: 50, price: 499 },
  { id: 'screen_100', label: 'Growth 100', credits: 100, price: 799 },
  { id: 'screen_250', label: 'Professional 250', credits: 250, price: 1499 },
  { id: 'screen_500', label: 'Agency 500', credits: 500, price: 2499 },
  { id: 'screen_1000', label: 'Bulk 1,000', credits: 1000, price: 3999 },
] as const;

export const PrivateCvScreening: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialReqId = searchParams.get('requirementId') || '';

  const [credits, setCredits] = useState<CreditSummary | null>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [selectedReqId, setSelectedReqId] = useState(initialReqId);
  const [searchQuery, setSearchQuery] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);
  const [uploadResults, setUploadResults] = useState<UploadItemResult[]>([]);


  const [showPackageModal, setShowPackageModal] = useState(false);
  const [pkgBusy, setPkgBusy] = useState(false);
  const [pending,setPending]=useState<VerifyPaymentParams>();
  const retry=async()=>{
    if(!pending)return;
    await retryRazorpayVerification(pending,async()=>{
      setPending(undefined);
      setBanner({type:'success',text:'Verified payment received.'});
      await loadWorkspace();
    },(text,payload)=>{
      setPending(payload);
      setBanner({type:'error',text});
    });
  };
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    try {
      const [credRes, candRes, reqRes] = await Promise.all([
        privateCvApi.getCredits(),
        privateCvApi.listCandidates({ search: searchQuery || undefined }),
        agencyApi.getRequirements(),
      ]);
      if (credRes.data?.success) setCredits(credRes.data);
      if (candRes.data?.success) setCandidates(candRes.data.candidates || []);
      if (reqRes.data?.success) {
        const reqs = reqRes.data.requirements || [];
        setRequirements(reqs);
        if (!selectedReqId && reqs.length > 0) {
          setSelectedReqId(reqs[0]._id);
        }
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Failed to load Private CV workspace.' });
    }
  }, [searchQuery, selectedReqId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => /\.(pdf|docx)$/i.test(f.name));
    if (files.length === 0) {
      setBanner({ type: 'error', text: 'Please select PDF or DOCX resume files only (ZIP/folders excluded).' });
      return;
    }

    setUploading(true);
    setBanner(null);
    setUploadProgressText(`Uploading and extracting ${files.length} resume(s)...`);
    setUploadResults(
      files.map((f) => ({
        fileName: f.name,
        status: 'processing',
        creditConsumed: false,
        message: 'Queued for extraction...',
      }))
    );

    try {
      const res = await privateCvApi.uploadResumes(files,selectedReqId);
      if (res.data?.success && Array.isArray(res.data.results)) {
        setUploadResults(res.data.results);
        const extractedCount = res.data.results.filter((r: any) => r.status === 'extracted').length;
        const dupCount = res.data.results.filter((r: any) => r.status === 'duplicate').length;
        setBanner({
          type: 'success',
          text: `Processed ${files.length} file(s): ${extractedCount} extracted, ${dupCount} duplicate(s) skipped (0 extra credits).`,
        });
        await loadWorkspace();
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Resume upload failed.' });
    } finally {
      setUploading(false);
      setUploadProgressText(null);
    }
  };

  const handleRetryCandidate = async (candidateId: string) => {
    setBanner(null);
    try {
      const res = await privateCvApi.retryExtraction(candidateId);
      setBanner({ type: 'success', text: res.data?.message || 'Retry succeeded.' });
      await loadWorkspace();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Retry failed.' });
    }
  };


  const handleDownloadCv = async (candidateId: string) => {
    try {
      const res = await privateCvApi.downloadCv(candidateId);
      if (res.data?.downloadUrl) {
        window.open(res.data.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Unable to download CV.' });
    }
  };

  const handleStatusChange = async (candidateId: string, recruiterStatus: 'shortlisted' | 'rejected' | 'none') => {
    try {
      await privateCvApi.updateStatus(candidateId, recruiterStatus);
      setCandidates((prev) => prev.map((c) => (c._id === candidateId ? { ...c, recruiterStatus } : c)));
    } catch (err: any) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Failed to update status.' });
    }
  };

  const handleDeleteCandidate = async (candidateId: string) => {
    try {
      await privateCvApi.deleteCandidate(candidateId);
      setConfirmDeleteId(null);
      setBanner({ type: 'success', text: 'Private CV permanently deleted from pool and storage.' });
      await loadWorkspace();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.response?.data?.message || 'Delete failed.' });
    }
  };

  const handleBuyScreeningPackage = async (pkgId: string, label: string) => {
    if (!credits?.paidScreeningEnabled) {
      setBanner({
        type: 'info',
        text: 'Paid screening packages are currently disabled pending production capacity cutover.',
      });
      return;
    }
    setPkgBusy(true);
    await startRazorpayCheckout({
      orderParams: { itemType: 'screening_package', packageType: pkgId as any,requirementId:selectedReqId,scopeSource:'private_cv' },
      description: `HireSmart Screening Credits — ${label}`,
      themeColor: '#4F46E5',
      onSuccess: async () => {
        setPkgBusy(false);
        setShowPackageModal(false);
        setBanner({ type: 'success', text: 'Screening credits added to your agency pool!' });
        await loadWorkspace();
      },
      onCancel: () => {
        setPkgBusy(false);
      },
      onError: (msg,payload) => {
        setPending(payload);
        setShowPackageModal(false);
        setPkgBusy(false);
        setBanner({ type: 'error', text: msg });
      },
    });
  };


  return (
    <div className="min-h-screen bg-[#F8FAFC] py-6 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-1">
              <Link to="/agency" className="inline-flex items-center gap-1 hover:underline">
                <ArrowLeft className="h-3.5 w-3.5" /> HireSmart Dashboard
              </Link>
              <span>/</span>
              <span>Private CV Screening</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Private Agency CV Pool &amp; JD Screening
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Upload your agency&apos;s CVs once, and manage authorized original documents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">Screening Credits</p>
              <p className="text-xl font-black text-indigo-950">{credits?.availableCredits ?? 0}</p>
            </div>
            <button
              onClick={() => setShowPackageModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm"
            >
              <CreditCard className="h-4 w-4" /> Purchase Screening Credits
            </button>
          </div>
        </div>

        {/* Privacy & Isolation Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
          <div>
            <strong>Strict Private Pool Isolation:</strong> Resumes uploaded here belong exclusively to your agency and are{' '}
            <strong>never</strong> added to the public Workezzy candidate database or Job Assist. Private rematching is unavailable pending pricing approval.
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

        {/* Upload + Match Control Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Drag-and-Drop Multi-CV Upload */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Upload className="h-4 w-4 text-indigo-600" /> Upload Private CVs (PDF / DOCX)
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">1 credit per new unique CV</span>
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files) handleFilesSelected(e.dataTransfer.files);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition ${
                isDragging ? 'border-indigo-500 bg-indigo-50/70' : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400'
              }`}
            >
              <Upload className="h-8 w-8 text-indigo-600 mb-2" />
              <p className="text-sm font-bold text-slate-800">Drag &amp; drop PDF or DOCX resumes here</p>
              <p className="text-xs text-slate-500 mt-1">or click to select up to 20 files at once</p>
              <input
                type="file"
                multiple
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                disabled={uploading}
                onChange={(e) => e.target.files && handleFilesSelected(e.target.files)}
              />
            </label>

            {uploadProgressText && (
              <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800">
                <Clock className="h-4 w-4 animate-spin" /> {uploadProgressText}
              </div>
            )}

            {uploadResults.length > 0 && (
              <div className="max-h-44 overflow-y-auto space-y-1.5 border-t border-slate-100 pt-3">
                {uploadResults.map((r, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <div className="truncate pr-2">
                      <span className="font-semibold text-slate-800">{r.fileName}</span>
                      <p className="text-[11px] text-slate-500 truncate">{r.message}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        r.status === 'extracted'
                          ? 'bg-emerald-100 text-emerald-700'
                          : r.status === 'duplicate'
                          ? 'bg-sky-100 text-sky-700'
                          : r.status === 'processing' || r.status === 'queued'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Requirement-Based Private CV Matching */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-600" /> Screen Private CVs Against Requirement
              </h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                Requires screening credits
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Existing Requirement</label>
              <select
                value={selectedReqId}
                onChange={(e) => setSelectedReqId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="">-- Choose a requirement --</option>
                {requirements.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title} ({r.location || 'Remote/Flexible'}) — {r.status}
                  </option>
                ))}
              </select>
            </div>

            <ScreeningResults key={selectedReqId} id={selectedReqId} source="private_cv" labels={new Map(candidates.map(c=>[c._id,c.fullName]))}/>

          </div>
        </div>


        {/* Private CV Pool Listing & Management */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-600" /> Private CV Pool ({candidates.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, role, or file..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {candidates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
              No private CVs uploaded yet. Upload PDF or DOCX resumes above to build your agency&apos;s private pool.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Candidate / File</th>
                    <th className="py-2.5 pr-4">Experience</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidates.map((c) => (
                    <tr key={c._id}>
                      <td className="py-3 pr-4">
                        <div className="font-bold text-slate-900">{c.fullName}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <FileText className="h-3 w-3" /> {c.originalFileName}
                          {c.currentTitle ? ` • ${c.currentTitle}` : ''}
                        </div>
                        {c.extractionError && (
                          <p className="text-[11px] text-rose-600 mt-0.5">{c.extractionError}</p>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{formatYearsAndMonths(c.totalExperienceYears)}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            c.extractionStatus === 'verified'
                              ? 'bg-emerald-100 text-emerald-700'
                              : c.extractionStatus === 'failed'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {c.extractionStatus}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2 whitespace-nowrap">
                        {c.extractionStatus === 'failed' && (
                          <button
                            onClick={() => handleRetryCandidate(c._id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-50"
                          >
                            <RefreshCw className="h-3 w-3" /> Retry
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadCv(c._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Download className="h-3 w-3" /> CV
                        </button>
                        {confirmDeleteId === c._id ? (
                          <span className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleDeleteCandidate(c._id)}
                              className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              Confirm Delete
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(c._id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Screening Credit Packages Modal */}
      {showPackageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Screening Credit Packages</h3>
                <p className="text-xs text-slate-500">
                  Processing may yield zero qualifying results. GST is additional.
                </p>
              </div>
              <button onClick={() => setShowPackageModal(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {!credits?.paidScreeningEnabled && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Paid screening packages are currently disabled pending live capacity cutover.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SCREENING_PACKAGES.map((pkg) => (
                <div key={pkg.id} className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold text-indigo-700 uppercase">{pkg.label}</p>
                    <p className="text-2xl font-black text-slate-900 mt-1">₹{pkg.price}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{pkg.credits} CVs · up to {({50:15,100:15,250:25,500:40,1000:75} as Record<number,number>)[pkg.credits]} results</p>
                  </div>
                  <button
                    onClick={() => handleBuyScreeningPackage(pkg.id, pkg.label)}
                    disabled={pkgBusy || !!pending || !selectedReqId || !credits?.paidScreeningEnabled}
                    className="mt-4 w-full rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {credits?.paidScreeningEnabled ? 'Buy with Razorpay' : 'Coming Soon'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
