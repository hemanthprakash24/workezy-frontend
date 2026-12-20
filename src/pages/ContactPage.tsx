import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Globe, ShieldAlert, CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { MERCHANT_IDENTITY } from '../config/merchantConfig';
import api from '../api/client';
import { SeoHead, PREFERRED_ORIGIN } from '../components/SeoHead';

const CATEGORIES = [
  { value: 'course_access', label: 'Course Access' },
  { value: 'payment_issue', label: 'Payment Issue' },
  { value: 'refund_request', label: 'Refund Request' },
  { value: 'cancellation_request', label: 'Cancellation Request' },
  { value: 'duplicate_payment', label: 'Duplicate Payment' },
  { value: 'invoice_request', label: 'Invoice Request' },
  { value: 'recruitment_package', label: 'Recruitment Package' },
  { value: 'wallet_credits', label: 'Wallet Credits' },
  { value: 'job_assist', label: 'Job Assist' },
  { value: 'account_support', label: 'Account Support' },
  { value: 'privacy_request', label: 'Privacy Request' },
  { value: 'other_complaints', label: 'Other Complaints' },
];

export const ContactPage: React.FC<{ defaultGrievance?: boolean }> = ({ defaultGrievance = false }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    category: defaultGrievance ? 'other_complaints' : 'course_access',
    orderId: '',
    paymentId: '',
    subject: '',
    description: '',
    isGrievance: defaultGrievance,
    website: '', // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { data } = await api.post('/support/tickets', form);
      setSubmittedRef(data.referenceNumber);
      setForm({
        name: '',
        email: '',
        category: defaultGrievance ? 'other_complaints' : 'course_access',
        orderId: '',
        paymentId: '',
        subject: '',
        description: '',
        isGrievance: defaultGrievance,
        website: '',
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to submit support request. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  const pageTitle = defaultGrievance
    ? 'Grievance Redressal & Support | Workezzy'
    : 'Contact Workezzy — Support & Grievance Redressal';
  const pagePath = defaultGrievance ? '/grievance' : '/contact';

  return (
    <div className="min-h-[80vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <SeoHead
        title={pageTitle}
        description="Contact Workezzy support for HireSmart recruitment intelligence, Job Assist, Workezzy Academy access, billing, GST invoices, or grievance redressal."
        canonicalPath={pagePath}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: defaultGrievance ? 'Grievance Redressal' : 'Contact',
              item: `${PREFERRED_ORIGIN}${pagePath}`,
            },
          ],
        }}
      />
      <div className="mx-auto max-w-5xl grid gap-8 lg:grid-cols-5">
        {/* Left: Verified Business & Contact Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h1 className="text-xl font-bold text-slate-900">Contact &amp; Customer Support</h1>
            <p className="text-xs leading-relaxed text-slate-600">
              Reach out for Academy course access, billing, refund requests, invoice copies, recruitment tools, or
              privacy inquiries. No login or resume upload is required to contact support.
            </p>

            <div className="space-y-3 pt-2 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <Globe className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Trading &amp; Legal Identity</div>
                  <div>{MERCHANT_IDENTITY.tradingName}</div>
                  <div className="text-slate-500">
                    Legal Entity: {MERCHANT_IDENTITY.legalBusinessName || 'Pending Founder KYC Verification'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Registered Business Address</div>
                  <div className="text-slate-600">
                    {MERCHANT_IDENTITY.registeredAddress || 'Pending Founder KYC Verification'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Customer Support Email</div>
                  <div className="text-slate-600">
                    {MERCHANT_IDENTITY.supportEmail ? (
                      <a href={`mailto:${MERCHANT_IDENTITY.supportEmail}`} className="text-indigo-600 hover:underline">
                        {MERCHANT_IDENTITY.supportEmail}
                      </a>
                    ) : (
                      'Pending Founder Verification (use support form on this page)'
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Customer Support Telephone</div>
                  <div className="text-slate-600">
                    {MERCHANT_IDENTITY.supportPhone || 'Pending Founder Verification'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Support Operating Hours</div>
                  <div className="text-slate-600">{MERCHANT_IDENTITY.supportHours}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Grievance Escalation</div>
                  <div className="text-slate-600">
                    {MERCHANT_IDENTITY.grievanceContact || 'Pending Founder Verification — '}
                    <Link to="/grievance-redressal" className="text-indigo-600 hover:underline font-medium">
                      View Grievance Redressal
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <strong>Security Reminder:</strong> Never share card numbers, CVV, UPI PINs, OTPs, or banking passwords in
            support messages. Only provide your Workezzy Order ID or Razorpay Payment ID.
          </div>
        </div>

        {/* Right: Support Form */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Submit a Support or Refund Request</h2>
          <p className="mt-1 text-xs text-slate-500">
            You will receive a unique Support Reference Number immediately upon submission.
          </p>

          {submittedRef && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-semibold">Support Request Submitted</p>
                <p className="mt-1 text-xs">
                  Reference Number: <strong className="font-mono">{submittedRef}</strong>. Please keep this reference
                  number for tracking. Target acknowledgment: within 2 business days.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Honeypot hidden field */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@domain.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Support Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Order ID (optional)</label>
                <input
                  type="text"
                  value={form.orderId}
                  onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                  placeholder="e.g. order_..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment ID (optional)</label>
                <input
                  type="text"
                  value={form.paymentId}
                  onChange={(e) => setForm({ ...form, paymentId: e.target.value })}
                  placeholder="e.g. pay_..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isGrievance}
                    onChange={(e) => setForm({ ...form, isGrievance: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Escalate as formal Grievance
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief summary of your request"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your issue or request clearly (do not include card numbers, CVV, or UPI PINs)."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Support Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
