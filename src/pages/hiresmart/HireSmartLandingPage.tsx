import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Filter,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  Building2,
  CreditCard,
  Play,
} from 'lucide-react';
import { HireSmartBrand } from '../../components/hiresmart/HireSmartBrand';
import { HSCard, HSMatchTierBadge } from '../../components/hiresmart/HireSmartUI';
import { SeoHead, PREFERRED_ORIGIN } from '../../components/SeoHead';

const SYNTHETIC_PREVIEW = [
  {
    id: 'HS-SYN-01',
    role: 'Backend Engineer (Sample Data)',
    score: 88,
    mandatory: '4/4 Mandatory Verified',
    evidence: 'Current project: Node.js, PostgreSQL, REST APIs',
    status: 'Shortlisted',
  },
  {
    id: 'HS-SYN-02',
    role: 'Full-Stack Developer (Sample Data)',
    score: 76,
    mandatory: '3/4 Mandatory • 1 Previous Project',
    evidence: 'Previous project: React, TypeScript, Redis',
    status: 'Screened',
  },
  {
    id: 'HS-SYN-03',
    role: 'Cloud Platform Engineer (Sample Data)',
    score: 64,
    mandatory: '2/4 Mandatory • Transferable',
    evidence: 'Project proof: Docker, CI/CD pipelines',
    status: 'Potential',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI-Powered JD Intelligence',
    desc: 'Extract mandatory skills, preferred competencies, domain experience, and alternate designations directly from uploaded or pasted job descriptions.',
  },
  {
    icon: FileSearch,
    title: 'Intelligent Resume Screening',
    desc: 'Separate active current-project execution from previous projects and general skill lists—preventing keyword stuffing from inflating scores.',
  },
  {
    icon: Layers,
    title: 'Skill & Project-Based Matching',
    desc: 'Review candidates grouped into Exceptional (80%+), Strong (70–79%), and Potential (50–69%) match buckets with supporting project evidence.',
  },
  {
    icon: ShieldCheck,
    title: 'Mandatory Skill Verification',
    desc: 'Enforce current-project or previous-project rules and minimum skill-specific experience years before shortlisting.',
  },
  {
    icon: Users,
    title: 'Candidate Sourcing & Privacy',
    desc: 'Inspect anonymized skill evidence first and unlock verified contact details and original CVs only when authorized.',
  },
  {
    icon: Filter,
    title: 'Applicant Filtering & Tracking',
    desc: 'Filter incoming applicants by status (New, Reviewed, Shortlisted, Rejected), location preferences, and notice period.',
  },
  {
    icon: Building2,
    title: 'Client & Requirement Management',
    desc: 'Organize hiring pipelines by client organization with isolated multi-tenant workspaces and confidential client modes.',
  },
  {
    icon: CreditCard,
    title: 'Flexible HireSmart Plans',
    desc: 'Post free jobs or activate AI-matched Requirement Slots, Profile Reveal packages, and closed-loop HireSmart Wallet credits.',
  },
];

const STEPS = [
  { num: '01', title: 'Upload your job description', desc: 'Paste text or upload PDF/DOCX job descriptions for any IT or non-IT role.' },
  { num: '02', title: 'Let HireSmart analyze requirements', desc: 'Confirm mandatory current-project or previous-project skills and experience rules.' },
  { num: '03', title: 'Discover & review matching candidates', desc: 'Explore Exceptional, Strong, and Potential match buckets backed by project proof.' },
  { num: '04', title: 'Shortlist the right talent', desc: 'Reveal verified profiles, manage applications, and move top candidates forward.' },
];

const FAQS = [
  {
    q: 'How is HireSmart different from keyword-based job portals?',
    a: 'HireSmart evaluates whether each skill was demonstrated in a candidate’s current project, previous projects, or only listed as general knowledge, with mandatory-rule enforcement.',
  },
  {
    q: 'Can we test HireSmart before registering or paying?',
    a: 'Yes. Explore HireSmart using our isolated Live Demo with 30 synthetic candidate profiles—no real candidate data or payment required.',
  },
  {
    q: 'How are candidate privacy and contact details handled?',
    a: 'Candidate contact details and original CVs remain masked in search results until your team performs an authorized reveal or the candidate applies directly.',
  },
];

export const HireSmartLandingPage: React.FC = () => {
  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="HireSmart by Workezzy — Intelligence Behind Every Hire (RaaS)"
        description="HireSmart is Workezzy's Hiring Intelligence OS workspace for recruitment agencies and HR teams—AI JD intelligence, project-evidence matching, Smart Screening, and RaaS delivery."
        canonicalPath="/hiresmart"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'HireSmart by Workezzy',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            url: `${PREFERRED_ORIGIN}/hiresmart`,
            description:
              'Recruiter workspace for Talent Search, Smart Application Screening, Private CV Screening, Requirement Feasibility, and Customizable Hiring Pipelines.',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'HireSmart', item: `${PREFERRED_ORIGIN}/hiresmart` },
            ],
          },
        ]}
      />
      {/* Royal Blue & Cyan Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#0284C7] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#DBEAFE]">
                HireSmart — Intelligent Hiring OS
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.12]">
                Intelligence behind every hire.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#DBEAFE]">
                Find the right talent faster with AI-powered candidate matching, intelligent resume screening and a
                smarter recruitment workspace.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/hiresmart/login"
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1E3A8A] shadow-sm hover:bg-slate-100 transition"
                >
                  Agency Login <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/hiresmart/register"
                  className="inline-flex justify-center items-center rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
                >
                  Create Account
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-[#BAE6FD] hover:underline"
                >
                  <Play className="h-4 w-4" /> Live Demo
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl">
                <img
                  src="/images/workezzy/hiresmart-showcase.jpg"
                  alt="HireSmart recruitment intelligence, candidate skill tags, and match score interface"
                  loading="eager"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="hidden">
                <HireSmartBrand size="lg" showPoweredBy />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Illustrative Synthetic Workspace Visualization */}
      <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
        <HSCard className="bg-[#F8FAFC] border-slate-200 shadow-lg" padding="md">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                      Illustrative Match Preview
                    </p>
                    <p className="text-xs text-[#64748B]">Synthetic sample data • Mandatory skill compliance</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Sample Data
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                    <p className="text-[11px] font-semibold text-emerald-800">Exceptional (80%+)</p>
                    <p className="mt-1 text-lg font-extrabold text-emerald-900">1</p>
                  </div>
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                    <p className="text-[11px] font-semibold text-indigo-800">Strong (70–79%)</p>
                    <p className="mt-1 text-lg font-extrabold text-indigo-900">1</p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                    <p className="text-[11px] font-semibold text-amber-800">Potential (50–69%)</p>
                    <p className="mt-1 text-lg font-extrabold text-amber-900">1</p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {SYNTHETIC_PREVIEW.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#0F172A]">{item.role}</span>
                          <HSMatchTierBadge score={item.score} />
                        </div>
                        <p className="mt-1 text-[11px] text-[#64748B]">{item.evidence}</p>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> {item.mandatory}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </HSCard>
      </section>

      {/* Feature Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">Platform Capabilities</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Built for agencies, staffing teams, and corporate talent leaders
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <HSCard key={f.title} padding="md" className="hover:border-indigo-200 transition">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[#0F172A]">{f.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{f.desc}</p>
              </HSCard>
            );
          })}
        </div>
      </section>

      {/* How HireSmart Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">How HireSmart Works</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A]">
              From job description to shortlisted talent in four clear steps
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.num} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
                <span className="text-xs font-extrabold text-[#4F46E5]">{s.num}</span>
                <h3 className="mt-2 text-sm font-bold text-[#0F172A]">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing, Demo, FAQ & Conversion */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <HSCard padding="lg">
            <h2 className="text-lg font-bold text-[#0F172A]">Frequently Asked Questions</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {FAQS.map((item) => (
                <div key={item.q} className="py-3.5">
                  <p className="text-sm font-semibold text-[#0F172A]">{item.q}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{item.a}</p>
                </div>
              ))}
            </div>
          </HSCard>

          <HSCard padding="lg" className="flex flex-col justify-between bg-slate-900 text-white border-slate-800">
            <div>
              <HireSmartBrand size="md" showTagline inverted />
              <h2 className="mt-5 text-2xl font-extrabold">Ready to evaluate candidates on real project proof?</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Create your HireSmart Workspace, explore our interactive synthetic demo, or review transparent INR
                pricing and policies before getting started.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/hiresmart/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 transition"
              >
                Join HireSmart <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 transition"
              >
                Explore HireSmart Demo
              </Link>
              <Link to="/pricing" className="text-xs font-semibold text-indigo-300 hover:underline ml-auto">
                View Transparent Pricing →
              </Link>
            </div>
          </HSCard>
        </div>
      </section>
    </div>
  );
};
