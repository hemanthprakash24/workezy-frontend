import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Search,
  UserCheck,
} from 'lucide-react';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';
import { useAuthStore } from '../store/authStore';

export const HiringGatewayPage: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const isCandidate = isAuthenticated && user?.role === 'candidate';
  const isRecruiter =
    isAuthenticated && (user?.role === 'agency_admin' || user?.role === 'recruiter');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="Hiring — Candidate Job Portal & HireSmart Recruiter ATS | Workezzy"
        description="Choose Candidate to browse verified job openings and apply for free, or HireSmart (Recruiter) to access recruitment ATS, CV screening, and the employee work portal."
        canonicalPath="/hiring"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Hiring', item: `${PREFERRED_ORIGIN}/hiring` },
            ],
          },
        ]}
      />

      <section className="bg-gradient-to-br from-[#0F1B3D] via-[#1E3A8A] to-[#1D4ED8] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/35 bg-sky-400/15 px-3.5 py-1 text-xs font-bold text-sky-100">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Workezzy Hiring Gateway</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Find Your Next Role or Hire with HireSmart
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-sky-100 leading-relaxed">
            Select whether you are a Candidate exploring live job openings or a Recruiter signing in to HireSmart ATS and the Employee Work Portal.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Candidate Card */}
          <article className="flex flex-col justify-between rounded-3xl border border-sky-200 bg-white p-7 shadow-sm hover:shadow-md transition">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 border border-sky-200">
                  <Search className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-700">
                  Free for Candidates
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-extrabold text-slate-900">Candidate</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Browse live authorized job postings, filter by role, location, experience &amp; job type, manage your profile/resume, and track application status.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" aria-hidden="true" />
                  <span>Search live postings without forced recruiter login or application charges</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" aria-hidden="true" />
                  <span>Inspect full job details, company, location, experience &amp; salary when provided</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" aria-hidden="true" />
                  <span>Sign in to apply, update your resume, and view live application status</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/jobs"
                className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800 transition"
              >
                Browse Jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={isCandidate ? '/candidate' : '/candidate/login'}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                {isCandidate ? 'Candidate Dashboard' : 'Candidate Login'}
              </Link>
            </div>
          </article>

          {/* HireSmart (Recruiter) Card */}
          <article className="flex flex-col justify-between rounded-3xl border border-indigo-200 bg-white p-7 shadow-sm hover:shadow-md transition">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Building2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-indigo-700">
                  Recruiters &amp; Teams
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-extrabold text-slate-900">HireSmart (Recruiter)</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Sign in to access your HireSmart recruitment ATS and your organization&apos;s Employee Work Portal with role-based permissions.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" aria-hidden="true" />
                  <span>Recruitment ATS: job postings, AI JD intelligence, CV screening &amp; hiring pipeline</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" aria-hidden="true" />
                  <span>Employee Work Portal: attendance, daily plans, leave requests/approvals &amp; reports</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" aria-hidden="true" />
                  <span>Independent product access — no AI Boardroom subscription required for core HireSmart</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={isRecruiter ? '/agency' : '/agency/login'}
                className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800 transition"
              >
                {isRecruiter ? 'Open HireSmart Workspace' : 'Recruiter Login'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/hiresmart"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                HireSmart Overview
              </Link>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};

export default HiringGatewayPage;
