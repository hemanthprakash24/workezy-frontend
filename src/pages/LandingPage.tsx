import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';
import {
  Sparkles,
  Search,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  Building2,
  Layers,
  Target,
  BarChart3,
  Lock,
  FileSearch,
  Briefcase,
  Play,
  Mail,
} from 'lucide-react';

const HOMEPAGE_FAQS = [
  {
    q: 'What is Workezzy Hiring Intelligence OS?',
    a: 'Workezzy (www.workezzy.co.in) is a Hiring Intelligence OS powered by Result as a Service (RaaS). One intelligence engine powers candidate Skill Passports, JD intelligence, Talent Search, Smart Application Screening, Private CV Screening, Requirement Feasibility, and agency business analytics.',
  },
  {
    q: 'How does Result as a Service (RaaS) work for recruiters?',
    a: 'Creating requirements, uploading JDs, and configuring hiring rules is free. Commercial packages unlock AI-powered matching and candidate result reveals—never charging for empty workspace setup.',
  },
  {
    q: 'How does Workezzy evaluate project-level skill evidence?',
    a: 'Workezzy separates skills into Current Project Skills, Previous Project Skills, and General Skills, verifying whether a skill appears in active project deliverables rather than treating unsubstantiated keyword lists equally.',
  },
  {
    q: 'Is Workezzy free for candidates and job postings?',
    a: 'Yes. Candidate registration, resume parsing, Skill Passport creation, job discovery, and posting free agency job openings are free. Optional Candidate Job Assist automation is available at ₹99 + GST for 30 days.',
  },
];

const SYNTHETIC_DEMO_PROFILES = [
  {
    label: 'Senior Java Engineer (Sample Synthetic Data)',
    score: '88% Exceptional',
    evidence: 'Current project: Java 17, Spring Boot, PostgreSQL • 4/4 Mandatory Confirmed',
  },
  {
    label: 'Platform Backend Developer (Sample Synthetic Data)',
    score: '76% Strong',
    evidence: 'Previous project: Java, Kafka, Docker • 3/4 Mandatory + Transferable',
  },
  {
    label: 'Cloud Systems Engineer (Sample Synthetic Data)',
    score: '63% Potential',
    evidence: 'General skills + Kubernetes deliverables • 2/4 Mandatory',
  },
];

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

  const homeJsonLd = [
    {
      '@type': 'Organization',
      name: 'Workezzy',
      url: PREFERRED_ORIGIN,
      logo: `${PREFERRED_ORIGIN}/workezzy-logo.png`,
      description:
        'Workezzy is a Hiring Intelligence OS powered by Result as a Service (RaaS), matching candidates and recruitment teams using project-level skill evidence.',
    },
    {
      '@type': 'WebSite',
      name: 'Workezzy',
      url: PREFERRED_ORIGIN,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${PREFERRED_ORIGIN}/jobs?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Workezzy — Hiring Intelligence OS & HireSmart',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: PREFERRED_ORIGIN,
      description:
        'One Intelligence Engine. Every Hiring Decision. Evidence-backed JD analysis, Talent Search, Application Screening, Private CV Screening, and Candidate Skill Passport.',
    },
    {
      '@type': 'FAQPage',
      mainEntity: HOMEPAGE_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SeoHead
        title="Workezzy — Hiring Intelligence OS Powered by RaaS | HireSmart & Job Assist"
        description="One Intelligence Engine. Every Hiring Decision. Workezzy is India’s Hiring Intelligence OS powered by Result as a Service (RaaS)—combining HireSmart recruiter intelligence, project-evidence matching, Skill Passport, and Job Assist."
        canonicalPath="/"
        jsonLd={homeJsonLd}
      />

      {/* 1, 2, 3. Hero Section: Brand Positioning + Conversion CTAs + Job Search */}
      <section className="relative overflow-hidden bg-[#04091e] py-16 sm:py-22 text-white">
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
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" /> Workezzy — Hiring Intelligence OS
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
                  Powered by RaaS — Result as a Service
                </span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl xl:text-6xl leading-[1.08]">
                One Intelligence Engine.{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent">
                  Every Hiring Decision.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Evaluate candidates and job descriptions through verified project-level skill evidence—distinguishing current-project execution from past roles and general knowledge across IT and non-IT hiring.
              </p>

              {/* Candidate & Recruiter Conversion Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleAgencyPortal}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition"
                >
                  <Building2 className="h-4 w-4" /> Explore HireSmart (Recruiters) <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCandidatePortal}
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-5 py-3 text-sm font-bold text-cyan-200 hover:bg-cyan-500/20 transition"
                >
                  <UserCheck className="h-4 w-4" /> Build Free Skill Passport
                </button>
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10 transition"
                >
                  <Play className="h-4 w-4 text-emerald-400" /> Interactive Demo
                </Link>
              </div>

              {/* 3. Job Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                aria-label="Search open jobs by designation, skill, or location"
                className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md flex flex-col sm:flex-row gap-2 max-w-2xl"
              >
                <label className="flex-1 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-slate-900">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Designation or skill (e.g. Jira Admin, Java, HR)"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />
                </label>
                <label className="sm:w-44 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-slate-900">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroLocation}
                    onChange={(e) => setHeroLocation(e.target.value)}
                    placeholder="Location"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition shrink-0"
                >
                  Find Jobs
                </button>
              </form>
            </div>

            {/* 8. Interactive Synthetic Recruiter Demo Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-slate-900/80 p-5 shadow-2xl backdrop-blur space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      HireSmart Evidence Preview
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Sample Synthetic Candidate Ranking
                    </p>
                  </div>
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                    Synthetic Sample Data
                  </span>
                </div>

                <div className="space-y-2.5">
                  {SYNTHETIC_DEMO_PROFILES.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-white/5 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{item.label}</span>
                        <span className="rounded-full bg-indigo-500/30 px-2 py-0.5 text-[11px] font-bold text-indigo-200">
                          {item.score}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-300">{item.evidence}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-slate-400">Zero real candidate PII shown</span>
                  <Link to="/demo" className="font-bold text-cyan-300 hover:underline inline-flex items-center gap-1">
                    Launch Interactive Demo <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        {/* 4. Two Connected Platforms: HireSmart + Candidate OS */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-indigo-200 bg-white p-7 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                <Building2 className="h-3.5 w-3.5" /> HireSmart — Intelligence behind every hire
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900">
                For Recruitment Agencies &amp; Hiring Teams
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Analyze job descriptions with contextual skill prioritization, search internal candidates with automatic synonyms and quoted Boolean rules, screen incoming applicants and private CVs, and manage client pipelines and revenue from one workspace.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/hiresmart" className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700">
                Explore HireSmart <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/talent-search" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                Talent Search
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-200 bg-white p-7 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-800">
                <UserCheck className="h-3.5 w-3.5" /> Candidate OS · Skill Passport &amp; Job Assist
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900">
                For Job Seekers &amp; Working Professionals
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Turn your resume into a structured Skill Passport that highlights real project execution, multi-track career clarity, and availability—plus optional Job Assist automation and career-readiness courses in Workezzy Academy.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/skill-passport" className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800">
                Skill Passport <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/job-assist" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                Job Assist
              </Link>
            </div>
          </div>
        </section>

        {/* 5. Workezzy Recruitment Intelligence Capabilities */}
        <section className="space-y-6">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              One Intelligence Engine
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Every Recruitment Intelligence Workflow Connected
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Consistent JD extraction, mandatory vs recommended skill priorities, contextual keyword expansion, and deterministic scoring across every service.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Search,
                title: 'Talent Search',
                to: '/talent-search',
                desc: 'Contextual synonym & quoted-phrase search over the authorized Workezzy candidate pool with masked pre-reveal proof.',
                badge: 'Available',
              },
              {
                icon: Briefcase,
                title: 'Smart Application Screening',
                to: '/application-screening',
                desc: 'Publish free job openings with shareable apply links and rank external applicants against confirmed JD rules.',
                badge: 'Available',
              },
              {
                icon: FileSearch,
                title: 'Private CV Screening',
                to: '/private-cv-screening',
                desc: 'Upload your agency’s private resumes into an isolated pool, parse once, and re-match across requirements with zero reveal fees.',
                badge: 'Available',
              },
              {
                icon: Target,
                title: 'Requirement Feasibility',
                to: '/requirement-feasibility',
                desc: 'Constraint-by-constraint pool diagnostics distinguishing verified attributes from unconfirmed candidate data.',
                badge: 'Available',
              },
              {
                icon: Mail,
                title: 'Mailer Intelligence',
                to: '/hiresmart',
                desc: 'Forward applicant resume emails into a quarantined requirement inbox for automated screening.',
                badge: 'Coming Soon',
              },
              {
                icon: BarChart3,
                title: 'Business Command Centre',
                to: '/hiresmart',
                desc: 'Track grouped pipeline stages, outcome conversion rates, Client Hiring DNA, and placement invoices.',
                badge: 'Available',
              },
            ].map((item) => {
              const Icon = item.icon;
              const isComingSoon = item.badge === 'Coming Soon';
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-indigo-300 transition flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isComingSoon
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="text-xs font-semibold text-indigo-600 inline-flex items-center gap-1">
                    Learn more <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 6. How Result as a Service (RaaS) Works + 7. Three Skill Categories */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">How Result as a Service (RaaS) Works</h2>
            <p className="text-sm text-slate-600">
              Pay for actionable hiring intelligence and authorized candidate results—not empty workspace access.
            </p>
            <ol className="space-y-3 text-sm">
              {[
                ['1. Free Requirement & JD Setup', 'Create requirements, post free jobs, and configure filters at ₹0.'],
                ['2. Contextual Skill Prioritization', 'Review explicit mandatory skills alongside AI-recommended core competencies before locking filters.'],
                ['3. Deterministic Evidence Matching', 'Score candidates across Exceptional (80%+), Strong (70–79%), and Potential (50–69%) groups.'],
                ['4. Authorized Result Reveal', 'Inspect masked project proof first; reveal contact details and full resumes with transparent credits.'],
              ].map(([step, detail]) => (
                <li key={step} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="font-bold text-slate-900">{step}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-extrabold text-slate-900">
                Three Skill Categories &amp; Evidence Strength
              </h2>
            </div>
            <p className="text-sm text-slate-600">
              Evidence-backed project scoring evaluates where and how recently a candidate demonstrated each skill:
            </p>
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <p className="text-sm font-bold text-emerald-950">1. Current Project Skills (Highest Weight)</p>
                <p className="text-xs text-emerald-900 mt-1">
                  Skills proven inside active, ongoing project responsibilities and deliverables.
                </p>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
                <p className="text-sm font-bold text-indigo-950">2. Previous Project Skills</p>
                <p className="text-xs text-indigo-900 mt-1">
                  Skills backed by earlier project deliverables, with duration tracked in years and months.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-sm font-bold text-slate-900">3. General Skills (Supporting Only)</p>
                <p className="text-xs text-slate-600 mt-1">
                  Resume summary or keyword-list skills without project proof—never allowed to satisfy project-mandatory requirements silently.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 9 & 10. Agency Business Intelligence & Candidate Skill Passport / Job Assist */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm grid gap-8 lg:grid-cols-2 items-center">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Agency Business Command Centre
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Run Your Recruitment Organization With Complete Operational Visibility
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Monitor active requirements vs open positions, track candidates across six structured pipeline groups, uncover client-specific Hiring DNA patterns, and manage fee agreements, placement invoices, and collections separately from Workezzy billing.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              ['Business Overview', 'Active requirements, open positions, fulfillment rate'],
              ['6-Stage Pipeline', 'Screening through Onboarding + separated outcomes'],
              ['Client Hiring DNA', 'Data-backed acceptance and rejection patterns'],
              ['Revenue Intelligence', 'GST-aware placement invoices & collection tracking'],
            ].map(([t, d]) => (
              <div key={t} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="font-bold text-slate-900">{t}</p>
                <p className="mt-1 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 11 & 12. Transparent Pricing + Security & Trust */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900">Transparent INR Pricing</h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Candidate Skill Passport &amp; Job Browsing: <strong>Free</strong></li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Agency Registration, Requirement Drafting &amp; Job Posting: <strong>Free</strong></li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Talent Search Reveal Packs: <strong>₹399 – ₹1,999 + 18% GST</strong></li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Smart Screening Packs: <strong>₹499 – ₹3,999 + 18% GST</strong></li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Candidate Job Assist &amp; Academy Courses: <strong>From ₹99 + 18% GST</strong></li>
            </ul>
            <p className="text-[11px] text-slate-500">
              Note: Live online recruitment &amp; membership checkouts are currently paused pending final merchant category activation.
            </p>
            <Link to="/pricing" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
              View complete pricing schedule <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-extrabold text-slate-900">Security, Privacy &amp; Tenant Isolation</h2>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> Private resume storage with short-lived signed access URLs</li>
              <li className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> Strict tenant isolation for client requirements and private agency CVs</li>
              <li className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> Candidate profile visibility consent and self-serve deletion controls</li>
              <li className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> Masked candidate PII prior to authorized RaaS result reveal</li>
            </ul>
            <Link to="/privacy-policy" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
              Read Privacy Policy &amp; Terms <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* 13. FAQs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {HOMEPAGE_FAQS.map((f) => (
              <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <h3 className="text-sm font-bold text-slate-900">{f.q}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 14. Final Calls to Action */}
        <section className="rounded-2xl bg-[#04091e] px-6 py-10 sm:px-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold">Ready to hire or get discovered on real project proof?</h2>
            <p className="mt-1 text-sm text-slate-300">
              Start for free as a Candidate or set up your HireSmart Recruiting Workspace in minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={handleAgencyPortal}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-500 transition"
            >
              Recruiter Workspace
            </button>
            <button
              type="button"
              onClick={handleCandidatePortal}
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 hover:bg-slate-100 transition"
            >
              Candidate Registration
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
