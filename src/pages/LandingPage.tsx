import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/authApi';
import {
  Sparkles,
  Briefcase,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Zap,
  ArrowRight,
  UserCheck,
  Building2,
  FileSpreadsheet
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState<string | null>(null);

  // Quick Demo Login Handler
  const handleQuickDemoLogin = async (role: 'candidate' | 'agency' | 'admin') => {
    setLoading(role);
    try {
      let email = 'arun.java@example.com';
      let password = 'Candidate#2026';
      let targetPath = '/candidate';

      if (role === 'agency') {
        email = 'recruiter@apextalent.com';
        password = 'ApexRecruiter#2026';
        targetPath = '/agency';
      } else if (role === 'admin') {
        email = 'admin@workessy.com';
        password = 'WorkessyAdmin#2026';
        targetPath = '/admin';
      }

      const res = await authApi.login({ email, password });
      if (res.data.success) {
        setAuth(res.data.token, res.data.user);
        navigate(targetPath);
      }
    } catch (err: any) {
      console.error('Demo login error:', err);
      // Fallback direct navigation for offline review
      if (role === 'candidate') navigate('/candidate');
      else if (role === 'agency') navigate('/agency');
      else navigate('/admin');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-navy-950 py-24 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent pointer-events-none"></div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Project-to-Requirement Intelligence Platform
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl max-w-4xl leading-tight">
            Recruitment automation powered by <span className="text-emerald-400">verified project evidence</span>, not keyword frequency.
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl leading-relaxed">
            Workessy analyzes candidates at the project and responsibility level—evaluating whether a skill was demonstrated in the current project, earlier projects, or merely mentioned in general.
          </p>

          {/* Instant Access Portal Cards */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Candidate Portal */}
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-6 backdrop-blur transition hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/10 flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                  <UserCheck className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-white">Candidate Platform</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Upload resume, extract 3-category skills with responsibility evidence, set consent, and activate Job Assist.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-700/60">
                <button
                  onClick={() => handleQuickDemoLogin('candidate')}
                  disabled={loading !== null}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  {loading === 'candidate' ? 'Authenticating...' : 'Enter Candidate Portal'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Agency Portal */}
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-6 backdrop-blur transition hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-white">Recruitment Agency</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Requirement slots, JD intelligence, recruiter matching rules (mandatory current project), candidate reveals & wallet.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-700/60">
                <button
                  onClick={() => handleQuickDemoLogin('agency')}
                  disabled={loading !== null}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  {loading === 'agency' ? 'Authenticating...' : 'Enter Agency Portal'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Super Admin */}
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-6 backdrop-blur transition hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10 flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-white">Super Admin Control</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Dynamic business pricing, slot limits, AI provider selection, revenue metrics, audit logs & governance.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-700/60">
                <button
                  onClick={() => handleQuickDemoLogin('admin')}
                  disabled={loading !== null}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
                >
                  {loading === 'admin' ? 'Authenticating...' : 'Enter Super Admin'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Differentiation: 3 Skill Categories */}
      <section className="py-20 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600">The Workessy Difference</h2>
            <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight sm:text-4xl">
              Three Strict Skill Categories & Evidence Strength
            </p>
            <p className="mt-4 text-base text-slate-600">
              Never treat a skill in the general skills section as confirmed project experience. Our intelligence engine categorizes every skill with concrete evidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-50/40 p-6">
              <div className="inline-block rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 mb-3">
                Category 1
              </div>
              <h3 className="text-lg font-bold text-slate-900">Current Project Skills</h3>
              <p className="mt-2 text-sm text-slate-600">
                Skills actively used in the candidate's current project with verified responsibility evidence and recency.
              </p>
              <div className="mt-4 rounded-lg bg-white p-3 border border-emerald-200 text-xs font-mono text-emerald-900">
                Evidence: Strong (in active responsibilities)
              </div>
            </div>

            <div className="rounded-2xl border-2 border-indigo-500/30 bg-indigo-50/40 p-6">
              <div className="inline-block rounded-lg bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800 mb-3">
                Category 2
              </div>
              <h3 className="text-lg font-bold text-slate-900">Previous Project Skills</h3>
              <p className="mt-2 text-sm text-slate-600">
                Skills demonstrated in prior projects. Verified through past responsibilities with tracked project duration.
              </p>
              <div className="mt-4 rounded-lg bg-white p-3 border border-indigo-200 text-xs font-mono text-indigo-900">
                Evidence: Strong / Partial
              </div>
            </div>

            <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-6">
              <div className="inline-block rounded-lg bg-slate-200 px-3 py-1 text-xs font-bold text-slate-800 mb-3">
                Category 3
              </div>
              <h3 className="text-lg font-bold text-slate-900">General & Additional Skills</h3>
              <p className="mt-2 text-sm text-slate-600">
                Skills mentioned in the resume but not demonstrated in any specific project responsibilities.
              </p>
              <div className="mt-4 rounded-lg bg-white p-3 border border-slate-200 text-xs font-mono text-slate-700">
                Evidence: Weak (Never counts as confirmed experience)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial Architecture Snapshot */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800 mb-4">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Commercial Integrity
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Separated Commercial Architecture
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Workessy maintains two independent, predictable commercial models for agencies and candidates:
              </p>
              <ul className="mt-6 space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-xs font-bold">1</div>
                  <div>
                    <strong className="text-slate-900">Requirement Slots:</strong> One slot allows one unique active client requirement for 30 days. Reusable after genuine closure.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-xs font-bold">2</div>
                  <div>
                    <strong className="text-slate-900">Profile Packages:</strong> ₹999 for up to 30 profiles, ₹1,260 for up to 50 profiles. Reveals can be drawn in multiple batches under the same requirement with zero duplicate billing.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-xs font-bold">3</div>
                  <div>
                    <strong className="text-slate-900">Candidate Job Assist:</strong> ₹200 for 6 months. Unlimited internal matching and auto-apply strictly within Workessy.
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <h3 className="font-bold text-slate-900 text-lg mb-4">Transparent Pricing Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm">
                  <span className="font-medium text-slate-700">Requirement Slot (30-day lifecycle)</span>
                  <span className="font-bold text-slate-900">₹2,500 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm">
                  <span className="font-medium text-slate-700">Profile Package (Up to 30 profiles)</span>
                  <span className="font-bold text-slate-900">₹999 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm">
                  <span className="font-medium text-slate-700">Profile Package (Up to 50 profiles)</span>
                  <span className="font-bold text-slate-900">₹1,260 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
                <div className="flex justify-between items-center py-2.5 text-sm">
                  <span className="font-medium text-slate-700">Candidate Job Assist (6 Months)</span>
                  <span className="font-bold text-emerald-600">₹200 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
