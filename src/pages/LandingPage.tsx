import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Cpu,
  FileText,
  Layers,
  Lock,
  MapPin,
  Package,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { AI_CHIEFS_CATALOG, DEFAULT_PUBLISHED_PACKAGES, formatInr } from '../data/workezzyCatalog';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';
import {
  BusinessCommandPreview,
  ComparisonCategoryVisual,
  HeroEcosystemVisual,
  IntelligenceOsHubDiagram,
  ServiceBentoIllustration,
} from '../components/LandingVisuals';

const RAAS_STEPS = [
  { num: '01', title: 'Create Requirement', sub: 'Free JD upload & rule setup', icon: FileText, tone: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  { num: '02', title: 'Choose Recruitment Service', sub: 'Talent Search or Screening', icon: Layers, tone: 'bg-blue-50 text-blue-600 border-blue-100' },
  { num: '03', title: 'Intelligent Processing', sub: 'Evidence & synonym engine', icon: Cpu, tone: 'bg-violet-50 text-violet-600 border-violet-100' },
  { num: '04', title: 'Access Actionable Results', sub: 'Ranked shortlists & unlocks', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
];

const SERVICES_BENTO: Array<{
  kind: 'talent' | 'application' | 'private' | 'feasibility' | 'mailer' | 'posting';
  name: string;
  benefit: string;
  status: string;
  statusTone: string;
  to: string;
}> = [
  {
    kind: 'talent',
    name: 'Talent Search',
    benefit: 'Discover Workezzy candidates by confirmed skills and project evidence.',
    status: 'Available · Paid RaaS',
    statusTone: 'bg-indigo-50 text-indigo-700',
    to: '/talent-search',
  },
  {
    kind: 'application',
    name: 'Smart Application Screening',
    benefit: 'Rank incoming applicants automatically against your JD rules.',
    status: 'Available · RaaS Credits',
    statusTone: 'bg-teal-50 text-teal-700',
    to: '/application-screening',
  },
  {
    kind: 'private',
    name: 'Private CV Screening',
    benefit: 'Screen your agency’s private CVs in an isolated tenant workspace.',
    status: 'Available · RaaS Credits',
    statusTone: 'bg-violet-50 text-violet-700',
    to: '/private-cv-screening',
  },
  {
    kind: 'feasibility',
    name: 'Requirement Feasibility',
    benefit: 'Inspect constraint drop-offs and pool depth before sourcing.',
    status: 'Available · Talent Search',
    statusTone: 'bg-amber-50 text-amber-800',
    to: '/requirement-feasibility',
  },
  {
    kind: 'mailer',
    name: 'Mailer Intelligence',
    benefit: 'Route inbound email CV attachments directly into structured screening.',
    status: 'Coming Soon',
    statusTone: 'bg-amber-100 text-amber-800',
    to: '/hiresmart',
  },
  {
    kind: 'posting',
    name: 'Free Job Posting',
    benefit: 'Publish open roles and collect candidate applications with a shareable link.',
    status: 'Free & Live',
    statusTone: 'bg-emerald-50 text-emerald-700',
    to: '/agency/job-postings/new',
  },
];

const DEMO_SCENARIOS = {
  backend: {
    label: 'Senior Java + Azure Engineer',
    mandatory: ['Java (Current Project)', 'Microservices (3+ yrs)'],
    recommended: ['Azure', 'Spring Boot', 'REST APIs'],
    buckets: [
      { label: '80%+ Strong Match', count: 2, tone: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
      { label: '70–79% Good Match', count: 3, tone: 'bg-teal-50 border-teal-200 text-teal-800' },
      { label: '50–69% Partial Match', count: 4, tone: 'bg-amber-50 border-amber-200 text-amber-800' },
    ],
    sampleTitle: 'Sample Candidate #SYN-104 (Synthetic Data)',
    sampleEvidence: 'Current Project: Java 17, Spring Boot, Azure AKS (3y 4m) · Mandatory 2/2 met',
  },
  jira: {
    label: 'Atlassian Jira Administrator',
    mandatory: ['Atlassian Jira (Current/Prev)', 'Jira Administration'],
    recommended: ['Jira Service Management', 'ScriptRunner', 'Groovy'],
    buckets: [
      { label: '80%+ Strong Match', count: 1, tone: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
      { label: '70–79% Good Match', count: 2, tone: 'bg-teal-50 border-teal-200 text-teal-800' },
      { label: '50–69% Partial Match', count: 3, tone: 'bg-amber-50 border-amber-200 text-amber-800' },
    ],
    sampleTitle: 'Sample Candidate #SYN-208 (Synthetic Data)',
    sampleEvidence: 'Current Project: Jira Cloud Admin, JSM workflows, Groovy (4y 2m) · Mandatory 2/2 met',
  },
};

const HOMEPAGE_FAQS = [
  {
    q: 'What is RaaS — Result as a Service in Workezzy?',
    a: 'RaaS is Workezzy’s own service delivery model. Workspaces and requirement preparation are free; recruiters purchase flexible Talent Search or Smart Screening packages to run intelligent processing and unlock authorized results. RaaS does not guarantee hires or operate on pay-only-on-joining fees.',
  },
  {
    q: 'How is Workezzy Hiring Intelligence OS different from job portals, ATS, or standalone AI matchers?',
    a: 'Job portals focus on search, ATS tools focus on workflow tracking, and standalone AI tools match resumes. Workezzy connects Talent Discovery, JD Intelligence, 3-category Skill Evidence, Candidate Intent, Client Hiring DNA, Pipeline Outcomes, and Revenue Intelligence in one operating system.',
  },
  {
    q: 'How does project-evidence-based matching work?',
    a: 'Workezzy separates skills into Current Project Skills, Previous Project Skills, and General & Additional Skills using resume structure and candidate confirmation. It does not claim independent third-party employment verification.',
  },
  {
    q: 'Are private agency CVs isolated from the public Workezzy candidate database?',
    a: 'Yes. Private CV Screening keeps agency-uploaded resumes strictly isolated within that agency’s authorized tenant workspace.',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [roleQuery, setRoleQuery] = useState('');
  const [skillQuery, setSkillQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [activeDemo, setActiveDemo] = useState<'backend' | 'jira'>('backend');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const combinedSearch = [roleQuery.trim(), skillQuery.trim()].filter(Boolean).join(' ');
    if (combinedSearch) params.set('search', combinedSearch);
    if (locationQuery.trim()) params.set('location', locationQuery.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const homepageJsonLd = [
    {
      '@type': 'Organization',
      name: 'Workezzy',
      url: PREFERRED_ORIGIN,
      logo: `${PREFERRED_ORIGIN}/workezzy-logo.png`,
      description:
        'Workezzy is a Hiring Intelligence OS delivering recruitment intelligence and career assistance through RaaS — Result as a Service.',
    },
    {
      '@type': 'WebSite',
      name: 'Workezzy — Hiring Intelligence OS',
      url: PREFERRED_ORIGIN,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${PREFERRED_ORIGIN}/jobs?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Workezzy Hiring Intelligence OS & HireSmart',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: PREFERRED_ORIGIN,
      description:
        'Hiring Intelligence OS with RaaS service delivery for Talent Search, Smart Application Screening, Private CV Screening, Requirement Feasibility, Skill Passport, and Job Assist.',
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

  const scenario = DEMO_SCENARIOS[activeDemo];

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="Workezzy — Run. Grow. Protect. | CyberShield AI, AI Chiefs & HireSmart"
        description="Intelligent solutions for your life and business. Explore CyberShield AI, AI Chiefs, HireSmart recruitment intelligence, and Workezzy Packages."
        canonicalPath="/"
        jsonLd={homepageJsonLd}
      />

      {/* COMPACT WORKEZZY QUICK-NAV STRIP */}
      <nav
        aria-label="Workezzy homepage links"
        className="border-b border-slate-800/80 bg-[#04091e] text-slate-300"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" className="font-extrabold tracking-tight text-white">
              Workezzy
            </Link>
            <a href="#products" className="hover:text-white transition">Products</a>
            <Link to="/packages" className="hover:text-white transition">Packages</Link>
            <Link to="/cybershield" className="hover:text-emerald-300 transition">For Individuals</Link>
            <Link to="/ai-chiefs" className="hover:text-amber-300 transition">For Businesses</Link>
            <Link to="/contact" className="hover:text-white transition">Support</Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/jobs" className="text-teal-300 font-semibold hover:underline">Public Jobs</Link>
            <Link to="/candidate/login" className="text-emerald-300 font-semibold hover:underline">Candidate Login</Link>
            <Link to="/my-products" className="rounded-lg border border-white/20 px-2.5 py-1 font-semibold text-white hover:bg-white/10 transition">
              Login
            </Link>
          </div>
        </div>
      </nav>

      {/* 1. VISUAL HERO SECTION */}
      <section className="relative overflow-hidden bg-[#04091e] text-white">
        <div className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-teal-400/35 bg-teal-500/10 px-3.5 py-1.5 text-xs font-bold text-teal-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>One Platform · Three Intelligent Divisions</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
                Run. Grow. Protect.
              </h1>

              <p className="text-base sm:text-xl font-semibold text-teal-300">
                Intelligent solutions for your life and business.
              </p>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl">
                Protect your money, mobile, family and business with CyberShield AI, lead with AI Chiefs, and hire with HireSmart intelligence.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#products"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400 transition"
                >
                  Explore Products <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  to="/packages"
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/40 bg-indigo-500/20 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-500/30 transition"
                >
                  View Workezzy Packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {/* Compact Role / Skill / Location Job Search */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-2xl border border-white/15 bg-white/5 p-2 backdrop-blur-sm"
                aria-label="Search open jobs by role, skill, and location"
              >
                <div className="sm:col-span-4 flex items-center gap-2 rounded-xl bg-slate-950/60 px-3 py-2">
                  <Briefcase className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={roleQuery}
                    onChange={(e) => setRoleQuery(e.target.value)}
                    placeholder="Role"
                    aria-label="Job role"
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3 flex items-center gap-2 rounded-xl bg-slate-950/60 px-3 py-2">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                    placeholder="Skill"
                    aria-label="Skill"
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3 flex items-center gap-2 rounded-xl bg-slate-950/60 px-3 py-2">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Location"
                    aria-label="Location"
                    className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 transition cursor-pointer"
                >
                  Search
                </button>
              </form>
            </div>

            <div className="lg:col-span-6">
              <HeroEcosystemVisual />
            </div>
          </div>
        </div>
      </section>

      {/* 1B. THREE PROMINENT DIVISION CARDS */}
      <section id="products" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Three Core Divisions</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            Choose Your Workezzy Division
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Independent workspaces built for security, leadership, and talent intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Division 1: CyberShield AI */}
          <article className="flex flex-col justify-between rounded-3xl border-2 border-emerald-200 bg-white p-6 shadow-sm hover:shadow-md transition">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-800">
                  Protect
                </span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">CyberShield AI</h3>
              <p className="mt-2 text-sm font-medium text-slate-700">
                Protect your money, mobile, family and business.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Personal, Family, Shop/Tally &amp; Business plans</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> Scam link, QR &amp; payment fraud quick analyzer</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> English &amp; Tamil warnings + 1930 SOS</li>
              </ul>
            </div>
            <Link
              to="/cybershield"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
            >
              Explore CyberShield <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          {/* Division 2: AI Chiefs */}
          <article className="flex flex-col justify-between rounded-3xl border-2 border-amber-200 bg-white p-6 shadow-sm hover:shadow-md transition">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 border border-amber-200">
                  <Bot className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-800">
                  Run &amp; Grow
                </span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">AI Chiefs</h3>
              <p className="mt-2 text-sm font-medium text-slate-700">
                Your intelligent business leadership team.
              </p>
              <div className="mt-4 space-y-2">
                {AI_CHIEFS_CATALOG.map((chief) => (
                  <div
                    key={chief.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="font-bold text-slate-800">{chief.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        chief.status === 'Available'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {chief.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <Link
              to="/ai-chiefs"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white hover:bg-amber-700 transition"
            >
              Explore AI Chiefs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          {/* Division 3: HireSmart */}
          <article className="flex flex-col justify-between rounded-3xl border-2 border-indigo-200 bg-white p-6 shadow-sm hover:shadow-md transition">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Briefcase className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-indigo-800">
                  Grow Talent
                </span>
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">HireSmart</h3>
              <p className="mt-2 text-sm font-medium text-slate-700">
                Intelligence behind every hire.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> RaaS Talent Search &amp; Smart Screening</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Private CV Screening &amp; Requirement Feasibility</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Candidate Skill Passport &amp; Public Jobs</li>
              </ul>
            </div>
            <Link
              to="/hiresmart"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition"
            >
              Explore HireSmart <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      {/* 1C. SEPARATE WORKEZZY PACKAGES SECTION */}
      <section className="border-y border-slate-200 bg-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-indigo-700">
                <Package className="h-3.5 w-3.5" aria-hidden="true" /> Combination Bundles
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                Workezzy Packages
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Combine CyberShield AI, AI Chiefs, and HireSmart in curated packages with built-in bundle savings.
              </p>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-slate-800 transition"
            >
              Explore All Workezzy Packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DEFAULT_PUBLISHED_PACKAGES.slice(0, 3).map((pkg) => {
              const savings = pkg.regularPriceInr - pkg.discountedPriceInr;
              return (
                <div key={pkg.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {pkg.category}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700">
                        Save {formatInr(savings)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-extrabold text-slate-900">{pkg.name}</h3>
                    <p className="mt-1 text-xs text-slate-600">{pkg.tagline}</p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-baseline justify-between">
                    <div>
                      <span className="text-xs line-through text-slate-400 mr-2">{formatInr(pkg.regularPriceInr)}</span>
                      <span className="text-lg font-extrabold text-slate-900">{formatInr(pkg.discountedPriceInr)}</span>
                      <span className="text-[11px] text-slate-500"> / {pkg.billingPeriod}</span>
                    </div>
                    <Link to="/packages" className="text-xs font-bold text-indigo-600 hover:underline">
                      Compare →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. COMPETITIVE DIFFERENTIATION — VISUAL FIRST */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Recruitment, Reimagined</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            Beyond Job Portals. Beyond ATS. Beyond Resume Matching.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xs">
            <p className="text-sm font-bold text-slate-900">Traditional Job Portals</p>
            <p className="text-xs font-semibold text-indigo-600 mt-0.5">Discover Talent</p>
            <ComparisonCategoryVisual kind="portal" />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xs">
            <p className="text-sm font-bold text-slate-900">Traditional ATS</p>
            <p className="text-xs font-semibold text-indigo-600 mt-0.5">Manage Hiring</p>
            <ComparisonCategoryVisual kind="ats" />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xs">
            <p className="text-sm font-bold text-slate-900">AI Hiring Platforms</p>
            <p className="text-xs font-semibold text-indigo-600 mt-0.5">Automate Recruitment</p>
            <ComparisonCategoryVisual kind="ai" />
          </div>
        </div>

        <IntelligenceOsHubDiagram />

        <details className="mt-5 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm">
          <summary className="cursor-pointer font-semibold text-slate-800 flex items-center justify-between list-none">
            <span>Compare Hiring Intelligence OS vs Job Portals, ATS &amp; AI Matchers</span>
            <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
          </summary>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <div>
              <p className="font-bold text-slate-900">vs Traditional Job Portals</p>
              <p className="mt-1">Combines open talent discovery with JD intelligence, skill-evidence grouping, and private CV workflows.</p>
            </div>
            <div>
              <p className="font-bold text-slate-900">vs Traditional ATS</p>
              <p className="mt-1">Connects customizable hiring stages directly to client hiring DNA, outcome analytics, and revenue tracking.</p>
            </div>
            <div>
              <p className="font-bold text-slate-900">vs Standalone AI Matchers</p>
              <p className="mt-1">Separates current-project, previous-project, and general skills with deterministic, explainable match buckets.</p>
            </div>
          </div>
        </details>
      </section>

      {/* 3. DEDICATED RAAS SERVICE MODEL SECTION */}
      <section className="border-y border-slate-200 bg-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-slate-50/60 p-6 sm:p-10 shadow-xs">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">RaaS</h2>
            <p className="mt-1 text-lg font-bold text-indigo-600">Result as a Service</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Workezzy&apos;s Recruitment Service Model · From hiring requirement to actionable results
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RAAS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-2xs">
                  <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border ${step.tone}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-[11px] font-bold text-slate-400">STEP {step.num}</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">{step.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{step.sub}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 border-t border-slate-200 pt-6 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Free Solo Workspace
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Free Requirement Creation
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-indigo-800">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" /> Flexible Service Packages
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-indigo-800">
              <Target className="h-3.5 w-3.5" aria-hidden="true" /> Credit-Backed Team Membership
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-violet-800">
              <Award className="h-3.5 w-3.5" aria-hidden="true" /> Result Entitlements
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/hiresmart"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 transition"
            >
              Explore Services <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* 4. RECRUITMENT SERVICES — VISUAL BENTO GRID */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">HireSmart Workspace</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Intelligence behind every hire.
            </h2>
          </div>
          <Link to="/pricing" className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1">
            Compare INR Packages <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES_BENTO.map((svc) => (
            <div key={svc.name} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md transition">
              <div>
                <ServiceBentoIllustration kind={svc.kind} />
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">{svc.name}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${svc.statusTone}`}>
                    {svc.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{svc.benefit}</p>
              </div>
              <Link
                to={svc.to}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
              >
                Explore Service <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 5. PROJECT EVIDENCE INTELLIGENCE (SYNTHETIC SKILL PASSPORT) */}
      <section className="border-y border-slate-200 bg-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Project Evidence Intelligence</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
                Three Evidence Layers. Zero Guesswork.
              </h2>
            </div>
            <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-800">
              Synthetic Sample Data — Illustrative Skill Passport
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-5">
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                Current Project Skills
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">Active Project Execution</h3>
              <p className="mt-1 text-xs text-slate-600">Skills actively applied in the candidate&apos;s current assignment.</p>
              <div className="mt-4 rounded-xl bg-white border border-emerald-100 p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-slate-900"><span>Java 17 &amp; Spring Boot</span><span className="text-emerald-700">3y 4m</span></div>
                <p className="text-[11px] text-slate-500">Last used: Current (2026) · Candidate-confirmed</p>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5">
              <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                Previous Project Skills
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">Historical Project Experience</h3>
              <p className="mt-1 text-xs text-slate-600">Skills proven in earlier projects with tracked duration.</p>
              <div className="mt-4 rounded-xl bg-white border border-indigo-100 p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-slate-900"><span>Docker &amp; Kubernetes</span><span className="text-indigo-700">2y 0m</span></div>
                <p className="text-[11px] text-slate-500">Last used: 2024 · Resume project section</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <span className="rounded-full bg-slate-700 px-2.5 py-0.5 text-[10px] font-bold text-white">
                General &amp; Additional Skills
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">Listed Without Project Proof</h3>
              <p className="mt-1 text-xs text-slate-600">Kept visible separately so unsubstantiated skills do not inflate mandatory scores.</p>
              <div className="mt-4 rounded-xl bg-white border border-slate-200 p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-slate-900"><span>GraphQL</span><span className="text-slate-500">Listed only</span></div>
                <p className="text-[11px] text-slate-500">No linked project evidence</p>
              </div>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-slate-500 text-center">
            Evidence categories reflect resume structure and candidate confirmation, not independent third-party employment verification.
          </p>
        </div>
      </section>

      {/* 6. CANDIDATE EXPERIENCE SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#071127] p-6 sm:p-10 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Candidate Platform</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold">Your Career, Backed by Skill Evidence</h2>
            </div>
            <Link
              to="/candidate/login?mode=register"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400 transition"
            >
              Create Free Profile <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-teal-200 mb-6">
            {['Upload Resume', 'Build Skill Passport', 'Discover Relevant Jobs', 'Apply', 'Track Opportunities'].map((step, i, arr) => (
              <React.Fragment key={step}>
                <span className="rounded-lg border border-teal-400/30 bg-teal-500/10 px-3 py-1.5">{step}</span>
                {i < arr.length - 1 && <span className="text-slate-400">→</span>}
              </React.Fragment>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { title: 'Candidate Skill Passport', sub: 'Structured project-skill profile', to: '/skill-passport' },
              { title: 'Career Preferences', sub: 'Roles, cities, remote & notice', to: '/candidate/login?mode=register' },
              { title: 'Active Confirmation', sub: 'Confirm skills & availability', to: '/skill-passport' },
              { title: 'Relevant Jobs', sub: 'Direct 1-click applications', to: '/jobs' },
              { title: 'Job Assist', sub: 'Optional matching assistance', to: '/job-assist' },
            ].map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition"
              >
                <p className="text-xs font-bold text-white">{item.title}</p>
                <p className="mt-1 text-[11px] text-slate-300">{item.sub}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. RECRUITMENT BUSINESS INTELLIGENCE SECTION */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Owner Command Centre</p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
            Pipeline, Client DNA &amp; Revenue in One View
          </h2>
        </div>
        <BusinessCommandPreview />
      </section>

      {/* 8. INTERACTIVE RECRUITER DEMONSTRATION (SYNTHETIC) */}
      <section className="border-y border-slate-200 bg-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Interactive Preview</p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                See JD Intelligence &amp; Match Grouping in Action
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveDemo('backend')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  activeDemo === 'backend' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Java + Azure JD
              </button>
              <button
                type="button"
                onClick={() => setActiveDemo('jira')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  activeDemo === 'jira' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Atlassian Jira JD
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{scenario.label}</span>
                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                  Synthetic Sample
                </span>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase">Mandatory Competencies</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {scenario.mandatory.map((s) => (
                    <span key={s} className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                      ★ {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase">AI-Recommended / Preferred</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {scenario.recommended.map((s) => (
                    <span key={s} className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-800">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                {scenario.buckets.map((b) => (
                  <div key={b.label} className={`rounded-xl border p-3 text-center ${b.tone}`}>
                    <p className="text-xl font-extrabold">{b.count}</p>
                    <p className="text-[10px] font-bold mt-0.5">{b.label}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">{scenario.sampleTitle}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{scenario.sampleEvidence}</p>
                </div>
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
                >
                  Launch Full Demo <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. TRUST, PRIVACY & SECURITY */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Candidate Privacy', icon: UserCheck },
            { label: 'Private CV Isolation', icon: Lock },
            { label: 'Secure Authentication', icon: Shield },
            { label: 'Protected Results', icon: ShieldCheck },
            { label: 'Controlled Access', icon: Layers },
            { label: 'Razorpay Checkout (When Active)', icon: Wallet },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-2xs">
                <Icon className="mx-auto h-5 w-5 text-indigo-600" aria-hidden="true" />
                <p className="mt-2 text-xs font-bold text-slate-800">{item.label}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-5 text-xs font-semibold text-indigo-600">
          <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="hover:underline">Terms &amp; Conditions</Link>
          <Link to="/contact" className="hover:underline">Support &amp; Grievance</Link>
        </div>
      </section>

      {/* 10. COMPACT FAQS + FINAL CTA */}
      <section className="mx-auto max-w-4xl px-4 pb-14 sm:px-6 lg:px-8 space-y-3">
        <h2 className="text-xl font-extrabold text-slate-900 text-center mb-4">Frequently Asked Questions</h2>
        {HOMEPAGE_FAQS.map((faq) => (
          <details key={faq.q} className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm">
            <summary className="cursor-pointer font-bold text-slate-900 flex items-center justify-between list-none">
              <span>{faq.q}</span>
              <ChevronDown className="h-4 w-4 text-slate-500 shrink-0 ml-2" aria-hidden="true" />
            </summary>
            <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{faq.a}</p>
          </details>
        ))}
      </section>

      <section className="bg-[#04091e] py-12 px-4 sm:px-6 lg:px-8 text-center text-white">
        <div className="mx-auto max-w-3xl space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            Experience Recruitment through Result as a Service
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            One Intelligence Engine. Every Hiring Decision. Start free as a candidate or explore HireSmart for your hiring team.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/candidate/login?mode=register"
              className="rounded-xl bg-teal-500 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-teal-400 transition"
            >
              Create Free Candidate Profile
            </Link>
            <Link
              to="/hiresmart"
              className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-bold text-white hover:bg-white/15 transition"
            >
              Explore HireSmart
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
