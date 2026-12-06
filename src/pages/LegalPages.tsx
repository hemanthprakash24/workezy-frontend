import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, FileText, CreditCard, AlertTriangle } from 'lucide-react';

const LegalShell: React.FC<{
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, icon, children }) => (
  <div className="min-h-[80vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-6 flex items-start gap-4 border-b border-slate-100 pb-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          {icon}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          <strong>Pre-Launch Legal Review Notice:</strong> This policy template reflects Workezzy&apos;s implemented technical data flows and requires formal review and sign-off by legal counsel prior to public commercial launch at workezzy.co.in.
        </span>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-slate-700">{children}</div>

      <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500">
        <Link to="/privacy" className="hover:text-indigo-600 font-medium">Privacy Policy</Link>
        <Link to="/terms" className="hover:text-indigo-600 font-medium">Terms &amp; Conditions</Link>
        <Link to="/refund-policy" className="hover:text-indigo-600 font-medium">Refund &amp; Cancellation Policy</Link>
        <Link to="/" className="ml-auto text-indigo-600 hover:underline font-medium">Back to Home</Link>
      </div>
    </div>
  </div>
);

export const PrivacyPolicyPage: React.FC = () => (
  <LegalShell
    title="Privacy Policy"
    subtitle="Personal data handling, CV storage, AI extraction, and data deletion rights."
    icon={<Shield className="h-5 w-5" />}
  >
    <section>
      <h2 className="text-base font-bold text-slate-900">1. Data Collected</h2>
      <p className="mt-1">
        Workezzy collects account registration details (name, email, phone), uploaded resumes/CVs (PDF, DOCX, or scanned images), structured career/project/skill profiles, job applications, and agency/billing records necessary to operate recruitment workflows.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">2. Candidate Privacy &amp; Controlled Reveal</h2>
      <p className="mt-1">
        Unrevealed candidate match results mask direct contact details (name, email, phone, and resume URL) until an authorized agency performs a paid or quota-backed reveal or the candidate applies directly (including via Job Assist). Resumes are stored privately in Backblaze B2 and accessed strictly via short-lived (180-second) authenticated presigned URLs.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">3. Automated &amp; AI Document Processing</h2>
      <p className="mt-1">
        Uploaded CVs and job descriptions may be processed by Workezzy&apos;s deterministic parser or configured AI providers solely for structured skill and project extraction. Applicable vendor Data Processing Agreements (DPAs) must be executed before enabling external cloud AI providers for live customer data.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">4. Data Retention, Access &amp; Deletion</h2>
      <p className="mt-1">
        Candidates can inspect, edit, or permanently delete their account and stored resume directly from the Candidate Portal. Account deletion removes stored resume files from object storage and clears personal profile records, subject to statutory financial/tax invoice retention requirements.
      </p>
    </section>
  </LegalShell>
);

export const TermsPage: React.FC = () => (
  <LegalShell
    title="Terms & Conditions"
    subtitle="Platform usage terms for Candidates, Recruiters, and Recruitment Agencies."
    icon={<FileText className="h-5 w-5" />}
  >
    <section>
      <h2 className="text-base font-bold text-slate-900">1. Acceptable Use &amp; Multi-Tenant Isolation</h2>
      <p className="mt-1">
        Users must provide accurate registration details and only upload documents they are authorized to share. Automated scraping, credential sharing, malware uploads, prompt-injection attempts, or unauthorized access to other agencies&apos; or candidates&apos; data are strictly prohibited and result in immediate account suspension.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">2. Commercial Services &amp; GST</h2>
      <p className="mt-1">
        Agency Requirement Slots, Profile Reveal Packages, Wallet Recharges, and Candidate Job Assist subscriptions are billed in INR with applicable 18% GST through Razorpay. Server-calculated pricing displayed at checkout governs every transaction.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">3. Account Termination</h2>
      <p className="mt-1">
        You may terminate your account at any time. Workezzy reserves the right to suspend accounts involved in fraud, abuse, or security violations.
      </p>
    </section>
  </LegalShell>
);

export const RefundPolicyPage: React.FC = () => (
  <LegalShell
    title="Refund & Cancellation Policy"
    subtitle="Billing, Razorpay payment verification, wallet credits, and refund terms."
    icon={<CreditCard className="h-5 w-5" />}
  >
    <section>
      <h2 className="text-base font-bold text-slate-900">1. Digital Entitlements &amp; Wallet Credits</h2>
      <p className="mt-1">
        Payments for Requirement Slots, Profile Reveal Packages, Candidate Job Assist, and Agency Wallet Recharges are fulfilled automatically upon cryptographic Razorpay payment verification. Wallet credits remain valid for 60 days on a FIFO basis.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">2. Failed, Duplicate, or Pending Payments</h2>
      <p className="mt-1">
        If funds are debited by your bank/UPI provider for a failed or interrupted checkout and not automatically reconciled within 24 hours, contact support with your invoice or Razorpay order ID. Verified duplicate charges or unfulfilled captures are eligible for full refund to the original payment method.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">3. Cancellation Requests</h2>
      <p className="mt-1">
        Consumed profile reveals and active requirement slots are non-refundable once utilized. Unutilized packages may be reviewed for exception refunds within 7 days of purchase subject to counsel-approved commercial terms.
      </p>
    </section>
  </LegalShell>
);
