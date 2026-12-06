import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  Sparkles,
  Search,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  Building2,
  Cpu,
  Layers,
  Zap,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [heroSearch, setHeroSearch] = useState('');
  const [heroLocation, setHeroLocation] = useState('');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.trim()) params.set('search', heroSearch.trim());
    if (heroLocation.trim()) params.set('location', heroLocation.trim());
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  };

  const handleCandidatePortal = () => {
    if (isAuthenticated && user?.role === 'candidate') {
      navigate('/candidate');
    } else {
      navigate('/candidate/login');
    }
  };

  const handleAgencyPortal = () => {
    if (isAuthenticated && (user?.role === 'agency_admin' || user?.role === 'recruiter')) {
      navigate('/agency');
    } else {
      navigate('/agency/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Futuristic Hero Section */}
      <section className="relative overflow-hidden bg-[#04091e] py-20 sm:py-24 text-white">
        {/* Aurora & Grid Effects */}
        <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> AI-Powered Project-Evidence Recruitment
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Zap className="h-3.5 w-3.5" /> Zero Keyword Stuffing
            </span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl max-w-4xl leading-[1.1]">
            Hire &amp; get hired on{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent">
              verified project evidence
            </span>
            , not resume buzzwords.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Workezzy evaluates every skill at the project and responsibility level—distinguishing active current-project execution from past projects and generic skill lists.
          </p>

          {/* Instant Hero Job Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 max-w-3xl rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-xl shadow-2xl shadow-cyan-950/40"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5 relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-cyan-300" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Role, skill, or keyword (e.g. Sales, React)"
                  className="w-full rounded-xl bg-slate-950/60 border border-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-4 relative">
                <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-cyan-300" />
                <input
                  type="text"
                  value={heroLocation}
                  onChange={(e) => setHeroLocation(e.target.value)}
                  placeholder="City (e.g. Chennai, Bengaluru)"
                  className="w-full rounded-xl bg-slate-950/60 border border-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-emerald-400 transition cursor-pointer"
              >
                Explore Jobs <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Portal Cards */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Candidate Portal */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:bg-white/[0.08] flex flex-col justify-between">
              <div>
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500/25 to-cyan-500/25 border border-emerald-400/30 text-emerald-300 flex items-center justify-center mb-4">
                  <UserCheck className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-white">Candidate Platform</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Upload your resume, verify 3-category project skills, browse live openings, and apply in one click.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-col gap-2">
                <button
                  onClick={handleCandidatePortal}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
                >
                  Enter Candidate Portal <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate('/jobs')}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition cursor-pointer"
                >
                  Browse All Live Jobs
                </button>
              </div>
            </div>

            {/* Agency Portal */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-indigo-400/50 hover:bg-white/[0.08] flex flex-col justify-between">
              <div>
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-indigo-500/25 to-violet-500/25 border border-indigo-400/30 text-indigo-300 flex items-center justify-center mb-4">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-white">Recruitment Agency</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Designation-led JD upload, AI skill intelligence, conflict detection, project-evidence matching &amp; wallet.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10">
                <button
                  onClick={handleAgencyPortal}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-bold text-white transition hover:from-indigo-400 hover:to-violet-400 cursor-pointer"
                >
                  Enter Agency Portal <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Platform Governance */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-purple-400/50 hover:bg-white/[0.08] flex flex-col justify-between">
              <div>
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-purple-500/25 to-pink-500/25 border border-purple-400/30 text-purple-300 flex items-center justify-center mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-white">Platform Governance</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Multi-tenant isolation, deterministic mathematical scoring, Razorpay webhook idempotency &amp; AI resilience.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10">
                <a
                  href="#evidence-intelligence"
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
                >
                  Explore Architecture <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Differentiation: 3 Skill Categories */}
      <section id="evidence-intelligence" className="py-20 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-200 mb-3">
              <Cpu className="h-3.5 w-3.5" /> The Workezzy Difference
            </div>
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
              Three Strict Skill Categories &amp; Evidence Strength
            </p>
            <p className="mt-4 text-base text-slate-600">
              Never treat a skill in a generic list as confirmed project experience. Our intelligence engine categorizes every skill with verifiable evidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/70 to-white p-6 shadow-sm hover:shadow-md transition">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 mb-3">
                <Layers className="h-3.5 w-3.5" /> Category 1
              </div>
              <h3 className="text-lg font-bold text-slate-900">Current Project Skills</h3>
              <p className="mt-2 text-sm text-slate-600">
                Skills actively used in the candidate&apos;s current project with verified responsibility evidence and recency.
              </p>
              <div className="mt-4 rounded-xl bg-white p-3 border border-emerald-200 text-xs font-mono text-emerald-900">
                Evidence: Strong (in active responsibilities)
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-b from-indigo-50/70 to-white p-6 shadow-sm hover:shadow-md transition">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800 mb-3">
                <Layers className="h-3.5 w-3.5" /> Category 2
              </div>
              <h3 className="text-lg font-bold text-slate-900">Previous Project Skills</h3>
              <p className="mt-2 text-sm text-slate-600">
                Skills demonstrated in prior projects. Verified through past responsibilities with tracked project duration.
              </p>
              <div className="mt-4 rounded-xl bg-white p-3 border border-indigo-200 text-xs font-mono text-indigo-900">
                Evidence: Strong / Partial
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-100/70 to-white p-6 shadow-sm hover:shadow-md transition">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-3 py-1 text-xs font-bold text-slate-800 mb-3">
                <Layers className="h-3.5 w-3.5" /> Category 3
              </div>
              <h3 className="text-lg font-bold text-slate-900">General &amp; Additional Skills</h3>
              <p className="mt-2 text-sm text-slate-600">
                Skills mentioned in the resume but not demonstrated in any specific project responsibilities.
              </p>
              <div className="mt-4 rounded-xl bg-white p-3 border border-slate-200 text-xs font-mono text-slate-700">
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
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Separated Commercial Architecture
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Workezzy maintains two independent, predictable commercial models for agencies and candidates:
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
                    <strong className="text-slate-900">Candidate Job Assist:</strong> ₹200 for 6 months. Unlimited internal matching and auto-apply strictly within Workezzy.
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-md">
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
