import React from 'react';

export const HSCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}> = ({ children, className = '', padding = 'md' }) => {
  const padClass =
    padding === 'none' ? '' : padding === 'sm' ? 'p-4' : padding === 'lg' ? 'p-7' : 'p-5 sm:p-6';
  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${padClass} ${className}`}
    >
      {children}
    </div>
  );
};

export const HSMatchTierBadge: React.FC<{ score: number }> = ({ score }) => {
  if (score >= 80) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
        {score}% • Exceptional Match
      </span>
    );
  }
  if (score >= 70) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
        {score}% • Strong Match
      </span>
    );
  }
  if (score >= 50) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
        {score}% • Potential Match
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      {score}% • Below Threshold
    </span>
  );
};

export const HSSkeleton: React.FC<{ className?: string }> = ({ className = 'h-20 w-full' }) => (
  <div className={`animate-pulse motion-reduce:animate-none rounded-xl bg-slate-200/70 ${className}`} />
);

export const HSEmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-10 text-center">
    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm border border-slate-200">
      {icon}
    </div>
    <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
