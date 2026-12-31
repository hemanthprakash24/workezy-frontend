import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  Handshake,
  IndianRupee,
  Link2,
  QrCode,
  RefreshCw,
  Store,
  Users,
} from 'lucide-react';
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { SeoHead } from '../../components/SeoHead';
import { ImageContainer, ProductBadge } from '../../components/ui/DesignSystem';
import { downloadQrSvgFile, generateQrSvg } from '../../utils/qrCode';

const PARTNER_SEGMENTS = [
  'Freelancers & Field Reps',
  'Mobile & Computer Shops',
  'CCTV Service Agencies',
  'Tally & ERP Partners',
  'Business Consultants',
];

function formatInrFromPaise(paise: number | undefined): string {
  const val = Number(paise || 0) / 100;
  return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const PartnerPortalPage: React.FC = () => {
  const signedIn = useAuthStore((s) => s.isAuthenticated);
  const [dashboard, setDashboard] = useState<any>(null);
  const [partnerType, setPartnerType] = useState<'freelancer' | 'shop' | 'cctv_agency' | 'career_partner'>('freelancer');
  const [orgName, setOrgName] = useState('');
  const [city, setCity] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [customAlias, setCustomAlias] = useState('');
  const [selectedQrProduct, setSelectedQrProduct] = useState<'general' | 'cyber_thad' | 'hiresmart' | 'ai_chiefs'>('cyber_thad');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [shopEmail, setShopEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopType, setShopType] = useState<'shop' | 'cctv_agency'>('shop');
  const [shopCity, setShopCity] = useState('');

  const [filterProduct, setFilterProduct] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = () => {
    api
      .get('/growth/partners/dashboard', {
        params: {
          ...(filterProduct ? { product: filterProduct } : {}),
          ...(filterStatus ? { status: filterStatus } : {}),
        },
      })
      .then((r) => {
        setDashboard(r.data);
        if (r.data?.partner?.referralCode) setCustomAlias(r.data.partner.referralCode);
      })
      .catch(() => setDashboard(null));
  };

  useEffect(() => {
    if (signedIn) loadDashboard();
    else setDashboard(null);
  }, [signedIn, filterProduct, filterStatus]);

  const registerPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.post('/growth/partners/register', {
        partnerType,
        category: partnerType === 'career_partner' ? 'career_partner' : 'b2b_sales',
        organizationName: orgName,
        city,
        contactPhone,
      });
      setNotice('Partner application submitted. Super Admin approval is required before referral activation.');
      loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Sign in first to register as a Workezzy Partner.');
    }
  };

  const updateCustomCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.patch('/growth/partners/code', { customAlias });
      setNotice('Referral code updated.');
      loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to update referral code.');
    }
  };

  const regenerateCode = async () => {
    setError(null);
    setNotice(null);
    try {
      await api.patch('/growth/partners/code', { regenerate: true });
      setNotice('Generated a new collision-resistant referral code.');
      loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to regenerate code.');
    }
  };

  const onboardShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.post('/growth/partners/onboard-shop', {
        partnerEmail: shopEmail,
        partnerType: shopType,
        organizationName: shopName,
        city: shopCity,
      });
      setShopEmail('');
      setShopName('');
      setShopCity('');
      setNotice('Shop onboarding submitted for Super Admin approval.');
      loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to onboard shop.');
    }
  };

  const requestPayout = async () => {
    setError(null);
    setNotice(null);
    try {
      await api.post('/growth/partners/payout-request', {});
      setNotice('Payout request submitted for Super Admin review (off-platform settlement).');
      loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'No commissions eligible for payout yet.');
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const productUrls: Record<string, string> = useMemo(() => {
    const code = dashboard?.partner?.referralCode || '';
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.workezzy.co.in';
    return dashboard?.partner?.productUrls || {
      general: `${origin}/?ref=${code}`,
      cyber_thad: `${origin}/cybershield?ref=${code}`,
      hiresmart: `${origin}/hiresmart?ref=${code}`,
      ai_chiefs: `${origin}/ai-chiefs?ref=${code}`,
    };
  }, [dashboard]);

  const activeQrUrl = productUrls[selectedQrProduct] || productUrls.general;
  const qrSvg = useMemo(() => (activeQrUrl ? generateQrSvg(activeQrUrl, 5, 3) : ''), [activeQrUrl]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SeoHead
        title="Partners — Grow with Workezzy"
        description="Join the Workezzy authorized partner program for freelancers, mobile shops, computer service centres, CCTV agencies, and consultants."
        canonicalPath="/partners"
      />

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
              Authorized Freelancers, Shops, and CCTV Agencies earn transparent, integer-paise audited commissions on verified paid conversions across Cyber THaD, HireSmart, and AI Boardroom.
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

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" data-testid="partner-error">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" data-testid="partner-notice">
            {notice}
          </div>
        )}

        {!signedIn ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
            <h2 className="text-xl font-bold">Sign in to access your Partner Portal</h2>
            <p className="mt-2 text-sm text-slate-600">
              Partner applications require an authenticated Workezzy account and Super Admin approval.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/candidate/login"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white"
              >
                Partner / Individual Sign In <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/agency/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800"
              >
                Business / Agency Sign In
              </Link>
            </div>
          </section>
        ) : !dashboard?.partner ? (
          <form onSubmit={registerPartner} className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
            <h2 className="text-xl font-bold">Apply as a Workezzy Partner</h2>
            <p className="text-xs text-slate-500">
              No commissions are paid for mere recruiting or onboarding; commissions accrue only on verified paid customer purchases per Super Admin approved rules.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Partner Type</label>
                <select
                  value={partnerType}
                  onChange={(e) => setPartnerType(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  data-testid="partner-type-select"
                >
                  <option value="freelancer">Freelancer / Field Representative</option>
                  <option value="shop">Mobile / Computer Service Shop</option>
                  <option value="cctv_agency">CCTV Service Agency</option>
                  <option value="career_partner">Career / Campus Partner</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Business / Shop / Display Name</label>
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. Sri Balaji Mobiles"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  data-testid="partner-org-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Chennai"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Phone (Optional)</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button type="submit" className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white" data-testid="partner-register-btn">
              Submit Partner Application
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Status & Metrics */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {dashboard.partner.partnerType} · {dashboard.partner.organizationName || 'Partner'}
                  </div>
                  <div className="mt-1 flex items-center gap-3">
                    <span className="font-mono text-2xl font-extrabold text-indigo-700" data-testid="partner-referral-code">
                      {dashboard.partner.referralCode}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                        dashboard.partner.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : dashboard.partner.status === 'suspended'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                      data-testid="partner-status-badge"
                    >
                      {dashboard.partner.status}
                    </span>
                  </div>
                </div>
                {dashboard.partner.status === 'approved' && (
                  <button
                    type="button"
                    onClick={requestPayout}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    data-testid="request-payout-btn"
                  >
                    Request Payout
                  </button>
                )}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" /> Purchases
                  </div>
                  <div className="mt-1 text-xl font-extrabold">{dashboard.metrics.attributedPurchases ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" /> Pending
                  </div>
                  <div className="mt-1 text-xl font-extrabold">{formatInrFromPaise(dashboard.metrics.pendingCommissionPaise)}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Approved
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-indigo-700">{formatInrFromPaise(dashboard.metrics.approvedCommissionPaise)}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">Paid</div>
                  <div className="mt-1 text-xl font-extrabold text-emerald-700">{formatInrFromPaise(dashboard.metrics.paidCommissionPaise)}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">Reversed</div>
                  <div className="mt-1 text-xl font-extrabold text-rose-700">{formatInrFromPaise(dashboard.metrics.reversedCommissionPaise)}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">Clawback Owed</div>
                  <div className="mt-1 text-xl font-extrabold text-amber-700">{formatInrFromPaise(dashboard.metrics.clawbackBalancePaise)}</div>
                </div>
              </div>
            </div>

            {/* Code Editor, Product Links & Downloadable QR */}
            {dashboard.partner.status === 'approved' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                  <div>
                    <h3 className="text-base font-bold">Referral Code & Product Links</h3>
                    <p className="text-xs text-slate-500">Customize your referral alias (4-24 chars) or share product-specific links.</p>
                  </div>

                  <form onSubmit={updateCustomCode} className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={customAlias}
                      onChange={(e) => setCustomAlias(e.target.value.toUpperCase())}
                      placeholder="CUSTOM_ALIAS"
                      maxLength={24}
                      className="flex-1 min-w-[180px] rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono uppercase"
                      data-testid="custom-alias-input"
                    />
                    <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white" data-testid="save-alias-btn">
                      Save Alias
                    </button>
                    <button
                      type="button"
                      onClick={regenerateCode}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Auto-Generate
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    {(
                      [
                        ['cyber_thad', 'Cyber THaD'],
                        ['hiresmart', 'HireSmart'],
                        ['ai_chiefs', 'AI Boardroom'],
                        ['general', 'Workezzy Home'],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-700">{label}: </span>
                          <span className="font-mono text-slate-600 break-all">{productUrls[key]}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(key, productUrls[key])}
                          className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          {copiedKey === key ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col items-center justify-between">
                  <div className="w-full flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-base font-bold">
                      <QrCode className="h-4 w-4 text-indigo-600" aria-hidden="true" /> Product QR Code
                    </h3>
                    <select
                      value={selectedQrProduct}
                      onChange={(e) => setSelectedQrProduct(e.target.value as any)}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                    >
                      <option value="cyber_thad">Cyber THaD</option>
                      <option value="hiresmart">HireSmart</option>
                      <option value="ai_chiefs">AI Boardroom</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                  <div
                    className="my-4 rounded-2xl border border-slate-200 bg-white p-3"
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                    data-testid="partner-qr-svg"
                  />
                  <button
                    type="button"
                    onClick={() => downloadQrSvgFile(activeQrUrl, `workezzy-${selectedQrProduct}-${dashboard.partner.referralCode}.svg`)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                    data-testid="download-qr-btn"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download QR (SVG)
                  </button>
                </div>
              </div>
            )}

            {/* Freelancer Shop Onboarding & Aggregate View (No Buyer PII) */}
            {dashboard.partner.status === 'approved' && ['freelancer', 'b2b_sales'].includes(dashboard.partner.partnerType) && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold">
                    <Store className="h-4 w-4 text-indigo-600" aria-hidden="true" /> Onboard & Track Assigned Shops / CCTV Agencies
                  </h3>
                  <p className="text-xs text-slate-500">
                    Aggregate performance only — buyer PII is never shared. No commission is earned for onboarding itself.
                  </p>
                </div>

                <form onSubmit={onboardShop} className="grid gap-3 sm:grid-cols-5">
                  <input
                    type="email"
                    required
                    value={shopEmail}
                    onChange={(e) => setShopEmail(e.target.value)}
                    placeholder="Partner account email"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Shop / Agency name"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <select
                    value={shopType}
                    onChange={(e) => setShopType(e.target.value as any)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="shop">Mobile / Computer Shop</option>
                    <option value="cctv_agency">CCTV Agency</option>
                  </select>
                  <input
                    type="text"
                    value={shopCity}
                    onChange={(e) => setShopCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white">
                    Onboard Partner
                  </button>
                </form>

                {Array.isArray(dashboard.assignedPartnersAggregate) && dashboard.assignedPartnersAggregate.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2 pr-4">Shop / Agency</th>
                          <th className="py-2 pr-4">Type</th>
                          <th className="py-2 pr-4">Status</th>
                          <th className="py-2 pr-4">Assignment</th>
                          <th className="py-2 pr-4">Attributed Purchases</th>
                          <th className="py-2">Your Override Earned</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dashboard.assignedPartnersAggregate.map((s: any) => (
                          <tr key={s.shopPartnerId}>
                            <td className="py-2 pr-4 font-semibold">{s.organizationName}</td>
                            <td className="py-2 pr-4">{s.partnerType}</td>
                            <td className="py-2 pr-4">{s.status}</td>
                            <td className="py-2 pr-4">{s.parentAssignmentStatus}</td>
                            <td className="py-2 pr-4 font-semibold">{s.attributedPurchases}</td>
                            <td className="py-2 font-semibold text-emerald-700">
                              {formatInrFromPaise(s.freelancerOverrideEarnedPaise)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Commission History (Filtered, Zero Buyer PII) */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-base font-bold">
                  <Link2 className="h-4 w-4 text-indigo-600" aria-hidden="true" /> Commission Ledger
                </h3>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={filterProduct}
                    onChange={(e) => setFilterProduct(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  >
                    <option value="">All Products</option>
                    <option value="cyber_thad">Cyber THaD</option>
                    <option value="hiresmart">HireSmart</option>
                    <option value="ai_chiefs">AI Boardroom</option>
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="paid">Paid</option>
                    <option value="reversed">Reversed</option>
                  </select>
                </div>
              </div>

              {!dashboard.commissions?.length ? (
                <p className="text-xs text-slate-500">No commission entries match the current filters.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 pr-3">Order Ref</th>
                        <th className="py-2 pr-3">Product / SKU</th>
                        <th className="py-2 pr-3">Role</th>
                        <th className="py-2 pr-3">Eligible Base</th>
                        <th className="py-2 pr-3">Commission</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2">Payout / Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dashboard.commissions.map((c: any) => (
                        <tr key={c._id}>
                          <td className="py-2 pr-3 font-mono">{c.paymentOrderId}</td>
                          <td className="py-2 pr-3">{c.productCode}</td>
                          <td className="py-2 pr-3">{c.beneficiaryRole || 'primary'}</td>
                          <td className="py-2 pr-3">{formatInrFromPaise(c.eligibleRevenuePaise ?? Math.round((c.eligibleRevenueRupees || 0) * 100))}</td>
                          <td className="py-2 pr-3 font-semibold">{formatInrFromPaise(c.commissionAmountPaise ?? Math.round((c.commissionAmountRupees || 0) * 100))}</td>
                          <td className="py-2 pr-3 uppercase font-semibold">{c.status}</td>
                          <td className="py-2 font-mono">{c.offPlatformPaidRef || (c.eligibleForPayoutAt ? new Date(c.eligibleForPayoutAt).toLocaleDateString() : '-')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
