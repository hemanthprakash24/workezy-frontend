import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { FileCheck2, Lock, Sparkles, Check, ArrowRight } from 'lucide-react';

export const ResumeReadinessPage: React.FC = () => {
  const [config, setConfig] = useState<any>(null);
  const [targetDesignation, setTargetDesignation] = useState('Software Engineer');
  const [preview, setPreview] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/growth/public-config').then((r) => setConfig(r.data)).catch(() => undefined);
  }, []);

  const runReadinessCheck = async () => {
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
            Upload your resume. Discover what&apos;s missing. See your improved resume before you pay.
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
            <button
              onClick={runReadinessCheck}
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-teal-500 to-indigo-600 font-semibold text-sm text-white"
            >
              {loading ? 'Analyzing...' : 'Check & Improve My Resume'}
            </button>
            <Link
              to="/candidate/login"
              className="px-4 py-2.5 rounded-lg bg-slate-800 text-sm text-slate-200 inline-flex items-center gap-1"
            >
              Candidate Sign In <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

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
                <div className="text-xs text-slate-400">Verified Improvement</div>
                <div className="text-3xl font-bold text-indigo-300 mt-1">
                  {preview.scoreDelta >= 0 ? `+${preview.scoreDelta}` : preview.scoreDelta}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Watermarked Improved Preview</h2>
                <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                  <Lock className="w-3.5 h-3.5" /> Clean PDF Locked Until Purchase
                </span>
              </div>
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
