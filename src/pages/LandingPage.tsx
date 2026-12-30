import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  Cpu,
  Factory,
  FileSpreadsheet,
  Handshake,
  Home,
  Layers,
  Package,
  Search,
  Shield,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Store,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';
import {
  BrandButton,
  FaqAccordion,
  ImageContainer,
  ProductBadge,
  SectionHeading,
  type FaqItem,
} from '../components/ui/DesignSystem';

const COMPACT_PRODUCT_CARDS = [
  {
    id: 'cybershield',
    name: 'CyberShield',
    to: '/cybershield',
    icon: ShieldCheck,
    cardClass:
      'border-[#A7F3D0] bg-gradient-to-br from-white to-[#ECFDF5] hover:border-[#10B981] hover:shadow-emerald-100/70',
    iconClass: 'bg-[#D1FAE5] text-[#064E3B]',
    arrowClass: 'text-[#064E3B]',
  },
  {
    id: 'ai-chiefs',
    name: 'AI Chiefs',
    to: '/ai-chiefs',
    icon: Bot,
    cardClass:
      'border-[#DDD6FE] bg-gradient-to-br from-white to-[#FAF5FF] hover:border-[#8B5CF6] hover:shadow-violet-100/70',
    iconClass: 'bg-[#F3E8FF] text-[#4C1D95]',
    arrowClass: 'text-[#4C1D95]',
  },
  {
    id: 'hiresmart',
    name: 'HireSmart',
    to: '/hiresmart',
    icon: Briefcase,
    cardClass:
      'border-[#BFDBFE] bg-gradient-to-br from-white to-[#EFF6FF] hover:border-[#2563EB] hover:shadow-blue-100/70',
    iconClass: 'bg-[#DBEAFE] text-[#1E3A8A]',
    arrowClass: 'text-[#1E3A8A]',
  },
] as const;

const WHO_WE_SERVE = [
  { label: 'Individuals & families', icon: Home },
  { label: 'Shops & traders', icon: Store },
  { label: 'Small businesses', icon: Building2 },
  { label: 'Manufacturing companies', icon: Factory },
  { label: 'Paper & board industries', icon: FileSpreadsheet },
  { label: 'Textile companies', icon: Shirt },
  { label: 'Sales organizations', icon: TrendingUp },
  { label: 'Recruitment agencies', icon: Users },
  { label: 'Enterprises', icon: Shield },
  { label: 'Job seekers', icon: Search },
] as const;

const WHY_WORKEZZY = [
  {
    title: 'Intelligent technology',
    desc: 'Purpose-built AI and deterministic safeguards grounded in real operational workflows.',
    icon: Cpu,
  },
  {
    title: 'Independent product access',
    desc: 'Use CyberShield, AI Chiefs, or HireSmart separately without buying unrelated tools.',
    icon: Layers,
  },
  {
    title: 'Simple customer experience',
    desc: 'Designed for everyday individuals, shop owners, founders, and hiring teams.',
    icon: Sparkles,
  },
  {
    title: 'Flexible subscription options',
    desc: 'Select individual plans or Super Admin configured combination packages.',
    icon: SlidersHorizontal,
  },
  {
    title: 'Responsible automation',
    desc: 'Human approval gates for consequential business, financial, and security decisions.',
    icon: UserCheck,
  },
  {
    title: 'Practical business solutions',
    desc: 'Built for real Indian & global SMBs, regional languages, and daily execution.',
    icon: Zap,
  },
] as const;

const PARTNER_TYPES = [
  'Distributors',
  'Referral partners',
  'Mobile shops',
  'Computer service companies',
  'CCTV service companies',
  'Tally & ERP service partners',
  'Business consultants',
] as const;

const HOME_FAQS: FaqItem[] = [
  {
    q: 'Can I buy CyberShield, AI Chiefs, or HireSmart separately?',
    a: 'Yes. Each Workezzy division has its own independent registration, workspace, and subscription. You only pay for what you use.',
  },
  {
    q: 'Do you offer combination packages if I need more than one product?',
    a: 'Yes. Visit Workezzy Packages to compare active bundles across CyberShield, AI Chiefs, and HireSmart.',
  },
  {
    q: 'Is CyberShield available in regional Indian languages?',
    a: 'Yes. CyberShield supports English, Hindi, Tamil, Malayalam, Telugu, and Kannada with simple visual guidance.',
  },
  {
    q: 'How do AI Chiefs work alongside my team?',
    a: 'AI CEO and AI Chief Sales Officer track targets, pipeline follow-ups, and daily updates automatically while keeping human approval required for major decisions.',
  },
];

export const LandingPage: React.FC = () => {
  const homepageJsonLd = [
    {
      '@type': 'Organization',
      name: 'Workezzy',
      url: PREFERRED_ORIGIN,
      logo: `${PREFERRED_ORIGIN}/workezzy-logo.png`,
      description:
        'Indian technology company developing intelligent solutions across cybersecurity, AI business leadership, and recruitment.',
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
        description="Intelligent solutions for protecting your digital life, growing your business and finding the right talent."
        canonicalPath="/"
        jsonLd={homepageJsonLd}
      />

      {/* 4. Split-Screen Corporate Hero */}
      <section className="relative overflow-hidden bg-[#10162F] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-[#6246EA]/25 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E9E5FF]">
              INTELLIGENT TECHNOLOGY FOR A BETTER TOMORROW
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              Run. Grow. Protect.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Intelligent solutions for protecting your digital life, growing your business and finding the right talent.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#products"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6246EA] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#6246EA]/25 hover:bg-[#5237D6] transition"
              >
                Explore Products <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#about-workezzy"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-600 bg-white/5 px-6 py-3 text-sm font-bold text-white hover:bg-white/10 transition"
              >
                Discover Workezzy
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#161F42] shadow-2xl animate-wz-float">
                <img
                  src="/images/workezzy/hero-ecosystem.jpg"
                  alt="Workezzy connected technology ecosystem across CyberShield security, AI Chiefs intelligence, and HireSmart talent"
                  loading="eager"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Simple Product Navigation Cards (Zero descriptions / bullets / pricing) */}
      <section id="products" className="mx-auto max-w-6xl px-4 -mt-7 relative z-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COMPACT_PRODUCT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.id}
                to={card.to}
                className={`group flex items-center justify-between rounded-2xl border p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${card.cardClass}`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${card.iconClass}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900">{card.name}</h2>
                </div>
                <ArrowRight
                  className={`h-5 w-5 transition-transform duration-200 group-hover:translate-x-1 ${card.arrowClass}`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. About Workezzy */}
      <section id="about-workezzy" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              label="ABOUT WORKEZZY"
              theme="corporate"
              title="Technology that makes life and business simpler."
              subtitle="Workezzy is an Indian technology company developing intelligent solutions across cybersecurity, business leadership and recruitment."
            />
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6246EA]">Vision</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Make trusted enterprise-grade intelligence accessible to every household, shop, and growing business.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6246EA]">Mission</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Deliver practical software that protects digital finances, drives daily business accountability, and connects talent transparently.
                </p>
              </div>
            </div>
            <div className="mt-6">
              <BrandButton theme="corporate" variant="outline" to="/about">
                Know More About Us <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </BrandButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ImageContainer
              src="/images/workezzy/about-innovation.jpg"
              alt="Workezzy people, technology, and business innovation"
              className="aspect-[16/10]"
            />
          </div>
        </div>
      </section>

      {/* 7. CyberShield Product Showcase */}
      <section className="bg-gradient-to-br from-[#ECFDF5] via-white to-[#D1FAE5]/40 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <ProductBadge theme="cybershield">WORKEZZY CYBERSHIELD</ProductBadge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#064E3B] sm:text-4xl">
              Protect what matters.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">
              Intelligent digital safety solutions for your money, family, devices and business.
            </p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2 text-sm text-slate-700">
              {[
                'Scam awareness & suspicious message checking',
                'Financial fraud risk detection',
                'Mobile & computer security',
                'Business data backup & recovery',
                'AI-assisted security intelligence',
                'Regional language accessibility (6 languages)',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981] mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-500">
              Validated protection features are active by subscription tier; hardware-dependent and institutional integrations are clearly marked as planned or testing-stage.
            </p>
            <div className="mt-7">
              <BrandButton theme="cybershield" to="/cybershield">
                Discover CyberShield <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </BrandButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ImageContainer
              src="/images/workezzy/cybershield-showcase.jpg"
              alt="CyberShield smartphone and laptop security shield interface"
              className="aspect-[16/10] border-[#A7F3D0]"
            />
          </div>
        </div>
      </section>

      {/* 8. AI Chiefs Product Showcase (Alternating Layout) */}
      <section className="bg-gradient-to-br from-[#FAF5FF] via-white to-[#F3E8FF]/60 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <ImageContainer
              src="/images/workezzy/ai-chiefs-showcase.jpg"
              alt="AI Chiefs executive leadership dashboard, revenue target arc, and sales pipeline"
              className="aspect-[16/10] border-[#DDD6FE]"
            />
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <ProductBadge theme="aiChiefs">WORKEZZY AI CHIEFS</ProductBadge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#4C1D95] sm:text-4xl">
              Your intelligent business leadership team.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">
              AI-powered leadership tools designed to help business owners plan, manage and grow their organizations.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5">
                <p className="text-sm font-extrabold text-[#4C1D95]">AI CEO</p>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                  <li>• Business objectives &amp; revenue planning</li>
                  <li>• Team accountability &amp; department performance</li>
                  <li>• Daily pulse &amp; management reporting</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-[#FDE68A] bg-white p-5">
                <p className="text-sm font-extrabold text-[#92400E]">AI Chief Sales Officer</p>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                  <li>• Sales strategy &amp; employee target allocation</li>
                  <li>• Sales pipeline &amp; customer follow-ups</li>
                  <li>• Sales team monitoring &amp; corrective actions</li>
                </ul>
              </div>
            </div>

            <div className="mt-7">
              <BrandButton theme="aiChiefs" to="/ai-chiefs">
                Discover AI Chiefs <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </BrandButton>
            </div>
          </div>
        </div>
      </section>

      {/* 9. HireSmart Product Showcase */}
      <section className="bg-gradient-to-br from-[#EFF6FF] via-white to-[#DBEAFE]/50 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <ProductBadge theme="hiresmart">WORKEZZY HIRESMART</ProductBadge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E3A8A] sm:text-4xl">
              The intelligence behind every hire.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">
              Intelligent recruitment solutions designed to help hiring teams identify relevant talent and help candidates discover opportunities.
            </p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2 text-sm text-slate-700">
              {[
                'Job description intelligence',
                'Skill & competency matching',
                'Talent Search & shortlisting',
                'Intelligent CV screening',
                'External application screening',
                'Candidate opportunities & Job Assist',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2563EB] mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <BrandButton theme="hiresmart" to="/hiresmart">
                Discover HireSmart <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </BrandButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ImageContainer
              src="/images/workezzy/hiresmart-showcase.jpg"
              alt="HireSmart resume analysis, skill matching, and hiring workflow interface"
              className="aspect-[16/10] border-[#BFDBFE]"
            />
          </div>
        </div>
      </section>

      {/* 11. Who We Serve */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          label="WHO WE SERVE"
          theme="corporate"
          title="Built for individuals, shops, industries, and enterprises."
          align="center"
        />
        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
          {WHO_WE_SERVE.map((segment) => {
            const Icon = segment.icon;
            return (
              <div
                key={segment.label}
                className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs transition hover:border-[#6246EA]/40 hover:shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9E5FF] text-[#6246EA]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs sm:text-sm font-bold text-slate-800">{segment.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 12. Why Workezzy */}
      <section className="bg-white py-16 sm:py-20 border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="WHY WORKEZZY"
            theme="corporate"
            title="Designed for clarity, trust, and real-world results."
            align="center"
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_WORKEZZY.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9E5FF] text-[#6246EA]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. Combination Packages */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#D6CEFF] bg-gradient-to-r from-[#10162F] via-[#1B224B] to-[#312E81] p-8 sm:p-12 text-white shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#E9E5FF]">
                <Package className="h-3.5 w-3.5" aria-hidden="true" /> Workezzy Packages
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                More products. Better savings.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300">
                Select individual products or combine CyberShield, AI Chiefs, and HireSmart in flexible packages configured for your needs.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-[#10B981]/20 px-3 py-1 text-[#A7F3D0]">CyberShield</span>
                <span className="text-slate-400">+</span>
                <span className="rounded-full bg-[#8B5CF6]/25 px-3 py-1 text-[#E9E5FF]">AI Chiefs</span>
                <span className="text-slate-400">+</span>
                <span className="rounded-full bg-[#38BDF8]/20 px-3 py-1 text-[#BAE6FD]">HireSmart</span>
              </div>
            </div>
            <Link
              to="/packages"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#10162F] hover:bg-slate-100 transition shrink-0"
            >
              Explore Workezzy Packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 14. Partnership Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 lg:grid-cols-12 shadow-xs">
          <div className="lg:col-span-6">
            <ProductBadge theme="corporate">
              <Handshake className="h-3.5 w-3.5" aria-hidden="true" /> PARTNER PROGRAM
            </ProductBadge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Grow with Workezzy.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Authorized partner opportunities with transparent commission tracking and dedicated onboarding.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {PARTNER_TYPES.map((partner) => (
                <span
                  key={partner}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  {partner}
                </span>
              ))}
            </div>
            <div className="mt-7">
              <BrandButton theme="corporate" to="/partners">
                Become a Partner <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </BrandButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ImageContainer
              src="/images/workezzy/partners-growth.jpg"
              alt="Workezzy authorized partner network for shops, distributors, and ERP consultants"
              className="aspect-[16/10]"
            />
          </div>
        </div>
      </section>

      {/* 15. FAQ & Final CTA */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <SectionHeading
          label="FAQ"
          theme="corporate"
          title="Frequently asked questions"
          align="center"
        />
        <div className="mt-8">
          <FaqAccordion items={HOME_FAQS} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#6246EA] via-[#4C1D95] to-[#10162F] px-6 py-12 text-center text-white sm:px-12 sm:py-16 shadow-xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            A smarter way to live, work and grow.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-[#E9E5FF]">
            Start with the division you need today, or partner with Workezzy to bring intelligent tools to your network.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#products"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-[#10162F] hover:bg-slate-100 transition"
            >
              Explore Products
            </a>
            <Link
              to="/contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition"
            >
              Contact Us
            </Link>
            <Link
              to="/partners"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition"
            >
              Become a Partner
            </Link>
          </div>
        </div>

        {/* Discreet Job Seeker Links */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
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
