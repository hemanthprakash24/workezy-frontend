import React from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Database,
  FileSearch,
  Filter,
  Layers,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  UserCheck,
} from 'lucide-react';

/**
 * Hero right-side interactive-looking SVG/CSS ecosystem illustration
 * connecting Workezzy's six core intelligence nodes around the OS core.
 */
export const HeroEcosystemVisual: React.FC = () => {
  const nodes = [
    { label: 'Talent Discovery', icon: Database, pos: 'top-3 left-3', tone: 'text-teal-300 border-teal-400/30 bg-teal-500/10' },
    { label: 'JD Intelligence', icon: Sparkles, pos: 'top-3 right-3', tone: 'text-indigo-300 border-indigo-400/30 bg-indigo-500/10' },
    { label: 'Skill Evidence', icon: Layers, pos: 'top-1/2 -translate-y-1/2 left-0', tone: 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10' },
    { label: 'Smart Screening', icon: FileSearch, pos: 'top-1/2 -translate-y-1/2 right-0', tone: 'text-violet-300 border-violet-400/30 bg-violet-500/10' },
    { label: 'Hiring Decisions', icon: UserCheck, pos: 'bottom-3 left-3', tone: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10' },
    { label: 'Business Intelligence', icon: TrendingUp, pos: 'bottom-3 right-3', tone: 'text-amber-300 border-amber-400/30 bg-amber-500/10' },
  ];

  return (
    <div
      className="relative mx-auto w-full max-w-[520px] rounded-3xl border border-white/10 bg-[#08122b]/90 p-5 sm:p-6 shadow-2xl"
      aria-label="Workezzy Hiring Intelligence OS ecosystem diagram"
    >
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-3">
        <span className="inline-flex items-center gap-1.5 text-teal-300">
          <span className="h-2 w-2 rounded-full bg-teal-400 motion-safe:animate-pulse" />
          Intelligence OS Network
        </span>
        <span>RaaS Delivery Model</span>
      </div>

      <div className="relative h-[300px] sm:h-[320px] w-full">
        {/* Connecting SVG Data-Flow Lines */}
        <svg
          viewBox="0 0 440 300"
          className="absolute inset-0 h-full w-full pointer-events-none"
          role="img"
          aria-labelledby="hero-ecosystem-title hero-ecosystem-desc"
        >
          <title id="hero-ecosystem-title">Workezzy Intelligence Ecosystem Connections</title>
          <desc id="hero-ecosystem-desc">
            Diagram connecting Talent Discovery, JD Intelligence, Skill Evidence, Smart Screening, Hiring Decisions, and Business Intelligence to the central Workezzy Hiring Intelligence OS engine.
          </desc>
          <defs>
            <linearGradient id="osLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <g stroke="url(#osLineGrad)" strokeWidth="1.75" strokeDasharray="5 5" fill="none">
            <line x1="90" y1="40" x2="220" y2="150" />
            <line x1="350" y1="40" x2="220" y2="150" />
            <line x1="65" y1="150" x2="220" y2="150" />
            <line x1="375" y1="150" x2="220" y2="150" />
            <line x1="90" y1="260" x2="220" y2="150" />
            <line x1="350" y1="260" x2="220" y2="150" />
          </g>
          <circle cx="220" cy="150" r="64" fill="#0f2347" stroke="#2dd4bf" strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx="220" cy="150" r="82" fill="none" stroke="#818cf8" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 4" />
        </svg>

        {/* Central Engine Core */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-28 w-28 sm:h-32 sm:w-32 flex-col items-center justify-center rounded-full border border-teal-400/40 bg-gradient-to-br from-teal-500/20 via-indigo-500/20 to-slate-900 text-center shadow-[0_0_35px_rgba(45,212,191,0.2)]">
          <span className="text-xs font-extrabold tracking-tight text-white">Workezzy</span>
          <span className="text-[10px] font-semibold text-teal-300 mt-0.5">Intelligence OS</span>
          <span className="mt-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-medium text-indigo-200">
            RaaS Core
          </span>
        </div>

        {/* 6 Connected Nodes */}
        {nodes.map((node) => {
          const Icon = node.icon;
          return (
            <div
              key={node.label}
              className={`absolute ${node.pos} flex items-center gap-1.5 rounded-xl border px-2.5 py-2 backdrop-blur-sm shadow-md transition-transform duration-200 hover:-translate-y-0.5 ${node.tone}`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-slate-100 whitespace-nowrap">{node.label}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
        <span>Discover · Validate · Manage · Learn</span>
        <span className="text-teal-300 font-semibold">One Engine</span>
      </div>
    </div>
  );
};

/**
 * Compact vector illustrations for the 3-category comparison cards
 * ("Job Portals", "ATS", "AI Hiring") + the Workezzy Intelligence OS Hub.
 */
export const ComparisonCategoryVisual: React.FC<{ kind: 'portal' | 'ats' | 'ai' }> = ({ kind }) => {
  if (kind === 'portal') {
    return (
      <div className="flex items-center justify-center gap-2 py-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-16 rounded-lg border border-slate-200 bg-slate-50 p-2 shadow-2xs">
            <div className="mx-auto h-4 w-4 rounded-full bg-slate-300 mb-1.5" />
            <div className="h-1.5 w-full rounded bg-slate-300 mb-1" />
            <div className="h-1.5 w-3/4 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    );
  }
  if (kind === 'ats') {
    return (
      <div className="grid grid-cols-3 gap-2 py-3 px-2" aria-hidden="true">
        {[3, 2, 1].map((count, col) => (
          <div key={col} className="rounded-lg bg-slate-100 p-1.5 space-y-1.5">
            {Array.from({ length: count }).map((_, idx) => (
              <div key={idx} className="h-3 rounded bg-slate-300" />
            ))}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-3 py-3" aria-hidden="true">
      <div className="w-16 rounded-lg border border-slate-200 bg-slate-50 p-2 space-y-1.5">
        <div className="h-1.5 w-full rounded bg-slate-300" />
        <div className="h-1.5 w-4/5 rounded bg-slate-300" />
        <div className="h-1.5 w-3/5 rounded bg-slate-200" />
      </div>
      <span className="text-slate-400 text-sm font-bold">→</span>
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600">
        <CheckCircle2 className="h-5 w-5" />
      </div>
    </div>
  );
};

export const IntelligenceOsHubDiagram: React.FC = () => {
  const spokes = [
    'Talent Discovery',
    'Requirement Intelligence',
    'Skill Intelligence',
    'Candidate Intent',
    'Client Intelligence',
    'Hiring Outcomes',
    'Revenue Intelligence',
  ];

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#071127] p-6 sm:p-8 text-white shadow-xl"
      aria-label="One Connected Recruitment Intelligence Ecosystem"
    >
      <div className="text-center mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Workezzy Hiring Intelligence OS</p>
        <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-white">
          One Connected Recruitment Intelligence Ecosystem.
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          {spokes.slice(0, 4).map((label) => (
            <div
              key={label}
              className="rounded-xl border border-teal-400/25 bg-[#0e1e3d] px-3.5 py-2.5 text-xs font-semibold text-slate-100 flex items-center justify-between"
            >
              <span>{label}</span>
              <span className="h-2 w-2 rounded-full bg-teal-400" />
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center py-2">
          <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-teal-400/70 bg-gradient-to-br from-teal-500/20 via-indigo-500/20 to-[#091834] text-center shadow-[0_0_50px_rgba(45,212,191,0.2)]">
            <span className="text-lg font-extrabold text-white">Workezzy</span>
            <span className="text-xs font-semibold text-teal-300 mt-0.5">Intelligence OS</span>
            <span className="mt-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-200">
              RaaS Model
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
          {spokes.slice(4).map((label) => (
            <div
              key={label}
              className="rounded-xl border border-indigo-400/25 bg-[#0e1e3d] px-3.5 py-2.5 text-xs font-semibold text-slate-100 flex items-center justify-between"
            >
              <span>{label}</span>
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
            </div>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-xs font-semibold tracking-wide text-teal-300">
        Discover · Validate · Manage · Learn · Grow
      </p>
    </div>
  );
};

/**
 * Compact visual headers for the 6 Recruitment Services Bento cards.
 */
export const ServiceBentoIllustration: React.FC<{
  kind: 'talent' | 'application' | 'private' | 'feasibility' | 'mailer' | 'posting';
}> = ({ kind }) => {
  switch (kind) {
    case 'talent':
      return (
        <div className="flex items-center justify-between rounded-xl bg-indigo-50/80 border border-indigo-100 p-3 mb-3" aria-hidden="true">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-indigo-600" />
            <div className="space-y-1">
              <div className="h-1.5 w-16 rounded bg-indigo-300" />
              <div className="h-1.5 w-11 rounded bg-indigo-200" />
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">86% Match</span>
        </div>
      );
    case 'application':
      return (
        <div className="flex items-center justify-between rounded-xl bg-teal-50/80 border border-teal-100 p-3 mb-3" aria-hidden="true">
          <div className="flex items-center gap-1.5">
            <span className="h-6 w-6 rounded-full bg-teal-200/80 flex items-center justify-center text-[10px] font-bold text-teal-900">12</span>
            <span className="text-teal-500 text-xs font-bold">→</span>
            <Filter className="h-4 w-4 text-teal-600" />
            <span className="text-teal-500 text-xs font-bold">→</span>
          </div>
          <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white">Top 3 Ranked</span>
        </div>
      );
    case 'private':
      return (
        <div className="flex items-center justify-between rounded-xl bg-violet-50/80 border border-violet-100 p-3 mb-3" aria-hidden="true">
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-violet-600" />
            <span className="text-[11px] font-semibold text-violet-900">Isolated Pool</span>
          </div>
          <ShieldCheck className="h-5 w-5 text-violet-600" />
        </div>
      );
    case 'feasibility':
      return (
        <div className="flex items-center justify-between rounded-xl bg-amber-50/80 border border-amber-100 p-3 mb-3" aria-hidden="true">
          <div className="flex items-end gap-1 h-6">
            <div className="w-2.5 h-6 rounded-t bg-amber-400" />
            <div className="w-2.5 h-4 rounded-t bg-amber-500" />
            <div className="w-2.5 h-2.5 rounded-t bg-amber-600" />
          </div>
          <span className="text-[10px] font-bold text-amber-800">Constraint Funnel</span>
        </div>
      );
    case 'mailer':
      return (
        <div className="flex items-center justify-between rounded-xl bg-slate-100 border border-slate-200 p-3 mb-3" aria-hidden="true">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-slate-500" />
            <span className="text-slate-400 text-xs">→</span>
            <Sparkles className="h-4 w-4 text-slate-500" />
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">Coming Soon</span>
        </div>
      );
    case 'posting':
      return (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50/80 border border-emerald-100 p-3 mb-3" aria-hidden="true">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-emerald-600" />
            <span className="text-[11px] font-semibold text-emerald-900">Shareable Link</span>
          </div>
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">Free</span>
        </div>
      );
  }
};

/**
 * Compact visual preview of Workezzy Business Command Centre (Synthetic Sample Data).
 */
export const BusinessCommandPreview: React.FC = () => {
  const kpis = [
    { label: 'Active Requirements', value: '18', tone: 'text-indigo-600' },
    { label: 'Pipeline Active', value: '64', tone: 'text-teal-600' },
    { label: 'Potential Revenue', value: '₹14.2L', tone: 'text-slate-900' },
    { label: 'Earned / Collected', value: '₹4.8L', tone: 'text-emerald-600' },
  ];

  const stages = ['Source', 'Screen', 'Shortlist', 'Interview', 'Offer', 'Join', 'Learn'];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-900">Business Command Centre Preview</span>
        </div>
        <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
          Synthetic Sample Data — Illustrative Only
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-[11px] text-slate-500 font-medium">{k.label}</p>
            <p className={`mt-1 text-lg font-extrabold ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/40">
          <p className="text-[11px] font-bold text-slate-700">Recruiter Performance</p>
          <div className="mt-2 space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-600"><span>Shortlist Rate</span><span className="font-semibold">34%</span></div>
            <div className="h-1.5 w-full rounded-full bg-slate-200"><div className="h-1.5 w-1/3 rounded-full bg-indigo-500" /></div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/40">
          <p className="text-[11px] font-bold text-slate-700">Client Hiring DNA</p>
          <p className="mt-2 text-[11px] text-slate-600">Core focus: Current-project Java · 15–30d notice</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/40">
          <p className="text-[11px] font-bold text-slate-700">Hiring Outcomes & Collections</p>
          <p className="mt-2 text-[11px] text-slate-600">Invoices tracked separately from pipeline projections</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-slate-100">
        {stages.map((s, idx) => (
          <React.Fragment key={s}>
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">{s}</span>
            {idx < stages.length - 1 && <span className="text-slate-400 text-xs font-bold">→</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
