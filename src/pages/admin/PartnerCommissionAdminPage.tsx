import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Download, ShieldCheck, Sliders, Users } from 'lucide-react';
import api from '../../api/client';
import { SeoHead } from '../../components/SeoHead';

function formatPaise(p?: number): string {
  return `₹${(Number(p || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const PartnerCommissionAdminPage: React.FC = () => {
  const [tab, setTab] = useState<'partners' | 'rules' | 'ledger' | 'payouts'>('partners');
  const [partners, setPartners] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New rule form
  const [channelType, setChannelType] = useState<'partner_referral' | 'direct_salesperson'>('partner_referral');
  const [product, setProduct] = useState<'cyber_thad' | 'hiresmart' | 'ai_chiefs' | '*'>('cyber_thad');
  const [skuOrPlan, setSkuOrPlan] = useState('*');
  const [partnerType, setPartnerType] = useState<'freelancer' | 'shop' | 'cctv_agency' | 'direct_salesperson'>('shop');
  const [beneficiaryRole, setBeneficiaryRole] = useState<'primary' | 'parent_freelancer'>('primary');
  const [calculationType, setCalculationType] = useState<'flat_paise' | 'percent_bps'>('flat_paise');
  const [amountValue, setAmountValue] = useState('40000');
  const [holdingPeriodDays, setHoldingPeriodDays] = useState('14');
  const [isRenewal, setIsRenewal] = useState<'any' | 'initial' | 'renewal'>('any');
  const [approveImmediately, setApproveImmediately] = useState(true);

  const [utrInputs, setUtrInputs] = useState<Record<string, string>>({});
  const [reassignParentInputs, setReassignParentInputs] = useState<Record<string, string>>({});

  const loadAll = async () => {
    try {
      const [pRes, rRes, lRes, payRes] = await Promise.all([
        api.get('/growth/partners/admin/list'),
        api.get('/growth/partners/admin/rules'),
        api.get('/growth/partners/admin/ledger'),
        api.get('/growth/partners/admin/payouts'),
      ]);
      setPartners(pRes.data?.partners || []);
      setRules(rRes.data?.rules || []);
      setLedger(lRes.data?.ledger || []);
      setPayouts(payRes.data?.payouts || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load Super Admin partner data.');
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const updatePartnerStatus = async (partnerId: string, status: 'approved' | 'rejected' | 'suspended') => {
    setError(null);
    setMessage(null);
    try {
      await api.patch(`/growth/partners/admin/${partnerId}/approve`, { status });
      setMessage(`Partner status updated to ${status}.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update partner.');
    }
  };

  const updateParentAssignment = async (partnerId: string, assignmentStatus: 'approved' | 'rejected' | 'none') => {
    setError(null);
    setMessage(null);
    try {
      const parentPartnerId = reassignParentInputs[partnerId];
      await api.patch(`/growth/partners/admin/${partnerId}/reassign`, {
        ...(parentPartnerId !== undefined ? { parentPartnerId: parentPartnerId || null } : {}),
        assignmentStatus,
      });
      setMessage('Shop/freelancer relationship updated (historical attribution remains immutable).');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update relationship.');
    }
  };

  const createRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const numVal = Number(amountValue) || 0;
      await api.post('/growth/partners/admin/rules', {
        channelType,
        product,
        skuOrPlan,
        partnerType,
        beneficiaryRole,
        calculationType,
        flatAmountPaise: calculationType === 'flat_paise' ? Math.round(numVal) : 0,
        percentBps: calculationType === 'percent_bps' ? Math.round(numVal) : 0,
        isRenewal: isRenewal === 'any' ? null : isRenewal === 'renewal',
        holdingPeriodDays: Number(holdingPeriodDays) || 0,
        approveImmediately,
      });
      setMessage('Versioned commission rule created.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create commission rule.');
    }
  };

  const reviewPayout = async (payoutId: string, decision: 'approved' | 'rejected') => {
    setError(null);
    setMessage(null);
    try {
      await api.patch(`/growth/partners/admin/payouts/${payoutId}/review`, { decision });
      setMessage(`Payout request ${decision}.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to review payout.');
    }
  };

  const markPayoutPaid = async (payoutId: string) => {
    setError(null);
    setMessage(null);
    const ref = (utrInputs[payoutId] || '').trim();
    if (!ref) {
      setError('Enter an off-platform bank/UTR reference before marking paid.');
      return;
    }
    try {
      await api.patch(`/growth/partners/admin/payouts/${payoutId}/mark-paid`, { offPlatformPaidRef: ref });
      setMessage('Recorded off-platform payout reference.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to mark payout paid.');
    }
  };

  const exportCsv = async () => {
    try {
      const res = await api.get('/growth/partners/admin/audit-export?format=csv', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'workezzy-commission-audit.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Audit export failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <SeoHead title="Super Admin — Partner & Commission Governance" description="Super Admin partner governance." />
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Admin Dashboard
            </Link>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold">
              <ShieldCheck className="h-6 w-6 text-indigo-600" aria-hidden="true" />
              Partner, Referral & Commission Governance
            </h1>
            <p className="text-xs text-slate-500">
              No live commission accrues unless a rule is configured & approved. Payouts are settled off-platform with recorded UTR references.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export Audit CSV
          </button>
        </div>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</div>}
        {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">{message}</div>}

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(
            [
              ['partners', 'Partners & Assigned Shops'],
              ['rules', 'Versioned Commission Rules'],
              ['ledger', 'Commission Ledger'],
              ['payouts', 'Payout Requests (Off-Platform)'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                tab === k ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'partners' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs overflow-x-auto">
            <h2 className="flex items-center gap-2 text-base font-bold mb-4">
              <Users className="h-4 w-4 text-indigo-600" aria-hidden="true" /> Partner Applications & Shop Assignments
            </h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Partner</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Parent Freelancer</th>
                  <th className="py-2 pr-3">Clawback</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {partners.map((p) => (
                  <tr key={p._id}>
                    <td className="py-2.5 pr-3 font-semibold">{p.organizationName || p.collegeName || 'Partner'}</td>
                    <td className="py-2.5 pr-3">{p.partnerType}</td>
                    <td className="py-2.5 pr-3 font-mono">{p.referralCode}</td>
                    <td className="py-2.5 pr-3 uppercase font-bold">{p.status}</td>
                    <td className="py-2.5 pr-3">
                      {p.parentPartnerId ? `${p.parentPartnerId.referralCode} (${p.parentAssignmentStatus})` : '-'}
                    </td>
                    <td className="py-2.5 pr-3 text-amber-700 font-semibold">{formatPaise(p.clawbackBalancePaise)}</td>
                    <td className="py-2.5 space-x-1.5 whitespace-nowrap">
                      <button type="button" onClick={() => updatePartnerStatus(p._id, 'approved')} className="rounded bg-emerald-600 px-2 py-1 text-white font-semibold">
                        Approve
                      </button>
                      <button type="button" onClick={() => updatePartnerStatus(p._id, 'suspended')} className="rounded bg-amber-600 px-2 py-1 text-white font-semibold">
                        Suspend
                      </button>
                      {p.parentPartnerId && p.parentAssignmentStatus === 'pending' && (
                        <button type="button" onClick={() => updateParentAssignment(p._id, 'approved')} className="rounded bg-indigo-600 px-2 py-1 text-white font-semibold">
                          Approve Parent
                        </button>
                      )}
                      <input
                        type="text"
                        placeholder="Parent Partner ID"
                        value={reassignParentInputs[p._id] ?? ''}
                        onChange={(e) => setReassignParentInputs((prev) => ({ ...prev, [p._id]: e.target.value }))}
                        className="w-28 rounded border border-slate-300 px-1.5 py-0.5 text-[11px]"
                      />
                      <button type="button" onClick={() => updateParentAssignment(p._id, 'approved')} className="rounded border border-slate-300 px-2 py-0.5 text-[11px]">
                        Reassign
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'rules' && (
          <div className="space-y-6">
            <form onSubmit={createRule} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Sliders className="h-4 w-4 text-indigo-600" aria-hidden="true" /> Create / Version Commission Rule
              </h2>
              <div className="grid gap-3 sm:grid-cols-4 text-xs">
                <select value={channelType} onChange={(e) => setChannelType(e.target.value as any)} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="partner_referral">Partner Referral</option>
                  <option value="direct_salesperson">Direct Salesperson</option>
                </select>
                <select value={product} onChange={(e) => setProduct(e.target.value as any)} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="cyber_thad">Cyber THaD</option>
                  <option value="hiresmart">HireSmart</option>
                  <option value="ai_chiefs">AI Boardroom</option>
                  <option value="*">All Products (*)</option>
                </select>
                <input value={skuOrPlan} onChange={(e) => setSkuOrPlan(e.target.value)} placeholder="SKU or *" className="rounded-lg border border-slate-300 px-3 py-2" />
                <select value={partnerType} onChange={(e) => setPartnerType(e.target.value as any)} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="shop">Shop</option>
                  <option value="cctv_agency">CCTV Agency</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="direct_salesperson">Direct Salesperson</option>
                </select>
                <select value={beneficiaryRole} onChange={(e) => setBeneficiaryRole(e.target.value as any)} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="primary">Primary Beneficiary</option>
                  <option value="parent_freelancer">Parent Freelancer Override</option>
                </select>
                <select value={calculationType} onChange={(e) => setCalculationType(e.target.value as any)} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="flat_paise">Flat (Paise)</option>
                  <option value="percent_bps">Percentage (BPS, 100=1%)</option>
                </select>
                <input value={amountValue} onChange={(e) => setAmountValue(e.target.value)} placeholder="Paise or BPS" className="rounded-lg border border-slate-300 px-3 py-2" />
                <input value={holdingPeriodDays} onChange={(e) => setHoldingPeriodDays(e.target.value)} placeholder="Hold Days" className="rounded-lg border border-slate-300 px-3 py-2" />
                <select value={isRenewal} onChange={(e) => setIsRenewal(e.target.value as any)} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="any">Initial + Renewal</option>
                  <option value="initial">Initial Only</option>
                  <option value="renewal">Renewal Only</option>
                </select>
                <label className="flex items-center gap-2 px-2">
                  <input type="checkbox" checked={approveImmediately} onChange={(e) => setApproveImmediately(e.target.checked)} />
                  Approve Immediately
                </label>
                <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 font-bold text-white">
                  Save Rule Version
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Rule Key</th>
                    <th className="py-2 pr-3">Ver</th>
                    <th className="py-2 pr-3">Amount / Rate</th>
                    <th className="py-2 pr-3">Hold Days</th>
                    <th className="py-2 pr-3">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rules.map((r) => (
                    <tr key={r._id}>
                      <td className="py-2 pr-3 font-mono">{r.ruleKey}</td>
                      <td className="py-2 pr-3">v{r.version}</td>
                      <td className="py-2 pr-3 font-semibold">
                        {r.calculationType === 'flat_paise' ? formatPaise(r.flatAmountPaise) : `${(r.percentBps / 100).toFixed(2)}%`}
                      </td>
                      <td className="py-2 pr-3">{r.holdingPeriodDays}d</td>
                      <td className="py-2 pr-3">
                        {r.isActive ? (r.approved ? 'Active & Approved' : 'Pending Approval') : 'Superseded'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'ledger' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Partner</th>
                  <th className="py-2 pr-3">Component</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Eligible</th>
                  <th className="py-2 pr-3">Commission</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Off-Platform Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.map((l) => (
                  <tr key={l._id}>
                    <td className="py-2 pr-3 font-mono">{l.paymentOrderId}</td>
                    <td className="py-2 pr-3">{l.partnerId?.referralCode || '-'}</td>
                    <td className="py-2 pr-3">{l.commissionComponent}</td>
                    <td className="py-2 pr-3">{l.productCode}</td>
                    <td className="py-2 pr-3">{formatPaise(l.eligibleRevenuePaise)}</td>
                    <td className="py-2 pr-3 font-semibold">{formatPaise(l.commissionAmountPaise)}</td>
                    <td className="py-2 pr-3 uppercase font-bold">{l.status}</td>
                    <td className="py-2 font-mono">{l.offPlatformPaidRef || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'payouts' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Partner</th>
                  <th className="py-2 pr-3">Requested</th>
                  <th className="py-2 pr-3">Clawback Deducted</th>
                  <th className="py-2 pr-3">Net Payable</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Off-Platform Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payouts.map((p) => (
                  <tr key={p._id}>
                    <td className="py-2.5 pr-3 font-semibold">{p.partnerId?.referralCode || '-'}</td>
                    <td className="py-2.5 pr-3">{formatPaise(p.requestedAmountPaise)}</td>
                    <td className="py-2.5 pr-3 text-amber-700">{formatPaise(p.clawbackDeductedPaise)}</td>
                    <td className="py-2.5 pr-3 font-bold text-emerald-700">{formatPaise(p.netPayablePaise)}</td>
                    <td className="py-2.5 pr-3 uppercase font-bold">{p.status}</td>
                    <td className="py-2.5 space-x-2 whitespace-nowrap">
                      {p.status === 'pending' && (
                        <>
                          <button type="button" onClick={() => reviewPayout(p._id, 'approved')} className="rounded bg-emerald-600 px-2 py-1 text-white font-semibold">
                            Approve
                          </button>
                          <button type="button" onClick={() => reviewPayout(p._id, 'rejected')} className="rounded bg-rose-600 px-2 py-1 text-white font-semibold">
                            Reject
                          </button>
                        </>
                      )}
                      {p.status === 'approved' && (
                        <>
                          <input
                            type="text"
                            placeholder="UTR / Bank Ref"
                            value={utrInputs[p._id] || ''}
                            onChange={(e) => setUtrInputs((prev) => ({ ...prev, [p._id]: e.target.value }))}
                            className="rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                          <button type="button" onClick={() => markPayoutPaid(p._id)} className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-white font-semibold">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Record Paid Ref
                          </button>
                        </>
                      )}
                      {p.status === 'paid' && <span className="font-mono text-slate-600">{p.offPlatformPaidRef}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
