import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, GraduationCap, ShieldCheck, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { MERCHANT_IDENTITY } from '../config/merchantConfig';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-[80vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <SeoHead
        title="About Workezzy — Hiring Intelligence OS & Career Development Platform"
        description="Learn how Workezzy combines HireSmart Hiring Intelligence OS, our Result as a Service (RaaS) delivery model, Job Assist, and Workezzy Academy to connect verified project skills with hiring teams."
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
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" /> About Workezzy
          </div>
          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            Career Development &amp; Recruitment Technology Platform
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {MERCHANT_IDENTITY.tradingName}
            {MERCHANT_IDENTITY.legalBusinessName ? ` (${MERCHANT_IDENTITY.legalBusinessName})` : ''} is an Indian career
            development and recruitment technology platform built to help job seekers present verified project evidence
            and help recruitment teams evaluate candidates transparently.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Briefcase className="h-5 w-5 text-emerald-600" /> Recruitment &amp; Candidate Technology
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>• Candidate resume intelligence &amp; structured project-skill mapping</li>
                <li>• Free candidate registration, job discovery, and direct applications</li>
                <li>• Optional Job Assist service for automated eligible job applications</li>
                <li>• Recruiter software tools, AI-assisted job description analysis, and candidate matching</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <GraduationCap className="h-5 w-5 text-indigo-600" /> Workezzy Academy
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>• Self-paced online career development courses for freshers and experienced professionals</li>
                <li>• Practical recruitment professional education (HR Recruitment Fundamentals)</li>
                <li>• Structured lessons, practical exercises, assessments, and digital completion certificates</li>
                <li>• Public certificate verification via unique certificate IDs</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="space-y-1">
                <p className="font-semibold">Important Transparency Disclosures</p>
                <p>
                  Workezzy does <strong>not</strong> guarantee employment, interview shortlisting, salary increases, or
                  placement outcomes through any recruitment service, Job Assist plan, or Academy course.
                </p>
                <p>
                  Workezzy Academy provides practical, self-paced career skills education and issues Workezzy digital
                  course completion certificates. Workezzy is not an accredited university, government-recognized
                  educational institution, or statutory certification body.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
            <Link
              to="/academy"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              Explore Workezzy Academy <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              View Pricing &amp; Taxes
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline ml-auto"
            >
              <ShieldCheck className="h-4 w-4" /> Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
