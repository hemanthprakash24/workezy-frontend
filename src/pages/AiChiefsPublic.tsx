import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, CheckCircle2, Clock, CreditCard, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { AI_CHIEFS_CATALOG, formatInr } from '../data/workezzyCatalog';
import { FaqAccordion, ProductBadge, type FaqItem } from '../components/ui/DesignSystem';
import { useAuthStore } from '../store/authStore';
import { startRazorpayCheckout } from '../utils/razorpayCheckout';

const AI_CHIEFS_FAQS: FaqItem[] = [
  {
    q: 'Do AI Chiefs require HireSmart to run?',
    a: 'No. AI CEO and AI Chief Sales Officer are standalone products under Workezzy AI Chiefs with independent pricing and workspaces.',
  },
  {
    q: 'Does the AI take major business or employment actions on its own?',
    a: 'No. Automated pulse checks and follow-up reminders run continuously, while consequential decisions (terminations, large discounts, contract changes) require human approval.',
  },
  {
    q: 'Can AI CEO and AI Chief Sales Officer work together?',
    a: 'Yes. When both are active for a company, notifications and daily pulse questions are deduplicated automatically.',
  },
];

export const AiChiefsPublic: React.FC = () => {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const [payMsg, setPayMsg] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  const availableChiefs = AI_CHIEFS_CATALOG.filter((c) => c.status === 'Available');
  const plannedChiefs = AI_CHIEFS_CATALOG.filter((c) => c.status === 'Planned');

  const handleDirectPay = async (chiefName: string, chiefId: string, amountRupees: number, workspacePath: string) => {
    if (!isAuthenticated) {
      navigate(`/hiresmart/login?next=${encodeURIComponent('/ai-chiefs')}`);
      return;
    }
    setPayMsg(null);
    setPayingId(chiefId);
    await startRazorpayCheckout({
      orderParams: {
        itemType: 'wallet_topup',
        amountRupees,
        policyAccepted: true,
        policyVersion: '2026-12',
      },
      description: `${chiefName} (${billing === 'monthly' ? 'Monthly' : 'Annual'})`,
      prefill: { name: user?.fullName, email: user?.email },
      themeColor: '#4C1D95',
      onSuccess: () => {
        setPayingId(null);
        navigate(workspacePath);
      },
      onCancel: () => setPayingId(null),
      onError: (msg: string) => {
        setPayingId(null);
        setPayMsg(msg);
      },
    });
  };

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen">
      <SeoHead
        title="AI Chiefs — Your Intelligent Business Leadership Team | Workezzy"
        description="Deploy AI CEO and AI Chief Sales Officer today, plus upcoming AI Finance Officer and AI Operations Officer. Independent pricing and workspaces."
        canonicalPath="/ai-chiefs"
      />

      {/* Deep Violet & Gold Split-Screen Hero */}
      <section className="bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#6D28D9] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3.5 py-1 text-xs font-bold text-[#FDE68A]">
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Workezzy Division · AI Chiefs</span>
            </div>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
              Your Intelligent Business Leadership Team
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#F3E8FF] leading-relaxed">
              Dedicated AI executive agents with independent workspaces and transparent pricing. Start with AI CEO and AI Chief Sales Officer today, or bundle with CyberShield and HireSmart.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl border border-white/15 bg-white/10 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setBilling('monthly')}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    billing === 'monthly' ? 'bg-[#F59E0B] text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  Monthly Pricing
                </button>
                <button
                  type="button"
                  onClick={() => setBilling('annual')}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    billing === 'annual' ? 'bg-[#F59E0B] text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  Annual Pricing (Save 20%)
                </button>
              </div>
              <Link
                to="/packages?category=AI%20Leadership"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
              >
                View Leadership Bundles <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl">
              <img
                src="/images/workezzy/ai-chiefs-showcase.jpg"
                alt="AI Chiefs executive leadership dashboard, revenue target arc, and sales pipeline"
                loading="eager"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Available AI Chiefs */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <ProductBadge theme="aiChiefs">Available Now</ProductBadge>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Active AI Chiefs</h2>
          </div>
          <span className="rounded-full bg-[#F3E8FF] border border-[#DDD6FE] px-3 py-1 text-xs font-bold text-[#4C1D95]">
            {availableChiefs.length} Live Agents
          </span>
        </div>

        {payMsg && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {payMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableChiefs.map((chief) => {
            const price = billing === 'monthly' ? chief.monthlyPriceInr : chief.annualPriceInr;
            return (
              <article
                key={chief.id}
                className="flex flex-col justify-between rounded-3xl border border-[#DDD6FE] bg-white p-7 shadow-xs hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E8FF] px-3 py-1 text-xs font-bold text-[#4C1D95]">
                      <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" /> {chief.role}
                    </span>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      Available
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-extrabold text-slate-900">{chief.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#6D28D9]">{chief.tagline}</p>

                  <div className="mt-5 rounded-2xl border border-[#F3E8FF] bg-[#FAF5FF] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4C1D95]">
                      Independent Pricing
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                      {formatInr(price)}{' '}
                      <span className="text-xs font-semibold text-slate-500">
                        / {billing === 'monthly' ? 'month' : 'year'}
                      </span>
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2 text-xs text-slate-700">
                    {chief.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8B5CF6] mt-0.5" aria-hidden="true" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={payingId === chief.id}
                    onClick={() => handleDirectPay(chief.name, chief.id, price, chief.workspacePath)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4C1D95] px-4 py-3 text-xs font-bold text-white hover:bg-[#3E167A] transition cursor-pointer disabled:opacity-60"
                  >
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    {payingId === chief.id ? 'Opening Checkout...' : `Pay ${formatInr(price)} & Activate`}
                  </button>
                  <Link
                    to={chief.workspacePath}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF5FF] px-4 py-3 text-xs font-bold text-[#4C1D95] hover:bg-[#F3E8FF] transition"
                  >
                    {chief.workspaceLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/packages?category=AI%20Leadership"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    View Bundles
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Planned AI Chiefs */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Roadmap</p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">Planned Future AI Chiefs</h2>
        </div>

        {payMsg && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {payMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plannedChiefs.map((chief) => (
            <article
              key={chief.id}
              className="rounded-3xl border border-dashed border-slate-300 bg-white p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {chief.role}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                  <Clock className="h-3 w-3" aria-hidden="true" /> Planned
                </span>
              </div>
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">{chief.name}</h3>
              <p className="mt-1 text-xs font-semibold text-slate-600">{chief.tagline}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ & Support */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">AI Chiefs FAQ</h2>
        <FaqAccordion items={AI_CHIEFS_FAQS} />
        <div className="text-center text-xs text-slate-500">
          Need help configuring AI Chiefs for your team?{' '}
          <Link to="/contact" className="font-bold text-[#4C1D95] hover:underline">
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AiChiefsPublic;
