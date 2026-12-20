import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4 py-16">
      <SeoHead
        title="Page Not Found | Workezzy"
        description="The requested page could not be found on Workezzy."
        canonicalPath="/404"
        robots="noindex, follow"
      />
      <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">404 Error</p>
        <h1 className="text-2xl font-extrabold text-slate-900">Page not found</h1>
        <p className="text-sm text-slate-600">
          The page you requested does not exist or may have moved. Explore Workezzy using the links below.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link to="/" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            Back to Home
          </Link>
          <Link to="/jobs" className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Find Jobs
          </Link>
          <Link to="/hiresmart" className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            HireSmart
          </Link>
          <Link to="/academy" className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Academy
          </Link>
        </div>
      </div>
    </div>
  );
};
