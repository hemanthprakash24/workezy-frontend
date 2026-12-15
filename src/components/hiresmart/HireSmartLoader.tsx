import React from 'react';
import { HireSmartBrand } from './HireSmartBrand';

export type HireSmartLoadStage =
  | 'requirements'
  | 'skills'
  | 'experience'
  | 'matches';

const STAGE_MESSAGES: Record<HireSmartLoadStage, string> = {
  requirements: 'Understanding your requirements…',
  skills: 'Analyzing candidate skills…',
  experience: 'Finding relevant experience…',
  matches: 'Preparing your talent matches…',
};

export const HireSmartLoader: React.FC<{
  stage?: HireSmartLoadStage;
  message?: string;
  compact?: boolean;
}> = ({ stage = 'requirements', message, compact = false }) => {
  const displayMessage = message || STAGE_MESSAGES[stage];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white text-center shadow-sm ${
        compact ? 'p-6' : 'min-h-[300px] p-10'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute h-16 w-16 rounded-2xl bg-indigo-500/15 animate-ping motion-reduce:animate-none"
        />
        <div className="relative rounded-2xl border border-indigo-100 bg-[#F8FAFC] px-4 py-3 shadow-sm">
          <HireSmartBrand size="sm" />
        </div>
      </div>

      {/* Subtle animated candidate cards skeleton */}
      <div className="mt-6 w-full max-w-xs space-y-2" aria-hidden="true">
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#4F46E5] via-[#2563EB] to-[#8B5CF6] animate-pulse motion-reduce:animate-none" />
        </div>
        <div className="h-2 w-4/5 mx-auto rounded-full bg-slate-100 animate-pulse motion-reduce:animate-none" />
      </div>

      <p className="mt-4 text-sm font-semibold text-[#0F172A]">{displayMessage}</p>
      <p className="mt-1 text-xs text-[#64748B]">HireSmart by Workezzy</p>
    </div>
  );
};
