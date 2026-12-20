import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

export type SolutionSlug =
  | 'talent-search'
  | 'application-screening'
  | 'private-cv-screening'
  | 'requirement-feasibility'
  | 'skill-passport'
  | 'job-assist';

interface SolutionConfig {
  path: string;
  badge: string;
  title: string;
  h1: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  audience: 'Recruiters & Agencies' | 'Candidates & Job Seekers';
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
  definitionTitle: string;
  definitionBody: string;
  capabilities: Array<{ title: string; detail: string }>;
  commercialNote: string;
  faqs: Array<{ q: string; a: string }>;
}

const SOLUTIONS: Record<SolutionSlug, SolutionConfig> = {
  'talent-search': {
    path: '/talent-search',
    badge: 'HireSmart · RaaS Talent Search',
    title: 'Workezzy Talent Search',
    h1: 'Evidence-Backed Talent Search — Result as a Service',
    subtitle:
      'Upload a job description, confirm mandatory and recommended skills, and evaluate matched Workezzy candidate profiles by current-project execution.',
    seoTitle: 'Talent Search | HireSmart by Workezzy — Hiring Intelligence OS',
    seoDescription:
      'Search Workezzy candidates using AI JD intelligence, contextual synonyms, quoted-phrase Boolean matching, and 3-category project skill evidence under Result as a Service.',
    audience: 'Recruiters & Agencies',
    primaryCta: { label: 'Open HireSmart Workspace', to: '/agency/login' },
    secondaryCta: { label: 'Try Synthetic Demo', to: '/demo' },
    definitionTitle: 'What is Workezzy Talent Search?',
    definitionBody:
      'Workezzy Talent Search is an evidence-first candidate discovery engine. Instead of relying on raw keyword counts, it evaluates candidates against confirmed mandatory skills, current-project vs previous-project execution, skill duration in years and months, and contextual alternate keywords.',
    capabilities: [
      { title: 'Free Requirement Preparation', detail: 'Draft requirements, upload JDs, and configure filters for free before activating paid Talent Search.' },
      { title: 'Mandatory & Recommended Priorities', detail: 'Distinguish explicit mandatory skills from AI-recommended core competencies before matching.' },
      { title: 'Zero-LLM Deterministic Matching', detail: 'Fast, repeatable scoring across Exceptional (80%+), Strong (70–79%), and Potential (50–69%) tiers.' },
      { title: 'Masked Privacy Before Reveal', detail: 'Inspect project evidence summaries first; candidate identity and CVs unlock only on authorized reveal.' },
    ],
    commercialNote: 'Packages start at ₹399 + 18% GST for 10 CV reveals (scoped per requirement). Live online recruitment checkout is currently paused pending merchant activation.',
    faqs: [
      { q: 'Does Talent Search charge for drafting a requirement?', a: 'No. Creating requirements and preparing job rules is free. Packages apply when activating Talent Search reveals.' },
      { q: 'How does RaaS protect candidate privacy?', a: 'Pre-reveal results show anonymized match percentages and project skill evidence; contact details unlock only upon authorized reveal.' },
    ],
  },
  'application-screening': {
    path: '/application-screening',
    badge: 'HireSmart · Smart Application Screening',
    title: 'Smart Application Screening',
    h1: 'Screen Incoming Job Applications Automatically With Project Evidence',
    subtitle:
      'Publish free job postings with shareable application links and rank incoming applicants against your confirmed JD rules using common Smart Screening credits.',
    seoTitle: 'Smart Application Screening | HireSmart by Workezzy',
    seoDescription:
      'Screen external job applicants using Workezzy Hiring Intelligence OS. Share free application links, detect project evidence, and rank applicants deterministically.',
    audience: 'Recruiters & Agencies',
    primaryCta: { label: 'Login to HireSmart', to: '/agency/login' },
    secondaryCta: { label: 'View Pricing', to: '/pricing' },
    definitionTitle: 'What is Smart Application Screening?',
    definitionBody:
      'Smart Application Screening applies Workezzy’s unified JD and resume intelligence to candidates who apply via your shareable job link, without adding them to the public Workezzy database unless they choose to register.',
    capabilities: [
      { title: 'Shareable Application Links', detail: 'Generate public job links for LinkedIn, WhatsApp, or email with confidential client mode support.' },
      { title: 'Shared Screening Credits', detail: 'Use common Smart Screening credits across external applications and private CV pools.' },
      { title: 'Consistent Evidence Scoring', detail: 'Applies the same mandatory skill, project recency, and alternate-keyword rules as Talent Search.' },
      { title: 'Applicant Pipeline Integration', detail: 'Move screened applicants cleanly across Screening, Client Submission, Interviews, Offer, and Onboarding.' },
    ],
    commercialNote: 'Common Smart Screening packages start at ₹499 + 18% GST for 50 CVs. Live screening checkouts remain paused pending merchant cutover.',
    faqs: [
      { q: 'Are external applicants exposed to other agencies?', a: 'No. External applications belong strictly to the hiring agency’s isolated workspace.' },
      { q: 'Is there a free screening trial?', a: 'No. Workezzy operates transparent pay-per-pack RaaS pricing with zero hidden trials.' },
    ],
  },
  'private-cv-screening': {
    path: '/private-cv-screening',
    badge: 'HireSmart · Private CV Screening',
    title: 'Private CV Screening',
    h1: 'Screen Your Agency’s Private Resume Pool Without Leaving Your Tenant',
    subtitle:
      'Upload PDF or DOCX resumes owned by your agency, parse structured project history once, and match them across multiple requirements with zero per-reveal fees.',
    seoTitle: 'Private CV Screening | HireSmart by Workezzy',
    seoDescription:
      'Parse and match private agency CVs securely in an isolated tenant pool with Workezzy 2.0 Hiring Intelligence OS.',
    audience: 'Recruiters & Agencies',
    primaryCta: { label: 'Open Private CV Workspace', to: '/agency/login' },
    secondaryCta: { label: 'Compare Pricing', to: '/pricing' },
    definitionTitle: 'What is Private CV Screening?',
    definitionBody:
      'Private CV Screening lets agencies upload and structure their own candidate resumes inside a tenant-isolated private pool. Once parsed, private CVs can be re-matched against new or existing requirements without additional extraction charges.',
    capabilities: [
      { title: 'Strict Private Data Isolation', detail: 'Private agency CVs are never added to the public Workezzy candidate database.' },
      { title: 'No Reveal Fees on Own CVs', detail: 'Agencies retain full access to their original uploaded CVs without reveal charges.' },
      { title: 'Reusable Structured Profiles', detail: 'Parse once with Smart Screening credits and re-match across requirements deterministically.' },
      { title: 'Project-Evidence Explanations', detail: 'View matched alternate keywords, experience years/months, and mandatory compliance.' },
    ],
    commercialNote: 'Uses shared Smart Screening credits with zero reveal fees on agency-owned resumes.',
    faqs: [
      { q: 'Do private CVs become visible to other recruiters?', a: 'Never. Private CVs are strictly isolated per organization and never enter the public Workezzy pool.' },
    ],
  },
  'requirement-feasibility': {
    path: '/requirement-feasibility',
    badge: 'HireSmart · Feasibility Intelligence',
    title: 'Requirement Feasibility Intelligence',
    h1: 'Diagnose Hiring Bottlenecks Before Sourcing Begins',
    subtitle:
      'Run deterministic constraint-by-constraint funnel analysis across mandatory skills, experience, location, notice period, and compensation budget.',
    seoTitle: 'Requirement Feasibility Intelligence | HireSmart by Workezzy',
    seoDescription:
      'Evaluate internal pool feasibility for Talent Search requirements, identify restrictive constraints, and distinguish verified vs unconfirmed candidate attributes.',
    audience: 'Recruiters & Agencies',
    primaryCta: { label: 'Explore HireSmart', to: '/hiresmart' },
    secondaryCta: { label: 'View Synthetic Demo', to: '/demo' },
    definitionTitle: 'What is Requirement Feasibility Intelligence?',
    definitionBody:
      'Requirement Feasibility analyzes how each requirement rule narrows the eligible internal Workezzy pool, highlights missing or unconfirmed candidate attributes transparently, and suggests which constraint relaxation expands candidate supply.',
    capabilities: [
      { title: 'Constraint-by-Constraint Funnel', detail: 'Inspect drop-off across mandatory skills, experience range, location, notice period, and budget.' },
      { title: 'Transparent Unknown Handling', detail: 'Separates verified matches from missing/unconfirmed salary, notice, or location data.' },
      { title: 'Leave-One-Out Recommendations', detail: 'Quantifies how relaxing a single parameter expands eligible profiles without extra LLM calls.' },
      { title: 'Entitled RaaS Protection', detail: 'Available exclusively on requirements with an active Talent Search entitlement.' },
    ],
    commercialNote: 'Included with active Talent Search requirement packages without deducting reveal credits.',
    faqs: [
      { q: 'Does feasibility analysis deduct CV reveal credits?', a: 'No. Feasibility analysis requires an active Talent Search package on the requirement and consumes zero reveal credits.' },
    ],
  },
  'skill-passport': {
    path: '/skill-passport',
    badge: 'For Candidates · Skill Passport',
    title: 'Candidate Skill Passport',
    h1: 'Present Your Real Project Proof Clearly to Serious Recruiters',
    subtitle:
      'Build a structured Skill Passport separating current-project execution, previous-project deliverables, and general knowledge with multi-track career clarity.',
    seoTitle: 'Candidate Skill Passport | Workezzy — Hiring Intelligence OS',
    seoDescription:
      'Create a free Workezzy Candidate Skill Passport. Showcase project-level evidence, career tracks, and verified availability to employers.',
    audience: 'Candidates & Job Seekers',
    primaryCta: { label: 'Create Free Skill Passport', to: '/candidate/login' },
    secondaryCta: { label: 'Browse Open Jobs', to: '/jobs' },
    definitionTitle: 'What is a Workezzy Skill Passport?',
    definitionBody:
      'A Skill Passport structures a candidate’s resume into verifiable project evidence—distinguishing what you actively execute today from prior roles and general familiarity—without penalizing legitimate career transitions.',
    capabilities: [
      { title: '3-Category Skill Evidence', detail: 'Highlights Current Project Skills, Previous Project Skills, and General Skills clearly.' },
      { title: 'Multi-Track Career Support', detail: 'Keeps distinct career tracks separate while aggregating consulting and technical/functional depth.' },
      { title: 'Privacy & Consent Controls', detail: 'Control profile visibility, resume sharing, and account deletion directly from your dashboard.' },
      { title: 'Free Candidate Access', detail: 'Registration, resume intelligence, Skill Passport editing, and job browsing are free for candidates.' },
    ],
    commercialNote: '100% free for candidates. Optional Job Assist automation is available separately.',
    faqs: [
      { q: 'Is the Candidate Skill Passport free?', a: 'Yes. Registration, resume parsing, Skill Passport review, and browsing jobs are free for candidates.' },
    ],
  },
  'job-assist': {
    path: '/job-assist',
    badge: 'For Candidates · Job Assist',
    title: 'Workezzy Job Assist',
    h1: 'Automated Evidence-Based Job Matching & Application Support',
    subtitle:
      'Opt into Workezzy Job Assist to let the Hiring Intelligence OS evaluate active openings against your Skill Passport and apply automatically when you qualify.',
    seoTitle: 'Workezzy Job Assist | Automated Job Matching for Candidates',
    seoDescription:
      'Learn how Workezzy Job Assist matches your Skill Passport to active jobs using deterministic eligibility rules and transparent application logs.',
    audience: 'Candidates & Job Seekers',
    primaryCta: { label: 'Manage Job Assist', to: '/candidate/login' },
    secondaryCta: { label: 'View Transparent Pricing', to: '/pricing' },
    definitionTitle: 'What is Workezzy Job Assist?',
    definitionBody:
      'Workezzy Job Assist is an optional candidate automation service that runs deterministic eligibility matching against active job openings using your confirmed Skill Passport and records every application transparently.',
    capabilities: [
      { title: 'Eligibility-First Applications', detail: 'Matches your current/previous project skills and experience rather than applying blindly.' },
      { title: 'Zero Duplicate Applications', detail: 'Tracks already-applied jobs and respects your consent and notification preferences.' },
      { title: 'Full Application Visibility', detail: 'Inspect matched openings and application timestamps inside your Candidate Dashboard.' },
      { title: 'No Placement Guarantees', detail: 'Workezzy automates discovery and submission transparently without claiming guaranteed interviews or offers.' },
    ],
    commercialNote: 'Available for ₹99 + 18% GST / 30 days (₹116.82 incl. GST). Requires candidate login.',
    faqs: [
      { q: 'Does Job Assist guarantee a job or interview?', a: 'No. Workezzy automates matching and application submission against qualifying openings and never claims guaranteed interviews or placements.' },
    ],
  },
};

export const PublicSolutionPage: React.FC<{ slug: SolutionSlug }> = ({ slug }) => {
  const cfg = SOLUTIONS[slug];
  const jsonLd = [
    {
      '@type': 'SoftwareApplication',
      name: cfg.title,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: `${PREFERRED_ORIGIN}${cfg.path}`,
      description: cfg.seoDescription,
      publisher: { '@type': 'Organization', name: 'Workezzy', url: PREFERRED_ORIGIN },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: cfg.title, item: `${PREFERRED_ORIGIN}${cfg.path}` },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: cfg.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <SeoHead
        title={cfg.seoTitle}
        description={cfg.seoDescription}
        canonicalPath={cfg.path}
        jsonLd={jsonLd}
      />

      <section className="bg-[#04091e] py-16 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" /> {cfg.badge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-4xl leading-tight">
            {cfg.h1}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            {cfg.subtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={cfg.primaryCta.to}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              {cfg.primaryCta.label} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to={cfg.secondaryCta.to}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
            >
              {cfg.secondaryCta.label}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        {/* GEO Definition Block */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">{cfg.definitionTitle}</h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">{cfg.definitionBody}</p>
        </section>

        {/* Capabilities */}
        <section className="grid gap-5 sm:grid-cols-2">
          {cfg.capabilities.map((cap) => (
            <div key={cap.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">{cap.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{cap.detail}</p>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Commercial Transparency */}
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-3xl">
            <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pricing &amp; Commercial Transparency</h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-700">{cfg.commercialNote}</p>
            </div>
          </div>
          <Link to="/pricing" className="text-xs font-bold text-indigo-700 hover:underline">
            View Full Pricing →
          </Link>
        </section>

        {/* FAQs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Frequently Asked Questions</h2>
          <div className="divide-y divide-slate-100">
            {cfg.faqs.map((f) => (
              <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-bold text-slate-900">{f.q}</h3>
                <p className="mt-1 text-sm text-slate-600">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
