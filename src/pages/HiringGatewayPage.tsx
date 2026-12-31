import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Search,
} from 'lucide-react';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';
import { useAuthStore } from '../store/authStore';

export const HiringGatewayPage: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const isCandidate = isAuthenticated && user?.role === 'candidate';
  const isRecruiter =
    isAuthenticated && (user?.role === 'agency_admin' || user?.role === 'recruiter');

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#0B1026] text-white flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8 relative overflow-hidden">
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

      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-sky-500/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-md sm:max-w-2xl">
        <div className="mb-7 text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Hiring
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Choose how you want to continue
          </p>
        </div>

        {/* Clean name-only cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/jobs"
            aria-label="Candidate"
            className="group flex min-h-[104px] sm:min-h-[140px] sm:flex-col sm:justify-between items-center justify-between gap-4 rounded-3xl border border-sky-300/40 bg-gradient-to-br from-[#0B2347] via-[#0E3A6E] to-[#0284C7] p-6 shadow-xl shadow-sky-950/50 transition-all duration-200 active:scale-[0.98] hover:border-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <div className="flex items-center gap-4 sm:w-full sm:justify-between">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-400/20 text-sky-100 border border-sky-300/35">
                <Search className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-transform group-hover:translate-x-1">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <h2 className="flex-1 sm:flex-none sm:w-full text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Candidate
            </h2>
            <span className="inline-flex sm:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform group-hover:translate-x-1">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            to={isRecruiter ? '/agency' : '/agency/login'}
            aria-label="HireSmart (Recruiter)"
            className="group flex min-h-[104px] sm:min-h-[140px] sm:flex-col sm:justify-between items-center justify-between gap-4 rounded-3xl border border-indigo-300/40 bg-gradient-to-br from-[#17123B] via-[#2B1F70] to-[#4F46E5] p-6 shadow-xl shadow-indigo-950/50 transition-all duration-200 active:scale-[0.98] hover:border-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <div className="flex items-center gap-4 sm:w-full sm:justify-between">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-400/20 text-indigo-100 border border-indigo-300/35">
                <Building2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-transform group-hover:translate-x-1">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <h2 className="flex-1 sm:flex-none sm:w-full text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              HireSmart (Recruiter)
            </h2>
            <span className="inline-flex sm:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform group-hover:translate-x-1">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {/* Subtle secondary links below the clean cards */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-300">
          <Link
            to={isCandidate ? '/candidate' : '/candidate/login'}
            className="hover:text-white underline-offset-4 hover:underline transition"
          >
            {isCandidate ? 'Candidate Dashboard' : 'Candidate Login'}
          </Link>
          <span className="text-slate-600" aria-hidden="true">•</span>
          <Link
            to="/hiresmart"
            className="hover:text-white underline-offset-4 hover:underline transition"
          >
            HireSmart Overview
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HiringGatewayPage;
