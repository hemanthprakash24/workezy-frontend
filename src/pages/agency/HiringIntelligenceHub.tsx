import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { OrganizationPanel } from '../../components/OrganizationPanel';
import { osApi } from '../../api/osApi';
import { agencyApi } from '../../api/agencyApi';
import { BarChart3, Mail, Target, Dna, IndianRupee, Users, AlertCircle, CheckCircle2 } from 'lucide-react';

interface HubProps {
  mode: 'outcomes' | 'client-dna' | 'revenue' | 'feasibility' | 'mailer' | 'team';
}

export const HiringIntelligenceHub: React.FC<HubProps> = ({ mode }) => {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState(searchParams.get('clientId') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Revenue Intelligence interactive forms
  const [agrClientId, setAgrClientId] = useState('');
  const [agrFeeType, setAgrFeeType] = useState<'percentage' | 'fixed'>('percentage');
  const [agrRate, setAgrRate] = useState('8.33');
  const [agrMilestone, setAgrMilestone] = useState<'onboarded' | 'offer_accepted'>('onboarded');
  const [targetAmount, setTargetAmount] = useState('300000');
  const [collectionTarget, setCollectionTarget] = useState('200000');
  const [invReqId, setInvReqId] = useState('');
  const [invAssocId, setInvAssocId] = useState('');
  const [invNumber, setInvNumber] = useState('');
  const [invBase, setInvBase] = useState('50000');
  const [invGst, setInvGst] = useState('9000');
  const [colInvoiceId, setColInvoiceId] = useState('');
  const [colRef, setColRef] = useState('');
  const [colAmount, setColAmount] = useState('');

  const loadRevenue = () => {
    setLoading(true);
    setError(null);
    Promise.all([osApi.getRevenueSummary(), agencyApi.getClients(), agencyApi.getRequirements()])
      .then(([revRes, clRes, reqRes]) => {
        setData(revRes.data);
        const cls = clRes.data.clients || [];
        const rqs = reqRes.data.requirements || [];
        setClients(cls);
        setRequirements(rqs);
        if (!agrClientId && cls[0]?._id) setAgrClientId(cls[0]._id);
        if (!invReqId && rqs[0]?._id) setInvReqId(rqs[0]._id);
      })
      .catch((e: any) => setError(e?.response?.data?.message || 'Finance permission required to view revenue intelligence.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setData(null);
    setError(null);
    setNotice(null);
    if (mode === 'outcomes') {
      setLoading(true);
      osApi.getHiringOutcomes()
        .then((r: any) => setData(r.data))
        .catch((e: any) => setError(e?.response?.data?.message || 'Unable to load hiring outcomes.'))
        .finally(() => setLoading(false));
    } else if (mode === 'revenue') {
      loadRevenue();
    } else if (mode === 'feasibility' || mode === 'mailer') {
      agencyApi.getRequirements().then((r: any) => {
        const list = r.data.requirements || [];
        setRequirements(list);
        if (list[0]?._id) setSelectedId(list[0]._id);
      }).catch(() => {});
    } else if (mode === 'client-dna') {
      agencyApi.getClients().then((r: any) => {
        const list = r.data.clients || [];
        setClients(list);
        const pre = searchParams.get('clientId') || list[0]?._id || '';
        setSelectedId(pre);
        if (pre) {
          osApi.getClientHiringDna(pre).then((d: any) => setData(d.data.dna)).catch(() => {});
        }
      }).catch(() => {});
    }
  }, [mode]);

  const runSelection = async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      if (mode === 'feasibility') {
        const res = await osApi.analyzeFeasibility(id);
        setData(res.data.snapshot);
      } else if (mode === 'mailer') {
        const [refRes, msgRes] = await Promise.all([
          osApi.getMailerForwarding(id),
          osApi.getMailerMessages(id),
        ]);
        setData({ forwarding: refRes.data, messages: msgRes.data.messages || [] });
      } else if (mode === 'client-dna') {
        const res = await osApi.getClientHiringDna(id);
        setData(res.data.dna);
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await osApi.createFeeAgreement({
        clientId: agrClientId,
        feeType: agrFeeType,
        ...(agrFeeType === 'percentage' ? { percentageRate: Number(agrRate) } : { fixedAmountRupees: Number(agrRate) }),
        billingMilestone: agrMilestone,
      });
      setNotice('Client fee agreement saved.');
      loadRevenue();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save fee agreement.');
    }
  };

  const handleSaveTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await osApi.upsertRevenueTarget({
        periodType: 'monthly',
        periodKey: new Date().toISOString().slice(0, 7),
        earnedTargetRupees: Number(targetAmount),
        collectionTargetRupees: Number(collectionTarget),
      });
      setNotice('Monthly revenue target saved.');
      loadRevenue();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save target.');
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await osApi.createOrFinalizeInvoice({
        clientId: agrClientId || undefined,
        requirementId: invReqId,
        candidateAssociationId: invAssocId || `assoc-${Date.now()}`,
        invoiceNumber: invNumber.trim(),
        baseAmountRupees: Number(invBase),
        gstAmountRupees: Number(invGst),
      });
      setInvNumber('');
      setNotice('Agency placement invoice generated.');
      loadRevenue();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to generate invoice.');
    }
  };

  const handleRecordCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await osApi.recordCollection({
        invoiceId: colInvoiceId,
        paymentReference: colRef.trim(),
        amountRupees: Number(colAmount),
      });
      setColRef('');
      setColAmount('');
      setNotice('Collection recorded.');
      loadRevenue();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to record collection.');
    }
  };

  const titles: Record<HubProps['mode'], { title: string; subtitle: string; icon: React.ReactNode }> = {
    outcomes: { title: 'Hiring Outcome Intelligence', subtitle: 'Conversion funnels, source effectiveness, client performance & rejection analytics.', icon: <BarChart3 className="h-5 w-5 text-[#4F46E5]" /> },
    'client-dna': { title: 'Client Hiring DNA', subtitle: 'Evidence-backed client patterns requiring explicit manager approval.', icon: <Dna className="h-5 w-5 text-[#8B5CF6]" /> },
    revenue: { title: 'Agency Revenue Intelligence', subtitle: 'Agreements, targets, placement invoices & collections separated cleanly from Workezzy fees.', icon: <IndianRupee className="h-5 w-5 text-emerald-600" /> },
    feasibility: { title: 'Requirement Feasibility Intelligence', subtitle: 'Deterministic internal pool funnel, constraint deltas & recommendations.', icon: <Target className="h-5 w-5 text-[#2563EB]" /> },
    mailer: { title: 'Mailer Intelligence', subtitle: 'Requirement-specific forwarding & attachment screening (Coming Soon).', icon: <Mail className="h-5 w-5 text-[#4F46E5]" /> },
    team: { title: 'Organization & Team Management', subtitle: 'Manage seats, recruiter roles, invitations & organization verification.', icon: <Users className="h-5 w-5 text-[#4F46E5]" /> },
  };

  const meta = titles[mode];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />
        <main className="flex-1 min-w-0 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
              {meta.icon} {meta.title}
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">{meta.subtitle}</p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}
          {notice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
            </div>
          )}

          {mode === 'team' && <OrganizationPanel />}

          {(mode === 'feasibility' || mode === 'mailer' || mode === 'client-dna') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap items-center gap-3">
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="flex-1 min-w-[220px] rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="">Select {mode === 'client-dna' ? 'Client' : 'Requirement'}</option>
                {(mode === 'client-dna' ? clients : requirements).map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title || item.clientName}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedId || loading}
                onClick={() => runSelection(selectedId)}
                className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Analyzing...' : mode === 'feasibility' ? 'Analyze Pool' : mode === 'mailer' ? 'Load Forwarding Ref' : 'Inspect DNA'}
              </button>
            </div>
          )}

          {mode === 'outcomes' && data && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-5 gap-3">
                {[
                  ['Distinct Associations', data.totalDistinctAssociations],
                  ['Screening → Shortlist', data.conversionRates?.screeningToShortlist !== null ? `${data.conversionRates?.screeningToShortlist}%` : 'No data'],
                  ['Submission → Interview', data.conversionRates?.submissionToInterview !== null ? `${data.conversionRates?.submissionToInterview}%` : 'No data'],
                  ['Interview → Offer', data.conversionRates?.interviewToOffer !== null ? `${data.conversionRates?.interviewToOffer}%` : 'No data'],
                  ['Offer → Joining', data.conversionRates?.offerToJoining !== null ? `${data.conversionRates?.offerToJoining}%` : 'No data'],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500">{label}</p>
                    <p className="text-xl font-bold text-slate-900 mt-1">{val}</p>
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
                  <h3 className="text-xs font-bold text-slate-900">Source Effectiveness</h3>
                  {Object.keys(data.sourceEffectiveness || {}).length === 0 ? (
                    <p className="text-xs text-slate-500">No source pipeline events recorded yet.</p>
                  ) : (
                    Object.entries(data.sourceEffectiveness).map(([src, stats]: [string, any]) => (
                      <div key={src} className="flex justify-between text-xs border-b border-slate-100 py-1.5">
                        <span className="capitalize font-medium text-slate-700">{src.replace('_', ' ')}</span>
                        <span className="text-slate-600">{stats.total} tracked · {stats.shortlisted} shortlisted · {stats.joined} joined</span>
                      </div>
                    ))
                  )}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
                  <h3 className="text-xs font-bold text-slate-900">Client Hiring Performance &amp; Rejection Reasons</h3>
                  {(data.clientPerformance || []).map((c: any) => (
                    <div key={c.clientName} className="flex justify-between text-xs border-b border-slate-100 py-1.5">
                      <span className="font-medium text-slate-800">{c.clientName}</span>
                      <span className="text-slate-600">{c.total} tracked · {c.offers} offers · {c.joined} joined</span>
                    </div>
                  ))}
                  {Object.entries(data.rejectionReasons || {}).map(([r, cnt]: [string, any]) => (
                    <p key={r} className="text-[11px] text-rose-700">Rejection: {r} ({cnt})</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'revenue' && data && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  ['Potential Fees', data.potentialPlacementFees],
                  ['Expected Pipeline', data.expectedRevenuePipeline],
                  ['Earned Fees', data.earnedPlacementFees],
                  ['Invoiced', data.invoicedRevenue],
                  ['Outstanding', data.outstandingCollections],
                  ['Collected', data.actualCollectedRevenue],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500">{label}</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">₹{Number(val || 0).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                {data.forecastNote}
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                <form onSubmit={handleSaveAgreement} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-900">Client Commercial Fee Agreement</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <select value={agrClientId} onChange={(e) => setAgrClientId(e.target.value)} className="rounded-xl border border-slate-200 px-2.5 py-2">
                      {clients.map((c) => <option key={c._id} value={c._id}>{c.clientName}</option>)}
                    </select>
                    <select value={agrFeeType} onChange={(e) => setAgrFeeType(e.target.value as any)} className="rounded-xl border border-slate-200 px-2.5 py-2">
                      <option value="percentage">Percentage Fee (%)</option>
                      <option value="fixed">Fixed Fee (₹)</option>
                    </select>
                    <input value={agrRate} onChange={(e) => setAgrRate(e.target.value)} placeholder="Rate % or Fixed ₹" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                    <select value={agrMilestone} onChange={(e) => setAgrMilestone(e.target.value as any)} className="rounded-xl border border-slate-200 px-2.5 py-2">
                      <option value="onboarded">Milestone: Onboarded</option>
                      <option value="offer_accepted">Milestone: Offer Accepted</option>
                    </select>
                  </div>
                  <button type="submit" className="rounded-xl bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white">
                    Save Fee Agreement
                  </button>
                </form>

                <form onSubmit={handleSaveTarget} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-900">Monthly Revenue &amp; Collection Target ({new Date().toISOString().slice(0, 7)})</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <input type="number" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} placeholder="Earned Target ₹" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                    <input type="number" value={collectionTarget} onChange={(e) => setCollectionTarget(e.target.value)} placeholder="Collection Target ₹" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                  </div>
                  <button type="submit" className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white">
                    Save Monthly Target
                  </button>
                </form>

                <form onSubmit={handleCreateInvoice} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-900">Generate Agency Placement Invoice</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <select value={invReqId} onChange={(e) => setInvReqId(e.target.value)} className="rounded-xl border border-slate-200 px-2.5 py-2">
                      {requirements.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
                    </select>
                    <input required value={invNumber} onChange={(e) => setInvNumber(e.target.value)} placeholder="Invoice # (e.g. INV-2026-01)" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                    <input type="number" value={invBase} onChange={(e) => setInvBase(e.target.value)} placeholder="Base Fee ₹" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                    <input type="number" value={invGst} onChange={(e) => setInvGst(e.target.value)} placeholder="GST ₹" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                    <input value={invAssocId} onChange={(e) => setInvAssocId(e.target.value)} placeholder="Candidate Association ID (optional)" className="col-span-2 rounded-xl border border-slate-200 px-2.5 py-2" />
                  </div>
                  <button type="submit" className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white">
                    Generate Invoice
                  </button>
                </form>

                <form onSubmit={handleRecordCollection} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-900">Record Client Collection</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <select required value={colInvoiceId} onChange={(e) => setColInvoiceId(e.target.value)} className="col-span-2 rounded-xl border border-slate-200 px-2.5 py-2">
                      <option value="">Select Invoice</option>
                      {(data.invoices || []).map((inv: any) => (
                        <option key={inv._id} value={inv._id}>
                          {inv.invoiceNumber} · Invoiced ₹{inv.invoicedAmountRupees} · Collected ₹{inv.collectedAmountRupees}
                        </option>
                      ))}
                    </select>
                    <input required value={colRef} onChange={(e) => setColRef(e.target.value)} placeholder="Payment Ref / UTR" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                    <input required type="number" value={colAmount} onChange={(e) => setColAmount(e.target.value)} placeholder="Collected Amount ₹" className="rounded-xl border border-slate-200 px-2.5 py-2" />
                  </div>
                  <button type="submit" className="rounded-xl bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white">
                    Record Collection
                  </button>
                </form>
              </div>

              {/* Invoices Ledger */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Invoice #</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Potential / Earned</th>
                      <th className="px-4 py-2.5">Invoiced / Collected</th>
                      <th className="px-4 py-2.5 text-right">Send Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.invoices || []).map((inv: any) => (
                      <tr key={inv._id}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{inv.invoiceNumber}</td>
                        <td className="px-4 py-2.5 capitalize">{inv.status.replace('_', ' ')}</td>
                        <td className="px-4 py-2.5">₹{inv.potentialFeeRupees} / ₹{inv.earnedFeeRupees}</td>
                        <td className="px-4 py-2.5">₹{inv.invoicedAmountRupees} / ₹{inv.collectedAmountRupees}</td>
                        <td className="px-4 py-2.5 text-right">
                          {inv.invoicedAmountRupees > 0 && !inv.sentAt ? (
                            <button
                              type="button"
                              onClick={() => osApi.markInvoiceSent(inv._id).then(() => loadRevenue())}
                              className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#4F46E5]"
                            >
                              Mark Sent
                            </button>
                          ) : inv.sentAt ? (
                            <span className="text-[11px] text-emerald-700">Sent</span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {mode === 'feasibility' && data && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <p className="text-xs text-slate-500">{data.scopeNote}</p>
              <div className="grid sm:grid-cols-3 gap-3">
                {(data.funnel || []).map((f: any) => (
                  <div key={f.stage} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold text-slate-600">{f.label}</p>
                    <p className="text-lg font-bold text-slate-900 mt-0.5">{f.count}</p>
                    {f.unknownCount > 0 && <p className="text-[10px] text-amber-600">{f.unknownCount} unknown/unconfirmed</p>}
                  </div>
                ))}
              </div>
              {(data.recommendations || []).length > 0 && (
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  {data.recommendations.map((r: string, idx: number) => <li key={idx}>{r}</li>)}
                </ul>
              )}
            </div>
          )}

          {mode === 'mailer' && data && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">Requirement Forwarding Address</p>
                  <p className="font-mono text-xs text-[#4F46E5] mt-1">{data.forwarding?.forwardingAddress}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  data.forwarding?.ingressEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {data.forwarding?.ingressEnabled ? 'Live Ingress Active' : 'Coming Soon · Pending Inbound Transport & AV Verification'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                7-day raw email quarantine retention. Forwarded resumes remain strictly private to your organization.
              </p>
            </div>
          )}

          {mode === 'client-dna' && data && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 text-xs"><p className="text-slate-500">Requirements</p><p className="font-bold text-base">{data.statsSnapshot?.requirementsCount ?? 0}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 text-xs"><p className="text-slate-500">Interview → Offer</p><p className="font-bold text-base">{data.statsSnapshot?.interviewToOfferPct !== null && data.statsSnapshot?.interviewToOfferPct !== undefined ? `${data.statsSnapshot.interviewToOfferPct}%` : 'No data'}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 text-xs"><p className="text-slate-500">Offer → Joining</p><p className="font-bold text-base">{data.statsSnapshot?.offerToJoiningPct !== null && data.statsSnapshot?.offerToJoiningPct !== undefined ? `${data.statsSnapshot.offerToJoiningPct}%` : 'No data'}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 text-xs"><p className="text-slate-500">Notice / Salary Cap</p><p className="font-bold text-base">{data.statsSnapshot?.avgNoticeMaxDays ? `${data.statsSnapshot.avgNoticeMaxDays}d` : '—'} / {data.statsSnapshot?.avgSalaryMaxLPA ? `₹${data.statsSnapshot.avgSalaryMaxLPA}L` : '—'}</p></div>
              </div>
              <p className="text-xs font-bold text-slate-900">Suggested Hiring Rules ({data.suggestedRules?.length || 0})</p>
              {(data.suggestedRules || []).length === 0 ? (
                <p className="text-xs text-slate-500">Insufficient repeated requirements for this client yet.</p>
              ) : (
                <div className="space-y-2">
                  {data.suggestedRules.map((rule: any) => (
                    <div key={rule.ruleId} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{rule.label}</p>
                        <p className="text-[11px] text-slate-500">Evidence: {rule.evidenceCount} requirements · Status: {rule.status}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => osApi.reviewClientDnaRule(selectedId, rule.ruleId, 'approved').then((r: any) => setData(r.data.dna))}
                          className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => osApi.reviewClientDnaRule(selectedId, rule.ruleId, 'rejected').then((r: any) => setData(r.data.dna))}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-600"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
