import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, FileText, CreditCard, AlertTriangle, PackageCheck, XCircle, Scale } from 'lucide-react';
import {
  MERCHANT_IDENTITY,
  POLICY_VERSION,
  POLICY_EFFECTIVE_DATE,
  POLICY_APPROVAL_STATUS,
} from '../config/merchantConfig';

const LegalShell: React.FC<{
  title: string;
  subtitle: string;
  applicableProducts?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, applicableProducts = 'All Workezzy Recruitment & Academy Services', icon, children }) => (
  <div className="min-h-[80vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="mb-6 flex items-start gap-4 border-b border-slate-100 pb-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          {icon}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>Version: <strong className="text-slate-700">{POLICY_VERSION}</strong></span>
            <span>Effective / Last Updated: <strong className="text-slate-700">{POLICY_EFFECTIVE_DATE}</strong></span>
            <span>Scope: <strong className="text-slate-700">{applicableProducts}</strong></span>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          <strong>Status: {POLICY_APPROVAL_STATUS}.</strong> This policy reflects Workezzy&apos;s implemented technical
          data flows and proposed commercial rules and requires formal founder and legal counsel sign-off prior to
          public commercial launch at {MERCHANT_IDENTITY.websiteUrl}.
        </span>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-slate-700">{children}</div>

      <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500">
        <Link to="/privacy-policy" className="hover:text-indigo-600 font-medium">Privacy Policy</Link>
        <Link to="/terms-and-conditions" className="hover:text-indigo-600 font-medium">Terms &amp; Conditions</Link>
        <Link to="/refund-policy" className="hover:text-indigo-600 font-medium">Refund Policy</Link>
        <Link to="/cancellation-policy" className="hover:text-indigo-600 font-medium">Cancellation Policy</Link>
        <Link to="/shipping-and-delivery-policy" className="hover:text-indigo-600 font-medium">Digital Delivery</Link>
        <Link to="/grievance-redressal" className="hover:text-indigo-600 font-medium">Grievance Redressal</Link>
        <Link to="/" className="ml-auto text-indigo-600 hover:underline font-medium">Back to Home</Link>
      </div>
    </div>
  </div>
);

export const PrivacyPolicyPage: React.FC = () => (
  <LegalShell
    title="Privacy Policy"
    subtitle="Personal data handling, CV storage, AI extraction, Razorpay payment processing, and data rights."
    icon={<Shield className="h-5 w-5" />}
  >
    <section>
      <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
      <p className="mt-1">
        Workezzy collects information directly provided during registration and platform use, including candidate
        registration details (name, email, phone, location preferences, notice period, compensation preferences),
        uploaded resumes/CVs (PDF, DOCX, or scanned images), employment and project history, education, skills,
        recruiter/agency account and client/job-description records, Workezzy Academy enrollments, lesson progress,
        assessment results, completion certificates, Razorpay order/payment/invoice references (never raw card numbers,
        CVV, or UPI PINs), support communications, session tokens/cookies, and device/security audit logs.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">2. Purpose of Collection &amp; Candidate Visibility Controls</h2>
      <p className="mt-1">
        Data is used strictly to deliver recruitment matching, candidate job applications, optional Job Assist,
        Workezzy Academy courses, billing/invoicing, fraud prevention, and customer support. Unrevealed candidate match
        results mask direct contact details (name, email, phone, and CV link) until an authorized agency performs a
        quota-backed reveal or the candidate applies directly. Public Academy certificate verification displays only the
        learner&apos;s course completion details and certificate ID, without exposing private contact details or resumes.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">3. AI-Assisted Processing &amp; External Service Providers</h2>
      <p className="mt-1">
        Uploaded resumes and job descriptions may be parsed deterministically or via configured AI providers (such as
        Groq, Google Gemini, or self-hosted Ollama) to extract structured skills and project evidence. External AI
        provider data-retention and training terms depend on the active provider account configuration and applicable
        Data Processing Agreements (DPAs), which must be verified before processing live customer data.
      </p>
      <p className="mt-2">
        Workezzy also relies on authorized infrastructure providers: Razorpay (payment processing), Backblaze B2 (private
        encrypted CV object storage accessed via 180-second presigned URLs), MongoDB Atlas (database persistence),
        Upstash Redis (rate limiting and queue coordination), Vercel/Render (application hosting), and configured email
        providers (Resend, SendGrid, or SMTP) for transactional and support notifications.
      </p>
    </section>
    <section>
      <h2 className="text-base font-bold text-slate-900">4. Data Retention, Correction, Deletion &amp; Applicable Law</h2>
      <p className="mt-1">
        Candidates can inspect, correct, or delete their account and stored resume from the Candidate Portal or by
        submitting a privacy request via <Link to="/contact" className="text-indigo-600 underline">Contact Us</Link>.
        Account deletion removes stored resume files from object storage and clears personal profile records, except
        where retention is required for statutory tax/invoice compliance or active dispute resolution. Processing is
        aligned with applicable Indian data protection requirements, including the Digital Personal Data Protection Act,
        2023 (subject to notified commencement rules and ongoing legal counsel verification).
      </p>
    </section>
  </LegalShell>
);

export const TermsPage: React.FC = () => (
  <LegalShell
    title="Terms & Conditions"
    subtitle="Comprehensive terms governing Candidates, Recruiters, Recruitment Agencies, and Workezzy Academy Learners."
    icon={<FileText className="h-5 w-5" />}
  >
    <div className="grid gap-4 sm:grid-cols-2">
      <section><h2 className="font-bold text-slate-900">1. Legal Business Identity</h2><p className="mt-1">Workezzy ({MERCHANT_IDENTITY.legalBusinessName || 'Legal Entity Pending Founder Verification'}) operates {MERCHANT_IDENTITY.websiteUrl} as a technology platform for recruitment, AI business management and cybersecurity.</p></section>
      <section><h2 className="font-bold text-slate-900">2. Acceptance of Terms</h2><p className="mt-1">By accessing Workezzy, creating an account, or completing a purchase, you agree to these Terms and our referenced policies.</p></section>
      <section><h2 className="font-bold text-slate-900">3. Account Eligibility</h2><p className="mt-1">Users must be legally competent to contract under Indian law and provide accurate, truthful registration information.</p></section>
      <section><h2 className="font-bold text-slate-900">4. Candidate Responsibilities</h2><p className="mt-1">Candidates must provide truthful resume, experience, and skill details. Free candidate registration and manual job applications carry no fee.</p></section>
      <section><h2 className="font-bold text-slate-900">5. Recruiter Responsibilities</h2><p className="mt-1">Recruiters and agencies must post genuine vacancies, respect candidate consent/privacy, and use revealed profiles solely for lawful recruitment.</p></section>
      <section><h2 className="font-bold text-slate-900">6. Academy Learner Responsibilities</h2><p className="mt-1">Learners must complete assessments honestly and use course materials solely for personal, non-commercial educational development.</p></section>
      <section><h2 className="font-bold text-slate-900">7. Account Security</h2><p className="mt-1">You are responsible for safeguarding your login credentials and notifying support immediately of unauthorized access.</p></section>
      <section><h2 className="font-bold text-slate-900">8. Description of Services</h2><p className="mt-1">Workezzy clearly separates: (a) free candidate registration &amp; applications, (b) optional paid Job Assist (₹200/6 months), (c) paid Workezzy Academy courses (₹99–₹299), and (d) paid recruiter software services.</p></section>
      <section><h2 className="font-bold text-slate-900">9. Pricing &amp; Applicable Taxes</h2><p className="mt-1">All prices are quoted in INR and exclude applicable 18% GST unless stated otherwise. Final payable amounts are displayed before payment.</p></section>
      <section><h2 className="font-bold text-slate-900">10. Payment Authorization</h2><p className="mt-1">Payments are processed domestically via Razorpay. Workezzy never stores card numbers, CVV, or UPI PINs.</p></section>
      <section><h2 className="font-bold text-slate-900">11. Digital Service Delivery</h2><p className="mt-1">All products are delivered digitally upon verified payment; no physical shipping applies.</p></section>
      <section><h2 className="font-bold text-slate-900">12. Course Access Validity</h2><p className="mt-1">Purchased Academy courses remain accessible in My Learning for the configured validity period (default 365 days).</p></section>
      <section><h2 className="font-bold text-slate-900">13. Course Intellectual Property</h2><p className="mt-1">All Academy lessons, exercises, assessments, and templates remain Workezzy&apos;s intellectual property and may not be resold or redistributed.</p></section>
      <section><h2 className="font-bold text-slate-900">14. Course Completion Certificates</h2><p className="mt-1">Digital completion certificates are issued upon completing all required lessons and passing the course assessment. They are not accredited university degrees.</p></section>
      <section><h2 className="font-bold text-slate-900">15. Requirement Slots</h2><p className="mt-1">Agency requirement slots (₹2,500 + GST) are valid for 30 days once activated, with optional configured extensions.</p></section>
      <section><h2 className="font-bold text-slate-900">16. CV Reveal Packages</h2><p className="mt-1">Profile reveal packages (30 or 50 profiles) grant reveal entitlements tied to the designated job requirement.</p></section>
      <section><h2 className="font-bold text-slate-900">17. Wallet Credits &amp; Expiry</h2><p className="mt-1">Agency platform wallet credits are closed-loop service credits valid for 60 days on a FIFO basis, with no cash withdrawal or peer transfer.</p></section>
      <section><h2 className="font-bold text-slate-900">18. Job Assist Validity</h2><p className="mt-1">Optional Job Assist (₹200 + GST) remains active for 6 months from activation and does not guarantee interviews or job offers.</p></section>
      <section><h2 className="font-bold text-slate-900">19. Cancellation &amp; Refunds</h2><p className="mt-1">Subject to our <Link to="/refund-policy" className="text-indigo-600 underline">Refund Policy</Link> and <Link to="/cancellation-policy" className="text-indigo-600 underline">Cancellation Policy</Link>, without limiting mandatory consumer rights.</p></section>
      <section><h2 className="font-bold text-slate-900">20. Acceptable Use</h2><p className="mt-1">Scraping, credential sharing, malware uploads, prompt injection, and multi-tenant isolation circumvention are strictly prohibited.</p></section>
      <section><h2 className="font-bold text-slate-900">21. Fraud &amp; Misuse</h2><p className="mt-1">Fraudulent chargebacks, payment tampering, or fake job postings result in immediate suspension and audit logging.</p></section>
      <section><h2 className="font-bold text-slate-900">22. Candidate Data Protection</h2><p className="mt-1">Candidate contact details remain masked until authorized reveal or direct candidate application.</p></section>
      <section><h2 className="font-bold text-slate-900">23. Recruiter Data Confidentiality</h2><p className="mt-1">Agency client records, JDs, and hiring pipelines are strictly isolated per agency tenant.</p></section>
      <section><h2 className="font-bold text-slate-900">24. AI-Generated Information Limitations</h2><p className="mt-1">AI-extracted skills and match scores are decision-support aids; users must verify critical hiring or career facts independently.</p></section>
      <section><h2 className="font-bold text-slate-900">25. Service Interruptions</h2><p className="mt-1">Scheduled maintenance or third-party outages may temporarily interrupt access; paid service defects remain eligible for support/refund review.</p></section>
      <section><h2 className="font-bold text-slate-900">26. Account Suspension</h2><p className="mt-1">Workezzy may suspend accounts violating these Terms while preserving statutory data/refund rights.</p></section>
      <section><h2 className="font-bold text-slate-900">27. Complaint Resolution</h2><p className="mt-1">Complaints and disputes may be submitted via <Link to="/contact" className="text-indigo-600 underline">Contact Us</Link> or <Link to="/grievance-redressal" className="text-indigo-600 underline">Grievance Redressal</Link>.</p></section>
      <section><h2 className="font-bold text-slate-900">28. Applicable Law &amp; Dispute Resolution</h2><p className="mt-1">Governed by the laws of India, without waiving mandatory consumer forum rights under the Consumer Protection Act, 2019.</p></section>
      <section><h2 className="font-bold text-slate-900">29. Policy Updates</h2><p className="mt-1">Updated policies apply prospectively with version and effective date tracking; existing purchases remain governed by the policy version accepted at checkout.</p></section>
      <section><h2 className="font-bold text-slate-900">30. Business Contact Information</h2><p className="mt-1">See <Link to="/contact" className="text-indigo-600 underline">Contact Us</Link> for verified business identity, support hours, and grievance escalation details.</p></section>
    </div>
  </LegalShell>
);

export const RefundPolicyPage: React.FC = () => (
  <LegalShell
    title="Refund Policy"
    subtitle="Transparent, fair refund rules for Workezzy Academy, Job Assist, and Recruitment Services."
    icon={<CreditCard className="h-5 w-5" />}
  >
    <section><h2 className="font-bold text-slate-900">A. Academy Course Refunds</h2><p className="mt-1">Proposed eligibility: refund requests may be submitted within 7 calendar days of purchase if less than 20% of the course has been completed and no completion certificate has been issued. Complimentary courses are not eligible for monetary refunds. Progress restrictions never waive refunds for defective, materially misrepresented, or undelivered services.</p></section>
    <section><h2 className="font-bold text-slate-900">B. Course Access &amp; Technical Failure</h2><p className="mt-1">Full refunds or immediate remediation are provided where payment is captured but enrollment is not delivered, a purchased course remains inaccessible due to a Workezzy defect, content is materially unavailable, or Workezzy discontinues a purchased service prior to fulfillment.</p></section>
    <section><h2 className="font-bold text-slate-900">C. Duplicate Payments</h2><p className="mt-1">Verified duplicate captured payments are refunded in full to the original payment source without issuing duplicate enrollments or entitlements.</p></section>
    <section><h2 className="font-bold text-slate-900">D. Incorrect Payment Amount</h2><p className="mt-1">Where a customer is charged an amount exceeding the server-verified order total, the verified excess amount is refunded after reconciliation.</p></section>
    <section><h2 className="font-bold text-slate-900">E. Agency Requirement Slots</h2><p className="mt-1">Unused, unactivated requirement slots or slots affected by failed activation, duplicate slot consumption, or platform service failure are eligible for refund review. Activated slots utilized for live recruitment are non-refundable except for verified system defects.</p></section>
    <section><h2 className="font-bold text-slate-900">F. CV Reveal Packages</h2><p className="mt-1">Entirely unused profile reveal packages are eligible for refund review. Partially consumed packages are non-refundable for already-revealed profiles while preserving remedies for system errors or unauthorized charges.</p></section>
    <section><h2 className="font-bold text-slate-900">G. Agency Wallet Credits</h2><p className="mt-1">Workezzy wallet credits are closed-loop platform service credits valid for 60 days (FIFO). Promotional/complimentary credits and consumed or expired credits are non-refundable. Eligible refunds for unused purchased credits are processed strictly to the original payment source; cash withdrawals and transfers are not supported.</p></section>
    <section><h2 className="font-bold text-slate-900">H. Candidate Job Assist</h2><p className="mt-1">Proposed eligibility: refund requests submitted within 7 calendar days of purchase where no paid Job Assist auto-apply benefit has been used. Job Assist (₹200 / 6 months) does not guarantee employment; not receiving a job offer alone does not constitute non-delivery, though genuine service defects remain covered.</p></section>
    <section><h2 className="font-bold text-slate-900">I. Refund Request Procedure</h2><p className="mt-1">Submit requests via <Link to="/contact" className="text-indigo-600 underline">Contact Us</Link> or your account&apos;s refund request workflow with your name, registered email, Order ID, Payment ID, purchase date, product/service, and reason. Never send card numbers, CVV, or UPI PINs.</p></section>
    <section><h2 className="font-bold text-slate-900">J. Refund Timelines</h2><p className="mt-1">Subject to operational verification: Workezzy targets acknowledging requests within 2 business days, reviewing ordinary requests within 5 business days, and initiating approved refunds within 3–5 business days. Razorpay/issuing bank credit typically reflects within an additional 5–7 business days (total gateway/bank timelines are outside Workezzy&apos;s direct control).</p></section>
    <section><h2 className="font-bold text-slate-900">K. Refund Method</h2><p className="mt-1">All approved refunds are processed exclusively via Razorpay back to the original payment source (UPI, card, or net banking) with a refund reference ID provided to the customer.</p></section>
    <section><h2 className="font-bold text-slate-900">L. Failed &amp; Pending Payments</h2><p className="mt-1">Pending payments are not treated as successful purchases. Failed debits are ordinarily auto-reversed by your bank or UPI provider. Please verify payment status in your account history before retrying or contact support with your Order ID.</p></section>
  </LegalShell>
);

export const CancellationPolicyPage: React.FC = () => (
  <LegalShell
    title="Cancellation Policy"
    subtitle="Cancellation rules before payment, after payment, and after service consumption across all Workezzy products."
    icon={<XCircle className="h-5 w-5" />}
  >
    <section><h2 className="font-bold text-slate-900">1. No Automatic Renewals</h2><p className="mt-1">Workezzy does not auto-renew Academy courses, Job Assist plans, requirement slots, CV reveal packages, or wallet recharges. All purchases are one-time transactions initiated explicitly by the customer.</p></section>
    <section><h2 className="font-bold text-slate-900">2. Cancellation Before Payment</h2><p className="mt-1">Any unpaid order created at checkout expires automatically after 30 minutes with zero charge.</p></section>
    <section><h2 className="font-bold text-slate-900">3. Product-Specific Cancellation Rules</h2>
      <ul className="mt-2 list-disc pl-5 space-y-1.5">
        <li><strong>Academy Course Purchases:</strong> Eligible for cancellation &amp; refund review within 7 calendar days if &lt;20% completed and no certificate has been issued.</li>
        <li><strong>Candidate Job Assist:</strong> Eligible within 7 calendar days if no paid auto-apply benefit has been consumed.</li>
        <li><strong>Agency Requirement Slots:</strong> Unused slots may be cancelled before activation; activated slots cannot be cancelled once live matching begins unless defective.</li>
        <li><strong>CV Reveal Packages:</strong> Entirely unused packages may be requested for cancellation prior to revealing any candidate contact details.</li>
        <li><strong>Wallet Credit Purchases:</strong> Unused purchased credits remain subject to 60-day validity and <Link to="/refund-policy" className="text-indigo-600 underline">Refund Policy</Link> review; consumed credits cannot be cancelled.</li>
      </ul>
    </section>
    <section><h2 className="font-bold text-slate-900">4. How to Request Cancellation</h2><p className="mt-1">Submit a Cancellation Request via <Link to="/contact" className="text-indigo-600 underline">Contact Us</Link> with your Order ID and registered email.</p></section>
  </LegalShell>
);

export const ShippingDeliveryPolicyPage: React.FC = () => (
  <LegalShell
    title="Shipping and Digital Delivery Policy"
    subtitle="Workezzy provides 100% digital products and online services—no physical shipping is involved."
    icon={<PackageCheck className="h-5 w-5" />}
  >
    <section><h2 className="font-bold text-slate-900">1. No Physical Shipping</h2><p className="mt-1">Workezzy delivers digital courses, certificates, and online recruitment software entitlements exclusively over the internet. Zero physical shipping, courier dispatch, or delivery charges apply.</p></section>
    <section><h2 className="font-bold text-slate-900">2. Workezzy Academy Course Delivery</h2><p className="mt-1">Immediately upon cryptographic Razorpay payment verification, enrollment is created, the course appears in <strong>My Learning</strong> inside your dashboard, lessons and assessments unlock automatically for 365 days, and an order/invoice confirmation is recorded in your payment history.</p></section>
    <section><h2 className="font-bold text-slate-900">3. Recruiter Services &amp; Job Assist Delivery</h2><p className="mt-1">Requirement slots, CV reveal packages, and wallet credits are credited to the agency account immediately upon payment verification. Candidate Job Assist activates immediately upon verified payment for a 6-month validity period (service activation enables automated matching/application, not a guarantee of job offers).</p></section>
    <section><h2 className="font-bold text-slate-900">4. Digital Certificates</h2><p className="mt-1">Digital completion certificates are generated online once all lessons are completed and the assessment is passed. No physical printed certificates are shipped.</p></section>
    <section><h2 className="font-bold text-slate-900">5. Delivery Failure</h2><p className="mt-1">If a verified payment does not unlock your service automatically, please submit a ticket on <Link to="/contact" className="text-indigo-600 underline">Contact Us</Link> with your Order ID and Payment ID for priority fulfillment or full refund under our <Link to="/refund-policy" className="text-indigo-600 underline">Refund Policy</Link>.</p></section>
  </LegalShell>
);

export const GrievanceRedressalPage: React.FC = () => (
  <LegalShell
    title="Grievance Redressal"
    subtitle="Customer complaints, payment disputes, refund escalations, and privacy grievances."
    icon={<Scale className="h-5 w-5" />}
  >
    <section><h2 className="font-bold text-slate-900">1. Grievance Contact &amp; Submission</h2><p className="mt-1">Customers may raise complaints or escalate unresolved support tickets without needing to upload a resume or make any purchase. Grievance Contact: <strong>{MERCHANT_IDENTITY.grievanceContact || 'Pending Founder Verification (submit directly via our Grievance Form)'}</strong>. Support Email: <strong>{MERCHANT_IDENTITY.supportEmail || 'Pending Founder Verification'}</strong>.</p></section>
    <section><h2 className="font-bold text-slate-900">2. Escalation Categories &amp; Timelines</h2><p className="mt-1">Covers payment disputes, refund disputes, digital delivery failures, and personal data/privacy grievances. Target acknowledgment: within 2 business days. Target resolution review: within 5–10 business days (or within statutory timeframes where applicable).</p></section>
    <section><h2 className="font-bold text-slate-900">3. Submit a Formal Grievance</h2><p className="mt-1">Use our <Link to="/contact" className="text-indigo-600 underline font-semibold">Online Support &amp; Grievance Form</Link> and check &ldquo;Escalate as formal Grievance&rdquo; to receive an immediate tracking reference number.</p></section>
  </LegalShell>
);
