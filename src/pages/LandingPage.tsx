import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Briefcase, Package, ShieldCheck } from 'lucide-react';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';

const PRODUCTS = [
  {
    id: 'cybershield',
    name: 'CyberShield',
    description: 'Protect your money and devices.',
    to: '/cybershield',
    icon: ShieldCheck,
    iconBg: 'bg-emerald-50 text-emerald-700',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    borderClass: 'border-emerald-200 hover:border-emerald-300',
  },
  {
    id: 'ai-chiefs',
    name: 'AI Chiefs',
    description: 'Run and grow your business.',
    to: '/ai-chiefs',
    icon: Bot,
    iconBg: 'bg-amber-50 text-amber-700',
    buttonClass: 'bg-amber-600 hover:bg-amber-700 text-white',
    borderClass: 'border-amber-200 hover:border-amber-300',
  },
  {
    id: 'hiresmart',
    name: 'HireSmart',
    description: 'Find and hire the right people.',
    to: '/hiresmart',
    icon: Briefcase,
    iconBg: 'bg-indigo-50 text-indigo-700',
    buttonClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    borderClass: 'border-indigo-200 hover:border-indigo-300',
  },
] as const;

export const LandingPage: React.FC = () => {
  const homepageJsonLd = [
    {
      '@type': 'Organization',
      name: 'Workezzy',
      url: PREFERRED_ORIGIN,
      logo: `${PREFERRED_ORIGIN}/workezzy-logo.png`,
      description: 'Workezzy offers CyberShield, AI Chiefs, and HireSmart.',
    },
    {
      '@type': 'WebSite',
      name: 'Workezzy',
      url: PREFERRED_ORIGIN,
    },
  ];

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="Workezzy — Run. Grow. Protect."
        description="Choose what you need: CyberShield, AI Chiefs, HireSmart, and Workezzy Packages."
        canonicalPath="/"
        jsonLd={homepageJsonLd}
      />

      {/* Minimal Hero */}
      <section className="bg-[#04091e] text-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
            Run. Grow. Protect.
          </h1>
          <p className="mt-4 text-lg sm:text-2xl font-medium text-slate-300">
            Choose what you need.
          </p>
        </div>
      </section>

      {/* Three Clean Product Cards */}
      <section id="products" className="mx-auto max-w-6xl px-4 -mt-8 pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRODUCTS.map((product) => {
            const Icon = product.icon;
            return (
              <article
                key={product.id}
                className={`flex flex-col justify-between rounded-3xl border bg-white p-8 shadow-sm transition hover:shadow-md ${product.borderClass}`}
              >
                <div>
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${product.iconBg}`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 className="mt-5 text-2xl font-extrabold text-slate-900">
                    {product.name}
                  </h2>
                  <p className="mt-2 text-base text-slate-600">
                    {product.description}
                  </p>
                </div>

                <Link
                  to={product.to}
                  className={`mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${product.buttonClass}`}
                >
                  Explore <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>

        {/* Packages Callout */}
        <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <span className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
              <Package className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                More products. Better savings.
              </h2>
            </div>
          </div>

          <Link
            to="/packages"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 transition shrink-0"
          >
            Explore Workezzy Packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Discreet Job Seeker Links */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
          <Link to="/jobs" className="hover:text-slate-800 hover:underline transition">
            Find Jobs
          </Link>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <Link to="/candidate/login" className="hover:text-slate-800 hover:underline transition">
            Candidate Login
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
