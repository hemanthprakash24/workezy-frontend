import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { candidateApi } from '../../api/candidateApi';
import { FileCheck2, Lock, Sparkles, Check, ArrowRight } from 'lucide-react';

export const ResumeReadinessPage: React.FC = () => {
  const [config, setConfig] = useState<any>(null);
  const [targetDesignation, setTargetDesignation] = useState('Software Engineer');
  const [preview, setPreview] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const signedInCandidate = isAuthenticated && user?.role === 'candidate';
  const [profileConfirmed, setProfileConfirmed] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');

  useEffect(() => {
    api.get('/growth/public-config').then((r) => setConfig(r.data)).catch(() => undefined);
  }, []);

  useEffect(() => {
    setProfileConfirmed(false);
    if (!signedInCandidate) return;
    let active = true;
    setProfileLoading(true);
    candidateApi.getProfile().then(r => {
      if (active) setProfileConfirmed(Boolean(r.data?.candidate?.isProfileConfirmed));
    }).catch(() => undefined).finally(() => { if (active) setProfileLoading(false); });
    return () => { active = false; };
  }, [signedInCandidate, user?.id]);

  const uploadResume = async () => {
    if (!signedInCandidate || !file) return;
    setUploading(true); setError(null); setUploadNotice(''); setPreview(null);
    try {
      const result = await candidateApi.uploadResume(file);
      if (!result.data?.success) throw new Error('Upload did not complete.');
      setProfileConfirmed(false); setFile(null);
      setUploadNotice('Resume uploaded. Review and confirm your extracted profile in Candidate Dashboard, then return here.');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Upload unsuccessful. Please try a supported file.');
    } finally { setUploading(false); }
  };

  const runReadinessCheck = async () => {
    if (!signedInCandidate || !profileConfirmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/growth/candidate/analyze-and-preview', { targetDesignation });
      setPreview(res.data);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Please sign in to your Workezzy Candidate account and upload your resume to run a free readiness preview.'
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf=async()=>{
    if(!signedInCandidate || !preview?.versionId || preview.cleanPdfSupported===false) return;
    setError(null);
    try {
      const {data}=await api.get('/growth/candidate/versions/'+encodeURIComponent(preview.versionId)+'/download-pdf',{responseType:'blob'});
      const url=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));
      const a=document.createElement('a');a.href=url;a.download='workezzy-ats-resume.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    } catch(err:any) {
      const body=err?.response?.data;
      let message='Clean PDF is available only with an active eligible entitlement.';
      if(body instanceof Blob){try { message=JSON.parse(await body.text()).message || message; }catch{}}
      else if(body?.message)message=body.message;
      setError(message);
    }
  };

  const cp = config?.candidateProducts;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-teal-500/30 p-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-4">
            <FileCheck2 className="w-4 h-4" /> Candidate Resume Intelligence
          </div>
          <h1 className="text-3xl md:text-4xl font-bold">Is Your Resume Job-Ready?</h1>
          <p className="text-xl text-teal-300 font-semibold mt-1">Check for FREE.</p>
          <p className="text-slate-300 mt-2 max-w-2xl">
            Sign in to upload your resume, review and confirm the extracted profile, and see a free improved preview.
          </p>
          <p className="text-xs text-slate-400 mt-2">
            Analysis and watermarked preview are free. Clean ATS-friendly PDF download requires Resume Pro or Career Intelligence Apply.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 items-center">
            <input
              value={targetDesignation}
              onChange={(e) => setTargetDesignation(e.target.value)}
              placeholder="Target Role (e.g. Java Developer, Chartered Accountant)"
              className="px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white w-full sm:w-80"
            />
            {signedInCandidate ? (
              <>
                <button onClick={runReadinessCheck} disabled={loading || profileLoading || !profileConfirmed || uploading}
                  className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-teal-500 to-indigo-600 font-semibold text-sm text-white disabled:opacity-50">
                  {loading ? 'Analyzing...' : 'Check & Improve My Resume'}
                </button>
                <Link to="/candidate" className="px-4 py-2.5 rounded-lg bg-slate-800 text-sm text-slate-200">
                  {profileConfirmed ? 'Candidate Dashboard' : 'Review & Confirm Profile'}
                </Link>
              </>
            ) : (
              <Link to="/candidate/login?redirect=%2Fresume-readiness" className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-teal-500 to-indigo-600 font-semibold text-sm text-white inline-flex items-center gap-1">
                Candidate Sign In <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {signedInCandidate && (
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-3">
            <h2 className="font-semibold">Upload your own resume</h2>
            <p className="text-sm text-slate-300">Uploading replaces your current profile resume and requires a fresh review before analysis. No recruiter sharing is required to use this free preview.</p>
            <input aria-label="Choose resume file" type="file" accept=".pdf,.docx,.doc,.png,.jpg,.jpeg" disabled={uploading}
              onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <button type="button" onClick={uploadResume} disabled={!file || uploading} className="px-4 py-2 rounded-xl bg-slate-700 text-white disabled:opacity-50">
              {uploading ? 'Uploading...' : 'Upload & Review'}
            </button>
            {uploadNotice && <p className="text-sm text-teal-300" role="status">{uploadNotice}</p>}
            {!profileConfirmed && !profileLoading && <p className="text-sm text-amber-200">Confirm your profile before running the readiness check.</p>}
            <Link to="/candidate" className="text-sm text-teal-300 underline">Open Candidate Dashboard</Link>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-amber-950/60 border border-amber-500/40 p-4 text-sm text-amber-200">
            {error}
          </div>
        )}

        {preview && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-5">
                <div className="text-xs text-slate-400">Original Readiness Score</div>
                <div className="text-3xl font-bold mt-1">{preview.originalScore}/100</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-teal-500/40 p-5">
                <div className="text-xs text-slate-400">Optimized Readiness Score</div>
                <div className="text-3xl font-bold text-teal-300 mt-1">{preview.optimizedScore}/100</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-indigo-500/40 p-5">
                <div className="text-xs text-slate-400">Readiness Score Change</div>
                <div className="text-3xl font-bold text-indigo-300 mt-1">
                  {preview.scoreDelta >= 0 ? `+${preview.scoreDelta}` : preview.scoreDelta}
                </div>
              </div>
            </div>
            {preview.disclaimer && <p className="text-xs text-slate-300">{preview.disclaimer}</p>}
            {preview.cleanPdfSupported === false && <p className="rounded-lg border border-amber-500/40 p-3 text-sm text-amber-200">PDF export for all characters in this resume is not supported yet. Your preview remains available. Do not purchase solely for the clean PDF until support is confirmed.</p>}

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Watermarked Improved Preview</h2>
                <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                  <Lock className="w-3.5 h-3.5" /> Clean PDF requires eligible plan
                </span>
              </div>
              {preview.cleanPdfSupported !== false && signedInCandidate && (
                <button type="button" onClick={downloadPdf} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold">Download clean PDF with existing plan</button>
              )}
              <div
                className="rounded-lg overflow-hidden"
                dangerouslySetInnerHTML={{ __html: preview.watermarkedPreviewHtml }}
              />
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-300" /> Candidate Plans & Product Portfolio
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-5 space-y-2">
              <div className="font-semibold">Free</div>
              <div className="text-2xl font-bold">₹0</div>
              <p className="text-xs text-slate-400">Free account & manual job applications</p>
              <ul className="text-xs text-slate-300 space-y-1 pt-2">
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> Candidate profile</li>
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> Readiness assessment & preview</li>
              </ul>
            </div>
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-5 space-y-2">
              <div className="font-semibold">Job Assist</div>
              <div className="text-2xl font-bold">₹{cp?.jobAssistPriceRupees ?? 200}</div>
              <p className="text-xs text-slate-400">{cp?.jobAssistDurationMonths ?? 6} months validity</p>
              <ul className="text-xs text-slate-300 space-y-1 pt-2">
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> Existing resume auto-apply</li>
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> Application tracking</li>
              </ul>
            </div>
            <div className="rounded-xl bg-slate-950 border border-indigo-500/50 p-5 space-y-2">
              <div className="font-semibold text-indigo-300">Resume Pro</div>
              <div className="text-2xl font-bold">₹{cp?.resumeProPriceRupees ?? 199}</div>
              <p className="text-xs text-slate-400">One-time purchase</p>
              <ul className="text-xs text-slate-300 space-y-1 pt-2">
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> Clean ATS PDF download</li>
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> {cp?.resumeProCustomizations ?? 4} JD customizations</li>
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> {cp?.resumeProApplications ?? 4} intelligent applications</li>
              </ul>
            </div>
            <div className="rounded-xl bg-gradient-to-b from-indigo-950 to-slate-950 border border-teal-400/50 p-5 space-y-2">
              <div className="font-semibold text-teal-300">Career Intelligence Apply</div>
              <div className="text-2xl font-bold">₹{cp?.careerIntelligencePriceRupees ?? 699}</div>
              <p className="text-xs text-slate-400">{cp?.careerIntelligenceDurationMonths ?? 4} months • Upgrade from ₹199 for ₹{cp?.upgradePriceRupees ?? 500}</p>
              <ul className="text-xs text-slate-300 space-y-1 pt-2">
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> Clean ATS PDF + tailored resumes</li>
                <li><Check className="w-3.5 h-3.5 inline text-teal-400" /> Automated Workezzy applications</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
