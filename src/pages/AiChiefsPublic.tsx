import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { AI_CHIEFS_CATALOG, formatInr } from '../data/workezzyCatalog';

export const AiChiefsPublic: React.FC = () => {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');

  const availableChiefs = AI_CHIEFS_CATALOG.filter((c) => c.status === 'Available');
  const plannedChiefs = AI_CHIEFS_CATALOG.filter((c) => c.status === 'Planned');

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen">
      <SeoHead
        title="AI Chiefs — Your Intelligent Business Leadership Team | Workezzy"
        description="Deploy AI CEO and AI Chief Sales Officer today, plus upcoming AI Finance Officer and AI Operations Officer. Independent pricing and workspaces."
        canonicalPath="/ai-chiefs"
      />

      {/* Hero */}
      <section className="bg-[#04091e] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-3.5 py-1 text-xs font-bold text-amber-300">
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Workezzy Division · AI Chiefs</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Your Intelligent Business Leadership Team
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-300">
            Dedicated AI executive agents with independent workspaces and transparent pricing. Start with AI CEO and AI Chief Sales Officer today, or bundle with CyberShield and HireSmart.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                  billing === 'monthly' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Monthly Pricing
              </button>
              <button
                type="button"
                onClick={() => setBilling('annual')}
                className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                  billing === 'annual' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Annual Pricing (Save 20%)
              </button>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/15 transition"
            >
              View Leadership Bundles <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Available AI Chiefs */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Available Now</p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Active AI Chiefs</h2>
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
            {availableChiefs.length} Live Agents
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableChiefs.map((chief) => {
            const price = billing === 'monthly' ? chief.monthlyPriceInr : chief.annualPriceInr;
            const periodLabel = billing === 'monthly' ? 'month' : 'year';
            return (
              <article
                key={chief.id}
                className="flex flex-col justify-between rounded-3xl border-2 border-amber-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Available
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{chief.role}</span>
                  </div>
                  <h3 className="mt-4 text-2xl font-extrabold text-slate-900">{chief.name}</h3>
                  <p className="mt-2 text-sm text-slate-600">{chief.tagline}</p>

                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-500">Independent Pricing</p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                      {formatInr(price)}{' '}
                      <span className="text-xs font-semibold text-slate-500">/ {periodLabel}</span>
                    </p>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs text-slate-700">
                    {chief.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={chief.workspacePath}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-xs font-bold text-white hover:bg-amber-700 transition"
                  >
                    {chief.workspaceLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/my-products"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    My Products
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Planned AI Chiefs */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Roadmap</p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Planned Future AI Chiefs</h2>
          </div>
          <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
            {plannedChiefs.length} Planned
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plannedChiefs.map((chief) => {
            const price = billing === 'monthly' ? chief.monthlyPriceInr : chief.annualPriceInr;
            const periodLabel = billing === 'monthly' ? 'month' : 'year';
            return (
              <article
                key={chief.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white/80 p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Planned
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{chief.role}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-slate-900">{chief.name}</h3>
                  <p className="mt-2 text-sm text-slate-600">{chief.tagline}</p>

                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                    <p className="text-[11px] font-semibold text-slate-500">Expected Independent Pricing</p>
                    <p className="mt-0.5 text-lg font-extrabold text-slate-800">
                      {formatInr(price)}{' '}
                      <span className="text-xs font-semibold text-slate-500">/ {periodLabel}</span>
                    </p>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs text-slate-600">
                    {chief.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={chief.workspacePath}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
                >
                  {chief.workspaceLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
