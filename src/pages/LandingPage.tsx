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
      <section id="platform-overview" className="relative overflow-hidden bg-[#04091e] py-20 sm:py-24 text-white">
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> AI-Powered Project-Evidence Recruitment
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Zap className="h-3.5 w-3.5" /> Zero Keyword Stuffing
                </span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl xl:text-6xl leading-[1.1]">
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
                className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-xl shadow-2xl shadow-cyan-950/40"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-6 relative">
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-cyan-300" />
                    <input
                      type="text"
                      value={heroSearch}
                      onChange={(e) => setHeroSearch(e.target.value)}
                      placeholder="Role, skill, or keyword (e.g. Sales, React)"
                      className="w-full rounded-xl bg-slate-950/60 border border-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3 relative">
                    <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-cyan-300" />
                    <input
                      type="text"
                      value={heroLocation}
                      onChange={(e) => setHeroLocation(e.target.value)}
                      placeholder="City (e.g. Chennai)"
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

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/demo')}
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/40 bg-indigo-500/20 px-4 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-500/30 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  Try Interactive Recruiter Demo (30 Sample Profiles)
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Right-Side Hero Visual Card: Above-the-Fold Evidence Snapshot */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl shadow-2xl shadow-indigo-950/50">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                      Evidence Match Engine
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-white">
                      Verified Skill Breakdown
                    </h2>
                  </div>
                  <span className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 text-sm font-extrabold text-emerald-300">
                    88% Match
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">Current Project Execution</span>
                      <span className="rounded-full bg-emerald-500/25 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        Strong Evidence
                      </span>
                    </div>
                    <p className="mt-1 text-slate-300">
                      Active role responsibilities verified against mandatory job criteria.
                    </p>
                  </div>

                  <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">Previous Project History</span>
                      <span className="rounded-full bg-indigo-500/25 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                        Verified Past Role
                      </span>
                    </div>
                    <p className="mt-1 text-slate-300">
                      Prior project deliverables weighted accurately by duration &amp; impact.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-200">Unverified Buzzwords</span>
                      <span className="rounded-full bg-slate-700 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        Filtered Out
                      </span>
                    </div>
                    <p className="mt-1 text-slate-400">
                      Keywords without project proof never inflate match scores.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Portal Cards (Full-Width 2-Column Focus) */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Candidate Portal */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:bg-white/[0.08] flex flex-col justify-between">
              <div>
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500/25 to-cyan-500/25 border border-emerald-400/30 text-emerald-300 flex items-center justify-center mb-4">
                  <UserCheck className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-white">Candidate Platform</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Upload your resume, verify 3-category project skills, browse live openings, and apply for free in one click.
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
                  Upload client JDs, extract role-accurate skills, shortlist candidates by verified project evidence, and unlock profiles.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-col gap-2">
                <button
                  onClick={handleAgencyPortal}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-bold text-white transition hover:from-indigo-400 hover:to-violet-400 cursor-pointer"
                >
                  Enter Agency Portal <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#evidence-intelligence"
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
                >
                  See Evidence Scoring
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

          {/* "Show, Don't Tell" Sample Parsed Candidate Profile Mockup */}
          <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-950 p-6 sm:p-8 text-white shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3 py-0.5 text-[11px] font-semibold text-cyan-300">
                  <Sparkles className="h-3 w-3" /> Live Evidence Preview
                </span>
                <h3 className="mt-2 text-lg sm:text-xl font-bold text-white">
                  Sample Parsed Profile: Priya Nair — Senior Cloud Engineer
                </h3>
                <p className="text-xs text-slate-400">
                  How Workezzy separates real project execution from unverified resume keywords
                </p>
              </div>
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2 text-right">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">Match Score</div>
                <div className="text-2xl font-extrabold text-emerald-400">88%</div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-950/30 p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-bold text-sm text-white">Terraform &amp; AWS ECS</span>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    Category 1: Strong Evidence
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  &ldquo;Built zero-downtime ECS Fargate CI/CD pipelines and Terraform modules for 12 microservices.&rdquo;
                </p>
              </div>

              <div className="rounded-xl border border-indigo-400/30 bg-indigo-950/30 p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-bold text-sm text-white">PostgreSQL Tuning</span>
                  <span className="rounded-full bg-indigo-500/20 border border-indigo-400/40 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                    Category 2: Past Project
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  &ldquo;Optimized read-replica queries in prior FinTech project, cutting reporting latency by 45%.&rdquo;
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-bold text-sm text-slate-200">Kubernetes</span>
                  <span className="rounded-full bg-slate-700/80 border border-slate-500/50 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    Category 3: Weak Evidence
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Listed only in general skills summary with no project responsibilities — excluded from confirmed experience.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple, Transparent Pricing & How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800 mb-4">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Clear &amp; Fair Pricing
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Simple, Transparent Pricing
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Free for candidates to search and apply directly. Agencies pay only for active hiring slots and verified profile reveals:
              </p>
              <ul className="mt-6 space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-xs font-bold">1</div>
                  <div>
                    <strong className="text-slate-900">Free Candidate Job Search &amp; Applying:</strong> Uploading your resume, building verified skill evidence, and applying to jobs on Workezzy is 100% free.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-xs font-bold">2</div>
                  <div>
                    <strong className="text-slate-900">Optional Candidate Job Assist (₹200 / 6 months):</strong> Upgrade for automated matching and instant auto-apply across matching openings inside Workezzy.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-xs font-bold">3</div>
                  <div>
                    <strong className="text-slate-900">Agency Requirement Slots &amp; Profile Packages:</strong> ₹2,500 per 30-day active requirement slot, plus ₹999 (30 profiles) or ₹1,260 (50 profiles) with zero duplicate reveal billing.
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-md">
              <h3 className="font-bold text-slate-900 text-lg mb-4">Transparent Pricing Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm">
                  <span className="font-medium text-slate-700">Candidate Job Search &amp; Direct Apply</span>
                  <span className="font-bold text-emerald-600">Free</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm">
                  <span className="font-medium text-slate-700">Candidate Job Assist (Optional 6-Mo Auto-Apply)</span>
                  <span className="font-bold text-emerald-600">₹200 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm">
                  <span className="font-medium text-slate-700">Agency Requirement Slot (30-day lifecycle)</span>
                  <span className="font-bold text-slate-900">₹2,500 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100 text-sm">
                  <span className="font-medium text-slate-700">Agency Profile Package (Up to 30 profiles)</span>
                  <span className="font-bold text-slate-900">₹999 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
                <div className="flex justify-between items-center py-2.5 text-sm">
                  <span className="font-medium text-slate-700">Agency Profile Package (Up to 50 profiles)</span>
                  <span className="font-bold text-slate-900">₹1,260 <span className="text-xs text-slate-500 font-normal">+ 18% GST</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Compact Trust & Security Footer Strip */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-600 shadow-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Trust &amp; Security:
            </span>
            <span>Enterprise-grade data privacy, bias-free project scoring, and reliable automated billing.</span>
          </div>
        </div>
      </section>
    </div>
  );
};
