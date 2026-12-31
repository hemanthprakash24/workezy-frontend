import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Briefcase, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import { MERCHANT_IDENTITY } from '../config/merchantConfig';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';
import { BrandButton, ImageContainer, ProductBadge } from '../components/ui/DesignSystem';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="About Workezzy — Cybersecurity, AI Leadership & Hiring Intelligence"
        description="Workezzy is an Indian technology company developing intelligent solutions across Cyber THaD digital safety, AI Boardroom business leadership, and HireSmart recruitment."
        canonicalPath="/about"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'About', item: `${PREFERRED_ORIGIN}/about` },
          ],
        }}
      />

      {/* Corporate Header */}
      <section className="bg-[#10162F] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProductBadge theme="corporate">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> ABOUT WORKEZZY
            </ProductBadge>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
              Technology that makes life and business simpler.
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
              {MERCHANT_IDENTITY.tradingName}
              {MERCHANT_IDENTITY.legalBusinessName ? ` (${MERCHANT_IDENTITY.legalBusinessName})` : ''} is an Indian
              technology company building practical, trustworthy software across three independent divisions:
              Cyber THaD, AI Boardroom, and HireSmart.
            </p>
          </div>
          <div className="lg:col-span-6">
            <ImageContainer
              src="/images/workezzy/about-innovation.jpg"
              alt="Workezzy corporate technology innovation across people and businesses"
              eager
              className="aspect-[16/10] border-white/15"
            />
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section id="vision" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#D6CEFF] bg-white p-8 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6246EA]">Our Vision</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Enterprise intelligence for everyone.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              To make reliable digital security, AI-assisted business leadership, and transparent hiring accessible to
              individuals, families, local shops, MSMEs, and growing enterprises across India and beyond.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6246EA]">Our Mission</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Practical automation with human accountability.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Every Workezzy product is built to solve real daily problems — protecting hard-earned money from online
              scams, keeping business teams aligned on targets, and matching candidates to roles using verified evidence.
            </p>
          </div>
        </div>

        {/* Three Divisions + Academy */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <Link to="/cybershield" className="group rounded-2xl border border-[#A7F3D0] bg-white p-6 transition hover:border-[#10B981] hover:shadow-sm">
            <div className="flex items-center justify-between text-base font-bold text-[#064E3B]">
              <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-[#10B981]" /> Cyber THaD</span>
              <ArrowRight className="h-4 w-4 text-[#10B981] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Digital safety for individuals, families, shops, and businesses — scam checks, suspicious link assessment,
              and guidance in six languages. Commercial checkout is closed.
            </p>
          </Link>

          <Link to="/ai-chiefs" className="group rounded-2xl border border-[#DDD6FE] bg-white p-6 transition hover:border-[#8B5CF6] hover:shadow-sm">
            <div className="flex items-center justify-between text-base font-bold text-[#4C1D95]">
              <span className="flex items-center gap-2"><Bot className="h-5 w-5 text-[#8B5CF6]" /> AI Boardroom</span>
              <ArrowRight className="h-4 w-4 text-[#8B5CF6] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm text-slate-600">
              AI CEO and AI Chief Sales Officer to decompose revenue goals, track daily team updates, monitor sales
              follow-ups, and escalate risks with owner approval gates.
            </p>
          </Link>

          <Link to="/hiresmart" className="group rounded-2xl border border-[#BFDBFE] bg-white p-6 transition hover:border-[#2563EB] hover:shadow-sm">
            <div className="flex items-center justify-between text-base font-bold text-[#1E3A8A]">
              <span className="flex items-center gap-2"><Briefcase className="h-5 w-5 text-[#2563EB]" /> HireSmart</span>
              <ArrowRight className="h-4 w-4 text-[#2563EB] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Result-as-a-Service recruitment intelligence, source-grounded JD analysis, project-evidence CV matching,
              and direct candidate opportunities.
            </p>
          </Link>

          <Link to="/academy" className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#6246EA] hover:shadow-sm">
            <div className="flex items-center justify-between text-base font-bold text-slate-900">
              <span className="flex items-center gap-2"><GraduationCap className="h-5 w-5 text-[#6246EA]" /> Workezzy Academy</span>
              <ArrowRight className="h-4 w-4 text-[#6246EA] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Self-paced career development courses, practical assessments, and publicly verifiable digital completion
              certificates.
            </p>
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Official website &amp; company verification</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Workezzy (spelled with two z&apos;s) operates at{' '}
            <a href="https://www.workezzy.co.in" className="font-semibold text-[#6246EA] underline underline-offset-2">
              https://www.workezzy.co.in
            </a>{' '}
            and is distinct from similarly spelled third-party companies or apps. Public job listings do not represent a
            company headquarters. Use the{' '}
            <Link to="/contact" className="font-semibold text-[#6246EA] underline underline-offset-2">
              official contact page
            </Link>{' '}
            to confirm company information or request support.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <BrandButton theme="corporate" to="/packages">
            Explore Packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </BrandButton>
          <BrandButton theme="corporate" variant="outline" to="/downloads">
            Downloads &amp; Web Apps
          </BrandButton>
          <BrandButton theme="corporate" variant="outline" to="/faq">
            Read FAQ
          </BrandButton>
          <BrandButton theme="corporate" variant="outline" to="/partners">
            Partner Program
          </BrandButton>
          <BrandButton theme="corporate" variant="outline" to="/contact">
            Contact Us
          </BrandButton>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
