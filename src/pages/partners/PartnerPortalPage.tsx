import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Handshake, IndianRupee, Link2, Users } from 'lucide-react';
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { SeoHead } from '../../components/SeoHead';
import { ImageContainer, ProductBadge } from '../../components/ui/DesignSystem';

const PARTNER_SEGMENTS = [
  'Distributors',
  'Referral partners',
  'Mobile shops',
  'Computer service companies',
  'CCTV service companies',
  'Tally & ERP service partners',
  'Business consultants',
];

export const PartnerPortalPage: React.FC = () => {
  const signedIn = useAuthStore((s) => s.isAuthenticated);
  const [dashboard, setDashboard] = useState<any>(null);
  const [category, setCategory] = useState<'b2b_sales' | 'career_partner'>('b2b_sales');
  const [orgName, setOrgName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = () => {
    api
      .get('/growth/partners/dashboard')
      .then((r) => setDashboard(r.data))
      .catch(() => setDashboard(null));
  };

  useEffect(() => {
    if (signedIn) loadDashboard();
    else setDashboard(null);
  }, [signedIn]);

  const registerPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/growth/partners/register', { category, organizationName: orgName });
      loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Sign in first to register as a Workezzy Partner.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="Partners — Grow with Workezzy"
        description="Join the Workezzy authorized partner program for distributors, mobile shops, computer service centres, CCTV installers, Tally & ERP partners, and consultants."
        canonicalPath="/partners"
      />

      {/* Corporate Partner Hero */}
      <section className="bg-[#10162F] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProductBadge theme="corporate">
              <Handshake className="h-3.5 w-3.5" aria-hidden="true" /> WORKEZZY PARTNER PROGRAM
            </ProductBadge>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
              Grow with Workezzy.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Authorized B2B Sales Partners, regional shops, and Career Partners earn transparent, audited commissions on verified paid conversions.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {PARTNER_SEGMENTS.map((seg) => (
                <span
                  key={seg}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200"
                >
                  {seg}
                </span>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6">
            <ImageContainer
              src="/images/workezzy/partners-growth.jpg"
              alt="Workezzy authorized partner ecosystem"
              eager
              className="aspect-[16/10] border-white/15"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        {!signedIn ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
            <h2 className="text-xl font-extrabold text-slate-900">
              Sign in to apply or view your partner dashboard
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Use your existing Workezzy business or individual account to generate your referral code and track commissions.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                className="inline-flex items-center gap-2 rounded-xl bg-[#6246EA] px-5 py-3 text-sm font-bold text-white hover:bg-[#5237D6] transition"
                to="/agency/login"
              >
                Business / Agency Login <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
                to="/candidate/login"
              >
                Individual / Candidate Login
              </Link>
            </div>
          </section>
        ) : !dashboard ? (
          <form onSubmit={registerPartner} className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">Apply as a Distribution Partner</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900"
              >
                <option value="b2b_sales">B2B Sales / Shop / ERP Partner</option>
                <option value="career_partner">Career / Placement Partner</option>
              </select>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Shop, Company, or Organization Name"
                className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6246EA] text-white font-bold text-sm hover:bg-[#5237D6] transition"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Submit Partner Application
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-[#6246EA]" /> Referral Code
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">{dashboard.referralCode}</div>
              <div className="text-xs text-slate-500 mt-1">Status: {dashboard.status}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#10B981]" /> Conversions
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {dashboard.totalConversions ?? 0}
              </div>
              <div className="text-xs text-slate-500 mt-1">Clicks: {dashboard.totalClicks ?? 0}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-[#F59E0B]" /> Pending Commission
              </div>
              <div className="text-2xl font-extrabold text-[#064E3B] mt-2">
                ₹{((dashboard.pendingCommissionPaise ?? 0) / 100).toFixed(2)}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Paid: ₹{((dashboard.paidCommissionPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerPortalPage;
