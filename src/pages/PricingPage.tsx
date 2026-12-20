import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Briefcase, Info, ArrowRight } from 'lucide-react';
import { APPROVED_PRICING } from '../config/merchantConfig';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';

const calcTotal = (base: number, gstRate: number) => {
  const gst = Math.round(base * (gstRate / 100) * 100) / 100;
  return { gst, total: Math.round((base + gst) * 100) / 100 };
};

export const PricingPage: React.FC = () => {
  const gstRate = APPROVED_PRICING.gstRatePercent;

  return (
    <div className="min-h-[80vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <SeoHead
        title="Workezzy Pricing — Transparent INR Plans for HireSmart, Job Assist & Academy"
        description="Compare transparent Indian Rupee (INR) pricing for Workezzy Talent Search reveals, Smart Screening RaaS packages, Job Assist, and Workezzy Academy courses plus 18% GST."
        canonicalPath="/pricing"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Pricing', item: `${PREFERRED_ORIGIN}/pricing` },
          ],
        }}
      />
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">Transparent Pricing &amp; Taxes</h1>
          <p className="mt-2 text-sm text-slate-600">
            All prices are listed in Indian Rupees (INR) for domestic Indian customers. Base prices are tax-exclusive;
            applicable {gstRate}% GST is calculated and shown clearly before checkout.
          </p>
        </div>

        {/* Academy Pricing */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Workezzy Academy — Career Development Courses</h2>
            </div>
            <Link to="/academy" className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1">
              Browse Catalogue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5 pr-4">Duration</th>
                  <th className="py-2.5 pr-4">Base Price</th>
                  <th className="py-2.5 pr-4">GST ({gstRate}%)</th>
                  <th className="py-2.5">Final Payable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {APPROVED_PRICING.academyCourses.map((c) => {
                  const { gst, total } = calcTotal(c.basePrice, gstRate);
                  return (
                    <tr key={c.slug}>
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        <Link to={`/academy/${c.slug}`} className="hover:text-indigo-600">
                          {c.title}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{c.duration}</td>
                      <td className="py-3 pr-4 text-slate-700">₹{c.basePrice}</td>
                      <td className="py-3 pr-4 text-slate-600">₹{gst.toFixed(2)}</td>
                      <td className="py-3 font-semibold text-slate-900">₹{total.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Access validity: 365 days from purchase. Digital delivery in My Learning upon verified payment.
          </p>
        </div>

        {/* Recruitment Pricing */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <Briefcase className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Recruitment Platform &amp; Candidate Services</h2>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Service</th>
                  <th className="py-2.5 pr-4">Validity / Unit</th>
                  <th className="py-2.5 pr-4">Base Price</th>
                  <th className="py-2.5 pr-4">GST ({gstRate}%)</th>
                  <th className="py-2.5">Final Payable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 pr-4 font-medium text-slate-900">Candidate Registration &amp; Job Applications</td>
                  <td className="py-3 pr-4 text-slate-600">Standard Account</td>
                  <td className="py-3 pr-4 text-emerald-700 font-semibold">Free</td>
                  <td className="py-3 pr-4 text-slate-500">—</td>
                  <td className="py-3 font-semibold text-emerald-700">₹0</td>
                </tr>
                {APPROVED_PRICING.recruitment.map((item) => {
                  const { gst, total } = calcTotal(item.basePrice, gstRate);
                  return (
                    <tr key={item.name}>
                      <td className="py-3 pr-4 font-medium text-slate-900">{item.name}</td>
                      <td className="py-3 pr-4 text-slate-600">{item.unit}</td>
                      <td className="py-3 pr-4 text-slate-700">₹{item.basePrice}</td>
                      <td className="py-3 pr-4 text-slate-600">₹{gst.toFixed(2)}</td>
                      <td className="py-3 font-semibold text-slate-900">₹{total.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-xs text-indigo-900">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
          <div>
            No hidden fees or automatic renewals apply. Please review our{' '}
            <Link to="/refund-policy" className="font-semibold underline">Refund Policy</Link>,{' '}
            <Link to="/cancellation-policy" className="font-semibold underline">Cancellation Policy</Link>, and{' '}
            <Link to="/shipping-and-delivery-policy" className="font-semibold underline">Digital Delivery Policy</Link>{' '}
            before purchase. Applicable GST rates and invoice requirements remain subject to final tax-professional confirmation.
          </div>
        </div>
      </div>
    </div>
  );
};
